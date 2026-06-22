import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { useAppStore } from './store/appStore'
import AppLayout from './components/layout/AppLayout'
import Login     from './pages/Login'
import Dashboard from './pages/Dashboard'
import Workflow  from './pages/Workflow'
import Devices   from './pages/Devices'
import Employees from './pages/Employees'
import Settings   from './pages/Settings'
import Documents  from './pages/Documents'

function RequireAuth({ children }) {
  const { user, booting } = useAuth()
  if (booting) return <div className="min-h-screen grid place-items-center text-sm text-gray-400">Đang tải...</div>
  return user ? children : <Navigate to="/login" replace />
}

function AppRoutes() {
  const { user } = useAuth()
  const loadInitialData = useAppStore(s => s.loadInitialData)

  useEffect(() => {
    if (user) loadInitialData()
  }, [user?.id, loadInitialData])

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route element={<RequireAuth><AppLayout /></RequireAuth>}>
        <Route path="/"          element={<Dashboard />} />
        <Route path="/workflow"  element={<Workflow />} />
        <Route path="/devices"   element={<Devices />} />
        <Route path="/employees" element={<Employees />} />
        <Route path="/documents" element={<Documents />} />
        <Route path="/settings"  element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}
