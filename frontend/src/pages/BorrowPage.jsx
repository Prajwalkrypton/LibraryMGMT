import { useEffect, useState } from 'react'
import api from '../api/axios'
import { toast } from 'react-toastify'
import { BookMarked, RotateCcw, AlertCircle } from 'lucide-react'
import Spinner from '../components/Spinner'

export default function BorrowPage() {
  const [borrows, setBorrows] = useState([])
  const [loading, setLoading] = useState(true)
  const [returningId, setReturningId] = useState(null)

  const fetchBorrows = async () => {
    setLoading(true)
    try {
      const { data } = await api.get('/borrow/history')
      setBorrows(data.filter(b => b.status === 'borrowed' || b.status === 'overdue'))
    } catch (err) {
      toast.error('Failed to load borrows')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchBorrows() }, [])

  const handleReturn = async (bookId) => {
    setReturningId(bookId)
    try {
      await api.patch(`/borrow/return/${bookId}`)
      toast.success('Book returned successfully!')
      fetchBorrows()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not return book')
    } finally {
      setReturningId(null)
    }
  }

  const getDaysLeft = (dueDate) => {
    const diff = Math.ceil((new Date(dueDate) - new Date()) / (1000 * 60 * 60 * 24))
    return diff
  }

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.5px' }}>📖 My Current Borrows</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: 4, fontSize: 14 }}>
          Books you currently have checked out
        </p>
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spinner size={40} /></div>
      ) : borrows.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16 }}>
          <BookMarked size={48} style={{ opacity: 0.3, margin: '0 auto 12px', display: 'block' }} />
          <p style={{ color: 'var(--text-muted)', marginBottom: 8 }}>No active borrows</p>
          <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>Go to Books to borrow something!</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {borrows.map(borrow => {
            const daysLeft = getDaysLeft(borrow.dueDate)
            const isOverdue = borrow.status === 'overdue' || daysLeft < 0
            const isUrgent = !isOverdue && daysLeft <= 2
            return (
              <div key={borrow._id} style={{
                background: 'var(--bg-card)',
                border: `1px solid ${isOverdue ? '#ef4444' : isUrgent ? '#f59e0b' : 'var(--border)'}`,
                borderRadius: 16,
                padding: 24,
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                boxShadow: isOverdue ? '0 0 0 1px rgba(239,68,68,0.2)' : 'var(--shadow)',
              }}>
                {/* Status icon */}
                <div style={{
                  width: 48, height: 48, borderRadius: 12, flexShrink: 0,
                  background: isOverdue ? 'rgba(239,68,68,0.15)' : isUrgent ? 'rgba(245,158,11,0.15)' : 'rgba(14,165,233,0.15)',
                  color: isOverdue ? '#ef4444' : isUrgent ? '#f59e0b' : 'var(--secondary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  {isOverdue ? <AlertCircle size={22} /> : <BookMarked size={22} />}
                </div>

                {/* Info */}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <h3 style={{ fontWeight: 700, fontSize: 16 }}>{borrow.book?.title || borrow.bookId}</h3>
                    <span style={{
                      fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 20,
                      background: isOverdue ? 'rgba(239,68,68,0.15)' : isUrgent ? 'rgba(245,158,11,0.15)' : 'rgba(14,165,233,0.15)',
                      color: isOverdue ? '#ef4444' : isUrgent ? '#f59e0b' : 'var(--secondary)',
                    }}>
                      {isOverdue ? '⚠ OVERDUE' : isUrgent ? `⏰ ${daysLeft} day${daysLeft !== 1 ? 's' : ''} left` : `${daysLeft} days left`}
                    </span>
                  </div>
                  <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 2 }}>by {borrow.book?.author || '—'}</p>
                  <div style={{ display: 'flex', gap: 20, marginTop: 10, fontSize: 12, color: 'var(--text-muted)' }}>
                    <span>📅 Borrowed: {new Date(borrow.borrowDate).toLocaleDateString()}</span>
                    <span>📅 Due: {new Date(borrow.dueDate).toLocaleDateString()}</span>
                    <span style={{ fontFamily: 'monospace' }}>ID: {borrow.bookId}</span>
                  </div>
                </div>

                {/* Return button */}
                <button
                  onClick={() => handleReturn(borrow.bookId)}
                  disabled={!!returningId}
                  style={{
                    background: 'linear-gradient(135deg, #10b981, #059669)',
                    color: 'white', borderRadius: 10, padding: '10px 20px',
                    fontSize: 14, fontWeight: 600,
                    display: 'flex', alignItems: 'center', gap: 8,
                    cursor: returningId ? 'not-allowed' : 'pointer',
                    opacity: returningId && returningId !== borrow.bookId ? 0.5 : 1,
                    boxShadow: '0 4px 12px rgba(16,185,129,0.3)',
                    flexShrink: 0,
                  }}
                >
                  {returningId === borrow.bookId ? (
                    <><span className="spin" style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block' }} /> Returning...</>
                  ) : (
                    <><RotateCcw size={16} /> Return</>
                  )}
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

