import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function GoogleSuccessPage() {
  const [params]   = useSearchParams()
  const navigate   = useNavigate()
  const { loginWithToken } = useAuth()

  useEffect(() => {
    const token          = params.get('token')
    const profileComplete = params.get('profileComplete') === 'true'
    const error          = params.get('error')

    if (error || !token) {
      navigate('/login?error=google_failed')
      return
    }

    // Save token and load user
    loginWithToken(token).then(() => {
      if (!profileComplete) {
        navigate('/complete-profile')
      } else {
        navigate('/dashboard')
      }
    }).catch(() => {
      navigate('/login?error=google_failed')
    })
  }, [])

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: 'var(--navy)', flexDirection: 'column', gap: '1rem',
    }}>
      <div style={{
        width: 44, height: 44,
        border: '3px solid rgba(114,136,174,0.2)',
        borderTop: '3px solid #7288AE',
        borderRadius: '50%',
        animation: 'spin 0.8s linear infinite',
      }} />
      <div style={{ color: '#7288AE', fontSize: '0.9rem' }}>Signing you in with Google...</div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}