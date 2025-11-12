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
import { clearAuthToken, setAuthToken } from './tokenManager'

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

const initialState: AuthState = {
  status: 'loggedOut',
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
      return initialState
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
      })
      .addCase(selectOrganisation.pending, (state) => {
        state.isOrganisationSelectionLoading = true
        state.organisationError = null
      })
      .addCase(selectOrganisation.fulfilled, (state, action) => {
        const { token, organisation, roles } = action.payload

        state.status = 'authenticated'
        state.isOrganisationSelectionLoading = false
        state.token = token
        state.activeOrganisationId = organisation.id
        state.roles = roles
        state.organisationError = null

        state.organisations = state.organisations.map((org) =>
          org.id === organisation.id ? organisation : org,
        )

        setAuthToken(token)
      })
      .addCase(selectOrganisation.rejected, (state, action) => {
        state.isOrganisationSelectionLoading = false
        state.organisationError = extractError(action.payload ?? action.error.message)
      })
  },
})

export const { clearAuthState: logout } = authSlice.actions

export default authSlice.reducer

