type ProjectsEmptyStateProps = {
  showArchived: boolean
}

export const ProjectsEmptyState = ({ showArchived }: ProjectsEmptyStateProps) => {
  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 p-10 text-center">
      <p className="text-sm text-slate-300">
        {showArchived
          ? 'No archived projects found.'
          : 'No projects yet. Kick off your first project to see it listed here.'}
      </p>
    </div>
  )
}
