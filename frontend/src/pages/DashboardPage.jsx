import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { gsap } from 'gsap'
import { useAuth } from '../context/AuthContext'
import userService from '../services/user.service'

// ── Profile Incomplete Reminder Popup ─────────────────────────────────────────
function ProfileReminderPopup({ onClose, onComplete }) {
  const popupRef = useRef(null)

  useEffect(() => {
    gsap.fromTo(popupRef.current,
      { y: 60, opacity: 0, scale: 0.95 },
      { y: 0, opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(1.5)' }
    )
  }, [])

  const handleClose = () => {
    gsap.to(popupRef.current, {
      y: 40, opacity: 0, scale: 0.95, duration: 0.25, ease: 'power2.in',
      onComplete: onClose,
    })
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 300,
      background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '1rem',
    }}>
      <div ref={popupRef} style={{
        width: '100%', maxWidth: 440,
        background: 'linear-gradient(160deg, #0d1438, #111844)',
        border: '1px solid rgba(192,88,0,0.4)',
        borderRadius: 14, padding: '2rem',
        boxShadow: '0 24px 64px rgba(0,0,0,0.5)',
      }}>
        {/* Icon */}
        <div style={{
          width: 56, height: 56,
          background: 'linear-gradient(135deg, rgba(192,88,0,0.2), rgba(113,54,0,0.3))',
          border: '1px solid rgba(192,88,0,0.4)',
          borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.6rem', margin: '0 auto 1.25rem',
        }}>⚠️</div>

        <h2 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#EAE0CF', textAlign: 'center', marginBottom: '0.5rem' }}>
          Complete Your Profile
        </h2>
        <p style={{ color: '#7288AE', fontSize: '0.88rem', textAlign: 'center', lineHeight: 1.6, marginBottom: '1.5rem' }}>
          Your profile is incomplete. Please provide your age, job title, company, years of experience, and upload your resume to get full access.
        </p>

        {/* What's missing */}
        <div style={{
          background: 'rgba(75,86,148,0.12)',
          borderRadius: 8, padding: '0.85rem 1rem',
          marginBottom: '1.5rem',
        }}>
          {[
            { label: 'Age',               done: false },
            { label: 'Job Title',         done: false },
            { label: 'Company',           done: false },
            { label: 'Years Experience',  done: false },
            { label: 'Resume Upload',     done: false },
          ].map((item, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: '0.6rem',
              padding: '0.3rem 0', fontSize: '0.85rem', color: '#C05800',
            }}>
              <span>○</span> {item.label} required
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '0.75rem' }}>
          <button className="btn btn-ghost" style={{ flex: 1, fontSize: '0.85rem' }}
            onClick={handleClose}>
            Remind me later
          </button>
          <button className="btn btn-warning" style={{ flex: 2, fontSize: '0.88rem', fontWeight: 600 }}
            onClick={onComplete}>
            Complete Profile Now →
          </button>
        </div>
      </div>
    </div>
  )
}

