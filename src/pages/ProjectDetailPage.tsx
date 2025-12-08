import { useParams, useNavigate } from 'react-router-dom'

import { useProjectQuery, useProjectMembersQuery } from '../features/projects/hooks'
import { useTasksByProjectQuery } from '../features/tasks/hooks'
import { useUsersQuery } from '../features/users/hooks'
import type { TaskStatus } from '../features/tasks/types'

const TASK_STATUSES: TaskStatus[] = ['backlog', 'todo', 'in_progress', 'review', 'done', 'blocked']

const STATUS_LABELS: Record<TaskStatus, string> = {
  backlog: 'Backlog',
  todo: 'Todo',
  in_progress: 'In Progress',
  review: 'Review',
  done: 'Done',
  blocked: 'Blocked',
}

const STATUS_COLORS: Record<TaskStatus, string> = {
  backlog: 'bg-slate-500/20 text-slate-400 border-slate-500/30',
  todo: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  in_progress: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  review: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  done: 'bg-green-500/20 text-green-400 border-green-500/30',
  blocked: 'bg-red-500/20 text-red-400 border-red-500/30',
}

const ProjectDetailPage = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const projectId = id ? Number(id) : null

  const { data: project, isLoading: projectLoading, error: projectError } = useProjectQuery(
    projectId || 0,
  )
  const { data: tasks = [], isLoading: tasksLoading } = useTasksByProjectQuery(projectId || 0)
  const { data: members = [] } = useProjectMembersQuery(projectId || 0)
  const { data: users = [] } = useUsersQuery()

  // Group tasks by status
  const tasksByStatus = tasks.reduce(
    (acc, task) => {
      if (!acc[task.status]) {
        acc[task.status] = []
      }
      acc[task.status].push(task)
      return acc
    },
    {} as Record<TaskStatus, typeof tasks>,
  )

  const getUserName = (userId?: number | null) => {
    if (!userId) return 'Unassigned'
    const user = users.find((u) => u.id === userId)
    return user ? user.name : `User #${userId}`
  }

  if (!projectId) {
    return (
      <div className="p-6">
        <div className="text-red-400">Invalid project ID</div>
      </div>
    )
  }

  if (projectLoading) {
    return (
      <div className="p-6">
        <div className="text-slate-400">Loading project...</div>
      </div>
    )
  }

  if (projectError || !project) {
    return (
      <div className="p-6">
        <div className="text-red-400">Failed to load project or project not found</div>
        <button onClick={() => navigate('/')} className="mt-4 atfa_btn atfa_btn--primary">
          Back to Projects
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="text-slate-400 hover:text-white p-2"
            title="Back to projects"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <div>
            <h1 className="text-3xl font-semibold text-white">{project.title}</h1>
            {project.description && (
              <p className="mt-1 text-sm text-slate-400">{project.description}</p>
            )}
          </div>
        </div>
      </div>

      {/* Project Info */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 rounded-lg border border-slate-800 bg-slate-900 p-4">
        <div>
          <label className="text-xs font-medium text-slate-500 uppercase">Status</label>
          <div className="mt-1">
            <span className="inline-flex items-center px-2 py-1 rounded text-sm font-medium border bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
              {project.status}
            </span>
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 uppercase">Manager</label>
          <div className="mt-1 text-sm text-slate-300">
            {project.managerId ? getUserName(project.managerId) : 'No manager'}
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 uppercase">Team Members</label>
          <div className="mt-1 text-sm text-slate-300">{members.length} members</div>
        </div>
      </div>

      {/* Team Members */}
      {members.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-white mb-3">Team Members</h2>
          <div className="flex flex-wrap gap-2">
            {members.map((member) => (
              <div
                key={member.user_id}
                className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-slate-300"
              >
                {member.user_name} ({member.user_email})
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Kanban Board */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">Tasks</h2>
        {tasksLoading ? (
          <div className="text-slate-400">Loading tasks...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {TASK_STATUSES.map((status) => {
              const statusTasks = tasksByStatus[status] || []
              return (
                <div
                  key={status}
                  className="rounded-lg border border-slate-800 bg-slate-900 p-4 min-h-[200px]"
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold text-white">{STATUS_LABELS[status]}</h3>
                    <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded">
                      {statusTasks.length}
                    </span>
                  </div>
                  <div className="space-y-2">
                    {statusTasks.map((task) => (
                      <div
                        key={task.id}
                        onClick={() => navigate(`/tasks/${task.id}`)}
                        className="rounded border border-slate-700 bg-slate-800 p-3 cursor-pointer hover:border-slate-600 hover:bg-slate-700 transition-colors"
                      >
                        <div className="text-sm font-medium text-white mb-1">{task.title}</div>
                        {task.assignee_id && (
                          <div className="text-xs text-slate-400">
                            {getUserName(task.assignee_id)}
                          </div>
                        )}
                        {task.due_date && (
                          <div className="text-xs text-slate-500 mt-1">
                            {new Date(task.due_date).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default ProjectDetailPage

