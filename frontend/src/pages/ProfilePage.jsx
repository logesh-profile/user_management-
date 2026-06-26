import { useState, useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useAuth } from '../context/AuthContext'
import api from '../services/api'

const JOB_TITLES = [
  'Software Developer', 'Frontend Developer', 'Backend Developer',
  'Full Stack Developer', 'UI/UX Designer', 'Product Manager',
  'Project Manager', 'Data Analyst', 'Data Scientist', 'DevOps Engineer',
  'QA Engineer', 'Business Analyst', 'HR Manager', 'Marketing Manager',
  'Sales Manager', 'Graphic Designer', 'Content Writer', 'Other',
]

export default function ProfilePage() {
  const { user, refreshUser } = useAuth()
  const [tab,      setTab]      = useState('profile')
  const [form,     setForm]     = useState({ name: '', avatar: '', age: '', jobTitle: '', company: '', experience: '' })
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const [resume,   setResume]   = useState(null)
  const [loading,  setLoading]  = useState(false)
  const [skelLoad, setSkelLoad] = useState(true)
  const [success,  setSuccess]  = useState('')
  const [error,    setError]    = useState('')
  const [dragOver, setDragOver] = useState(false)
  const pageRef = useRef(null)
  const formRef = useRef(null)

  useEffect(() => {
    if (user) {
      setForm({
        name:       user.name       || '',
        avatar:     user.avatar     || '',
        age:        user.age        || '',
        jobTitle:   user.jobTitle   || '',
        company:    user.company    || '',
        experience: user.experience !== null && user.experience !== undefined ? user.experience : '',
      })
      setSkelLoad(false)
    }
  }, [user])

  useEffect(() => {
    gsap.fromTo(pageRef.current,
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.5, ease: 'power2.out' }
    )
  }, [])

  useEffect(() => {
    if (formRef.current) {
      gsap.fromTo(formRef.current,
        { opacity: 0, x: 16 },
        { opacity: 1, x: 0, duration: 0.3, ease: 'power2.out' }
      )
    }
  }, [tab])

  const handleFile = (file) => {
    if (!file) return
    const allowed = ['application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    if (!allowed.includes(file.type)) { setError('Only PDF, DOC, DOCX allowed'); return }
    if (file.size > 5 * 1024 * 1024)  { setError('File must be under 5MB'); return }
    setResume(file)
    setError('')
  }

  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    setLoading(true); setError(''); setSuccess('')
    try {
      const formData = new FormData()
      formData.append('name',       form.name)
      formData.append('avatar',     form.avatar)
      formData.append('age',        form.age)
      formData.append('jobTitle',   form.jobTitle)
      formData.append('company',    form.company)
      formData.append('experience', form.experience)
      if (resume) formData.append('resume', resume)

      await api.put('/users/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      await refreshUser()
      setSuccess('Profile updated successfully!')
      setResume(null)
    } catch (err) {
      setError(err.response?.data?.message || 'Update failed')
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordChange = async (e) => {
    e.preventDefault()
    if (passForm.newPassword !== passForm.confirm) { setError('Passwords do not match'); return }
    setLoading(true); setError(''); setSuccess('')
    try {
      await api.put('/users/change-password', {
        currentPassword: passForm.currentPassword,
        newPassword:     passForm.newPassword,
      })
      setSuccess('Password changed successfully!')
      setPassForm({ currentPassword: '', newPassword: '', confirm: '' })
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to change password')
    } finally {
      setLoading(false)
    }
  }

  const TABS = [
    { key: 'profile',  label: 'Edit Profile' },
    { key: 'password', label: 'Change Password' },
  ]

  if (skelLoad) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', maxWidth: 600 }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton" style={{ height: 48, borderRadius: 8 }} />
        ))}
      </div>
    )
  }

  return (
    <div ref={pageRef}>
      <h1 className="page-heading">My Profile</h1>
      <p className="page-subheading">Manage your personal and professional information</p>

      <div style={{ display: 'grid', gridTemplateColumns: '260px 1fr', gap: '1.5rem', alignItems: 'start' }}>

        {/* Left: avatar card */}
        <div className="card" style={{ background: 'linear-gradient(160deg, rgba(17,24,68,0.9), rgba(75,86,148,0.2))', textAlign: 'center' }}>
          <div style={{
            width: 80, height: 80, borderRadius: '50%',
            background: 'linear-gradient(135deg, #C05800, #713600)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '2rem', fontWeight: 700, color: '#FDFBD4',
            margin: '0 auto 1rem',
            border: '3px solid rgba(192,88,0,0.35)',
          }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div style={{ fontWeight: 700, fontSize: '1rem', color: '#EAE0CF', marginBottom: '0.25rem' }}>{user?.name}</div>
          <div style={{ fontSize: '0.8rem', color: '#7288AE', marginBottom: '0.5rem' }}>{user?.email}</div>
          {user?.jobTitle && (
            <div style={{ fontSize: '0.82rem', color: '#C05800', marginBottom: '0.25rem' }}>{user.jobTitle}</div>
          )}
          {user?.company && (
            <div style={{ fontSize: '0.78rem', color: '#7288AE', marginBottom: '0.75rem' }}>{user.company}</div>
          )}
          <span className={`badge badge-${user?.role?.name === 'admin' ? 'admin' : user?.role?.name === 'moderator' ? 'mod' : 'user'}`}>
            {user?.role?.name}
          </span>

          {/* Profile complete status */}
          <div style={{ marginTop: '1rem', padding: '0.6rem', borderRadius: 6, background: user?.profileComplete ? 'rgba(42,157,92,0.1)' : 'rgba(192,88,0,0.1)', border: `1px solid ${user?.profileComplete ? 'rgba(42,157,92,0.3)' : 'rgba(192,88,0,0.3)'}` }}>
            <div style={{ fontSize: '0.75rem', color: user?.profileComplete ? '#7efbb3' : '#ffb07a', fontWeight: 600 }}>
              {user?.profileComplete ? '✓ Profile Complete' : '⚠ Profile Incomplete'}
            </div>
          </div>

          {/* Resume */}
          {user?.resume?.url && (
            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(114,136,174,0.15)' }}>
              <div style={{ fontSize: '0.75rem', color: '#7288AE', marginBottom: '0.4rem' }}>Current Resume</div>
              <a href={user.resume.url} target="_blank" rel="noopener noreferrer"
                className="btn btn-ghost"
                style={{ fontSize: '0.78rem', padding: '0.35rem 0.75rem', textDecoration: 'none', display: 'inline-flex' }}>
                ↓ Download
              </a>
            </div>
          )}

          <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(114,136,174,0.15)' }}>
            <div style={{ fontSize: '0.75rem', color: '#7288AE', marginBottom: '0.25rem' }}>Member since</div>
            <div style={{ fontSize: '0.85rem', color: '#EAE0CF' }}>
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—'}
            </div>
          </div>
        </div>

        {/* Right: form */}
        <div className="card" style={{ background: 'linear-gradient(160deg, rgba(17,24,68,0.8), rgba(75,86,148,0.12))' }}>
          {/* Tabs */}
          <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '1.75rem', borderBottom: '1px solid rgba(114,136,174,0.15)' }}>
            {TABS.map(t => (
              <button key={t.key} onClick={() => { setTab(t.key); setError(''); setSuccess('') }} style={{
                background: 'none', border: 'none',
                padding: '0.6rem 1rem', fontSize: '0.88rem',
                fontWeight: tab === t.key ? 600 : 400,
                color: tab === t.key ? '#EAE0CF' : '#7288AE',
                borderBottom: tab === t.key ? '2px solid #C05800' : '2px solid transparent',
                marginBottom: '-1px', cursor: 'pointer', transition: 'all 0.2s',
                fontFamily: 'Space Grotesk, sans-serif',
              }}>{t.label}</button>
            ))}
          </div>

          {success && <div className="alert alert-success">{success}</div>}
          {error   && <div className="alert alert-error">{error}</div>}

          <div ref={formRef}>
            {tab === 'profile' && (
              <form onSubmit={handleProfileUpdate}>
                {/* Basic info */}
                <div style={{ fontSize: '0.75rem', color: '#7288AE', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '0.75rem' }}>
                  Basic Info
                </div>
                <div className="field">
                  <input type="text" id="p-name" name="name" placeholder=" "
                    value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required />
                  <label htmlFor="p-name">Full name *</label>
                </div>
                <div className="field">
                  <input type="email" id="p-email" placeholder=" " value={user?.email || ''} disabled
                    style={{ opacity: 0.5, cursor: 'not-allowed' }} />
                  <label htmlFor="p-email">Email (cannot change)</label>
                </div>

                {/* Professional info */}
                <div style={{ fontSize: '0.75rem', color: '#7288AE', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '1.25rem 0 0.75rem' }}>
                  Professional Info
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="field">
                    <input type="number" id="p-age" placeholder=" " min={16} max={100}
                      value={form.age} onChange={e => setForm(f => ({ ...f, age: e.target.value }))} />
                    <label htmlFor="p-age">Age</label>
                  </div>
                  <div className="field">
                    <input type="number" id="p-exp" placeholder=" " min={0} max={60}
                      value={form.experience} onChange={e => setForm(f => ({ ...f, experience: e.target.value }))} />
                    <label htmlFor="p-exp">Years of Experience</label>
                  </div>
                </div>
                <div className="field">
                  <select id="p-job" value={form.jobTitle} onChange={e => setForm(f => ({ ...f, jobTitle: e.target.value }))}
                    style={{
                      width: '100%', padding: '1rem 1rem 0.5rem',
                      background: 'rgba(75,86,148,0.15)',
                      border: '1.5px solid var(--steel-blue)',
                      borderRadius: 'var(--radius)', color: form.jobTitle ? '#EAE0CF' : '#7288AE',
                      fontSize: '0.95rem', outline: 'none', appearance: 'none',
                    }}
                    onFocus={e => e.target.style.borderColor = '#FDFBD4'}
                    onBlur={e  => e.target.style.borderColor = 'var(--steel-blue)'}
                  >
                    <option value="">Select job title</option>
                    {JOB_TITLES.map(t => (
                      <option key={t} value={t} style={{ background: '#111844', color: '#EAE0CF' }}>{t}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <input type="text" id="p-company" placeholder=" "
                    value={form.company} onChange={e => setForm(f => ({ ...f, company: e.target.value }))} />
                  <label htmlFor="p-company">Company Name</label>
                </div>

                {/* Resume upload */}
                <div style={{ fontSize: '0.75rem', color: '#7288AE', letterSpacing: '0.08em', textTransform: 'uppercase', margin: '1.25rem 0 0.75rem' }}>
                  Resume {user?.resume?.url ? '(optional — replaces current)' : ''}
                </div>
                <div
                  onDrop={e => { e.preventDefault(); setDragOver(false); handleFile(e.dataTransfer.files[0]) }}
                  onDragOver={e => { e.preventDefault(); setDragOver(true) }}
                  onDragLeave={() => setDragOver(false)}
                  onClick={() => document.getElementById('resumeInputProfile').click()}
                  style={{
                    border: `2px dashed ${dragOver ? '#FDFBD4' : resume ? '#2a9d5c' : 'rgba(114,136,174,0.35)'}`,
                    borderRadius: 'var(--radius)', padding: '1.25rem',
                    textAlign: 'center', cursor: 'pointer',
                    background: resume ? 'rgba(42,157,92,0.06)' : 'rgba(75,86,148,0.06)',
                    transition: 'all 0.25s', marginBottom: '1.5rem',
                  }}
                >
                  <input id="resumeInputProfile" type="file" accept=".pdf,.doc,.docx"
                    style={{ display: 'none' }}
                    onChange={e => handleFile(e.target.files[0])} />
                  {resume ? (
                    <>
                      <div style={{ fontSize: '1.2rem', marginBottom: '0.3rem' }}>✅</div>
                      <div style={{ color: '#2a9d5c', fontWeight: 600, fontSize: '0.88rem' }}>{resume.name}</div>
                      <div style={{ color: '#7288AE', fontSize: '0.75rem' }}>Click to change</div>
                    </>
                  ) : (
                    <>
                      <div style={{ fontSize: '1.2rem', marginBottom: '0.3rem' }}>📄</div>
                      <div style={{ color: '#EAE0CF', fontSize: '0.88rem' }}>
                        {user?.resume?.url ? 'Drop new resume to replace' : 'Drop resume or click to browse'}
                      </div>
                      <div style={{ color: '#7288AE', fontSize: '0.75rem', marginTop: '0.2rem' }}>PDF, DOC, DOCX — max 5MB</div>
                    </>
                  )}
                </div>

                <button type="submit" className="btn btn-primary" disabled={loading}>
                  {loading ? 'Saving...' : 'Save Changes'}
                </button>
              </form>
            )}

            {tab === 'password' && (
              <form onSubmit={handlePasswordChange} style={{ maxWidth: 420 }}>
                <div className="field">
                  <input type="password" id="cur-pass" placeholder=" "
                    value={passForm.currentPassword}
                    onChange={e => setPassForm(f => ({ ...f, currentPassword: e.target.value }))} required />
                  <label htmlFor="cur-pass">Current password</label>
                </div>
                <div className="field">
                  <input type="password" id="new-pass" placeholder=" " minLength={6}
                    value={passForm.newPassword}
                    onChange={e => setPassForm(f => ({ ...f, newPassword: e.target.value }))} required />
                  <label htmlFor="new-pass">New password</label>
                </div>
                <div className="field">
                  <input type="password" id="conf-pass" placeholder=" "
                    value={passForm.confirm}
                    onChange={e => setPassForm(f => ({ ...f, confirm: e.target.value }))} required />
                  <label htmlFor="conf-pass">Confirm new password</label>
                </div>
                <button type="submit" className="btn btn-warning" disabled={loading}>
                  {loading ? 'Updating...' : 'Update Password'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}