const TasksPage = () => {
  return (
    <section className="space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-white">Tasks</h1>
          <p className="text-sm text-slate-400">Plan, assign, and track the work that keeps projects moving.</p>
        </div>
        <button className="rounded-lg border border-slate-700 bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-sm hover:bg-emerald-400">
          New task
        </button>
      </header>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-300">
        <p>Your teams are all caught up. Create a task to get started.</p>
      </div>
    </section>
  )
}

export default TasksPage

