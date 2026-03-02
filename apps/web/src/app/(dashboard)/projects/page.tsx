'use client'

import { useEffect, useState, useCallback } from 'react'

const PLATFORM_ICONS: Record<string, string> = {
  g2: '🟢',
  capterra: '🔵',
  producthunt: '🟠',
  appstore: '🍎',
  googleplay: '🤖',
  trustpilot: '⭐',
  custom: '🔗',
}
const PLATFORM_LABELS: Record<string, string> = {
  g2: 'G2',
  capterra: 'Capterra',
  producthunt: 'ProductHunt',
  appstore: 'App Store',
  googleplay: 'Google Play',
  trustpilot: 'Trustpilot',
  custom: 'Custom URL',
}
const PLATFORM_OPTIONS = Object.entries(PLATFORM_LABELS).map(([value, label]) => ({ value, label }))

interface Project {
  id: string
  name: string
  apiKey: string
  positiveThreshold: number
  negativeThreshold: number
  feedbackFormUrl: string | null
  widgetDelay: number
  emailDigestEnabled: boolean
  platformCount: number
  requestCount30d: number
}

interface Platform {
  id: string
  platform: string
  name: string
  url: string
  isActive: boolean
  sortOrder: number
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [platforms, setPlatforms] = useState<Platform[]>([])
  const [platformsLoading, setPlatformsLoading] = useState(false)

  // New project
  const [showNewProject, setShowNewProject] = useState(false)
  const [newProjectName, setNewProjectName] = useState('')
  const [creating, setCreating] = useState(false)

  // Add platform
  const [newPlatform, setNewPlatform] = useState({ platform: 'g2', url: '', name: '' })
  const [addingPlatform, setAddingPlatform] = useState(false)

  // Settings
  const [settings, setSettings] = useState({ positiveThreshold: 9, negativeThreshold: 6, feedbackFormUrl: '', widgetDelay: 3000, emailDigestEnabled: false })
  const [savingSettings, setSavingSettings] = useState(false)

  // Copy API key
  const [copiedId, setCopiedId] = useState<string | null>(null)

