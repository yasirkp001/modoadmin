import { useEffect, useState } from 'react'
import apiClient from './api/client'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Products from './pages/Products'
import Collections from './pages/Collections'
import Orders from './pages/Orders'
import Contacts from './pages/Contacts'
import Security from './pages/Security'
import Reviews from './pages/Reviews'

// PrivateRoute component to protect routes requiring authentication
function PrivateRoute({ children }) {
  const location = useLocation()
  const [status, setStatus] = useState('loading')
  useEffect(() => {
    const controller = new AbortController()
    apiClient.get('/api/auth/verify', { signal: controller.signal })
      .then(({ data }) => setStatus(data?.valid ? 'active' : 'invalid'))
      .catch(error => {
        if (!controller.signal.aborted) setStatus(error.response?.status === 401 ? 'invalid' : 'error')
      })
    return () => controller.abort()
  }, [])
  if (status === 'loading') return <p role="status">Checking session…</p>
  if (status === 'error') return <button onClick={() => window.location.reload()}>Unable to verify session. Retry</button>
  if (status === 'invalid') {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }
  
  return <div className="admin-layout"><Navbar />{children}</div>
}

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-black">
        <Routes>
          {/* Public route */}
          <Route path="/login" element={<Login />} />
          
          {/* Redirect root to dashboard */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          
          {/* Private routes */}
          <Route 
            path="/dashboard" 
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/products" 
            element={
              <PrivateRoute>
                <Products />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/collections" 
            element={
              <PrivateRoute>
                <Collections />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/orders" 
            element={
              <PrivateRoute>
                <Orders />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/contacts" 
            element={
              <PrivateRoute>
                <Contacts />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/reviews" 
            element={
              <PrivateRoute>
                <Reviews />
              </PrivateRoute>
            } 
          />
          <Route path="/security" element={<PrivateRoute><Security /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

export default App
