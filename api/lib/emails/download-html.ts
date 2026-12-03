import type { DownloadPlatform } from '../download-contact'

const platformNames: Record<DownloadPlatform, string> = {
  mac: 'macOS',
  ios: 'iPhone',
  homebrew: 'Homebrew',
  testflight: 'TestFlight',
}

const paper = '#fbfaf6'
const ink = '#211f1b'
const rule = '#d7d3cb'
const sans = "Helvetica, Arial, sans-serif"
const mono = "'Courier New', Courier, monospace"
const artwork = 'https://www.talkie.to/images/braun/03-recorder-grille.jpg'
const portrait = 'https://usetalkie.com/arach-circle.png'

interface DownloadEmail {
  platform: DownloadPlatform
  subject: string
  heading: string
  instructions: string
  command: string
  href: string
  label: string
}

export function renderDownloadHtml({ platform, subject, heading, instructions, command, href, label }: DownloadEmail) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${subject}</title>
  <style>
    body, table, td, a { -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
    table { border-collapse:collapse; mso-table-lspace:0; mso-table-rspace:0; }
    img { border:0; -ms-interpolation-mode:bicubic; }
    .install:hover { background-color:#ef712e !important; }
    @media screen and (max-width:540px) {
      .surround { padding:16px 10px !important; }
      .inset { padding-left:20px !important; padding-right:20px !important; }
      .headline { font-size:36px !important; line-height:1.04 !important; }
      .plate { width:105px !important; }
      .title-cell { padding-right:14px !important; }
      .install { display:block !important; text-align:center !important; }
      .button-table { width:100% !important; }
    }
    @media screen and (max-width:360px) {
      .headline { font-size:30px !important; }
      .plate { width:74px !important; }
      .inset { padding-left:16px !important; padding-right:16px !important; }
    }
    @media (prefers-color-scheme:dark) {
      .surround { background-color:#191917 !important; }
      .sheet { background-color:#282723 !important; border-color:#4c4943 !important; }
      .primary { color:#f8f5ee !important; }
      .secondary { color:#cec9be !important; }
      .ruled { border-color:#545149 !important; }
      .terminal { background-color:#161614 !important; color:#f8f5ee !important; }
    }
  </style>
  <meta name="color-scheme" content="light dark">
  <meta name="supported-color-schemes" content="light dark">
</head>
<body style="margin:0;padding:0;background:#e9e7e1;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${instructions}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
    <td class="surround" align="center" bgcolor="#e9e7e1" style="padding:36px 16px;">
      <!--[if mso]><table role="presentation" width="580" align="center"><tr><td><![endif]-->
      <table role="presentation" class="sheet" width="100%" bgcolor="${paper}" cellpadding="0" cellspacing="0" style="max-width:580px;border:1px solid ${rule};background-color:${paper};font-family:${sans};color:${ink};">
        <tr><td class="inset" style="padding:21px 32px;">
          <table role="presentation" width="100%"><tr>
            <td><a href="https://talkie.to" class="primary" style="font:700 28px/1 ${sans};letter-spacing:-1.1px;color:${ink};text-decoration:none;">talkie<span style="color:#cb5020;">.to</span></a></td>
            <td align="right" class="secondary" style="font:13px/1.3 ${mono};color:#58544b;">${platformNames[platform]}</td>
          </tr></table>
        </td></tr>
        <tr><td class="inset ruled" style="border-top:1px solid ${rule};padding:27px 32px 0;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
            <td valign="middle" class="title-cell" style="padding:0 23px 0 0;">
              <h1 class="headline primary" style="margin:0;font:700 54px/1.02 ${sans};letter-spacing:-0.038em;color:${ink};">${heading}</h1>
            </td>
            <td width="149" class="plate" valign="middle"><img class="plate" src="${artwork}" width="149" alt="" style="display:block;width:149px;height:auto;"></td>
          </tr></table>
        </td></tr>
        <tr><td class="inset" style="padding:22px 32px 32px;">
          <p class="secondary" style="margin:0 0 20px;max-width:390px;color:#49463f;font:16px/1.5 ${sans};">${instructions}</p>
          ${command ? `<p class="terminal" style="margin:0 0 16px;padding:12px 14px;background:#efede6;color:${ink};font:14px/1.5 ${mono};"><code>${command}</code></p>` : ''}
          <table role="presentation" class="button-table" cellpadding="0" cellspacing="0"><tr>
            <td align="center" bgcolor="#ff8243" style="border:1px solid #b04716;border-bottom:2px solid #923c14;border-radius:4px;mso-padding-alt:14px 21px;">
              <a href="${href}" class="install" style="display:inline-block;padding:14px 21px;border-radius:3px;background-color:#ff8243;color:#211810;text-decoration:none;font:700 16px/20px ${sans};mso-padding-alt:0;">${label}</a>
            </td>
          </tr></table>
        </td></tr>
        <tr><td class="inset ruled" style="padding:20px 32px 22px;border-top:1px solid ${rule};">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
            <td width="48" valign="middle"><img src="${portrait}" alt="" width="36" height="36" style="display:block;border-radius:50%;"></td>
            <td valign="middle">
              <p class="primary" style="margin:0 0 3px;color:${ink};font:700 14px/1.4 ${sans};">Arach, Founder of Talkie</p>
              <p class="secondary" style="margin:0;color:#58544b;font:14px/1.5 ${sans};">Need a hand getting set up? Just reply.</p>
            </td>
          </tr></table>
        </td></tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td>
  </tr></table>
</body>
</html>`
}
