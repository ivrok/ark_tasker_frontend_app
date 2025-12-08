import { useState, useEffect } from 'react'

import {
  useOrganisationMembersQuery,
  useOrganisationMembersByRoleQuery,
} from '../../organisations/hooks'
import { selectActiveOrganisation } from '../../../auth/selectors'
import { useAppSelector } from '../../../store/hooks'
import {
  useAddProjectMemberMutation,
  useProjectMembersQuery,
  useRemoveProjectMemberMutation,
} from '../hooks'
import type { Project, ProjectStatus } from '../types'
import { DeleteProjectConfirmation } from './DeleteProjectConfirmation'

type EditProjectModalProps = {
  project: Project
  onClose: () => void
  onSubmit: (title: string, description?: string, status?: string, managerId?: number) => void
  onDelete?: (projectId: number) => void
  isLoading: boolean
  isDeleting?: boolean
}

const STATUS_OPTIONS: { value: ProjectStatus; label: string }[] = [
  { value: 'planning', label: 'Planning' },
  { value: 'active', label: 'Active' },
  { value: 'on-hold', label: 'On Hold' },
  { value: 'completed', label: 'Completed' },
]

export const EditProjectModal = ({
  project,
  onClose,
  onSubmit,
  onDelete,
  isLoading,
  isDeleting = false,
}: EditProjectModalProps) => {
  const [title, setTitle] = useState(project.title)
  const [description, setDescription] = useState(project.description || '')
  const [status, setStatus] = useState<ProjectStatus>(project.status || 'planning')
  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false)
  const [selectedUserId, setSelectedUserId] = useState<number | ''>('')
  const [managerId, setManagerId] = useState<number | ''>('')

  const activeOrganisation = useAppSelector(selectActiveOrganisation)
  const organisationId = activeOrganisation?.id ? Number(activeOrganisation.id) : null

  const { data: projectMembers = [], isLoading: isLoadingMembers } = useProjectMembersQuery(project.id)
  const { data: organisationMembers = [], isLoading: isLoadingOrgMembers } = useOrganisationMembersQuery(
    organisationId ?? 0,
  )

  // Fetch all members that can be managers (excluding 'member' role)
  const { data: projectManagers = [] } = useOrganisationMembersByRoleQuery(organisationId ?? 0, 'project_manager')
  const { data: orgAdmins = [] } = useOrganisationMembersByRoleQuery(organisationId ?? 0, 'organisation_admin')
  const { data: cloudAdmins = [] } = useOrganisationMembersByRoleQuery(organisationId ?? 0, 'cloud_admin')
  
  // Combine all non-member roles, removing duplicates
  const availableManagers = [
    ...projectManagers,
    ...orgAdmins.filter((admin) => !projectManagers.some((mgr) => mgr.user_id === admin.user_id)),
    ...cloudAdmins.filter((admin) => 
      !projectManagers.some((mgr) => mgr.user_id === admin.user_id) &&
      !orgAdmins.some((orgAdmin) => orgAdmin.user_id === admin.user_id)
    ),
  ]

  const addMemberMutation = useAddProjectMemberMutation()
  const removeMemberMutation = useRemoveProjectMemberMutation()

  // Filter out members that are already in the project
  const availableMembers = organisationMembers.filter(
    (orgMember) => !projectMembers.some((projMember) => projMember.userId === orgMember.user_id),
  )

  useEffect(() => {
    setTitle(project.title)
    setDescription(project.description || '')
    setStatus(project.status || 'planning')
    setManagerId(project.managerId ?? '')
  }, [project])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (title.trim()) {
      onSubmit(title.trim(), description.trim() || undefined, status, managerId ? Number(managerId) : undefined)
    }
  }

  const handleDeleteClick = () => {
    setShowDeleteConfirmation(true)
  }

  const handleConfirmDelete = () => {
    if (onDelete) {
      onDelete(project.id)
      setShowDeleteConfirmation(false)
      onClose()
    }
  }

  const handleCancelDelete = () => {
    setShowDeleteConfirmation(false)
  }

  const handleAddMember = async () => {
    if (!selectedUserId || !organisationId) return

    try {
      await addMemberMutation.mutateAsync({
        projectId: project.id,
        payload: {
          user_id: Number(selectedUserId),
        },
      })
      setSelectedUserId('')
    } catch (error) {
      // Error handling is done by React Query
      console.error('Failed to add member:', error)
    }
  }

  const handleRemoveMember = async (userId: number) => {
    try {
      await removeMemberMutation.mutateAsync({
        projectId: project.id,
        userId,
      })
    } catch (error) {
      // Error handling is done by React Query
      console.error('Failed to remove member:', error)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white">Edit project</h2>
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
            <label className="atfa_label" htmlFor="edit-project-title">
              Title *
            </label>
            <input
              id="edit-project-title"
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
            <label className="atfa_label" htmlFor="edit-project-description">
              Description
            </label>
            <textarea
              id="edit-project-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="atfa_input min-h-[100px] resize-none"
              placeholder="Brief description of the project..."
            />
          </div>

          <div className="atfa_form-group">
            <label className="atfa_label" htmlFor="edit-project-status">
              Status *
            </label>
            <select
              id="edit-project-status"
              required
              value={status}
              onChange={(e) => setStatus(e.target.value as ProjectStatus)}
              className="atfa_input"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="atfa_form-group">
            <label className="atfa_label" htmlFor="edit-project-manager">
              Manager
            </label>
            <select
              id="edit-project-manager"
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

          <div className="atfa_form-group">
            <label className="atfa_label">Project Members</label>
            <div className="space-y-2">
              {isLoadingMembers ? (
                <div className="text-sm text-slate-400">Loading members...</div>
              ) : projectMembers.length === 0 ? (
                <div className="text-sm text-slate-400">No members added yet</div>
              ) : (
                <div className="space-y-2">
                  {projectMembers.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between rounded-md border border-slate-700 bg-slate-800 px-3 py-2"
                    >
                      <div className="flex-1">
                        <div className="text-sm font-medium text-white">
                          {member.userName || member.userEmail || `User ${member.userId}`}
                        </div>
                        {member.userEmail && member.userName && (
                          <div className="text-xs text-slate-400">{member.userEmail}</div>
                        )}
                        {member.role && (
                          <div className="text-xs text-slate-500 capitalize">{member.role}</div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveMember(member.userId)}
                        disabled={removeMemberMutation.isPending}
                        className="ml-2 rounded-md px-2 py-1 text-xs font-medium text-red-400 hover:bg-red-900/20 hover:text-red-300 disabled:opacity-50"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {organisationId && (
                <div className="mt-3 space-y-2 rounded-md border border-slate-700 bg-slate-800 p-3">
                  <div className="text-sm font-medium text-white">Add Member</div>
                  {isLoadingOrgMembers ? (
                    <div className="text-xs text-slate-400">Loading organisation members...</div>
                  ) : availableMembers.length === 0 ? (
                    <div className="text-xs text-slate-400">All organisation members are already in this project</div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <select
                        value={selectedUserId}
                        onChange={(e) => setSelectedUserId(e.target.value ? Number(e.target.value) : '')}
                        className="atfa_input flex-1"
                      >
                        <option value="">Select a member...</option>
                        {availableMembers.map((member) => (
                          <option key={member.user_id} value={member.user_id}>
                            {member.name} ({member.email}) {member.role}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={handleAddMember}
                        disabled={!selectedUserId || addMemberMutation.isPending}
                        className="rounded-md bg-green-600 px-3 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        {addMemberMutation.isPending ? 'Adding...' : 'Add'}
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between pt-4">
            {onDelete && (
              <button
                type="button"
                onClick={handleDeleteClick}
                disabled={isLoading || isDeleting}
                className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                Remove project
              </button>
            )}
            <div className="flex items-center gap-3 ml-auto">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading || isDeleting}
                className="rounded-md px-4 py-2 text-sm font-medium text-slate-400 hover:text-white disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading || !title.trim() || isDeleting}
                className="atfa_btn atfa_btn--primary"
              >
                {isLoading ? 'Saving...' : 'Save changes'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {showDeleteConfirmation && (
        <DeleteProjectConfirmation
          projectTitle={project.title}
          onConfirm={handleConfirmDelete}
          onCancel={handleCancelDelete}
          isLoading={isDeleting}
        />
      )}
    </div>
  )
}

