import { storage } from './storageManager'

type UnauthorizedHandler = () => void

const TOKEN_KEY = 'auth_token'
let authToken: string | null = null
let unauthorizedHandler: UnauthorizedHandler | null = null

// Загружаем токен из localStorage при инициализации
const loadTokenFromStorage = () => {
  const stored = storage.get(TOKEN_KEY)
  if (stored) {
    authToken = stored
  }
}

// Инициализация
loadTokenFromStorage()

export const setAuthToken = (token: string | null) => {
  authToken = token
  if (token) {
    storage.set(TOKEN_KEY, token)
  } else {
    storage.remove(TOKEN_KEY)
  }
}

export const getAuthToken = () => {
  // Всегда читаем из storage, чтобы гарантировать актуальность
  const stored = storage.get(TOKEN_KEY)
  
  // Синхронизируем с памятью
  if (stored !== authToken) {
    authToken = stored
  }
  
  return authToken
}

export const clearAuthToken = () => {
  authToken = null
  storage.remove(TOKEN_KEY)
}

export const setUnauthorizedHandler = (handler: UnauthorizedHandler | null) => {
  unauthorizedHandler = handler
}

export const notifyUnauthorized = () => {
  unauthorizedHandler?.()
}

