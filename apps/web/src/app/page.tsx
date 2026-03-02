import Link from 'next/link'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'ReviewKit — Route Reviews, Capture Feedback',
  description: 'Route happy users (NPS 9+) to G2, Capterra & ProductHunt automatically. Capture private feedback from unhappy users. $9/mo for indie SaaS.',
}

const PLATFORMS = ['🟢 G2', '🔵 Capterra', '🟠 ProductHunt', '🍎 App Store', '⭐ Trustpilot', '🌟 Google Reviews']

const HOW_IT_WORKS = [
  { icon: '🔌', title: 'Install', desc: 'Add our 5KB script to your app in minutes. Works with any stack — React, Vue, Vanilla JS.' },
  { icon: '⭐', title: 'Route', desc: 'Happy users (NPS ≥9) automatically see a review prompt for the platforms you choose.' },
  { icon: '🔒', title: 'Capture', desc: 'Unhappy users (NPS ≤6) get a private feedback form — protect your public rating and learn from churned users.' },
]

const COMPETITORS = [
  { name: 'Birdeye', price: '$100+/mo', highlight: false },
  { name: 'Grade.us', price: '$99/mo', highlight: false },
  { name: 'Trust.io', price: '$25/mo', highlight: false },
  { name: 'ReviewKit', price: '$9/mo', highlight: true, badge: '✓ Best Value' },
]

const PLANS = [
  {
    name: 'Free',
    price: '$0',
    per: '',
    features: ['100 requests/month', '1 project', '2 review platforms', 'Widget included'],
    cta: 'Get Started Free',
    popular: false,
  },
  {
    name: 'Starter',
    price: '$9',
    per: '/mo',
    features: ['10,000 requests/month', '5 projects', 'All review platforms', 'Email digest reports', 'Priority support'],
    cta: 'Get Started',
    popular: true,
  },
  {
    name: 'Pro',
    price: '$19',
    per: '/mo',
    features: ['100,000 requests/month', 'Unlimited projects', 'All platforms', 'Slack alert webhooks', 'Custom domain', 'Dedicated support'],
    cta: 'Go Pro',
    popular: false,
  },
]

