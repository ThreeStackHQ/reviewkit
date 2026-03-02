import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { getUserTier, getTierLimits } from '@/lib/tier'

export default async function BillingPage() {
  const session = await auth()
  if (!session?.user?.id) redirect('/login')

  const tier = await getUserTier(session.user.id)
  const limits = getTierLimits(tier)

  const tierLabels: Record<string, string> = {
    free: 'Free',
    starter: 'Starter — $9/mo',
    pro: 'Pro — $19/mo',
  }

  const tierColors: Record<string, string> = {
    free: '#64748b',
    starter: '#6366f1',
    pro: '#8b5cf6',
  }

  return (
    <div style={{ padding: '32px', fontFamily: 'system-ui, sans-serif', maxWidth: '800px' }}>
      <h1 style={{ fontSize: '24px', fontWeight: '700', marginBottom: '4px' }}>Billing</h1>
      <p style={{ color: '#64748b', marginBottom: '32px' }}>Manage your ReviewKit subscription</p>

      {/* Current Plan */}
      <div
        style={{
          background: 'white',
          border: '1px solid #e2e8f0',
          borderRadius: '12px',
          padding: '24px',
          marginBottom: '24px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 4px' }}>Current Plan</p>
            <p
              style={{
                fontSize: '22px',
                fontWeight: '700',
                color: tierColors[tier] ?? '#0f172a',
                margin: 0,
              }}
            >
              {tierLabels[tier] ?? tier}
            </p>
          </div>
          <span
            style={{
              background: tier === 'free' ? '#f1f5f9' : '#ede9fe',
              color: tierColors[tier] ?? '#64748b',
              padding: '6px 14px',
              borderRadius: '20px',
              fontSize: '13px',
              fontWeight: '600',
            }}
          >
            {tier === 'free' ? 'Free' : 'Active'}
          </span>
        </div>

        <hr style={{ border: 'none', borderTop: '1px solid #f1f5f9', margin: '20px 0' }} />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px' }}>
          <div>
            <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 4px' }}>Projects</p>
            <p style={{ fontWeight: '600', margin: 0 }}>
              {limits.projects === Infinity ? 'Unlimited' : limits.projects}
            </p>
          </div>
          <div>
            <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 4px' }}>Requests/month</p>
            <p style={{ fontWeight: '600', margin: 0 }}>{limits.requestsPerMonth.toLocaleString()}</p>
          </div>
          <div>
            <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 4px' }}>Email digest</p>
            <p style={{ fontWeight: '600', margin: 0 }}>{limits.emailDigest ? '✅' : '❌'}</p>
          </div>
        </div>
      </div>

      {/* Plans */}
      {tier === 'free' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
          {/* Starter */}
          <div
            style={{
              background: 'white',
              border: '2px solid #6366f1',
              borderRadius: '12px',
              padding: '24px',
            }}
          >
            <h3 style={{ margin: '0 0 4px', fontSize: '18px' }}>Starter</h3>
            <p style={{ margin: '0 0 16px', color: '#64748b', fontSize: '14px' }}>
              For indie hackers
            </p>
            <p style={{ fontSize: '28px', fontWeight: '700', margin: '0 0 16px' }}>
              $9<span style={{ fontSize: '14px', fontWeight: '400', color: '#64748b' }}>/mo</span>
            </p>
            <ul style={{ margin: '0 0 24px', padding: '0 0 0 20px', color: '#374151', fontSize: '14px' }}>
              <li>3 projects</li>
              <li>1,000 requests/mo</li>
              <li>Email digest</li>
              <li>Feedback inbox</li>
            </ul>
            <form action="/api/stripe/checkout" method="POST">
              <input type="hidden" name="priceId" value={process.env.STRIPE_PRICE_STARTER ?? ''} />
              <button
                type="submit"
                style={{
                  width: '100%',
                  padding: '12px',
                  background: '#6366f1',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '15px',
                }}
              >
                Upgrade to Starter →
              </button>
            </form>
          </div>

          {/* Pro */}
          <div
            style={{
              background: 'white',
              border: '2px solid #8b5cf6',
              borderRadius: '12px',
              padding: '24px',
            }}
          >
            <h3 style={{ margin: '0 0 4px', fontSize: '18px' }}>Pro</h3>
            <p style={{ margin: '0 0 16px', color: '#64748b', fontSize: '14px' }}>
              For growing SaaS
            </p>
            <p style={{ fontSize: '28px', fontWeight: '700', margin: '0 0 16px' }}>
              $19<span style={{ fontSize: '14px', fontWeight: '400', color: '#64748b' }}>/mo</span>
            </p>
            <ul style={{ margin: '0 0 24px', padding: '0 0 0 20px', color: '#374151', fontSize: '14px' }}>
              <li>Unlimited projects</li>
              <li>10,000 requests/mo</li>
              <li>Everything in Starter</li>
              <li>Badge widget</li>
              <li>CSV export</li>
            </ul>
            <form action="/api/stripe/checkout" method="POST">
              <input type="hidden" name="priceId" value={process.env.STRIPE_PRICE_PRO ?? ''} />
              <button
                type="submit"
                style={{
                  width: '100%',
                  padding: '12px',
                  background: '#8b5cf6',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  fontSize: '15px',
                }}
              >
                Upgrade to Pro →
              </button>
            </form>
          </div>
        </div>
      )}

      {tier !== 'free' && (
        <div>
          <form action="/api/stripe/checkout" method="POST">
            <input type="hidden" name="priceId" value="" />
            <button
              type="submit"
              style={{
                padding: '12px 24px',
                background: 'white',
                color: '#64748b',
                border: '1px solid #e2e8f0',
                borderRadius: '8px',
                fontWeight: '500',
                cursor: 'pointer',
                fontSize: '14px',
              }}
            >
              Manage subscription →
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
