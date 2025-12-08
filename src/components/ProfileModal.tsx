import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'
import { isAxiosError } from 'axios'

import {
  useCurrentUserQuery,
  useUpdateCurrentUserMutation,
} from '../features/users/hooks'
import type { ApiResponse } from '../types/api'

type ProfileModalProps = {
  isOpen: boolean
  onClose: () => void
}

const overlayClasses =
  'fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm px-4'

const dialogClasses =
  'w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900/95 p-8 shadow-2xl'

const inputClasses =
  'w-full rounded-lg border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white focus:border-emerald-500 focus:outline-none'

const ProfileModal = ({ isOpen, onClose }: ProfileModalProps) => {
  const { data: currentUser, isLoading: isLoadingUser } = useCurrentUserQuery({
    enabled: isOpen,
  })
  const updateMutation = useUpdateCurrentUserMutation()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || '')
      setEmail(currentUser.email || '')
    }
  }, [currentUser])

  if (!isOpen) {
    return null
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (password && password !== confirmPassword) {
      return
    }

    const payload: { name?: string; email?: string; password?: string } = {
      name: name.trim() || undefined,
      email: email.trim() || undefined,
    }

    if (password) {
      payload.password = password
    }

    updateMutation.mutate(payload, {
      onSuccess: () => {
        setPassword('')
        setConfirmPassword('')
        onClose()
      },
    })
  }

  return (
    <div className={overlayClasses} role="dialog" aria-modal="true">
      <div className={dialogClasses}>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">Profile</h2>
            <p className="mt-1 text-sm text-slate-400">
              Update your personal information.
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

        {isLoadingUser ? (
          <div className="mt-8 py-8 text-center">
            <p className="text-sm text-slate-400">Loading profile...</p>
          </div>
        ) : (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300" htmlFor="profile-name">
                Name
              </label>
              <input
                id="profile-name"
                type="text"
                maxLength={120}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={inputClasses}
                placeholder="John Doe"
                disabled={isLoadingUser}
              />
            </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300" htmlFor="profile-email">
              Email *
            </label>
              <input
                id="profile-email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className={inputClasses}
                placeholder="john@example.com"
                disabled={isLoadingUser}
              />
          </div>

          <div className="space-y-4 border-t border-slate-800 pt-6">
            <div>
              <h3 className="text-sm font-medium text-slate-300 mb-4">Change Password</h3>
              <p className="text-xs text-slate-500 mb-4">
                Leave blank to keep your current password.
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-slate-300" htmlFor="profile-password">
                New Password
              </label>
              <input
                id="profile-password"
                type="password"
                minLength={6}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={inputClasses}
                placeholder="••••••••"
                disabled={isLoadingUser}
              />
              <p className="text-xs text-slate-500">Minimum 6 characters.</p>
            </div>

            {password && (
              <div className="space-y-2">
                <label
                  className="block text-sm font-medium text-slate-300"
                  htmlFor="profile-confirm-password"
                >
                  Confirm New Password
                </label>
                <input
                  id="profile-confirm-password"
                  type="password"
                  minLength={6}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className={inputClasses}
                  placeholder="••••••••"
                  disabled={isLoadingUser}
                />
                {password && confirmPassword && password !== confirmPassword && (
                  <p className="text-xs text-red-400">Passwords do not match.</p>
                )}
              </div>
            )}
          </div>

          {updateMutation.error ? (
            <p className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
              {(() => {
                const error = updateMutation.error
                // Check if it's an axios error with API response containing errors array
                if (isAxiosError<ApiResponse<unknown>>(error)) {
                  const apiError = error.response?.data
                  if (apiError?.errors && Array.isArray(apiError.errors) && apiError.errors.length > 0) {
                    return apiError.errors[0]
                  }
                }
                // Fallback to error message
                if (error instanceof Error) {
                  return error.message
                }
                return 'Failed to update profile'
              })()}
            </p>
          ) : null}

          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:border-slate-600 hover:text-white"
              disabled={updateMutation.isPending}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-75"
              disabled={
                updateMutation.isPending ||
                isLoadingUser ||
                (password && password !== confirmPassword)
              }
            >
              {updateMutation.isPending ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
        )}
      </div>
    </div>
  )
}

export default ProfileModal

