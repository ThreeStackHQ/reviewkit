export * from './schema'
export * from './client'

// Re-export drizzle helpers for consuming packages
export { eq, and, or, gt, lt, gte, lte, desc, asc, count, sql, inArray, isNull, isNotNull } from 'drizzle-orm'

// Type exports
export type {
  InferSelectModel,
  InferInsertModel,
} from 'drizzle-orm'

import type {
  users,
  projects,
  reviewPlatforms,
  reviewRequests,
  reviewClicks,
  privateFeedback,
  subscriptions,
} from './schema'
import type { InferSelectModel, InferInsertModel } from 'drizzle-orm'

export type User = InferSelectModel<typeof users>
export type NewUser = InferInsertModel<typeof users>

export type Project = InferSelectModel<typeof projects>
export type NewProject = InferInsertModel<typeof projects>

export type ReviewPlatform = InferSelectModel<typeof reviewPlatforms>
export type NewReviewPlatform = InferInsertModel<typeof reviewPlatforms>

export type ReviewRequest = InferSelectModel<typeof reviewRequests>
export type NewReviewRequest = InferInsertModel<typeof reviewRequests>

export type ReviewClick = InferSelectModel<typeof reviewClicks>
export type NewReviewClick = InferInsertModel<typeof reviewClicks>

export type PrivateFeedback = InferSelectModel<typeof privateFeedback>
export type NewPrivateFeedback = InferInsertModel<typeof privateFeedback>

export type Subscription = InferSelectModel<typeof subscriptions>
export type NewSubscription = InferInsertModel<typeof subscriptions>
