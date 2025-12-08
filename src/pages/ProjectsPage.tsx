import { useState, useMemo } from 'react'

import { useAppSelector } from '../store/hooks'
import {
  useCreateProjectMutation,
  useDeleteProjectMutation,
  useProjectsQuery,
  useUpdateProjectMutation,
} from '../features/projects/hooks'
import type { ProjectStatus } from '../features/projects/types'
import {
  CreateProjectModal,
  ProjectsEmptyState,
  ProjectsErrorState,
  ProjectsFilters,
  ProjectsGrid,
  ProjectsLoadingState,
  ProjectsPageHeader,
} from '../features/projects/components'

const STATUS_ORDER: ProjectStatus[] = ['planning', 'active', 'on-hold', 'completed', 'archived']

const ProjectsPage = () => {
  const { activeOrganisationId } = useAppSelector((state) => state.auth)
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all')
  const [showArchived, setShowArchived] = useState(false)
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)

  const { data: projects = [], isLoading, error } = useProjectsQuery({
    archived: showArchived,
    search: searchQuery,
  })

  const createProjectMutation = useCreateProjectMutation()
  const updateProjectMutation = useUpdateProjectMutation()
  const deleteProjectMutation = useDeleteProjectMutation()

  const handleCreateProject = async (title: string, description?: string, managerId?: number) => {
    if (!activeOrganisationId) return

    try {
      await createProjectMutation.mutateAsync({
        organisation_id: Number(activeOrganisationId),
        title,
        description,
        manager_id: managerId,
      })
      setIsCreateModalOpen(false)
    } catch (error) {
      console.error('Failed to create project:', error)
    }
  }

  const handleUpdateProject = async (
    projectId: number,
    title: string,
    description?: string,
    status?: string,
    managerId?: number,
  ) => {
    try {
      await updateProjectMutation.mutateAsync({
        projectId,
        payload: {
          title,
          description,
          status: status as ProjectStatus | undefined,
          manager_id: managerId,
        },
      })
    } catch (error) {
      console.error('Failed to update project:', error)
    }
  }

  const handleDeleteProject = async (projectId: number) => {
    try {
      await deleteProjectMutation.mutateAsync(projectId)
    } catch (error) {
      console.error('Failed to delete project:', error)
    }
  }

  // Filter and sort projects
  const filteredAndSortedProjects = useMemo(() => {
    let filtered = projects

    // Filter by status
    if (statusFilter !== 'all') {
      filtered = filtered.filter((p) => p.status === statusFilter)
    }

    // Sort by status order
    filtered.sort((a, b) => {
      const aStatus = a.status || 'planning'
      const bStatus = b.status || 'planning'
      const aIndex = STATUS_ORDER.indexOf(aStatus)
      const bIndex = STATUS_ORDER.indexOf(bStatus)
      return aIndex - bIndex
    })

    return filtered
  }, [projects, statusFilter])

  return (
    <section className="space-y-6">
      <ProjectsPageHeader onCreateClick={() => setIsCreateModalOpen(true)} />

      <ProjectsFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
        showArchived={showArchived}
        onShowArchivedChange={setShowArchived}
      />

      {isLoading ? (
        <ProjectsLoadingState />
      ) : error ? (
        <ProjectsErrorState />
      ) : filteredAndSortedProjects.length === 0 ? (
        <ProjectsEmptyState showArchived={false} />
      ) : (
        <ProjectsGrid
          projects={filteredAndSortedProjects}
          onUpdate={handleUpdateProject}
          onDelete={handleDeleteProject}
          isDeleting={deleteProjectMutation.isPending}
        />
      )}

      {isCreateModalOpen && (
        <CreateProjectModal
          onClose={() => setIsCreateModalOpen(false)}
          onSubmit={handleCreateProject}
          isLoading={createProjectMutation.isPending}
        />
      )}
    </section>
  )
}

export default ProjectsPage

