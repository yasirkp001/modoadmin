import axios from 'axios'

// All request paths already include /api.
const API_URL = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '').replace(/\/api$/, '')

// Export so components can build full image URLs
export const getImageUrl = (path) => {
  if (!path) return null
  if (path.startsWith('http')) return path
  return API_URL ? API_URL + path : '/images/' + path.replace(/^\/+/, '')
}

const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'X-Modo-Admin': '1',
  },
})

// Remove the legacy browser token when upgrading to HttpOnly sessions.
localStorage.removeItem('adminToken')

// Add response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname !== '/login') {
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export default apiClient
