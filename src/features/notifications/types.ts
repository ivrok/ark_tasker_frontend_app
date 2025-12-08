export type NotificationActionType = 'create' | 'update' | 'delete'
export type NotificationEntity = 'organisations' | 'projects' | 'tasks' | 'comments' | 'users'

export type Notification = {
  id: number
  organisation_id: number
  notifying_user_id: number
  created_by_user_id: number
  target: number
  action_type: NotificationActionType
  entity: NotificationEntity
  message: string
  is_read: boolean
  created_at: string
  updated_at: string
}

