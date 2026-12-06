import { useEffect, useState } from 'react'
import api from '../api/axios'
import { toast } from 'react-toastify'
import { Plus, Edit2, Trash2, Users, AlertTriangle, BookOpen, X, Save } from 'lucide-react'
import Spinner from '../components/Spinner'

export default function LibrarianDashboard() {
  const [books, setBooks] = useState([])
  const [allBorrows, setAllBorrows] = useState([])
  const [overdue, setOverdue] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('books')
  const [showAddModal, setShowAddModal] = useState(false)
  const [editBook, setEditBook] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  const fetchAll = async () => {
    setLoading(true)
    try {
      const [booksRes, borrowsRes, overdueRes] = await Promise.all([
        api.get('/books'),
        api.get('/borrow/all'),
        api.get('/borrow/overdue'),
      ])
      setBooks(booksRes.data)
      setAllBorrows(borrowsRes.data)
      setOverdue(overdueRes.data)
    } catch (err) {
      toast.error('Failed to load librarian data')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAll() }, [])

  const handleDelete = async (bookId) => {
    if (!window.confirm(`Delete book ${bookId}?`)) return
    setDeletingId(bookId)
    try {
      await api.delete(`/books/${bookId}`)
      toast.success('Book deleted')
      fetchAll()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed')
    } finally {
      setDeletingId(null)
    }
  }

  const tabs = [
    { id: 'books', label: `📚 Books (${books.length})` },
    { id: 'borrows', label: `📋 All Borrows (${allBorrows.length})` },
    { id: 'overdue', label: `⚠ Overdue (${overdue.length})` },
  ]

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.5px' }}>⚙ Librarian Panel</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: 4, fontSize: 14 }}>Manage books, borrows, and overdue tracking</p>
        </div>
        {activeTab === 'books' && (
          <button onClick={() => setShowAddModal(true)} style={addBtnStyle}>
            <Plus size={18} /> Add Book
          </button>
        )}
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Total Books', value: books.length, color: '#6366f1', icon: <BookOpen size={18} /> },
          { label: 'Active Borrows', value: allBorrows.filter(b => b.status === 'borrowed').length, color: '#0ea5e9', icon: <Users size={18} /> },
          { label: 'Overdue', value: overdue.length, color: '#ef4444', icon: <AlertTriangle size={18} /> },
        ].map(({ label, value, color, icon }) => (
          <div key={label} style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 14, padding: 18, display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{ background: `${color}22`, color, borderRadius: 10, padding: 10, display: 'flex' }}>{icon}</div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 800, color }}>{loading ? '—' : value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
            padding: '9px 18px', borderRadius: 10, fontSize: 13, fontWeight: 600,
            background: activeTab === t.id ? 'var(--primary)' : 'var(--bg-card)',
            color: activeTab === t.id ? 'white' : 'var(--text-muted)',
            border: `1px solid ${activeTab === t.id ? 'var(--primary)' : 'var(--border)'}`,
            cursor: 'pointer',
          }}>{t.label}</button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}><Spinner size={40} /></div>
      ) : (
        <>
          {activeTab === 'books' && (
            <BooksTable books={books} onEdit={setEditBook} onDelete={handleDelete} deletingId={deletingId} />
          )}
          {activeTab === 'borrows' && (
            <BorrowsTable borrows={allBorrows} />
          )}
          {activeTab === 'overdue' && (
            <OverdueTable overdue={overdue} />
          )}
        </>
      )}

      {showAddModal && <BookFormModal title="Add New Book" onClose={() => setShowAddModal(false)} onSaved={fetchAll} />}
      {editBook && <BookFormModal title="Edit Book" book={editBook} onClose={() => setEditBook(null)} onSaved={fetchAll} />}
    </div>
  )
}

