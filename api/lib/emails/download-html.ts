export const downloadSignature = 'Arach, Head Talkie'
export const replyInvitation = 'If you get stuck, just reply to this email and I’ll help.'

const sans = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif"
const mono = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"

interface DownloadEmail {
  subject: string
  introduction: string
  instructions: string
  command: string
  href: string
  label: string
}

export function renderDownloadHtml({ subject, introduction, instructions, command, href, label }: DownloadEmail) {
  const button = `<table role="presentation" cellpadding="0" cellspacing="0"><tr>
    <td class="button" bgcolor="#222621" style="border-radius:5px;mso-padding-alt:12px 17px;">
      <a class="install" href="${href}" style="display:inline-block;padding:12px 17px;background:#222621;border-radius:5px;font:600 13px/20px ${sans};text-decoration:none;color:#ffffff;">${label}</a>
    </td></tr></table>`
  const setup = `<p class="copy" style="margin:0;color:#414540;font:15px/24px ${sans};">${instructions}</p>`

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
    table { border-spacing:0; mso-table-lspace:0; mso-table-rspace:0; }
    a.install:hover { text-decoration:underline !important; }
    a:focus-visible { outline:2px solid #c56825; outline-offset:3px; }
    @media screen and (max-width:520px) {
      .surround { padding:24px 22px !important; }
    }
    @media (prefers-color-scheme:dark) {
      .paper { background-color:#191b19 !important; }
      .ink { color:#f4f3ed !important; }
      .copy { color:#d0d3cb !important; }
      .rule { border-color:#454942 !important; }
      .button, .install { background-color:#f2f1eb !important; color:#20231f !important; }
    }
  </style>
</head>
<body class="paper" style="margin:0;padding:0;background-color:#fdfcf9;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${instructions}</div>
  <table role="presentation" class="paper" width="100%" cellpadding="0" cellspacing="0" bgcolor="#fdfcf9"><tr>
    <td class="surround" align="center" style="padding:40px 24px 48px;">
      <!--[if mso]><table role="presentation" width="460" align="center"><tr><td><![endif]-->
      <table role="presentation" class="sheet" width="100%" cellpadding="0" cellspacing="0" style="max-width:460px;text-align:left;">
        <tr><td class="rule" style="padding-bottom:16px;border-bottom:1px solid #d7d9d1;">
          <a href="https://talkie.to" class="ink" style="color:#292d29;text-decoration:none;font:600 16px/22px ${mono};letter-spacing:-.6px;">talkie<span style="color:#bc642b;">.to</span></a>
        </td></tr>
        <tr><td style="padding:24px 0 0;">
          <h1 class="ink" style="margin:0;color:#292d29;font:500 17px/25px ${sans};">Hi there,</h1>
          <p class="copy" style="margin:10px 0 0;color:#414540;font:15px/24px ${sans};">${introduction}</p>
        </td></tr>
        <tr><td style="padding:18px 0;">
          ${command ? `${setup}<p class="ink" style="margin:8px 0 14px;color:#292d29;font:13px/21px ${mono};"><code>${command}</code></p>` : ''}
          ${button}
        </td></tr>
        <tr><td>
          ${command ? '' : setup}
          <p class="copy" style="margin:${command ? '0' : '12px'} 0 0;color:#414540;font:15px/24px ${sans};">${replyInvitation}</p>
        </td></tr>
        <tr><td style="padding-top:22px;">
          <table role="presentation" cellpadding="0" cellspacing="0"><tr>
            <td width="43"><img src="https://usetalkie.com/arach-circle.png" alt="" width="32" height="32" style="display:block;border:0;border-radius:50%;"></td>
            <td class="ink" style="color:#292d29;font:500 13px/20px ${sans};">${downloadSignature}</td>
          </tr></table>
        </td></tr>
      </table>
      <!--[if mso]></td></tr></table><![endif]-->
    </td>
  </tr></table>
</body>
</html>`
}
