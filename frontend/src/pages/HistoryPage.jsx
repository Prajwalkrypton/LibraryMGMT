import { useEffect, useState } from 'react'
import api from '../api/axios'
import { toast } from 'react-toastify'
import { Clock, CheckCircle, AlertCircle, BookOpen } from 'lucide-react'
import Spinner from '../components/Spinner'

export default function HistoryPage() {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await api.get('/borrow/history')
        setHistory(data)
      } catch (err) {
        toast.error('Failed to load history')
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [])

  const filtered = filter === 'all' ? history : history.filter(b => b.status === filter)

  const statusConfig = {
    borrowed: { label: 'Borrowed', color: '#0ea5e9', bg: 'rgba(14,165,233,0.15)', icon: <BookOpen size={14} /> },
    returned: { label: 'Returned', color: '#10b981', bg: 'rgba(16,185,129,0.15)', icon: <CheckCircle size={14} /> },
    overdue: { label: 'Overdue', color: '#ef4444', bg: 'rgba(239,68,68,0.15)', icon: <AlertCircle size={14} /> },
  }

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.5px' }}>📋 Borrow History</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: 4, fontSize: 14 }}>
          Complete record of your borrowings
        </p>
      </div>

      {/* Filter tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        {['all', 'borrowed', 'returned', 'overdue'].map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            padding: '8px 18px', borderRadius: 20, fontSize: 13, fontWeight: 600,
            background: filter === f ? 'var(--primary)' : 'var(--bg-card)',
            color: filter === f ? 'white' : 'var(--text-muted)',
            border: `1px solid ${filter === f ? 'var(--primary)' : 'var(--border)'}`,
            cursor: 'pointer', textTransform: 'capitalize',
          }}>
            {f === 'all' ? `All (${history.length})` : `${f} (${history.filter(b => b.status === f).length})`}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spinner size={40} /></div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16 }}>
          <Clock size={48} style={{ opacity: 0.3, margin: '0 auto 12px', display: 'block' }} />
          <p style={{ color: 'var(--text-muted)' }}>No records found</p>
        </div>
      ) : (
        <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>
                {['Book Title', 'Author', 'Book ID', 'Borrow Date', 'Due Date', 'Return Date', 'Status'].map(h => (
                  <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((borrow, i) => {
                const cfg = statusConfig[borrow.status] || statusConfig.borrowed
                return (
                  <tr key={borrow._id} style={{ borderBottom: i < filtered.length - 1 ? '1px solid var(--border)' : 'none', transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                    <td style={td}><span style={{ fontWeight: 600 }}>{borrow.book?.title || '—'}</span></td>
                    <td style={td}>{borrow.book?.author || '—'}</td>
                    <td style={{ ...td, fontFamily: 'monospace', fontSize: 12 }}>{borrow.bookId}</td>
                    <td style={td}>{new Date(borrow.borrowDate).toLocaleDateString()}</td>
                    <td style={td}>{new Date(borrow.dueDate).toLocaleDateString()}</td>
                    <td style={td}>{borrow.returnDate ? new Date(borrow.returnDate).toLocaleDateString() : '—'}</td>
                    <td style={td}>
                      <span style={{ background: cfg.bg, color: cfg.color, fontSize: 12, fontWeight: 700, padding: '4px 12px', borderRadius: 20, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                        {cfg.icon} {cfg.label}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

const td = { padding: '14px 20px', fontSize: 13, verticalAlign: 'middle', color: 'var(--text)' }

