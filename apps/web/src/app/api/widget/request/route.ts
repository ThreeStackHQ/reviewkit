import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { db, projects, reviewRequests, reviewPlatforms, eq, and, sql, desc } from '@reviewkit/db'
import { rateLimit } from '@/lib/rate-limit'
import { corsResponse, corsOptionsResponse } from '@/lib/cors'
import { isOverRequestLimit } from '@/lib/tier'

export const dynamic = 'force-dynamic'

const requestSchema = z.object({
  userId: z.string().optional(),
  sentiment: z.enum(['positive', 'negative', 'neutral']),
  score: z.number().int().min(0).max(10).optional(),
})

export async function OPTIONS() {
  return corsOptionsResponse()
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0] ?? '127.0.0.1'
  if (!rateLimit(ip)) {
    return corsResponse({ error: 'Rate limit exceeded' }, { status: 429 })
  }

  const apiKey = req.headers.get('x-api-key')
  if (!apiKey) {
    return corsResponse({ error: 'Missing X-API-Key header' }, { status: 401 })
  }

  // Look up project by API key
  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.apiKey, apiKey))
    .limit(1)

  if (!project) {
    return corsResponse({ error: 'Invalid API key' }, { status: 401 })
  }

  const body = await req.json().catch(() => null)
  const parsed = requestSchema.safeParse(body)
  if (!parsed.success) {
    return corsResponse({ error: 'Invalid input', issues: parsed.error.issues }, { status: 422 })
  }

  const { userId, sentiment, score } = parsed.data
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

  // Check if user was already shown in last 30 days
  if (userId) {
    const [recent] = await db
      .select({ id: reviewRequests.id })
      .from(reviewRequests)
      .where(
        and(
          eq(reviewRequests.projectId, project.id),
          eq(reviewRequests.endUserId, userId),
          sql`${reviewRequests.shownAt} >= ${thirtyDaysAgo}`
        )
      )
      .limit(1)

    if (recent) {
      return corsResponse({ show: false, requestId: null, platforms: [] })
    }
  }

  // Check monthly request limit
  const overLimit = await isOverRequestLimit(project.id, project.userId)
  if (overLimit) {
    return corsResponse({ show: false, requestId: null, platforms: [] })
  }

  // Create review request row
  const [reviewRequest] = await db
    .insert(reviewRequests)
    .values({
      projectId: project.id,
      endUserId: userId ?? 'anonymous',
      sentiment,
      npsScore: score ?? null,
    })
    .returning()

  // Get active platforms for this project
  const platforms = await db
    .select()
    .from(reviewPlatforms)
    .where(and(eq(reviewPlatforms.projectId, project.id), eq(reviewPlatforms.isActive, true)))
    .orderBy(reviewPlatforms.sortOrder)

  // positive/neutral → show review platform buttons
  // negative → show inline feedback form (keeps bad reviews off internet)
  const isNegative = sentiment === 'negative'
  const showPlatforms = !isNegative && platforms.length > 0
  const showFeedback = isNegative

  return corsResponse({
    show: showPlatforms || showFeedback,
    sentiment,
    requestId: reviewRequest.id,
    platforms: showPlatforms
      ? platforms.map((p) => ({
          id: p.id,
          name: p.name,
          url: p.url,
          platform: p.platform,
          displayOrder: p.sortOrder,
        }))
      : [],
    feedbackFormUrl: isNegative ? project.feedbackFormUrl : null,
    widgetDelay: project.widgetDelay,
  })
}
