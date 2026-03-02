'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'

const PLANS = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    features: ['100 requests/mo', '1 project', '2 platforms', 'Widget included', 'Community support'],
  },
  {
    id: 'starter',
    name: 'Starter',
    price: '$9/mo',
    features: ['10,000 requests/mo', '5 projects', 'All platforms', 'Email digest', 'Priority support'],
    popular: true,
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$19/mo',
    features: ['100,000 requests/mo', 'Unlimited projects', 'All platforms', 'Slack alerts', 'Custom domain', 'Dedicated support'],
  },
]

export default function BillingPage() {
  const { data: session } = useSession()
  const [loading, setLoading] = useState<string | null>(null)

  // Determine current plan from session (stripePriceId presence)
  const currentPlan = (session?.user as { stripePriceId?: string } | undefined)?.stripePriceId ? 'starter' : 'free'

  async function upgrade(plan: 'starter' | 'pro') {
    setLoading(plan)
    try {
      const res = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      })
      if (res.ok) {
        const { url } = await res.json()
        if (url) window.location.href = url
      }
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className="p-6 max-w-4xl">
      <h1 className="text-xl font-bold text-white mb-2">Billing</h1>
      <p className="text-sm text-slate-400 mb-8">
        Current plan: <span className="text-amber-400 font-semibold capitalize">{currentPlan}</span>
      </p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PLANS.map((plan) => {
          const isCurrent = plan.id === currentPlan
          return (
            <div
              key={plan.id}
              className={`rounded-xl border p-6 relative ${
                plan.popular
                  ? 'border-amber-500 bg-slate-800'
                  : isCurrent
                  ? 'border-slate-500 bg-slate-800'
                  : 'border-slate-700 bg-slate-800'
              }`}
            >
              {plan.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-amber-500 px-3 py-0.5 text-xs font-bold text-slate-900">
                  Most Popular
                </span>
              )}
              {isCurrent && (
                <span className="absolute -top-3 right-4 rounded-full bg-green-500 px-3 py-0.5 text-xs font-bold text-white">
                  Current Plan
                </span>
              )}

              <h3 className="text-lg font-bold text-white mb-1">{plan.name}</h3>
              <p className="text-2xl font-bold text-amber-400 mb-4">{plan.price}</p>

              <ul className="space-y-2 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                    <span className="text-green-400">✓</span>
                    {f}
                  </li>
                ))}
              </ul>

              {plan.id === 'free' ? (
                <button disabled className="w-full rounded-lg border border-slate-600 py-2 text-sm text-slate-400 cursor-not-allowed">
                  {isCurrent ? 'Current Plan' : 'Free'}
                </button>
              ) : isCurrent ? (
                <button disabled className="w-full rounded-lg border border-slate-600 py-2 text-sm text-slate-400 cursor-not-allowed">
                  Current Plan
                </button>
              ) : (
                <button
                  onClick={() => upgrade(plan.id as 'starter' | 'pro')}
                  disabled={!!loading}
                  className="w-full rounded-lg bg-amber-500 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400 disabled:opacity-50 transition-colors"
                >
                  {loading === plan.id ? 'Redirecting…' : `Upgrade to ${plan.name}`}
                </button>
              )}
            </div>
          )
        })}
      </div>

      <div className="mt-8 rounded-xl border border-slate-700 bg-slate-800 p-4">
        <h3 className="text-sm font-semibold text-white mb-2">FAQ</h3>
        <div className="space-y-3 text-sm text-slate-400">
          <p><strong className="text-slate-300">Can I cancel anytime?</strong> Yes, cancel any time from your billing portal. No lock-in.</p>
          <p><strong className="text-slate-300">What happens if I exceed my request limit?</strong> We pause new requests until the next billing cycle. Your existing data is safe.</p>
          <p><strong className="text-slate-300">Do you offer refunds?</strong> Yes, we offer a 14-day money-back guarantee — no questions asked.</p>
        </div>
      </div>
    </div>
  )
}
