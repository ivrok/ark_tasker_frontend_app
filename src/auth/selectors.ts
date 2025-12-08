import type { RootState } from '../store'

export const selectAuthState = (state: RootState) => state.auth
export const selectIsAuthenticated = (state: RootState) => state.auth.status === 'authenticated'
export const selectActiveOrganisation = (state: RootState) =>
  state.auth.organisations.find((organisation) => organisation.id === state.auth.activeOrganisationId) ??
  null

