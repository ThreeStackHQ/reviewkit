/**
 * Startup environment variable validation.
 * Fails fast if required variables are missing.
 */

const required = [
  'DATABASE_URL',
  'NEXTAUTH_SECRET',
  'NEXTAUTH_URL',
  'GOOGLE_CLIENT_ID',
  'GOOGLE_CLIENT_SECRET',
  'GITHUB_ID',
  'GITHUB_SECRET',
  'STRIPE_SECRET_KEY',
  'STRIPE_WEBHOOK_SECRET',
  'STRIPE_PRICE_STARTER',
  'STRIPE_PRICE_PRO',
  'RESEND_API_KEY',
  'CRON_SECRET',
] as const

type RequiredEnvKey = (typeof required)[number]

const missing = required.filter((key) => !process.env[key])

if (missing.length > 0) {
  console.error(`[ReviewKit] Missing required environment variables:\n  ${missing.join('\n  ')}`)
  if (process.env.NODE_ENV === 'production') {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`)
  }
}

export const env = {
  databaseUrl: process.env.DATABASE_URL!,
  nextAuthSecret: process.env.NEXTAUTH_SECRET!,
  nextAuthUrl: process.env.NEXTAUTH_URL ?? 'http://localhost:3000',
  googleClientId: process.env.GOOGLE_CLIENT_ID!,
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET!,
  githubId: process.env.GITHUB_ID!,
  githubSecret: process.env.GITHUB_SECRET!,
  stripeSecretKey: process.env.STRIPE_SECRET_KEY!,
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET!,
  stripePriceStarter: process.env.STRIPE_PRICE_STARTER!,
  stripePricePro: process.env.STRIPE_PRICE_PRO!,
  resendApiKey: process.env.RESEND_API_KEY!,
  cronSecret: process.env.CRON_SECRET!,
} satisfies Record<string, string>
