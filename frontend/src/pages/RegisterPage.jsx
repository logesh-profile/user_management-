import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { gsap } from 'gsap'
import { useAuth } from '../context/AuthContext'

export default function RegisterPage() {
  const [form,    setForm]    = useState({ name: '', email: '', password: '', confirm: '' })
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate     = useNavigate()

  const leftRef  = useRef(null)
  const rightRef = useRef(null)
  const formRef  = useRef(null)

  useEffect(() => {
    const tl = gsap.timeline()
    tl.fromTo(rightRef.current,
      { x: 60, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }
    )
    .fromTo(leftRef.current,
      { x: -60, opacity: 0 },
      { x: 0, opacity: 1, duration: 0.6, ease: 'power3.out' },
      '<'
    )
    .fromTo(formRef.current?.querySelectorAll('.field, .btn, .form-footer'),
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4, stagger: 0.07, ease: 'power2.out' },
      '-=0.2'
    )
  }, [])

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirm) {
      setError('Passwords do not match')
      return
    }
    setLoading(true)
    setError('')
    try {
      await register({ name: form.name, email: form.email, password: form.password })
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed')
      gsap.fromTo(formRef.current, { x: -8 }, { x: 0, duration: 0.4, ease: 'elastic.out(1,0.3)' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--navy)' }}>

      {/* Left — Visual */}
      <div ref={leftRef} style={{
        flex: 1,
        background: 'linear-gradient(135deg, #38240D 0%, #713600 40%, #C05800 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '3rem',
        position: 'relative',
        overflow: 'hidden',
      }}>
        {[...Array(4)].map((_, i) => (
          <div key={i} style={{
            position: 'absolute',
            borderRadius: '50%',
            border: `1px solid rgba(253,251,212,${0.05 + i * 0.03})`,
            width:  280 + i * 110,
            height: 280 + i * 110,
            top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)',
          }} />
        ))}

        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
          <div style={{
            width: 80, height: 80,
            background: 'rgba(253,251,212,0.12)',
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '2rem',
            margin: '0 auto 1.5rem',
            border: '1px solid rgba(253,251,212,0.2)',
          }}>◉</div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 700, color: '#FDFBD4', marginBottom: '0.75rem' }}>
            Join UserFlow
          </h2>
          <p style={{ color: 'rgba(253,251,212,0.6)', fontSize: '0.88rem', maxWidth: 260, lineHeight: 1.6 }}>
            Create your account and get access to powerful user management tools
          </p>

          <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {['Role-based access control', 'Secure JWT authentication', 'Full profile management'].map((f, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: '0.6rem',
                color: 'rgba(253,251,212,0.75)', fontSize: '0.85rem',
              }}>
                <span style={{ color: '#FDFBD4', fontSize: '0.7rem' }}>✦</span> {f}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — Form */}
      <div ref={rightRef} style={{
        flex: '0 0 480px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '3rem 3.5rem',
        background: 'linear-gradient(160deg, #0d1438 0%, #111844 100%)',
        borderLeft: '1px solid rgba(114,136,174,0.15)',
      }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#EAE0CF', marginBottom: '0.4rem' }}>
            Create account
          </h1>
          <p style={{ color: '#7288AE', fontSize: '0.9rem' }}>
            Fill in your details to get started
          </p>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        <form ref={formRef} onSubmit={handleSubmit}>
          <div className="field">
            <input type="text" name="name" id="name" placeholder=" "
              value={form.name} onChange={handleChange} required />
            <label htmlFor="name">Full name</label>
          </div>

          <div className="field">
            <input type="email" name="email" id="reg-email" placeholder=" "
              value={form.email} onChange={handleChange} required />
            <label htmlFor="reg-email">Email address</label>
          </div>

          <div className="field">
            <input type="password" name="password" id="reg-password" placeholder=" "
              value={form.password} onChange={handleChange} required minLength={6} />
            <label htmlFor="reg-password">Password</label>
          </div>

          <div className="field">
            <input type="password" name="confirm" id="confirm" placeholder=" "
              value={form.confirm} onChange={handleChange} required />
            <label htmlFor="confirm">Confirm password</label>
          </div>

          <button type="submit" className="btn btn-warning btn-full"
            disabled={loading}
            style={{ padding: '0.85rem', fontSize: '0.95rem', marginTop: '0.5rem' }}
          >
            {loading ? 'Creating account...' : 'Create Account'}
          </button>

          <p className="form-footer" style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.88rem', color: '#7288AE' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#EAE0CF', fontWeight: 600 }}>Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  )
}