import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { db, projects, eq, and } from '@reviewkit/db'

export const dynamic = 'force-dynamic'

const updateProjectSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  positiveThreshold: z.number().int().min(0).max(10).optional(),
  negativeThreshold: z.number().int().min(0).max(10).optional(),
  feedbackFormUrl: z.string().url().nullable().optional(),
  widgetDelay: z.number().int().min(0).optional(),
  emailDigestEnabled: z.boolean().optional(),
})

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
  const parsed = updateProjectSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input', issues: parsed.error.issues }, { status: 422 })
  }

  // Ownership check
  const [existing] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, id), eq(projects.userId, session.user.id)))
    .limit(1)

  if (!existing) {
    return NextResponse.json({ error: 'Project not found' }, { status: 404 })
  }

  const [updated] = await db
    .update(projects)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(projects.id, id))
    .returning()

  return NextResponse.json(updated)
}
