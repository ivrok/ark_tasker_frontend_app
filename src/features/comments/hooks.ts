import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { createComment, deleteComment, fetchComments, updateComment } from './api'
import type { CommentDraft, CommentUpdate } from './types'

// Query keys
export const commentKeys = {
  all: ['comments'] as const,
  lists: () => [...commentKeys.all, 'list'] as const,
  list: (taskId: number) => [...commentKeys.lists(), taskId] as const,
}

// Fetch comments for a task
export const useCommentsQuery = (taskId: number) => {
  return useQuery({
    queryKey: commentKeys.list(taskId),
    queryFn: () => fetchComments(taskId),
    enabled: !!taskId,
  })
}

// Create comment mutation
export const useCreateCommentMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ taskId, payload }: { taskId: number; payload: CommentDraft }) =>
      createComment(taskId, payload),
    onSuccess: (_, variables) => {
      // Invalidate comments for the task
      queryClient.invalidateQueries({ queryKey: commentKeys.list(variables.taskId) })
    },
  })
}

// Update comment mutation
export const useUpdateCommentMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      taskId,
      commentId,
      payload,
    }: {
      taskId: number
      commentId: number
      payload: CommentUpdate
    }) => updateComment(taskId, commentId, payload),
    onSuccess: (_, variables) => {
      // Invalidate comments for the task
      queryClient.invalidateQueries({ queryKey: commentKeys.list(variables.taskId) })
    },
  })
}

// Delete comment mutation
export const useDeleteCommentMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ taskId, commentId }: { taskId: number; commentId: number }) =>
      deleteComment(taskId, commentId),
    onSuccess: (_, variables) => {
      // Invalidate comments for the task
      queryClient.invalidateQueries({ queryKey: commentKeys.list(variables.taskId) })
    },
  })
}

