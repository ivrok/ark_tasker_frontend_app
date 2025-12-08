import { useState } from 'react'

import { useUsersQuery } from '../../users/hooks'
import { useDeleteCommentMutation, useUpdateCommentMutation } from '../hooks'
import { canDeleteComment, canUpdateComment, extractErrorMessage } from '../utils'
import type { Comment } from '../types'
import type { Project } from '../../projects/types'
import { getCurrentUserId } from '../../tasks/utils'

type CommentItemProps = {
  comment: Comment
  taskAssigneeId: number | null | undefined
  project: Project | undefined
  role: string | null | undefined
}

export const CommentItem = ({ comment, taskAssigneeId, project, role }: CommentItemProps) => {
  const [isEditing, setIsEditing] = useState(false)
  const [editMessage, setEditMessage] = useState(comment.message)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const { data: users = [] } = useUsersQuery()
  const updateCommentMutation = useUpdateCommentMutation()
  const deleteCommentMutation = useDeleteCommentMutation()

  const currentUserId = getCurrentUserId()
  const author = users.find((u) => u.id === comment.author_id)
  const isAuthor = currentUserId === comment.author_id

  const canEdit = canUpdateComment(comment.author_id)
  const canDelete = canDeleteComment(comment.author_id, project, role)

  const handleUpdate = async () => {
    if (!editMessage.trim()) return

    try {
      await updateCommentMutation.mutateAsync({
        taskId: comment.task_id,
        commentId: comment.id,
        payload: { message: editMessage.trim() },
      })
      setIsEditing(false)
      setErrorMessage(null)
    } catch (error) {
      setErrorMessage(extractErrorMessage(error))
    }
  }

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this comment?')) return

    try {
      await deleteCommentMutation.mutateAsync({
        taskId: comment.task_id,
        commentId: comment.id,
      })
    } catch (error) {
      setErrorMessage(extractErrorMessage(error))
    }
  }

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    } catch {
      return dateString
    }
  }

  return (
    <div className="border-b border-slate-800 pb-4 last:border-b-0 last:pb-0">
      <div className="flex items-start justify-between mb-2">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-semibold text-white">
              {author?.name || `User #${comment.author_id}`}
            </span>
            {isAuthor && (
              <span className="text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded">You</span>
            )}
            <span className="text-xs text-slate-500">{formatDate(comment.created_at)}</span>
            {comment.updated_at !== comment.created_at && (
              <span className="text-xs text-slate-600">(edited)</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          {canEdit && !isEditing && (
            <button
              onClick={() => setIsEditing(true)}
              className="text-slate-400 hover:text-white text-xs p-1"
              title="Edit comment"
            >
              <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                />
              </svg>
            </button>
          )}
          {canDelete && (
            <button
              onClick={handleDelete}
              className="text-red-400 hover:text-red-300 text-xs p-1"
              title="Delete comment"
              disabled={deleteCommentMutation.isPending}
            >
              <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          )}
        </div>
      </div>

      {isEditing ? (
        <div className="space-y-2">
          <textarea
            value={editMessage}
            onChange={(e) => setEditMessage(e.target.value)}
            className="atfa_input w-full min-h-[80px] resize-none"
            autoFocus
          />
          {errorMessage && (
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {errorMessage}
            </div>
          )}
          <div className="flex items-center gap-2">
            <button
              onClick={handleUpdate}
              disabled={updateCommentMutation.isPending || !editMessage.trim()}
              className="atfa_btn atfa_btn--primary text-xs px-3 py-1"
            >
              {updateCommentMutation.isPending ? 'Saving...' : 'Save'}
            </button>
            <button
              onClick={() => {
                setIsEditing(false)
                setEditMessage(comment.message)
                setErrorMessage(null)
                updateCommentMutation.reset()
              }}
              className="text-xs px-3 py-1 text-slate-400 hover:text-white"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <p className="text-sm text-slate-300 whitespace-pre-wrap">{comment.message}</p>
      )}
    </div>
  )
}

