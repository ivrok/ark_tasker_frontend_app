import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { useAppSelector } from '../../../store/hooks'
import type { Project } from '../types'
import { ProjectDueDate } from './ProjectDueDate'
import { ProjectProgressBar } from './ProjectProgressBar'
import { ProjectTeamMembers } from './ProjectTeamMembers'
import { EditProjectModal } from './EditProjectModal'
import { ShowTasksModal } from './ShowTasksModal'

type ProjectCardProps = {
  project: Project
  onUpdate?: (projectId: number, title: string, description?: string, status?: string, managerId?: number) => void
  onDelete?: (projectId: number) => void
  isDeleting?: boolean
}

const STATUS_COLORS: Record<string, string> = {
  planning: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  active: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  'on-hold': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  completed: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
  archived: 'bg-slate-600/20 text-slate-500 border-slate-600/30',
}

const STATUS_LABELS: Record<string, string> = {
  planning: 'Planning',
  active: 'Active',
  'on-hold': 'On Hold',
  completed: 'Completed',
  archived: 'Archived',
}

export const ProjectCard = ({ project, onUpdate, onDelete, isDeleting }: ProjectCardProps) => {
  const navigate = useNavigate()
  const roles = useAppSelector((state) => state.auth.roles)
  const canEdit = roles.some((role) => ['organisation_admin', 'cloud_admin'].includes(role))
  
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isTasksModalOpen, setIsTasksModalOpen] = useState(false)

  const status = project.status || 'planning'
  const statusColor = STATUS_COLORS[status] || STATUS_COLORS.planning
  const statusLabel = STATUS_LABELS[status] || 'Planning'

  const handleEditSubmit = (title: string, description?: string, status?: string, managerId?: number) => {
    if (onUpdate) {
      onUpdate(project.id, title, description, status, managerId)
    }
    setIsEditModalOpen(false)
  }

  return (
    <>
      <article className="group rounded-xl border border-slate-800 bg-slate-900 p-6 transition-all hover:border-slate-700 hover:shadow-lg">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3
              onClick={() => navigate(`/projects/${project.id}`)}
              className="text-lg font-semibold text-white group-hover:text-emerald-400 transition-colors cursor-pointer"
            >
              {project.title}
            </h3>
            {project.description && (
              <p className="mt-2 line-clamp-2 text-sm text-slate-400">{project.description}</p>
            )}
          </div>
        </div>

        <div className="mb-3">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusColor}`}
          >
            {statusLabel}
          </span>
        </div>

        {project.progress !== undefined && (
          <ProjectProgressBar progress={project.progress} />
        )}

        {project.dueDate && <ProjectDueDate dueDate={project.dueDate} />}

        {project.teamMembers && project.teamMembers.length > 0 && (
          <ProjectTeamMembers members={project.teamMembers} />
        )}

        <div className="mt-4 flex gap-2 pt-4 border-t border-slate-800">
          {canEdit && (
            <button
              type="button"
              onClick={() => setIsEditModalOpen(true)}
              className="flex-1 rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-700"
            >
              Edit
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate(`/projects/${project.id}`)}
            className="flex-1 rounded-md border border-slate-700 bg-slate-800 px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-700"
          >
            View Project
          </button>
        </div>
      </article>

      {isEditModalOpen && (
        <EditProjectModal
          project={project}
          onClose={() => setIsEditModalOpen(false)}
          onSubmit={handleEditSubmit}
          onDelete={onDelete}
          isLoading={false}
          isDeleting={isDeleting}
        />
      )}

      {isTasksModalOpen && (
        <ShowTasksModal
          project={project}
          onClose={() => setIsTasksModalOpen(false)}
        />
      )}
    </>
  )
}
