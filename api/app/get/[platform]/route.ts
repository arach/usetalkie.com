import { db } from '@/lib/db'
import { contacts } from '@/lib/db/schema'
import { DOWNLOAD_CONTACT_SOURCE } from '@/lib/download-contact'
import { createSubmissionLimit } from '@/lib/submission-limit'

const isRateLimited = createSubmissionLimit(12)

const platforms = {
  mac: {
    title: 'Download Talkie for Mac',
    action: 'Download for Mac',
    destination: process.env.TALKIE_MAC_DOWNLOAD_URL || 'https://github.com/arach/usetalkie.com/releases/latest/download/Talkie.dmg',
  },
  ios: {
    title: 'Get Talkie for iPhone',
    action: 'Continue to the App Store',
    destination: process.env.TALKIE_IOS_INSTALL_URL || 'https://apps.apple.com/us/app/talkie-phone/id6772218709',
  },
  homebrew: {
    title: 'Install Talkie with Homebrew',
    action: 'Get the install command',
  },
  testflight: {
    title: 'Try Talkie on TestFlight',
    action: 'Continue to TestFlight',
    destination: 'https://testflight.apple.com/join/B5Dmg9M8',
  },
}

type RouteContext = { params: Promise<{ platform: string }> }
type Platform = keyof typeof platforms

function isPlatform(value: string): value is Platform {
  return Object.hasOwn(platforms, value)
}

function page(title: string, content: string, status = 200) {
  return new Response(`<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><style>
*{box-sizing:border-box}body{margin:0;background:#f8f7f3;color:#232721;font:1rem/1.5 system-ui,sans-serif}
main{max-width:29rem;margin:clamp(3rem,14vh,10rem) auto;padding:0 1.5rem}
img{border-radius:12px}h1{font-size:clamp(2rem,6vw,2.8rem);line-height:1.08;letter-spacing:-.045em;margin:1.25rem 0 .8rem}
p{margin:0 0 1.5rem}label{font-weight:600}input,button{width:100%;min-height:48px;font:inherit;border-radius:8px}
input{padding:0 12px;border:1px solid #858781;background:white;color:#232721;margin:6px 0 12px}
button{border:0;background:#263e2e;color:white;font-weight:600;cursor:pointer}
:focus-visible{outline:3px solid #34734b;outline-offset:3px}
[role=alert]{color:#9a2c16;margin:0 0 12px}.privacy{display:inline-block;margin-top:1.25rem;color:#47534a;font-size:.875rem}
</style></head><body><main><img src="https://usetalkie.com/talkie-icon.png" width="48" height="48" alt="">
<h1>${title}</h1>${content}
<a class="privacy" href="https://usetalkie.com/privacypolicy.html">Privacy policy</a></main></body></html>`, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'same-origin',
      'X-Robots-Tag': 'noindex',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; img-src https://usetalkie.com; base-uri 'none'; frame-ancestors 'none'",
    },
  })
}

function form(platform: Platform, error = '', status = 200) {
  const { title, action } = platforms[platform]
  return page(title, `<p>Enter your email to continue. Talkie keeps it so we can follow up about your download.</p>
<form method="post" action="/get/${platform}"><label for="email">Email address</label>
<input id="email" name="email" type="email" autocomplete="email" maxlength="254" required${error ? ' aria-describedby="error"' : ''}>
${error ? `<p id="error" role="alert">${error}</p>` : ''}
<button type="submit">${action}</button></form>`, status)
}

export async function GET(_request: Request, { params }: RouteContext) {
  const { platform } = await params
  return isPlatform(platform) ? form(platform) : new Response(null, { status: 404 })
}

export async function POST(request: Request, { params }: RouteContext) {
  const { platform } = await params
  if (!isPlatform(platform)) return new Response(null, { status: 404 })
  // Next can reconstruct request.url with an internal host behind a proxy.
  const origin = request.headers.get('origin')
  if (origin && URL.parse(origin)?.host !== request.headers.get('host')) {
    return new Response(null, { status: 403 })
  }

  if (isRateLimited(request)) return form(platform, 'Too many attempts. Try again in a minute.', 429)

  const fields = await request.formData().catch(() => null)
  const value = fields?.get('email')
  const email = typeof value === 'string' ? value.trim().toLowerCase() : ''
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return form(platform, 'Enter a valid email address.', 400)
  }

  try {
    await db.insert(contacts).values({
      email,
      source: DOWNLOAD_CONTACT_SOURCE,
      useCase: platform,
    }).onConflictDoNothing({ target: contacts.email })
  } catch {
    return form(platform, 'We couldn’t save your email. Please try again.', 503)
  }

  if (platform === 'homebrew') {
    return page(platforms.homebrew.title, '<p>Run this command in Terminal on your Mac.</p><code>brew install --cask arach/talkie/talkie</code>')
  }
  return new Response(null, {
    status: 303,
    headers: { Location: platforms[platform].destination, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' },
  })
}
