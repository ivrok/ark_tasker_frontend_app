const DashboardPage = () => {
  return (
    <section className="space-y-6">
      <header>
        <h1 className="text-3xl font-semibold text-white">Welcome back</h1>
        <p className="text-sm text-slate-400">Get a quick overview of your organisation&apos;s work at a glance.</p>
      </header>

      <div className="grid gap-6 lg:grid-cols-3">
        <article className="rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-sm">
          <h2 className="text-sm font-medium text-slate-300">Active Projects</h2>
          <p className="mt-4 text-4xl font-semibold text-white">12</p>
          <p className="mt-2 text-xs text-slate-500">2 new this week</p>
        </article>

        <article className="rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-sm">
          <h2 className="text-sm font-medium text-slate-300">Open Tasks</h2>
          <p className="mt-4 text-4xl font-semibold text-white">148</p>
          <p className="mt-2 text-xs text-slate-500">23 due today</p>
        </article>

        <article className="rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-sm">
          <h2 className="text-sm font-medium text-slate-300">Team Comments</h2>
          <p className="mt-4 text-4xl font-semibold text-white">327</p>
          <p className="mt-2 text-xs text-slate-500">8 unread</p>
        </article>
      </div>
    </section>
  )
}

export default DashboardPage

