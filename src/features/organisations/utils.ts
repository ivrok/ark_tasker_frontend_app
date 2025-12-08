import type { OrganisationMember } from './types'

/**
 * Check if a user has a specific role in an organisation
 * @param userId - The user ID to check
 * @param role - The role to check for
 * @param members - List of organisation members
 * @returns true if the user has the specified role
 */
export const userHasRole = (
  userId: number,
  role: string,
  members: OrganisationMember[],
): boolean => {
  const member = members.find((m) => m.user_id === userId)
  return member?.role === role
}

/**
 * Get the role of a user in an organisation
 * @param userId - The user ID
 * @param members - List of organisation members
 * @returns The user's role or null if not found
 */
export const getUserRole = (
  userId: number,
  members: OrganisationMember[],
): string | null => {
  const member = members.find((m) => m.user_id === userId)
  return member?.role || null
}

/**
 * Check if a user has any of the specified roles
 * @param userId - The user ID to check
 * @param roles - Array of roles to check for
 * @param members - List of organisation members
 * @returns true if the user has any of the specified roles
 */
export const userHasAnyRole = (
  userId: number,
  roles: string[],
  members: OrganisationMember[],
): boolean => {
  const member = members.find((m) => m.user_id === userId)
  if (!member) return false
  return roles.includes(member.role)
}

