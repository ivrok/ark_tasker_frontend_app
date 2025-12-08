import { Fragment, useMemo, useState } from 'react'

import { useAppSelector } from '../store/hooks'
import { useHasAnyPermission, useHasPermission, PERMISSIONS } from '../auth/hooks'
import OrganisationFormModal from '../features/organisations/components/OrganisationFormModal'
import DeleteOrganisationDialog from '../features/organisations/components/DeleteOrganisationDialog'
import AddMemberModal from '../features/organisations/components/AddMemberModal'
import {
  useCreateOrganisationMutation,
  useDeleteOrganisationMutation,
  useOrganisationsQuery,
  useUpdateOrganisationMutation,
  useAddMemberByEmailMutation,
} from '../features/organisations/hooks'
import type { Organisation } from '../features/organisations/types'

const OrganisationsPage = () => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [editingOrganisation, setEditingOrganisation] = useState<Organisation | null>(null)
  const [pendingDeletion, setPendingDeletion] = useState<Organisation | null>(null)
  const [addingMemberTo, setAddingMemberTo] = useState<Organisation | null>(null)

  const roles = useAppSelector((state) => state.auth.roles)
  const activeOrganisationId = useAppSelector((state) => state.auth.activeOrganisationId)
  const isCloudAdmin = roles.includes('cloud_admin')
  const isOrganisationAdmin = roles.includes('organisation_admin')

  const {
    data: organisations = [],
    isLoading,
    isError,
    error,
  } = useOrganisationsQuery()

  const createMutation = useCreateOrganisationMutation()
  const updateMutation = useUpdateOrganisationMutation()
  const deleteMutation = useDeleteOrganisationMutation()
  const addMemberMutation = useAddMemberByEmailMutation()

  // Check permissions (hooks must be called unconditionally)
  const hasCreatePermission = useHasPermission(PERMISSIONS.ORGANISATION_CREATE)
  const hasUpdatePermission = useHasPermission(PERMISSIONS.ORGANISATION_UPDATE)
  const hasDeletePermission = useHasPermission(PERMISSIONS.ORGANISATION_DELETE)
  const hasMemberManagePermission = useHasPermission(PERMISSIONS.ORGANISATION_MEMBER_MANAGE)
  const hasAnyManagePermission = useHasAnyPermission([
    PERMISSIONS.ORGANISATION_CREATE,
    PERMISSIONS.ORGANISATION_UPDATE,
    PERMISSIONS.ORGANISATION_DELETE,
    PERMISSIONS.ORGANISATION_MEMBER_MANAGE,
  ])

  // Cloud admin has full access, otherwise check permissions
  const canCreateOrganisations = isCloudAdmin || hasCreatePermission
  const canUpdateOrganisations = isCloudAdmin || hasUpdatePermission
  const canDeleteOrganisations = isCloudAdmin || hasDeletePermission
  const canManageMembers = isCloudAdmin || isOrganisationAdmin || hasMemberManagePermission
  const canManageOrganisations = isCloudAdmin || hasAnyManagePermission

  // For organisation_admin, filter to only show their active organisation
  const visibleOrganisations = useMemo(() => {
    if (isOrganisationAdmin && !isCloudAdmin && activeOrganisationId) {
      return organisations.filter(
        (org) => String(org.id) === activeOrganisationId,
      )
    }
    return organisations
  }, [organisations, isOrganisationAdmin, isCloudAdmin, activeOrganisationId])

  const tableRows = useMemo(() => {
    return visibleOrganisations.map((organisation) => ({
      ...organisation,
      displayName: organisation.name ?? `Organisation #${organisation.id}`,
    }))
  }, [visibleOrganisations])

  const openCreateModal = () => {
    setIsCreateModalOpen(true)
  }

  const closeCreateModal = () => {
    setIsCreateModalOpen(false)
  }

  const openEditModal = (organisation: Organisation) => {
    setEditingOrganisation(organisation)
  }

  const closeEditModal = () => {
    setEditingOrganisation(null)
  }

  const openDeleteDialog = (organisation: Organisation) => {
    setPendingDeletion(organisation)
  }

  const closeDeleteDialog = () => {
    setPendingDeletion(null)
  }

  const openAddMemberModal = (organisation: Organisation) => {
    setAddingMemberTo(organisation)
  }

  const closeAddMemberModal = () => {
    setAddingMemberTo(null)
  }

  const handleCreate = (values: { name: string }) => {
    createMutation.mutate(values, {
      onSuccess: () => {
        closeCreateModal()
      },
    })
  }

  const handleUpdate = (values: { name: string }) => {
    if (!editingOrganisation) {
      return
    }

    updateMutation.mutate(
      { id: editingOrganisation.id, values },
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

  const handleAddMember = (email: string, role: string) => {
    if (!addingMemberTo) {
      return
    }

    addMemberMutation.mutate(
      {
        organisationId: addingMemberTo.id,
        payload: { email, role },
      },
      {
        onSuccess: () => {
          closeAddMemberModal()
        },
      },
    )
  }

  const showOnboarding = !isLoading && !isError && visibleOrganisations.length === 0

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-white">Organisations</h1>
          <p className="text-sm text-slate-400">
            Manage top-level workspaces, centralise billing, and control access across your teams.
          </p>
        </div>

        {canCreateOrganisations ? (
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-slate-950"
          >
            New organisation
          </button>
        ) : null}
      </header>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(3).keys()].map((index) => (
            <div
              key={`org-skeleton-${index}`}
              className="h-16 animate-pulse rounded-xl bg-slate-900/50"
            />
          ))}
        </div>
      ) : null}

      {isError ? (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-sm text-red-200">
          {error instanceof Error ? error.message : 'Failed to load organisations.'}
        </div>
      ) : null}

      {showOnboarding ? (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/60 p-12 text-center">
          <h2 className="text-2xl font-semibold text-white">Create your first organisation</h2>
          <p className="mt-3 text-sm text-slate-400">
            Organisations keep company data, teams, and permissions scoped correctly. Create one to
            start inviting teams and managing projects.
          </p>
          {canCreateOrganisations ? (
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-6 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-slate-950"
            >
              Create organisation
            </button>
          ) : (
            <p className="mt-6 text-xs text-slate-500">
              You do not have permission to create organisations. Contact a cloud administrator for
              access.
            </p>
          )}
        </div>
      ) : null}

      {!showOnboarding && !isLoading && !isError ? (
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 shadow-lg">
          <table className="min-w-full divide-y divide-slate-800 text-left text-sm text-slate-200">
            <thead className="bg-slate-900/80 text-xs uppercase tracking-wide text-slate-400">
              <tr>
                <th scope="col" className="px-6 py-4 font-medium">
                  Name
                </th>
                <th scope="col" className="px-6 py-4 font-medium">
                  Identifier
                </th>
                <th scope="col" className="px-6 py-4 font-medium">
                  Created
                </th>
                {(canManageOrganisations || canManageMembers) ? (
                  <th scope="col" className="px-6 py-4 text-right font-medium">
                    Actions
                  </th>
                ) : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {tableRows.map((organisation) => (
                <Fragment key={organisation.id}>
                  <tr className="hover:bg-slate-900/40">
                    <td className="px-6 py-4">
                      <div className="font-medium text-white">{organisation.displayName}</div>
                      {organisation.slug ? (
                        <div className="text-xs uppercase tracking-wide text-slate-500">
                          {organisation.slug}
                        </div>
                      ) : null}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-400">#{organisation.id}</td>
                    <td className="px-6 py-4 text-sm text-slate-400">
                      {organisation.createdAt
                        ? new Date(organisation.createdAt).toLocaleDateString()
                        : '—'}
                    </td>
                    {(canManageOrganisations || canManageMembers) ? (
                      <td className="px-6 py-4 text-right">
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          {canUpdateOrganisations ? (
                            <button
                              type="button"
                              onClick={() => openEditModal(organisation)}
                              className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:text-white"
                            >
                              Edit
                            </button>
                          ) : null}

                          {canManageMembers ? (
                            <button
                              type="button"
                              onClick={() => openAddMemberModal(organisation)}
                              className="rounded-lg border border-emerald-700/60 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:border-emerald-500 hover:text-emerald-200"
                            >
                              Add member
                            </button>
                          ) : null}

                          {canDeleteOrganisations ? (
                            <button
                              type="button"
                              onClick={() => openDeleteDialog(organisation)}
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

      <OrganisationFormModal
        isOpen={isCreateModalOpen}
        title="Create organisation"
        confirmLabel="Create"
        isSubmitting={createMutation.isPending}
        errorMessage={createMutation.error instanceof Error ? createMutation.error.message : null}
        onClose={closeCreateModal}
        onSubmit={handleCreate}
      />

      <OrganisationFormModal
        isOpen={Boolean(editingOrganisation)}
        title="Edit organisation"
        confirmLabel="Save changes"
        defaultValues={
          editingOrganisation ? { name: editingOrganisation.name ?? '' } : undefined
        }
        isSubmitting={updateMutation.isPending}
        errorMessage={updateMutation.error instanceof Error ? updateMutation.error.message : null}
        onClose={closeEditModal}
        onSubmit={handleUpdate}
      />

      <DeleteOrganisationDialog
        isOpen={Boolean(pendingDeletion)}
        organisationName={pendingDeletion?.name}
        isDeleting={deleteMutation.isPending}
        errorMessage={deleteMutation.error instanceof Error ? deleteMutation.error.message : null}
        onClose={closeDeleteDialog}
        onConfirm={handleDelete}
      />

      <AddMemberModal
        isOpen={Boolean(addingMemberTo)}
        organisationName={addingMemberTo?.name}
        isSubmitting={addMemberMutation.isPending}
        errorMessage={addMemberMutation.error instanceof Error ? addMemberMutation.error.message : null}
        onClose={closeAddMemberModal}
        onSubmit={handleAddMember}
      />
    </div>
  )
}

export default OrganisationsPage