  // Toast
  const [toast, setToast] = useState<string | null>(null)
  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 2500) }

  async function loadProjects() {
    setLoading(true)
    try {
      const res = await fetch('/api/projects')
      if (res.ok) {
        const data: Project[] = await res.json()
        setProjects(data)
        if (data.length > 0 && !selectedId) setSelectedId(data[0].id)
      }
    } finally {
      setLoading(false)
    }
  }

  const loadPlatforms = useCallback(async (projectId: string) => {
    setPlatformsLoading(true)
    try {
      const res = await fetch(`/api/projects/${projectId}/platforms`)
      if (res.ok) setPlatforms(await res.json())
    } finally {
      setPlatformsLoading(false)
    }
  }, [])

  useEffect(() => { loadProjects() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (selectedId) {
      loadPlatforms(selectedId)
      const p = projects.find((p) => p.id === selectedId)
      if (p) setSettings({ positiveThreshold: p.positiveThreshold, negativeThreshold: p.negativeThreshold, feedbackFormUrl: p.feedbackFormUrl ?? '', widgetDelay: p.widgetDelay, emailDigestEnabled: p.emailDigestEnabled })
    }
  }, [selectedId, loadPlatforms]) // eslint-disable-line react-hooks/exhaustive-deps

  async function createProject() {
    if (!newProjectName.trim()) return
    setCreating(true)
    try {
      const res = await fetch('/api/projects', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: newProjectName.trim() }) })
      if (res.ok) {
        const p: Project = await res.json()
        setProjects((prev) => [{ ...p, platformCount: 0, requestCount30d: 0 }, ...prev])
        setSelectedId(p.id)
        setNewProjectName('')
        setShowNewProject(false)
        showToast('Project created!')
      }
    } finally {
      setCreating(false)
    }
  }

  async function deleteProject(id: string) {
    if (!confirm('Delete this project? This cannot be undone.')) return
    const res = await fetch(`/api/projects/${id}`, { method: 'DELETE' })
    if (res.ok) {
      setProjects((prev) => prev.filter((p) => p.id !== id))
      if (selectedId === id) setSelectedId(projects.find((p) => p.id !== id)?.id ?? null)
      showToast('Project deleted')
    }
  }

  async function addPlatform() {
    if (!selectedId || !newPlatform.url.trim()) return
    setAddingPlatform(true)
    try {
      const res = await fetch(`/api/projects/${selectedId}/platforms`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ platform: newPlatform.platform, url: newPlatform.url, name: newPlatform.name || PLATFORM_LABELS[newPlatform.platform] }),
      })
      if (res.ok) {
        await loadPlatforms(selectedId)
        setNewPlatform({ platform: 'g2', url: '', name: '' })
        showToast('Platform added!')
      }
    } finally {
      setAddingPlatform(false)
    }
  }

  async function deletePlatform(platformId: string) {
    if (!confirm('Remove this platform?')) return
    const res = await fetch(`/api/platforms/${platformId}`, { method: 'DELETE' })
    if (res.ok && selectedId) {
      setPlatforms((prev) => prev.filter((p) => p.id !== platformId))
      showToast('Platform removed')
    }
  }

  async function saveSettings() {
    if (!selectedId) return
    setSavingSettings(true)
    try {
      const res = await fetch(`/api/projects/${selectedId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          positiveThreshold: settings.positiveThreshold,
          negativeThreshold: settings.negativeThreshold,
          feedbackFormUrl: settings.feedbackFormUrl || null,
          widgetDelay: settings.widgetDelay,
          emailDigestEnabled: settings.emailDigestEnabled,
        }),
      })
      if (res.ok) {
        const updated = await res.json()
        setProjects((prev) => prev.map((p) => (p.id === selectedId ? { ...p, ...updated } : p)))
        showToast('Settings saved!')
      }
    } finally {
      setSavingSettings(false)
    }
  }

  function copyApiKey(project: Project) {
    navigator.clipboard.writeText(project.apiKey).then(() => {
      setCopiedId(project.id)
      setTimeout(() => setCopiedId(null), 2000)
    })
  }

  const selectedProject = projects.find((p) => p.id === selectedId)

  return (
    <div className="h-full p-6">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-900 shadow-lg">
          {toast}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center h-64 text-slate-400">Loading projects…</div>
      ) : (
        <div className="flex gap-6 h-full">
          {/* LEFT — Project list */}
          <div className="w-1/3 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">My Projects</h2>
              <button
                onClick={() => setShowNewProject(true)}
                className="rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-semibold text-slate-900 hover:bg-amber-400 transition-colors"
              >
                + New Project
              </button>
            </div>

            {/* New project form */}
            {showNewProject && (
              <div className="rounded-xl border border-amber-500/40 bg-slate-800 p-4 space-y-3">
                <input
                  className="w-full rounded-lg bg-slate-700 border border-slate-600 px-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
                  placeholder="Project name (e.g. Acme SaaS)"
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') createProject() }}
                  autoFocus
                />
                <div className="flex gap-2">
                  <button onClick={createProject} disabled={creating} className="flex-1 rounded-lg bg-amber-500 py-1.5 text-sm font-semibold text-slate-900 hover:bg-amber-400 disabled:opacity-50 transition-colors">
                    {creating ? 'Creating…' : 'Create'}
                  </button>
                  <button onClick={() => { setShowNewProject(false); setNewProjectName('') }} className="rounded-lg border border-slate-600 px-3 py-1.5 text-sm text-slate-400 hover:text-white transition-colors">
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {/* Project cards */}
            {projects.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-700 p-8 text-center text-slate-400 text-sm">
                No projects yet.<br />Create your first project to get started.
              </div>
            ) : (
              <div className="space-y-3 overflow-y-auto flex-1">
                {projects.map((p) => (
                  <div
                    key={p.id}
                    className={`rounded-xl border-2 bg-slate-800 p-4 cursor-pointer transition-colors ${selectedId === p.id ? 'border-amber-500' : 'border-slate-700 hover:border-slate-600'}`}
                    onClick={() => setSelectedId(p.id)}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className="font-semibold text-white">{p.name}</span>
                      <button
                        onClick={(e) => { e.stopPropagation(); deleteProject(p.id) }}
                        className="text-slate-500 hover:text-red-400 transition-colors text-sm"
                        title="Delete project"
                      >
                        🗑
                      </button>
                    </div>
                    <div className="flex gap-2 mb-3">
                      <span className="rounded-full bg-slate-700 px-2 py-0.5 text-xs text-slate-300">🔵 {p.platformCount} platforms</span>
                      <span className="rounded-full bg-slate-700 px-2 py-0.5 text-xs text-slate-300">📊 {p.requestCount30d} req/30d</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 text-xs text-slate-400 font-mono bg-slate-900 rounded px-2 py-1 truncate">
                        rk_live_{'•'.repeat(8)}
                      </code>
                      <button
                        onClick={(e) => { e.stopPropagation(); copyApiKey(p) }}
                        className="text-xs text-slate-400 hover:text-amber-400 transition-colors"
                        title="Copy API key"
                      >
                        {copiedId === p.id ? '✅' : '📋'}
                      </button>
                    </div>
                    {selectedId === p.id && (
                      <div className="mt-3">
                        <span className="inline-block rounded bg-amber-500/20 px-2 py-0.5 text-xs text-amber-400 font-medium">Selected →</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* RIGHT — Platform Config */}
          <div className="flex-1 overflow-y-auto space-y-6">
            {!selectedProject ? (
              <div className="flex items-center justify-center h-64 text-slate-400">
                Select a project to configure platforms
              </div>
            ) : (
              <>
                {/* Platforms */}
                <div className="rounded-xl border border-slate-700 bg-slate-800 p-6">
                  <h3 className="text-base font-bold text-white mb-4">
                    Review Platforms — <span className="text-amber-400">{selectedProject.name}</span>
                  </h3>

                  {platformsLoading ? (
                    <div className="text-slate-400 text-sm">Loading platforms…</div>
                  ) : platforms.length === 0 ? (
                    <div className="text-slate-400 text-sm mb-4">No platforms configured yet.</div>
                  ) : (
                    <div className="space-y-2 mb-4">
                      {platforms.map((pl) => (
                        <div key={pl.id} className="flex items-center gap-3 rounded-lg bg-slate-700/60 px-4 py-3">
                          <span className="text-lg">{PLATFORM_ICONS[pl.platform] ?? '🔗'}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white">{pl.name}</p>
                            <p className="text-xs text-slate-400 truncate">{pl.url}</p>
                          </div>
                          <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${pl.isActive ? 'bg-green-500/20 text-green-400' : 'bg-slate-600 text-slate-400'}`}>
                            {pl.isActive ? 'Active' : 'Inactive'}
                          </span>
                          <button
                            onClick={() => deletePlatform(pl.id)}
                            className="text-slate-500 hover:text-red-400 transition-colors text-sm"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Add Platform form */}
                  <div className="border-t border-slate-700 pt-4">
                    <p className="text-sm font-semibold text-slate-300 mb-3">Add Platform</p>
                    <div className="grid grid-cols-3 gap-2 mb-2">
                      <select
                        value={newPlatform.platform}
                        onChange={(e) => setNewPlatform((prev) => ({ ...prev, platform: e.target.value, name: PLATFORM_LABELS[e.target.value] ?? '' }))}
                        className="rounded-lg bg-slate-700 border border-slate-600 px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
                      >
                        {PLATFORM_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                      </select>
                      <input
                        placeholder="Review page URL"
                        value={newPlatform.url}
                        onChange={(e) => setNewPlatform((prev) => ({ ...prev, url: e.target.value }))}
                        className="col-span-2 rounded-lg bg-slate-700 border border-slate-600 px-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div className="flex gap-2">
                      <input
                        placeholder="Display name (optional)"
                        value={newPlatform.name}
                        onChange={(e) => setNewPlatform((prev) => ({ ...prev, name: e.target.value }))}
                        className="flex-1 rounded-lg bg-slate-700 border border-slate-600 px-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
                      />
                      <button
                        onClick={addPlatform}
                        disabled={addingPlatform || !newPlatform.url.trim()}
                        className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400 disabled:opacity-50 transition-colors"
                      >
                        {addingPlatform ? 'Adding…' : '+ Add'}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Project Settings */}
                <div className="rounded-xl border border-slate-700 bg-slate-800 p-6">
                  <h3 className="text-base font-bold text-white mb-4">Project Settings</h3>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1">NPS Positive Threshold (≥)</label>
                        <input
                          type="number" min={0} max={10}
                          value={settings.positiveThreshold}
                          onChange={(e) => setSettings((s) => ({ ...s, positiveThreshold: parseInt(e.target.value) || 9 }))}
                          className="w-full rounded-lg bg-slate-700 border border-slate-600 px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
                        />
                        <p className="text-xs text-slate-500 mt-1">Users with NPS ≥ this are routed to review sites</p>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-400 mb-1">Widget Delay (ms)</label>
                        <input
                          type="number" min={0}
                          value={settings.widgetDelay}
                          onChange={(e) => setSettings((s) => ({ ...s, widgetDelay: parseInt(e.target.value) || 3000 }))}
                          className="w-full rounded-lg bg-slate-700 border border-slate-600 px-3 py-2 text-sm text-white focus:outline-none focus:border-amber-500"
                        />
                        <p className="text-xs text-slate-500 mt-1">Delay before widget appears (ms)</p>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-400 mb-1">Private Feedback Form URL (optional)</label>
                      <input
                        placeholder="https://your-app.com/feedback"
                        value={settings.feedbackFormUrl}
                        onChange={(e) => setSettings((s) => ({ ...s, feedbackFormUrl: e.target.value }))}
                        className="w-full rounded-lg bg-slate-700 border border-slate-600 px-3 py-2 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id="emailDigest"
                        checked={settings.emailDigestEnabled}
                        onChange={(e) => setSettings((s) => ({ ...s, emailDigestEnabled: e.target.checked }))}
                        className="h-4 w-4 rounded accent-amber-500"
                      />
                      <label htmlFor="emailDigest" className="text-sm text-slate-300">Weekly email digest</label>
                    </div>
                    <button
                      onClick={saveSettings}
                      disabled={savingSettings}
                      className="rounded-lg bg-amber-500 px-6 py-2 text-sm font-semibold text-slate-900 hover:bg-amber-400 disabled:opacity-50 transition-colors"
                    >
                      {savingSettings ? 'Saving…' : 'Save Settings'}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
