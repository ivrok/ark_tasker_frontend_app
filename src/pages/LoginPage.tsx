import type { FormEvent } from 'react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { login } from '../auth/slice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

const LoginPage = () => {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const { status, isLoginLoading, loginError } = useAppSelector((state) => state.auth)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const emailInputRef = useRef<HTMLInputElement>(null)

  // Автофокус на поле email при монтировании
  useEffect(() => {
    emailInputRef.current?.focus()
  }, [])

  useEffect(() => {
    if (status === 'authenticated') {
      const destination = (location.state as { from?: string } | null)?.from ?? '/'
      navigate(destination, { replace: true })
    }
  }, [status, navigate, location.state])

  useEffect(() => {
    if (status === 'awaitingOrganisation') {
      navigate('/select-organisation', { replace: true })
    }
  }, [status, navigate])

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    
    dispatch(
      login({
        email,
        password,
      }),
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/80 p-10 shadow-xl backdrop-blur">
        <h1 className="text-2xl font-semibold text-white">Sign in to Ark Tasker</h1>
        <p className="mt-2 text-sm text-slate-400">Manage your organisations, projects, and tasks.</p>

        <form className="atfa_form mt-8" onSubmit={handleSubmit}>
          <div className="atfa_form-group">
            <label className="atfa_label" htmlFor="email">
              Email
            </label>
            <input
              ref={emailInputRef}
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="atfa_input"
              placeholder="you@company.com"
            />
          </div>

          <div className="atfa_form-group">
            <label className="atfa_label" htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="atfa_input"
              placeholder="••••••••"
            />
          </div>

          {loginError ? (
            <div className="atfa_alert atfa_alert--error">
              {loginError.message}
            </div>
          ) : null}

          <button
            type="submit"
            className="atfa_btn atfa_btn--primary atfa_btn--full"
            disabled={isLoginLoading}
          >
            {isLoginLoading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500">
          Forgot your password?{' '}
          <Link className="text-emerald-400 hover:text-emerald-300" to="/support">
            Contact support
          </Link>
        </p>
      </div>
    </div>
  )
}

export default LoginPage

