import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { db, projects, reviewPlatforms, eq, and } from '@reviewkit/db'

export const dynamic = 'force-dynamic'

const updatePlatformSchema = z.object({
  isActive: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
  name: z.string().min(1).max(100).optional(),
  url: z.string().url().optional(),
})

async function getPlatformWithOwnership(platformId: string, userId: string) {
  const [platform] = await db
    .select()
    .from(reviewPlatforms)
    .where(eq(reviewPlatforms.id, platformId))
    .limit(1)

  if (!platform) return null

  const [project] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, platform.projectId), eq(projects.userId, userId)))
    .limit(1)

  if (!project) return null
  return platform
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params
  const body = await req.json().catch(() => null)
  const parsed = updatePlatformSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input', issues: parsed.error.issues }, { status: 422 })
  }

  const platform = await getPlatformWithOwnership(id, session.user.id)
  if (!platform) {
    return NextResponse.json({ error: 'Platform not found' }, { status: 404 })
  }

  const [updated] = await db
    .update(reviewPlatforms)
    .set(parsed.data)
    .where(eq(reviewPlatforms.id, id))
    .returning()

  return NextResponse.json(updated)
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { id } = await params

  const platform = await getPlatformWithOwnership(id, session.user.id)
  if (!platform) {
    return NextResponse.json({ error: 'Platform not found' }, { status: 404 })
  }

  await db.delete(reviewPlatforms).where(eq(reviewPlatforms.id, id))
  return new NextResponse(null, { status: 204 })
}
