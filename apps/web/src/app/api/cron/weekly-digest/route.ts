import { NextRequest, NextResponse } from 'next/server'
import { db, projects, users, reviewRequests, reviewClicks, reviewPlatforms, privateFeedback, eq, and, sql, count, desc } from '@reviewkit/db'
import { Resend } from 'resend'

export const dynamic = 'force-dynamic'

function getResend() {
  return new Resend(process.env.RESEND_API_KEY!)
}

function escapeHtml(str: string): string {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

function weeklyDigestHtml(params: {
  projectName: string
  userName: string
  requests: number
  clicks: number
  ctr: number
  newFeedback: number
  topPlatform: string | null
  dashboardUrl: string
}): string {
  const { projectName, userName, requests, clicks, ctr, newFeedback, topPlatform, dashboardUrl } = params
  const safeProjectName = escapeHtml(projectName)
  const safeUserName = escapeHtml(userName)
  const safeDashboardUrl = escapeHtml(dashboardUrl)
  const safeTopPlatform = topPlatform ? escapeHtml(topPlatform) : null

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ReviewKit Weekly Digest</title>
</head>
<body style="margin:0;padding:0;background:#f8fafc;font-family:system-ui,-apple-system,sans-serif;">
  <div style="max-width:560px;margin:40px auto;background:white;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.06);">
    <!-- Header -->
    <div style="background:linear-gradient(135deg,#6366f1,#8b5cf6);padding:32px;text-align:center;">
      <div style="font-size:32px;margin-bottom:8px;">⭐</div>
      <h1 style="margin:0;color:white;font-size:22px;font-weight:700;">ReviewKit Weekly Digest</h1>
      <p style="margin:8px 0 0;color:rgba(255,255,255,0.8);font-size:14px;">${safeProjectName}</p>
    </div>
    <!-- Body -->
    <div style="padding:32px;">
      <p style="color:#374151;margin:0 0 24px;">Hi ${safeUserName},</p>
      <p style="color:#374151;margin:0 0 24px;">Here&apos;s your weekly summary for <strong>${safeProjectName}</strong>:</p>

      <!-- Stats grid -->
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:24px;">
        <div style="background:#f0f9ff;border-radius:12px;padding:20px;text-align:center;">
          <div style="font-size:32px;font-weight:700;color:#0ea5e9;">${requests}</div>
          <div style="font-size:13px;color:#64748b;margin-top:4px;">Review requests</div>
        </div>
        <div style="background:#f0fdf4;border-radius:12px;padding:20px;text-align:center;">
          <div style="font-size:32px;font-weight:700;color:#22c55e;">${clicks}</div>
          <div style="font-size:13px;color:#64748b;margin-top:4px;">Review clicks</div>
        </div>
        <div style="background:#fefce8;border-radius:12px;padding:20px;text-align:center;">
          <div style="font-size:32px;font-weight:700;color:#eab308;">${ctr}%</div>
          <div style="font-size:13px;color:#64748b;margin-top:4px;">Click-through rate</div>
        </div>
        <div style="background:#fdf4ff;border-radius:12px;padding:20px;text-align:center;">
          <div style="font-size:32px;font-weight:700;color:#a855f7;">${newFeedback}</div>
          <div style="font-size:13px;color:#64748b;margin-top:4px;">Private feedback</div>
        </div>
      </div>

      ${safeTopPlatform ? `<p style="color:#374151;margin:0 0 24px;">🏆 <strong>Top platform this week:</strong> ${safeTopPlatform}</p>` : ''}

      <!-- CTA -->
      <div style="text-align:center;margin-top:32px;">
        <a href="${safeDashboardUrl}" style="display:inline-block;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:white;text-decoration:none;padding:14px 32px;border-radius:8px;font-weight:600;font-size:15px;">
          View Dashboard →
        </a>
      </div>
    </div>
    <!-- Footer -->
    <div style="padding:24px 32px;border-top:1px solid #f1f5f9;text-align:center;">
      <p style="color:#94a3b8;font-size:12px;margin:0;">
        ReviewKit · digest@reviewkit.threestack.io<br>
        To stop receiving these emails, <a href="${safeDashboardUrl}/settings" style="color:#6366f1;">disable digest in settings</a>.
      </p>
    </div>
  </div>
</body>
</html>`
}

export async function POST(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
  const appUrl = process.env.NEXTAUTH_URL ?? 'https://reviewkit.threestack.io'

  // Get all projects with email digest enabled
  const digestProjects = await db
    .select()
    .from(projects)
    .where(eq(projects.emailDigestEnabled, true))

  const results: Array<{ projectId: string; status: string }> = []

  for (const project of digestProjects) {
    try {
      // Get project owner
      const [owner] = await db
        .select()
        .from(users)
        .where(eq(users.id, project.userId))
        .limit(1)

      if (!owner?.email) continue

      // Count requests this week
      const [requestsResult] = await db
        .select({ count: count() })
        .from(reviewRequests)
        .where(
          and(
            eq(reviewRequests.projectId, project.id),
            sql`${reviewRequests.shownAt} >= ${weekAgo}`
          )
        )

      // Count clicks this week
      const [clicksResult] = await db
        .select({ count: count() })
        .from(reviewClicks)
        .innerJoin(reviewRequests, eq(reviewClicks.reviewRequestId, reviewRequests.id))
        .where(
          and(
            eq(reviewRequests.projectId, project.id),
            sql`${reviewClicks.clickedAt} >= ${weekAgo}`
          )
        )

      // Count new private feedback this week
      const [feedbackResult] = await db
        .select({ count: count() })
        .from(privateFeedback)
        .where(
          and(
            eq(privateFeedback.projectId, project.id),
            sql`${privateFeedback.createdAt} >= ${weekAgo}`
          )
        )

      const requests = requestsResult?.count ?? 0
      const clicks = clicksResult?.count ?? 0
      const newFeedback = feedbackResult?.count ?? 0
      const ctr = requests > 0 ? Math.round((clicks / requests) * 10000) / 100 : 0

      // Find top performing platform (most clicks this week)
      const platformClickCounts = await db
        .select({
          platformId: reviewClicks.platformId,
          clicks: count(),
        })
        .from(reviewClicks)
        .innerJoin(reviewRequests, eq(reviewClicks.reviewRequestId, reviewRequests.id))
        .where(
          and(
            eq(reviewRequests.projectId, project.id),
            sql`${reviewClicks.clickedAt} >= ${weekAgo}`
          )
        )
        .groupBy(reviewClicks.platformId)
        .orderBy(desc(count()))
        .limit(1)

      let topPlatform: string | null = null
      if (platformClickCounts[0]) {
        const [platform] = await db
          .select({ name: reviewPlatforms.name })
          .from(reviewPlatforms)
          .where(eq(reviewPlatforms.id, platformClickCounts[0].platformId))
          .limit(1)
        topPlatform = platform?.name ?? null
      }

      // Send email via Resend
      await getResend().emails.send({
        from: 'ReviewKit Digest <digest@reviewkit.threestack.io>',
        to: owner.email,
        subject: `📊 ${project.name} — Weekly Review Digest`,
        html: weeklyDigestHtml({
          projectName: project.name,
          userName: owner.name ?? owner.email,
          requests,
          clicks,
          ctr,
          newFeedback,
          topPlatform,
          dashboardUrl: `${appUrl}/dashboard`,
        }),
      })

      results.push({ projectId: project.id, status: 'sent' })
    } catch (err) {
      results.push({ projectId: project.id, status: 'error' })
    }
  }

  return NextResponse.json({ processed: results.length, results })
}
