import type { ProjectMember } from '../types'

type ProjectTeamMembersProps = {
  members: ProjectMember[]
  maxVisible?: number
}

export const ProjectTeamMembers = ({ members, maxVisible = 4 }: ProjectTeamMembersProps) => {
  const visibleMembers = members.slice(0, maxVisible)
  const remainingCount = members.length - maxVisible

  return (
    <div className="mt-4 flex items-center gap-2">
      <div className="flex -space-x-2">
        {visibleMembers.map((member) => {
          const displayName = member.userName || member.userEmail || `Member ${member.id}`
          const initials = displayName[0].toUpperCase()

          return (
            <div
              key={member.id}
              className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-slate-800 bg-slate-700 text-xs font-medium text-white"
              title={displayName}
            >
              {initials}
            </div>
          )
        })}
      </div>
      {remainingCount > 0 && (
        <span className="text-xs text-slate-400">+{remainingCount} more</span>
      )}
    </div>
  )
}
