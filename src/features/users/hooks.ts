import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  createUser,
  deleteUser,
  fetchCurrentUser,
  fetchUsers,
  updateCurrentUser,
  updateUser,
} from './api'
import type { User, UserDraft, UserUpdate } from './types'

export const userKeys = {
  all: ['users'] as const,
  detail: (userId: number) => [...userKeys.all, userId] as const,
}

export const useUsersQuery = () => {
  return useQuery({
    queryKey: userKeys.all,
    queryFn: fetchUsers,
  })
}

export const useCreateUserMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UserDraft) => createUser(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: userKeys.all })
    },
  })
}

export const useUpdateUserMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ userId, payload }: { userId: number; payload: UserUpdate }) =>
      updateUser(userId, payload),
    onSuccess: (_, variables) => {
      void queryClient.invalidateQueries({
        queryKey: userKeys.detail(variables.userId),
      })
      void queryClient.invalidateQueries({ queryKey: userKeys.all })
    },
  })
}

export const useDeleteUserMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userId: number) => deleteUser(userId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: userKeys.all })
    },
  })
}

export const useCurrentUserQuery = (options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: [...userKeys.all, 'me'] as const,
    queryFn: fetchCurrentUser,
    enabled: options?.enabled !== false,
  })
}

export const useUpdateCurrentUserMutation = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: UserUpdate) => updateCurrentUser(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...userKeys.all, 'me'] })
      void queryClient.invalidateQueries({ queryKey: userKeys.all })
    },
  })
}

