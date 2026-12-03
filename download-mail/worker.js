import { timingSafeEqual } from 'node:crypto'
import { downloadPlatforms } from '../api/lib/download-contact'
import { downloadTemplate } from '../api/lib/emails/templates'
import { EMAIL_CONFIG } from '../api/lib/emails/config'

const retryWindow = 60_000

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/download' || request.method !== 'POST') {
      return new Response(null, { status: 404 })
    }
    const credential = Buffer.from(request.headers.get('authorization') || '')
    const expected = Buffer.from('Bearer ' + env.DOWNLOAD_MAIL_SECRET)
    if (!env.DOWNLOAD_MAIL_SECRET || credential.length !== expected.length || !timingSafeEqual(credential, expected)) {
      return new Response(null, { status: 401 })
    }

    const { email, platform, destination } = await request.json().catch(() => null) || {}
    if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      || !Object.hasOwn(downloadPlatforms, platform) || URL.parse(destination)?.protocol !== 'https:') {
      return new Response(null, { status: 400 })
    }

    const id = env.DELIVERIES.idFromName(JSON.stringify([email, platform, destination]))
    return env.DELIVERIES.get(id).fetch(request.url, {
      method: 'POST', body: JSON.stringify({ email, platform, destination }),
    })
  },
}

export class DownloadDelivery {
  constructor(ctx, env) {
    this.ctx = ctx
    this.env = env
  }

  async fetch(request) {
    const { email, platform, destination } = await request.json()
    // Serialize retries across API instances. Keep only a short-lived acceptance timestamp.
    return this.ctx.blockConcurrencyWhile(async () => {
      const expiresAt = await this.ctx.storage.get('expiresAt')
      if (expiresAt > Date.now()) return new Response(null, { status: 204 })
      const template = downloadTemplate(platform, destination)
      try {
        const result = await this.env.EMAIL.send({
          from: { name: 'Talkie', email: 'downloads@talkie.to' },
          replyTo: EMAIL_CONFIG.replyTo, to: email, subject: template.subject,
          html: template.renderHtml({}), text: template.renderText({}),
        })
        if (!result.messageId || result.permanentBounces?.length || result.suppressedRecipients?.length) {
          return new Response(null, { status: 502 })
        }
      } catch (error) {
        console.error('Download email rejected', error.code || error.name)
        return new Response(null, { status: 502 })
      }
      const expiry = Date.now() + retryWindow
      await this.ctx.storage.put('expiresAt', expiry)
      await this.ctx.storage.setAlarm(expiry)
      return new Response(null, { status: 204 })
    })
  }

  async alarm() {
    // An older alarm can run after a new request has refreshed the timestamp.
    if ((await this.ctx.storage.get('expiresAt')) <= Date.now()) {
      await this.ctx.storage.deleteAll()
    }
  }
}
