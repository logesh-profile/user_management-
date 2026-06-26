import { useEffect, useRef } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { gsap } from 'gsap'
import { useAuth } from '../context/AuthContext'

const NAV_ITEMS = [
  { to: '/dashboard', icon: '⊞', label: 'Dashboard' },
  { to: '/profile',   icon: '◉', label: 'My Profile' },
]

const ADMIN_ITEMS = [
  { to: '/admin', icon: '⚙', label: 'User Management' },
]

export default function Sidebar({ open, onClose }) {
  const sidebarRef = useRef(null)
  const navRef     = useRef(null)
  const { user, logout, isAdmin } = useAuth()
  const navigate   = useNavigate()

  // Slide in/out animation
  useEffect(() => {
    const sidebar = sidebarRef.current
    const navItems = navRef.current?.querySelectorAll('.nav-item')

    if (open) {
      gsap.to(sidebar, {
        x: 0,
        duration: 0.38,
        ease: 'power3.out',
      })
      if (navItems?.length) {
        gsap.fromTo(navItems,
          { x: -24, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.3, stagger: 0.07, ease: 'power2.out', delay: 0.15 }
        )
      }
    } else {
      gsap.to(sidebar, {
        x: '-100%',
        duration: 0.32,
        ease: 'power3.in',
      })
    }
  }, [open])

  // Init position
  useEffect(() => {
    gsap.set(sidebarRef.current, { x: '-100%' })
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          onClick={onClose}
          style={{
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.4)',
            zIndex: 99,
            backdropFilter: 'blur(2px)',
          }}
        />
      )}

      {/* Sidebar panel */}
      <aside ref={sidebarRef} style={{
        position:   'fixed',
        top: 0, left: 0, bottom: 0,
        width:      'var(--sidebar-w)',
        background: 'linear-gradient(180deg, #0d1438 0%, #111844 60%, #1a2060 100%)',
        borderRight:'1px solid rgba(114,136,174,0.18)',
        zIndex:     100,
        display:    'flex',
        flexDirection: 'column',
        padding:    '0',
        boxShadow:  '4px 0 24px rgba(0,0,0,0.35)',
      }}>

        {/* Logo */}
        <div style={{
          padding: '1.75rem 1.5rem 1.25rem',
          borderBottom: '1px solid rgba(114,136,174,0.15)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{
              width: 36, height: 36,
              background: 'linear-gradient(135deg, #4B5694, #7288AE)',
              borderRadius: 10,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '1.1rem', fontWeight: 700, color: '#FDFBD4',
            }}>U</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#EAE0CF' }}>UserFlow</div>
              <div style={{ fontSize: '0.7rem', color: '#7288AE', letterSpacing: '0.05em' }}>MANAGEMENT</div>
            </div>
          </div>
        </div>

        {/* User info */}
        <div style={{
          padding: '1rem 1.5rem',
          borderBottom: '1px solid rgba(114,136,174,0.1)',
          display: 'flex', alignItems: 'center', gap: '0.75rem',
        }}>
          <div style={{
            width: 38, height: 38,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #C05800, #713600)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: '1rem', color: '#FDFBD4',
            flexShrink: 0,
          }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#EAE0CF', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {user?.name}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#7288AE' }}>
              {user?.role?.name}
            </div>
          </div>
        </div>

        {/* Nav links */}
        <nav ref={navRef} style={{ flex: 1, padding: '1rem 0.75rem', overflowY: 'auto' }}>
          <div style={{ fontSize: '0.68rem', color: '#7288AE', letterSpacing: '0.1em', padding: '0 0.75rem', marginBottom: '0.5rem', textTransform: 'uppercase' }}>
            Main
          </div>

          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className="nav-item"
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                padding: '0.65rem 0.75rem',
                borderRadius: 'var(--radius)',
                marginBottom: '0.2rem',
                color: isActive ? '#FDFBD4' : '#EAE0CF',
                background: isActive ? 'rgba(75,86,148,0.45)' : 'transparent',
                borderLeft: isActive ? '3px solid #C05800' : '3px solid transparent',
                fontSize: '0.88rem',
                fontWeight: isActive ? 600 : 400,
                transition: 'all 0.2s ease',
                textDecoration: 'none',
              })}
            >
              <span style={{ fontSize: '1rem', opacity: 0.85 }}>{item.icon}</span>
              {item.label}
            </NavLink>
          ))}

          {isAdmin && (
            <>
              <div style={{ fontSize: '0.68rem', color: '#7288AE', letterSpacing: '0.1em', padding: '0.75rem 0.75rem 0.5rem', textTransform: 'uppercase' }}>
                Admin
              </div>
              {ADMIN_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className="nav-item"
                  style={({ isActive }) => ({
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.65rem 0.75rem',
                    borderRadius: 'var(--radius)',
                    marginBottom: '0.2rem',
                    color: isActive ? '#FDFBD4' : '#EAE0CF',
                    background: isActive ? 'rgba(192,88,0,0.25)' : 'transparent',
                    borderLeft: isActive ? '3px solid #C05800' : '3px solid transparent',
                    fontSize: '0.88rem',
                    fontWeight: isActive ? 600 : 400,
                    transition: 'all 0.2s ease',
                    textDecoration: 'none',
                  })}
                >
                  <span style={{ fontSize: '1rem', opacity: 0.85 }}>{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </>
          )}
        </nav>

        {/* Logout */}
        <div style={{ padding: '1rem 0.75rem', borderTop: '1px solid rgba(114,136,174,0.15)' }}>
          <button
            onClick={handleLogout}
            className="btn btn-ghost btn-full"
            style={{ justifyContent: 'flex-start', gap: '0.75rem', fontSize: '0.88rem' }}
          >
            <span>⏻</span> Sign Out
          </button>
        </div>
      </aside>
    </>
  )
}