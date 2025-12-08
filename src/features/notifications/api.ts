import { httpClient } from '../../api/httpClient'
import type { ApiResponse } from '../../types/api'
import { unwrapResponse } from '../../types/api'

import type { Notification } from './types'

type NotificationsListResponse = ApiResponse<Notification[]>
type NotificationMarkReadResponse = ApiResponse<{ message: string }>

export const fetchNotifications = async (): Promise<Notification[]> => {
  const { data } = await httpClient.get<NotificationsListResponse>('/notifications')
  return unwrapResponse(data)
}

export const markNotificationAsRead = async (notificationId: number): Promise<void> => {
  const { data } = await httpClient.put<NotificationMarkReadResponse>(
    `/notifications/${notificationId}/read`,
  )
  unwrapResponse(data)
}

