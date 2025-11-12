import type { ReactNode } from 'react'
import { NavLink } from 'react-router-dom'

import OrganisationSwitcher from '@/components/OrganisationSwitcher'

type AppLayoutProps = {
  children: ReactNode
}

const AppLayout = ({ children }: AppLayoutProps) => {
  const navItems = [
    { to: '/', label: 'Dashboard' },
    { to: '/projects', label: 'Projects' },
    { to: '/tasks', label: 'Tasks' },
  ]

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
                  end={item.to === '/'}
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <OrganisationSwitcher />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
    </div>
  )
}

export default AppLayout

