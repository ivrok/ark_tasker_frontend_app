import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'

import { useAppSelector } from '../store/hooks'
import { useTaskQuery, useTasksQuery, useUpdateTaskMutation, useUpdateTaskStatusMutation } from '../features/tasks/hooks'
import { useProjectsQuery, useProjectQuery } from '../features/projects/hooks'
import { useUsersQuery } from '../features/users/hooks'
import { CommentsSection } from '../features/comments/components'
import { TaskActivityTab } from '../features/tasks/components'
import {
  canManageTasks,
  canOnlyUpdateStatus,
  isTaskAssignedToCurrentUser,
  extractErrorMessage,
  getCurrentUserId,
} from '../features/tasks/utils'
import type { TaskPriority, TaskStatus, TaskUpdate } from '../features/tasks/types'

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

const TaskDetailsPage = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const taskId = id ? Number(id) : null

  const { roles } = useAppSelector((state) => state.auth)
  const currentRole = roles[0] || null

  const canManage = canManageTasks(currentRole)
  const canOnlyStatus = canOnlyUpdateStatus(currentRole)
  const currentUserId = getCurrentUserId()

  const { data: task, isLoading: taskLoading, error: taskError } = useTaskQuery(taskId || 0)
  const { data: projectFromQuery } = useProjectQuery(task?.project_id || 0)
  const { data: projects = [] } = useProjectsQuery({ archived: false })
  const { data: users = [] } = useUsersQuery()
  const { data: allTasks = [] } = useTasksQuery() // Fetch all tasks to show parent/child task titles

  const project = projectFromQuery || projects.find((p) => p.id === task?.project_id)

  const updateTaskMutation = useUpdateTaskMutation()
  const updateTaskStatusMutation = useUpdateTaskStatusMutation()

  // Form state
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [status, setStatus] = useState<TaskStatus>('todo')
  const [assigneeId, setAssigneeId] = useState<number | ''>('')
  const [dueDate, setDueDate] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [hasChanges, setHasChanges] = useState(false)

  // Initialize form when task loads
  useEffect(() => {
    if (task) {
      setTitle(task.title)
      setDescription(task.description || '')
      setPriority(task.priority)
      setStatus(task.status)
      setAssigneeId(task.assignee_id || '')
      setDueDate(task.due_date ? task.due_date.split('T')[0] : '')
      setHasChanges(false)
    }
  }, [task])

  // Check if user can edit this task
  const canEdit = canManage || (canOnlyStatus && isTaskAssignedToCurrentUser(task?.assignee_id))
  const canEditAllFields = canManage
  const canEditStatusOnly = canOnlyStatus && isTaskAssignedToCurrentUser(task?.assignee_id)

  const handleSave = async () => {
    if (!task || !hasChanges) return

    try {
      if (canEditAllFields) {
        // Full update
        await updateTaskMutation.mutateAsync({
          taskId: task.id,
          payload: {
            project_id: task.project_id,
            title: title.trim(),
            description: description.trim() || undefined,
            priority,
            status,
            assignee_id: assigneeId ? Number(assigneeId) : undefined,
            due_date: dueDate || undefined,
          },
        })
      } else if (canEditStatusOnly) {
        // Status only update
        await updateTaskStatusMutation.mutateAsync({
          taskId: task.id,
          payload: { status },
        })
      }
      setHasChanges(false)
      setErrorMessage(null)
    } catch (error) {
      setErrorMessage(extractErrorMessage(error))
    }
  }

  // Check for changes
  useEffect(() => {
    if (!task) return

    const hasTitleChange = title !== task.title
    const hasDescChange = description !== (task.description || '')
    const hasPriorityChange = priority !== task.priority
    const hasStatusChange = status !== task.status
    const hasAssigneeChange = (assigneeId ? Number(assigneeId) : null) !== task.assignee_id
    const hasDueDateChange = dueDate !== (task.due_date ? task.due_date.split('T')[0] : '')

    if (canEditAllFields) {
      setHasChanges(hasTitleChange || hasDescChange || hasPriorityChange || hasStatusChange || hasAssigneeChange || hasDueDateChange)
    } else if (canEditStatusOnly) {
      setHasChanges(hasStatusChange)
    } else {
      setHasChanges(false)
    }
  }, [title, description, priority, status, assigneeId, dueDate, task, canEditAllFields, canEditStatusOnly])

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

  if (!taskId) {
    return (
      <div className="p-6">
        <div className="text-red-400">Invalid task ID</div>
      </div>
    )
  }

  if (taskLoading) {
    return (
      <div className="p-6">
        <div className="text-slate-400">Loading task...</div>
      </div>
    )
  }

  if (taskError || !task) {
    return (
      <div className="p-6">
        <div className="text-red-400">Failed to load task or task not found</div>
        <button onClick={() => navigate('/tasks')} className="mt-4 atfa_btn atfa_btn--primary">
          Back to Tasks
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 flex-1">
          <button
            onClick={() => navigate('/tasks')}
            className="text-slate-400 hover:text-white p-2"
            title="Back to tasks"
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
          {canEditAllFields ? (
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-3xl font-semibold text-white bg-transparent border-b-2 border-transparent hover:border-slate-700 focus:border-emerald-500 focus:outline-none flex-1"
              placeholder="Task title"
            />
          ) : (
            <h1 className="text-3xl font-semibold text-white">{task.title}</h1>
          )}
        </div>
        {canEdit && hasChanges && (
          <button
            onClick={handleSave}
            disabled={updateTaskMutation.isPending || updateTaskStatusMutation.isPending}
            className="atfa_btn atfa_btn--primary"
          >
            {updateTaskMutation.isPending || updateTaskStatusMutation.isPending ? 'Saving...' : 'Save'}
          </button>
        )}
      </div>

      {errorMessage && (
        <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {errorMessage}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <div>
            <label className="atfa_label mb-2">Description</label>
            {canEditAllFields ? (
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="atfa_input min-h-[150px] resize-none"
                placeholder="Task description..."
              />
            ) : (
              <div className="atfa_input min-h-[150px] bg-slate-800/50 text-slate-300 whitespace-pre-wrap">
                {description || 'No description'}
              </div>
            )}
          </div>

          {/* Dependencies Section */}
          {((task?.parents && task.parents.length > 0) || (task?.children && task.children.length > 0)) && (
            <div className="border-t border-slate-800 pt-6">
              <h3 className="atfa_label mb-3">Task Dependencies</h3>
              
              {/* Parent Tasks */}
              {task?.parents && task.parents.length > 0 && (
                <div className="mb-4">
                  <label className="text-sm font-medium text-slate-400 mb-2 flex items-center gap-2">
                    <svg className="h-4 w-4 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    Parent Tasks ({task.parents.length})
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {task.parents
                      .map((parentId, index) => {
                        // Handle both number IDs and potential object IDs
                        let id: number
                        let parentTaskTitle: string | undefined
                        
                        if (typeof parentId === 'number') {
                          id = parentId
                        } else if (typeof parentId === 'object' && parentId !== null) {
                          // If it's an object, extract the ID and title
                          id = (parentId as any).id
                          parentTaskTitle = (parentId as any).title
                        } else {
                          id = Number(parentId)
                        }
                        
                        if (!id || isNaN(id)) {
                          console.warn('Invalid parent ID:', parentId)
                          return null
                        }
                        
                        // If we don't have the title from the object, try to find it in allTasks
                        if (!parentTaskTitle) {
                          const foundTask = allTasks.find((t) => t.id === id)
                          parentTaskTitle = foundTask?.title
                        }
                        
                        return (
                          <button
                            key={`parent-${id}-${index}`}
                            onClick={() => navigate(`/tasks/${id}`)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded text-sm border bg-purple-500/20 text-purple-400 border-purple-500/30 hover:bg-purple-500/30 transition-colors"
                          >
                            <span>#{id}</span>
                            {parentTaskTitle && <span className="text-purple-300">- {String(parentTaskTitle)}</span>}
                          </button>
                        )
                      })
                      .filter(Boolean)}
                  </div>
                </div>
              )}

              {/* Child Tasks */}
              {task?.children && task.children.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-slate-400 mb-2 flex items-center gap-2">
                    <svg className="h-4 w-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 4v16m8-8H4"
                      />
                    </svg>
                    Child Tasks ({task.children.length})
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {task.children
                      .map((childId, index) => {
                        // Handle both number IDs and potential object IDs
                        let id: number
                        let childTaskTitle: string | undefined
                        
                        if (typeof childId === 'number') {
                          id = childId
                        } else if (typeof childId === 'object' && childId !== null) {
                          // If it's an object, extract the ID and title
                          id = (childId as any).id
                          childTaskTitle = (childId as any).title
                        } else {
                          id = Number(childId)
                        }
                        
                        if (!id || isNaN(id)) {
                          console.warn('Invalid child ID:', childId)
                          return null
                        }
                        
                        // If we don't have the title from the object, try to find it in allTasks
                        if (!childTaskTitle) {
                          const foundTask = allTasks.find((t) => t.id === id)
                          childTaskTitle = foundTask?.title
                        }
                        
                        return (
                          <button
                            key={`child-${id}-${index}`}
                            onClick={() => navigate(`/tasks/${id}`)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded text-sm border bg-blue-500/20 text-blue-400 border-blue-500/30 hover:bg-blue-500/30 transition-colors"
                          >
                            <span>#{id}</span>
                            {childTaskTitle && <span className="text-blue-300">- {String(childTaskTitle)}</span>}
                          </button>
                        )
                      })
                      .filter(Boolean)}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Activity Tab */}
          <TaskActivityTab taskId={task.id} />

          {/* Comments Section */}
          <div className="border-t border-slate-800 pt-6">
            <CommentsSection task={task} project={project} role={currentRole} />
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Priority */}
          <div>
            <label className="atfa_label mb-2">Priority</label>
            {canEditAllFields ? (
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="atfa_input"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            ) : (
              <div>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded text-sm font-medium border ${priorityColors[task.priority]}`}
                >
                  {task.priority}
                </span>
              </div>
            )}
          </div>

          {/* Status */}
          <div>
            <label className="atfa_label mb-2">Status</label>
            {canEdit ? (
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                className="atfa_input"
              >
                <option value="backlog">Backlog</option>
                <option value="todo">Todo</option>
                <option value="in_progress">In Progress</option>
                <option value="review">Review</option>
                <option value="done">Done</option>
                <option value="blocked">Blocked</option>
              </select>
            ) : (
              <div>
                <span
                  className={`inline-flex items-center px-3 py-1 rounded text-sm font-medium border ${statusColors[task.status]}`}
                >
                  {task.status.replace('_', ' ')}
                </span>
              </div>
            )}
          </div>

          {/* Assignee */}
          <div>
            <label className="atfa_label mb-2">Assignee</label>
            {canEditAllFields ? (
              <select
                value={assigneeId}
                onChange={(e) => setAssigneeId(e.target.value ? Number(e.target.value) : '')}
                className="atfa_input"
              >
                <option value="">Unassigned</option>
                {users.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} ({user.email})
                  </option>
                ))}
              </select>
            ) : (
              <div className="text-slate-300">
                {task.assignee_id ? `User #${task.assignee_id}` : 'Unassigned'}
              </div>
            )}
          </div>

          {/* Due Date */}
          <div>
            <label className="atfa_label mb-2">Due Date</label>
            {canEditAllFields ? (
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="atfa_input"
              />
            ) : (
              <div className="text-slate-300">{formatDate(task.due_date) || 'No due date'}</div>
            )}
          </div>

          {/* Project (read-only) */}
          <div>
            <label className="atfa_label mb-2">Project</label>
            <div className="text-slate-300">{project?.title || `Project #${task.project_id}`}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TaskDetailsPage

