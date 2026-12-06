import { useEffect, useState } from 'react'
import api from '../api/axios'
import { toast } from 'react-toastify'
import { useAuth } from '../context/AuthContext'
import { Search, BookOpen, BookMarked, Info, X } from 'lucide-react'
import Spinner from '../components/Spinner'

export default function BooksPage() {
  const { user } = useAuth()
  const [books, setBooks] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState({ title: '', author: '', genre: '' })
  const [borrowingId, setBorrowingId] = useState(null)
  const [selectedBook, setSelectedBook] = useState(null)

  const fetchBooks = async (q = {}) => {
    setLoading(true)
    try {
      const hasQuery = Object.values(q).some(v => v.trim())
      let res
      if (hasQuery) {
        const params = new URLSearchParams()
        if (q.title) params.set('title', q.title)
        if (q.author) params.set('author', q.author)
        if (q.genre) params.set('genre', q.genre)
        res = await api.get(`/books/search?${params}`)
      } else {
        res = await api.get('/books')
      }
      setBooks(res.data)
    } catch (err) {
      if (err.response?.status === 404) setBooks([])
      else toast.error('Failed to load books')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchBooks() }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    fetchBooks(search)
  }

  const handleBorrow = async (bookId) => {
    setBorrowingId(bookId)
    try {
      await api.post('/borrow/borrow', { bookId })
      toast.success('Book borrowed successfully! Due in 14 days.')
      fetchBooks(search)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not borrow')
    } finally {
      setBorrowingId(null)
    }
  }

  return (
    <div className="fade-in">
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.5px' }}>📚 Book Catalog</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: 4, fontSize: 14 }}>
          Browse and borrow from our library collection
        </p>
      </div>

      {/* Search bar */}
      <form onSubmit={handleSearch} style={{
        background: 'var(--bg-card)', border: '1px solid var(--border)',
        borderRadius: 16, padding: 20, marginBottom: 24,
        display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end',
      }}>
        {[
          { key: 'title', label: 'Title', placeholder: 'Search title...' },
          { key: 'author', label: 'Author', placeholder: 'Search author...' },
          { key: 'genre', label: 'Genre', placeholder: 'Search genre...' },
        ].map(({ key, label, placeholder }) => (
          <div key={key} style={{ flex: '1 1 180px' }}>
            <label style={labelStyle}>{label}</label>
            <input
              type="text"
              value={search[key]}
              onChange={e => setSearch({ ...search, [key]: e.target.value })}
              placeholder={placeholder}
              style={inputStyle}
            />
          </div>
        ))}
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="submit" style={searchBtnStyle}>
            <Search size={16} /> Search
          </button>
          <button type="button" onClick={() => { setSearch({ title: '', author: '', genre: '' }); fetchBooks() }} style={clearBtnStyle}>
            <X size={16} />
          </button>
        </div>
      </form>

      {/* Count */}
      <div style={{ marginBottom: 16, color: 'var(--text-muted)', fontSize: 13 }}>
        {!loading && `${books.length} book${books.length !== 1 ? 's' : ''} found`}
      </div>

      {/* Books grid */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: 60 }}>
          <Spinner size={40} />
        </div>
      ) : books.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text-muted)' }}>
          <BookOpen size={48} style={{ opacity: 0.3, margin: '0 auto 12px' }} />
          <p>No books found</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {books.map(book => (
            <BookCard
              key={book.bookId}
              book={book}
              onBorrow={handleBorrow}
              onInfo={setSelectedBook}
              borrowingId={borrowingId}
              userRole={user?.role}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      {selectedBook && (
        <BookModal book={selectedBook} onClose={() => setSelectedBook(null)} onBorrow={handleBorrow} borrowingId={borrowingId} />
      )}
    </div>
  )
}

function BookCard({ book, onBorrow, onInfo, borrowingId, userRole }) {
  const available = book.availableCopies > 0
  const isBorrowing = borrowingId === book.bookId

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 16,
      padding: 20,
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
      transition: 'transform 0.2s, border-color 0.2s',
      cursor: 'pointer',
    }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.borderColor = 'var(--primary)' }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.borderColor = 'var(--border)' }}
    >
      {/* Genre badge + copies */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--primary-light)', fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20 }}>
          {book.genre || 'General'}
        </span>
        <span style={{
          fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20,
          background: available ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
          color: available ? '#10b981' : '#ef4444',
        }}>
          {available ? `${book.availableCopies} available` : 'Unavailable'}
        </span>
      </div>

      {/* Title & author */}
      <div>
        <h3 style={{ fontWeight: 700, fontSize: 15, lineHeight: 1.4, marginBottom: 4 }}>{book.title}</h3>
        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>by {book.author}</p>
      </div>

      {book.publishedYear && (
        <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>Published {book.publishedYear}</p>
      )}

      {/* ID */}
      <p style={{ fontFamily: 'monospace', fontSize: 11, color: 'var(--border)', background: 'var(--bg)', borderRadius: 6, padding: '4px 8px', display: 'inline-block' }}>
        ID: {book.bookId}
      </p>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 8, marginTop: 'auto' }}>
        <button onClick={() => onInfo(book)} style={infoBtn}>
          <Info size={14} /> Details
        </button>
        {available && (
          <button onClick={() => onBorrow(book.bookId)} disabled={!!borrowingId} style={borrowBtn(isBorrowing)}>
            {isBorrowing ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span className="spin" style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block' }} />
                Borrowing...
              </span>
            ) : (
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <BookMarked size={14} /> Borrow
              </span>
            )}
          </button>
        )}
      </div>
    </div>
  )
}

