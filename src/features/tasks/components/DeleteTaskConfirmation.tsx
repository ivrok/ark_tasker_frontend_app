type DeleteTaskConfirmationProps = {
  taskTitle: string
  onClose: () => void
  onConfirm: () => void
  isLoading: boolean
  errorMessage?: string | null
}

export const DeleteTaskConfirmation = ({
  taskTitle,
  onClose,
  onConfirm,
  isLoading,
  errorMessage,
}: DeleteTaskConfirmationProps) => {
  const handleConfirm = () => {
    onConfirm()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-white">Delete task</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white"
            disabled={isLoading}
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="mb-6">
          <p className="text-slate-300">
            Are you sure you want to delete the task <strong className="text-white">{taskTitle}</strong>? This action
            cannot be undone.
          </p>
        </div>

        {errorMessage && (
          <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {errorMessage}
          </div>
        )}

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-md px-4 py-2 text-sm font-medium text-slate-400 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={isLoading}
            className="atfa_btn bg-red-600 hover:bg-red-700 text-white"
          >
            {isLoading ? 'Deleting...' : 'Delete task'}
          </button>
        </div>
      </div>
    </div>
  )
}

