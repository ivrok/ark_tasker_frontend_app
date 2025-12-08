import { useState } from 'react'

import { useAppSelector } from '../store/hooks'
import OrganisationFormModal from '../features/organisations/components/OrganisationFormModal'
import AddMemberModal from '../features/organisations/components/AddMemberModal'
import EditMemberRoleModal from '../features/organisations/components/EditMemberRoleModal'
import RemoveMemberDialog from '../features/organisations/components/RemoveMemberDialog'
import {
  useCurrentOrganisationQuery,
  useOrganisationMembersQuery,
  useUpdateOrganisationMutation,
  useAddMemberByEmailMutation,
  useUpdateMemberRoleMutation,
  useRemoveMemberMutation,
} from '../features/organisations/hooks'
import type { OrganisationMember } from '../features/organisations/types'

const ROLE_LABELS: Record<string, string> = {
  cloud_admin: 'Cloud Admin',
  admin: 'Admin',
  manager: 'Manager',
  member: 'Member',
}

const OrganisationPage = () => {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false)
  const [editingMember, setEditingMember] = useState<OrganisationMember | null>(null)
  const [removingMember, setRemovingMember] = useState<OrganisationMember | null>(null)

  const {
    data: organisation,
    isLoading: isLoadingOrganisation,
    isError: isOrganisationError,
    error: organisationError,
  } = useCurrentOrganisationQuery()

  const {
    data: members = [],
    isLoading: isLoadingMembers,
    isError: isMembersError,
    error: membersError,
  } = useOrganisationMembersQuery(organisation?.id ?? 0)

  const updateMutation = useUpdateOrganisationMutation()
  const addMemberMutation = useAddMemberByEmailMutation()
  const updateMemberRoleMutation = useUpdateMemberRoleMutation()
  const removeMemberMutation = useRemoveMemberMutation()

  const handleUpdate = (values: { name: string }) => {
    if (!organisation) {
      return
    }

    updateMutation.mutate(
      { id: organisation.id, values },
      {
        onSuccess: () => {
          setIsEditModalOpen(false)
        },
      },
    )
  }

  const handleAddMember = (email: string, role: string) => {
    if (!organisation) {
      return
    }

    addMemberMutation.mutate(
      {
        organisationId: organisation.id,
        payload: { email, role },
      },
      {
        onSuccess: () => {
          setIsAddMemberModalOpen(false)
        },
      },
    )
  }

  const handleUpdateMemberRole = (role: string) => {
    if (!organisation || !editingMember) {
      return
    }

    updateMemberRoleMutation.mutate(
      {
        organisationId: organisation.id,
        userId: editingMember.user_id,
        role,
      },
      {
        onSuccess: () => {
          setEditingMember(null)
        },
      },
    )
  }

  const handleRemoveMember = () => {
    if (!organisation || !removingMember) {
      return
    }

    removeMemberMutation.mutate(
      {
        organisationId: organisation.id,
        userId: removingMember.user_id,
      },
      {
        onSuccess: () => {
          setRemovingMember(null)
        },
      },
    )
  }

  if (isLoadingOrganisation) {
    return (
      <div className="space-y-3">
        {[...Array(3).keys()].map((index) => (
          <div
            key={`org-skeleton-${index}`}
            className="h-16 animate-pulse rounded-xl bg-slate-900/50"
          />
        ))}
      </div>
    )
  }

  if (isOrganisationError) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-6 text-sm text-red-200">
        {organisationError instanceof Error ? organisationError.message : 'Failed to load organisation.'}
      </div>
    )
  }

  if (!organisation) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/60 p-12 text-center">
        <h2 className="text-2xl font-semibold text-white">Organisation not found</h2>
        <p className="mt-3 text-sm text-slate-400">
          Unable to load your organisation. Please try refreshing the page.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-white">Organisation</h1>
          <p className="text-sm text-slate-400">
            Manage your organisation details and members.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setIsAddMemberModalOpen(true)}
            className="inline-flex items-center justify-center rounded-lg border border-emerald-700/60 bg-emerald-500/10 px-4 py-2 text-sm font-semibold text-emerald-300 shadow-lg transition hover:border-emerald-500 hover:bg-emerald-500/20 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-slate-950"
          >
            Add member
          </button>
          <button
            type="button"
            onClick={() => setIsEditModalOpen(true)}
            className="inline-flex items-center justify-center rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 shadow-lg transition hover:bg-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 focus:ring-offset-slate-950"
          >
            Edit organisation
          </button>
        </div>
      </header>

      <div className="space-y-6">
        {/* Organisation Details Card */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg">
          <h2 className="mb-4 text-xl font-semibold text-white">Organisation Details</h2>
          <dl className="space-y-3">
            <div>
              <dt className="text-sm font-medium text-slate-400">Name</dt>
              <dd className="mt-1 text-lg text-white">{organisation.name}</dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-slate-400">ID</dt>
              <dd className="mt-1 text-sm text-slate-300">#{organisation.id}</dd>
            </div>
            {organisation.slug && (
              <div>
                <dt className="text-sm font-medium text-slate-400">Slug</dt>
                <dd className="mt-1 text-sm text-slate-300">{organisation.slug}</dd>
              </div>
            )}
            {organisation.createdAt && (
              <div>
                <dt className="text-sm font-medium text-slate-400">Created</dt>
                <dd className="mt-1 text-sm text-slate-300">
                  {new Date(organisation.createdAt).toLocaleDateString()}
                </dd>
              </div>
            )}
          </dl>
        </div>

        {/* Members Section */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 shadow-lg">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">Members</h2>
            <button
              type="button"
              onClick={() => setIsAddMemberModalOpen(true)}
              className="rounded-lg border border-emerald-700/60 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:border-emerald-500 hover:text-emerald-200"
            >
              Add member
            </button>
          </div>

          {isLoadingMembers ? (
            <div className="space-y-2">
              {[...Array(3).keys()].map((index) => (
                <div
                  key={`member-skeleton-${index}`}
                  className="h-12 animate-pulse rounded-lg bg-slate-800/50"
                />
              ))}
            </div>
          ) : isMembersError ? (
            <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
              {membersError instanceof Error ? membersError.message : 'Failed to load members.'}
            </div>
          ) : members.length === 0 ? (
            <p className="text-sm text-slate-400">No members found.</p>
          ) : (
            <div className="overflow-hidden rounded-lg border border-slate-800">
              <table className="min-w-full divide-y divide-slate-800">
                <thead className="bg-slate-900/80">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                      Name
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                      Email
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wide text-slate-400">
                      Role
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wide text-slate-400">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 bg-slate-900/40">
                  {members.map((member) => (
                    <tr key={member.id} className="hover:bg-slate-900/60">
                      <td className="px-4 py-3 text-sm text-white">{member.name}</td>
                      <td className="px-4 py-3 text-sm text-slate-300">{member.email}</td>
                      <td className="px-4 py-3 text-sm">
                        <span className="inline-flex rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-xs font-medium text-emerald-300">
                          {ROLE_LABELS[member.role] || member.role}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right text-sm">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingMember(member)}
                            className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-600 hover:text-white"
                          >
                            Change role
                          </button>
                          <button
                            type="button"
                            onClick={() => setRemovingMember(member)}
                            className="rounded-lg border border-red-700/60 px-3 py-1.5 text-xs font-medium text-red-300 transition hover:border-red-500 hover:text-red-200"
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <OrganisationFormModal
        isOpen={isEditModalOpen}
        title="Edit organisation"
        confirmLabel="Save changes"
        defaultValues={{ name: organisation.name ?? '' }}
        isSubmitting={updateMutation.isPending}
        errorMessage={updateMutation.error instanceof Error ? updateMutation.error.message : null}
        onClose={() => setIsEditModalOpen(false)}
        onSubmit={handleUpdate}
      />

      <AddMemberModal
        isOpen={isAddMemberModalOpen}
        organisationName={organisation.name}
        isSubmitting={addMemberMutation.isPending}
        errorMessage={addMemberMutation.error instanceof Error ? addMemberMutation.error.message : null}
        onClose={() => setIsAddMemberModalOpen(false)}
        onSubmit={handleAddMember}
      />

      <EditMemberRoleModal
        isOpen={Boolean(editingMember)}
        member={editingMember}
        isSubmitting={updateMemberRoleMutation.isPending}
        errorMessage={updateMemberRoleMutation.error instanceof Error ? updateMemberRoleMutation.error.message : null}
        onClose={() => setEditingMember(null)}
        onSubmit={handleUpdateMemberRole}
      />

      <RemoveMemberDialog
        isOpen={Boolean(removingMember)}
        member={removingMember}
        isRemoving={removeMemberMutation.isPending}
        errorMessage={removeMemberMutation.error instanceof Error ? removeMemberMutation.error.message : null}
        onClose={() => setRemovingMember(null)}
        onConfirm={handleRemoveMember}
      />
    </div>
  )
}

export default OrganisationPage
