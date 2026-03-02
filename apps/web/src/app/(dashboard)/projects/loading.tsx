export default function ProjectsLoading() {
  return (
    <div className="h-full p-6">
      <div className="flex gap-6 h-full">
        <div className="w-1/3 space-y-4">
          <div className="flex items-center justify-between">
            <div className="h-7 w-32 rounded-lg bg-slate-700 animate-pulse" />
            <div className="h-8 w-28 rounded-lg bg-slate-700 animate-pulse" />
          </div>
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-xl border border-slate-700 bg-slate-800 p-4 space-y-3">
              <div className="h-5 w-32 rounded bg-slate-700 animate-pulse" />
              <div className="flex gap-2">
                <div className="h-4 w-24 rounded-full bg-slate-700 animate-pulse" />
                <div className="h-4 w-24 rounded-full bg-slate-700 animate-pulse" />
              </div>
              <div className="h-8 w-full rounded bg-slate-700 animate-pulse" />
            </div>
          ))}
        </div>
        <div className="flex-1 space-y-6">
          <div className="rounded-xl border border-slate-700 bg-slate-800 p-6 space-y-3">
            <div className="h-6 w-64 rounded bg-slate-700 animate-pulse" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-12 w-full rounded-lg bg-slate-700 animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
