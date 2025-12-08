import { useState, useMemo } from 'react'

import { useAppSelector } from '../store/hooks'
import {
  useCreateTaskMutation,
  useDeleteTaskMutation,
  useTasksQuery,
  useUpdateTaskMutation,
  useUpdateTaskStatusMutation,
} from '../features/tasks/hooks'
import {
  CreateTaskModal,
  EditTaskModal,
  UpdateTaskStatusModal,
  DeleteTaskConfirmation,
  TaskCard,
} from '../features/tasks/components'
import type { Task, TaskDraft, TaskStatus, TaskUpdate } from '../features/tasks/types'
import {
  canManageTasks,
  canOnlyUpdateStatus,
  isTaskAssignedToCurrentUser,
  extractErrorMessage,
} from '../features/tasks/utils'

const TasksPage = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [updatingStatusTask, setUpdatingStatusTask] = useState<Task | null>(null)
  const [deletingTask, setDeletingTask] = useState<Task | null>(null)

  const { roles } = useAppSelector((state) => state.auth)
  const currentRole = roles[0] || null

  const canManage = canManageTasks(currentRole)
  const canOnlyStatus = canOnlyUpdateStatus(currentRole)

  const { data: tasks = [], isLoading, error } = useTasksQuery()

  const createTaskMutation = useCreateTaskMutation()
  const updateTaskMutation = useUpdateTaskMutation()
  const updateTaskStatusMutation = useUpdateTaskStatusMutation()
  const deleteTaskMutation = useDeleteTaskMutation()

  // Filter tasks based on permissions
  // Note: API already filters tasks - returns tasks where user is assignee or project manager
  // We just need to ensure members see their assigned tasks (API should already return them)
  const visibleTasks = useMemo(() => {
    if (canManage) {
      // Cloud admin, Organisation admin, Project manager can see all tasks
      return tasks
    } else if (canOnlyStatus) {
      // Members can only see tasks assigned to them (API should already filter, but double-check)
      return tasks.filter((task) => isTaskAssignedToCurrentUser(task.assignee_id))
    }
    // For any other role, show all tasks returned by API (API handles filtering)
    return tasks
  }, [tasks, canManage, canOnlyStatus])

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

  return (
    <section className="space-y-6">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-white">Tasks</h1>
          <p className="text-sm text-slate-400">Plan, assign, and track the work that keeps projects moving.</p>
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

      {isLoading ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-300">
          <p>Loading tasks...</p>
        </div>
      ) : error ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm text-red-400">
          <p>Failed to load tasks. Please try again.</p>
        </div>
      ) : visibleTasks.length === 0 ? (
        <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-sm text-slate-300">
          <p>
            {canOnlyStatus
              ? 'You have no tasks assigned to you.'
              : canManage
                ? 'Your teams are all caught up. Create a task to get started.'
                : 'No tasks available.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleTasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onEdit={canManage ? setEditingTask : undefined}
              onDelete={canManage ? setDeletingTask : undefined}
              onUpdateStatus={
                canManage || (canOnlyStatus && isTaskAssignedToCurrentUser(task.assignee_id))
                  ? setUpdatingStatusTask
                  : undefined
              }
              canEdit={canManage}
              canDelete={canManage}
              canUpdateStatus={canManage || (canOnlyStatus && isTaskAssignedToCurrentUser(task.assignee_id))}
            />
          ))}
        </div>
      )}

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

export default TasksPage

