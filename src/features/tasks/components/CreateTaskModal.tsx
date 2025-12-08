import { useState } from 'react'

import { useProjectsQuery } from '../../projects/hooks'
import { useUsersQuery } from '../../users/hooks'
import type { TaskDraft, TaskPriority, TaskStatus } from '../types'

type CreateTaskModalProps = {
  onClose: () => void
  onSubmit: (payload: TaskDraft) => void
  isLoading: boolean
  projectId?: number // If provided, project is pre-selected and disabled
  errorMessage?: string | null
}

export const CreateTaskModal = ({
  onClose,
  onSubmit,
  isLoading,
  projectId,
  errorMessage,
}: CreateTaskModalProps) => {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [selectedProjectId, setSelectedProjectId] = useState<number | ''>(projectId || '')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [status, setStatus] = useState<TaskStatus>('todo')
  const [assigneeId, setAssigneeId] = useState<number | ''>('')
  const [dueDate, setDueDate] = useState('')

  const { data: projects = [] } = useProjectsQuery({ archived: false })
  const { data: users = [] } = useUsersQuery()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (title.trim() && selectedProjectId) {
      onSubmit({
        project_id: Number(selectedProjectId),
        title: title.trim(),
        description: description.trim() || undefined,
        priority,
        status,
        assignee_id: assigneeId ? Number(assigneeId) : undefined,
        due_date: dueDate || undefined,
      })
      // Reset form
      setTitle('')
      setDescription('')
      setSelectedProjectId(projectId || '')
      setPriority('medium')
      setStatus('todo')
      setAssigneeId('')
      setDueDate('')
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white">Create new task</h2>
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
            <label className="atfa_label" htmlFor="task-project">
              Project *
            </label>
            <select
              id="task-project"
              required
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value ? Number(e.target.value) : '')}
              className="atfa_input"
              disabled={!!projectId}
            >
              <option value="">Select a project</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.title}
                </option>
              ))}
            </select>
          </div>

          <div className="atfa_form-group">
            <label className="atfa_label" htmlFor="task-title">
              Title *
            </label>
            <input
              id="task-title"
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
            <label className="atfa_label" htmlFor="task-description">
              Description
            </label>
            <textarea
              id="task-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="atfa_input min-h-[100px] resize-none"
              placeholder="Task description..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="atfa_form-group">
              <label className="atfa_label" htmlFor="task-priority">
                Priority
              </label>
              <select
                id="task-priority"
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
              <label className="atfa_label" htmlFor="task-status">
                Status
              </label>
              <select
                id="task-status"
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
            <label className="atfa_label" htmlFor="task-assignee">
              Assignee
            </label>
            <select
              id="task-assignee"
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
            <label className="atfa_label" htmlFor="task-due-date">
              Due Date
            </label>
            <input
              id="task-due-date"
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
              disabled={isLoading || !title.trim() || !selectedProjectId}
              className="atfa_btn atfa_btn--primary"
            >
              {isLoading ? 'Creating...' : 'Create task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

