import { NextRequest } from 'next/server'
import { z } from 'zod'
import { db, reviewClicks, reviewRequests, reviewPlatforms, projects, eq, and } from '@reviewkit/db'
import { rateLimit } from '@/lib/rate-limit'
import { corsResponse, corsOptionsResponse } from '@/lib/cors'

export const dynamic = 'force-dynamic'

const clickSchema = z.object({
  requestId: z.string().uuid(),
  platformId: z.string().uuid(),
})

export async function OPTIONS() {
  return corsOptionsResponse()
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? '127.0.0.1'
  if (!rateLimit(ip)) {
    return corsResponse({ error: 'Rate limit exceeded' }, { status: 429 })
  }

  const body = await req.json().catch(() => null)
  const parsed = clickSchema.safeParse(body)
  if (!parsed.success) {
    return corsResponse({ error: 'Invalid input', issues: parsed.error.issues }, { status: 422 })
  }

  const { requestId, platformId } = parsed.data

  // Validate request exists
  const [reviewRequest] = await db
    .select()
    .from(reviewRequests)
    .where(eq(reviewRequests.id, requestId))
    .limit(1)

  if (!reviewRequest) {
    return corsResponse({ error: 'Review request not found' }, { status: 404 })
  }

  // Validate platform exists AND belongs to the same project as the review request
  // (prevents cross-project click fraud / stat inflation)
  const [platform] = await db
    .select()
    .from(reviewPlatforms)
    .where(and(eq(reviewPlatforms.id, platformId), eq(reviewPlatforms.projectId, reviewRequest.projectId)))
    .limit(1)

  if (!platform) {
    return corsResponse({ error: 'Platform not found' }, { status: 404 })
  }

  const [click] = await db
    .insert(reviewClicks)
    .values({ reviewRequestId: requestId, platformId })
    .returning()

  return corsResponse({ success: true, clickId: click.id }, { status: 201 })
}
