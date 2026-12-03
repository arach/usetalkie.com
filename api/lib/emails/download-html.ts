import type { DownloadPlatform } from '../download-contact'

export const downloadSignature = 'Arach, Head Talkie'

const installer: Record<DownloadPlatform, { name: string; action: string }> = {
  mac: { name: 'Talkie.dmg', action: 'Download' },
  ios: { name: 'Talkie for iPhone', action: 'App Store' },
  homebrew: { name: 'arach/homebrew-talkie', action: 'View tap' },
  testflight: { name: 'Talkie beta invitation', action: 'Join beta' },
}

const sans = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif"
const mono = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"

interface DownloadEmail {
  platform: DownloadPlatform
  subject: string
  heading: string
  instructions: string
  command: string
  href: string
  label: string
  icon: string
}

export function renderDownloadHtml({ platform, subject, heading, instructions, command, href, label, icon }: DownloadEmail) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${subject}</title>
  <style>
    table { border-spacing:0; mso-table-lspace:0; mso-table-rspace:0; }
    img { border:0; }
    a:hover .button { text-decoration:underline; }
    a:focus-visible { outline:2px solid #e68a3c; outline-offset:3px; }
    @media screen and (max-width:500px) {
      .surround { padding:20px 12px !important; }
      .inset { padding-left:22px !important; padding-right:22px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#121212;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${instructions}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#121212"><tr>
    <td class="surround" align="center" style="padding:40px 16px;">
      <!--[if mso]><table role="presentation" width="480" align="center"><tr><td><![endif]-->
      <table role="presentation" class="sheet" width="100%" cellpadding="0" cellspacing="0" bgcolor="#1a1a1a" style="max-width:480px;border:1px solid #343434;border-radius:8px;font-family:${sans};">
        <tr><td class="inset" style="padding:12px 28px;border-bottom:1px solid #303030;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
            <td style="color:#fafafa;font:500 14px/20px ${mono};letter-spacing:-.01em;">talkie<span style="color:#e68a3c;">.to</span></td>
            <td align="right"><a href="https://talkie.to" style="display:inline-block;padding:8px 0;color:#f5f5f5;text-decoration:none;"><span class="button" style="display:inline-block;padding:4px 10px;border:1px solid #525252;border-radius:5px;font:500 12px/18px ${sans};">Visit website</span></a></td>
          </tr></table>
        </td></tr>
        <tr><td class="inset" style="padding:23px 28px 0;">
          <h1 style="margin:0;color:#f6f5f2;font:600 20px/1.35 ${sans};letter-spacing:-.4px;">${heading}</h1>
          <p style="margin:7px 0 18px;color:#c4c3be;font:14px/1.55 ${sans};">${instructions}</p>
          ${command ? `<p style="margin:0 0 12px;padding:12px 14px;border:1px solid #454545;color:#e9ebe8;font:13px/1.6 ${mono};"><code>${command}</code></p>` : ''}
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#222222" style="border:1px solid #414141;border-radius:8px;"><tr>
            <td width="34" style="padding:12px 0 12px 12px;"><img src="${icon}" alt="" width="34" height="34" style="display:block;border-radius:7px;"></td>
            <td style="padding:10px 8px;color:#f5f5f5;font:500 13px/18px ${mono};overflow-wrap:anywhere;">${installer[platform].name}</td>
            <td align="right" style="padding:4px 12px 4px 0;">
              <a href="${href}" aria-label="${label}" class="install" style="display:inline-block;padding:7px 0;color:#1b1f23;text-decoration:none;">
                <span class="button" style="display:inline-block;white-space:nowrap;background-color:#fafbfc;border:1px solid #fafbfc;border-radius:5px;padding:5px 11px;font:600 12px/18px ${sans};">${installer[platform].action}</span>
              </a>
            </td>
          </tr></table>
        </td></tr>
        <tr><td class="inset" style="padding:21px 28px 24px;">
          <p style="margin:0 0 14px;color:#c4c3be;font:14px/1.55 ${sans};">If you need a hand getting set up, just reply.</p>
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td width="39"><img src="https://usetalkie.com/arach-circle.png" alt="" width="30" height="30" style="display:block;border-radius:50%;"></td>
            <td style="color:#b0b0aa;font:12px/17px ${sans};">${downloadSignature}</td>
          </tr></table>
        </td></tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td>
  </tr></table>
</body>
</html>`
}
