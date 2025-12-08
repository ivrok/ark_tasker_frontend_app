export type TaskPriority = 'low' | 'medium' | 'high' | 'critical'
export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'review' | 'done' | 'blocked'

export type Task = {
  id: number
  project_id: number
  title: string
  description?: string | null
  priority: TaskPriority
  status: TaskStatus
  assignee_id?: number | null
  due_date?: string | null
  created_at?: string
  updated_at?: string
  parents?: number[] // Array of parent task IDs
  children?: number[] // Array of child task IDs
  parent_count?: number
  children_count?: number
  assignee?: unknown | null // Assignee object (structure not specified in API docs)
}

export type TaskDraft = {
  project_id: number
  title: string
  description?: string
  priority?: TaskPriority
  status?: TaskStatus
  assignee_id?: number
  due_date?: string
}

export type TaskUpdate = {
  project_id: number
  title?: string
  description?: string
  priority?: TaskPriority
  status?: TaskStatus
  assignee_id?: number
  due_date?: string
}

export type TaskStatusUpdate = {
  status: TaskStatus
}

export type TaskDependencyCreate = {
  parent_id: number // ID of the parent task
}

export type TaskIdentifier = {
  id: number
}

export type TaskActivity = {
  id: number
  user_id: number
  task_id: number
  message: string
  created_at: string
  updated_at: string
}

