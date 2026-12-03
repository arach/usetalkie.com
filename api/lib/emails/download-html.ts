export const downloadSignature = 'Arach, Head Talkie'
export const replyInvitation = 'If you get stuck, just reply to this email and I’ll help.'

const ICON_URL = 'https://usetalkie.com/talkie-icon.png'
const AVATAR_URL = 'https://usetalkie.com/arach-circle.png'

const sans = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"
const mono = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace"

// Dark shell from the original usetalkie.com welcome email; warm accent from talkie.to.
const color = {
  canvas: '#0a0a0a',
  card: '#141414',
  well: '#0e0e0e',
  hairline: '#222222',
  wellLine: '#262626',
  heading: '#ffffff',
  body: '#a1a1a1',
  quiet: '#8a8a8a',
  code: '#ececec',
  accent: '#e0843f',
}

interface DownloadEmail {
  subject: string
  introduction: string
  instructions: string
  command: string
  href: string
  label: string
}

export function renderDownloadHtml({ subject, introduction, instructions, command, href, label }: DownloadEmail) {
  const paragraph = (text: string, margin = '0 0 16px') =>
    `<p style="margin:${margin};color:${color.body};font:15px/24px ${sans};">${text}</p>`

  const button = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
              <td align="center" style="padding:${command ? '20px' : '8px'} 0 0;">
                <table role="presentation" cellpadding="0" cellspacing="0"><tr>
                  <td bgcolor="#ffffff" style="border-radius:6px;mso-padding-alt:14px 30px;">
                    <a class="install" href="${href}" style="display:inline-block;padding:14px 30px;background:#ffffff;border-radius:6px;color:#000000;font:700 11px/16px ${mono};letter-spacing:1.5px;text-transform:uppercase;text-decoration:none;">${label}</a>
                  </td>
                </tr></table>
              </td>
            </tr></table>`

  const commandWell = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
              <td bgcolor="${color.well}" style="padding:14px 16px;background:${color.well};border:1px solid ${color.wellLine};border-radius:8px;">
                <code style="color:${color.code};font:13px/20px ${mono};">${command.replaceAll('/', '/<wbr>')}</code>
              </td>
            </tr></table>`

  const action = command
    ? `${paragraph(instructions, '0 0 12px')}
            ${commandWell}
            ${button}`
    : `${button}
            <p style="margin:14px 0 0;text-align:center;color:${color.quiet};font:13px/20px ${sans};">${instructions}</p>`

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="dark">
  <meta name="supported-color-schemes" content="dark">
  <title>${subject}</title>
  <style>
    :root { color-scheme:dark; supported-color-schemes:dark; }
    body, table, td, a { -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
    table { border-spacing:0; mso-table-lspace:0; mso-table-rspace:0; }
    a:focus-visible { outline:2px solid ${color.accent}; outline-offset:3px; }
    @media screen and (max-width:520px) {
      .surround { padding:24px 12px !important; }
      .pad { padding-left:24px !important; padding-right:24px !important; }
    }
  </style>
</head>
<body style="margin:0;padding:0;background-color:${color.canvas};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${instructions}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${color.canvas}" style="background-color:${color.canvas};"><tr>
    <td class="surround" align="center" style="padding:40px 20px;">
      <!--[if mso]><table role="presentation" width="480" align="center"><tr><td><![endif]-->
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${color.card}" style="max-width:480px;background-color:${color.card};border-radius:16px;">
        <tr><td class="pad" align="center" style="padding:22px 32px 16px;border-bottom:1px solid ${color.hairline};">
          <a href="https://talkie.to" style="text-decoration:none;">
            <img src="${ICON_URL}" alt="Talkie" width="40" height="40" style="display:block;margin:0 auto;border:0;border-radius:10px;">
          </a>
          <p style="margin:8px 0 0;color:${color.heading};font:800 13px/16px ${mono};letter-spacing:3px;text-transform:uppercase;">Talkie</p>
        </td></tr>
        <tr><td class="pad" style="padding:20px 32px 20px;">
          <p style="margin:0 0 10px;color:${color.heading};font:600 15px/24px ${sans};">Hi there,</p>
          ${paragraph(introduction)}
          ${action}
          <p style="margin:18px 0 0;color:${color.body};font:13px/21px ${sans};">${replyInvitation}</p>
        </td></tr>
        <tr><td class="pad" align="center" style="padding:20px 32px 22px;border-top:1px solid ${color.hairline};">
          <table role="presentation" cellpadding="0" cellspacing="0" align="center"><tr>
            <td style="padding-right:10px;"><img src="${AVATAR_URL}" alt="" width="24" height="24" style="display:block;border:0;border-radius:50%;"></td>
            <td style="color:#aaaaaa;font:12px/20px ${sans};">${downloadSignature}</td>
          </tr></table>
          <p style="margin:8px 0 0;"><a href="https://talkie.to" style="display:inline-block;padding:4px 9px;border:1px solid #49413a;border-radius:5px;color:${color.accent};font:600 10px/16px ${mono};letter-spacing:1px;text-transform:uppercase;text-decoration:none;">talkie.to</a></p>
        </td></tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td>
  </tr></table>
</body>
</html>`
}
