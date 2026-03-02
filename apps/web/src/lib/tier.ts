import { db, projects, subscriptions, reviewRequests, eq, count, sql, and } from '@reviewkit/db'

export type Tier = 'free' | 'starter' | 'pro'

const TIER_LIMITS = {
  free: {
    projects: 1,
    requestsPerMonth: 100,
    emailDigest: false,
    feedbackInbox: false,
    badgeWidget: false,
    csvExport: false,
  },
  starter: {
    projects: 3,
    requestsPerMonth: 1000,
    emailDigest: true,
    feedbackInbox: true,
    badgeWidget: false,
    csvExport: false,
  },
  pro: {
    projects: Infinity,
    requestsPerMonth: 10000,
    emailDigest: true,
    feedbackInbox: true,
    badgeWidget: true,
    csvExport: true,
  },
} as const

export async function getUserTier(userId: string): Promise<Tier> {
  const now = new Date()
  const [sub] = await db
    .select()
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.userId, userId),
        sql`${subscriptions.stripeCurrentPeriodEnd} > ${now}`,
        eq(subscriptions.status, 'active')
      )
    )
    .limit(1)

  if (!sub) return 'free'

  const starterPrice = process.env.STRIPE_PRICE_STARTER
  const proPrice = process.env.STRIPE_PRICE_PRO

  if (sub.stripePriceId === proPrice) return 'pro'
  if (sub.stripePriceId === starterPrice) return 'starter'
  return 'free'
}

export async function canCreateProject(userId: string): Promise<boolean> {
  const tier = await getUserTier(userId)
  const limit = TIER_LIMITS[tier].projects
  if (limit === Infinity) return true

  const [result] = await db
    .select({ count: count() })
    .from(projects)
    .where(eq(projects.userId, userId))

  return (result?.count ?? 0) < limit
}

export async function isOverRequestLimit(projectId: string, userId: string): Promise<boolean> {
  const tier = await getUserTier(userId)
  const limit = TIER_LIMITS[tier].requestsPerMonth

  const startOfMonth = new Date()
  startOfMonth.setDate(1)
  startOfMonth.setHours(0, 0, 0, 0)

  const [result] = await db
    .select({ count: count() })
    .from(reviewRequests)
    .where(
      and(
        eq(reviewRequests.projectId, projectId),
        sql`${reviewRequests.shownAt} >= ${startOfMonth}`
      )
    )

  return (result?.count ?? 0) >= limit
}

export function getTierLimits(tier: Tier) {
  return TIER_LIMITS[tier]
}
