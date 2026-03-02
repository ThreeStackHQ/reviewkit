'use client'

import { useSession } from 'next-auth/react'

export default function SettingsPage() {
  const { data: session } = useSession()

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-xl font-bold text-white mb-6">Settings</h1>

      <div className="rounded-xl border border-slate-700 bg-slate-800 p-6 space-y-4">
        <h2 className="text-base font-semibold text-white">Account</h2>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Email</label>
          <p className="text-sm text-slate-300 bg-slate-700 rounded-lg px-3 py-2">{session?.user?.email ?? '—'}</p>
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-400 mb-1">Name</label>
          <p className="text-sm text-slate-300 bg-slate-700 rounded-lg px-3 py-2">{session?.user?.name ?? '—'}</p>
        </div>
        <div className="pt-2 border-t border-slate-700">
          <p className="text-xs text-slate-500">Additional settings (password change, email notifications, API keys) coming soon.</p>
        </div>
      </div>
    </div>
  )
}
