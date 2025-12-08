import { useProjectQuery } from '../../projects/hooks'
import { useProjectsQuery } from '../../projects/hooks'
import { CommentsSection } from '../../comments/components'
import type { Task } from '../types'
import { getCurrentUserId } from '../utils'

type TaskDetailsModalProps = {
  task: Task
  role: string | null | undefined
  onClose: () => void
  onEdit?: (task: Task) => void
  onDelete?: (task: Task) => void
  onUpdateStatus?: (task: Task) => void
  canEdit?: boolean
  canDelete?: boolean
  canUpdateStatus?: boolean
}

const priorityColors = {
  low: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  medium: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  high: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  critical: 'bg-red-500/20 text-red-400 border-red-500/30',
}

const statusColors = {
  backlog: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
  todo: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  in_progress: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  review: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  done: 'bg-green-500/20 text-green-400 border-green-500/30',
  blocked: 'bg-red-500/20 text-red-400 border-red-500/30',
}

export const TaskDetailsModal = ({
  task,
  role,
  onClose,
  onEdit,
  onDelete,
  onUpdateStatus,
  canEdit = false,
  canDelete = false,
  canUpdateStatus = false,
}: TaskDetailsModalProps) => {
  // Try to get project from query, fallback to finding in projects list
  const { data: projectFromQuery } = useProjectQuery(task.project_id)
  const { data: projects = [] } = useProjectsQuery({ archived: false })
  const project = projectFromQuery || projects.find((p) => p.id === task.project_id)

  const formatDate = (dateString?: string | null) => {
    if (!dateString) return null
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    } catch {
      return null
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-3xl max-h-[90vh] rounded-xl border border-slate-800 bg-slate-900 shadow-xl flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-slate-800">
          <h2 className="text-xl font-semibold text-white">{task.title}</h2>
          <div className="flex items-center gap-2">
            {canUpdateStatus && onUpdateStatus && (
              <button
                onClick={() => onUpdateStatus(task)}
                className="text-slate-400 hover:text-white p-1"
                title="Update status"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                  />
                </svg>
              </button>
            )}
            {canEdit && onEdit && (
              <button
                onClick={() => onEdit(task)}
                className="text-slate-400 hover:text-white p-1"
                title="Edit task"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                  />
                </svg>
              </button>
            )}
            {canDelete && onDelete && (
              <button
                onClick={() => onDelete(task)}
                className="text-red-400 hover:text-red-300 p-1"
                title="Delete task"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </button>
            )}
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
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Task Details */}
          <div className="space-y-4">
            {task.description && (
              <div>
                <h3 className="text-sm font-semibold text-slate-400 mb-2">Description</h3>
                <p className="text-sm text-slate-300 whitespace-pre-wrap">{task.description}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-400 mb-2">Priority</h3>
                <span
                  className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium border ${priorityColors[task.priority]}`}
                >
                  {task.priority}
                </span>
              </div>
              <div>
                <h3 className="text-sm font-semibold text-slate-400 mb-2">Status</h3>
                <span
                  className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium border ${statusColors[task.status]}`}
                >
                  {task.status.replace('_', ' ')}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {task.due_date && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-400 mb-2">Due Date</h3>
                  <p className="text-sm text-slate-300">{formatDate(task.due_date)}</p>
                </div>
              )}
              <div>
                <h3 className="text-sm font-semibold text-slate-400 mb-2">Assignee</h3>
                <p className="text-sm text-slate-300">
                  {task.assignee_id ? `User #${task.assignee_id}` : 'Unassigned'}
                </p>
              </div>
            </div>
          </div>

          {/* Comments Section */}
          <div className="border-t border-slate-800 pt-6">
            <CommentsSection task={task} project={project} role={role} />
          </div>
        </div>
      </div>
    </div>
  )
}

