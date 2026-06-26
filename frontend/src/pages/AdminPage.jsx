import { useState, useEffect, useRef, useCallback } from 'react'
import { gsap } from 'gsap'
import userService from '../services/user.service'
import UserTable from '../components/UserTable'
import { SkeletonTable } from '../components/Skeleton'

export default function AdminPage() {
  const [users,       setUsers]       = useState([])
  const [stats,       setStats]       = useState(null)
  const [activeUsers, setActiveUsers] = useState([])
  const [loading,     setLoading]     = useState(true)
  const [search,      setSearch]      = useState('')
  const [filterRole,  setFilterRole]  = useState('')
  const [filterStatus,setFilterStatus]= useState('')
  const [pagination,  setPagination]  = useState({ total: 0, page: 1, pages: 1 })
  const [error,       setError]       = useState('')
  const [activeTab,   setActiveTab]   = useState('users') // users | active
  const pageRef  = useRef(null)
  const statsRef = useRef(null)

  const fetchAll = useCallback(async (page = 1) => {
    setLoading(true); setError('')
    try {
      const [usersData, statsData, activeData] = await Promise.all([
        userService.getAllUsers({ page, limit: 10, search, role: filterRole, status: filterStatus }),
        userService.getStats(),
        userService.getActiveUsers(),
      ])
      setUsers(usersData.users)
      setPagination(usersData.pagination)
      setStats(statsData)
      setActiveUsers(activeData.activeUsers)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load data')
    } finally {
      setLoading(false)
    }
  }, [search, filterRole, filterStatus])

  useEffect(() => { fetchAll() }, [])

  useEffect(() => {
    gsap.fromTo(pageRef.current,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }
    )
  }, [])

  useEffect(() => {
    if (!loading && statsRef.current) {
      gsap.fromTo(statsRef.current.querySelectorAll('.mini-stat'),
        { rotateY: 90, opacity: 0, transformOrigin: 'left center' },
        { rotateY: 0, opacity: 1, duration: 0.45, stagger: 0.08, ease: 'power3.out' }
      )
    }
  }, [loading])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchAll(1)
  }

  // Format lastSeen
  const timeAgo = (date) => {
    if (!date) return 'Never'
    const diff = Math.floor((Date.now() - new Date(date)) / 1000)
    if (diff < 60)   return `${diff}s ago`
    if (diff < 3600) return `${Math.floor(diff/60)}m ago`
    if (diff < 86400)return `${Math.floor(diff/3600)}h ago`
    return new Date(date).toLocaleDateString()
  }

  const STAT_CARDS = stats ? [
    { label: 'Total Users',    value: stats.total,    color: '#7288AE', icon: '⊞' },
    { label: 'Active Accounts',value: stats.active,   color: '#2a9d5c', icon: '✦' },
    { label: 'Online Now',     value: stats.online,   color: '#FDFBD4', icon: '●' },
    { label: 'Admins',         value: stats.admins,   color: '#C05800', icon: '◉' },
    { label: 'New Today',      value: stats.newToday, color: '#EAE0CF', icon: '⊕' },
  ] : []

  return (
    <div ref={pageRef}>
      <h1 className="page-heading">User Management</h1>
      <p className="page-subheading">Real-time user activity and management</p>

      {/* Real Stats */}
      <div ref={statsRef} style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(5, 1fr)',
        gap: '0.85rem',
        marginBottom: '1.75rem',
        perspective: 800,
      }}>
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card skeleton" style={{ height: 80 }} />
          ))
        ) : STAT_CARDS.map((s, i) => (
          <div key={i} className="card mini-stat" style={{
            background: 'linear-gradient(135deg, rgba(75,86,148,0.18), rgba(17,24,68,0.6))',
            padding: '1rem',
            display: 'flex', flexDirection: 'column', gap: '0.4rem',
            transition: 'transform 0.25s ease',
          }}
            onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-3px)'}
            onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ fontSize: '0.72rem', color: '#7288AE', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.label}</span>
              <span style={{ color: s.color, fontSize: '0.85rem' }}>{s.icon}</span>
            </div>
            <span style={{ fontSize: '1.6rem', fontWeight: 700, color: s.color }}>{s.value}</span>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1rem', borderBottom: '1px solid rgba(114,136,174,0.15)' }}>
        {[
          { key: 'users',  label: `All Users (${pagination.total})` },
          { key: 'active', label: `Online Now (${activeUsers.length})` },
        ].map(t => (
          <button key={t.key} onClick={() => setActiveTab(t.key)} style={{
            background: 'none', border: 'none',
            padding: '0.6rem 1.1rem',
            fontSize: '0.88rem', fontWeight: activeTab === t.key ? 600 : 400,
            color: activeTab === t.key ? '#EAE0CF' : '#7288AE',
            borderBottom: activeTab === t.key ? '2px solid #C05800' : '2px solid transparent',
            marginBottom: '-1px', cursor: 'pointer', transition: 'all 0.2s',
          }}>{t.label}</button>
        ))}
        <button onClick={() => fetchAll(pagination.page)} style={{
          marginLeft: 'auto', background: 'none', border: '1px solid rgba(114,136,174,0.25)',
          borderRadius: 6, padding: '0.3rem 0.75rem', color: '#7288AE', fontSize: '0.8rem', cursor: 'pointer',
          marginBottom: '0.5rem',
        }}>↻ Refresh</button>
      </div>

      <div className="card" style={{ background: 'linear-gradient(160deg, rgba(17,24,68,0.8), rgba(75,86,148,0.1))' }}>

        {activeTab === 'users' && (
          <>
            {/* Filters */}
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
              <input type="text" placeholder="Search name or email..."
                value={search} onChange={e => setSearch(e.target.value)}
                style={{
                  flex: 1, minWidth: 200,
                  background: 'rgba(75,86,148,0.15)', border: '1.5px solid rgba(114,136,174,0.3)',
                  borderRadius: 'var(--radius)', padding: '0.65rem 1rem',
                  color: '#EAE0CF', fontSize: '0.9rem', outline: 'none',
                }}
                onFocus={e => e.target.style.borderColor = '#FDFBD4'}
                onBlur={e  => e.target.style.borderColor = 'rgba(114,136,174,0.3)'}
              />
              <select value={filterRole} onChange={e => setFilterRole(e.target.value)}
                style={{ background: 'rgba(75,86,148,0.2)', border: '1.5px solid rgba(114,136,174,0.3)', borderRadius: 'var(--radius)', padding: '0.65rem 0.85rem', color: '#EAE0CF', fontSize: '0.88rem', outline: 'none' }}>
                <option value="">All Roles</option>
                <option value="admin">Admin</option>
                <option value="moderator">Moderator</option>
                <option value="user">User</option>
              </select>
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                style={{ background: 'rgba(75,86,148,0.2)', border: '1.5px solid rgba(114,136,174,0.3)', borderRadius: 'var(--radius)', padding: '0.65rem 0.85rem', color: '#EAE0CF', fontSize: '0.88rem', outline: 'none' }}>
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <button type="submit" className="btn btn-primary" style={{ padding: '0.65rem 1.25rem' }}>Search</button>
              {(search || filterRole || filterStatus) && (
                <button type="button" className="btn btn-ghost"
                  onClick={() => { setSearch(''); setFilterRole(''); setFilterStatus(''); fetchAll(1) }}>Clear</button>
              )}
            </form>

            {error && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}

            {loading ? <SkeletonTable rows={8} /> : (
              <>
                <UserTable users={users} onRefresh={() => fetchAll(pagination.page)} />
                {pagination.pages > 1 && (
                  <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '1.25rem' }}>
                    <button className="btn btn-ghost" style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}
                      disabled={pagination.page === 1} onClick={() => fetchAll(pagination.page - 1)}>← Prev</button>
                    {Array.from({ length: pagination.pages }).map((_, i) => (
                      <button key={i} onClick={() => fetchAll(i + 1)}
                        className={`btn ${pagination.page === i + 1 ? 'btn-primary' : 'btn-ghost'}`}
                        style={{ padding: '0.4rem 0.75rem', fontSize: '0.85rem', minWidth: 36 }}>
                        {i + 1}
                      </button>
                    ))}
                    <button className="btn btn-ghost" style={{ padding: '0.4rem 0.9rem', fontSize: '0.85rem' }}
                      disabled={pagination.page === pagination.pages} onClick={() => fetchAll(pagination.page + 1)}>Next →</button>
                  </div>
                )}
              </>
            )}
          </>
        )}

        {activeTab === 'active' && (
          <div>
            <p style={{ fontSize: '0.85rem', color: '#7288AE', marginBottom: '1.25rem' }}>
              Users active in the last 5 minutes
            </p>
            {activeUsers.length === 0 ? (
              <div style={{ textAlign: 'center', color: '#7288AE', padding: '3rem' }}>
                No users currently online
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {activeUsers.map((u) => (
                  <div key={u._id} style={{
                    display: 'flex', alignItems: 'center', gap: '1rem',
                    padding: '0.85rem 1rem',
                    background: 'rgba(75,86,148,0.12)',
                    borderRadius: 'var(--radius)',
                    border: '1px solid rgba(114,136,174,0.15)',
                    transition: 'background 0.2s',
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(75,86,148,0.22)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'rgba(75,86,148,0.12)'}
                  >
                    {/* Online dot */}
                    <div style={{ position: 'relative', flexShrink: 0 }}>
                      <div style={{
                        width: 38, height: 38, borderRadius: '50%',
                        background: 'linear-gradient(135deg, #4B5694, #7288AE)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 700, color: '#FDFBD4', fontSize: '0.95rem',
                      }}>{u.name?.[0]?.toUpperCase()}</div>
                      <div style={{
                        position: 'absolute', bottom: 1, right: 1,
                        width: 10, height: 10, borderRadius: '50%',
                        background: '#2a9d5c',
                        border: '2px solid #111844',
                      }} />
                    </div>

                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem', color: '#EAE0CF' }}>{u.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#7288AE' }}>{u.email}</div>
                    </div>

                    <span className={`badge badge-${u.role?.name === 'admin' ? 'admin' : u.role?.name === 'moderator' ? 'mod' : 'user'}`}>
                      {u.role?.name}
                    </span>

                    <div style={{ fontSize: '0.78rem', color: '#7288AE', textAlign: 'right', minWidth: 70 }}>
                      <div style={{ color: '#2a9d5c', fontWeight: 600 }}>● Online</div>
                      <div>{timeAgo(u.lastSeen)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}