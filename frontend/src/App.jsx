import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { AuthProvider, useAuth } from './context/AuthContext'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import DashboardPage from './pages/DashboardPage'
import BooksPage from './pages/BooksPage'
import BorrowPage from './pages/BorrowPage'
import HistoryPage from './pages/HistoryPage'
import LibrarianDashboard from './pages/LibrarianDashboard'
import Layout from './components/Layout'

function LibrarianRoute({ children }) {
  const { user } = useAuth()
  if (user?.role !== 'librarian') return <Navigate to="/dashboard" replace />
  return children
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/" element={<Layout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="books" element={<BooksPage />} />
        <Route path="borrow" element={<BorrowPage />} />
        <Route path="history" element={<HistoryPage />} />
        <Route path="librarian" element={<LibrarianRoute><LibrarianDashboard /></LibrarianRoute>} />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          theme="dark"
        />
      </BrowserRouter>
    </AuthProvider>
  )
}
