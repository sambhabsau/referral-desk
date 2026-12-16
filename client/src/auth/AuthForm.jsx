import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useSession } from './SessionProvider.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'

// The email and password form shared by the log-in and sign-up pages.
export default function AuthForm({ title, buttonText, buttonTestId, onSubmit, isNewAccount, footer }) {
  const { session, loading } = useSession()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  if (loading) return <p className="p-8 text-neutral-600">Loading…</p>
  // Signing in or up creates a session, which brings us here.
  if (session) return <Navigate to="/app/referrals" replace />

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSending(true)
    try {
      await onSubmit(email, password)
    } catch (error) {
      setError(error.message)
    }
    setSending(false)
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-neutral-50 px-6 py-16">
      <Link to="/" className="mb-8 text-lg font-semibold tracking-tight">Referral Desk</Link>
      <div className="card w-full max-w-sm">
        <h1 className="mb-6 text-2xl font-semibold tracking-tight">{title}</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="input"
              data-testid="email-input"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete={isNewAccount ? 'new-password' : 'current-password'}
              minLength={isNewAccount ? 8 : undefined}
              required
              className="input"
              data-testid="password-input"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {isNewAccount && <p className="mt-1 text-xs text-neutral-600">At least 8 characters.</p>}
          </div>
          <ErrorMessage testId="auth-error">{error}</ErrorMessage>
          <button type="submit" disabled={sending} className="btn-primary w-full" data-testid={buttonTestId}>
            {buttonText}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-neutral-600">{footer}</p>
      </div>
    </div>
  )
}