// ── Dashboard Page ─────────────────────────────────────────────────────────────
export default function DashboardPage() {
  const { user, isAdmin } = useAuth()
  const navigate  = useNavigate()
  const cardsRef  = useRef(null)
  const headerRef = useRef(null)

  const [totalUsers,    setTotalUsers]    = useState(null)
  const [loadingStats,  setLoadingStats]  = useState(true)
  const [showReminder,  setShowReminder]  = useState(false)

  // Show popup if profile incomplete
  useEffect(() => {
    if (user && !user.profileComplete) {
      // Small delay so dashboard loads first
      const t = setTimeout(() => setShowReminder(true), 800)
      return () => clearTimeout(t)
    }
  }, [user])

  useEffect(() => {
    if (isAdmin) {
      userService.getAllUsers({ limit: 1 })
        .then(data => setTotalUsers(data.pagination.total))
        .catch(() => setTotalUsers('—'))
        .finally(() => setLoadingStats(false))
    } else {
      setLoadingStats(false)
    }
  }, [isAdmin])

  useEffect(() => {
    const tl = gsap.timeline()
    tl.fromTo(headerRef.current,
      { y: -20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }
    )
    const cards = cardsRef.current?.querySelectorAll('.stat-card')
    if (cards?.length) {
      tl.fromTo(cards,
        { rotateY: 90, opacity: 0, transformOrigin: 'left center' },
        { rotateY: 0, opacity: 1, duration: 0.5, stagger: 0.1, ease: 'power3.out' },
        '-=0.2'
      )
    }
    tl.fromTo('.dash-welcome',
      { y: 24, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.45, ease: 'power2.out' },
      '-=0.2'
    )
  }, [])

  const joinedDate = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : '—'

  const STATS = [
    { label: 'Your Role',      value: user?.role?.name || '—',                          color: '#7288AE', icon: '◉',  show: true },
    { label: 'Account Status', value: user?.isActive ? 'Active' : 'Inactive',           color: user?.isActive ? '#2a9d5c' : '#C05800', icon: '✦', show: true },
    { label: 'Member Since',   value: joinedDate,                                        color: '#C05800', icon: '◷',  show: true },
    { label: 'Total Users',    value: loadingStats ? '...' : (totalUsers ?? '—'),        color: '#EAE0CF', icon: '⊞',  show: isAdmin },
  ].filter(s => s.show)

  return (
    <div>
      {/* Profile incomplete reminder popup */}
      {showReminder && (
        <ProfileReminderPopup
          onClose={() => setShowReminder(false)}
          onComplete={() => navigate('/complete-profile')}
        />
      )}

      {/* Profile incomplete banner (always visible if incomplete) */}
      {user && !user.profileComplete && (
        <div style={{
          background: 'linear-gradient(135deg, rgba(192,88,0,0.15), rgba(113,54,0,0.1))',
          border: '1px solid rgba(192,88,0,0.3)',
          borderRadius: 8, padding: '0.75rem 1rem',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginBottom: '1.5rem', gap: '1rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span style={{ fontSize: '1rem' }}>⚠️</span>
            <span style={{ color: '#EAE0CF', fontSize: '0.88rem' }}>
              Your profile is incomplete. Add your details to get full access.
            </span>
          </div>
          <button className="btn btn-warning" style={{ padding: '0.4rem 1rem', fontSize: '0.82rem', flexShrink: 0 }}
            onClick={() => navigate('/complete-profile')}>
            Complete Now
          </button>
        </div>
      )}

      {/* Header */}
      <div ref={headerRef} style={{ marginBottom: '2rem' }}>
        <h1 className="page-heading">Dashboard</h1>
        <p className="page-subheading">
          Good to see you, <span style={{ color: '#EAE0CF', fontWeight: 600 }}>{user?.name}</span>
        </p>
      </div>

      {/* Stat Cards */}
      <div ref={cardsRef} style={{
        display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem', marginBottom: '2rem', perspective: 1000,
      }}>
        {STATS.map((s, i) => (
          <div key={i} className="card stat-card" style={{
            display: 'flex', flexDirection: 'column', gap: '0.75rem',
            background: 'linear-gradient(135deg, rgba(75,86,148,0.2), rgba(17,24,68,0.6))',
            border: '1px solid rgba(114,136,174,0.2)',
            transition: 'transform 0.25s ease, box-shadow 0.25s ease',
          }}
            onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = 'var(--shadow-lg)' }}
            onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)';   e.currentTarget.style.boxShadow = 'none' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <span style={{ fontSize: '0.75rem', color: '#7288AE', fontWeight: 500, letterSpacing: '0.05em', textTransform: 'uppercase' }}>
                {s.label}
              </span>
              <span style={{ fontSize: '1rem', color: s.color, opacity: 0.7 }}>{s.icon}</span>
            </div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700, color: s.color, textTransform: 'capitalize' }}>
              {s.value}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom */}
      <div className="dash-welcome" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>

        {/* Account summary */}
        <div className="card" style={{ background: 'linear-gradient(135deg, rgba(17,24,68,0.8), rgba(75,86,148,0.15))' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#EAE0CF', marginBottom: '1.25rem' }}>
            Account Summary
          </h3>
          {[
            { label: 'Full Name',    value: user?.name },
            { label: 'Email',        value: user?.email },
            { label: 'Role',         value: user?.role?.name },
            { label: 'Job Title',    value: user?.jobTitle   || '—' },
            { label: 'Company',      value: user?.company    || '—' },
            { label: 'Experience',   value: user?.experience !== undefined && user?.experience !== null ? `${user.experience} years` : '—' },
            { label: 'Permissions',  value: user?.role?.permissions?.length ? user.role.permissions.join(', ') : 'None' },
          ].map((row, i, arr) => (
            <div key={i} style={{
              display: 'flex', justifyContent: 'space-between',
              padding: '0.6rem 0',
              borderBottom: i < arr.length - 1 ? '1px solid rgba(114,136,174,0.1)' : 'none',
              fontSize: '0.88rem',
            }}>
              <span style={{ color: '#7288AE', flexShrink: 0 }}>{row.label}</span>
              <span style={{ color: '#EAE0CF', fontWeight: 500, textAlign: 'right', maxWidth: '60%', wordBreak: 'break-all', textTransform: 'capitalize' }}>
                {row.value || '—'}
              </span>
            </div>
          ))}
        </div>

        {/* Quick actions */}
        <div className="card" style={{ background: 'linear-gradient(135deg, rgba(56,36,13,0.3), rgba(113,54,0,0.15))' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: '#EAE0CF', marginBottom: '1.25rem' }}>
            Quick Actions
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            {!user?.profileComplete && (
              <button className="btn btn-warning btn-full"
                style={{ justifyContent: 'flex-start', gap: '0.75rem', fontWeight: 600 }}
                onClick={() => navigate('/complete-profile')}>
                <span>⚠️</span> Complete Profile
              </button>
            )}
            <button className="btn btn-ghost btn-full"
              style={{ justifyContent: 'flex-start', gap: '0.75rem' }}
              onClick={() => navigate('/profile')}>
              <span>◉</span> Edit Profile
            </button>
            <button className="btn btn-ghost btn-full"
              style={{ justifyContent: 'flex-start', gap: '0.75rem' }}
              onClick={() => navigate('/profile')}>
              <span>⊕</span> Change Password
            </button>
            {isAdmin && (
              <button className="btn btn-ghost btn-full"
                style={{ justifyContent: 'flex-start', gap: '0.75rem' }}
                onClick={() => navigate('/admin')}>
                <span>⚙</span> Manage Users
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}