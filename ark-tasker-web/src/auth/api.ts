import { httpClient } from '@/api/httpClient'

import type {
  LoginPayload,
  LoginResponse,
  SelectOrganisationPayload,
  SelectOrganisationResponse,
} from './types'

export const login = async (payload: LoginPayload) => {
  const { data } = await httpClient.post<LoginResponse>('/auth/login', payload)

  return data
}

export const selectOrganisation = async (payload: SelectOrganisationPayload) => {
  const { data } = await httpClient.post<SelectOrganisationResponse>(
    '/auth/select-organisation',
    payload,
  )

  return data
}

