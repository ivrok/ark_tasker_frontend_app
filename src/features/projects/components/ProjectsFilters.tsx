import type { ProjectStatus } from '../types'
import { ProjectsSearchBar } from './ProjectsSearchBar'

type ProjectsFiltersProps = {
  searchQuery: string
  onSearchChange: (value: string) => void
  statusFilter: ProjectStatus | 'all'
  onStatusFilterChange: (status: ProjectStatus | 'all') => void
  showArchived: boolean
  onShowArchivedChange: (show: boolean) => void
}

const STATUS_OPTIONS: { value: ProjectStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'planning', label: 'Planning' },
  { value: 'active', label: 'Active' },
  { value: 'on-hold', label: 'On Hold' },
  { value: 'completed', label: 'Completed' },
]

export const ProjectsFilters = ({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  showArchived,
  onShowArchivedChange,
}: ProjectsFiltersProps) => {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex flex-1 items-center gap-4">
          <ProjectsSearchBar value={searchQuery} onChange={onSearchChange} />
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onShowArchivedChange(!showArchived)}
            className={`rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
              showArchived
                ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400'
                : 'border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-600 hover:bg-slate-700'
            }`}
          >
            {showArchived ? 'Archived' : 'Active'}
          </button>
        </div>
      </div>
      
      <div className="flex flex-wrap gap-2">
        {STATUS_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => onStatusFilterChange(option.value)}
            className={`rounded-md border px-3 py-1.5 text-sm font-medium transition-colors ${
              statusFilter === option.value
                ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400'
                : 'border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-600 hover:bg-slate-700'
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  )
}
