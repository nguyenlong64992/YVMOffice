import { useState } from 'react'
import { useAppStore } from '../store/appStore'
import { useAuth } from '../context/AuthContext'
import { Topbar, Modal, MetricCard, Badge } from '../components/ui'

const STATUS_BADGE = {
  assigned:    { variant: 'purple', label: 'Cấp phát' },
  available:   { variant: 'green',  label: 'Khả dụng' },
  maintenance: { variant: 'red',    label: 'Bảo trì' },
}

export default function Devices() {
  const { can } = useAuth()
  const { devices, employees, addDevice, assignDevice } = useAppStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [assignTarget, setAssignTarget] = useState(null)
  const [employeeId, setEmployeeId] = useState('')
  const [filter, setFilter] = useState({ type: '', status: '' })
  const [form, setForm] = useState({ name: '', brand: '', type: 'Laptop', serial: '', note: '' })

  const assignedCount  = devices.filter(d => d.status === 'assigned').length
  const availableCount = devices.filter(d => d.status === 'available').length

  const filtered = devices.filter(d =>
    (!filter.type   || d.type   === filter.type) &&
    (!filter.status || d.status === filter.status)
  )

  const handleAdd = () => {
    if (!form.name.trim() || !form.serial.trim()) return
    addDevice({
      name: form.name, brand: form.brand, type: form.type,
      serial: form.serial, status: 'available',
      assignedTo: null, assignedDate: null,
    })
    setModalOpen(false)
    setForm({ name: '', brand: '', type: 'Laptop', serial: '', note: '' })
  }

  const openAssign = (device) => {
    setAssignTarget(device)
    setEmployeeId(employees[0]?.id ?? '')
  }

  const handleAssign = async () => {
    if (!assignTarget || !employeeId) return
    await assignDevice(assignTarget.id, employeeId)
    setAssignTarget(null)
    setEmployeeId('')
  }

  return (
    <>
      <Topbar
        title="Quản lý thiết bị"
        subtitle="Theo dõi & cấp phát tài sản công ty"
        actions={can.assignDevice() && (
          <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <i className="ti ti-plus" aria-hidden="true" /> Thêm thiết bị
          </button>
        )}
      />

      <div className="p-6 flex-1">
        <div className="grid grid-cols-3 gap-3 mb-5">
          <MetricCard label="Tổng thiết bị" value={devices.length} />
          <MetricCard label="Đang cấp phát" value={assignedCount} valueColor="text-brand" />
          <MetricCard label="Khả dụng" value={availableCount} valueColor="text-green-700" />
        </div>

        <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 flex justify-between items-center">
            <span className="text-sm font-medium">Danh sách thiết bị</span>
            <div className="flex gap-2">
              <select className="form-select w-auto text-xs py-1 px-2" value={filter.type} onChange={e => setFilter(p => ({ ...p, type: e.target.value }))}>
                <option value="">Tất cả loại</option>
                {['Laptop','Màn hình','Điện thoại','Tablet','Phụ kiện'].map(t => <option key={t}>{t}</option>)}
              </select>
              <select className="form-select w-auto text-xs py-1 px-2" value={filter.status} onChange={e => setFilter(p => ({ ...p, status: e.target.value }))}>
                <option value="">Tất cả trạng thái</option>
                <option value="assigned">Đang cấp phát</option>
                <option value="available">Khả dụng</option>
                <option value="maintenance">Bảo trì</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto"><table className="w-full text-sm border-collapse min-w-[600px]">
            <thead>
              <tr className="bg-gray-50 text-[11px] text-gray-400 uppercase tracking-wide">
                <th className="text-left px-4 py-2.5 font-medium">Thiết bị</th>
                <th className="text-left px-4 py-2.5 font-medium">Loại</th>
                <th className="text-left px-4 py-2.5 font-medium">Serial</th>
                <th className="text-left px-4 py-2.5 font-medium">Trạng thái</th>
                <th className="text-left px-4 py-2.5 font-medium">Cấp phát cho</th>
                <th className="text-left px-4 py-2.5 font-medium">Ngày cấp</th>
                <th className="px-4 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {filtered.map(d => {
                const s = STATUS_BADGE[d.status] ?? STATUS_BADGE.available
                return (
                  <tr key={d.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                    <td className="px-4 py-2.5">
                      <div className="font-medium text-[13px]">{d.name}</div>
                      <div className="text-[11px] text-gray-400">{d.brand}</div>
                    </td>
                    <td className="px-4 py-2.5"><Badge variant="gray">{d.type}</Badge></td>
                    <td className="px-4 py-2.5 text-xs text-gray-400 font-mono">{d.serial}</td>
                    <td className="px-4 py-2.5"><Badge variant={s.variant}>{s.label}</Badge></td>
                    <td className="px-4 py-2.5 text-[13px]">
                      {d.assignedTo
                        ? <div className="flex items-center gap-1.5">
                            <div className="w-5 h-5 rounded-full bg-brand-light text-brand text-[9px] flex items-center justify-center font-medium">
                              {d.assignedTo.split(' ').slice(-1)[0][0]}
                            </div>
                            {d.assignedTo}
                          </div>
                        : <span className="text-gray-300">—</span>}
                    </td>
                    <td className="px-4 py-2.5 text-xs text-gray-400">{d.assignedDate ?? '—'}</td>
                    <td className="px-4 py-2.5">
                      {d.status === 'available' && can.assignDevice() && (
                        <button className="btn text-xs py-0.5 px-2" onClick={() => openAssign(d)}>Cấp phát</button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table></div>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Thêm thiết bị mới">
        <div className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Tên thiết bị</label>
              <input className="form-input" placeholder='Vd: MacBook Pro M3 14"' value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Thương hiệu</label>
              <input className="form-input" placeholder="Apple, Dell, Lenovo..." value={form.brand} onChange={e => setForm(p => ({ ...p, brand: e.target.value }))} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Loại</label>
              <select className="form-select" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                {['Laptop','Màn hình','Điện thoại','Tablet','Phụ kiện'].map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Số serial</label>
              <input className="form-input" placeholder="Serial number..." value={form.serial} onChange={e => setForm(p => ({ ...p, serial: e.target.value }))} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button className="btn" onClick={() => setModalOpen(false)}>Huỷ</button>
            <button className="btn btn-primary" onClick={handleAdd}><i className="ti ti-plus" aria-hidden="true" /> Thêm thiết bị</button>
          </div>
        </div>
      </Modal>

      <Modal open={!!assignTarget} onClose={() => setAssignTarget(null)} title="Cấp phát thiết bị">
        <div className="space-y-4">
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Thiết bị</label>
            <div className="text-sm font-medium">{assignTarget?.name}</div>
            <div className="text-xs text-gray-400">{assignTarget?.serial}</div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Nhân viên</label>
            <select className="form-select" value={employeeId} onChange={e => setEmployeeId(e.target.value)}>
              {employees.length===0
                ? <option value="">Chưa có nhân viên</option>
                : employees.map(emp => <option key={emp.id} value={emp.id}>{emp.name} - {emp.dept}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button className="btn" onClick={() => setAssignTarget(null)}>Huỷ</button>
            <button className="btn btn-primary" disabled={!employeeId}
              style={{ opacity:employeeId?1:0.5 }} onClick={handleAssign}>
              <i className="ti ti-check" aria-hidden="true" /> Cấp phát
            </button>
          </div>
        </div>
      </Modal>
    </>
  )
}
