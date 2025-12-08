import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  addProjectMember,
  createProject,
  deleteProject,
  fetchProject,
  fetchProjectMembers,
  fetchProjects,
  removeProjectMember,
  updateProject,
} from './api'
import type { Project, ProjectDraft, ProjectUpdate } from './types'

export const projectKeys = {
  all: ['projects'] as const,
  detail: (projectId: number) => [...projectKeys.all, projectId] as const,
  filtered: (filters: { archived?: boolean; search?: string }) =>
    [...projectKeys.all, 'filtered', filters] as const,
  members: (projectId: number) => [...projectKeys.all, projectId, 'members'] as const,
}

export const useProjectsQuery = (filters?: { archived?: boolean; search?: string }) => {
  return useQuery({
    queryKey: projectKeys.filtered(filters || {}),
    queryFn: fetchProjects,
    select: (data) => {
      let filtered = data

      // Filter by archived status
      if (filters?.archived !== undefined) {
        filtered = filtered.filter(
          (project) => (project.isArchived ?? false) === filters.archived,
        )
      }

      // Filter by search term
      if (filters?.search) {
        const searchLower = filters.search.toLowerCase()
        filtered = filtered.filter(
          (project) =>
            project.title.toLowerCase().includes(searchLower) ||
            project.description?.toLowerCase().includes(searchLower),
        )
      }

      return filtered
    },
  })
}

export const useProjectQuery = (projectId: number) => {
  return useQuery({
    queryKey: projectKeys.detail(projectId),
    queryFn: () => fetchProject(projectId),
    enabled: !!projectId,
  })
}

export const useCreateProjectMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: ProjectDraft) => createProject(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

export const useUpdateProjectMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ projectId, payload }: { projectId: number; payload: ProjectUpdate }) =>
      updateProject(projectId, payload),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({
        queryKey: projectKeys.detail(variables.projectId),
      })
      void queryClient.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

export const useDeleteProjectMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (projectId: number) => deleteProject(projectId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: projectKeys.all })
    },
  })
}

export const useProjectMembersQuery = (projectId: number) => {
  return useQuery({
    queryKey: projectKeys.members(projectId),
    queryFn: () => fetchProjectMembers(projectId),
    enabled: !!projectId,
  })
}

export const useAddProjectMemberMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      projectId,
      payload,
    }: {
      projectId: number
      payload: { user_id: number }
    }) => addProjectMember(projectId, payload),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: projectKeys.members(variables.projectId) })
      void queryClient.invalidateQueries({ queryKey: projectKeys.detail(variables.projectId) })
    },
  })
}

export const useRemoveProjectMemberMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ projectId, userId }: { projectId: number; userId: number }) =>
      removeProjectMember(projectId, userId),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: projectKeys.members(variables.projectId) })
      void queryClient.invalidateQueries({ queryKey: projectKeys.detail(variables.projectId) })
    },
  })
}
