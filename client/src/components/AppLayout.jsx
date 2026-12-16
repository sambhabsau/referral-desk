import { Link, Outlet } from 'react-router-dom'
import { useSession } from '../auth/SessionProvider.jsx'

// The top bar shown on every product page. The page itself goes in <Outlet />.
export default function AppLayout() {
  const { user, signOut } = useSession()

  return (
    <div className="min-h-screen bg-neutral-50">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-6 py-3">
          <Link to="/app/referrals" className="font-semibold tracking-tight whitespace-nowrap">
            Referral Desk
          </Link>
          <div className="flex min-w-0 items-center gap-4">
            <Link to="/app/team" className="text-sm font-medium text-indigo-600" data-testid="team-link">
              Team
            </Link>
            <span className="hidden truncate text-sm text-neutral-600 sm:block">{user.email}</span>
            {/* Ending the session makes ProtectedRoute redirect to /login. */}
            <button
              type="button"
              className="btn-secondary whitespace-nowrap"
              data-testid="logout-button"
              onClick={signOut}
            >
              Log out
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-[1200px] px-6 py-8">
        <Outlet />
      </main>
    </div>
  )
}
