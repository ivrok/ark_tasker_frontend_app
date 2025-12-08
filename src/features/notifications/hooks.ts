import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { fetchNotifications, markNotificationAsRead } from './api'
import type { Notification } from './types'

// Query keys
export const notificationKeys = {
  all: ['notifications'] as const,
  lists: () => [...notificationKeys.all, 'list'] as const,
  details: () => [...notificationKeys.all, 'detail'] as const,
  detail: (id: number) => [...notificationKeys.details(), id] as const,
}

// Fetch all notifications
export const useNotificationsQuery = () => {
  return useQuery({
    queryKey: notificationKeys.lists(),
    queryFn: fetchNotifications,
    refetchInterval: 30000, // Refetch every 30 seconds
  })
}

// Get unread notifications count
export const useUnreadNotificationsCount = (): number => {
  const { data: notifications } = useNotificationsQuery()
  if (!notifications) return 0
  return notifications.filter((notification) => !notification.is_read).length
}

// Mark notification as read mutation
export const useMarkNotificationAsReadMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: markNotificationAsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.lists() })
    },
  })
}

// Mark all notifications as read mutation
export const useMarkAllNotificationsAsReadMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (unreadNotificationIds: number[]) => {
      await Promise.all(
        unreadNotificationIds.map((notificationId) => markNotificationAsRead(notificationId)),
      )
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.lists() })
    },
  })
}

