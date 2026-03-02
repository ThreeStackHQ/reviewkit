'use client'

import { useEffect, useState, useCallback } from 'react'

interface Project {
  id: string
  name: string
}

interface FeedbackItem {
  id: string
  projectId: string
  endUserId: string | null
  endUserEmail: string | null
  message: string
  npsScore: number | null
  createdAt: string
  isRead: boolean
}

type Filter = 'all' | 'unread' | 'read'

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  return `${Math.floor(hours / 24)}d ago`
}

function getInitials(email: string | null, userId: string | null): string {
  if (email) return email[0].toUpperCase()
  if (userId) return userId[0].toUpperCase()
  return '?'
}

function NpsBadge({ score }: { score: number | null }) {
  if (score === null) return null
  const cls = score <= 6 ? 'bg-red-500/20 text-red-400' : score <= 8 ? 'bg-yellow-500/20 text-yellow-400' : 'bg-green-500/20 text-green-400'
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>NPS {score}</span>
}

export default function FeedbackPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [projectId, setProjectId] = useState<string>('')
  const [filter, setFilter] = useState<Filter>('all')
  const [feedback, setFeedback] = useState<FeedbackItem[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/projects')
      .then((r) => r.json())
      .then((data: Project[]) => {
        setProjects(data)
        if (data.length > 0) setProjectId(data[0].id)
      })
      .catch(() => {})
  }, [])

  const loadFeedback = useCallback(async (pid: string, f: Filter, p: number, append = false) => {
    if (!pid) return
    setLoading(true)
    const params = new URLSearchParams({ projectId: pid, page: String(p), limit: '10' })
    if (f !== 'all') params.set('isRead', f === 'read' ? 'true' : 'false')
    try {
      const res = await fetch(`/api/widget/feedback?${params}`)
      if (res.ok) {
        const data = await res.json()
        const items: FeedbackItem[] = Array.isArray(data) ? data : (data.items ?? [])
        setFeedback((prev) => append ? [...prev, ...items] : items)
        setHasMore(items.length === 10)
      }
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    setPage(1)
    loadFeedback(projectId, filter, 1, false)
  }, [projectId, filter, loadFeedback])

  async function toggleRead(item: FeedbackItem) {
    setTogglingId(item.id)
    // Optimistic update
    setFeedback((prev) => prev.map((f) => f.id === item.id ? { ...f, isRead: !f.isRead } : f))
    try {
      await fetch(`/api/widget/feedback/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isRead: !item.isRead }),
      })
    } catch {
      // Revert optimistic update
      setFeedback((prev) => prev.map((f) => f.id === item.id ? { ...f, isRead: item.isRead } : f))
    } finally {
      setTogglingId(null)
    }
  }

  function loadMore() {
    const nextPage = page + 1
    setPage(nextPage)
    loadFeedback(projectId, filter, nextPage, true)
  }

  const FILTER_TABS: { label: string; value: Filter }[] = [
    { label: 'All', value: 'all' },
    { label: 'Unread', value: 'unread' },
    { label: 'Read', value: 'read' },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-xl font-bold text-white">Private Feedback Inbox</h1>
        <select
          value={projectId}
          onChange={(e) => setProjectId(e.target.value)}
          className="rounded-lg bg-slate-700 border border-slate-600 px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
        >
          {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-1 border-b border-slate-700">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setFilter(tab.value)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
              filter === tab.value
                ? 'border-amber-500 text-amber-400'
                : 'border-transparent text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Feedback list */}
      {!projectId ? (
        <div className="text-center text-slate-400 py-12">Select a project to view feedback</div>
      ) : loading && feedback.length === 0 ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-slate-700 bg-slate-800 p-4 animate-pulse">
              <div className="flex gap-4">
                <div className="h-10 w-10 rounded-full bg-slate-700" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-32 rounded bg-slate-700" />
                  <div className="h-3 w-full rounded bg-slate-700" />
                  <div className="h-3 w-2/3 rounded bg-slate-700" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : feedback.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 p-12 text-center">
          <p className="text-slate-400 text-sm">No feedback yet.</p>
          <p className="text-slate-500 text-xs mt-1">Install the ReviewKit widget to start collecting private feedback from unhappy users.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {feedback.map((item) => (
            <div
              key={item.id}
              className={`rounded-xl border bg-slate-800 p-4 transition-colors ${
                !item.isRead ? 'border-amber-500/30' : 'border-slate-700'
              }`}
            >
              <div className="flex gap-4">
                {/* Avatar */}
                <div className="relative flex-shrink-0">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center text-sm font-bold ${
                    !item.isRead ? 'bg-amber-500 text-slate-900' : 'bg-slate-600 text-slate-300'
                  }`}>
                    {getInitials(item.endUserEmail, item.endUserId)}
                  </div>
                  {!item.isRead && (
                    <span className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-red-500 border-2 border-slate-800" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <span className="text-sm font-semibold text-white">
                      {item.endUserEmail ?? item.endUserId ?? 'Anonymous'}
                    </span>
                    {item.endUserEmail && item.endUserId && item.endUserEmail !== item.endUserId && (
                      <span className="text-xs text-slate-500">({item.endUserId})</span>
                    )}
                    <NpsBadge score={item.npsScore} />
                    <span className="text-xs text-slate-500">{timeAgo(item.createdAt)}</span>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed line-clamp-3">
                    {item.message}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col items-end gap-2 flex-shrink-0">
                  {item.endUserEmail && (
                    <a
                      href={`mailto:${item.endUserEmail}?subject=Re%3A+Your+feedback`}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs rounded-lg border border-slate-600 px-2 py-1 text-slate-400 hover:text-white hover:border-slate-500 transition-colors"
                    >
                      ✉️ Reply
                    </a>
                  )}
                  <button
                    onClick={() => toggleRead(item)}
                    disabled={togglingId === item.id}
                    className="text-slate-500 hover:text-amber-400 transition-colors text-sm"
                    title={item.isRead ? 'Mark as unread' : 'Mark as read'}
                  >
                    {item.isRead ? '👁' : '👁‍🗨'}
                  </button>
                </div>
              </div>
            </div>
          ))}

          {hasMore && (
            <div className="text-center pt-2">
              <button
                onClick={loadMore}
                disabled={loading}
                className="rounded-lg border border-slate-600 px-6 py-2 text-sm text-slate-400 hover:text-white hover:border-slate-500 transition-colors disabled:opacity-50"
              >
                {loading ? 'Loading…' : 'Load more'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
