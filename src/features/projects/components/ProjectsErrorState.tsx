type ProjectsErrorStateProps = {
  message?: string
}

export const ProjectsErrorState = ({
  message = 'Failed to load projects. Please try again.',
}: ProjectsErrorStateProps) => {
  return <div className="atfa_alert atfa_alert--error">{message}</div>
}
