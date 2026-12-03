import type { DownloadPlatform } from '../download-contact'

export const downloadSignature = 'Arach, Head Talkie'
export const replyInvitation = 'Need a hand? Reply here and I’ll help.'

const ART_URL = 'https://go.usetalkie.com/images/talkie-pavilion-letter.jpg'
const AVATAR_URL = 'https://usetalkie.com/arach-circle.png'
const sans = "Helvetica, Arial, sans-serif"
const serif = "Georgia, 'Times New Roman', serif"
const titles: Record<DownloadPlatform, [string, string]> = {
  mac: ['Your Mac', 'installer.'],
  ios: ['Talkie for', 'iPhone.'],
  homebrew: ['Install with', 'Homebrew.'],
  testflight: ['Your beta', 'invitation.'],
}

interface DownloadEmail {
  platform: DownloadPlatform
  subject: string
  introduction: string
  instructions: string
  command: string
  href: string
  label: string
}

export function renderDownloadHtml({ platform, subject, introduction, instructions, command, href, label }: DownloadEmail) {
  const [heading, emphasis] = titles[platform]
  const installNote = `<p style="margin:12px 0 0;color:#56544f;font:13px/19px ${sans};">${instructions}</p>`
  const shellCommand = command && `${installNote}
    <p style="margin:8px 0 12px;padding:10px 12px;border:1px solid #ccc8bf;background:#efece5;color:#242523;font:12px/18px Menlo,Consolas,monospace;"><code>${command.replaceAll('/', '/<wbr>')}</code></p>`

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${subject}</title>
  <style>
    body,table,td,a{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}
    table{border-spacing:0;mso-table-lspace:0;mso-table-rspace:0}
    a:focus-visible{outline:2px solid #a3421e;outline-offset:3px}
    @media screen and (max-width:540px){.outer{padding:0!important}.gutter{padding-left:23px!important;padding-right:23px!important}}
  </style>
</head>
<body style="margin:0;padding:0;background:#e9e7e0;">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${introduction}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#e9e7e0"><tr><td class="outer" align="center" style="padding:32px 16px;">
    <!--[if mso]><table role="presentation" width="504" align="center"><tr><td><![endif]-->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="#faf8f1" style="max-width:504px;color:#252722;text-align:left;">
      <tr><td class="gutter" style="padding:13px 30px 12px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
          <td style="font:700 23px/26px ${sans};letter-spacing:-1.3px;color:#22251f;">Talkie<span style="color:#ba4e25;">.</span></td>
          <td align="right"><a href="https://talkie.to" style="display:inline-block;padding:4px 9px;border:1px solid #c9c6bc;border-radius:4px;color:#42453d;font:12px/16px ${sans};text-decoration:none;">talkie.to&nbsp; ↗</a></td>
        </tr></table>
      </td></tr>
      <tr><td style="line-height:0;"><img src="${ART_URL}" width="504" alt="" style="display:block;width:100%;max-width:504px;height:auto;border:0;"></td></tr>
      <tr><td class="gutter" style="padding:23px 30px 20px;">
        <h1 style="margin:0 0 9px;color:#21251f;font:normal 34px/1.1 ${serif};letter-spacing:-1.2px;">${heading} <i>${emphasis}</i></h1>
        <p style="margin:0 0 15px;color:#363a32;font:14px/21px ${sans};">${introduction}</p>
        ${shellCommand}
        <table role="presentation" cellpadding="0" cellspacing="0"><tr><td bgcolor="#28362e" style="border-radius:5px;mso-padding-alt:13px 17px;">
          <a class="install" href="${href}" style="display:inline-block;background:#28362e;border-radius:5px;padding:13px 17px;color:#ffffff;font:600 13px/18px ${sans};text-decoration:none;">${label}</a>
        </td></tr></table>
        ${command ? '' : installNote}
      </td></tr>
      <tr><td class="gutter" style="padding:0 30px 20px;">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #d5d3c8;"><tr>
          <td width="35" valign="top" style="padding-top:14px;"><img src="${AVATAR_URL}" width="26" height="26" alt="" style="display:block;border:0;border-radius:50%;"></td>
          <td style="padding-top:13px;"><p style="margin:0;color:#282b24;font:600 13px/18px ${sans};">${downloadSignature}</p>
          <p style="margin:2px 0 0;color:#575a51;font:12px/18px ${sans};">${replyInvitation}</p></td>
        </tr></table>
      </td></tr>
    </table>
    <!--[if mso]></td></tr></table><![endif]-->
  </td></tr></table>
</body></html>`
}
