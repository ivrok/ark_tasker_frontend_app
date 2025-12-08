import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'

import { useAppSelector } from '../../../store/hooks'
import { useOrganisationsQuery } from '../../organisations/hooks'
import type { User, UserDraft, UserRole, UserUpdate } from '../types'

type UserFormModalProps = {
  isOpen: boolean
  title: string
  confirmLabel: string
  defaultValues?: Pick<User, 'name' | 'email'>
  isSubmitting?: boolean
  errorMessage?: string | null
  onClose: () => void
  onSubmit: (values: UserDraft | UserUpdate) => void
}

const overlayClasses =
  'fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm px-4'

const dialogClasses =
  'w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900/95 p-8 shadow-2xl'

const inputClasses =
  'w-full rounded-lg border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white focus:border-emerald-500 focus:outline-none'

const UserFormModal = ({
  isOpen,
  title,
  confirmLabel,
  defaultValues,
  isSubmitting = false,
  errorMessage,
  onClose,
  onSubmit,
}: UserFormModalProps) => {
  const roles = useAppSelector((state) => state.auth.roles)
  const activeOrganisationId = useAppSelector((state) => state.auth.activeOrganisationId)
  const isCloudAdmin = roles.includes('cloud_admin')
  const isOrganisationAdmin = roles.includes('organisation_admin')
  
  const { data: organisations = [] } = useOrganisationsQuery()

  const [name, setName] = useState(defaultValues?.name ?? '')
  const [email, setEmail] = useState(defaultValues?.email ?? '')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<UserRole>('member')
  const [organisationId, setOrganisationId] = useState<number | undefined>(undefined)
  const isEditMode = Boolean(defaultValues)

  // Available roles based on current user's role
  const availableRoles: UserRole[] = isCloudAdmin
    ? ['member', 'project_manager', 'organisation_admin', 'cloud_admin']
    : isOrganisationAdmin
    ? ['member', 'project_manager', 'organisation_admin']
    : []

  const roleLabels: Record<UserRole, string> = {
    member: 'Member',
    project_manager: 'Project Manager',
    organisation_admin: 'Organisation Admin',
    cloud_admin: 'Cloud Admin',
  }

  useEffect(() => {
    setName(defaultValues?.name ?? '')
    setEmail(defaultValues?.email ?? '')
    setPassword('')
    setRole('member')
    setOrganisationId(undefined)
  }, [defaultValues])

  if (!isOpen) {
    return null
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (isEditMode) {
      const payload: UserUpdate = { name, email }
      // Only include password if it's been entered
      if (password.trim()) {
        payload.password = password
      }
      onSubmit(payload)
    } else {
      const payload: UserDraft = {
        name,
        email,
        password,
        role,
      }
      
      // For cloud_admin: include organisation_id if selected
      if (isCloudAdmin && organisationId) {
        payload.organisation_id = organisationId
      }
      
      // For organisation_admin: automatically use active organisation
      if (isOrganisationAdmin && activeOrganisationId) {
        payload.organisation_id = Number(activeOrganisationId)
      }
      
      onSubmit(payload)
    }
  }

  return (
    <div className={overlayClasses} role="dialog" aria-modal="true">
      <div className={dialogClasses}>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">{title}</h2>
            <p className="mt-1 text-sm text-slate-400">
              {isEditMode
                ? 'Update user information.'
                : 'Create a new user account with email and password.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-transparent p-2 text-slate-400 hover:border-slate-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
          >
            <span className="sr-only">Close</span>
            ×
          </button>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300" htmlFor="user-name">
              Name *
            </label>
            <input
              id="user-name"
              type="text"
              required
              maxLength={120}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClasses}
              placeholder="John Doe"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300" htmlFor="user-email">
              Email *
            </label>
            <input
              id="user-email"
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClasses}
              placeholder="john@example.com"
            />
          </div>

          {/* Password field for edit mode */}
          {isEditMode && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300" htmlFor="user-password">
                New Password
              </label>
              <input
                id="user-password"
                type="password"
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={inputClasses}
                placeholder="Leave blank to keep current password"
              />
              <p className="text-xs text-slate-500">
                Leave blank to keep current password. Minimum 6 characters if changing.
              </p>
            </div>
          )}

          {!isEditMode && (
            <>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300" htmlFor="user-role">
                  Role *
                </label>
                <select
                  id="user-role"
                  required
                  value={role}
                  onChange={(event) => setRole(event.target.value as UserRole)}
                  className={inputClasses}
                >
                  {availableRoles.map((r) => (
                    <option key={r} value={r}>
                      {roleLabels[r]}
                    </option>
                  ))}
                </select>
              </div>

              {/* Only show organisation dropdown for cloud_admin */}
              {isCloudAdmin && (
                <div className="space-y-2">
                  <label
                    className="block text-sm font-medium text-slate-300"
                    htmlFor="user-organisation"
                  >
                    Organisation
                  </label>
                  <select
                    id="user-organisation"
                    value={organisationId || ''}
                    onChange={(event) =>
                      setOrganisationId(event.target.value ? Number(event.target.value) : undefined)
                    }
                    className={inputClasses}
                  >
                    <option value="">Select an organisation (optional)</option>
                    {organisations.map((org) => (
                      <option key={org.id} value={org.id}>
                        {org.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* For organisation_admin, organisation_id is automatically set but not shown */}
              
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300" htmlFor="user-password">
                  Password *
                </label>
                <input
                  id="user-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className={inputClasses}
                  placeholder="••••••••"
                />
                <p className="text-xs text-slate-500">Minimum 6 characters.</p>
              </div>
            </>
          )}

          {errorMessage ? (
            <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {errorMessage}
            </p>
          ) : null}

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:border-slate-600 hover:text-white"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-75"
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Saving…' : confirmLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default UserFormModal

