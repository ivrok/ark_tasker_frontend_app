import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  useMarkAllNotificationsAsReadMutation,
  useMarkNotificationAsReadMutation,
  useNotificationsQuery,
} from '../hooks'
import type { Notification } from '../types'

type NotificationsDropdownProps = {
  isOpen: boolean
  onClose: () => void
}

const formatDate = (dateString: string) => {
  try {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return 'Just now'
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`

    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
    })
  } catch {
    return dateString
  }
}

const getEntityLink = (notification: Notification): string | null => {
  switch (notification.entity) {
    case 'projects':
      return `/projects/${notification.target}`
    case 'tasks':
      return `/tasks/${notification.target}`
    case 'users':
      return `/users`
    case 'organisations':
      return notification.action_type === 'create' ? '/organisations' : null
    case 'comments':
      // Comments are linked to their parent task
      return `/tasks/${notification.target}`
    default:
      return null
  }
}

export const NotificationsDropdown = ({ isOpen, onClose }: NotificationsDropdownProps) => {
  const navigate = useNavigate()
  const { data: notifications, isLoading } = useNotificationsQuery()
  const markAsReadMutation = useMarkNotificationAsReadMutation()
  const markAllAsReadMutation = useMarkAllNotificationsAsReadMutation()

  const [isMarkingAll, setIsMarkingAll] = useState(false)

  const unreadNotifications = useMemo(() => {
    if (!notifications) return []
    return notifications.filter((n) => !n.is_read)
  }, [notifications])

  const readNotifications = useMemo(() => {
    if (!notifications) return []
    return notifications.filter((n) => n.is_read)
  }, [notifications])

  const handleMarkAsRead = async (notificationId: number) => {
    try {
      await markAsReadMutation.mutateAsync(notificationId)
    } catch (error) {
      console.error('Failed to mark notification as read:', error)
    }
  }

  const handleMarkAllAsRead = async () => {
    if (unreadNotifications.length === 0) return

    setIsMarkingAll(true)
    try {
      const unreadIds = unreadNotifications.map((n) => n.id)
      await markAllAsReadMutation.mutateAsync(unreadIds)
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error)
    } finally {
      setIsMarkingAll(false)
    }
  }

  const handleNotificationClick = (notification: Notification) => {
    const link = getEntityLink(notification)
    if (link) {
      navigate(link)
      onClose()
    }
    if (!notification.is_read) {
      handleMarkAsRead(notification.id)
    }
  }

  if (!isOpen) return null

  return (
    <div className="absolute right-0 top-full z-50 mt-2 w-96 rounded-lg border border-slate-700 bg-slate-900 shadow-xl">
      <div className="border-b border-slate-800 p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">Notifications</h3>
          {unreadNotifications.length > 0 && (
            <button
              onClick={handleMarkAllAsRead}
              disabled={isMarkingAll}
              className="text-sm text-emerald-400 hover:text-emerald-300 disabled:opacity-50"
            >
              {isMarkingAll ? 'Marking...' : 'Mark all as read'}
            </button>
          )}
        </div>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {isLoading ? (
          <div className="p-4 text-center text-slate-400">Loading notifications...</div>
        ) : notifications && notifications.length === 0 ? (
          <div className="p-4 text-center text-slate-400">No notifications</div>
        ) : (
          <>
            {/* Unread notifications */}
            {unreadNotifications.length > 0 && (
              <div className="border-b border-slate-800">
                {unreadNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className="border-b border-slate-800 bg-slate-800/50 p-4 hover:bg-slate-800 transition-colors cursor-pointer"
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white font-medium">{notification.message}</p>
                        <p className="text-xs text-slate-400 mt-1">
                          {formatDate(notification.created_at)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            handleMarkAsRead(notification.id)
                          }}
                          className="text-xs text-slate-400 hover:text-emerald-400 transition-colors"
                          title="Mark as read"
                        >
                          ✓
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Read notifications */}
            {readNotifications.length > 0 && (
              <div>
                {readNotifications.map((notification) => (
                  <div
                    key={notification.id}
                    className="border-b border-slate-800 p-4 hover:bg-slate-800/30 transition-colors cursor-pointer"
                    onClick={() => handleNotificationClick(notification)}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-300">{notification.message}</p>
                        <p className="text-xs text-slate-500 mt-1">
                          {formatDate(notification.created_at)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

