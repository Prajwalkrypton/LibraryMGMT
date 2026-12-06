import { useEffect, useState } from 'react'
import api from '../api/axios'
import { useAuth } from '../context/AuthContext'
import { BookOpen, BookMarked, Clock, TrendingUp, Zap, Shield } from 'lucide-react'
import Spinner from '../components/Spinner'

export default function DashboardPage() {
  const { user, isDemo } = useAuth()
  const [stats, setStats] = useState(null)
  const [health, setHealth] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [booksRes, historyRes, healthRes] = await Promise.allSettled([
          api.get('/books'),
          api.get('/borrow/history'),
          api.get('/health'),
        ])
        const books = booksRes.status === 'fulfilled' ? booksRes.value.data : []
        const history = historyRes.status === 'fulfilled' ? historyRes.value.data : []

        setStats({
          totalBooks: booksRes.status === 'fulfilled' ? books.length : '—',
          activeBorrows: historyRes.status === 'fulfilled' ? history.filter(b => b.status === 'borrowed').length : '—',
          returnedBooks: historyRes.status === 'fulfilled' ? history.filter(b => b.status === 'returned').length : '—',
          overdueBooks: historyRes.status === 'fulfilled' ? history.filter(b => b.status === 'overdue').length : '—',
        })

        if (healthRes.status === 'fulfilled') {
          setHealth(healthRes.value.data)
        }
      } catch {
        setStats({ totalBooks: '—', activeBorrows: '—', returnedBooks: '—', overdueBooks: '—' })
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [user?.memberId, user?.role])

  const statCards = [
    { label: 'Total Books', value: stats?.totalBooks, icon: <BookOpen size={22} />, color: '#6366f1' },
    { label: 'Currently Borrowed', value: stats?.activeBorrows, icon: <BookMarked size={22} />, color: '#0ea5e9' },
    { label: 'Books Returned', value: stats?.returnedBooks, icon: <Clock size={22} />, color: '#10b981' },
    { label: 'Overdue', value: stats?.overdueBooks, icon: <TrendingUp size={22} />, color: '#f59e0b' },
  ]

  const servicesList = health ? [
    { name: 'API Gateway', meta: ':4000', status: health.gateway?.status || 'online' },
    ...(health.services || []).map(s => ({
      name: s.name,
      meta: `:${s.port || (s.name.includes('Auth') ? 3000 : s.name.includes('Book') ? 3001 : 3002)}${s.mongodb ? ` · DB: ${s.mongodb}` : ''}`,
      status: s.status,
    })),
    {
      name: 'Cache Layer',
      meta: health.services?.find(s => s.service === 'book-service')?.redis === 'connected' ? 'Redis :6379' : 'In-Memory Fallback',
      status: health.services?.find(s => s.service === 'book-service')?.status === 'online' ? 'online' : 'offline',
    },
  ] : [
    { name: 'API Gateway', meta: ':4000', status: 'checking' },
    { name: 'Auth Service', meta: ':3000', status: 'checking' },
    { name: 'Book Service', meta: ':3001', status: 'checking' },
    { name: 'Borrow Service', meta: ':3002', status: 'checking' },
    { name: 'Cache Layer', meta: ':6379', status: 'checking' },
  ]

  return (
    <div className="fade-in">
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 32, fontWeight: 800, letterSpacing: '-1px' }}>
          Good day, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--text-muted)', marginTop: 6, fontSize: 15 }}>
          Welcome to <strong>LibraryOS</strong> — your digital library portal
        </p>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 32 }}>
        {statCards.map(({ label, value, icon, color }) => (
          <div key={label} style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: 16,
            padding: '20px',
            display: 'flex',
            alignItems: 'center',
            gap: 16,
            boxShadow: 'var(--shadow)',
          }}>
            <div style={{
              background: `${color}22`,
              color: color,
              borderRadius: 12,
              padding: 12,
              display: 'flex',
            }}>
              {icon}
            </div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 800, color: color, lineHeight: 1.2 }}>
                {loading ? <Spinner size={22} color={color} /> : value}
              </div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500, marginTop: 2 }}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Architecture section */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
        {/* Microservices */}
        <div style={infoCard}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <div style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--primary)', borderRadius: 8, padding: 8, display: 'flex' }}>
              <Zap size={18} />
            </div>
            <span style={{ fontWeight: 700, fontSize: 16 }}>Microservices (Live Status)</span>
          </div>
          {servicesList.map(({ name, meta, status }) => {
            const isOnline = status === 'online'
            const isChecking = status === 'checking'
            const color = isOnline ? '#10b981' : isChecking ? '#94a3b8' : '#ef4444'
            const bg = isOnline ? 'rgba(16,185,129,0.15)' : isChecking ? 'rgba(148,163,184,0.15)' : 'rgba(239,68,68,0.15)'
            return (
              <div key={name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{meta}</div>
                </div>
                <span style={{ background: bg, color, fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20 }}>● {status}</span>
              </div>
            )
          })}
        </div>

        {/* Your account */}
        <div style={infoCard}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <div style={{ background: 'rgba(14,165,233,0.15)', color: 'var(--secondary)', borderRadius: 8, padding: 8, display: 'flex' }}>
              <Shield size={18} />
            </div>
            <span style={{ fontWeight: 700, fontSize: 16 }}>Your Account</span>
          </div>
          {[
            ['Name', user?.name],
            ['Email', user?.email],
            ['Member ID', user?.memberId],
            ['Role', user?.role?.toUpperCase()],
            ['Auth Mode', isDemo ? 'Demo Bypass (Full Access)' : 'Authenticated JWT'],
          ].map(([key, val]) => (
            <div key={key} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
              <span style={{ color: 'var(--text-muted)' }}>{key}</span>
              <span style={{ fontWeight: 600, color: key === 'Role' ? 'var(--primary-light)' : 'var(--text)' }}>{val}</span>
            </div>
          ))}
          <div style={{ marginTop: 16, padding: '12px', background: 'rgba(99,102,241,0.1)', borderRadius: 10, border: '1px solid rgba(99,102,241,0.2)' }}>
            <p style={{ fontSize: 12, color: 'var(--primary-light)', textAlign: 'center' }}>
              🔐 Secured with JWT Auth via API Gateway
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

const infoCard = {
  background: 'var(--bg-card)',
  border: '1px solid var(--border)',
  borderRadius: 16,
  padding: '24px',
  boxShadow: 'var(--shadow)',
}
