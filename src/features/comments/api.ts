import { httpClient } from '../../api/httpClient'
import type { ApiResponse } from '../../types/api'
import { unwrapResponse } from '../../types/api'

import type { Comment, CommentDraft, CommentIdentifier, CommentUpdate } from './types'

type CommentsListResponse = ApiResponse<Comment[]>
type CommentResponse = ApiResponse<CommentIdentifier>
type CommentUpdateResponse = ApiResponse<unknown>

export const fetchComments = async (taskId: number): Promise<Comment[]> => {
  const { data } = await httpClient.get<CommentsListResponse>(`/tasks/${taskId}/comments`)
  return unwrapResponse(data)
}

export const createComment = async (taskId: number, payload: CommentDraft): Promise<CommentIdentifier> => {
  const { data } = await httpClient.post<CommentResponse>(`/tasks/${taskId}/comments`, payload)
  return unwrapResponse(data)
}

export const updateComment = async (
  taskId: number,
  commentId: number,
  payload: CommentUpdate,
): Promise<void> => {
  const { data } = await httpClient.put<CommentUpdateResponse>(`/tasks/${taskId}/comments/${commentId}`, payload)
  unwrapResponse(data)
}

export const deleteComment = async (taskId: number, commentId: number): Promise<void> => {
  const { data } = await httpClient.delete<CommentUpdateResponse>(`/tasks/${taskId}/comments/${commentId}`)
  unwrapResponse(data)
}

