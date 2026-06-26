import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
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

export default function CompleteProfilePage() {
  const { user, refreshUser } = useAuth()
  const navigate = useNavigate()
  const formRef  = useRef(null)
  const pageRef  = useRef(null)

  const [form, setForm] = useState({
    age:        '',
    jobTitle:   '',
    company:    '',
    experience: '',
  })
  const [resume,  setResume]  = useState(null)
  const [error,   setError]   = useState('')
  const [loading, setLoading] = useState(false)
  const [dragOver,setDragOver]= useState(false)

  useEffect(() => {
    // If profile already complete, redirect
    if (user?.profileComplete) {
      navigate('/dashboard')
      return
    }

    const tl = gsap.timeline()
    tl.fromTo(pageRef.current,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out' }
    )
    .fromTo(formRef.current?.querySelectorAll('.field, .file-drop, .btn'),
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.4, stagger: 0.07, ease: 'power2.out' },
      '-=0.3'
    )
  }, [user])

  const handleChange = (e) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleFile = (file) => {
    if (!file) return
    const allowed = ['application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    if (!allowed.includes(file.type)) {
      setError('Only PDF, DOC, DOCX files are allowed')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setError('File size must be under 5MB')
      return
    }
    setResume(file)
    setError('')
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    handleFile(e.dataTransfer.files[0])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.age || !form.jobTitle || !form.company || form.experience === '') {
      setError('All fields are required')
      return
    }
    if (!resume) {
      setError('Please upload your resume')
      return
    }
    if (Number(form.age) < 16 || Number(form.age) > 100) {
      setError('Please enter a valid age (16–100)')
      return
    }

    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('age',        form.age)
      formData.append('jobTitle',   form.jobTitle)
      formData.append('company',    form.company)
      formData.append('experience', form.experience)
      formData.append('resume',     resume)

      await api.post('/auth/complete-profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      await refreshUser()
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0d1438 0%, #111844 60%, #1a2060 100%)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '2rem',
    }}>
      <div ref={pageRef} style={{ width: '100%', maxWidth: 580 }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{
            width: 56, height: 56,
            background: 'linear-gradient(135deg, #C05800, #713600)',
            borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.5rem', margin: '0 auto 1rem',
          }}>◉</div>
          <h1 style={{ fontSize: '1.6rem', fontWeight: 700, color: '#EAE0CF', marginBottom: '0.4rem' }}>
            Complete Your Profile
          </h1>
          <p style={{ color: '#7288AE', fontSize: '0.9rem' }}>
            Hi <strong style={{ color: '#EAE0CF' }}>{user?.name}</strong>! We need a few more details before you continue.
          </p>
        </div>

        {/* Card */}
        <div className="card" style={{
          background: 'linear-gradient(160deg, rgba(17,24,68,0.9), rgba(75,86,148,0.15))',
          border: '1px solid rgba(114,136,174,0.2)',
        }}>
          {error && <div className="alert alert-error" style={{ marginBottom: '1.25rem' }}>{error}</div>}

          <form ref={formRef} onSubmit={handleSubmit}>

            {/* Row: Age + Experience */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="field">
                <input
                  type="number" name="age" id="age" placeholder=" "
                  value={form.age} onChange={handleChange}
                  min={16} max={100} required
                />
                <label htmlFor="age">Age *</label>
              </div>
              <div className="field">
                <input
                  type="number" name="experience" id="experience" placeholder=" "
                  value={form.experience} onChange={handleChange}
                  min={0} max={60} required
                />
                <label htmlFor="experience">Years of Experience *</label>
              </div>
            </div>

            {/* Job Title dropdown */}
            <div className="field">
              <select
                name="jobTitle" id="jobTitle"
                value={form.jobTitle}
                onChange={handleChange}
                required
                style={{
                  width: '100%',
                  padding: '1rem 1rem 0.5rem',
                  background: 'rgba(75,86,148,0.15)',
                  border: '1.5px solid var(--steel-blue)',
                  borderRadius: 'var(--radius)',
                  color: form.jobTitle ? '#EAE0CF' : '#7288AE',
                  fontSize: '0.95rem',
                  outline: 'none',
                  transition: 'border-color var(--transition)',
                  appearance: 'none',
                }}
                onFocus={e => e.target.style.borderColor = '#FDFBD4'}
                onBlur={e  => e.target.style.borderColor = 'var(--steel-blue)'}
              >
                <option value="" disabled>Select your job title *</option>
                {JOB_TITLES.map(t => (
                  <option key={t} value={t} style={{ background: '#111844', color: '#EAE0CF' }}>{t}</option>
                ))}
              </select>
            </div>

            {/* Company */}
            <div className="field">
              <input
                type="text" name="company" id="company" placeholder=" "
                value={form.company} onChange={handleChange} required
              />
              <label htmlFor="company">Company Name *</label>
            </div>

            {/* Resume Upload */}
            <div
              className="file-drop"
              onDrop={handleDrop}
              onDragOver={e => { e.preventDefault(); setDragOver(true) }}
              onDragLeave={() => setDragOver(false)}
              style={{
                border: `2px dashed ${dragOver ? '#FDFBD4' : resume ? '#2a9d5c' : 'rgba(114,136,174,0.4)'}`,
                borderRadius: 'var(--radius)',
                padding: '1.5rem',
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                background: dragOver ? 'rgba(253,251,212,0.05)' : resume ? 'rgba(42,157,92,0.08)' : 'rgba(75,86,148,0.08)',
                marginBottom: '1.5rem',
              }}
              onClick={() => document.getElementById('resumeInput').click()}
            >
              <input
                id="resumeInput" type="file"
                accept=".pdf,.doc,.docx"
                style={{ display: 'none' }}
                onChange={e => handleFile(e.target.files[0])}
              />
              {resume ? (
                <>
                  <div style={{ fontSize: '1.5rem', marginBottom: '0.4rem' }}>✅</div>
                  <div style={{ color: '#2a9d5c', fontWeight: 600, fontSize: '0.9rem' }}>{resume.name}</div>
                  <div style={{ color: '#7288AE', fontSize: '0.78rem', marginTop: '0.25rem' }}>
                    {(resume.size / 1024 / 1024).toFixed(2)} MB — Click to change
                  </div>
                </>
              ) : (
                <>
                  <div style={{ fontSize: '1.5rem', marginBottom: '0.4rem' }}>📄</div>
                  <div style={{ color: '#EAE0CF', fontWeight: 600, fontSize: '0.9rem' }}>
                    Drop your resume here or click to browse
                  </div>
                  <div style={{ color: '#7288AE', fontSize: '0.78rem', marginTop: '0.25rem' }}>
                    PDF, DOC, DOCX — max 5MB *
                  </div>
                </>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              disabled={loading}
              style={{ padding: '0.9rem', fontSize: '0.95rem' }}
            >
              {loading ? 'Saving...' : 'Complete Profile & Continue'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.8rem', color: '#7288AE' }}>
          This information helps admins manage your account properly.
        </p>
      </div>
    </div>
  )
}