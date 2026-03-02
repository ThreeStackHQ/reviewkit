import { NextRequest } from 'next/server'
import { z } from 'zod'
import { db, privateFeedback, reviewRequests, eq } from '@reviewkit/db'
import { rateLimit } from '@/lib/rate-limit'
import { corsResponse, corsOptionsResponse } from '@/lib/cors'

export const dynamic = 'force-dynamic'

const feedbackSchema = z.object({
  requestId: z.string().uuid(),
  message: z.string().min(1).max(5000),
  rating: z.number().int().min(1).max(10).optional(),
  email: z.string().email().optional(),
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
  const parsed = feedbackSchema.safeParse(body)
  if (!parsed.success) {
    return corsResponse({ error: 'Invalid input', issues: parsed.error.issues }, { status: 422 })
  }

  const { requestId, message, rating, email } = parsed.data

  // Validate review request exists and get projectId
  const [reviewRequest] = await db
    .select()
    .from(reviewRequests)
    .where(eq(reviewRequests.id, requestId))
    .limit(1)

  if (!reviewRequest) {
    return corsResponse({ error: 'Review request not found' }, { status: 404 })
  }

  const [feedback] = await db
    .insert(privateFeedback)
    .values({
      projectId: reviewRequest.projectId,
      reviewRequestId: requestId,
      endUserId: reviewRequest.endUserId,
      endUserEmail: email ?? reviewRequest.endUserEmail,
      message,
      npsScore: rating ?? reviewRequest.npsScore,
    })
    .returning()

  return corsResponse({ success: true, feedbackId: feedback.id }, { status: 201 })
}
