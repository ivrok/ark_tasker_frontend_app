import type { ChangeEvent } from 'react'
import { useMemo } from 'react'

import { selectOrganisation } from '../auth/slice'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import OrganisationSelector from './OrganisationSelector'

const OrganisationSwitcher = () => {
  const { organisations, activeOrganisationId, isOrganisationSelectionLoading, status } =
    useAppSelector((state) => state.auth)

  if (status !== 'authenticated' || organisations.length <= 1) {
    return null
  }

  return (
    <OrganisationSelector
      organisations={organisations}
      selectedOrganisationId={activeOrganisationId}
      isLoading={isOrganisationSelectionLoading}
      variant="compact"
      showLabel={true}
    />
  )
}

export default OrganisationSwitcher

