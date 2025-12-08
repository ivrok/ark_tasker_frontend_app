type ProjectsFilterToggleProps = {
  showArchived: boolean
  onToggle: (showArchived: boolean) => void
}

export const ProjectsFilterToggle = ({
  showArchived,
  onToggle,
}: ProjectsFilterToggleProps) => {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => onToggle(false)}
        className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
          !showArchived
            ? 'bg-slate-800 text-white'
            : 'bg-slate-900 text-slate-400 hover:text-white'
        }`}
      >
        Active
      </button>
      <button
        type="button"
        onClick={() => onToggle(true)}
        className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
          showArchived
            ? 'bg-slate-800 text-white'
            : 'bg-slate-900 text-slate-400 hover:text-white'
        }`}
      >
        Archived
      </button>
    </div>
  )
}
