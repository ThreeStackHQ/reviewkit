'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Project {
  id: string
  name: string
}

interface PlatformStat {
  platformId: string
  name: string
  clicks: number
  requests: number
  ctr: number
}

interface DayStat {
  date: string
  count: number
}

interface Stats {
  totalRequests: number
  positiveRequests: number
  negativeRequests: number
  reviewClicks: number
  privateFeedbackCount: number
  clicksByPlatform: PlatformStat[]
  requestsOverTime: DayStat[]
}

const PERIODS = ['7d', '30d'] as const
type Period = (typeof PERIODS)[number]

function KPICard({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800 p-5">
      <p className="text-sm text-slate-400 mb-1">{label}</p>
      <p className="text-2xl font-bold text-white">{value}</p>
      {sub && <p className="text-xs text-slate-500 mt-1">{sub}</p>}
    </div>
  )
}

export default function AnalyticsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [projectId, setProjectId] = useState<string>('')
  const [period, setPeriod] = useState<Period>('30d')
  const [stats, setStats] = useState<Stats | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch('/api/projects')
      .then((r) => r.json())
      .then((data: Project[]) => {
        setProjects(data)
        if (data.length > 0) setProjectId(data[0].id)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!projectId) return
    setLoading(true)
    fetch(`/api/projects/${projectId}/stats?period=${period}`)
      .then((r) => r.json())
      .then((data: Stats) => setStats(data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false))
  }, [projectId, period])

  const ctr = stats && stats.totalRequests > 0
    ? ((stats.reviewClicks / stats.totalRequests) * 100).toFixed(1)
    : '0.0'
  const positiveRate = stats && stats.totalRequests > 0
    ? ((stats.positiveRequests / stats.totalRequests) * 100).toFixed(1)
    : '0.0'

  const maxClicks = stats?.clicksByPlatform.reduce((m, p) => Math.max(m, p.clicks), 0) ?? 1

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-bold text-white">Analytics</h1>
        <div className="flex items-center gap-3">
          {/* Project selector */}
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="rounded-lg bg-slate-700 border border-slate-600 px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
          >
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>

          {/* Period toggle */}
          <div className="flex rounded-lg border border-slate-700 overflow-hidden">
            {PERIODS.map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-2 text-sm font-medium transition-colors ${
                  period === p ? 'bg-amber-500 text-slate-900' : 'bg-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 p-12 text-center">
          <p className="text-slate-400 mb-3">No projects yet.</p>
          <Link href="/projects" className="text-amber-400 hover:underline text-sm">Create a project →</Link>
        </div>
      ) : loading ? (
        <div className="text-center text-slate-400 py-12">Loading analytics…</div>
      ) : !stats ? (
        <div className="text-center text-slate-400 py-12">Failed to load analytics. Please try again.</div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard label="Review Requests" value={stats.totalRequests} sub={`${period} window`} />
            <KPICard label="Click-Through Rate" value={`${ctr}%`} sub={`${stats.reviewClicks} clicks`} />
            <KPICard label="Positive Rate" value={`${positiveRate}%`} sub={`${stats.positiveRequests} positive`} />
            <KPICard label="Private Feedback" value={stats.privateFeedbackCount} sub="captured privately" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Requests over time */}
            <div className="rounded-xl border border-slate-700 bg-slate-800 p-5">
              <h3 className="text-sm font-semibold text-white mb-4">Review Requests over Time</h3>
              {stats.requestsOverTime.length === 0 ? (
                <p className="text-slate-400 text-sm">No data yet</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-700">
                        <th className="text-left text-slate-400 pb-2 font-medium">Date</th>
                        <th className="text-right text-slate-400 pb-2 font-medium">Requests</th>
                        <th className="text-left text-slate-400 pb-2 pl-3 font-medium">Bar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {stats.requestsOverTime.slice(-10).map((d) => {
                        const maxReq = Math.max(...stats.requestsOverTime.map((x) => x.count), 1)
                        const pct = Math.round((d.count / maxReq) * 100)
                        return (
                          <tr key={d.date} className="border-b border-slate-700/50">
                            <td className="py-1.5 text-slate-300 text-xs">{d.date}</td>
                            <td className="py-1.5 text-right text-white font-medium text-xs">{d.count}</td>
                            <td className="py-1.5 pl-3">
                              <div className="bg-slate-700 rounded-full h-2 w-24">
                                <div
                                  className="bg-amber-500 h-2 rounded-full transition-all"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Clicks by Platform */}
            <div className="rounded-xl border border-slate-700 bg-slate-800 p-5">
              <h3 className="text-sm font-semibold text-white mb-4">Clicks by Platform</h3>
              {stats.clicksByPlatform.length === 0 ? (
                <p className="text-slate-400 text-sm">No platform data yet</p>
              ) : (
                <div className="space-y-3">
                  {stats.clicksByPlatform.map((p) => {
                    const pct = maxClicks > 0 ? Math.round((p.clicks / maxClicks) * 100) : 0
                    return (
                      <div key={p.platformId}>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm text-slate-300">{p.name}</span>
                          <span className="text-sm text-white font-medium">{p.clicks} clicks</span>
                        </div>
                        <div className="bg-slate-700 rounded-full h-2">
                          <div
                            className="bg-amber-500 h-2 rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Platform CTR Table */}
          <div className="rounded-xl border border-slate-700 bg-slate-800 p-5">
            <h3 className="text-sm font-semibold text-white mb-4">Platform CTR Breakdown</h3>
            {stats.clicksByPlatform.length === 0 ? (
              <p className="text-slate-400 text-sm">No platform data yet</p>
            ) : (
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-700">
                    <th className="text-left text-slate-400 pb-2 font-medium">Platform</th>
                    <th className="text-right text-slate-400 pb-2 font-medium">Requests</th>
                    <th className="text-right text-slate-400 pb-2 font-medium">Clicks</th>
                    <th className="text-right text-slate-400 pb-2 font-medium">CTR</th>
                  </tr>
                </thead>
                <tbody>
                  {[...stats.clicksByPlatform].sort((a, b) => b.ctr - a.ctr).map((p) => (
                    <tr key={p.platformId} className="border-b border-slate-700/50">
                      <td className="py-2 text-white">{p.name}</td>
                      <td className="py-2 text-right text-slate-300">{p.requests}</td>
                      <td className="py-2 text-right text-slate-300">{p.clicks}</td>
                      <td className="py-2 text-right">
                        <span className={`font-semibold ${p.ctr >= 40 ? 'text-green-400' : p.ctr >= 20 ? 'text-amber-400' : 'text-slate-400'}`}>
                          {p.ctr.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}
    </div>
  )
}
