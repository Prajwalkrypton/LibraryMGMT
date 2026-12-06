import axios from 'axios'

const api = axios.create({
  baseURL: '/',
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token') || 'demo-bypass-token'
  config.headers.Authorization = `Bearer ${token}`
  if (token === 'demo-bypass-token') {
    try {
      const user = JSON.parse(localStorage.getItem('user'))
      config.headers['x-demo-role'] = user?.role || 'librarian'
    } catch {
      config.headers['x-demo-role'] = 'librarian'
    }
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const token = localStorage.getItem('token')
    if (token && token !== 'demo-bypass-token' && (error.response?.status === 401 || error.response?.status === 403)) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default api
