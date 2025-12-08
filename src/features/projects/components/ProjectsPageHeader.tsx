import { useAppSelector } from '../../../store/hooks'

type ProjectsPageHeaderProps = {
  onCreateClick: () => void
}

const ALLOWED_CREATE_ROLES = ['organisation_admin', 'cloud_admin']

export const ProjectsPageHeader = ({ onCreateClick }: ProjectsPageHeaderProps) => {
  const roles = useAppSelector((state) => state.auth.roles)
  const canCreateProject = roles.some((role) => ALLOWED_CREATE_ROLES.includes(role))

  return (
    <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-3xl font-semibold text-white">Projects</h1>
        <p className="mt-1 text-sm text-slate-400">
          Review and manage the initiatives your teams are delivering.
        </p>
      </div>
      {canCreateProject && (
        <button type="button" onClick={onCreateClick} className="atfa_btn atfa_btn--primary">
          Create project
        </button>
      )}
    </header>
  )
}
  