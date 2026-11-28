export default function Loading() {
  return (
    <section
      aria-busy="true"
      aria-label="Загрузка страницы"
      className="flex flex-1 flex-col gap-6"
      role="status"
    >
      <span className="sr-only">Загрузка...</span>
      <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-800" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            aria-hidden="true"
            className="flex min-h-44 animate-pulse gap-4 rounded-xl border border-slate-700/50 bg-slate-800/50 p-5"
            key={index}
          >
            <div className="h-28 w-28 shrink-0 rounded-lg bg-slate-700/70" />
            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <div className="h-5 w-3/4 rounded bg-slate-700/70" />
              <div className="h-4 w-1/2 rounded bg-slate-700/50" />
              <div className="mt-2 h-6 w-20 rounded-full bg-slate-700/50" />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
