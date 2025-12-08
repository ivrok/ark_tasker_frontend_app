import { useState } from 'react'

import { useCommentsQuery, useCreateCommentMutation } from '../hooks'
import { canCreateComment, extractErrorMessage } from '../utils'
import { CommentItem } from './CommentItem'
import type { Task } from '../../tasks/types'
import type { Project } from '../../projects/types'

type CommentsSectionProps = {
  task: Task
  project: Project | undefined
  role: string | null | undefined
}

export const CommentsSection = ({ task, project, role }: CommentsSectionProps) => {
  const [newComment, setNewComment] = useState('')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const { data: comments = [], isLoading } = useCommentsQuery(task.id)
  const createCommentMutation = useCreateCommentMutation()

  const canCreate = canCreateComment(task.assignee_id, project, role)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.trim()) return

    try {
      await createCommentMutation.mutateAsync({
        taskId: task.id,
        payload: { message: newComment.trim() },
      })
      setNewComment('')
      setErrorMessage(null)
    } catch (error) {
      setErrorMessage(extractErrorMessage(error))
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-white">Comments ({comments.length})</h3>
      </div>

      {canCreate && (
        <form onSubmit={handleSubmit} className="space-y-2">
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add a comment..."
            className="atfa_input w-full min-h-[100px] resize-none"
          />
          {errorMessage && (
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300">
              {errorMessage}
            </div>
          )}
          <div className="flex items-center justify-end">
            <button
              type="submit"
              disabled={createCommentMutation.isPending || !newComment.trim()}
              className="atfa_btn atfa_btn--primary text-sm px-4 py-2"
            >
              {createCommentMutation.isPending ? 'Posting...' : 'Post comment'}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="text-center py-4 text-slate-400 text-sm">Loading comments...</div>
      ) : comments.length === 0 ? (
        <div className="text-center py-4 text-slate-500 text-sm">
          {canCreate ? 'No comments yet. Be the first to comment!' : 'No comments yet.'}
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              taskAssigneeId={task.assignee_id}
              project={project}
              role={role}
            />
          ))}
        </div>
      )}
    </div>
  )
}

