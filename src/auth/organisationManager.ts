import type { OrganisationSummary } from './types'
import { storage } from './storageManager'

const ACTIVE_ORGANISATION_KEY = 'active_organisation_id'
const ORGANISATIONS_KEY = 'organisations'
const ACTIVE_ORGANISATION_ROLE_KEY = 'active_organisation_role'

export const setActiveOrganisationId = (organisationId: string | null) => {
  if (organisationId) {
    storage.set(ACTIVE_ORGANISATION_KEY, organisationId)
  } else {
    storage.remove(ACTIVE_ORGANISATION_KEY)
  }
}

export const getActiveOrganisationId = (): string | null => {
  return storage.get(ACTIVE_ORGANISATION_KEY)
}

export const setOrganisations = (organisations: OrganisationSummary[]) => {
  storage.set(ORGANISATIONS_KEY, JSON.stringify(organisations))
}

export const getOrganisations = (): OrganisationSummary[] => {
  const stored = storage.get(ORGANISATIONS_KEY)
  if (!stored) {
    return []
  }
  try {
    return JSON.parse(stored) as OrganisationSummary[]
  } catch {
    return []
  }
}

export const setActiveOrganisationRole = (role: string | null) => {
  if (role) {
    storage.set(ACTIVE_ORGANISATION_ROLE_KEY, role)
  } else {
    storage.remove(ACTIVE_ORGANISATION_ROLE_KEY)
  }
}

export const getActiveOrganisationRole = (): string | null => {
  return storage.get(ACTIVE_ORGANISATION_ROLE_KEY)
}

export const clearOrganisationData = () => {
  storage.remove(ACTIVE_ORGANISATION_KEY)
  storage.remove(ORGANISATIONS_KEY)
  storage.remove(ACTIVE_ORGANISATION_ROLE_KEY)
}
