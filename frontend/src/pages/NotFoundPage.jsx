import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { gsap } from 'gsap'

export default function NotFoundPage() {
  const ref = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    const tl = gsap.timeline()
    tl.fromTo(ref.current?.querySelector('.not-found-404'),
      { scale: 0.5, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.7)' }
    )
    .fromTo(ref.current?.querySelectorAll('.not-found-text, .not-found-btn'),
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4, stagger: 0.1, ease: 'power2.out' },
      '-=0.2'
    )
  }, [])

  return (
    <div ref={ref} style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'column',
      gap: '1rem',
      background: 'var(--navy)',
      textAlign: 'center',
      padding: '2rem',
    }}>
      <div className="not-found-404" style={{
        fontSize: 'clamp(5rem, 15vw, 9rem)',
        fontWeight: 700,
        color: 'transparent',
        WebkitTextStroke: '2px rgba(114,136,174,0.4)',
        lineHeight: 1,
        letterSpacing: '-0.04em',
      }}>
        404
      </div>

      <h2 className="not-found-text" style={{ fontSize: '1.4rem', fontWeight: 600, color: '#EAE0CF' }}>
        Page not found
      </h2>
      <p className="not-found-text" style={{ color: '#7288AE', fontSize: '0.9rem', maxWidth: 320 }}>
        The page you're looking for doesn't exist or you don't have access to it.
      </p>

      <button className="btn btn-primary not-found-btn" style={{ marginTop: '0.5rem', padding: '0.75rem 1.75rem' }}
        onClick={() => navigate('/dashboard')}>
        Back to Dashboard
      </button>
    </div>
  )
}