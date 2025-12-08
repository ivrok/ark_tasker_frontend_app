type DeleteOrganisationDialogProps = {
  isOpen: boolean
  organisationName?: string
  isDeleting?: boolean
  errorMessage?: string | null
  onClose: () => void
  onConfirm: () => void
}

const overlayClasses =
  'fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm px-4'

const dialogClasses =
  'w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/95 p-8 shadow-2xl'

const DeleteOrganisationDialog = ({
  isOpen,
  organisationName,
  isDeleting = false,
  errorMessage,
  onClose,
  onConfirm,
}: DeleteOrganisationDialogProps) => {
  if (!isOpen) {
    return null
  }

  return (
    <div className={overlayClasses} role="dialog" aria-modal="true">
      <div className={dialogClasses}>
        <h2 className="text-xl font-semibold text-white">Delete organisation</h2>
        <p className="mt-2 text-sm text-slate-400">
          This will remove <span className="font-medium text-white">{organisationName}</span> from
          Ark Tasker. Projects, tasks, and related resources will no longer be accessible. This
          action cannot be undone.
        </p>

        {errorMessage ? (
          <p className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {errorMessage}
          </p>
        ) : null}

        <div className="mt-8 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:border-slate-600 hover:text-white"
            disabled={isDeleting}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:bg-red-500 focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-75"
            disabled={isDeleting}
          >
            {isDeleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default DeleteOrganisationDialog