function BooksTable({ books, onEdit, onDelete, deletingId }) {
  if (books.length === 0) return (
    <div style={{ textAlign: 'center', padding: 60, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, color: 'var(--text-muted)' }}>No books in the library.</div>
  )
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>
            {['ID', 'Title', 'Author', 'Genre', 'Year', 'Copies', 'Actions'].map(h => (
              <th key={h} style={th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {books.map((book, i) => (
            <tr key={book.bookId} style={{ borderBottom: i < books.length - 1 ? '1px solid var(--border)' : 'none' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <td style={{ ...td, fontFamily: 'monospace', fontSize: 12 }}>{book.bookId}</td>
              <td style={{ ...td, fontWeight: 600 }}>{book.title}</td>
              <td style={td}>{book.author}</td>
              <td style={td}><span style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--primary-light)', fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 20 }}>{book.genre || '—'}</span></td>
              <td style={td}>{book.publishedYear || '—'}</td>
              <td style={td}>
                <span style={{ background: book.availableCopies > 0 ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)', color: book.availableCopies > 0 ? '#10b981' : '#ef4444', fontSize: 12, fontWeight: 700, padding: '2px 10px', borderRadius: 20 }}>
                  {book.availableCopies}
                </span>
              </td>
              <td style={td}>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => onEdit(book)} style={editBtn}>
                    <Edit2 size={14} />
                  </button>
                  <button onClick={() => onDelete(book.bookId)} disabled={!!deletingId} style={deleteBtn(deletingId === book.bookId)}>
                    {deletingId === book.bookId ? '...' : <Trash2 size={14} />}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function BorrowsTable({ borrows }) {
  const statusColors = { borrowed: '#0ea5e9', returned: '#10b981', overdue: '#ef4444' }
  return (
    <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16, overflow: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border)', background: 'var(--bg)' }}>
            {['Member ID', 'Book Title', 'Book ID', 'Borrow Date', 'Due Date', 'Return Date', 'Status'].map(h => (
              <th key={h} style={th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {borrows.map((b, i) => (
            <tr key={b._id} style={{ borderBottom: i < borrows.length - 1 ? '1px solid var(--border)' : 'none' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.03)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <td style={{ ...td, fontFamily: 'monospace', fontSize: 12 }}>{b.memberId}</td>
              <td style={{ ...td, fontWeight: 600 }}>{b.book?.title || '—'}</td>
              <td style={{ ...td, fontFamily: 'monospace', fontSize: 12 }}>{b.bookId}</td>
              <td style={td}>{new Date(b.borrowDate).toLocaleDateString()}</td>
              <td style={td}>{new Date(b.dueDate).toLocaleDateString()}</td>
              <td style={td}>{b.returnDate ? new Date(b.returnDate).toLocaleDateString() : '—'}</td>
              <td style={td}>
                <span style={{ background: `${statusColors[b.status] || '#6366f1'}22`, color: statusColors[b.status] || '#6366f1', fontSize: 12, fontWeight: 700, padding: '3px 10px', borderRadius: 20, textTransform: 'capitalize' }}>
                  {b.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {borrows.length === 0 && <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>No borrow records found.</div>}
    </div>
  )
}

function OverdueTable({ overdue }) {
  if (overdue.length === 0) return (
    <div style={{ textAlign: 'center', padding: 60, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 16 }}>
      <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
      <p style={{ color: 'var(--text-muted)' }}>No overdue books! Great.</p>
    </div>
  )
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {overdue.map(b => (
        <div key={b._id} style={{ background: 'var(--bg-card)', border: '1px solid #ef4444', borderRadius: 14, padding: '18px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <AlertTriangle size={16} color="#ef4444" />
              <span style={{ fontWeight: 700, fontSize: 15 }}>{b.book?.title || b.bookId}</span>
              <span style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 20 }}>OVERDUE</span>
            </div>
            <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Member: <strong style={{ color: 'var(--text)', fontFamily: 'monospace' }}>{b.memberId}</strong>
              {' · '}Due: <strong style={{ color: '#ef4444' }}>{new Date(b.dueDate).toLocaleDateString()}</strong>
              {' · '}By {b.book?.author}
            </div>
          </div>
          <span style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', fontSize: 12, fontWeight: 700, padding: '6px 14px', borderRadius: 10, whiteSpace: 'nowrap' }}>
            {Math.abs(Math.ceil((new Date(b.dueDate) - new Date()) / (1000 * 60 * 60 * 24)))} days overdue
          </span>
        </div>
      ))}
    </div>
  )
}

function BookFormModal({ title, book, onClose, onSaved }) {
  const isEdit = !!book
  const [form, setForm] = useState({
    title: book?.title || '',
    author: book?.author || '',
    isbn: book?.isbn || '',
    genre: book?.genre || '',
    publishedYear: book?.publishedYear || '',
    description: book?.description || '',
    availableCopies: book?.availableCopies ?? 1,
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (isEdit) {
        await api.patch(`/books/${book.bookId}`, form)
        toast.success('Book updated!')
      } else {
        await api.post('/books', form)
        toast.success('Book added!')
      }
      onSaved()
      onClose()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed')
    } finally {
      setLoading(false)
    }
  }

  const fields = [
    { key: 'title', label: 'Title *', type: 'text', required: true },
    { key: 'author', label: 'Author *', type: 'text', required: true },
    { key: 'isbn', label: 'ISBN', type: 'text', required: false },
    { key: 'genre', label: 'Genre', type: 'text', required: false },
    { key: 'publishedYear', label: 'Published Year', type: 'number', required: false },
    { key: 'availableCopies', label: 'Available Copies *', type: 'number', required: true },
  ]

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 20, padding: 32, maxWidth: 540, width: '100%', maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 20px 60px rgba(0,0,0,0.6)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ fontSize: 20, fontWeight: 800 }}>{title}</h2>
          <button onClick={onClose} style={{ background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}><X size={20} /></button>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          {fields.map(({ key, label, type, required }) => (
            <div key={key} style={{ gridColumn: key === 'description' || key === 'title' ? '1 / -1' : 'auto' }}>
              <label style={labelStyle}>{label}</label>
              <input type={type} required={required} value={form[key]}
                onChange={e => setForm({ ...form, [key]: e.target.value })}
                style={inputStyle} />
            </div>
          ))}
          <div style={{ gridColumn: '1 / -1' }}>
            <label style={labelStyle}>Description</label>
            <textarea value={form.description}
              onChange={e => setForm({ ...form, description: e.target.value })}
              rows={3}
              style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
          <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 12 }}>
            <button type="button" onClick={onClose} style={{ flex: 1, background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text-muted)', borderRadius: 10, padding: '12px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
              Cancel
            </button>
            <button type="submit" disabled={loading} style={{ flex: 1, background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', color: 'white', borderRadius: 10, padding: '12px', fontSize: 14, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 4px 16px rgba(99,102,241,0.3)' }}>
              {loading ? 'Saving...' : <><Save size={16} /> {isEdit ? 'Update Book' : 'Add Book'}</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

const addBtnStyle = { background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', color: 'white', borderRadius: 10, padding: '10px 20px', fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', boxShadow: '0 4px 14px rgba(99,102,241,0.3)' }
const th = { padding: '14px 20px', textAlign: 'left', fontSize: 11, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap' }
const td = { padding: '14px 20px', fontSize: 13, verticalAlign: 'middle' }
const editBtn = { background: 'rgba(14,165,233,0.15)', color: 'var(--secondary)', borderRadius: 8, padding: '7px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center' }
const deleteBtn = (loading) => ({ background: loading ? 'rgba(239,68,68,0.05)' : 'rgba(239,68,68,0.15)', color: '#ef4444', borderRadius: 8, padding: '7px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', opacity: loading ? 0.6 : 1 })
const labelStyle = { display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }
const inputStyle = { width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 14px', color: 'var(--text)', fontSize: 14 }

