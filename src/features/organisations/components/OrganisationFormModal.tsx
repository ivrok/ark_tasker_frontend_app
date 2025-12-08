import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'

import type { Organisation, OrganisationDraft } from '../types'

type OrganisationFormModalProps = {
  isOpen: boolean
  title: string
  confirmLabel: string
  defaultValues?: Pick<Organisation, 'name'>
  isSubmitting?: boolean
  errorMessage?: string | null
  onClose: () => void
  onSubmit: (values: OrganisationDraft) => void
}

const overlayClasses =
  'fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm px-4'

const dialogClasses =
  'w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900/95 p-8 shadow-2xl'

const inputClasses =
  'w-full rounded-lg border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white focus:border-emerald-500 focus:outline-none'

const OrganisationFormModal = ({
  isOpen,
  title,
  confirmLabel,
  defaultValues,
  isSubmitting = false,
  errorMessage,
  onClose,
  onSubmit,
}: OrganisationFormModalProps) => {
  const [name, setName] = useState(defaultValues?.name ?? '')

  useEffect(() => {
    setName(defaultValues?.name ?? '')
  }, [defaultValues])

  if (!isOpen) {
    return null
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    onSubmit({ name })
  }

  return (
    <div className={overlayClasses} role="dialog" aria-modal="true">
      <div className={dialogClasses}>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">{title}</h2>
            <p className="mt-1 text-sm text-slate-400">
              Organisations keep teams, projects, and data securely organised.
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
            <label className="block text-sm font-medium text-slate-300" htmlFor="organisation-name">
              Organisation name
            </label>
            <input
              id="organisation-name"
              type="text"
              required
              maxLength={120}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClasses}
              placeholder="Acme Incorporated"
            />
            <p className="text-xs text-slate-500">
              Use the legal or customer-facing name for clarity across the platform.
            </p>
          </div>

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

export default OrganisationFormModal

