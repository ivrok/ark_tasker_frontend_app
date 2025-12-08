import type { Project } from '../types'
import { ProjectCard } from './ProjectCard'

type ProjectsGridProps = {
  projects: Project[]
  onUpdate?: (projectId: number, title: string, description?: string, status?: string) => void
  onDelete?: (projectId: number) => void
  isDeleting?: boolean
}

export const ProjectsGrid = ({ projects, onUpdate, onDelete, isDeleting }: ProjectsGridProps) => {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((project) => (
        <ProjectCard
          key={project.id}
          project={project}
          onUpdate={onUpdate}
          onDelete={onDelete}
          isDeleting={isDeleting}
        />
      ))}
    </div>
  )
}
