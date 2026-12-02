import { NextRequest, NextResponse } from 'next/server'
import { waitUntil } from '@vercel/functions'
import { db } from '@/lib/db'
import { contacts } from '@/lib/db/schema'
import { DOWNLOAD_CONTACT_SOURCE } from '@/lib/download-contact'
import { and, eq } from 'drizzle-orm'
import { createSubmissionLimit } from '@/lib/submission-limit'

const isRateLimited = createSubmissionLimit(3)

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export async function POST(request: NextRequest) {
  if (isRateLimited(request)) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429 }
    )
  }

  try {
    const { email, useCase, referralSource, honeypot, formLoadTime, utm } = await request.json()

    // Honeypot check
    if (honeypot) {
      return NextResponse.json({ success: true })
    }

    // Timing check
    if (formLoadTime && (Date.now() - formLoadTime) < 2000) {
      return NextResponse.json({ success: true })
    }

    if (!email || !isValidEmail(email)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      )
    }

    const cleanEmail = email.toLowerCase().trim()

    // A download contact can opt in later. Only one concurrent signup may claim it.
    const source = referralSource && referralSource !== DOWNLOAD_CONTACT_SOURCE ? referralSource : 'direct'
    const signup = await db.insert(contacts).values({
      email: cleanEmail,
      status: 'contact',
      useCase: useCase || null,
      source,
      utmSource: utm?.utm_source || null,
      utmMedium: utm?.utm_medium || null,
      utmCampaign: utm?.utm_campaign || null,
    }).onConflictDoUpdate({
      target: contacts.email,
      set: {
        source,
        useCase: useCase || undefined,
        utmSource: utm?.utm_source,
        utmMedium: utm?.utm_medium,
        utmCampaign: utm?.utm_campaign,
      },
      setWhere: and(eq(contacts.source, DOWNLOAD_CONTACT_SOURCE), eq(contacts.emailUnsubscribed, false)),
    }).returning()
    const firstSignup = signup.length > 0
    if (!firstSignup) {
      // Update use_case, source, and UTM if not already set
      await db
        .update(contacts)
        .set({
          useCase: useCase || undefined,
          source: referralSource ? source : undefined,
          utmSource: utm?.utm_source || undefined,
          utmMedium: utm?.utm_medium || undefined,
          utmCampaign: utm?.utm_campaign || undefined,
        })
        .where(eq(contacts.email, cleanEmail))
    }

    // Sync to Resend and send emails (only for the first signup)
    let emailSent = false
    if (process.env.RESEND_API_KEY && firstSignup) {
      const { addToAudience, sendWelcomeSequence } = await import('@/lib/emails/service')
      emailSent = true

      // Add to Resend audience
      const resendContactId = await addToAudience(cleanEmail)
      if (resendContactId) {
        await db
          .update(contacts)
          .set({ resendContactId })
          .where(eq(contacts.email, cleanEmail))
          .catch((err) => console.error('Failed to store resend_contact_id:', err))
      }

      // Send welcome email + follow-up in background
      waitUntil(sendWelcomeSequence({ email: cleanEmail, useCase }))
    }

    return NextResponse.json({
      success: true,
      message: "You're on the list!",
      emailSent,
    }, {
      headers: { 'Access-Control-Allow-Origin': '*' },
    })
  } catch (error) {
    console.error('Subscription error:', error)
    return NextResponse.json(
      { error: 'Something went wrong. Please try again.' },
      { status: 500, headers: { 'Access-Control-Allow-Origin': '*' } }
    )
  }
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}
