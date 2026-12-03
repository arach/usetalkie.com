import { db } from '@/lib/db'
import { sendDownloadLink } from '@/lib/emails/service'
import { contacts } from '@/lib/db/schema'
import { DOWNLOAD_CONTACT_SOURCE, downloadPlatforms, type DownloadPlatform } from '@/lib/download-contact'
import { createSubmissionLimit } from '@/lib/submission-limit'

const isRateLimited = createSubmissionLimit(12)

type RouteContext = { params: Promise<{ platform: string }> }

function isPlatform(value: string): value is DownloadPlatform {
  return Object.hasOwn(downloadPlatforms, value)
}

const downloadSite = new URL(process.env.TALKIE_DOWNLOAD_SITE_URL || 'https://www.talkie.to')

function downloadPage(platform: DownloadPlatform, issue?: string) {
  const url = new URL('/download', downloadSite)
  url.searchParams.set('platform', platform)
  if (issue) url.searchParams.set('issue', issue)
  return url
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { platform } = await params
  return isPlatform(platform) ? Response.redirect(downloadPage(platform), 302) : new Response(null, { status: 404 })
}

export async function POST(request: Request, { params }: RouteContext) {
  const { platform } = await params
  if (!isPlatform(platform)) return new Response(null, { status: 404 })
  // Next can reconstruct request.url with an internal host behind a proxy.
  const origin = request.headers.get('origin')
  const fromDownloadPage = origin === downloadSite.origin || origin === 'https://talkie.to' || origin === 'https://www.talkie.to'
  if (origin && !fromDownloadPage && URL.parse(origin)?.host !== request.headers.get('host')) {
    return new Response(null, { status: 403 })
  }

  const inline = fromDownloadPage && request.headers.get('accept') === 'application/json'
  const inlineHeaders = {
    'Access-Control-Allow-Origin': origin || downloadSite.origin,
    'Cache-Control': 'no-store',
    Vary: 'Origin, Accept',
  }
  const failure = (issue: string, message: string, status: number) => {
    if (inline) return Response.json({ error: message, issue }, { status, headers: inlineHeaders })
    if (fromDownloadPage) return Response.redirect(downloadPage(platform, issue), 303)
    return new Response(message, { status, headers: { 'Cache-Control': 'no-store' } })
  }

  if (isRateLimited(request)) return failure('limit', 'Too many attempts. Try again in a minute.', 429)

  const fields = await request.formData().catch(() => null)
  const value = fields?.get('email')
  const email = typeof value === 'string' ? value.trim().toLowerCase() : ''
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return failure('email', 'Enter a valid email address.', 400)
  }

  try {
    await db.insert(contacts).values({
      email,
      source: DOWNLOAD_CONTACT_SOURCE,
      useCase: platform,
    }).onConflictDoNothing({ target: contacts.email })
  } catch {
    return failure('save', 'We couldn’t save your email. Please try again.', 503)
  }

  // Existing CLI installers post without an Origin and consume a DMG redirect.
  if (platform === 'mac' && !origin && !fields?.has('delivery')) {
    return new Response(null, {
      status: 303,
      headers: { Location: downloadPlatforms.mac.destination, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' },
    })
  }

  try {
    await sendDownloadLink(email, platform)
  } catch {
    return failure('send', 'We couldn’t send the email. Please try again.', 503)
  }

  if (inline) return Response.json({ sent: true }, { headers: inlineHeaders })
  const confirmation = downloadPage(platform)
  confirmation.searchParams.set('sent', '1')
  return Response.redirect(confirmation, 303)
}
