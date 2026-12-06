import { useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../api/axios'
import { toast } from 'react-toastify'
import { Library, Mail } from 'lucide-react'

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [token, setToken] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [step, setStep] = useState(1) // 1 = email, 2 = reset with token
  const [loading, setLoading] = useState(false)

  const handleForgot = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await api.post('/auth/forgot-password', { email })
      toast.success('If this email exists, check server logs for the reset token (dev mode)')
      setStep(2)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = async (e) => {
    e.preventDefault()
    if (newPassword.length < 8) return toast.error('Password must be 8+ characters')
    setLoading(true)
    try {
      await api.post('/auth/reset-password', { token, newPassword })
      toast.success('Password reset! Please login.')
      setStep(1)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={logoStyle}><Library size={28} color="white" /></div>
          <h2 style={{ fontSize: 24, fontWeight: 800, marginTop: 14 }}>Reset Password</h2>
          <p style={{ color: 'var(--text-muted)', marginTop: 6, fontSize: 13 }}>
            {step === 1 ? 'Enter your email to get a reset token' : 'Enter the token and your new password'}
          </p>
        </div>

        {step === 1 ? (
          <form onSubmit={handleForgot} style={formStyle}>
            <div>
              <label style={labelStyle}>Email</label>
              <input type="email" required value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com" style={inputStyle} />
            </div>
            <button type="submit" disabled={loading} style={btnStyle}>
              {loading ? 'Sending...' : 'Send Reset Token'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} style={formStyle}>
            <div>
              <label style={labelStyle}>Reset Token</label>
              <input type="text" required value={token}
                onChange={e => setToken(e.target.value)}
                placeholder="Paste token from server logs" style={inputStyle} />
            </div>
            <div>
              <label style={labelStyle}>New Password</label>
              <input type="password" required value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="Min. 8 characters" style={inputStyle} />
            </div>
            <button type="submit" disabled={loading} style={btnStyle}>
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}

        <p style={{ textAlign: 'center', marginTop: 20, color: 'var(--text-muted)', fontSize: 13 }}>
          <Link to="/login" style={{ color: 'var(--primary-light)' }}>← Back to Login</Link>
        </p>
      </div>
    </div>
  )
}

const pageStyle = { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'radial-gradient(ellipse at top, #1e1b4b 0%, var(--bg) 60%)', padding: 20 }
const cardStyle = { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 20, padding: '36px', width: '100%', maxWidth: 400, boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }
const logoStyle = { width: 56, height: 56, background: 'linear-gradient(135deg, var(--primary), var(--secondary))', borderRadius: 14, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }
const formStyle = { display: 'flex', flexDirection: 'column', gap: 16 }
const labelStyle = { display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }
const inputStyle = { width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 10, padding: '12px 16px', color: 'var(--text)', fontSize: 14 }
const btnStyle = { background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', color: 'white', borderRadius: 10, padding: '12px', fontSize: 14, fontWeight: 600, boxShadow: '0 4px 16px rgba(99,102,241,0.4)' }

