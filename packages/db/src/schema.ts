import { pgTable, uuid, text, timestamp, integer, boolean, pgEnum, index } from 'drizzle-orm/pg-core'

// Review platforms enum
export const platformEnum = pgEnum('platform', ['g2', 'capterra', 'producthunt', 'appstore', 'googleplay', 'trustpilot', 'custom'])

// Users
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').notNull().unique(),
  name: text('name'),
  image: text('image'),
  stripeCustomerId: text('stripe_customer_id'),
  stripePriceId: text('stripe_price_id'),
  stripeCurrentPeriodEnd: timestamp('stripe_current_period_end'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// Subscriptions table
export const subscriptions = pgTable('subscriptions', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  stripeSubscriptionId: text('stripe_subscription_id').notNull().unique(),
  stripeCustomerId: text('stripe_customer_id').notNull(),
  stripePriceId: text('stripe_price_id').notNull(),
  stripeCurrentPeriodEnd: timestamp('stripe_current_period_end').notNull(),
  status: text('status').notNull(), // active | canceled | past_due | unpaid
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => [
  index('subscriptions_user_id_idx').on(table.userId),
])

// Projects (one per SaaS product)
export const projects = pgTable('projects', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: uuid('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  apiKey: text('api_key').notNull().unique(),
  positiveThreshold: integer('positive_threshold').default(9), // NPS >= 9 = happy
  negativeThreshold: integer('negative_threshold').default(6), // NPS <= 6 = unhappy
  feedbackFormUrl: text('feedback_form_url'), // where to send unhappy users
  widgetDelay: integer('widget_delay').default(3000), // ms delay before widget shows
  emailDigestEnabled: boolean('email_digest_enabled').default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
}, (table) => [
  index('projects_user_id_idx').on(table.userId),
  index('projects_user_id_created_at_idx').on(table.userId, table.createdAt),
])

// Review platforms configured per project
export const reviewPlatforms = pgTable('review_platforms', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  platform: platformEnum('platform').notNull(),
  name: text('name').notNull(), // Display name e.g. "Review us on G2"
  url: text('url').notNull(), // Direct link to review page
  isActive: boolean('is_active').default(true),
  sortOrder: integer('sort_order').default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => [
  index('review_platforms_project_id_idx').on(table.projectId),
  index('review_platforms_project_id_created_at_idx').on(table.projectId, table.createdAt),
])

// Review requests sent/shown to end users
export const reviewRequests = pgTable('review_requests', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  endUserId: text('end_user_id').notNull(), // your user's ID in your system
  endUserEmail: text('end_user_email'),
  npsScore: integer('nps_score'), // 0-10, optional
  sentiment: text('sentiment').notNull(), // 'positive' | 'negative' | 'neutral'
  shownAt: timestamp('shown_at').defaultNow().notNull(),
  dismissed: boolean('dismissed').default(false),
}, (table) => [
  index('review_requests_project_id_idx').on(table.projectId),
  index('review_requests_project_id_created_at_idx').on(table.projectId, table.shownAt),
  index('review_requests_project_id_end_user_id_idx').on(table.projectId, table.endUserId),
])

// Review click tracking
export const reviewClicks = pgTable('review_clicks', {
  id: uuid('id').primaryKey().defaultRandom(),
  reviewRequestId: uuid('review_request_id').notNull().references(() => reviewRequests.id, { onDelete: 'cascade' }),
  platformId: uuid('platform_id').notNull().references(() => reviewPlatforms.id, { onDelete: 'cascade' }),
  clickedAt: timestamp('clicked_at').defaultNow().notNull(),
}, (table) => [
  index('review_clicks_review_request_id_idx').on(table.reviewRequestId),
  index('review_clicks_platform_id_idx').on(table.platformId),
  index('review_clicks_platform_id_clicked_at_idx').on(table.platformId, table.clickedAt),
])

// Private feedback from unhappy users
export const privateFeedback = pgTable('private_feedback', {
  id: uuid('id').primaryKey().defaultRandom(),
  projectId: uuid('project_id').notNull().references(() => projects.id, { onDelete: 'cascade' }),
  reviewRequestId: uuid('review_request_id').references(() => reviewRequests.id),
  endUserId: text('end_user_id'),
  endUserEmail: text('end_user_email'),
  message: text('message').notNull(),
  npsScore: integer('nps_score'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  isRead: boolean('is_read').default(false),
}, (table) => [
  index('private_feedback_project_id_idx').on(table.projectId),
  index('private_feedback_project_id_created_at_idx').on(table.projectId, table.createdAt),
])
