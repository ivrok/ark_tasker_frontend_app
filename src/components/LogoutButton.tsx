import { useNavigate } from 'react-router-dom'

import { logout } from '../auth/slice'
import { useAppDispatch } from '../store/hooks'

type LogoutButtonProps = {
  variant?: 'compact' | 'full'
  className?: string
}

const LogoutButton = ({ variant = 'compact', className }: LogoutButtonProps) => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const handleLogout = () => {
    console.log('Logout button clicked') // Для отладки
    dispatch(logout())
    navigate('/login', { replace: true })
  }

  if (variant === 'full') {
    return (
      <button
        type="button"
        onClick={handleLogout}
        className={className || 'atfa_btn atfa_btn--primary'}
      >
        Logout
      </button>
    )
  }

  // Compact variant для хедера
  return (
    <button
      type="button"
      onClick={handleLogout}
      className={className || 'rounded-md border border-slate-700 bg-slate-800 px-3 py-1.5 text-sm text-slate-300 transition-colors hover:border-slate-600 hover:bg-slate-700 hover:text-white'}
    >
      Logout
    </button>
  )
}

export default LogoutButton
