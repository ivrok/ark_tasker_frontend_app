export type Organisation = {
  id: string | number
  name: string
  slug?: string | null
  createdAt?: string
  updatedAt?: string
}

export type OrganisationDraft = {
  name: string
  slug?: string | null
}

export type OrganisationIdentifier = {
  id: string | number
}

export type OrganisationMember = {
  id: number
  user_id: number
  role: string
  name: string
  email: string
}

