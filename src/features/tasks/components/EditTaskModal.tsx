import { useState, useEffect } from 'react'

import { useUsersQuery } from '../../users/hooks'
import type { Task, TaskPriority, TaskStatus, TaskUpdate } from '../types'

type EditTaskModalProps = {
  task: Task
  onClose: () => void
  onSubmit: (taskId: number, payload: TaskUpdate) => void
  isLoading: boolean
  errorMessage?: string | null
}

export const EditTaskModal = ({ task, onClose, onSubmit, isLoading, errorMessage }: EditTaskModalProps) => {
  const [title, setTitle] = useState(task.title)
  const [description, setDescription] = useState(task.description || '')
  const [priority, setPriority] = useState<TaskPriority>(task.priority)
  const [status, setStatus] = useState<TaskStatus>(task.status)
  const [assigneeId, setAssigneeId] = useState<number | ''>(task.assignee_id || '')
  const [dueDate, setDueDate] = useState(task.due_date ? task.due_date.split('T')[0] : '')

  const { data: users = [] } = useUsersQuery()

  useEffect(() => {
    setTitle(task.title)
    setDescription(task.description || '')
    setPriority(task.priority)
    setStatus(task.status)
    setAssigneeId(task.assignee_id || '')
    setDueDate(task.due_date ? task.due_date.split('T')[0] : '')
  }, [task])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (title.trim()) {
      onSubmit(task.id, {
        project_id: task.project_id,
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        status,
        assignee_id: assigneeId ? Number(assigneeId) : undefined,
        due_date: dueDate || undefined,
      })
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white">Edit task</h2>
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
            <label className="atfa_label" htmlFor="edit-task-title">
              Title *
            </label>
            <input
              id="edit-task-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="atfa_input"
              placeholder="Design landing page"
              autoFocus
            />
          </div>

          <div className="atfa_form-group">
            <label className="atfa_label" htmlFor="edit-task-description">
              Description
            </label>
            <textarea
              id="edit-task-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="atfa_input min-h-[100px] resize-none"
              placeholder="Task description..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="atfa_form-group">
              <label className="atfa_label" htmlFor="edit-task-priority">
                Priority
              </label>
              <select
                id="edit-task-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="atfa_input"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>

            <div className="atfa_form-group">
              <label className="atfa_label" htmlFor="edit-task-status">
                Status
              </label>
              <select
                id="edit-task-status"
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
            </div>
          </div>

          <div className="atfa_form-group">
            <label className="atfa_label" htmlFor="edit-task-assignee">
              Assignee
            </label>
            <select
              id="edit-task-assignee"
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
          </div>

          <div className="atfa_form-group">
            <label className="atfa_label" htmlFor="edit-task-due-date">
              Due Date
            </label>
            <input
              id="edit-task-due-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="atfa_input"
            />
          </div>

          {errorMessage && (
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {errorMessage}
            </div>
          )}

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
              {isLoading ? 'Updating...' : 'Update task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

