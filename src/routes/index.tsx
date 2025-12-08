import { Suspense, lazy } from 'react'
import { Navigate, useRoutes } from 'react-router-dom'

import ProtectedRoute from './ProtectedRoute'

const ProjectsPage = lazy(() => import('../pages/ProjectsPage'))
const ProjectDetailPage = lazy(() => import('../pages/ProjectDetailPage'))
const MyTasksPage = lazy(() => import('../pages/MyTasksPage'))
const TaskDetailsPage = lazy(() => import('../pages/TaskDetailsPage'))
const OrganisationsPage = lazy(() => import('../pages/OrganisationsPage'))
const OrganisationPage = lazy(() => import('../pages/OrganisationPage'))
const UsersPage = lazy(() => import('../pages/UsersPage'))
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
        { index: true, element: <ProjectsPage /> },
        { path: 'projects', element: <ProjectsPage /> },
        { path: 'projects/:id', element: <ProjectDetailPage /> },
        { path: 'tasks', element: <MyTasksPage /> },
        { path: 'tasks/:id', element: <TaskDetailsPage /> },
        { path: 'organisation', element: <OrganisationPage /> },
        { path: 'organisations', element: <OrganisationsPage /> },
        { path: 'users', element: <UsersPage /> },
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

