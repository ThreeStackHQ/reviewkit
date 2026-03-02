import { NextRequest, NextResponse } from 'next/server'
import { db, subscriptions, users, eq } from '@reviewkit/db'
import { getStripe } from '@/lib/stripe'
import type Stripe from 'stripe'

export const dynamic = 'force-dynamic'

async function upsertSubscription(sub: Stripe.Subscription, userId: string) {
  const priceId = sub.items.data[0]?.price.id ?? ''
  const currentPeriodEnd = new Date((sub.current_period_end) * 1000)

  const existing = await db
    .select({ id: subscriptions.id })
    .from(subscriptions)
    .where(eq(subscriptions.stripeSubscriptionId, sub.id))
    .limit(1)

  if (existing.length > 0) {
    await db
      .update(subscriptions)
      .set({
        stripePriceId: priceId,
        stripeCurrentPeriodEnd: currentPeriodEnd,
        status: sub.status,
        updatedAt: new Date(),
      })
      .where(eq(subscriptions.stripeSubscriptionId, sub.id))
  } else {
    await db.insert(subscriptions).values({
      userId,
      stripeSubscriptionId: sub.id,
      stripeCustomerId: sub.customer as string,
      stripePriceId: priceId,
      stripeCurrentPeriodEnd: currentPeriodEnd,
      status: sub.status,
    })
  }

  // Keep users table in sync
  await db
    .update(users)
    .set({
      stripeCustomerId: sub.customer as string,
      stripePriceId: priceId,
      stripeCurrentPeriodEnd: currentPeriodEnd,
    })
    .where(eq(users.id, userId))
}

async function getUserIdFromCustomer(customerId: string): Promise<string | null> {
  const [user] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.stripeCustomerId, customerId))
    .limit(1)
  return user?.id ?? null
}

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')

  if (!sig) {
    return NextResponse.json({ error: 'Missing stripe-signature' }, { status: 400 })
  }

  const stripe = getStripe()
  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return NextResponse.json({ error: 'Webhook signature verification failed' }, { status: 400 })
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session
      if (session.mode !== 'subscription') break

      const userId = session.metadata?.userId
      if (!userId) break

      const subscription = await stripe.subscriptions.retrieve(session.subscription as string)
      await upsertSubscription(subscription, userId)
      break
    }

    case 'customer.subscription.updated': {
      const sub = event.data.object as Stripe.Subscription
      const userId =
        (sub.metadata?.userId as string | undefined) ??
        (await getUserIdFromCustomer(sub.customer as string))
      if (!userId) break
      await upsertSubscription(sub, userId)
      break
    }

    case 'customer.subscription.deleted': {
      const sub = event.data.object as Stripe.Subscription
      const userId =
        (sub.metadata?.userId as string | undefined) ??
        (await getUserIdFromCustomer(sub.customer as string))
      if (!userId) break
      await upsertSubscription(sub, userId)

      // Clear user tier fields
      await db
        .update(users)
        .set({ stripePriceId: null, stripeCurrentPeriodEnd: null })
        .where(eq(users.id, userId))
      break
    }
  }

  return NextResponse.json({ received: true })
}
