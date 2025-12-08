import { httpClient } from '../../api/httpClient'
import type { ApiResponse } from '../../types/api'
import { unwrapResponse } from '../../types/api'

import type { Task, TaskActivity, TaskDraft, TaskDependencyCreate, TaskIdentifier, TaskStatusUpdate, TaskUpdate } from './types'

// API response type (snake_case)
type ApiTask = {
  id: number
  project_id: number
  title: string
  description: string | null
  priority: string
  status: string
  assignee_id: number | null
  due_date: string | null
  created_at: string
  updated_at: string
  parents: number[]
  children: number[]
  parent_count: number
  children_count: number
  assignee: unknown | null
}

type TasksListResponse = ApiResponse<ApiTask[]>
type TaskResponse = ApiResponse<TaskIdentifier>
type TaskDetailResponse = ApiResponse<ApiTask>
type TaskIdentifierResponse = ApiResponse<TaskIdentifier>

// Map API response (snake_case) to Task type (camelCase)
const mapApiTaskToTask = (apiTask: ApiTask): Task => ({
  id: apiTask.id,
  project_id: apiTask.project_id,
  title: apiTask.title,
  description: apiTask.description,
  priority: apiTask.priority as Task['priority'],
  status: apiTask.status as Task['status'],
  assignee_id: apiTask.assignee_id,
  due_date: apiTask.due_date,
  created_at: apiTask.created_at,
  updated_at: apiTask.updated_at,
  parents: apiTask.parents,
  children: apiTask.children,
  parent_count: apiTask.parent_count,
  children_count: apiTask.children_count,
  assignee: apiTask.assignee,
})

export const fetchTasks = async (): Promise<Task[]> => {
  const { data } = await httpClient.get<TasksListResponse>('/tasks')
  const apiTasks = unwrapResponse(data)
  return apiTasks.map(mapApiTaskToTask)
}

export const fetchTasksByProject = async (projectId: number): Promise<Task[]> => {
  const { data } = await httpClient.get<TasksListResponse>(`/tasks/by_project/${projectId}`)
  const apiTasks = unwrapResponse(data)
  return apiTasks.map(mapApiTaskToTask)
}

export const fetchTask = async (taskId: number): Promise<Task> => {
  const { data } = await httpClient.get<TaskDetailResponse>(`/tasks/${taskId}`)
  const apiTask = unwrapResponse(data)
  return mapApiTaskToTask(apiTask)
}

export const createTask = async (payload: TaskDraft): Promise<TaskIdentifier> => {
  const { data } = await httpClient.post<TaskIdentifierResponse>('/tasks', payload)
  return unwrapResponse(data)
}

export const updateTask = async (taskId: number, payload: TaskUpdate): Promise<void> => {
  const { data } = await httpClient.put<ApiResponse<unknown>>(`/tasks/${taskId}`, payload)
  unwrapResponse(data)
}

export const updateTaskStatus = async (taskId: number, payload: TaskStatusUpdate): Promise<void> => {
  const { data } = await httpClient.put<ApiResponse<unknown>>(`/tasks/${taskId}/status`, payload)
  unwrapResponse(data)
}

export const deleteTask = async (taskId: number): Promise<void> => {
  const { data } = await httpClient.delete<ApiResponse<unknown>>(`/tasks/${taskId}`)
  unwrapResponse(data)
}

export const addTaskDependency = async (taskId: number, payload: TaskDependencyCreate): Promise<void> => {
  const { data } = await httpClient.post<ApiResponse<unknown>>(`/tasks/${taskId}/dependencies`, payload)
  unwrapResponse(data)
}

export const fetchTaskActivity = async (taskId: number): Promise<TaskActivity[]> => {
  const { data } = await httpClient.get<ApiResponse<TaskActivity[]>>(`/tasks/${taskId}/activity`)
  return unwrapResponse(data)
}

