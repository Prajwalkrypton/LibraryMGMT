import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { BookOpen, Home, BookMarked, Clock, Settings, LogOut, LogIn, Library } from 'lucide-react'
import { useState } from 'react'

export default function Layout() {
  const { user, isDemo, logout, switchRole } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const navItems = [
    { to: '/dashboard', icon: <Home size={20} />, label: 'Dashboard' },
    { to: '/books', icon: <BookOpen size={20} />, label: 'Browse Books' },
    { to: '/borrow', icon: <BookMarked size={20} />, label: 'My Borrows' },
    { to: '/history', icon: <Clock size={20} />, label: 'History' },
    ...(user?.role === 'librarian' ? [
      { to: '/librarian', icon: <Settings size={20} />, label: 'Librarian Panel' }
    ] : [])
  ]

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
            zIndex: 40, display: 'none'
          }}
          className="mobile-overlay"
        />
      )}

      {/* Sidebar */}
      <aside style={{
        width: 260,
        background: 'var(--bg-card)',
        borderRight: '1px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        position: 'fixed',
        top: 0, left: 0, bottom: 0,
        zIndex: 50,
        transition: 'transform 0.3s ease',
      }}>
        {/* Logo */}
        <div style={{
          padding: '24px 20px',
          borderBottom: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          gap: 12
        }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            borderRadius: 10,
            padding: 8,
            display: 'flex'
          }}>
            <Library size={22} color="white" />
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: 18, letterSpacing: '-0.5px' }}>LibraryOS</div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', fontWeight: 500 }}>Microservices Edition</div>
          </div>
        </div>

        {/* User pill */}
        <div style={{
          margin: '16px 16px 8px',
          background: 'var(--bg-card2)',
          borderRadius: 10,
          padding: '12px 16px',
          border: '1px solid var(--border)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36, height: 36,
              background: 'linear-gradient(135deg, var(--primary), var(--primary-light))',
              borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 700, fontSize: 15, color: 'white', flexShrink: 0
            }}>
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div style={{ overflow: 'hidden', flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{user?.name}</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                <span style={{
                  background: user?.role === 'librarian'
                    ? 'rgba(99,102,241,0.2)' : 'rgba(14,165,233,0.2)',
                  color: user?.role === 'librarian' ? 'var(--primary-light)' : 'var(--secondary)',
                  fontSize: 10, fontWeight: 700, padding: '1px 7px',
                  borderRadius: 20, textTransform: 'uppercase', letterSpacing: '0.5px'
                }}>{user?.role}</span>
                <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{user?.memberId}</span>
              </div>
            </div>
          </div>
          {isDemo && (
            <button
              onClick={switchRole}
              style={{
                marginTop: 10,
                width: '100%',
                padding: '6px 10px',
                borderRadius: 6,
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid var(--border)',
                color: 'var(--text-muted)',
                fontSize: 11,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6
              }}
              title="Toggle between Member and Librarian demo roles"
            >
              🔄 Switch to {user?.role === 'librarian' ? 'Member' : 'Librarian'} Role
            </button>
          )}
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          {navItems.map(({ to, icon, label }) => (
            <NavLink
              key={to}
              to={to}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 14px',
                borderRadius: 10,
                fontWeight: isActive ? 600 : 400,
                fontSize: 14,
                color: isActive ? 'var(--text)' : 'var(--text-muted)',
                background: isActive
                  ? 'linear-gradient(90deg, rgba(99,102,241,0.2), rgba(14,165,233,0.1))'
                  : 'transparent',
                borderLeft: isActive ? '3px solid var(--primary)' : '3px solid transparent',
                transition: 'all 0.2s',
              })}
              onMouseEnter={e => {
                if (!e.currentTarget.style.borderLeft.includes('var(--primary)')) {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.05)'
                }
              }}
              onMouseLeave={e => {
                if (!e.currentTarget.style.borderLeft.includes('var(--primary)')) {
                  e.currentTarget.style.background = 'transparent'
                }
              }}
            >
              {icon}
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Auth action */}
        <div style={{ padding: '16px 12px', borderTop: '1px solid var(--border)' }}>
          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '10px 14px',
              borderRadius: 10,
              color: isDemo ? 'var(--primary-light)' : '#ef4444',
              background: 'transparent',
              fontSize: 14, fontWeight: 500,
              transition: 'background 0.2s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = isDemo ? 'rgba(99,102,241,0.1)' : 'rgba(239,68,68,0.1)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            {isDemo ? <LogIn size={20} /> : <LogOut size={20} />}
            {isDemo ? 'Sign In / Switch Account' : 'Sign Out'}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{
        marginLeft: 260,
        flex: 1,
        minHeight: '100vh',
        background: 'var(--bg)',
      }}>
        <div style={{ padding: '32px', maxWidth: 1200 }}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
