import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { db, projects, reviewPlatforms, reviewRequests, users, eq, and, count, sql, desc } from '@reviewkit/db'
import { canCreateProject } from '@/lib/tier'
import crypto from 'crypto'

export const dynamic = 'force-dynamic'

const createProjectSchema = z.object({
  name: z.string().min(1).max(100),
})

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json().catch(() => null)
  const parsed = createProjectSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input', issues: parsed.error.issues }, { status: 422 })
  }

  // Check tier limits
  const canCreate = await canCreateProject(session.user.id)
  if (!canCreate) {
    return NextResponse.json({ error: 'Project limit reached for your plan. Upgrade to create more.' }, { status: 403 })
  }

  const apiKey = 'rk_live_' + crypto.randomBytes(32).toString('hex')

  const [project] = await db
    .insert(projects)
    .values({
      userId: session.user.id,
      name: parsed.data.name,
      apiKey,
    })
    .returning()

  return NextResponse.json(project, { status: 201 })
}

export async function GET(_req: NextRequest) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)

  // Get projects with platform count and request count last 30d
  const userProjects = await db
    .select()
    .from(projects)
    .where(eq(projects.userId, session.user.id))
    .orderBy(desc(projects.createdAt))

  const projectsWithStats = await Promise.all(
    userProjects.map(async (project) => {
      const [platformCount] = await db
        .select({ count: count() })
        .from(reviewPlatforms)
        .where(eq(reviewPlatforms.projectId, project.id))

      const [requestCount] = await db
        .select({ count: count() })
        .from(reviewRequests)
        .where(
          and(
            eq(reviewRequests.projectId, project.id),
            sql`${reviewRequests.shownAt} >= ${thirtyDaysAgo}`
          )
        )

      return {
        ...project,
        platformCount: platformCount?.count ?? 0,
        requestCount30d: requestCount?.count ?? 0,
      }
    })
  )

  return NextResponse.json(projectsWithStats)
}
