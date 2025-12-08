import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  addTaskDependency,
  createTask,
  deleteTask,
  fetchTask,
  fetchTaskActivity,
  fetchTasks,
  fetchTasksByProject,
  updateTask,
  updateTaskStatus,
} from './api'
import type { TaskDependencyCreate, TaskDraft, TaskStatusUpdate, TaskUpdate } from './types'

// Query keys
export const taskKeys = {
  all: ['tasks'] as const,
  lists: () => [...taskKeys.all, 'list'] as const,
  list: (filters?: { projectId?: number }) => [...taskKeys.lists(), filters] as const,
  details: () => [...taskKeys.all, 'detail'] as const,
  detail: (id: number) => [...taskKeys.details(), id] as const,
  activities: () => [...taskKeys.all, 'activity'] as const,
  activity: (id: number) => [...taskKeys.activities(), id] as const,
}

// Fetch all tasks
export const useTasksQuery = () => {
  return useQuery({
    queryKey: taskKeys.list(),
    queryFn: fetchTasks,
  })
}

// Fetch tasks by project
export const useTasksByProjectQuery = (projectId: number) => {
  return useQuery({
    queryKey: taskKeys.list({ projectId }),
    queryFn: () => fetchTasksByProject(projectId),
    enabled: !!projectId,
  })
}

// Fetch single task
export const useTaskQuery = (taskId: number) => {
  return useQuery({
    queryKey: taskKeys.detail(taskId),
    queryFn: () => fetchTask(taskId),
    enabled: !!taskId,
  })
}

// Create task mutation
export const useCreateTaskMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createTask,
    onSuccess: () => {
      // Invalidate all task lists
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() })
    },
  })
}

// Update task mutation
export const useUpdateTaskMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ taskId, payload }: { taskId: number; payload: TaskUpdate }) =>
      updateTask(taskId, payload),
    onSuccess: (_, variables) => {
      // Invalidate all task lists and the specific task
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() })
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(variables.taskId) })
    },
  })
}

// Update task status mutation
export const useUpdateTaskStatusMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ taskId, payload }: { taskId: number; payload: TaskStatusUpdate }) =>
      updateTaskStatus(taskId, payload),
    onSuccess: (_, variables) => {
      // Invalidate all task lists and the specific task
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() })
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(variables.taskId) })
    },
  })
}

// Delete task mutation
export const useDeleteTaskMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteTask,
    onSuccess: () => {
      // Invalidate all task lists
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() })
    },
  })
}

// Add task dependency mutation
export const useAddTaskDependencyMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ taskId, payload }: { taskId: number; payload: TaskDependencyCreate }) =>
      addTaskDependency(taskId, payload),
    onSuccess: (_, variables) => {
      // Invalidate all task lists and the specific task
      queryClient.invalidateQueries({ queryKey: taskKeys.lists() })
      queryClient.invalidateQueries({ queryKey: taskKeys.detail(variables.taskId) })
    },
  })
}

// Fetch task activity
export const useTaskActivityQuery = (taskId: number, enabled: boolean = false) => {
  return useQuery({
    queryKey: taskKeys.activity(taskId),
    queryFn: () => fetchTaskActivity(taskId),
    enabled: !!taskId && enabled,
  })
}

