export const PERMISSIONS = {
  ORGANISATION_CREATE: 'ORGANISATION_CREATE',
  ORGANISATION_UPDATE: 'ORGANISATION_UPDATE',
  ORGANISATION_DELETE: 'ORGANISATION_DELETE',
  USER_CREATE: 'USER_CREATE',
  USER_UPDATE: 'USER_UPDATE',
  USER_DELETE: 'USER_DELETE',
  ORGANISATION_MEMBER_MANAGE: 'ORGANISATION_MEMBER_MANAGE',
} as const

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS]

export const hasPermission = (granted: string[] | undefined, permission: Permission) => {
  if (!granted || granted.length === 0) {
    return false
  }

  return granted.includes(permission)
}

export const hasAnyPermission = (granted: string[] | undefined, permissions: Permission[]) => {
  if (!granted || granted.length === 0) {
    return false
  }

  return permissions.some((permission) => granted.includes(permission))
}

