import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { gsap } from 'gsap'
import { useAuth } from '../context/AuthContext'

const GOOGLE_AUTH_URL = 'http://localhost:5000/api/auth/google'

export default function LoginPage() {
  const [form,    setForm]    = useState({ email: '', password: '' })
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate  = useNavigate()
  const [params]  = useSearchParams()

  const leftRef  = useRef(null)
  const rightRef = useRef(null)
  const formRef  = useRef(null)

  useEffect(() => {
    if (params.get('error') === 'google_failed') {
      setError('Google sign-in failed. Please try again.')
    }
    const tl = gsap.timeline()
    tl.fromTo(leftRef.current,
      { x: -60, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }
    )
    .fromTo(rightRef.current,
      { x: 60, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }, '<'
    )
    .fromTo(formRef.current?.querySelectorAll('.field, .btn, .form-footer, .divider, .google-btn'),
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4, stagger: 0.07, ease: 'power2.out' }, '-=0.2'
    )
  }, [])

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const data = await login(form)
      // Check if profile is complete
      if (!data.profileComplete) {
        navigate('/complete-profile')
      } else {
        navigate('/dashboard')
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed')
      gsap.fromTo(formRef.current, { x: -8 }, { x: 0, duration: 0.4, ease: 'elastic.out(1,0.3)' })
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleLogin = () => {
    window.location.href = GOOGLE_AUTH_URL
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--navy)' }}>

      {/* Left — Form */}
      <div ref={leftRef} style={{
        flex: '0 0 480px',
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: '3rem 3.5rem',
        background: 'linear-gradient(160deg, #0d1438 0%, #111844 100%)',
        borderRight: '1px solid rgba(114,136,174,0.15)',
      }}>
        <div style={{ marginBottom: '2.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{
              width: 40, height: 40,
              background: 'linear-gradient(135deg, #4B5694, #7288AE)',
              borderRadius: 10,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.2rem', fontWeight: 700, color: '#FDFBD4',
            }}>U</div>
            <span style={{ fontWeight: 700, fontSize: '1.1rem', color: '#EAE0CF' }}>UserFlow</span>
          </div>
        </div>

        <div style={{ marginBottom: '1.75rem' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#EAE0CF', marginBottom: '0.4rem' }}>
            Welcome back
          </h1>
          <p style={{ color: '#7288AE', fontSize: '0.9rem' }}>Sign in to your account to continue</p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form ref={formRef} onSubmit={handleSubmit}>
          {/* Google Sign In */}
          <button type="button" className="google-btn" onClick={handleGoogleLogin} style={{
            width: '100%',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem',
            padding: '0.75rem',
            background: 'rgba(255,255,255,0.06)',
            border: '1.5px solid rgba(114,136,174,0.3)',
            borderRadius: 'var(--radius)',
            color: '#EAE0CF', fontWeight: 600, fontSize: '0.9rem',
            cursor: 'pointer', transition: 'all 0.25s ease',
            marginBottom: '1.25rem',
            fontFamily: 'Space Grotesk, sans-serif',
          }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.borderColor = '#7288AE' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor = 'rgba(114,136,174,0.3)' }}
          >
            <svg width="18" height="18" viewBox="0 0 48 48">
              <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.6 33.1 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 19.7-8 19.7-20 0-1.3-.1-2.7-.1-4z"/>
              <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.1 19 12 24 12c3 0 5.8 1.1 7.9 3l5.7-5.7C34 6.5 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
              <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5l-6.2-5.2C29.4 35.6 26.8 36 24 36c-5.2 0-9.6-3-11.3-7.4l-6.5 5C9.8 39.8 16.4 44 24 44z"/>
              <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.8 2.3-2.4 4.3-4.5 5.7l6.2 5.2C40.9 35.5 44 30.2 44 24c0-1.3-.1-2.7-.4-4z"/>
            </svg>
            Continue with Google
          </button>

          <div className="divider" style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(114,136,174,0.2)' }} />
            <span style={{ color: '#7288AE', fontSize: '0.8rem' }}>or sign in with email</span>
            <div style={{ flex: 1, height: 1, background: 'rgba(114,136,174,0.2)' }} />
          </div>

          <div className="field">
            <input type="email" name="email" id="email" placeholder=" "
              value={form.email} onChange={handleChange} required autoComplete="email" />
            <label htmlFor="email">Email address</label>
          </div>

          <div className="field">
            <input type="password" name="password" id="password" placeholder=" "
              value={form.password} onChange={handleChange} required autoComplete="current-password" />
            <label htmlFor="password">Password</label>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={loading}
            style={{ padding: '0.85rem', fontSize: '0.95rem', marginTop: '0.25rem' }}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>

          <p className="form-footer" style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.88rem', color: '#7288AE' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#EAE0CF', fontWeight: 600 }}>Create one</Link>
          </p>
        </form>
      </div>

      {/* Right — Visual */}
      <div ref={rightRef} style={{
        flex: 1,
        background: 'linear-gradient(135deg, #111844 0%, #1e2a6e 40%, #4B5694 100%)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        padding: '3rem', position: 'relative', overflow: 'hidden',
      }}>
        {[...Array(4)].map((_, i) => (
          <div key={i} style={{
            position: 'absolute', borderRadius: '50%',
            border: `1px solid rgba(114,136,174,${0.06 + i * 0.04})`,
            width: 300 + i * 120, height: 300 + i * 120,
            top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)',
          }} />
        ))}
        <div style={{ position: 'relative', zIndex: 1, display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%', maxWidth: 300 }}>
          {[
            { label: 'Secure JWT Auth',   icon: '🔐', color: '#7288AE' },
            { label: 'Google Sign-In',    icon: '🌐', color: '#C05800' },
            { label: 'Role-Based Access', icon: '🛡️', color: '#4B5694' },
            { label: 'Activity Tracking', icon: '📊', color: '#EAE0CF' },
          ].map((s, i) => (
            <div key={i} className="card" style={{
              display: 'flex', alignItems: 'center', gap: '0.85rem',
              transform: `translateX(${i % 2 === 0 ? 0 : 28}px)`,
              background: 'rgba(17,24,68,0.7)', backdropFilter: 'blur(12px)',
              padding: '0.85rem 1.1rem',
            }}>
              <span style={{ fontSize: '1.2rem' }}>{s.icon}</span>
              <span style={{ fontSize: '0.88rem', color: s.color, fontWeight: 500 }}>{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}