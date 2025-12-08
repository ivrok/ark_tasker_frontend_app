import { useState } from 'react'

import { useOrganisationMembersByRoleQuery } from '../../organisations/hooks'
import { selectActiveOrganisation } from '../../../auth/selectors'
import { useAppSelector } from '../../../store/hooks'

type CreateProjectModalProps = {
  onClose: () => void
  onSubmit: (title: string, description?: string, managerId?: number) => void
  isLoading: boolean
}

export const CreateProjectModal = ({
  onClose,
  onSubmit,
  isLoading,
}: CreateProjectModalProps) => {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [managerId, setManagerId] = useState<number | ''>('')

  const activeOrganisation = useAppSelector(selectActiveOrganisation)
  const organisationId = activeOrganisation?.id ? Number(activeOrganisation.id) : null

  // Fetch all members that can be managers (excluding 'member' role)
  const { data: projectManagers = [] } = useOrganisationMembersByRoleQuery(organisationId ?? 0, 'project_manager')
  const { data: orgAdmins = [] } = useOrganisationMembersByRoleQuery(organisationId ?? 0, 'organisation_admin')
  const { data: cloudAdmins = [] } = useOrganisationMembersByRoleQuery(organisationId ?? 0, 'cloud_admin')
  
  // Combine all non-member roles, removing duplicates
  const availableManagers = [
    ...projectManagers,
    ...orgAdmins.filter((admin) => !projectManagers.some((mgr) => mgr.user_id === admin.user_id)),
    ...cloudAdmins.filter((cloudAdmin) => 
      !projectManagers.some((mgr) => mgr.user_id === cloudAdmin.user_id) &&
      !orgAdmins.some((orgAdmin) => orgAdmin.user_id === cloudAdmin.user_id)
    ),
  ]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (title.trim()) {
      onSubmit(title.trim(), description.trim() || undefined, managerId ? Number(managerId) : undefined)
      setTitle('')
      setDescription('')
      setManagerId('')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white">Create new project</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="atfa_form-group">
            <label className="atfa_label" htmlFor="project-title">
              Title *
            </label>
            <input
              id="project-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="atfa_input"
              placeholder="Website Revamp"
              autoFocus
            />
          </div>

          <div className="atfa_form-group">
            <label className="atfa_label" htmlFor="project-description">
              Description
            </label>
            <textarea
              id="project-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="atfa_input min-h-[100px] resize-none"
              placeholder="Brief description of the project..."
            />
          </div>

          <div className="atfa_form-group">
            <label className="atfa_label" htmlFor="project-manager">
              Manager
            </label>
            <select
              id="project-manager"
              value={managerId}
              onChange={(e) => setManagerId(e.target.value ? Number(e.target.value) : '')}
              className="atfa_input"
            >
              <option value="">No manager</option>
              {availableManagers.map((manager) => (
                <option key={manager.user_id} value={manager.user_id}>
                  {manager.name} ({manager.email}) {manager.role}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md px-4 py-2 text-sm font-medium text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || !title.trim()}
              className="atfa_btn atfa_btn--primary"
            >
              {isLoading ? 'Creating...' : 'Create project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
