import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import LandingPage from './marketing/LandingPage.jsx'
import LoginPage from './auth/LoginPage.jsx'
import SignupPage from './auth/SignupPage.jsx'
import ProtectedRoute from './auth/ProtectedRoute.jsx'
import AppLayout from './components/AppLayout.jsx'
import ReferralListPage from './pages/ReferralListPage.jsx'
import AddReferralPage from './pages/AddReferralPage.jsx'
import ReferralPage from './pages/ReferralPage.jsx'
import TeamPage from './pages/TeamPage.jsx'

export default function App() {
  const { pathname } = useLocation()

  // Start each page at the top.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* Everything under /app needs a session. */}
      <Route path="/app" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
        <Route path="referrals" element={<ReferralListPage />} />
        <Route path="referrals/new" element={<AddReferralPage />} />
        <Route path="referrals/:id" element={<ReferralPage />} />
        <Route path="team" element={<TeamPage />} />
        <Route index element={<Navigate to="/app/referrals" replace />} />
        <Route path="*" element={<Navigate to="/app/referrals" replace />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
