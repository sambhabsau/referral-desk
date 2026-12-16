import { Navigate } from 'react-router-dom'
import { useSession } from './SessionProvider.jsx'
import ErrorMessage from '../components/ErrorMessage.jsx'

// Shows its children only to signed-in users. This is the one place that sends
// people to /login, both after logging out and when a session has ended.
export default function ProtectedRoute({ children }) {
  const { session, loading, connectionError, checkSavedSession } = useSession()

  if (loading) return <p className="p-8 text-neutral-600">Loading…</p>
  if (session) return children

  if (connectionError) {
    return (
      <div className="mx-auto max-w-lg space-y-4 p-8">
        <ErrorMessage>{connectionError}</ErrorMessage>
        <button type="button" className="btn-secondary" onClick={checkSavedSession}>
          Try again
        </button>
      </div>
    )
  }

  return <Navigate to="/login" replace />
}
