import { Fragment, useMemo, useState } from 'react'

import { useAppSelector } from '../store/hooks'
import { useHasAnyPermission, useHasPermission, PERMISSIONS } from '../auth/hooks'
import UserFormModal from '../features/users/components/UserFormModal'
import DeleteUserDialog from '../features/users/components/DeleteUserDialog'
import {
  useCreateUserMutation,
  useDeleteUserMutation,
  useUsersQuery,
  useUpdateUserMutation,
} from '../features/users/hooks'
import type { User } from '../features/users/types'

const UsersPage = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<User | null>(null)
  const [pendingDeletion, setPendingDeletion] = useState<User | null>(null)

  const roles = useAppSelector((state) => state.auth.roles)
  const isCloudAdmin = roles.includes('cloud_admin')

  const {
    data: users = [],
    isLoading,
    isError,
    error,
  } = useUsersQuery()

  const createMutation = useCreateUserMutation()
  const updateMutation = useUpdateUserMutation()
  const deleteMutation = useDeleteUserMutation()

  // Check permissions (hooks must be called unconditionally)
  const hasCreatePermission = useHasPermission(PERMISSIONS.USER_CREATE)
  const hasUpdatePermission = useHasPermission(PERMISSIONS.USER_UPDATE)
  const hasDeletePermission = useHasPermission(PERMISSIONS.USER_DELETE)
  const hasAnyManagePermission = useHasAnyPermission([
    PERMISSIONS.USER_CREATE,
    PERMISSIONS.USER_UPDATE,
    PERMISSIONS.USER_DELETE,
  ])

  // Cloud admin has full access, otherwise check permissions
  const canCreateUsers = isCloudAdmin || hasCreatePermission
  const canUpdateUsers = isCloudAdmin || hasUpdatePermission
  // Only cloud_admin can delete users
  const canDeleteUsers = isCloudAdmin
  const canManageUsers = isCloudAdmin || hasAnyManagePermission

  const tableRows = useMemo(() => {
    return users.map((user) => ({
      ...user,
      displayName: user.name || user.email || `User #${user.id}`,
    }))
  }, [users])

  const openCreateModal = () => {
    setIsCreateModalOpen(true)
  }

  const closeCreateModal = () => {
    setIsCreateModalOpen(false)
  }

  const openEditModal = (user: User) => {
    setEditingUser(user)
  }

  const closeEditModal = () => {
    setEditingUser(null)
  }

  const openDeleteDialog = (user: User) => {
    setPendingDeletion(user)
  }

  const closeDeleteDialog = () => {
    setPendingDeletion(null)
  }

  const handleCreate = (values: { name: string; email: string; password: string; role: string; organisation_id?: number }) => {
    createMutation.mutate(values, {
      onSuccess: () => {
        closeCreateModal()
      },
    })
  }

  const handleUpdate = (values: { name?: string; email?: string; password?: string }) => {
    if (!editingUser) {
      return
    }

    updateMutation.mutate(
      { userId: editingUser.id, payload: values },
      {
        onSuccess: () => {
          closeEditModal()
        },
      },
    )
  }

  const handleDelete = () => {
    if (!pendingDeletion) {
      return
    }

    deleteMutation.mutate(pendingDeletion.id, {
      onSuccess: () => {
        closeDeleteDialog()
      },
    })
  }

  const showOnboarding = !isLoading && !isError && users.length === 0

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-white">Users</h1>
          <p className="text-sm text-slate-400">
            Manage user accounts, permissions, and access across your organisation.
          </p>
        </div>

        {canCreateUsers ? (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-slate-950"
          >
            New user
          </button>
        ) : null}
      </header>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3).keys()].map((index) => (
            <div
              key={`user-skeleton-${index}`}
              className="h-16 animate-pulse rounded-xl bg-slate-900/50"
            />
          ))}
        </div>
      ) : null}

      {isError ? (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-sm text-red-200">
          {error instanceof Error ? error.message : 'Failed to load users.'}
        </div>
      ) : null}

       
      {!canCreateUsers && ( 
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/60 p-12 text-center">
            <p className="mt-6 text-xs text-slate-500">
              You do not have permission to create users. Contact a cloud administrator for access.
            </p>
        </div>
      )}

      {!showOnboarding && !isLoading && !isError ? (
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 shadow-lg">
          <table className="min-w-full divide-y divide-slate-800 text-left text-sm text-slate-200">
            <thead className="bg-slate-900/80 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th scope="col" className="px-6 py-4 font-medium">
                  Name
                </th>
                <th scope="col" className="px-6 py-4 font-medium">
                  Email
                </th>
                <th scope="col" className="px-6 py-4 font-medium">
                  ID
                </th>
                {canManageUsers ? (
                  <th scope="col" className="px-6 py-4 text-right font-medium">
                    Actions
                  </th>
                ) : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {tableRows.map((user) => (
                <Fragment key={user.id}>
                  <tr className="hover:bg-slate-900/40">
                    <td className="px-6 py-4">
                      <div className="font-medium text-white">{user.displayName}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400">{user.email}</td>
                    <td className="px-6 py-4 text-sm text-slate-400">#{user.id}</td>
                    {canManageUsers ? (
                      <td className="px-6 py-4 text-right">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          {canUpdateUsers ? (
                            <button
                              type="button"
                              onClick={() => openEditModal(user)}
                              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:text-white"
                            >
                              Edit
                            </button>
                          ) : null}

                          {canDeleteUsers ? (
                            <button
                              type="button"
                              onClick={() => openDeleteDialog(user)}
                              className="rounded-lg border border-red-700/60 px-3 py-1.5 text-xs font-medium text-red-300 transition hover:border-red-500 hover:text-red-200"
                            >
                              Delete
                            </button>
                          ) : null}
                        </div>
                      </td>
                    ) : null}
                  </tr>
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <UserFormModal
        isOpen={isCreateModalOpen}
        title="Create user"
        confirmLabel="Create"
        isSubmitting={createMutation.isPending}
        errorMessage={createMutation.error instanceof Error ? createMutation.error.message : null}
        onClose={closeCreateModal}
        onSubmit={handleCreate}
      />

      <UserFormModal
        isOpen={Boolean(editingUser)}
        title="Edit user"
        confirmLabel="Save changes"
        defaultValues={
          editingUser ? { name: editingUser.name, email: editingUser.email } : undefined
        }
        isSubmitting={updateMutation.isPending}
        errorMessage={updateMutation.error instanceof Error ? updateMutation.error.message : null}
        onClose={closeEditModal}
        onSubmit={handleUpdate}
      />

      <DeleteUserDialog
        isOpen={Boolean(pendingDeletion)}
        userName={pendingDeletion?.name}
        userEmail={pendingDeletion?.email}
        isDeleting={deleteMutation.isPending}
        errorMessage={deleteMutation.error instanceof Error ? deleteMutation.error.message : null}
        onClose={closeDeleteDialog}
        onConfirm={handleDelete}
      />
    </div>
  )
}

export default UsersPage

