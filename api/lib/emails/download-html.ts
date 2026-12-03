import type { DownloadPlatform } from '../download-contact'

const files: Record<DownloadPlatform, string> = {
  mac: 'Talkie.dmg',
  ios: 'Talkie for iPhone',
  homebrew: 'arach/homebrew-talkie',
  testflight: 'Talkie beta invitation',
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
    a.install:hover .action { text-decoration:underline; }
    a:focus-visible { outline:2px solid #6aa4ff; outline-offset:3px; }
    @media screen and (max-width:500px) {
      .surround { padding:20px 12px !important; }
      .inset { padding-left:22px !important; padding-right:22px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:#0a0a0a;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${instructions}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#0a0a0a"><tr>
    <td class="surround" align="center" style="padding:40px 16px;">
      <!--[if mso]><table role="presentation" width="480" align="center"><tr><td><![endif]-->
      <table role="presentation" class="sheet" width="100%" cellpadding="0" cellspacing="0" bgcolor="#151515" style="max-width:480px;border-radius:14px;font-family:${sans};">
        <tr><td class="inset" style="padding:21px 32px 19px;border-bottom:1px solid #303030;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
            <td style="color:#fafafa;font:700 15px/20px ${mono};letter-spacing:.03em;">TALKIE</td>
            <td align="right"><a href="https://talkie.to" style="font:12px/20px ${mono};color:#a7b8ad;text-decoration:underline;">talkie.to</a></td>
          </tr></table>
        </td></tr>
        <tr><td class="inset" style="padding:25px 32px 0;">
          <h1 style="margin:0;color:#f6f5f2;font:600 20px/1.35 ${sans};letter-spacing:-.4px;">${heading}</h1>
          <p style="margin:7px 0 18px;color:#c4c3be;font:14px/1.55 ${sans};">${instructions}</p>
          ${command ? `<p style="margin:0 0 12px;padding:12px 14px;border:1px solid #454545;color:#e9ebe8;font:13px/1.6 ${mono};"><code>${command}</code></p>` : ''}
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
            <td bgcolor="#eeede7" style="border-radius:7px;mso-padding-alt:14px;">
              <a href="${href}" class="install" style="display:block;padding:14px;color:#20211e;text-decoration:none;border-radius:7px;">
                <img src="${icon}" alt="" width="40" height="40" style="display:inline-block;vertical-align:middle;border-radius:9px;margin-right:8px;">
                <span style="display:inline-block;vertical-align:middle;max-width:100%;">
                  <span style="display:block;font:600 15px/20px ${sans};">${files[platform]}</span>
                  <span class="action" style="display:block;margin-top:3px;color:#434640;font:500 11px/16px ${mono};text-decoration:underline;">${label}</span>
                </span>
              </a>
            </td>
          </tr></table>
        </td></tr>
        <tr><td class="inset" style="padding:22px 32px 26px;">
          <p style="margin:0 0 14px;color:#c4c3be;font:14px/1.55 ${sans};">If you need a hand getting set up, just reply.</p>
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td width="39"><img src="https://usetalkie.com/arach-circle.png" alt="" width="30" height="30" style="display:block;border-radius:50%;"></td>
            <td style="color:#b0b0aa;font:12px/17px ${sans};">Arach, Founder of Talkie</td>
          </tr></table>
        </td></tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td>
  </tr></table>
</body>
</html>`
}
