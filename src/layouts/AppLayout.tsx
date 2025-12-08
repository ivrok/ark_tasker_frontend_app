import type { ReactNode } from 'react'
import { useMemo, useState } from 'react'
import { NavLink } from 'react-router-dom'

import { useAppSelector } from '../store/hooks'
import LogoutButton from '../components/LogoutButton'
import OrganisationSwitcher from '../components/OrganisationSwitcher'
import ProfileModal from '../components/ProfileModal'
import { NotificationsBell } from '../features/notifications/components'

type AppLayoutProps = {
  children: ReactNode
}

type NavItem = {
  to: string
  label: string
  exact?: boolean
}

const AppLayout = ({ children }: AppLayoutProps) => {
  const roles = useAppSelector((state) => state.auth.roles)
  const isCloudAdmin = roles.includes('cloud_admin')
  const isOrganisationAdmin = roles.includes('organisation_admin')
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false)

  const navItems = useMemo<NavItem[]>(() => {
    const items: NavItem[] = [
      { to: '/', label: 'Projects', exact: true },
      { to: '/tasks', label: 'My Tasks' },
    ]

    // Show "Organisation" (singular) for organisation_admin
    if (isOrganisationAdmin && !isCloudAdmin) {
      items.push({ to: '/organisation', label: 'Organisation' })
    }

    // Show "Organisations" (plural) for cloud_admin
    if (isCloudAdmin) {
      items.push({ to: '/organisations', label: 'Organisations' })
    }

    // Show Users tab only for cloud_admin
    if (isCloudAdmin) {
      items.push({ to: '/users', label: 'Users' })
    }

    return items
  }, [isCloudAdmin, isOrganisationAdmin])

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-4">
          <span className="text-lg font-semibold tracking-tight">Ark Tasker</span>
          <div className="flex flex-1 items-center justify-end gap-6">
            <nav className="flex items-center gap-4 text-sm text-slate-300">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    [
                      'rounded-md px-3 py-1.5 transition-colors',
                      isActive ? 'bg-slate-800 text-white' : 'hover:text-white',
                    ].join(' ')
                  }
                  end={item.exact ?? false}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <NotificationsBell />
            <OrganisationSwitcher />
            <button
              type="button"
              onClick={() => setIsProfileModalOpen(true)}
              className="rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-700 hover:text-white"
            >
              Profile
            </button>
            <LogoutButton variant="compact" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>

      <ProfileModal isOpen={isProfileModalOpen} onClose={() => setIsProfileModalOpen(false)} />
    </div>
  )
}

export default AppLayout
