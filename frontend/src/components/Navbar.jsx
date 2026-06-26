import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Sidebar from './Sidebar'

const PAGE_TITLES = {
  '/dashboard': { title: 'Dashboard',        sub: 'Welcome back' },
  '/profile':   { title: 'My Profile',       sub: 'Manage your account' },
  '/admin':     { title: 'User Management',  sub: 'Admin panel' },
}

export default function Navbar() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, isAdmin } = useAuth()
  const location = useLocation()

  const page = PAGE_TITLES[location.pathname] || { title: 'UserFlow', sub: '' }

  return (
    <>
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <header style={{
        position:   'sticky',
        top: 0,
        zIndex:     50,
        background: 'rgba(17,24,68,0.85)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(114,136,174,0.15)',
        padding: '0 1.5rem',
        height: 64,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '1rem',
      }}>

        {/* Left: hamburger + title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <button
            onClick={() => setSidebarOpen(true)}
            style={{
              background: 'rgba(75,86,148,0.2)',
              border: '1px solid rgba(114,136,174,0.25)',
              borderRadius: 8,
              width: 38, height: 38,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#EAE0CF',
              fontSize: '1.1rem',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(75,86,148,0.4)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(75,86,148,0.2)'}
          >
            ☰
          </button>

          <div>
            <div style={{ fontWeight: 700, fontSize: '1rem', color: '#EAE0CF', lineHeight: 1.2 }}>
              {page.title}
            </div>
            {page.sub && (
              <div style={{ fontSize: '0.72rem', color: '#7288AE' }}>{page.sub}</div>
            )}
          </div>
        </div>

        {/* Right: role badge + avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          {isAdmin && (
            <span className="badge badge-admin">Admin</span>
          )}
          <div style={{
            width: 36, height: 36,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #C05800, #713600)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontWeight: 700, fontSize: '0.95rem', color: '#FDFBD4',
            border: '2px solid rgba(192,88,0,0.4)',
          }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
        </div>
      </header>
    </>
  )
}