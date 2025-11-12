import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

import { selectOrganisation } from '@/auth/slice'
import { useAppDispatch, useAppSelector } from '@/store/hooks'

const OrganisationSelectionPage = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const {
    status,
    organisations,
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
    if (
      status === 'awaitingOrganisation' &&
      organisations.length === 1 &&
      !isOrganisationSelectionLoading
    ) {
      dispatch(selectOrganisation({ organisationId: organisations[0].id }))
    }
  }, [status, organisations, dispatch, isOrganisationSelectionLoading])

  const handleSelect = (organisationId: string) => {
    dispatch(selectOrganisation({ organisationId }))
  }

  const showEmptyState = organisations.length === 0

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-16">
      <div className="w-full max-w-3xl rounded-2xl border border-slate-800 bg-slate-900/80 p-10 shadow-xl backdrop-blur">
        <header className="space-y-2">
          <h1 className="text-3xl font-semibold text-white">Select an organisation</h1>
          <p className="text-sm text-slate-400">
            Choose the organisation you want to work with. You can switch organisations later from
            the top navigation.
          </p>
        </header>

        {organisationError ? (
          <p className="mt-6 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {organisationError.message}
          </p>
        ) : null}

        {showEmptyState ? (
          <div className="mt-10 rounded-xl border border-slate-800 bg-slate-900 p-10 text-center">
            <h2 className="text-xl font-semibold text-white">No organisations found</h2>
            <p className="mt-2 text-sm text-slate-400">
              You don&apos;t have access to any organisations yet.
            </p>
            {isCloudAdmin ? (
              <button
                type="button"
                className="mt-6 rounded-lg bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 shadow-lg transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-slate-950"
              >
                Create a new organisation
              </button>
            ) : null}
          </div>
        ) : (
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {organisations.map((organisation) => (
              <button
                key={organisation.id}
                type="button"
                className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-left transition hover:border-emerald-500 hover:bg-slate-900/80 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-slate-900 disabled:cursor-not-allowed disabled:opacity-75"
                onClick={() => handleSelect(organisation.id)}
                disabled={isOrganisationSelectionLoading}
              >
                <span className="text-lg font-semibold text-white">{organisation.name}</span>
                {organisation.slug ? (
                  <span className="mt-1 block text-xs uppercase tracking-wide text-slate-500">
                    {organisation.slug}
                  </span>
                ) : null}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default OrganisationSelectionPage

