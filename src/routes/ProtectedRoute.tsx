import { Navigate, Outlet, useLocation } from 'react-router-dom'

import AppLayout from '../layouts/AppLayout'
import { useAppSelector } from '../store/hooks'

const ProtectedRoute = () => {
  const location = useLocation()
  const { status } = useAppSelector((state) => state.auth)

  if (status === 'authenticated') {
    return (
      <AppLayout>
        <Outlet />
      </AppLayout>
    )
  }

  if (status === 'awaitingOrganisation') {
    return (
      <Navigate
        to="/select-organisation"
        replace
        state={{ from: location.pathname + location.search }}
      />
    )
  }

  return <Navigate to="/login" replace />
}

export default ProtectedRoute

