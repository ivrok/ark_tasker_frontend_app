import { httpClient } from '../../api/httpClient'
import type { ApiResponse } from '../../types/api'
import { unwrapResponse } from '../../types/api'

import type { User, UserDraft, UserIdentifier, UserUpdate } from './types'

type UsersListResponse = ApiResponse<UserIdentifier[]>
type UserResponse = ApiResponse<UserIdentifier>
type UserDetailResponse = ApiResponse<User>

// API response type from /users endpoint
// According to docs, GET /users returns array of { id: number }
// But we'll handle both cases - minimal and full user data
type ApiUser = {
  id: number
  name?: string
  email?: string
  created_at?: string
  updated_at?: string
}

type UsersListFullResponse = ApiResponse<ApiUser[]>

export const fetchUsers = async (): Promise<User[]> => {
  const { data } = await httpClient.get<UsersListFullResponse>('/users')
  const apiUsers = unwrapResponse(data)

  // Ensure apiUsers is an array
  if (!Array.isArray(apiUsers)) {
    console.error('Expected array from /users endpoint, got:', apiUsers)
    return []
  }

  // Map API response (snake_case) to User type (camelCase)
  return apiUsers.map((u) => ({
    id: u.id,
    name: u.name || `User ${u.id}`,
    email: u.email || `user${u.id}@example.com`,
    createdAt: u.created_at,
    updatedAt: u.updated_at,
  }))
}

export const createUser = async (payload: UserDraft): Promise<UserIdentifier> => {
  const { data } = await httpClient.post<UserResponse>('/users', payload)
  return unwrapResponse(data)
}

export const updateUser = async (userId: number, payload: UserUpdate): Promise<UserIdentifier> => {
  const { data } = await httpClient.put<UserResponse>(`/users/${userId}`, payload)
  return unwrapResponse(data)
}

export const deleteUser = async (userId: number): Promise<UserIdentifier> => {
  const { data } = await httpClient.delete<UserResponse>(`/users/${userId}`)
  return unwrapResponse(data)
}

// Get current authenticated user
type ApiCurrentUser = {
  id: number
  name: string
  email: string
  created_at?: string
  updated_at?: string
}

type CurrentUserResponse = ApiResponse<ApiCurrentUser>

export const fetchCurrentUser = async (): Promise<User> => {
  const { data } = await httpClient.get<CurrentUserResponse>('/users/me')
  const apiUser = unwrapResponse(data)

  // Map API response (snake_case) to User type (camelCase)
  return {
    id: apiUser.id,
    name: apiUser.name || '',
    email: apiUser.email || '',
    createdAt: apiUser.created_at,
    updatedAt: apiUser.updated_at,
  }
}

// Update current authenticated user
export const updateCurrentUser = async (payload: UserUpdate): Promise<UserIdentifier> => {
  const { data } = await httpClient.put<UserResponse>('/users/me', payload)
  return unwrapResponse(data)
}