function BookModal({ book, onClose, onBorrow, borrowingId }) {
  const isBorrowing = borrowingId === book.bookId
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 20, padding: 32, maxWidth: 480, width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.6)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
          <span style={{ background: 'rgba(99,102,241,0.15)', color: 'var(--primary-light)', fontSize: 12, fontWeight: 700, padding: '4px 12px', borderRadius: 20 }}>{book.genre || 'General'}</span>
          <button onClick={onClose} style={{ background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex' }}><X size={20} /></button>
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>{book.title}</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: 20 }}>by {book.author}</p>
        {book.description && <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text-muted)', marginBottom: 20 }}>{book.description}</p>}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 24 }}>
          {[
            ['Book ID', book.bookId],
            ['ISBN', book.isbn || '—'],
            ['Year', book.publishedYear || '—'],
            ['Available', `${book.availableCopies} copies`],
          ].map(([k, v]) => (
            <div key={k} style={{ background: 'var(--bg)', borderRadius: 10, padding: '10px 14px' }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>{k}</div>
              <div style={{ fontWeight: 600, fontSize: 14, fontFamily: k === 'Book ID' || k === 'ISBN' ? 'monospace' : 'inherit' }}>{v}</div>
            </div>
          ))}
        </div>
        {book.availableCopies > 0 && (
          <button onClick={() => { onBorrow(book.bookId); onClose() }} disabled={!!borrowingId} style={{ ...borrowBtn(isBorrowing), width: '100%', justifyContent: 'center' }}>
            <BookMarked size={16} /> Borrow this Book
          </button>
        )}
      </div>
    </div>
  )
}

const labelStyle = { display: 'block', fontSize: 12, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.5px' }
const inputStyle = { width: '100%', background: 'var(--bg)', border: '1px solid var(--border)', borderRadius: 8, padding: '10px 14px', color: 'var(--text)', fontSize: 14 }
const searchBtnStyle = { background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', color: 'white', borderRadius: 8, padding: '10px 18px', fontSize: 14, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap', boxShadow: '0 4px 12px rgba(99,102,241,0.3)' }
const clearBtnStyle = { background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text-muted)', borderRadius: 8, padding: '10px 12px', display: 'flex', alignItems: 'center' }
const infoBtn = { flex: 1, background: 'var(--bg)', border: '1px solid var(--border)', color: 'var(--text-muted)', borderRadius: 8, padding: '8px 12px', fontSize: 13, fontWeight: 500, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: 'pointer' }
const borrowBtn = (loading) => ({ flex: 1, background: loading ? 'rgba(99,102,241,0.6)' : 'linear-gradient(135deg, var(--primary), var(--primary-dark))', color: 'white', borderRadius: 8, padding: '8px 12px', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: loading ? 'not-allowed' : 'pointer', boxShadow: loading ? 'none' : '0 3px 10px rgba(99,102,241,0.3)' })

