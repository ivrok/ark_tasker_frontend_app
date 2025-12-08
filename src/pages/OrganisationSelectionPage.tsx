import type { FormEvent } from 'react'
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

import LogoutButton from '../components/LogoutButton'
import OrganisationSelector from '../components/OrganisationSelector'
import { useAppSelector } from '../store/hooks'

const OrganisationSelectionPage = () => {
  const navigate = useNavigate()
  const {
    status,
    organisations,
    activeOrganisationId,
    isOrganisationSelectionLoading,
    organisationError,
    isCloudAdmin,
  } = useAppSelector((state) => state.auth)

  useEffect(() => {
    if (status === 'loggedOut') {
      navigate('/login', { replace: true })
    }
  }, [status, navigate])

  useEffect(() => {
    if (status === 'authenticated') {
      navigate('/', { replace: true })
    }
  }, [status, navigate])

  useEffect(() => {
    // Автоматически выбираем организацию, если она одна
    if (
      status === 'awaitingOrganisation' &&
      organisations.length === 1 &&
      !isOrganisationSelectionLoading
    ) {
      // Это обработается через компонент
    }
  }, [status, organisations, isOrganisationSelectionLoading])

  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    // Обработка Enter уже реализована в OrganisationSelector через onKeyDown
  }

  const showEmptyState = organisations.length === 0

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-10 shadow-xl backdrop-blur">
        <div className="flex items-top justify-between mb-6">
          <header className="space-y-2 flex-1">
            <h1 className="text-3xl font-semibold text-white">Select organisation</h1>
            <p className="text-sm text-slate-400">
              Choose the organisation you want to work with. You can switch organisations later from
              the top navigation.
            </p>
          </header>
          <div className="ml-4">
            <LogoutButton variant="compact" />
          </div>
        </div>

        {showEmptyState ? (
          <div className="mt-10 rounded-xl border border-slate-800 bg-slate-900 p-10 text-center">
            <h2 className="text-xl font-semibold text-white">No organisations found</h2>
            <p className="mt-2 text-sm text-slate-400">
              You don&apos;t have access to any organisations yet.
            </p>
            {isCloudAdmin ? (
              <button
                type="button"
                className="atfa_btn atfa_btn--primary mt-6"
              >
                Create a new organisation
              </button>
            ) : null}
          </div>
        ) : (
          <form className="mt-8" onSubmit={handleFormSubmit}>
            <OrganisationSelector
              organisations={organisations}
              selectedOrganisationId={activeOrganisationId}
              isLoading={isOrganisationSelectionLoading}
              error={organisationError?.message}
              variant="full"
            />
          </form>
        )}
      </div>
    </div>
  )
}

export default OrganisationSelectionPage

