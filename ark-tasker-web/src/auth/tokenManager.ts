type UnauthorizedHandler = () => void

let authToken: string | null = null
let unauthorizedHandler: UnauthorizedHandler | null = null

export const setAuthToken = (token: string | null) => {
  authToken = token
}

export const getAuthToken = () => authToken

export const clearAuthToken = () => {
  authToken = null
}

export const setUnauthorizedHandler = (handler: UnauthorizedHandler | null) => {
  unauthorizedHandler = handler
}

export const notifyUnauthorized = () => {
  unauthorizedHandler?.()
}

