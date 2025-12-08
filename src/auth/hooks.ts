import { useMemo } from 'react'

import { useAppSelector } from '../store/hooks'

import { PERMISSIONS, hasAnyPermission, hasPermission } from './permissions'

export const useGrantedPermissions = () => {
  return useAppSelector((state) => state.auth.roles)
}

export const useHasPermission = (permission: (typeof PERMISSIONS)[keyof typeof PERMISSIONS]) => {
  const roles = useGrantedPermissions()

  return useMemo(() => hasPermission(roles, permission), [roles, permission])
}

export const useHasAnyPermission = (
  permissions: Array<(typeof PERMISSIONS)[keyof typeof PERMISSIONS]>,
) => {
  const roles = useGrantedPermissions()

  return useMemo(() => hasAnyPermission(roles, permissions), [roles, permissions])
}

export { PERMISSIONS }

