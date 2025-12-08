import { isAxiosError } from 'axios'

import { decodeJWT } from '../../auth/jwtDecoder'
import { getAuthToken } from '../../auth/tokenManager'
import type { ApiResponse } from '../../types/api'

/**
 * Check if user can manage tasks (create, update, delete)
 * Cloud admin, Organisation admin, and Project manager can manage tasks
 */
export const canManageTasks = (role: string | null | undefined): boolean => {
  if (!role) return false
  return ['cloud_admin', 'organisation_admin', 'project_manager'].includes(role)
}

/**
 * Check if user can only update task status
 * Members (role "member") can only update status of tasks assigned to them
 */
export const canOnlyUpdateStatus = (role: string | null | undefined): boolean => {
  if (!role) return false
  return role === 'member'
}

/**
 * Get current user ID from JWT token
 */
export const getCurrentUserId = (): number | null => {
  const token = getAuthToken()
  if (!token) return null
  
  const decoded = decodeJWT(token)
  if (!decoded || !decoded.sub) return null
  
  return typeof decoded.sub === 'number' ? decoded.sub : Number(decoded.sub)
}

/**
 * Check if task is assigned to current user
 */
export const isTaskAssignedToCurrentUser = (taskAssigneeId: number | null | undefined): boolean => {
  if (!taskAssigneeId) return false
  const currentUserId = getCurrentUserId()
  if (!currentUserId) return false
  return taskAssigneeId === currentUserId
}

/**
 * Extract error message from API error response
 * Handles both array format: errors: ["message"]
 * and object format: errors: { permission: "Missing required permissions task_delete" }
 */
export const extractErrorMessage = (error: unknown): string => {
  if (isAxiosError<ApiResponse<unknown> | { errors: string[] | Record<string, string> }>(error)) {
    const apiError = error.response?.data
    
    if (apiError?.errors) {
      // Handle array format: errors: ["message"]
      if (Array.isArray(apiError.errors) && apiError.errors.length > 0) {
        return apiError.errors[0]
      }
      
      // Handle object format: errors: { permission: "message", field: "message" }
      if (typeof apiError.errors === 'object' && !Array.isArray(apiError.errors)) {
        const errorMessages = Object.values(apiError.errors)
        if (errorMessages.length > 0) {
          // Get first error message (could be string or array)
          const firstError = errorMessages[0]
          if (typeof firstError === 'string') {
            return firstError
          }
          if (Array.isArray(firstError) && firstError.length > 0) {
            return firstError[0]
          }
        }
      }
    }
    
    // Fallback to response status text or error message
    if (error.response?.statusText) {
      return error.response.statusText
    }
  }
  
  // Fallback to error message
  if (error instanceof Error) {
    return error.message
  }
  
  return 'An unexpected error occurred. Please try again.'
}
