type ProjectProgressBarProps = {
  progress: number
  showLabel?: boolean
}

const getProgressColor = (progress: number) => {
  if (progress < 30) return 'bg-red-500'
  if (progress < 70) return 'bg-yellow-500'
  return 'bg-emerald-500'
}

export const ProjectProgressBar = ({ progress, showLabel = true }: ProjectProgressBarProps) => {
  return (
    <div className="mt-4">
      {showLabel && (
        <div className="flex items-center justify-between mb-1">
          <span className="text-xs font-medium text-slate-400">Progress</span>
          <span className="text-xs font-semibold text-white">{progress}%</span>
        </div>
      )}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className={`h-full transition-all ${getProgressColor(progress)}`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  )
}
