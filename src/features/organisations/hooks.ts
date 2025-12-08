import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  createOrganisation,
  deleteOrganisation,
  fetchOrganisations,
  fetchCurrentOrganisation,
  fetchOrganisationMembers,
  fetchOrganisationMembersByRole,
  updateOrganisation,
  addMemberByEmail,
  updateMemberRole,
  removeMember,
} from './api'
import type { Organisation, OrganisationDraft } from './types'

// Define the base key first
const ORGANISATIONS_BASE_KEY = ['organisations'] as const

export const organisationKeys = {
  all: ORGANISATIONS_BASE_KEY,
  detail: (organisationId: Organisation['id']) => [...ORGANISATIONS_BASE_KEY, organisationId] as const,
  current: [...ORGANISATIONS_BASE_KEY, 'current'] as const,
  members: (organisationId: Organisation['id']) => [...ORGANISATIONS_BASE_KEY, organisationId, 'members'] as const,
  membersByRole: (organisationId: Organisation['id'], role: string) =>
    [...ORGANISATIONS_BASE_KEY, organisationId, 'members', 'by-role', role] as const,
}

export const useOrganisationsQuery = () => {
  return useQuery({
    queryKey: organisationKeys.all,
    queryFn: fetchOrganisations,
  })
}

export const useCurrentOrganisationQuery = () => {
  return useQuery({
    queryKey: organisationKeys.current,
    queryFn: fetchCurrentOrganisation,
  })
}

export const useOrganisationMembersQuery = (organisationId: Organisation['id']) => {
  return useQuery({
    queryKey: organisationKeys.members(organisationId),
    queryFn: () => fetchOrganisationMembers(organisationId),
    enabled: !!organisationId,
  })
}

export const useOrganisationMembersByRoleQuery = (organisationId: Organisation['id'], role: string) => {
  return useQuery({
    queryKey: organisationKeys.membersByRole(organisationId, role),
    queryFn: () => fetchOrganisationMembersByRole(organisationId, role),
    enabled: !!organisationId && !!role,
  })
}

export const useCreateOrganisationMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: OrganisationDraft) => createOrganisation(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: organisationKeys.all })
    },
  })
}

export const useUpdateOrganisationMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, values }: { id: Organisation['id']; values: OrganisationDraft }) =>
      updateOrganisation(id, values),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({
        queryKey: organisationKeys.detail(variables.id),
      })
      void queryClient.invalidateQueries({ queryKey: organisationKeys.all })
      void queryClient.invalidateQueries({ queryKey: organisationKeys.current })
    },
  })
}

export const useDeleteOrganisationMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (organisationId: Organisation['id']) => deleteOrganisation(organisationId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: organisationKeys.all })
    },
  })
}

export const useAddMemberByEmailMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      organisationId,
      payload,
    }: {
      organisationId: Organisation['id']
      payload: { email: string; role: string }
    }) => addMemberByEmail(organisationId, payload),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: organisationKeys.members(variables.organisationId) })
      void queryClient.invalidateQueries({ queryKey: organisationKeys.all })
    },
  })
}

export const useUpdateMemberRoleMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      organisationId,
      userId,
      role,
    }: {
      organisationId: Organisation['id']
      userId: number
      role: string
    }) => updateMemberRole(organisationId, { user_id: userId, role }),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: organisationKeys.members(variables.organisationId) })
    },
  })
}

export const useRemoveMemberMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      organisationId,
      userId,
    }: {
      organisationId: Organisation['id']
      userId: number
    }) => removeMember(organisationId, userId),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({ queryKey: organisationKeys.members(variables.organisationId) })
    },
  })
}

