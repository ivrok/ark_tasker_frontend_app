import type { ChangeEvent } from 'react'
import { useMemo } from 'react'

import { selectOrganisation } from '@/auth/slice'
import { useAppDispatch, useAppSelector } from '@/store/hooks'

const OrganisationSwitcher = () => {
  const dispatch = useAppDispatch()
  const { organisations, activeOrganisationId, isOrganisationSelectionLoading, status } =
    useAppSelector((state) => state.auth)

  const options = useMemo(
    () => organisations.map((organisation) => ({ label: organisation.name, value: organisation.id })),
    [organisations],
  )

  if (status !== 'authenticated' || options.length <= 1) {
    return null
  }

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const organisationId = event.target.value

    if (!organisationId || organisationId === activeOrganisationId) {
      return
    }

    dispatch(selectOrganisation({ organisationId }))
  }

  return (
    <label className="flex items-center gap-2 text-xs font-medium text-slate-400">
      Organisation
      <select
        value={activeOrganisationId ?? ''}
        onChange={handleChange}
        disabled={isOrganisationSelectionLoading}
        className="rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-sm text-white focus:border-emerald-500 focus:outline-none"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}

export default OrganisationSwitcher

