export type OrganisationSummary = {
  id: string
  name: string
  slug?: string
  isDefault?: boolean
}

export type UserSummary = {
  id: string
  email: string
  firstName?: string
  lastName?: string
}

export type LoginPayload = {
  email: string
  password: string
}

export type LoginResponse = {
  token: string
  user: UserSummary
  organisations: OrganisationSummary[]
  isCloudAdmin?: boolean
}

export type SelectOrganisationPayload = {
  organisationId: string // Остается строкой для внутреннего использования
}

export type SelectOrganisationResponse = {
  token: string
  // organisation и roles не приходят от API, используем данные из state
}

