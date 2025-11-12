import { Suspense, lazy } from 'react'
import { Navigate, useRoutes } from 'react-router-dom'

import ProtectedRoute from './ProtectedRoute'

const DashboardPage = lazy(() => import('../pages/DashboardPage'))
const ProjectsPage = lazy(() => import('../pages/ProjectsPage'))
const TasksPage = lazy(() => import('../pages/TasksPage'))
const LoginPage = lazy(() => import('../pages/LoginPage'))
const OrganisationSelectionPage = lazy(() => import('../pages/OrganisationSelectionPage'))

const AppRoutes = () => {
  const element = useRoutes([
    { path: '/login', element: <LoginPage /> },
    { path: '/select-organisation', element: <OrganisationSelectionPage /> },
    {
      path: '/',
      element: <ProtectedRoute />,
      children: [
        { index: true, element: <DashboardPage /> },
        { path: 'projects', element: <ProjectsPage /> },
        { path: 'tasks', element: <TasksPage /> },
      ],
    },
    { path: '*', element: <Navigate to="/" replace /> },
  ])

  return (
    <Suspense fallback={<div className="py-10 text-center text-sm text-slate-400">Loading...</div>}>
      {element}
    </Suspense>
  )
}

export default AppRoutes

