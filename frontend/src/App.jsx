import { useEffect, useRef } from 'react'
import { Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { gsap } from 'gsap'
import { useAuth } from './context/AuthContext'

import LoginPage             from './pages/LoginPage'
import RegisterPage          from './pages/RegisterPage'
import DashboardPage         from './pages/DashboardPage'
import ProfilePage           from './pages/ProfilePage'
import AdminPage             from './pages/AdminPage'
import NotFoundPage          from './pages/NotFoundPage'
import CompleteProfilePage   from './pages/CompleteProfilePage'
import GoogleSuccessPage     from './pages/GoogleSuccessPage'
import ProtectedRoute        from './components/ProtectedRoute'

export default function App() {
  const location   = useLocation()
  const overlayRef = useRef(null)
  const { user }   = useAuth()

  useEffect(() => {
    const overlay = overlayRef.current
    if (!overlay) return
    const tl = gsap.timeline()
    tl.set(overlay, { scaleY: 1, transformOrigin: 'top' })
      .to(overlay, { scaleY: 0, duration: 0.55, ease: 'power3.inOut', transformOrigin: 'top' })
  }, [location.pathname])

  return (
    <>
      <div ref={overlayRef} className="clip-overlay" />

      <Routes location={location}>
        {/* Public routes */}
        <Route path="/login"    element={!user ? <LoginPage />    : <Navigate to="/dashboard" />} />
        <Route path="/register" element={!user ? <RegisterPage /> : <Navigate to="/dashboard" />} />

        {/* Google OAuth success handler — always accessible */}
        <Route path="/auth/google/success" element={<GoogleSuccessPage />} />

        {/* Complete profile — accessible when logged in but profile incomplete */}
        <Route path="/complete-profile" element={
          user ? <CompleteProfilePage /> : <Navigate to="/login" />
        } />

        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/profile"   element={<ProfilePage />} />
        </Route>

        {/* Admin only */}
        <Route element={<ProtectedRoute adminOnly />}>
          <Route path="/admin" element={<AdminPage />} />
        </Route>

        <Route path="/"  element={<Navigate to={user ? '/dashboard' : '/login'} />} />
        <Route path="*"  element={<NotFoundPage />} />
      </Routes>
    </>
  )
}