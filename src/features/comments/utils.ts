import { getCurrentUserId } from '../tasks/utils'
import { extractErrorMessage as extractTaskErrorMessage } from '../tasks/utils'
import type { Project } from '../projects/types'

// Re-export extractErrorMessage for comments
export const extractErrorMessage = extractTaskErrorMessage

/**
 * Check if current user is the project manager
 */
export const isProjectManager = (project: Project | undefined): boolean => {
  if (!project) return false
  const currentUserId = getCurrentUserId()
  if (!currentUserId) return false
  return project.managerId === currentUserId
}

/**
 * Check if user can create comments on a task
 * Allowed: Task assignee, Project manager, Organisation admin, Cloud admin
 */
export const canCreateComment = (
  taskAssigneeId: number | null | undefined,
  project: Project | undefined,
  role: string | null | undefined,
): boolean => {
  if (!role) return false

  // Cloud admin and Organisation admin can always comment
  if (['cloud_admin', 'organisation_admin'].includes(role)) {
    return true
  }

  // Project manager can comment
  if (isProjectManager(project) || role === 'project_manager') {
    return true
  }

  // Task assignee can comment
  const currentUserId = getCurrentUserId()
  if (currentUserId && taskAssigneeId === currentUserId) {
    return true
  }

  return false
}

/**
 * Check if user can delete a comment
 * Allowed: Comment author, Cloud admin, Organisation admin, Project manager
 * NOT allowed: Member (role "member") cannot delete other people's comments
 */
export const canDeleteComment = (
  commentAuthorId: number,
  project: Project | undefined,
  role: string | null | undefined,
): boolean => {
  if (!role) return false

  const currentUserId = getCurrentUserId()
  if (!currentUserId) return false

  // Comment author can always delete their own comments
  if (commentAuthorId === currentUserId) {
    return true
  }

  // Member (role "member") can only delete their own comments
  if (role === 'member') {
    return false
  }

  // Cloud admin and Organisation admin can delete any comment
  if (['cloud_admin', 'organisation_admin'].includes(role)) {
    return true
  }

  // Project manager can delete any comment
  if (isProjectManager(project) || role === 'project_manager') {
    return true
  }

  // By default, users cannot delete other people's comments
  return false
}

/**
 * Check if user can update a comment
 * Only the comment author can update their own comments
 */
export const canUpdateComment = (commentAuthorId: number): boolean => {
  const currentUserId = getCurrentUserId()
  if (!currentUserId) return false
  return commentAuthorId === currentUserId
}

