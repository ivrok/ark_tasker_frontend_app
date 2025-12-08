import { useState } from 'react'

import { useTaskActivityQuery } from '../hooks'
import { useUsersQuery } from '../../users/hooks'

type TaskActivityTabProps = {
  taskId: number
}

const formatDate = (dateString: string) => {
  try {
    const date = new Date(dateString)
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return dateString
  }
}

export const TaskActivityTab = ({ taskId }: TaskActivityTabProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const { data: activity, isLoading } = useTaskActivityQuery(taskId, isOpen)
  const { data: users = [] } = useUsersQuery()

  const getUserName = (userId: number) => {
    const user = users.find((u) => u.id === userId)
    return user ? `${user.name} (${user.email})` : `User #${userId}`
  }

  return (
    <div className="border-t border-slate-800 pt-6">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full text-left mb-4 hover:text-white transition-colors"
      >
        <h3 className="atfa_label flex items-center gap-2">
          <svg
            className={`h-5 w-5 transition-transform ${isOpen ? 'rotate-90' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 5l7 7-7 7"
            />
          </svg>
          History
        </h3>
      </button>

      {isOpen && (
        <div className="space-y-4">
          {isLoading ? (
            <div className="text-slate-400 text-sm">Loading activity...</div>
          ) : activity && activity.length > 0 ? (
            <div className="space-y-3">
              {activity.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start gap-3 p-3 rounded-lg border border-slate-800 bg-slate-900/50"
                >
                  <div className="flex-shrink-0 w-2 h-2 rounded-full bg-emerald-500 mt-2"></div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slate-300">{item.message}</p>
                    <div className="flex items-center gap-2 mt-1 text-xs text-slate-500">
                      <span>{getUserName(item.user_id)}</span>
                      <span>•</span>
                      <span>{formatDate(item.created_at)}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-slate-400 text-sm">No activity recorded</div>
          )}
        </div>
      )}
    </div>
  )
}

