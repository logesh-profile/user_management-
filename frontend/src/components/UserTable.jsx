import { useState } from 'react'
import userService from '../services/user.service'

export default function UserTable({ users, onRefresh }) {
  const [deletingId, setDeletingId] = useState(null)
  const [editingId,  setEditingId]  = useState(null)
  const [editRole,   setEditRole]   = useState('')
  const [error,      setError]      = useState('')

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user?')) return
    setDeletingId(id)
    try {
      await userService.deleteUser(id)
      onRefresh()
    } catch (err) {
      setError(err.response?.data?.message || 'Delete failed')
    } finally {
      setDeletingId(null)
    }
  }

  const handleRoleUpdate = async (id) => {
    try {
      await userService.updateUser(id, { roleName: editRole })
      setEditingId(null)
      onRefresh()
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed')
    }
  }

  const handleToggleActive = async (id, current) => {
    try {
      await userService.updateUser(id, { isActive: !current })
      onRefresh()
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed')
    }
  }

  return (
    <div>
      {error && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Name / Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', color: '#7288AE', padding: '2rem' }}>
                  No users found
                </td>
              </tr>
            )}
            {users.map((u, idx) => (
              <tr key={u._id}>
                <td style={{ color: '#7288AE', fontSize: '0.8rem' }}>{idx + 1}</td>

                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: '50%',
                      background: 'linear-gradient(135deg, #4B5694, #7288AE)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 700, fontSize: '0.85rem', color: '#FDFBD4', flexShrink: 0,
                    }}>
                      {u.name?.[0]?.toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.88rem', color: '#EAE0CF' }}>{u.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#7288AE' }}>{u.email}</div>
                    </div>
                  </div>
                </td>

                <td>
                  {editingId === u._id ? (
                    <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
                      <select
                        value={editRole}
                        onChange={e => setEditRole(e.target.value)}
                        style={{
                          background: 'rgba(75,86,148,0.3)',
                          border: '1px solid #7288AE',
                          borderRadius: 6,
                          color: '#EAE0CF',
                          padding: '0.3rem 0.5rem',
                          fontSize: '0.8rem',
                        }}
                      >
                        <option value="user">user</option>
                        <option value="moderator">moderator</option>
                        <option value="admin">admin</option>
                      </select>
                      <button className="btn btn-primary" style={{ padding: '0.25rem 0.6rem', fontSize: '0.78rem' }}
                        onClick={() => handleRoleUpdate(u._id)}>✓</button>
                      <button className="btn btn-ghost" style={{ padding: '0.25rem 0.6rem', fontSize: '0.78rem' }}
                        onClick={() => setEditingId(null)}>✕</button>
                    </div>
                  ) : (
                    <span
                      className={`badge badge-${u.role?.name === 'admin' ? 'admin' : u.role?.name === 'moderator' ? 'mod' : 'user'}`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => { setEditingId(u._id); setEditRole(u.role?.name || 'user') }}
                      title="Click to change role"
                    >
                      {u.role?.name}
                    </span>
                  )}
                </td>

                <td>
                  <span
                    className={`badge ${u.isActive ? 'badge-active' : 'badge-inactive'}`}
                    style={{ cursor: 'pointer' }}
                    onClick={() => handleToggleActive(u._id, u.isActive)}
                    title="Click to toggle"
                  >
                    {u.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>

                <td style={{ color: '#7288AE', fontSize: '0.8rem' }}>
                  {new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                </td>

                <td>
                  <button
                    className="btn btn-danger"
                    style={{ padding: '0.3rem 0.75rem', fontSize: '0.8rem' }}
                    onClick={() => handleDelete(u._id)}
                    disabled={deletingId === u._id}
                  >
                    {deletingId === u._id ? '...' : 'Delete'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}