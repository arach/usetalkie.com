import { getTemplate } from '@/lib/emails/templates'

const emails = [
  { group: 'Download emails', items: [
    { path: 'mac', slug: 'download-mac', label: 'Mac download' },
    { path: 'iphone', slug: 'download-ios', label: 'iPhone download' },
    { path: 'homebrew', slug: 'download-homebrew', label: 'Homebrew install' },
    { path: 'testflight', slug: 'download-testflight', label: 'TestFlight invitation' },
  ] },
  { group: 'Earlier emails', items: [
    { path: 'welcome-mac', slug: 'welcome-mac', label: 'Mac welcome' },
    { path: 'welcome-iphone', slug: 'welcome-ios', label: 'iPhone welcome' },
    { path: 'follow-up', slug: 'follow-up', label: 'Follow-up' },
  ] },
]

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

export async function GET(_: Request, { params }: { params: Promise<{ path?: string[] }> }) {
  const { path } = await params
  const selected = emails.flatMap(group => group.items).find(item => item.path === (path?.join('/') ?? 'mac'))
  const template = selected && getTemplate(selected.slug)
  if (!selected || !template) return new Response('Email preview not found.', { status: 404 })

  const isDownload = selected.slug.startsWith('download-')
  const sender = isDownload ? 'Talkie' : 'Arach Tchoupani'
  const subject = escapeHtml(template.subject)
  const envelope = `<header aria-label="Message details" style="font:14px/1.4 -apple-system,BlinkMacSystemFont,Helvetica,Arial,sans-serif;background:#fff;color:#18191a;padding:14px 20px 17px;border-bottom:1px solid #ddd;">
    <div style="display:flex;align-items:center;gap:10px;">
      <span aria-hidden="true" style="display:grid;place-items:center;width:35px;height:35px;border-radius:50%;background:#e5e7eb;color:#4c525d;font-size:15px;">${isDownload ? 'T' : 'AT'}</span>
      <div><strong>${sender}</strong><br><span style="font-size:12px;color:#646973;">To: You</span></div>
      <span style="margin-left:auto;align-self:flex-start;color:#646973;font-size:12px;">9:41 AM</span>
    </div>
    <div style="font-size:20px;line-height:1.2;font-weight:700;letter-spacing:-.45px;margin-top:15px;">${subject}</div>
  </header>`

  // Use the sending template at the phone's real CSS width. Public samples have inert links.
  const message = template.renderHtml({ email: 'reader@example.com' })
    .replace(/(<a\b[^>]*?)\shref="[^"]*"/gi, '$1 role="link" aria-disabled="true"')
    .replace(/(<body\b[^>]*>)/i, '$1' + envelope)

  const options = emails.map(group => `<optgroup label="${group.group}">${group.items.map(item =>
    `<option value="/preview/${item.path}"${item === selected ? ' selected' : ''}>${item.label}</option>`).join('')}</optgroup>`).join('')

  return new Response(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="robots" content="noindex,nofollow">
  <title>${selected.label} · Talkie email preview</title>
  <link rel="stylesheet" href="/phone-email-preview.css">
</head>
<body>
  <main>
    <div class="picker"><label for="email">Email preview</label><select id="email" onchange="location.assign(this.value)">${options}</select></div>
    <section class="phone" aria-label="Phone mail preview">
      <div class="screen">
        <div class="status" aria-hidden="true"><b>9:41</b><span class="island"></span>
          <svg width="55" height="15" viewBox="0 0 55 15" fill="currentColor"><path d="M0 11h3v3H0zm4-3h3v6H4zm4-3h3v9H8zm4-3h3v12h-3zM19 5q7-7 14 0l-2 2q-5-5-10 0zm3 4q4-4 8 0l-2 2q-2-2-4 0zm3 3q1-1 2 0l-1 2z"/><rect x="36" y="3" width="16" height="10" rx="2.5" fill="none" stroke="currentColor"/><rect x="38" y="5" width="12" height="6" rx="1"/><path d="M53 6h1v4h-1z"/></svg>
        </div>
        <div class="mailbox">Inbox</div>
        <iframe title="${subject}" sandbox srcdoc="${escapeHtml(message)}"></iframe>
        <div class="home" aria-hidden="true"><span></span></div>
      </div>
    </section>
  </main>
</body></html>`, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'X-Robots-Tag': 'noindex, nofollow' } })
}
