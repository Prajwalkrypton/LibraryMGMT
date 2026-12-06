import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api/axios'
import { toast } from 'react-toastify'
import { Library, UserPlus } from 'lucide-react'

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'member' })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters')
      return
    }
    setLoading(true)
    try {
      const { data } = await api.post('/auth/register', form)
      toast.success('Account created! Please log in.')
      navigate('/login')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={authPageStyle}>
      <div style={authCardStyle}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={logoBoxStyle}>
            <Library size={32} color="white" />
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800, marginTop: 16 }}>Create Account</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 6, fontSize: 14 }}>
            Join LibraryOS today
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={labelStyle}>Full Name</label>
            <input type="text" required value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
              placeholder="John Doe" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Email Address</label>
            <input type="email" required value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Password</label>
            <input type="password" required value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              placeholder="Min. 8 characters" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Role</label>
            <select value={form.role}
              onChange={e => setForm({ ...form, role: e.target.value })}
              style={{ ...inputStyle, appearance: 'none' }}>
              <option value="member">Member</option>
              <option value="librarian">Librarian</option>
            </select>
          </div>

          <button type="submit" disabled={loading} style={btnStyle(loading)}>
            {loading ? 'Creating...' : (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                <UserPlus size={18} /> Create Account
              </span>
            )}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, color: 'var(--text-muted)', fontSize: 14 }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary-light)', fontWeight: 600 }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}

const authPageStyle = {
  minHeight: '100vh',
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  background: 'radial-gradient(ellipse at top, #1e1b4b 0%, var(--bg) 60%)',
  padding: '20px',
}
const authCardStyle = {
  background: 'var(--bg-card)', border: '1px solid var(--border)',
  borderRadius: 20, padding: '40px', width: '100%', maxWidth: 420,
  boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
}
const logoBoxStyle = {
  width: 64, height: 64,
  background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
  borderRadius: 16, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  boxShadow: '0 8px 24px rgba(99,102,241,0.4)',
}
const labelStyle = {
  display: 'block', fontSize: 13, fontWeight: 600, color: 'var(--text-muted)',
  marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px',
}
const inputStyle = {
  width: '100%', background: 'var(--bg)', border: '1px solid var(--border)',
  borderRadius: 10, padding: '12px 16px', color: 'var(--text)', fontSize: 15,
}
const btnStyle = (loading) => ({
  width: '100%',
  background: loading ? 'rgba(99,102,241,0.6)' : 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
  color: 'white', borderRadius: 10, padding: '13px', fontSize: 15, fontWeight: 600,
  cursor: loading ? 'not-allowed' : 'pointer',
  boxShadow: loading ? 'none' : '0 4px 16px rgba(99,102,241,0.4)', marginTop: 4,
})

