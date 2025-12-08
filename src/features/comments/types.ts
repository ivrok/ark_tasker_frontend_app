export type Comment = {
  id: number
  task_id: number
  author_id: number
  message: string
  created_at: string
  updated_at: string
}

export type CommentDraft = {
  message: string
}

export type CommentUpdate = {
  message: string
}

export type CommentIdentifier = {
  id: number
}

