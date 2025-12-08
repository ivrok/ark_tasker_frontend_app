import { isAxiosError } from 'axios'
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

import type {
  LoginPayload,
  LoginResponse,
  OrganisationSummary,
  SelectOrganisationPayload,
  SelectOrganisationResponse,
  UserSummary,
} from './types'
import { login as loginRequest, selectOrganisation as selectOrganisationRequest } from './api'
import { clearAuthToken, getAuthToken, setAuthToken } from './tokenManager'
import {
  setActiveOrganisationId,
  getActiveOrganisationId,
  setOrganisations,
  getOrganisations,
  clearOrganisationData,
  setActiveOrganisationRole,
  getActiveOrganisationRole,
} from './organisationManager'
import { decodeJWT } from './jwtDecoder'

type AuthStatus = 'loggedOut' | 'authenticating' | 'awaitingOrganisation' | 'authenticated'

type AuthError = {
  message: string
  code?: string
}

type AuthState = {
  status: AuthStatus
  token: string | null
  user: UserSummary | null
  organisations: OrganisationSummary[]
  activeOrganisationId: string | null
  roles: string[]
  isCloudAdmin: boolean
  loginError: AuthError | null
  organisationError: AuthError | null
  isLoginLoading: boolean
  isOrganisationSelectionLoading: boolean
}

// Функция для определения начального статуса на основе storage
const getInitialStatus = (): AuthStatus => {
  const token = getAuthToken()
  const organisationId = getActiveOrganisationId()
  
  if (token && organisationId) {
    return 'authenticated'
  }
  
  if (token) {
    return 'awaitingOrganisation'
  }
  
  return 'loggedOut'
}

const getInitialRoles = (): string[] => {
  const role = getActiveOrganisationRole()
  return role ? [role] : []
}

const initialState: AuthState = {
  status: getInitialStatus(),
  token: getAuthToken(),
  user: null,
  organisations: getOrganisations(),
  activeOrganisationId: getActiveOrganisationId(),
  roles: getInitialRoles(),
  isCloudAdmin: false,
  loginError: null,
  organisationError: null,
  isLoginLoading: false,
  isOrganisationSelectionLoading: false,
}

const extractError = (error: unknown): AuthError => {
  if (isAxiosError<{ message?: string; code?: string }>(error)) {
    const message = error.response?.data?.message ?? error.message
    const code = error.response?.data?.code ?? error.code
    return { message, code }
  }

  if (typeof error === 'string') {
    return { message: error }
  }

  if (error && typeof error === 'object') {
    const maybeError = error as { message?: string; code?: string }

    return {
      message: maybeError.message ?? 'Something went wrong. Please try again.',
      code: maybeError.code,
    }
  }

  return { message: 'Something went wrong. Please try again.' }
}

export const login = createAsyncThunk<LoginResponse, LoginPayload>(
  'auth/login',
  async (payload, { rejectWithValue }) => {
    try {
      return await loginRequest(payload)
    } catch (error) {
      return rejectWithValue(extractError(error))
    }
  },
)

export const selectOrganisation = createAsyncThunk<
  SelectOrganisationResponse,
  SelectOrganisationPayload
>('auth/selectOrganisation', async (payload, { rejectWithValue }) => {
  try {
    return await selectOrganisationRequest(payload)
  } catch (error) {
    return rejectWithValue(extractError(error))
  }
})

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthState: () => {
      clearAuthToken()
      clearOrganisationData()
      // Возвращаем явно очищенное состояние, а не initialState
      return {
        status: 'loggedOut' as AuthStatus,
        token: null,
        user: null,
        organisations: [],
        activeOrganisationId: null,
        roles: [],
        isCloudAdmin: false,
        loginError: null,
        organisationError: null,
        isLoginLoading: false,
        isOrganisationSelectionLoading: false,
      }
    },
    // Новый action для инициализации из storage
    initializeAuth: (state) => {
      const token = getAuthToken()
      const organisationId = getActiveOrganisationId()
      const organisations = getOrganisations()
      const role = getActiveOrganisationRole()
      
      state.token = token
      state.activeOrganisationId = organisationId
      state.organisations = organisations
      state.roles = role ? [role] : []
      
      // Убеждаемся, что токен синхронизирован в tokenManager
      if (token) {
        setAuthToken(token) // Синхронизируем токен в tokenManager
      }
      
      if (token && organisationId) {
        state.status = 'authenticated'
        // TODO: Здесь можно загрузить данные организации через API
      } else if (token) {
        state.status = 'awaitingOrganisation'
      } else {
        state.status = 'loggedOut'
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.pending, (state) => {
        state.status = 'authenticating'
        state.isLoginLoading = true
        state.loginError = null
      })
      .addCase(login.fulfilled, (state, action) => {
        const { token, user, organisations, isCloudAdmin } = action.payload

        state.status = 'awaitingOrganisation'
        state.isLoginLoading = false
        state.token = token
        state.user = user
        state.organisations = organisations
        state.isCloudAdmin = Boolean(isCloudAdmin)
        state.roles = []
        state.activeOrganisationId = null
        state.loginError = null

        setAuthToken(token)
        setOrganisations(organisations) // Сохраняем в localStorage
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'loggedOut'
        state.isLoginLoading = false
        state.loginError = extractError(action.payload ?? action.error.message)
        state.token = null
        state.user = null
        state.organisations = []
        state.roles = []
        state.activeOrganisationId = null
        state.isCloudAdmin = false
        clearAuthToken()
        clearOrganisationData() // Очищаем localStorage
      })
      .addCase(selectOrganisation.pending, (state) => {
        state.isOrganisationSelectionLoading = true
        state.organisationError = null
      })
      .addCase(selectOrganisation.fulfilled, (state, action) => {
        const { token } = action.payload
        const { organisationId } = action.meta.arg // Получаем organisationId из payload запроса

        // Находим организацию из уже существующего списка
        const selectedOrganisation = state.organisations.find(
          (org) => org.id === organisationId,
        )

        if (!selectedOrganisation) {
          // Если организация не найдена в списке, это ошибка
          state.organisationError = {
            message: 'Selected organisation not found',
          }
          state.isOrganisationSelectionLoading = false
          return
        }

        // Декодируем токен для извлечения роли
        const decodedToken = decodeJWT(token)
        const role = decodedToken?.role || null

        state.status = 'authenticated'
        state.isOrganisationSelectionLoading = false
        state.token = token
        state.activeOrganisationId = organisationId
        state.roles = role ? [role] : []
        state.organisationError = null

        // Обновляем токен и сохраняем выбранную организацию и роль
        setAuthToken(token)
        setActiveOrganisationId(organisationId)
        setActiveOrganisationRole(role)
        // Список организаций не меняется, не нужно обновлять
      })
      .addCase(selectOrganisation.rejected, (state, action) => {
        state.isOrganisationSelectionLoading = false
        state.organisationError = extractError(action.payload ?? action.error.message)
      })
  },
})

export const { clearAuthState: logout, initializeAuth } = authSlice.actions

export default authSlice.reducer

