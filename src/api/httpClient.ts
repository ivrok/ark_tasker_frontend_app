import axios from 'axios'

import { clearAuthToken, getAuthToken, notifyUnauthorized } from '../auth/tokenManager'
import { TASKER_API_URL } from '../config/env'

if (!TASKER_API_URL) {
  throw new Error('TASKER_API_URL is not defined. Please set VITE_TASKER_API_URL in .env file')
}

export const httpClient = axios.create({
  baseURL: TASKER_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

httpClient.interceptors.request.use((config) => {
  const token = getAuthToken()

  if (token) {
    config.headers = config.headers ?? {}
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const url = error.config?.url || ''

    // Сбрасываем токен только при ошибках аутентификации на критических эндпоинтах
    // Не сбрасываем при ошибках выбора организации или других операций
    if (status === 401 || status === 403) {
      // Критические эндпоинты, где 401 означает невалидный токен
      const isCriticalEndpoint = url.includes('/auth/login') || url.includes('/auth/refresh')
      
      if (isCriticalEndpoint) {
        clearAuthToken()
        notifyUnauthorized()
      }
      // Для других эндпоинтов (например, /auth/select-organisation) 
      // просто пробрасываем ошибку без сброса токена
    }

    return Promise.reject(error)
  },
)

