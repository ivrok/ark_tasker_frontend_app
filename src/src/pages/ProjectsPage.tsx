const ProjectsPage = () => {
  return (
    <section className="space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-white">Projects</h1>
          <p className="text-sm text-slate-400">Review and manage the initiatives your teams are delivering.</p>
        </div>
        <button className="rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-white hover:border-slate-600 hover:bg-slate-700">
          New project
        </button>
      </header>

      <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-300">
        <p>No projects yet. Kick off your first project to see it listed here.</p>
      </div>
    </section>
  )
}

export default ProjectsPage

