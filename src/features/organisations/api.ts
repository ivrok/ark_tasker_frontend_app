import { httpClient } from '../../api/httpClient'
import type { ApiResponse } from '../../types/api'
import { unwrapResponse } from '../../types/api'

import type { Organisation, OrganisationDraft, OrganisationIdentifier, OrganisationMember } from './types'

type OrganisationsListResponse = ApiResponse<Organisation[]>
type OrganisationResponse = ApiResponse<Organisation>
type OrganisationCreatedResponse = ApiResponse<Organisation | OrganisationIdentifier>
type OrganisationMembersResponse = ApiResponse<OrganisationMember[]>

type AddMemberByEmailPayload = {
  email: string
  role: string
}

type AddMemberByEmailResponse = ApiResponse<{
  user_id: number
  organisation_id: number
  role: string
}>

type UpdateMemberRolePayload = {
  user_id: number
  role: string
}

type UpdateMemberRoleResponse = ApiResponse<unknown>

export const fetchOrganisations = async () => {
  const { data } = await httpClient.get<OrganisationsListResponse>('/organisations')

  return unwrapResponse(data)
}

export const fetchCurrentOrganisation = async (): Promise<Organisation> => {
  const { data } = await httpClient.get<OrganisationResponse>('/organisations/get_current')
  return unwrapResponse(data)
}

export const fetchOrganisationMembers = async (
  organisationId: Organisation['id'],
): Promise<OrganisationMember[]> => {
  const { data } = await httpClient.get<OrganisationMembersResponse>(
    `/organisations/${organisationId}/members`,
  )
  return unwrapResponse(data)
}

type OrganisationMembersByRolePayload = {
  members: Array<{
    id: number
    name: string
    email: string
    password: string | null
    created_at: string
    updated_at: string
  }>
}
type OrganisationMembersByRoleResponse = ApiResponse<OrganisationMembersByRolePayload>

export const fetchOrganisationMembersByRole = async (
  organisationId: Organisation['id'],
  role: string,
): Promise<OrganisationMember[]> => {
  const { data } = await httpClient.get<OrganisationMembersByRoleResponse>(
    `/organisations/${organisationId}/members/by-role?role=${role}`,
  )
  const payload = unwrapResponse(data) as OrganisationMembersByRolePayload
  
  // Map API response to OrganisationMember type
  return payload.members.map((member) => ({
    id: member.id,
    user_id: member.id, // The id is the user_id
    role: role, // Use the role from the query parameter since it's not in the response
    name: member.name,
    email: member.email,
  }))
}

export const createOrganisation = async (payload: OrganisationDraft) => {
  const { data } = await httpClient.post<OrganisationCreatedResponse>('/organisations', payload)

  return unwrapResponse(data)
}

export const updateOrganisation = async (organisationId: Organisation['id'], payload: OrganisationDraft) => {
  const { data } = await httpClient.put<OrganisationResponse>(
    `/organisations/${organisationId}`,
    payload,
  )

  return unwrapResponse(data)
}

export const deleteOrganisation = async (organisationId: Organisation['id']) => {
  const { data } = await httpClient.delete<OrganisationResponse>(`/organisations/${organisationId}`)

  return unwrapResponse(data)
}

export const addMemberByEmail = async (
  organisationId: Organisation['id'],
  payload: AddMemberByEmailPayload,
): Promise<AddMemberByEmailResponse['payload']> => {
  const { data } = await httpClient.post<AddMemberByEmailResponse>(
    `/organisations/${organisationId}/members/add_by_email`,
    payload,
  )

  return unwrapResponse(data)
}

export const updateMemberRole = async (
  organisationId: Organisation['id'],
  payload: UpdateMemberRolePayload,
): Promise<void> => {
  const { data } = await httpClient.put<UpdateMemberRoleResponse>(
    `/organisations/${organisationId}/members`,
    payload,
  )
  unwrapResponse(data)
}

export const removeMember = async (
  organisationId: Organisation['id'],
  userId: number,
): Promise<void> => {
  const { data } = await httpClient.delete<ApiResponse<unknown>>(
    `/organisations/${organisationId}/members/${userId}`,
  )
  unwrapResponse(data)
}

