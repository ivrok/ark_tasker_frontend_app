export type User = {
  id: number
  name: string
  email: string
  createdAt?: string
  updatedAt?: string
}

export type UserRole = 'member' | 'project_manager' | 'organisation_admin' | 'cloud_admin'

export type UserDraft = {
  name: string
  email: string
  password: string
  role: UserRole
  organisation_id?: number
}

export type UserUpdate = {
  name?: string
  email?: string
  password?: string
}

export type UserIdentifier = {
  id: number
}

