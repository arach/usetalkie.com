import { afterAll, beforeAll, beforeEach, expect, mock, test } from 'bun:test'

import worker, { DownloadDelivery } from '../../download-mail/worker.js'

const send = mock(async () => ({ messageId: 'sample-id' }))
const deliveries = new Map()
const workerEnv = {
  DOWNLOAD_MAIL_SECRET: 'local-test-secret',
  EMAIL: { send },
  DELIVERIES: {
    idFromName: key => key,
    get(key) {
      if (!deliveries.has(key)) {
        const data = new Map()
        const storage = { get: key => data.get(key), put: (key, value) => data.set(key, value), setAlarm() {} }
        deliveries.set(key, new DownloadDelivery({ storage, blockConcurrencyWhile: task => task() }, workerEnv))
      }
      return { fetch: (url, init) => deliveries.get(key).fetch(new Request(url, init)) }
    },
  },
}

const originalFetch = globalThis.fetch
const originalSecret = process.env.DOWNLOAD_MAIL_SECRET
beforeAll(() => {
  process.env.DOWNLOAD_MAIL_SECRET = workerEnv.DOWNLOAD_MAIL_SECRET
  globalThis.fetch = (url, init) => {
    expect(new URL(url).hostname).toBe('talkie-download-mail.arach.workers.dev')
    return worker.fetch(new Request(url, init), workerEnv)
  }
})
afterAll(() => {
  globalThis.fetch = originalFetch
  if (originalSecret === undefined) delete process.env.DOWNLOAD_MAIL_SECRET
  else process.env.DOWNLOAD_MAIL_SECRET = originalSecret
})

const saved = mock(async () => {})
const values = mock(() => ({ onConflictDoNothing: saved }))
mock.module('@/lib/db', () => ({ db: { insert: () => ({ values }) } }))
const { GET, POST } = await import('../app/get/[platform]/route')

function request(platform, email, body = {}) {
  return new Request('https://app.usetalkie.com/get/' + platform, {
    method: 'POST',
    body: new URLSearchParams({ email, ...body }),
  })
}
const context = platform => ({ params: Promise.resolve({ platform }) })
beforeEach(() => { deliveries.clear(); values.mockClear(); saved.mockClear(); send.mockClear() })

test('only a saved contact receives the installer redirect', async () => {
  const response = await POST(request('mac', '  PERSON@example.org '), context('mac'))
  expect(values.mock.calls[0][0]).toEqual({ email: 'person@example.org', source: 'website-download', useCase: 'mac' })
  expect(saved).toHaveBeenCalledTimes(1)
  expect(response.status).toBe(303)
  expect(response.headers.get('location')).toContain('.dmg')
  expect(send).not.toHaveBeenCalled()
})

test('invalid addresses and unsupported platforms do not create contacts', async () => {
  expect((await POST(request('ios', 'invalid'), context('ios'))).status).toBe(400)
  expect((await POST(request('other', 'valid@example.org'), context('other'))).status).toBe(404)
  expect(values).not.toHaveBeenCalled()
})

test('Homebrew instructions are revealed after storage succeeds', async () => {
  const ctx = context('homebrew')
  expect(await (await GET(new Request('https://app.usetalkie.com/get/homebrew'), ctx)).text()).not.toContain('brew install --cask')
  saved.mockRejectedValueOnce(new Error('database unavailable'))
  const failure = await POST(request('homebrew', 'person@example.org'), ctx)
  expect(failure.status).toBe(503)
  expect(failure.headers.has('location')).toBe(false)
  expect(await failure.text()).not.toContain('brew install --cask')
  expect(send).not.toHaveBeenCalled()
  expect((await POST(request('homebrew', 'person@example.org'), ctx)).headers.get('location')).toContain('sent=1')
  expect(send.mock.calls[0][0].text).toContain('brew install --cask')
})

