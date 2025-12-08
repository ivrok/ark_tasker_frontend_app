export type ProjectStatus = 'planning' | 'active' | 'on-hold' | 'completed' | 'archived'

export type Project = {
  id: number
  title: string
  description?: string
  status?: ProjectStatus
  progress?: number // 0-100
  dueDate?: string // ISO date string
  teamMembers?: ProjectMember[]
  organisationId: number
  managerId?: number
  isArchived?: boolean
  createdAt?: string
  updatedAt?: string
}

export type ProjectMember = {
  id: number
  userId: number
  userName?: string
  userEmail?: string
  role?: string
}

export type ProjectDraft = {
  organisation_id: number
  title: string
  description?: string
  dueDate?: string
  manager_id?: number
}

export type ProjectUpdate = {
  title?: string
  description?: string
  status?: ProjectStatus
  dueDate?: string
  manager_id?: number
}

export type ProjectIdentifier = {
  id: number
}
