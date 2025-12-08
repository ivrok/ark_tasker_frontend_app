import { useState } from 'react'

import { useAppSelector } from '../../../store/hooks'
import { useTasksByProjectQuery } from '../../tasks/hooks'
import {
  useCreateTaskMutation,
  useDeleteTaskMutation,
  useUpdateTaskMutation,
  useUpdateTaskStatusMutation,
} from '../../tasks/hooks'
import {
  CreateTaskModal,
  EditTaskModal,
  UpdateTaskStatusModal,
  DeleteTaskConfirmation,
  TaskCard,
} from '../../tasks/components'
import type { Task, TaskDraft, TaskStatus, TaskUpdate } from '../../tasks/types'
import {
  canManageTasks,
  canOnlyUpdateStatus,
  isTaskAssignedToCurrentUser,
  extractErrorMessage,
} from '../../tasks/utils'
import type { Project } from '../types'

type ShowTasksModalProps = {
  project: Project
  onClose: () => void
}

export const ShowTasksModal = ({ project, onClose }: ShowTasksModalProps) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [updatingStatusTask, setUpdatingStatusTask] = useState<Task | null>(null)
  const [deletingTask, setDeletingTask] = useState<Task | null>(null)

  const { roles } = useAppSelector((state) => state.auth)
  const currentRole = roles[0] || null

  const canManage = canManageTasks(currentRole)
  const canOnlyStatus = canOnlyUpdateStatus(currentRole)

  const { data: tasks = [], isLoading, error } = useTasksByProjectQuery(project.id)

  const createTaskMutation = useCreateTaskMutation()
  const updateTaskMutation = useUpdateTaskMutation()
  const updateTaskStatusMutation = useUpdateTaskStatusMutation()
  const deleteTaskMutation = useDeleteTaskMutation()

  // Filter tasks based on permissions
  // Note: API already filters tasks - returns tasks where user is assignee or project manager
  // We just need to ensure members see their assigned tasks (API should already return them)
  const visibleTasks = canManage
    ? tasks
    : canOnlyStatus
      ? tasks.filter((task) => isTaskAssignedToCurrentUser(task.assignee_id))
      : tasks // For any other role, show all tasks returned by API (API handles filtering)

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
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
        <div className="w-full max-w-4xl max-h-[90vh] rounded-xl border border-slate-800 bg-slate-900 shadow-xl flex flex-col">
          <div className="flex items-center justify-between p-6 border-b border-slate-800">
            <h2 className="text-xl font-semibold text-white">Tasks - {project.title}</h2>
            <div className="flex items-center gap-3">
              {canManage && (
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="rounded-lg border border-slate-700 bg-emerald-500 px-3 py-1.5 text-sm font-semibold text-slate-950 shadow-sm hover:bg-emerald-400"
                >
                  Create task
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

          <div className="flex-1 overflow-y-auto p-6">
            {isLoading ? (
              <div className="text-center py-8 text-slate-400">Loading tasks...</div>
            ) : error ? (
              <div className="text-center py-8 text-red-400">Failed to load tasks. Please try again.</div>
            ) : visibleTasks.length === 0 ? (
              <div className="text-center py-8 text-slate-400">
                {canOnlyStatus
                  ? 'You have no tasks assigned to you in this project.'
                  : 'No tasks yet. Create a task to get started.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
          </div>
        </div>
      </div>

      {isCreateModalOpen && (
        <CreateTaskModal
          projectId={project.id}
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
    </>
  )
}

