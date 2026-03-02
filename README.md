# ReviewKit

**Turn happy customers into public reviews. Route unhappy ones to private feedback.**

Birdeye / Grade.us, but $9/mo — built for indie SaaS.

## How It Works

1. Install the widget (1 line of JS)
2. After a positive NPS (≥9), users see review platform buttons (G2, Capterra, ProductHunt, etc.)
3. After a negative NPS (≤6), users see a private feedback form (goes to your inbox, not the internet)
4. Track click rates per platform in your dashboard
5. Embed a star widget on your landing page showing aggregate review counts

## Quick Start

```html
<script src="https://cdn.reviewkit.threestack.io/widget.js" data-api-key="YOUR_API_KEY"></script>
<script>
  ReviewKit.identify('user_123', 'user@example.com')
  // After NPS survey or any positive signal:
  ReviewKit.showReviewPrompt({ npsScore: 9 })
</script>
```

## Tech Stack

- Next.js 15 + TypeScript
- PostgreSQL + Drizzle ORM
- Vanilla JS Widget (esbuild)
- Resend (email digests)
- Stripe ($9/mo billing)

## Pricing

- **Free:** 1 project, 100 review requests/mo
- **Starter:** $9/mo — 3 projects, 1,000 requests/mo, email digest, private feedback inbox
- **Pro:** $19/mo — unlimited projects, 10k requests/mo, embeddable rating widget, CSV export

## Deployment

`reviewkit.threestack.io` — Vercel (web) + Coolify (worker)
