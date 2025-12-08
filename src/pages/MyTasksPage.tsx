import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'

import { useAppSelector } from '../store/hooks'
import {
  useCreateTaskMutation,
  useDeleteTaskMutation,
  useTasksQuery,
  useUpdateTaskMutation,
  useUpdateTaskStatusMutation,
} from '../features/tasks/hooks'
import { useProjectsQuery } from '../features/projects/hooks'
import {
  CreateTaskModal,
  EditTaskModal,
  UpdateTaskStatusModal,
  DeleteTaskConfirmation,
} from '../features/tasks/components'
import type { Task, TaskDraft, TaskPriority, TaskStatus, TaskUpdate } from '../features/tasks/types'
import {
  canManageTasks,
  canOnlyUpdateStatus,
  isTaskAssignedToCurrentUser,
  extractErrorMessage,
} from '../features/tasks/utils'

type SortField = 'title' | 'status' | 'priority' | 'due_date' | 'project'
type SortDirection = 'asc' | 'desc'

const PRIORITY_ORDER: TaskPriority[] = ['critical', 'high', 'medium', 'low']
const STATUS_ORDER: TaskStatus[] = ['backlog', 'todo', 'in_progress', 'review', 'done', 'blocked']

const MyTasksPage = () => {
  const navigate = useNavigate()
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [updatingStatusTask, setUpdatingStatusTask] = useState<Task | null>(null)
  const [deletingTask, setDeletingTask] = useState<Task | null>(null)

  // Filters
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all')
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all')
  const [projectFilter, setProjectFilter] = useState<number | 'all'>('all')

  // Sorting
  const [sortField, setSortField] = useState<SortField>('due_date')
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')

  const { roles } = useAppSelector((state) => state.auth)
  const currentRole = roles[0] || null

  const canManage = canManageTasks(currentRole)
  const canOnlyStatus = canOnlyUpdateStatus(currentRole)

  const { data: tasks = [], isLoading, error } = useTasksQuery()
  const { data: projects = [] } = useProjectsQuery()

  const createTaskMutation = useCreateTaskMutation()
  const updateTaskMutation = useUpdateTaskMutation()
  const updateTaskStatusMutation = useUpdateTaskStatusMutation()
  const deleteTaskMutation = useDeleteTaskMutation()

  // Filter and sort tasks
  const filteredAndSortedTasks = useMemo(() => {
    let filtered = tasks

    // Filter by permissions
    if (canOnlyStatus) {
      filtered = filtered.filter((task) => isTaskAssignedToCurrentUser(task.assignee_id))
    }

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter((task) => task.status === statusFilter)
    }

    // Filter by priority
    if (priorityFilter !== 'all') {
      filtered = filtered.filter((task) => task.priority === priorityFilter)
    }

    // Filter by project
    if (projectFilter !== 'all') {
      filtered = filtered.filter((task) => task.project_id === projectFilter)
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue: any
      let bValue: any

      switch (sortField) {
        case 'title':
          aValue = a.title.toLowerCase()
          bValue = b.title.toLowerCase()
          break
        case 'status':
          aValue = STATUS_ORDER.indexOf(a.status)
          bValue = STATUS_ORDER.indexOf(b.status)
          break
        case 'priority':
          aValue = PRIORITY_ORDER.indexOf(a.priority)
          bValue = PRIORITY_ORDER.indexOf(b.priority)
          break
        case 'due_date':
          aValue = a.due_date ? new Date(a.due_date).getTime() : 0
          bValue = b.due_date ? new Date(b.due_date).getTime() : 0
          break
        case 'project':
          aValue = a.project_id
          bValue = b.project_id
          break
        default:
          return 0
      }

      if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1
      if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1
      return 0
    })

    return filtered
  }, [tasks, statusFilter, priorityFilter, projectFilter, sortField, sortDirection, canOnlyStatus])

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortDirection('asc')
    }
  }

  const handleCreateTask = async (payload: TaskDraft) => {
    try {
      await createTaskMutation.mutateAsync(payload)
      setIsCreateModalOpen(false)
    } catch (error) {
      // Error is handled by mutation error state, don't close modal
    }
  }

  const handleUpdateTask = async (taskId: number, payload: TaskUpdate) => {
    try {
      await updateTaskMutation.mutateAsync({ taskId, payload })
      setEditingTask(null)
    } catch (error) {
      // Error is handled by mutation error state, don't close modal
    }
  }

  const handleUpdateTaskStatus = async (taskId: number, status: TaskStatus) => {
    try {
      await updateTaskStatusMutation.mutateAsync({ taskId, payload: { status } })
      setUpdatingStatusTask(null)
    } catch (error) {
      // Error is handled by mutation error state, don't close modal
    }
  }

  const handleDeleteTask = async (taskId: number) => {
    try {
      await deleteTaskMutation.mutateAsync(taskId)
      setDeletingTask(null)
    } catch (error) {
      // Error is handled by mutation error state, don't close modal
    }
  }

  const getProjectName = (projectId: number) => {
    const project = projects.find((p) => p.id === projectId)
    return project ? project.title : `Project #${projectId}`
  }

  const SortIcon = ({ field }: { field: SortField }) => {
    if (sortField !== field) return null
    return (
      <span className="ml-1 text-slate-500">
        {sortDirection === 'asc' ? '↑' : '↓'}
      </span>
    )
  }

  return (
    <section className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-white">My Tasks</h1>
          <p className="text-sm text-slate-400">View and manage your assigned tasks.</p>
        </div>
        {canManage && (
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="rounded-lg border border-slate-700 bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-sm hover:bg-emerald-400"
          >
            New task
          </button>
        )}
      </header>

      {/* Filters */}
      <div className="flex flex-wrap gap-4 rounded-lg border border-slate-800 bg-slate-900 p-4">
        <div>
          <label className="text-xs font-medium text-slate-500 uppercase mb-1 block">Status</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as TaskStatus | 'all')}
            className="atfa_input text-sm"
          >
            <option value="all">All</option>
            <option value="backlog">Backlog</option>
            <option value="todo">Todo</option>
            <option value="in_progress">In Progress</option>
            <option value="review">Review</option>
            <option value="done">Done</option>
            <option value="blocked">Blocked</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 uppercase mb-1 block">Priority</label>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | 'all')}
            className="atfa_input text-sm"
          >
            <option value="all">All</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-500 uppercase mb-1 block">Project</label>
          <select
            value={projectFilter}
            onChange={(e) => setProjectFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))}
            className="atfa_input text-sm"
          >
            <option value="all">All Projects</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tasks Table */}
      {isLoading ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-300">
          <p>Loading tasks...</p>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm text-red-400">
          <p>Failed to load tasks. Please try again.</p>
        </div>
      ) : filteredAndSortedTasks.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-300">
          <p>No tasks found matching your filters.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-800 border-b border-slate-700">
              <tr>
                <th
                  className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase cursor-pointer hover:text-slate-300"
                  onClick={() => handleSort('title')}
                >
                  Title <SortIcon field="title" />
                </th>
                <th
                  className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase cursor-pointer hover:text-slate-300"
                  onClick={() => handleSort('project')}
                >
                  Project <SortIcon field="project" />
                </th>
                <th
                  className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase cursor-pointer hover:text-slate-300"
                  onClick={() => handleSort('status')}
                >
                  Status <SortIcon field="status" />
                </th>
                <th
                  className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase cursor-pointer hover:text-slate-300"
                  onClick={() => handleSort('priority')}
                >
                  Priority <SortIcon field="priority" />
                </th>
                <th
                  className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase cursor-pointer hover:text-slate-300"
                  onClick={() => handleSort('due_date')}
                >
                  Due Date <SortIcon field="due_date" />
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredAndSortedTasks.map((task) => (
                <tr
                  key={task.id}
                  className="hover:bg-slate-800/50 transition-colors cursor-pointer"
                  onClick={() => navigate(`/tasks/${task.id}`)}
                >
                  <td className="px-4 py-3 text-sm text-white">{task.title}</td>
                  <td className="px-4 py-3 text-sm text-slate-300">{getProjectName(task.project_id)}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium border ${
                        task.status === 'backlog'
                          ? 'bg-slate-500/20 text-slate-400 border-slate-500/30'
                          : task.status === 'todo'
                            ? 'bg-gray-500/20 text-gray-400 border-gray-500/30'
                            : task.status === 'in_progress'
                              ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                              : task.status === 'review'
                                ? 'bg-purple-500/20 text-purple-400 border-purple-500/30'
                                : task.status === 'done'
                                  ? 'bg-green-500/20 text-green-400 border-green-500/30'
                                  : 'bg-red-500/20 text-red-400 border-red-500/30'
                      }`}
                    >
                      {task.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium border ${
                        task.priority === 'low'
                          ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
                          : task.priority === 'medium'
                            ? 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                            : task.priority === 'high'
                              ? 'bg-orange-500/20 text-orange-400 border-orange-500/30'
                              : 'bg-red-500/20 text-red-400 border-red-500/30'
                      }`}
                    >
                      {task.priority}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-300">
                    {task.due_date ? new Date(task.due_date).toLocaleDateString() : '-'}
                  </td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center gap-2">
                      {(canManage ||
                        (canOnlyStatus && isTaskAssignedToCurrentUser(task.assignee_id))) && (
                        <button
                          onClick={() => setUpdatingStatusTask(task)}
                          className="text-slate-400 hover:text-emerald-400 p-1"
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
                      {canManage && (
                        <>
                          <button
                            onClick={() => setEditingTask(task)}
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
                          <button
                            onClick={() => setDeletingTask(task)}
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
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modals */}
      {isCreateModalOpen && (
        <CreateTaskModal
          onClose={() => {
            setIsCreateModalOpen(false)
            createTaskMutation.reset()
          }}
          onSubmit={handleCreateTask}
          isLoading={createTaskMutation.isPending}
          errorMessage={
            createTaskMutation.error ? extractErrorMessage(createTaskMutation.error) : null
          }
        />
      )}

      {editingTask && (
        <EditTaskModal
          task={editingTask}
          onClose={() => {
            setEditingTask(null)
            updateTaskMutation.reset()
          }}
          onSubmit={handleUpdateTask}
          isLoading={updateTaskMutation.isPending}
          errorMessage={updateTaskMutation.error ? extractErrorMessage(updateTaskMutation.error) : null}
        />
      )}

      {updatingStatusTask && (
        <UpdateTaskStatusModal
          currentStatus={updatingStatusTask.status}
          onClose={() => {
            setUpdatingStatusTask(null)
            updateTaskStatusMutation.reset()
          }}
          onSubmit={(status) => handleUpdateTaskStatus(updatingStatusTask.id, status)}
          isLoading={updateTaskStatusMutation.isPending}
          errorMessage={
            updateTaskStatusMutation.error
              ? extractErrorMessage(updateTaskStatusMutation.error)
              : null
          }
        />
      )}

      {deletingTask && (
        <DeleteTaskConfirmation
          taskTitle={deletingTask.title}
          onClose={() => {
            setDeletingTask(null)
            deleteTaskMutation.reset()
          }}
          onConfirm={() => handleDeleteTask(deletingTask.id)}
          isLoading={deleteTaskMutation.isPending}
          errorMessage={deleteTaskMutation.error ? extractErrorMessage(deleteTaskMutation.error) : null}
        />
      )}
    </section>
  )
}

export default MyTasksPage

