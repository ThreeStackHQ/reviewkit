import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { db, projects, reviewPlatforms, eq, and } from '@reviewkit/db'

export const dynamic = 'force-dynamic'

const addPlatformSchema = z.object({
  name: z.string().min(1).max(100),
  url: z.string().url(),
  platform: z.enum(['g2', 'capterra', 'producthunt', 'appstore', 'googleplay', 'trustpilot', 'custom']),
  sortOrder: z.number().int().min(0).optional(),
})

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const body = await req.json().catch(() => null)
  const parsed = addPlatformSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input', issues: parsed.error.issues }, { status: 422 })
  }

  // Ownership check
  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, id), eq(projects.userId, session.user.id)))
    .limit(1)

  if (!project) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  const [platform] = await db
    .insert(reviewPlatforms)
    .values({
      projectId: id,
      ...parsed.data,
    })
    .returning()

  return NextResponse.json(platform, { status: 201 })
}
