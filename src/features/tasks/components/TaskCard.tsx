import { useNavigate } from 'react-router-dom'

import type { Task } from '../types'

type TaskCardProps = {
  task: Task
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

export const TaskCard = ({
  task,
  onEdit,
  onDelete,
  onUpdateStatus,
  canEdit = false,
  canDelete = false,
  canUpdateStatus = false,
}: TaskCardProps) => {
  const navigate = useNavigate()

  const handleTaskClick = () => {
    navigate(`/tasks/${task.id}`)
  }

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
    <div className="rounded-lg border border-slate-800 bg-slate-900 p-4 hover:border-slate-700 transition-colors">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1 cursor-pointer" onClick={handleTaskClick}>
          <h3 className="text-lg font-semibold text-white mb-1 hover:text-emerald-400 transition-colors">
            {task.title}
          </h3>
          {task.description && (
            <p className="text-sm text-slate-400 mb-3 line-clamp-2">{task.description}</p>
          )}
        </div>
        <div className="flex items-center gap-2 ml-4">
          {canUpdateStatus && onUpdateStatus && (
            <button
              onClick={() => onUpdateStatus(task)}
              className="text-slate-400 hover:text-white p-1"
              title="Update status"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span
          className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium border ${priorityColors[task.priority]}`}
        >
          {task.priority}
        </span>
        <span
          className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium border ${statusColors[task.status]}`}
        >
          {task.status.replace('_', ' ')}
        </span>
        {((task.parent_count ?? 0) > 0) && (
          <span
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium border bg-purple-500/20 text-purple-400 border-purple-500/30"
            title={`Has ${task.parent_count} parent task${task.parent_count > 1 ? 's' : ''}`}
          >
            <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            {task.parent_count} parent{task.parent_count > 1 ? 's' : ''}
          </span>
        )}
        {((task.children_count ?? 0) > 0) && (
          <span
            className="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium border bg-blue-500/20 text-blue-400 border-blue-500/30"
            title={`Has ${task.children_count} child task${task.children_count > 1 ? 's' : ''}`}
          >
            <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            {task.children_count} child{task.children_count > 1 ? 'ren' : ''}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between text-xs text-slate-500">
        <div>
          {task.due_date && (
            <span className="flex items-center gap-1">
              <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              {formatDate(task.due_date)}
            </span>
          )}
        </div>
        <span className="text-slate-400">
          {task.assignee_id ? `Assigned to user #${task.assignee_id}` : 'Unassigned'}
        </span>
      </div>
    </div>
  )
}

