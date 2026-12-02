// Each public form has its own per-instance, one-minute IP budget.
export function createSubmissionLimit(maximum: number) {
  const buckets = new Map<string, { count: number; expiresAt: number }>()
  const minute = 60_000
  let nextCleanup = 0

  return (request: Request): boolean => {
    const now = Date.now()
    if (now >= nextCleanup) {
      for (const [ip, bucket] of buckets) {
        if (bucket.expiresAt <= now) buckets.delete(ip)
      }
      nextCleanup = now + minute
    }
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      || request.headers.get('x-real-ip') || 'unknown'
    const bucket = buckets.get(ip)
    if (!bucket || bucket.expiresAt <= now) {
      buckets.set(ip, { count: 1, expiresAt: now + minute })
      return false
    }
    return ++bucket.count > maximum
  }
}