test('installer links open the matching platform on the download page', async () => {
  for (const platform of ['mac', 'ios', 'testflight', 'homebrew']) {
    const response = await GET(new Request('https://app.usetalkie.com/get/' + platform), context(platform))
    const url = new URL(response.headers.get('location'))
    expect(url.pathname).toBe('/download')
    expect(url.searchParams.get('platform')).toBe(platform)
  }
})

test('the website can submit inline and retry on the selected platform', async () => {
  const submit = (origin, email) => POST(new Request('https://app.usetalkie.com/get/ios', {
    method: 'POST', headers: { origin, host: 'app.usetalkie.com' }, body: new URLSearchParams({ email }),
  }), context('ios'))
  expect((await submit('https://elsewhere.example', 'test@example.org')).status).toBe(403)
  const invalid = await submit('https://talkie.to', 'bad')
  expect(new URL(invalid.headers.get('location')).search).toBe('?platform=ios&issue=email')
  expect(values).not.toHaveBeenCalled()
  const success = await submit('https://talkie.to', 'test@example.org')
  expect(success.status).toBe(303)
  expect(success.headers.get('location')).toContain('?platform=ios&sent=1')
  expect(send.mock.calls[0][0].html).toContain('https://apps.apple.com/')
})

test('the Mac CTA emails the actual installer and repeated clicks send once', async () => {
  const submit = () => POST(request('mac', ' INVITEE@example.org ', { delivery: 'email' }), context('mac'))
  const response = await submit()
  expect(response.headers.get('location')).toContain('?platform=mac&sent=1')
  const [message] = send.mock.calls[0]
  expect(message.from.email).toBe('downloads@talkie.to')
  expect(message.to).toBe('invitee@example.org')
  expect(message.html).toContain('href="https://github.com/arach/usetalkie.com/releases/latest/download/Talkie.dmg"')
  expect(message.html).toContain('Download Talkie for Mac')
  expect(message.html).toContain('Arach, Head Talkie')
  expect(message.text).toContain('Arach, Head Talkie')
  expect(message.html).toContain('href="https://talkie.to"')
  expect(message.text).toContain('Talkie.dmg')
  await submit()
  expect(send).toHaveBeenCalledTimes(1)
})

test('the form shows a retry when email delivery fails', async () => {
  send.mockResolvedValueOnce({ messageId: 'sample-id', permanentBounces: ['person@example.org'] })
  const request = new Request('https://app.usetalkie.com/get/testflight', {
    method: 'POST', headers: { origin: 'https://talkie.to' },
    body: new URLSearchParams({ email: 'person@example.org', delivery: 'email' }),
  })
  const response = await POST(request, context('testflight'))
  expect(response.headers.get('location')).toContain('?platform=testflight&issue=send')
  expect(send.mock.calls[0][0].text).toContain('https://testflight.apple.com/')
})

test('inline website submissions return a readable result without navigating', async () => {
  const submit = email => POST(new Request('https://app.usetalkie.com/get/mac', {
    method: 'POST',
    headers: { origin: 'https://www.talkie.to', accept: 'application/json', 'x-real-ip': '192.0.2.42' },
    body: new URLSearchParams({ email, delivery: 'email' }),
  }), context('mac'))

  const invalid = await submit('invalid')
  expect(invalid.status).toBe(400)
  expect((await invalid.json()).issue).toBe('email')
  expect(invalid.headers.get('access-control-allow-origin')).toBe('https://www.talkie.to')
  send.mockRejectedValueOnce(new Error('provider unavailable'))
  const failure = await submit('test@example.org')
  expect(failure.status).toBe(503)
  expect((await failure.json()).issue).toBe('send')
  const success = await submit('test@example.org')
  expect(await success.json()).toEqual({ sent: true })
  expect(success.headers.has('location')).toBe(false)
})

test('requests without the API secret cannot invoke the email binding', async () => {
  const res = await worker.fetch(new Request('https://example.org/download', { method: 'POST' }), workerEnv)
  expect(res.status).toBe(401)
  expect(send).not.toHaveBeenCalled()
})
