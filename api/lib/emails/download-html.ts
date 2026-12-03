import type { DownloadPlatform } from '../download-contact'

const edition: Record<DownloadPlatform, string> = {
  mac: 'for Mac.',
  ios: 'for iPhone.',
  homebrew: 'via Homebrew.',
  testflight: 'in beta.',
}

const paper = '#faf7ee'
const ink = '#211e19'
const secondary = '#565248'
const sans = 'Helvetica, Arial, sans-serif'
const serif = "Georgia, 'Times New Roman', serif"
const artwork = 'https://talkie-download-mail.arach.workers.dev/talkie-tape-reel-v1.jpg'
const portrait = 'https://usetalkie.com/arach-circle.png'

interface DownloadEmail {
  platform: DownloadPlatform
  subject: string
  instructions: string
  command: string
  href: string
  label: string
}

export function renderDownloadHtml({ platform, subject, instructions, command, href, label }: DownloadEmail) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
  <title>${subject}</title>
  <style>
    body, table, td, a { -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
    table { border-collapse:collapse; mso-table-lspace:0; mso-table-rspace:0; }
    img { border:0; -ms-interpolation-mode:bicubic; }
    .install:hover { text-decoration:underline !important; }
    @media screen and (max-width:600px) {
      .surround { padding:12px 8px !important; }
      .inset { padding-left:24px !important; padding-right:24px !important; }
      .headline { font-size:43px !important; letter-spacing:-2.2px !important; }
      .button-table { width:100% !important; }
      .install { display:block !important; text-align:center !important; }
    }
    @media screen and (max-width:360px) {
      .inset { padding-left:17px !important; padding-right:17px !important; }
      .headline { font-size:38px !important; }
    }
    @media (prefers-color-scheme:dark) {
      .surround { background-color:#171612 !important; }
      .sheet { background-color:#292721 !important; }
      .primary { color:#faf7ee !important; }
      .secondary { color:#d5d0c4 !important; }
      .ruled { border-color:#524e44 !important; }
      .terminal { background-color:#191814 !important; }
      .button-cell, .install { background-color:#f7f1e3 !important; color:#242119 !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background:#eae7df;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${instructions}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
    <td class="surround" align="center" bgcolor="#eae7df" style="padding:36px 16px;">
      <!--[if mso]><table role="presentation" width="600" align="center"><tr><td><![endif]-->
      <table role="presentation" class="sheet" width="100%" bgcolor="${paper}" cellpadding="0" cellspacing="0" style="max-width:600px;background-color:${paper};font-family:${sans};color:${ink};">
        <tr><td style="font-size:0;line-height:0;"><img src="${artwork}" width="600" alt="" style="display:block;width:100%;max-width:600px;height:auto;"></td></tr>
        <tr><td class="inset" style="padding:30px 38px 0;">
          <h1 class="headline primary" style="margin:0;color:${ink};font-family:${serif};font-size:60px;font-weight:normal;line-height:1.08;letter-spacing:-3.3px;">Talkie <em>${edition[platform]}</em></h1>
        </td></tr>
        <tr><td class="inset" style="padding:18px 38px 28px;">
          ${command ? `<p class="secondary" style="margin:0 0 9px;color:${secondary};font:16px/1.5 ${sans};">${instructions}</p>
          <p class="terminal primary" style="margin:0 0 18px;padding:12px 14px;background:#ece8dc;color:${ink};font:14px/1.5 'Courier New',monospace;"><code>${command}</code></p>` : ''}
          <table role="presentation" class="button-table" cellpadding="0" cellspacing="0"><tr>
            <td class="button-cell" align="center" bgcolor="${ink}" style="border-radius:4px;mso-padding-alt:14px 22px;">
              <a href="${href}" class="install" style="display:inline-block;padding:14px 22px;border-radius:4px;background-color:${ink};color:${paper};text-decoration:none;font:700 16px/22px ${sans};mso-padding-alt:0;">${label}</a>
            </td>
          </tr></table>
          ${command ? '' : `<p class="secondary" style="margin:16px 0 0;color:${secondary};font:16px/1.5 ${sans};max-width:400px;">${instructions}</p>`}
        </td></tr>
        <tr><td class="inset" style="padding:0 38px 24px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            <tr><td class="ruled" colspan="2" style="border-top:1px solid #cbc6b9;height:20px;font-size:0;line-height:0;">&nbsp;</td></tr>
            <tr>
              <td width="56" valign="middle"><img src="${portrait}" alt="" width="42" height="42" style="display:block;border-radius:50%;"></td>
              <td valign="middle">
                <p class="primary" style="margin:0 0 4px;color:${ink};font:italic 18px/1.2 ${serif};">Need a hand? Just reply.</p>
                <p class="secondary" style="margin:0;color:${secondary};font:13px/1.5 ${sans};"><a class="secondary" href="https://talkie.to" style="color:${secondary};text-decoration:underline;text-underline-offset:2px;">Arach, Founder of Talkie</a></p>
              </td>
            </tr>
          </table>
        </td></tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td>
  </tr></table>
</body>
</html>`
}
