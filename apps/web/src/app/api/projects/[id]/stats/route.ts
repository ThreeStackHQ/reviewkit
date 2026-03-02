import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db, projects, reviewPlatforms, reviewRequests, reviewClicks, eq, and, count, sql } from '@reviewkit/db'

export const dynamic = 'force-dynamic'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  // Ownership check
  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, id), eq(projects.userId, session.user.id)))
    .limit(1)

  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

  // Total requests last 30d
  const [totalRequests] = await db
    .select({ count: count() })
    .from(reviewRequests)
    .where(
      and(
        eq(reviewRequests.projectId, id),
        sql`${reviewRequests.shownAt} >= ${thirtyDaysAgo}`
      )
    )

  // Total clicks last 30d
  const [totalClicks] = await db
    .select({ count: count() })
    .from(reviewClicks)
    .innerJoin(reviewRequests, eq(reviewClicks.reviewRequestId, reviewRequests.id))
    .where(
      and(
        eq(reviewRequests.projectId, id),
        sql`${reviewClicks.clickedAt} >= ${thirtyDaysAgo}`
      )
    )

  // CTR by platform last 30d
  const platforms = await db
    .select()
    .from(reviewPlatforms)
    .where(eq(reviewPlatforms.projectId, id))

  const platformStats = await Promise.all(
    platforms.map(async (platform) => {
      const [clicks] = await db
        .select({ count: count() })
        .from(reviewClicks)
        .innerJoin(reviewRequests, eq(reviewClicks.reviewRequestId, reviewRequests.id))
        .where(
          and(
            eq(reviewClicks.platformId, platform.id),
            eq(reviewRequests.projectId, id),
            sql`${reviewClicks.clickedAt} >= ${thirtyDaysAgo}`
          )
        )

      const clickCount = clicks?.count ?? 0
      const requestCount = totalRequests?.count ?? 0
      const ctr = requestCount > 0 ? (clickCount / requestCount) * 100 : 0

      return {
        platformId: platform.id,
        platformName: platform.name,
        platform: platform.platform,
        clicks: clickCount,
        ctr: Math.round(ctr * 100) / 100,
      }
    })
  )

  const reqCount = totalRequests?.count ?? 0
  const clickCount = totalClicks?.count ?? 0

  return NextResponse.json({
    requests: reqCount,
    clicks: clickCount,
    overallCtr: reqCount > 0 ? Math.round((clickCount / reqCount) * 10000) / 100 : 0,
    platformStats,
    period: '30d',
  })
}
