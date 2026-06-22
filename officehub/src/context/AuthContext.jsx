import { createContext, useContext, useState, useEffect } from 'react'
import { apiRequest, getToken, setToken } from '../lib/api'

const REMEMBER_KEY = 'officehub_remember'

export const DEFAULT_PERMS = {
  admin:    { dashboard:true, workflow:true, devices:true, documents:true, employees:true, settings:true },
  manager:  { dashboard:true, workflow:true, devices:true, documents:true, employees:false, settings:false },
  employee: { dashboard:true, workflow:true, devices:false, documents:true, employees:false, settings:false },
}

const AuthContext = createContext(null)

function normalizeUser(user) {
  if (!user) return null
  return {
    ...user,
    role_title: user.role_title ?? user.roleTitle,
    roleTitle: user.roleTitle ?? user.role_title,
    permissions: user.permissions ?? DEFAULT_PERMS[user.role] ?? DEFAULT_PERMS.employee,
  }
}

function loadRemembered() {
  try {
    const raw = localStorage.getItem(REMEMBER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch { return null }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [users, setUsers] = useState([])
  const [booting, setBooting] = useState(() => !!getToken())

  useEffect(() => {
    let cancelled = false
    async function restore() {
      const token = getToken()
      if (!token) {
        setBooting(false)
        return
      }
      try {
        const me = await apiRequest('/api/auth/me')
        if (!cancelled) setUser(normalizeUser(me))
      } catch {
        setToken(null)
        if (!cancelled) setUser(null)
      } finally {
        if (!cancelled) setBooting(false)
      }
    }
    restore()
    return () => { cancelled = true }
  }, [])

  const login = async (credential, password, remember = false) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { credential, password },
    })
    setToken(data.token)
    setUser(normalizeUser(data.user))
    if (remember) localStorage.setItem(REMEMBER_KEY, JSON.stringify({ credential: credential.trim() }))
    else localStorage.removeItem(REMEMBER_KEY)
    return true
  }

  const logout = () => {
    setToken(null)
    setUser(null)
  }

  const setLang = async (lang) => {
    setUser(u => u ? { ...u, lang } : u)
    try {
      await apiRequest('/api/auth/lang', { method: 'PATCH', body: { lang } })
    } catch {}
  }

  const createUser = async (data) => {
    const payload = {
      ...data,
      roleTitle: data.roleTitle ?? data.role_title,
      permissions: data.permissions ?? DEFAULT_PERMS[data.role] ?? DEFAULT_PERMS.employee,
    }
    delete payload.role_title
    const created = normalizeUser(await apiRequest('/api/users', { method: 'POST', body: payload }))
    setUsers(prev => [...prev, created])
    return created
  }

  const updateUser = async (id, patch) => {
    if (!id) return null
    const payload = {
      ...patch,
      roleTitle: patch.roleTitle ?? patch.role_title,
    }
    delete payload.role_title
    const updated = normalizeUser(await apiRequest(`/api/users/${id}`, { method: 'PATCH', body: payload }))
    setUsers(prev => prev.map(u => u.id === id ? updated : u))
    setUser(current => current?.id === id ? normalizeUser({ ...current, ...updated }) : current)
    return updated
  }

  const deleteUser = async (id) => {
    await apiRequest(`/api/users/${id}`, { method: 'DELETE' })
    setUsers(prev => prev.filter(u => u.id !== id))
  }

  const getPerms = () => user?.permissions ?? DEFAULT_PERMS[user?.role] ?? DEFAULT_PERMS.employee

  const canApproveStep = (step) => {
    if (!user || !step?.approver) return false
    const ap = step.approver
    if (ap.type === 'user')     return user.employeeId === ap.id
    if (ap.type === 'dept')     return user.dept === ap.dept
    if (ap.type === 'position') return user.role_title === ap.position
    if (ap.type === 'role') {
      if (ap.role === 'admin')   return user.role === 'admin'
      if (ap.role === 'manager') return ['admin','manager'].includes(user.role)
    }
    return false
  }

  const can = {
    viewDashboard:    () => !!user && (getPerms().dashboard  ?? true),
    viewWorkflow:     () => !!user && (getPerms().workflow   ?? true),
    viewDevices:      () => !!user && (getPerms().devices    ?? false),
    viewDocuments:    () => !!user && (getPerms().documents  ?? true),
    viewEmployees:    () => !!user && (getPerms().employees  ?? false),
    viewSettings:     () => !!user && (getPerms().settings   ?? false),
    manageUsers:      () => user?.role === 'admin' || getPerms().employees,
    postAnnouncement: () => user?.role === 'admin' || getPerms().settings,
    configWorkflow:   () => user?.role === 'admin' || getPerms().settings,
    assignDevice:     () => user?.role === 'admin' || getPerms().devices,
    createWorkflow:   () => !!user,
    approveStep:      (step) => canApproveStep(step),
  }

  return (
    <AuthContext.Provider value={{
      user, users, booting, login, logout, setLang,
      createUser, updateUser, deleteUser, can,
      loadRemembered, getPerms,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
