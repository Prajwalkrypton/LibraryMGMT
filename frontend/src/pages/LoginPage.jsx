import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
import { toast } from 'react-toastify'
import { Library, LogIn } from 'lucide-react'

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', form)
      login(data.token, data.user)
      toast.success(`Welcome back, ${data.user.name}!`)
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={authPageStyle}>
      <div style={authCardStyle}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={logoBoxStyle}>
            <Library size={32} color="white" />
          </div>
          <h1 style={{ fontSize: 28, fontWeight: 800, marginTop: 16, letterSpacing: '-0.5px' }}>
            LibraryOS
          </h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 6, fontSize: 14 }}>
            Sign in to your account
          </p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={labelStyle}>Email Address</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Password</label>
            <input
              type="password"
              required
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
              style={inputStyle}
            />
          </div>

          <div style={{ textAlign: 'right' }}>
            <Link to="/forgot-password" style={{ color: 'var(--primary-light)', fontSize: 13 }}>
              Forgot password?
            </Link>
          </div>

          <button type="submit" disabled={loading} style={btnPrimaryStyle(loading)}>
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                <span className="spin" style={{ width: 18, height: 18, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block' }} />
                Signing in...
              </span>
            ) : (
              <span style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                <LogIn size={18} /> Sign In
              </span>
            )}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', margin: '8px 0', gap: 8 }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span style={{ fontSize: 11, color: 'var(--text-muted)', textTransform: 'uppercase' }}>or bypass demo</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          <button
            type="button"
            onClick={() => {
              login('demo-bypass-token', {
                id: 'demo_user_001',
                name: 'Admin Librarian (Demo)',
                email: 'admin@library.com',
                role: 'librarian',
                memberId: 'LIB1001'
              });
              toast.success('Bypassed as Librarian Admin!');
              navigate('/dashboard');
            }}
            style={{
              width: '100%',
              background: 'rgba(99,102,241,0.15)',
              border: '1px solid var(--primary)',
              color: 'var(--primary-light)',
              borderRadius: 10,
              padding: '11px',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            ⚡ Enter as Librarian Admin
          </button>

          <button
            type="button"
            onClick={() => {
              login('demo-bypass-token', {
                id: 'demo_user_002',
                name: 'Student Member (Demo)',
                email: 'member@library.com',
                role: 'member',
                memberId: 'U1001'
              });
              toast.success('Bypassed as Student Member!');
              navigate('/dashboard');
            }}
            style={{
              width: '100%',
              background: 'rgba(14,165,233,0.15)',
              border: '1px solid var(--secondary)',
              color: 'var(--secondary)',
              borderRadius: 10,
              padding: '11px',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            👤 Enter as Student Member
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: 24, color: 'var(--text-muted)', fontSize: 14 }}>
          No account?{' '}
          <Link to="/register" style={{ color: 'var(--primary-light)', fontWeight: 600 }}>
            Create one
          </Link>
        </p>
      </div>
    </div>
  )
}

const authPageStyle = {
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: 'radial-gradient(ellipse at top, #1e1b4b 0%, var(--bg) 60%)',
  padding: '20px',
}

const authCardStyle = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border)',
  borderRadius: 20,
  padding: '40px',
  width: '100%',
  maxWidth: 420,
  boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
}

const logoBoxStyle = {
  width: 64, height: 64,
  background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
  borderRadius: 16,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: '0 8px 24px rgba(99,102,241,0.4)',
}

const labelStyle = {
  display: 'block',
  fontSize: 13,
  fontWeight: 600,
  color: 'var(--text-muted)',
  marginBottom: 6,
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
}

const inputStyle = {
  width: '100%',
  background: 'var(--bg)',
  border: '1px solid var(--border)',
  borderRadius: 10,
  padding: '12px 16px',
  color: 'var(--text)',
  fontSize: 15,
  transition: 'border-color 0.2s',
}

const btnPrimaryStyle = (loading) => ({
  width: '100%',
  background: loading
    ? 'rgba(99,102,241,0.6)'
    : 'linear-gradient(135deg, var(--primary), var(--primary-dark))',
  color: 'white',
  borderRadius: 10,
  padding: '13px',
  fontSize: 15,
  fontWeight: 600,
  cursor: loading ? 'not-allowed' : 'pointer',
  boxShadow: loading ? 'none' : '0 4px 16px rgba(99,102,241,0.4)',
  transition: 'all 0.2s',
  marginTop: 4,
})

