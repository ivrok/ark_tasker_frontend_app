import type { KeyboardEvent } from 'react'
import { useEffect, useState } from 'react'

import type { OrganisationSummary } from '../auth/types'
import { selectOrganisation } from '../auth/slice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

type OrganisationSelectorProps = {
  organisations: OrganisationSummary[]
  selectedOrganisationId: string | null
  isLoading?: boolean
  error?: string | null
  onSelect?: (organisationId: string) => void
  showLabel?: boolean
  variant?: 'full' | 'compact'
  onKeyDown?: (event: KeyboardEvent<HTMLSelectElement>) => void
}

const OrganisationSelector = ({
  organisations,
  selectedOrganisationId,
  isLoading = false,
  error = null,
  onSelect,
  showLabel = true,
  variant = 'full',
  onKeyDown,
}: OrganisationSelectorProps) => {
  const dispatch = useAppDispatch()
  const [localSelectedId, setLocalSelectedId] = useState<string>(
    selectedOrganisationId || '',
  )

  useEffect(() => {
    if (selectedOrganisationId) {
      setLocalSelectedId(selectedOrganisationId)
    } else if (organisations.length > 0) {
      // Устанавливаем первую организацию или с isDefault
      const defaultOrg = organisations.find((org) => org.isDefault) || organisations[0]
      setLocalSelectedId(defaultOrg.id)
    }
  }, [selectedOrganisationId, organisations])

  const handleSelect = () => {
    if (localSelectedId && localSelectedId !== selectedOrganisationId) {
      if (onSelect) {
        onSelect(localSelectedId)
      } else {
        dispatch(selectOrganisation({ organisationId: localSelectedId }))
      }
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLSelectElement>) => {
    if (event.key === 'Enter' && localSelectedId) {
      event.preventDefault()
      handleSelect()
    }
    onKeyDown?.(event)
  }

  const isCompact = variant === 'compact'

  return (
    <div className={isCompact ? 'flex items-center gap-2' : 'atfa_form'}>
      <div className={isCompact ? 'flex items-center gap-2' : 'atfa_form-group'}>
        {showLabel && (
          <label className={isCompact ? 'text-xs font-medium text-slate-400' : 'atfa_label'} htmlFor="organisation-select">
            {isCompact ? 'Organisation' : 'Select organisation'}
          </label>
        )}
        <select
          id="organisation-select"
          value={localSelectedId}
          onChange={(e) => setLocalSelectedId(e.target.value)}
          onKeyDown={handleKeyDown}
          className={isCompact ? 'rounded-md border border-slate-700 bg-slate-900 px-2 py-1 text-sm text-white focus:border-emerald-500 focus:outline-none' : 'atfa_input'}
          disabled={isLoading || organisations.length === 0}
        >
          <option value="">Select an organisation</option>
          {organisations.map((organisation) => (
            <option key={organisation.id} value={organisation.id}>
              {organisation.name}
            </option>
          ))}
        </select>
      </div>

      {!isCompact && (
        <>
          {error && (
            <div className="atfa_alert atfa_alert--error">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleSelect}
            className="atfa_btn atfa_btn--primary atfa_btn--full"
            disabled={!localSelectedId || isLoading || localSelectedId === selectedOrganisationId}
          >
            {isLoading ? 'Selecting…' : 'Select'}
          </button>
        </>
      )}
    </div>
  )
}

export default OrganisationSelector
