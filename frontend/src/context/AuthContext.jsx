import { createContext, useContext, useState } from 'react'

const DEFAULT_USER = {
  id: 'demo_user_001',
  name: 'Admin Librarian (Demo)',
  email: 'admin@library.com',
  role: 'librarian',
  memberId: 'LIB1001'
}

const DEFAULT_TOKEN = 'demo-bypass-token'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token') || DEFAULT_TOKEN)
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('user')
      return stored ? JSON.parse(stored) : DEFAULT_USER
    } catch {
      return DEFAULT_USER
    }
  })

  const isDemo = token === DEFAULT_TOKEN

  const login = (newToken, newUser) => {
    localStorage.setItem('token', newToken)
    localStorage.setItem('user', JSON.stringify(newUser))
    setToken(newToken)
    setUser(newUser)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(DEFAULT_TOKEN)
    setUser(DEFAULT_USER)
  }

  const switchRole = () => {
    const nextRole = user?.role === 'librarian' ? 'member' : 'librarian'
    const updated = {
      id: nextRole === 'librarian' ? 'demo_user_001' : 'demo_member_001',
      email: nextRole === 'librarian' ? 'admin@library.com' : 'member@library.com',
      role: nextRole,
      name: nextRole === 'librarian' ? 'Admin Librarian (Demo)' : 'Student Member (Demo)',
      memberId: nextRole === 'librarian' ? 'LIB1001' : 'U1001'
    }
    setToken(DEFAULT_TOKEN)
    setUser(updated)
    localStorage.setItem('token', DEFAULT_TOKEN)
    localStorage.setItem('user', JSON.stringify(updated))
  }

  return (
    <AuthContext.Provider value={{ token, user, isDemo, login, logout, switchRole }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