const TESTIMONIALS = [
  { name: 'Sarah K.', title: 'Founder, DevFlow', quote: 'ReviewKit got us 3× more G2 reviews in 2 weeks. Setup took 5 minutes. Zero ongoing work.' },
  { name: 'Tom R.', title: 'CTO, BuildSaaS', quote: "The private feedback inbox is pure gold. We fixed 3 major UX issues we never knew existed." },
  { name: 'Maria J.', title: 'Solo founder, IndieMaker', quote: "Birdeye wanted $100+/mo. ReviewKit does everything I need for $9. It's a no-brainer." },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0a0f1a] text-white">
      {/* Sticky Header */}
      <header className="sticky top-0 z-50 border-b border-slate-800 bg-[#0a0f1a]/95 backdrop-blur">
        <div className="mx-auto max-w-6xl px-4 flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg">
            <span>⭐</span>
            <span className="text-amber-400">ReviewKit</span>
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm text-slate-400">
            <a href="#how-it-works" className="hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <Link href="/login" className="hover:text-white transition-colors">Sign In</Link>
          </nav>
          <Link
            href="/login"
            className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400 transition-colors"
          >
            Start Free
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden pt-24 pb-20">
        {/* Amber glow */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="h-[400px] w-[600px] rounded-full bg-amber-500/10 blur-[100px]" />
        </div>

        <div className="relative mx-auto max-w-4xl px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6">
            Route happy users to G2.<br />
            <span className="text-amber-400">Capture unhappy feedback privately.</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-400 mb-8 max-w-2xl mx-auto">
            Increase your review count on G2, Capterra &amp; ProductHunt — automatically. Stop bad feedback from going public.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12">
            <Link
              href="/login"
              className="w-full sm:w-auto rounded-xl bg-amber-500 px-8 py-3.5 text-base font-bold text-slate-900 hover:bg-amber-400 transition-colors"
            >
              Start Free — No credit card
            </Link>
            <a
              href="#how-it-works"
              className="w-full sm:w-auto rounded-xl border border-slate-600 px-8 py-3.5 text-base font-semibold text-white hover:border-slate-500 hover:bg-slate-800 transition-colors"
            >
              See How It Works
            </a>
          </div>

          {/* Code snippet */}
          <div className="mx-auto max-w-lg rounded-xl border border-slate-700 bg-slate-800 p-5 text-left font-mono text-sm shadow-2xl">
            <div className="flex items-center gap-2 mb-3">
              <span className="h-3 w-3 rounded-full bg-red-500" />
              <span className="h-3 w-3 rounded-full bg-yellow-500" />
              <span className="h-3 w-3 rounded-full bg-green-500" />
            </div>
            <pre className="text-slate-300 leading-relaxed overflow-x-auto">
              <span className="text-amber-400">ReviewKit</span>
              <span className="text-slate-400">.</span>
              <span className="text-blue-400">init</span>
              {'({\n'}
              {'  '}
              <span className="text-slate-400">apiKey</span>
              {': '}
              <span className="text-green-400">{`'rk_live_...'`}</span>
              {',\n  '}
              <span className="text-slate-400">trigger</span>
              {': '}
              <span className="text-green-400">{`'nps'`}</span>
              {',\n  '}
              <span className="text-slate-400">threshold</span>
              {': '}
              <span className="text-amber-400">9</span>
              {'  '}
              <span className="text-slate-500">// route NPS 9+ to review sites</span>
              {'\n})'}
            </pre>
          </div>
        </div>
      </section>

      {/* Platform logos */}
      <section className="border-y border-slate-800 py-8">
        <div className="mx-auto max-w-5xl px-4">
          <div className="flex flex-wrap items-center justify-center gap-3 text-sm text-slate-400">
            <span className="mr-2">Works with all major review platforms →</span>
            {PLATFORMS.map((p) => (
              <span key={p} className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-slate-300">
                {p}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20">
        <div className="mx-auto max-w-5xl px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-3">How it works</h2>
            <p className="text-slate-400">Set up once, collect reviews forever.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map((step, i) => (
              <div key={step.title} className="text-center">
                <div className="inline-flex items-center justify-center h-12 w-12 rounded-full bg-amber-500/20 text-2xl mb-4">
                  {step.icon}
                </div>
                <div className="text-xs text-amber-400 font-bold uppercase tracking-widest mb-2">Step {i + 1}</div>
                <h3 className="text-lg font-bold mb-2">{step.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Problem / Competitor */}
      <section className="bg-slate-900 py-16">
        <div className="mx-auto max-w-2xl px-4">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold mb-2">Review tools cost too much</h2>
            <p className="text-slate-400 text-sm">Indie SaaS deserves affordable review management.</p>
          </div>
          <div className="rounded-xl border border-slate-700 overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-800">
                <tr>
                  <th className="text-left px-6 py-3 text-sm font-semibold text-slate-300">Tool</th>
                  <th className="text-right px-6 py-3 text-sm font-semibold text-slate-300">Price</th>
                </tr>
              </thead>
              <tbody>
                {COMPETITORS.map((c) => (
                  <tr
                    key={c.name}
                    className={c.highlight ? 'bg-amber-500/10 border-y border-amber-500/30' : 'border-b border-slate-800'}
                  >
                    <td className={`px-6 py-4 text-sm font-medium ${c.highlight ? 'text-amber-400' : 'text-slate-300'}`}>
                      {c.name}
                      {c.badge && <span className="ml-2 rounded-full bg-amber-500 px-2 py-0.5 text-xs font-bold text-slate-900">{c.badge}</span>}
                    </td>
                    <td className={`px-6 py-4 text-sm text-right font-bold ${c.highlight ? 'text-amber-400' : 'text-slate-400'}`}>
                      {c.price}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20">
        <div className="mx-auto max-w-5xl px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-3">Simple, honest pricing</h2>
            <p className="text-slate-400">Start free. Upgrade when you grow.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`relative rounded-2xl border p-6 ${
                  plan.popular
                    ? 'border-amber-500 bg-slate-800 shadow-amber-500/10 shadow-2xl'
                    : 'border-slate-700 bg-slate-800'
                }`}
              >
                {plan.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="rounded-full bg-amber-500 px-4 py-1 text-xs font-bold text-slate-900">
                      Most Popular
                    </span>
                  </div>
                )}
                <h3 className="text-lg font-bold mb-1">{plan.name}</h3>
                <div className="flex items-end gap-0.5 mb-6">
                  <span className="text-3xl font-extrabold text-amber-400">{plan.price}</span>
                  <span className="text-slate-400 text-sm mb-0.5">{plan.per}</span>
                </div>
                <ul className="space-y-2.5 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                      <span className="text-green-400 flex-shrink-0">✓</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/login"
                  className={`block w-full rounded-xl py-2.5 text-center text-sm font-semibold transition-colors ${
                    plan.popular
                      ? 'bg-amber-500 text-slate-900 hover:bg-amber-400'
                      : 'border border-slate-600 text-slate-300 hover:border-slate-500 hover:text-white'
                  }`}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-slate-900 py-16">
        <div className="mx-auto max-w-5xl px-4">
          <h2 className="text-2xl font-bold text-center mb-10">Loved by indie founders</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="rounded-xl border border-slate-700 bg-slate-800 p-5">
                <p className="text-slate-300 text-sm leading-relaxed mb-4">&ldquo;{t.quote}&rdquo;</p>
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 font-bold text-sm">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.title}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-16">
        <div className="mx-auto max-w-2xl px-4 text-center">
          <div className="rounded-2xl bg-gradient-to-r from-amber-500/20 to-amber-600/20 border border-amber-500/30 p-12">
            <h2 className="text-3xl font-bold mb-3">Start collecting reviews today</h2>
            <p className="text-slate-400 mb-8">Join indie SaaS founders who replaced $100+/mo review tools with ReviewKit.</p>
            <Link
              href="/login"
              className="inline-block rounded-xl bg-white px-8 py-3.5 text-base font-bold text-slate-900 hover:bg-slate-100 transition-colors"
            >
              Create Free Account →
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-8">
        <div className="mx-auto max-w-5xl px-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-400">
            <span>⭐</span>
            <span>ReviewKit</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-slate-400">
            <a href="#how-it-works" className="hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <Link href="/login" className="hover:text-white transition-colors">Sign In</Link>
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
          </div>
          <p className="text-xs text-slate-600">© 2026 ReviewKit. Built for indie SaaS.</p>
        </div>
      </footer>
    </div>
  )
}
