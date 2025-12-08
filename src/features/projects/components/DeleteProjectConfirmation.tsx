type DeleteProjectConfirmationProps = {
  projectTitle: string
  onConfirm: () => void
  onCancel: () => void
  isLoading: boolean
}

export const DeleteProjectConfirmation = ({
  projectTitle,
  onConfirm,
  onCancel,
  isLoading,
}: DeleteProjectConfirmationProps) => {
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-xl">
        <div className="mb-4">
          <h2 className="text-xl font-semibold text-white">Delete project</h2>
          <p className="mt-2 text-sm text-slate-400">
            Are you sure you want to delete <span className="font-medium text-white">"{projectTitle}"</span>? This action cannot be undone.
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            className="rounded-md px-4 py-2 text-sm font-medium text-slate-400 hover:text-white disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          >
            {isLoading ? 'Deleting...' : 'Delete project'}
          </button>
        </div>
      </div>
    </div>
  )
}

