import { httpClient } from '../../api/httpClient'
import type { ApiResponse } from '../../types/api'
import { unwrapResponse } from '../../types/api'

import type { Project, ProjectDraft, ProjectIdentifier, ProjectMember, ProjectStatus, ProjectUpdate } from './types'

type ProjectResponse = ApiResponse<ProjectIdentifier>

// API response type from /projects endpoint
type ApiProject = {
  id: number
  organisation_id: number
  title: string
  description: string | null
  status: string
  manager_id?: number | null
  created_at: string
  updated_at: string
}

type ProjectsListResponse = ApiResponse<ApiProject[]>
type ProjectDetailResponse = ApiResponse<ApiProject>

export const fetchProjects = async (): Promise<Project[]> => {
  const { data } = await httpClient.get<ProjectsListResponse>('/projects')
  const apiProjects = unwrapResponse(data)

  // Map API response (snake_case) to Project type (camelCase)
  return apiProjects.map((p) => ({
    id: p.id,
    title: p.title,
    description: p.description || undefined,
    status: p.status as Project['status'],
    organisationId: p.organisation_id,
    managerId: p.manager_id ?? undefined,
    isArchived: p.status === 'archived',
    createdAt: p.created_at,
    updatedAt: p.updated_at,
  }))
}

// Fetch a single project by ID
export const fetchProject = async (projectId: number): Promise<Project> => {
  const { data } = await httpClient.get<ProjectDetailResponse>(`/projects/${projectId}`)
  const apiProject = unwrapResponse(data)
  
  // Map API response (snake_case) to Project type (camelCase)
  return {
    id: apiProject.id,
    title: apiProject.title,
    description: apiProject.description || undefined,
    status: apiProject.status as Project['status'],
    organisationId: apiProject.organisation_id,
    managerId: apiProject.manager_id ?? undefined,
    isArchived: apiProject.status === 'archived',
    createdAt: apiProject.created_at,
    updatedAt: apiProject.updated_at,
  }
}

export const createProject = async (payload: ProjectDraft): Promise<ProjectIdentifier> => {
  const { data } = await httpClient.post<ProjectResponse>('/projects', payload)
  return unwrapResponse(data)
}

export const updateProject = async (
  projectId: number,
  payload: ProjectUpdate,
): Promise<ProjectIdentifier> => {
  const { data } = await httpClient.put<ProjectResponse>(`/projects/${projectId}`, payload)
  return unwrapResponse(data)
}

export const deleteProject = async (projectId: number): Promise<ProjectIdentifier> => {
  const { data } = await httpClient.delete<ProjectResponse>(`/projects/${projectId}`)
  return unwrapResponse(data)
}

// Project Members API
type ProjectMembersPayload = {
  members: Array<{
    id: number
    name: string
    email: string
    password: string | null
    created_at: string
    updated_at: string
  }>
}
type ProjectMemberResponse = ApiResponse<ProjectMembersPayload>
type AddProjectMemberPayload = {
  user_id: number
}
type AddProjectMemberResponse = ApiResponse<{ member: { project_id: number; user_id: number; created_at: string; updated_at: string } }>
type UpdateProjectMemberPayload = {
  user_id: number
}

export const fetchProjectMembers = async (projectId: number): Promise<ProjectMember[]> => {
  const { data } = await httpClient.get<ProjectMemberResponse>(`/projects/${projectId}/members`)
  const payload = unwrapResponse(data) as ProjectMembersPayload
  const apiMembers = payload.members
  
  // Map API response to ProjectMember type
  return apiMembers.map((member) => ({
    id: member.id,
    userId: member.id, // The id is the user_id
    userName: member.name,
    userEmail: member.email,
    role: undefined, // No role field in the response
  }))
}

export const addProjectMember = async (
  projectId: number,
  payload: AddProjectMemberPayload,
): Promise<{ member: { project_id: number; user_id: number; created_at: string; updated_at: string } }> => {
  const { data } = await httpClient.post<AddProjectMemberResponse>(`/projects/${projectId}/members`, payload)
  return unwrapResponse(data)
}

export const updateProjectMember = async (
  projectId: number,
  payload: UpdateProjectMemberPayload,
): Promise<void> => {
  const { data } = await httpClient.put<ApiResponse<unknown>>(`/projects/${projectId}/members`, payload)
  unwrapResponse(data)
}

export const removeProjectMember = async (projectId: number, userId: number): Promise<void> => {
  const { data } = await httpClient.delete<ApiResponse<unknown>>(`/projects/${projectId}/members/${userId}`)
  unwrapResponse(data)
}