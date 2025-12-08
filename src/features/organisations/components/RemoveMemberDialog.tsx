import type { OrganisationMember } from '../types'

type RemoveMemberDialogProps = {
  isOpen: boolean
  member: OrganisationMember | null
  isRemoving?: boolean
  errorMessage?: string | null
  onClose: () => void
  onConfirm: () => void
}

const overlayClasses =
  'fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm px-4'

const dialogClasses =
  'w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/95 p-8 shadow-2xl'

const RemoveMemberDialog = ({
  isOpen,
  member,
  isRemoving = false,
  errorMessage,
  onClose,
  onConfirm,
}: RemoveMemberDialogProps) => {
  if (!isOpen || !member) {
    return null
  }

  return (
    <div className={overlayClasses} role="dialog" aria-modal="true">
      <div className={dialogClasses}>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-xl font-semibold text-white">Remove member</h2>
            <p className="mt-1 text-sm text-slate-400">
              Are you sure you want to remove {member.name} ({member.email}) from this organisation?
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

        {errorMessage ? (
          <div className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {errorMessage}
          </div>
        ) : null}

        <div className="mt-8 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:border-slate-600 hover:text-white"
            disabled={isRemoving}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-75"
            disabled={isRemoving}
          >
            {isRemoving ? 'Removing…' : 'Remove member'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default RemoveMemberDialog



