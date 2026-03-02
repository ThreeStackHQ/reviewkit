import { NextRequest, NextResponse } from 'next/server'
import { db, projects, reviewRequests, reviewClicks, reviewPlatforms, eq, and, count, sql } from '@reviewkit/db'
import { corsHeaders } from '@/lib/cors'

export const dynamic = 'force-dynamic'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ projectId: string }> }
) {
  const { projectId } = await params

  const [project] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1)

  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404, headers: corsHeaders() })
  }

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

  const [totalRequestsResult] = await db
    .select({ count: count() })
    .from(reviewRequests)
    .where(eq(reviewRequests.projectId, projectId))

  const [totalClicksResult] = await db
    .select({ count: count() })
    .from(reviewClicks)
    .innerJoin(reviewRequests, eq(reviewClicks.reviewRequestId, reviewRequests.id))
    .where(eq(reviewRequests.projectId, projectId))

  const totalRequests = totalRequestsResult?.count ?? 0
  const totalClicks = totalClicksResult?.count ?? 0
  const avgClickRate = totalRequests > 0
    ? Math.round((totalClicks / totalRequests) * 10000) / 100
    : 0

  // Get active platform names
  const platformRows = await db
    .select({ platform: reviewPlatforms.platform, name: reviewPlatforms.name })
    .from(reviewPlatforms)
    .where(and(eq(reviewPlatforms.projectId, projectId), eq(reviewPlatforms.isActive, true)))
    .orderBy(reviewPlatforms.sortOrder)

  const platforms = platformRows.map((p) => p.platform)

  const response = NextResponse.json(
    {
      avgClickRate,
      totalRequests,
      platforms,
    },
    {
      headers: {
        ...corsHeaders(),
        'Cache-Control': 'public, max-age=3600',
      },
    }
  )

  return response
}

export async function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: corsHeaders(),
  })
}
