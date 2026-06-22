import { create } from 'zustand'
import { apiRequest, apiUrl } from '../lib/api'

export function makeStamp(action, user) {
  return {
    action, username: user.username, name: user.name,
    initials: user.initials, timestamp: new Date().toISOString(),
  }
}

export function formatStampTime(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  const p = n => String(n).padStart(2,'0')
  return `${d.getFullYear()}/${p(d.getMonth()+1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}

export const DOC_CATEGORIES = ['Quy định', 'Hướng dẫn', 'Biểu mẫu', 'Báo cáo', 'Khác']

function getInitials(name = '') {
  return name.trim().split(/\s+/).filter(Boolean).map(w => w[0]).slice(-2).join('').toUpperCase()
}

const normalizeEmployee = (e) => ({
  ...e,
  initials: e.initials ?? getInitials(e.name),
  role_title: e.role_title ?? e.roleTitle,
  roleTitle: e.roleTitle ?? e.role_title,
  deviceIds: e.deviceIds ?? [],
})

const normalizeUser = (u) => ({
  ...u,
  role_title: u.role_title ?? u.roleTitle,
  roleTitle: u.roleTitle ?? u.role_title,
})

const normalizeDocument = (d) => ({
  ...d,
  uploadedAt: d.uploadedAt ?? d.createdAt,
  url: d.url ?? (d.filePath ? apiUrl(d.filePath) : ''),
})

const normalizeActivity = (a) => ({
  ...a,
  time: a.time ?? a.createdAt,
})

const normalizeAnnouncement = (a) => ({
  ...a,
  from: a.from ?? a.createdBy?.name ?? '',
  time: a.time ?? a.createdAt,
})

function cleanTemplatePayload(t) {
  const { id, createdAt, updatedAt, workflows, ...payload } = t
  return payload
}

function attachDeviceIds(employees, devices) {
  return employees.map(emp => ({
    ...emp,
    deviceIds: devices
      .filter(d => d.assignments?.some(a => a.employeeId === emp.id || a.employee?.id === emp.id))
      .map(d => d.id),
  }))
}

export const useAppStore = create((set, get) => ({
  templates:     [],
  workflows:     [],
  devices:       [],
  employees:     [],
  announcements: [],
  departments:   [],
  positions:     [],
  activityLog:   [],
  documents:     [],
  users:         [],
  loading:       false,
  error:         null,

  loadInitialData: async () => {
    set({ loading: true, error: null })
    const endpoints = {
      templates:     '/api/workflows/templates',
      workflows:     '/api/workflows',
      devices:       '/api/devices',
      employees:     '/api/employees',
      announcements: '/api/announcements',
      departments:   '/api/departments',
      positions:     '/api/positions',
      activityLog:   '/api/activity',
      documents:     '/api/documents',
      users:         '/api/users',
    }

    const entries = await Promise.allSettled(
      Object.entries(endpoints).map(async ([key, path]) => [key, await apiRequest(path)])
    )

    const next = {}
    for (const result of entries) {
      if (result.status === 'fulfilled') next[result.value[0]] = result.value[1]
    }

    const devices = next.devices ?? get().devices
    const users = (next.users ?? get().users).map(normalizeUser)
    let employees = (next.employees ?? get().employees).map(normalizeEmployee)
    employees = attachDeviceIds(employees, devices).map(emp => {
      const linked = users.find(u => u.employeeId === emp.id || u.username === emp.username)
      return linked ? { ...emp, _authUserId: linked.id } : emp
    })

    set({
      ...next,
      devices,
      users,
      employees,
      announcements: (next.announcements ?? get().announcements).map(normalizeAnnouncement),
      documents: (next.documents ?? get().documents).map(normalizeDocument),
      activityLog: (next.activityLog ?? get().activityLog).map(normalizeActivity),
      loading: false,
      error: null,
    })
  },

  addDept: async (name) => {
    const dept = await apiRequest('/api/departments', { method: 'POST', body: { name } })
    set(s => ({ departments: [...s.departments, dept] }))
    return dept
  },
  renameDept: async (id, name) => {
    const dept = await apiRequest(`/api/departments/${id}`, { method: 'PATCH', body: { name } })
    set(s => ({ departments: s.departments.map(d => d.id!==id ? d : dept) }))
    return dept
  },
  deleteDept: async (id) => {
    await apiRequest(`/api/departments/${id}`, { method: 'DELETE' })
    set(s => ({ departments: s.departments.filter(d => d.id!==id) }))
  },
  getDeptNames: () => get().departments.map(d => d.name),

  addPosition: async (name, permissions) => {
    const pos = await apiRequest('/api/positions', { method: 'POST', body: { name, permissions: permissions ?? {} } })
    set(s => ({ positions: [...s.positions, pos] }))
    return pos
  },
  updatePosition: async (id, patch) => {
    const pos = await apiRequest(`/api/positions/${id}`, { method: 'PATCH', body: patch })
    set(s => ({ positions: s.positions.map(p => p.id!==id ? p : pos) }))
    return pos
  },
  renamePosition: async (id, name) => get().updatePosition(id, { name }),
  deletePosition: async (id) => {
    await apiRequest(`/api/positions/${id}`, { method: 'DELETE' })
    set(s => ({ positions: s.positions.filter(p => p.id!==id) }))
  },
  getPositionNames: () => get().positions.map(p => p.name),
  getPositionPerms: (name) => get().positions.find(p => p.name===name)?.permissions ?? null,

  logActivity: () => {},

  addTemplate: async (t) => {
    const tmpl = await apiRequest('/api/workflows/templates', { method: 'POST', body: cleanTemplatePayload(t) })
    set(s => ({ templates: [tmpl, ...s.templates] }))
    return tmpl
  },
  updateTemplate: async (id, p) => {
    const tmpl = await apiRequest(`/api/workflows/templates/${id}`, { method: 'PATCH', body: cleanTemplatePayload(p) })
    set(s => ({ templates: s.templates.map(t => t.id!==id ? t : tmpl) }))
    return tmpl
  },
  deleteTemplate: async (id) => {
    await apiRequest(`/api/workflows/templates/${id}`, { method: 'DELETE' })
    set(s => ({ templates: s.templates.filter(t => t.id!==id) }))
  },

  createWorkflowFromTemplate: async (templateId, title) => {
    const wf = await apiRequest('/api/workflows', { method: 'POST', body: { templateId, title } })
    set(s => ({ workflows:[wf, ...s.workflows] }))
    await get().loadActivity()
    return wf
  },

  approveWorkflow: async (id) => {
    const updated = await apiRequest(`/api/workflows/${id}/approve`, { method: 'POST' })
    set(s => ({ workflows: s.workflows.map(w => w.id!==id ? w : updated) }))
    await get().loadActivity()
    return updated
  },

  addDevice: async (d) => {
    const { id, assignedTo, assignedDate, note, ...payload } = d
    const device = await apiRequest('/api/devices', { method: 'POST', body: payload })
    set(s => ({ devices:[device, ...s.devices] }))
    return device
  },
  updateDevice: async (id, p) => {
    const device = await apiRequest(`/api/devices/${id}`, { method: 'PATCH', body: p })
    set(s => ({ devices:s.devices.map(d => d.id!==id ? d : device) }))
    return device
  },
  assignDevice: async (deviceId, empIdOrName) => {
    const emp = get().employees.find(e => e.id === empIdOrName || e.name === empIdOrName)
    if (!emp) return null
    await apiRequest(`/api/devices/${deviceId}/assign`, { method: 'POST', body: { employeeId: emp.id } })
    await get().loadInitialData()
  },

  addEmployee: async (e) => {
    const payload = {
      ...e,
      roleTitle: e.roleTitle ?? e.role_title,
    }
    delete payload.id
    delete payload.role_title
    delete payload.deviceIds
    delete payload.password
    delete payload.initials
    const emp = normalizeEmployee(await apiRequest('/api/employees', { method: 'POST', body: payload }))
    set(s => ({ employees:[emp, ...s.employees] }))
    return emp
  },
  updateEmployee: async (id, p) => {
    const payload = {
      ...p,
      roleTitle: p.roleTitle ?? p.role_title,
    }
    delete payload.id
    delete payload.role_title
    delete payload.deviceIds
    delete payload.password
    delete payload.initials
    delete payload._authUserId
    const emp = normalizeEmployee(await apiRequest(`/api/employees/${id}`, { method: 'PATCH', body: payload }))
    set(s => ({ employees:s.employees.map(e => e.id!==id ? e : { ...e, ...emp }) }))
    return emp
  },
  deleteEmployee: async (id) => {
    await apiRequest(`/api/employees/${id}`, { method: 'DELETE' })
    set(s => ({ employees:s.employees.filter(e => e.id!==id) }))
  },

  addAnnouncement: async (a) => {
    const ann = normalizeAnnouncement(await apiRequest('/api/announcements', { method: 'POST', body: a }))
    set(s => ({ announcements:[ann, ...s.announcements] }))
    await get().loadActivity()
    return ann
  },

  addDocument: async (doc) => {
    const form = new FormData()
    const files = doc.files ?? []
    files.forEach(file => form.append('files', file))
    form.append('category', doc.category ?? 'Khác')
    form.append('description', doc.description ?? '')
    const docs = await apiRequest('/api/documents', { method: 'POST', body: form })
    const normalized = docs.map(normalizeDocument)
    set(s => ({ documents:[...normalized, ...s.documents] }))
    await get().loadActivity()
    return normalized
  },
  deleteDocument: async (id) => {
    await apiRequest(`/api/documents/${id}`, { method: 'DELETE' })
    set(s => ({ documents:s.documents.filter(d => d.id!==id) }))
  },
  updateDocument: (id, patch) => set(s => ({
    documents: s.documents.map(d => d.id!==id ? d : { ...d, ...patch })
  })),

  loadActivity: async () => {
    const activityLog = (await apiRequest('/api/activity')).map(normalizeActivity)
    set({ activityLog })
  },

  getEmployeeDevices: (empId) => {
    const emp = get().employees.find(e => e.id===empId)
    if (!emp) return []
    return get().devices.filter(d => emp.deviceIds?.includes(d.id))
  },
}))
