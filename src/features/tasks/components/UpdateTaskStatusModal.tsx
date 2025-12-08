import { useState } from 'react'

import type { TaskStatus } from '../types'

type UpdateTaskStatusModalProps = {
  currentStatus: TaskStatus
  onClose: () => void
  onSubmit: (status: TaskStatus) => void
  isLoading: boolean
  errorMessage?: string | null
}

export const UpdateTaskStatusModal = ({
  currentStatus,
  onClose,
  onSubmit,
  isLoading,
  errorMessage,
}: UpdateTaskStatusModalProps) => {
  const [status, setStatus] = useState<TaskStatus>(currentStatus)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit(status)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white">Update task status</h2>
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
            <label className="atfa_label" htmlFor="task-status">
              Status *
            </label>
            <select
              id="task-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="atfa_input"
              autoFocus
            >
              <option value="backlog">Backlog</option>
              <option value="todo">Todo</option>
              <option value="in_progress">In Progress</option>
              <option value="review">Review</option>
              <option value="done">Done</option>
              <option value="blocked">Blocked</option>
            </select>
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
              disabled={isLoading}
              className="atfa_btn atfa_btn--primary"
            >
              {isLoading ? 'Updating...' : 'Update status'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

