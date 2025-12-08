import { httpClient } from '../api/httpClient'
import { unwrapResponse } from '../types/api'

import type {
  LoginPayload,
  LoginResponse,
  SelectOrganisationPayload,
  SelectOrganisationResponse,
} from './types'

// Типы для API ответов
type ApiLoginResponse = {
  success: boolean
  payload: {
    token: string
    organisations: Array<{
      org_id: number
      org_name: string
      role: string
    }>
  }
  errors: string[]
}

type ApiSelectOrganisationResponse = {
  success: boolean
  payload: {
    token: string
    // API не возвращает organisation и roles
  }
  errors: string[]
}

export const login = async (payload: LoginPayload): Promise<LoginResponse> => {
  const { data } = await httpClient.post<ApiLoginResponse>('/auth/login', payload)
  const apiPayload = unwrapResponse(data)

  // Маппим данные из API формата в формат приложения
  return {
    token: apiPayload.token,
    user: {
      id: '', // API не возвращает user в login, нужно добавить если есть
      email: payload.email,
    },
    organisations: apiPayload.organisations.map((org) => ({
      id: String(org.org_id),
      name: org.org_name,
      isDefault: org.role === 'cloud_admin', // Можно настроить логику
    })),
    isCloudAdmin: apiPayload.organisations.some((org) => org.role === 'cloud_admin'),
  }
}

export const selectOrganisation = async (
  payload: SelectOrganisationPayload,
): Promise<SelectOrganisationResponse> => {
  const { data } = await httpClient.post<ApiSelectOrganisationResponse>(
    '/auth/select-organisation',
    { org_id: Number(payload.organisationId) },
  )
  const apiPayload = unwrapResponse(data)

  return {
    token: apiPayload.token,
    // organisation и roles не приходят от API
  }
}

