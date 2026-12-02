// The long-published curl command uses go.usetalkie.com, an alias of this API.
const installer = new URL('/install.sh', process.env.TALKIE_LANDING_BASE_URL || 'https://www.talkie.to')

export function GET() {
  return Response.redirect(installer, 302)
}
