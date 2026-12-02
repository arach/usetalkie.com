import { beforeEach, expect, mock, test } from 'bun:test'

const saved = mock(async () => {})
const values = mock(() => ({ onConflictDoNothing: saved }))
mock.module('@/lib/db', () => ({ db: { insert: () => ({ values }) } }))
const { GET, POST } = await import('../app/get/[platform]/route')

function request(platform, email) {
  return new Request('https://app.usetalkie.com/get/' + platform, {
    method: 'POST',
    body: new URLSearchParams({ email }),
  })
}
const context = platform => ({ params: Promise.resolve({ platform }) })
beforeEach(() => { values.mockClear(); saved.mockClear() })

test('only a saved contact receives the installer redirect', async () => {
  const response = await POST(request('mac', '  PERSON@example.org '), context('mac'))
  expect(values.mock.calls[0][0]).toEqual({ email: 'person@example.org', source: 'website-download', useCase: 'mac' })
  expect(saved).toHaveBeenCalledTimes(1)
  expect(response.status).toBe(303)
  expect(response.headers.get('location')).toMatch(/^https:/)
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
  expect(await (await POST(request('homebrew', 'person@example.org'), ctx)).text()).toContain('brew install --cask')
})
