import { useState, useEffect, useRef } from 'react'
import { useAppStore } from '../store/appStore'
import { useAuth, DEFAULT_PERMS } from '../context/AuthContext'
import { translations } from '../i18n'
import { Topbar, SlidePanel, Modal, Badge } from '../components/ui'

const ROLE_OPTIONS = ['manager','employee']
const ROLE_BADGE   = { admin:'purple', manager:'blue', employee:'gray' }

const ALL_PAGES = [
  { key:'dashboard',  label:'Dashboard' },
  { key:'workflow',   label:'Workflow' },
  { key:'devices',    label:'Quản lý thiết bị' },
  { key:'documents',  label:'Tài liệu' },
  { key:'employees',  label:'Nhân viên & Hệ thống' },
  { key:'settings',   label:'Cài đặt' },
]

function AvatarEl({ emp, size='md' }) {
  const sz = size==='lg'?'w-14 h-14 text-base':size==='md'?'w-8 h-8 text-xs':'w-6 h-6 text-[10px]'
  if (emp?.avatar) return <img src={emp.avatar} alt={emp.name} className={`${sz} rounded-full object-cover flex-shrink-0`} />
  return (
    <div className={`${sz} rounded-full flex items-center justify-center font-medium flex-shrink-0`}
      style={{ background:emp?.color??'#EEEDFE', color:emp?.tc??'#534AB7' }}>
      {emp?.initials??'?'}
    </div>
  )
}

// ── Permission matrix for a position ─────────────────────────
function PermMatrix({ perms, onChange }) {
  return (
    <div className="border border-gray-100 rounded-lg overflow-hidden">
      <div className="bg-gray-50 px-3 py-2 text-[10px] font-medium text-gray-400 uppercase tracking-wider">
        Quyền truy cập
      </div>
      {ALL_PAGES.map(p => (
        <label key={p.key} className="flex items-center gap-3 px-3 py-2.5 border-t border-gray-50 cursor-pointer hover:bg-gray-50/50">
          <input type="checkbox" checked={!!perms[p.key]}
            onChange={e => onChange({ ...perms, [p.key]: e.target.checked })}
            className="w-4 h-4 rounded border-gray-300 accent-brand cursor-pointer" />
          <span className="text-sm text-gray-700">{p.label}</span>
        </label>
      ))}
    </div>
  )
}

// ── Master modal (Phòng ban / Chức vụ) ───────────────────────
function MasterModal({ open, onClose, title, items, onAdd, onRename, onDelete,
                       onUpdatePerms, placeholder, showPerms }) {
  const [newName, setNewName] = useState('')
  const [editId,  setEditId]  = useState(null)
  const [editVal, setEditVal] = useState('')
  const [permId,  setPermId]  = useState(null) // chức vụ đang xem/edit perms

  const handleAdd = () => {
    const v = newName.trim(); if (!v) return
    onAdd(v, DEFAULT_PERMS.employee)
    setNewName('')
  }
  const saveEdit = () => {
    if (editVal.trim()) onRename(editId, editVal.trim())
    setEditId(null)
  }

  if (!open) return null

  const permItem = permId ? items.find(i => i.id===permId) : null

  return (
    <Modal open={open} onClose={onClose} title={title}>
      <div className="space-y-4">
        <div className="flex gap-2">
          <input className="form-input flex-1" placeholder={placeholder}
            value={newName} onChange={e => setNewName(e.target.value)}
            onKeyDown={e => e.key==='Enter' && handleAdd()} />
          <button className="btn btn-primary gap-1.5" onClick={handleAdd}>
            <i className="ti ti-plus text-sm" aria-hidden="true" /> Thêm
          </button>
        </div>

        <div className="space-y-1.5 max-h-56 overflow-y-auto">
          {items.length===0 && <p className="text-xs text-gray-300 text-center py-6">Chưa có mục nào.</p>}
          {items.map(item => (
            <div key={item.id} className="flex items-center gap-2 px-3 py-2 border border-gray-100 rounded-lg">
              {editId===item.id ? (
                <>
                  <input className="form-input flex-1 py-0.5 text-xs" value={editVal} autoFocus
                    onChange={e => setEditVal(e.target.value)}
                    onKeyDown={e => { if(e.key==='Enter')saveEdit(); if(e.key==='Escape')setEditId(null) }} />
                  <button className="text-brand text-xs font-medium px-1 hover:underline" onClick={saveEdit}>Lưu</button>
                  <button className="text-gray-400 text-xs px-1" onClick={() => setEditId(null)}>Huỷ</button>
                </>
              ) : (
                <>
                  <div className="w-6 h-6 rounded bg-brand-light text-brand flex items-center justify-center flex-shrink-0">
                    <i className="ti ti-building text-xs" aria-hidden="true" />
                  </div>
                  <span className="text-sm flex-1">{item.name}</span>
                  {showPerms && (
                    <button className="text-xs text-brand border border-brand/30 bg-brand-light px-2 py-0.5 rounded-md hover:bg-brand hover:text-white transition-colors"
                      onClick={() => setPermId(permId===item.id ? null : item.id)}>
                      <i className="ti ti-shield text-[11px]" aria-hidden="true" /> Quyền
                    </button>
                  )}
                  <button className="text-gray-300 hover:text-brand p-1 transition-colors"
                    onClick={() => { setEditId(item.id); setEditVal(item.name) }}>
                    <i className="ti ti-pencil text-sm" aria-hidden="true" />
                  </button>
                  <button className="text-gray-300 hover:text-red-500 p-1 transition-colors" onClick={() => onDelete(item.id)}>
                    <i className="ti ti-trash text-sm" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>
          ))}
        </div>

        {/* Permission matrix for selected position */}
        {showPerms && permItem && (
          <div className="pt-2 border-t border-gray-100">
            <div className="text-xs font-medium text-gray-500 mb-2">
              Quyền cho chức vụ: <span className="text-brand">{permItem.name}</span>
            </div>
            <PermMatrix perms={permItem.permissions ?? {}}
              onChange={newPerms => onUpdatePerms(permItem.id, newPerms)} />
          </div>
        )}

        <div className="flex justify-end">
          <button className="btn" onClick={onClose}>Đóng</button>
        </div>
      </div>
    </Modal>
  )
}

// ── Employee modal ────────────────────────────────────────────
function EmployeeModal({ open, onClose, onSave, initial, deptNames, positionNames, t }) {
  const blank = {
    name:'', username:'', email:'', password:'', role:'employee',
    dept:deptNames[0]??'', role_title:positionNames[0]??'',
    color:'#EEEDFE', tc:'#534AB7', avatar:null, deviceIds:[],
  }
  const [form, setForm] = useState(blank)
  const fileRef = useRef()

  useEffect(() => {
    setForm(initial ? { ...initial, password:'' } : { ...blank, dept:deptNames[0]??'', role_title:positionNames[0]??'' })
  }, [initial?.id, open])

  const handleFile = (e) => {
    const file = e.target.files[0]; if (!file) return
    const reader = new FileReader()
    reader.onload = ev => setForm(f => ({ ...f, avatar:ev.target.result }))
    reader.readAsDataURL(file)
  }

  const handleSave = () => {
    if (!form.name.trim() || !form.username.trim()) return
    if (!initial && !form.password.trim()) return
    const initials = form.name.trim().split(' ').map(w=>w[0]).slice(-2).join('').toUpperCase()
    onSave({ ...form, initials, id:initial?.id??`e-${Date.now()}` })
    onClose()
  }

  if (!open) return null

  return (
    <Modal open={open} onClose={onClose} title={initial ? t.emp_edit_title : t.emp_new}>
      <div className="space-y-4 max-h-[72vh] overflow-y-auto pr-1">
        {/* Avatar */}
        <div className="flex items-center gap-4">
          <div className="relative cursor-pointer" onClick={() => fileRef.current.click()}>
            {form.avatar
              ? <img src={form.avatar} className="w-16 h-16 rounded-full object-cover border border-gray-200" alt="" />
              : <div className="w-16 h-16 rounded-full flex items-center justify-center text-lg font-medium border border-gray-100"
                  style={{ background:form.color, color:form.tc }}>
                  {form.name?form.name.trim().split(' ').map(w=>w[0]).slice(-2).join('').toUpperCase():'?'}
                </div>
            }
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-brand text-white flex items-center justify-center border-2 border-white">
              <i className="ti ti-camera text-[11px]" aria-hidden="true" />
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
          </div>
          <div className="text-xs text-gray-400 leading-relaxed">
            <div className="font-medium text-gray-600 mb-0.5">{t.emp_avatar}</div>
            Upload ảnh hoặc dùng avatar chữ cái
          </div>
        </div>

        {/* Thông tin */}
        <div className="text-[10px] font-medium text-gray-400 uppercase tracking-wider">Thông tin</div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-400 mb-1 block">{t.emp_name} *</label>
            <input className="form-input" value={form.name} onChange={e => setForm(f=>({...f,name:e.target.value}))} />
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">{t.emp_email}</label>
            <input className="form-input" type="email" value={form.email} onChange={e => setForm(f=>({...f,email:e.target.value}))} />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-400 mb-1 block">{t.emp_dept}</label>
            <select className="form-select" value={form.dept} onChange={e => setForm(f=>({...f,dept:e.target.value}))}>
              {deptNames.length===0
                ? <option value="">— Chưa có phòng ban —</option>
                : deptNames.map(d=><option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">{t.emp_role_title}</label>
            <select className="form-select" value={form.role_title} onChange={e => setForm(f=>({...f,role_title:e.target.value}))}>
              {positionNames.length===0
                ? <option value="">— Chưa có chức vụ —</option>
                : positionNames.map(p=><option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>

        {/* Tài khoản */}
        <div className="text-[10px] font-medium text-gray-400 uppercase tracking-wider pt-1">Tài khoản đăng nhập</div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-400 mb-1 block">{t.emp_username} *</label>
            <input className="form-input" value={form.username} onChange={e => setForm(f=>({...f,username:e.target.value}))} />
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">
              {t.emp_password}
              {initial && <span className="text-gray-300 font-normal ml-1">(để trống = giữ nguyên)</span>}
              {!initial && ' *'}
            </label>
            <input className="form-input" type="password" value={form.password}
              onChange={e => setForm(f=>({...f,password:e.target.value}))} />
          </div>
        </div>

        {/* Quyền hệ thống */}
        <div>
          <label className="text-xs text-gray-400 mb-1.5 block">{t.emp_sys_role}</label>
          <div className="flex gap-2">
            {ROLE_OPTIONS.map(r => (
              <button key={r} onClick={() => setForm(f=>({...f,role:r}))}
                className={`flex-1 py-2 rounded-lg text-xs font-medium border transition-colors ${
                  form.role===r?'bg-brand text-white border-brand':'bg-white text-gray-500 border-gray-200 hover:border-gray-300'}`}>
                {t[`role_${r}`]}
              </button>
            ))}
          </div>
          <div className="mt-1.5 text-[11px] text-gray-400">{t[`role_${form.role}_desc`]}</div>
        </div>
      </div>
      <div className="flex justify-end gap-2 pt-4 border-t border-gray-100 mt-4">
        <button className="btn" onClick={onClose}>{t.cancel}</button>
        <button className="btn btn-primary" onClick={handleSave}
          disabled={!form.name.trim()||!form.username.trim()||(!initial&&!form.password.trim())}
          style={{ opacity:(!form.name.trim()||!form.username.trim()||(!initial&&!form.password.trim()))?0.5:1 }}>
          <i className="ti ti-check" aria-hidden="true" /> {initial?t.emp_save:t.emp_add}
        </button>
      </div>
    </Modal>
  )
}

// ── Employee panel ────────────────────────────────────────────
function EmployeePanel({ emp, open, onClose, onEdit, devices, canAssign, t }) {
  if (!emp) return null
  const empDevices = devices.filter(d => emp.deviceIds?.includes(d.id))
  return (
    <SlidePanel open={open} onClose={onClose} title={emp.name}>
      <div className="flex items-center gap-3.5 p-4 bg-gray-50 rounded-xl mb-4">
        <AvatarEl emp={emp} size="lg" />
        <div className="flex-1 min-w-0">
          <div className="text-[15px] font-medium">{emp.name}</div>
          <div className="text-xs text-gray-400">{emp.role_title}{emp.role_title&&emp.dept?' · ':''}{emp.dept}</div>
          <div className="text-xs text-gray-400">{emp.email}</div>
          <div className="text-xs font-mono text-gray-300 mt-0.5">@{emp.username}</div>
          <div className="mt-1.5">
            <Badge variant={ROLE_BADGE[emp.role??'employee']}>{t[`role_${emp.role??'employee'}`]}</Badge>
          </div>
        </div>
      </div>
      <button className="btn w-full justify-center mb-5" onClick={onEdit}>
        <i className="ti ti-pencil text-sm" aria-hidden="true" /> {t.emp_edit}
      </button>
      <div className="text-sm font-medium mb-3">{t.emp_col_devices} ({empDevices.length})</div>
      {empDevices.length===0
        ? <p className="text-xs text-gray-300 py-3">{t.emp_no_device}</p>
        : empDevices.map(d => (
          <div key={d.id} className="flex justify-between items-center py-2.5 border-b border-gray-50 last:border-b-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400">
                <i className="ti ti-device-laptop text-base" aria-hidden="true" />
              </div>
              <div>
                <div className="text-[13px] font-medium">{d.name}</div>
                <div className="text-[11px] text-gray-400">{d.type} · {d.serial}</div>
              </div>
            </div>
            <div className="text-right text-xs text-gray-400">{d.assignedDate}</div>
          </div>
        ))
      }
      {canAssign && (
        <button className="btn btn-primary w-full justify-center mt-4">
          <i className="ti ti-plus" aria-hidden="true" /> {t.emp_add_device}
        </button>
      )}
    </SlidePanel>
  )
}

// ── Master tab grid ───────────────────────────────────────────
function MasterTabGrid({ items, employees, fieldKey, label }) {
  return items.length===0
    ? <div className="text-center text-xs text-gray-300 py-16 border border-dashed border-gray-200 rounded-xl">
        Chưa có {label} nào.
      </div>
    : <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {items.map(item => {
          const count = employees.filter(e => e[fieldKey]===item.name).length
          return (
            <div key={item.id} className="bg-white border border-gray-100 rounded-xl p-4 flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-brand-light text-brand flex items-center justify-center flex-shrink-0">
                <i className="ti ti-building text-base" aria-hidden="true" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium truncate">{item.name}</div>
                <div className="text-xs text-gray-400">{count} nhân viên</div>
              </div>
            </div>
          )
        })}
      </div>
}

// ── Main ──────────────────────────────────────────────────────
export default function Employees() {
  const { can, user:authUser, createUser, updateUser } = useAuth()
  const {
    employees, devices,
    departments, positions,
    addEmployee, updateEmployee, deleteEmployee,
    addDept, renameDept, deleteDept,
    addPosition, renamePosition, deletePosition, updatePosition,
    getDeptNames, getPositionNames, getPositionPerms,
    loadInitialData,
  } = useAppStore()
  const t = translations[authUser?.lang??'vi']

  const [tab,       setTab]       = useState('employees')
  const [selected,  setSelected]  = useState(null)
  const [empModal,  setEmpModal]  = useState(false)
  const [editing,   setEditing]   = useState(null)
  const [deptModal, setDeptModal] = useState(false)
  const [posModal,  setPosModal]  = useState(false)

  const isAdmin   = can.manageUsers()
  const deptNames = getDeptNames()
  const posNames  = getPositionNames()
  const emp       = selected ? employees.find(e => e.id===selected) : null

  const handleSave = async (data) => {
    if (editing) {
      await updateEmployee(data.id, data)
      // Get permissions from position master
      const posPerms = getPositionPerms(data.role_title)
      await updateUser(editing._authUserId, {
        name:data.name, username:data.username, email:data.email,
        role:data.role, dept:data.dept, initials:data.initials,
        role_title:data.role_title,
        ...(posPerms ? { permissions:posPerms } : {}),
        ...(data.password ? { password:data.password } : {}),
      })
      setSelected(data.id)
    } else {
      const emp = await addEmployee({ ...data, deviceIds:[] })
      // Get permissions from position master
      const posPerms = getPositionPerms(data.role_title)
      const authUser = await createUser({
        name:data.name, username:data.username, email:data.email,
        password:data.password, role:data.role, dept:data.dept,
        role_title:data.role_title, employeeId:emp.id,
        ...(posPerms ? { permissions:posPerms } : {}),
      })
      await updateEmployee(emp.id, { ...emp, _authUserId: authUser.id })
      await loadInitialData()
      setSelected(emp.id)
    }
  }

  const openAdd  = () => { setEditing(null); setEmpModal(true) }
  const openEdit = () => {
    if (!emp) return
    setEditing({ ...emp, _authUserId: emp._authUserId, password:'' })
    setEmpModal(true)
  }

  const TABS = [
    { key:'employees', label:`${t.emp_title} (${employees.length})` },
    ...(isAdmin ? [
      { key:'depts',     label:`Phòng ban (${departments.length})` },
      { key:'positions', label:`Chức vụ (${positions.length})` },
    ] : []),
  ]

  return (
    <>
      <Topbar title={t.emp_title} actions={
        isAdmin && tab==='employees' && (
          <button className="btn btn-primary" onClick={openAdd}>
            <i className="ti ti-plus" aria-hidden="true" /> {t.emp_add}
          </button>
        )
      } />

      <div className="p-4 md:p-6 flex-1">
        {isAdmin && (
          <div className="flex gap-1 border-b border-gray-100 mb-5">
            {TABS.map(tb => (
              <button key={tb.key} onClick={() => setTab(tb.key)}
                className={`px-3.5 py-2 text-[13px] border-b-2 -mb-px transition-colors ${
                  tab===tb.key?'text-brand border-brand font-medium':'text-gray-400 border-transparent hover:text-gray-600'}`}>
                {tb.label}
              </button>
            ))}
          </div>
        )}

        {/* Tab Nhân viên */}
        {tab==='employees' && (
          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse min-w-[620px]">
                <thead>
                  <tr className="bg-gray-50 text-[11px] text-gray-400 uppercase tracking-wide">
                    <th className="text-left px-4 py-2.5 font-medium">{t.emp_name}</th>
                    <th className="text-left px-4 py-2.5 font-medium">Username</th>
                    <th className="text-left px-4 py-2.5 font-medium">{t.emp_dept}</th>
                    <th className="text-left px-4 py-2.5 font-medium">{t.emp_role_title}</th>
                    <th className="text-left px-4 py-2.5 font-medium">{t.emp_permission}</th>
                    <th className="text-left px-4 py-2.5 font-medium">{t.emp_col_devices}</th>
                    <th className="px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody>
                  {employees.length===0 && (
                    <tr><td colSpan={7} className="px-4 py-12 text-center text-xs text-gray-300">
                      Chưa có nhân viên nào.{isAdmin&&' Nhấn "Thêm nhân viên" để bắt đầu.'}
                    </td></tr>
                  )}
                  {employees.map(e => (
                    <tr key={e.id} className="border-t border-gray-50 hover:bg-gray-50/50 cursor-pointer"
                      onClick={() => setSelected(e.id)}>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2.5">
                          <AvatarEl emp={e} size="md" />
                          <span className="font-medium text-[13px]">{e.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-xs font-mono text-gray-400">@{e.username}</td>
                      <td className="px-4 py-2.5 text-gray-500 text-xs">{e.dept}</td>
                      <td className="px-4 py-2.5 text-gray-500 text-xs">{e.role_title}</td>
                      <td className="px-4 py-2.5">
                        <Badge variant={ROLE_BADGE[e.role??'employee']}>{t[`role_${e.role??'employee'}`]}</Badge>
                      </td>
                      <td className="px-4 py-2.5">
                        <Badge variant={e.deviceIds?.length>0?'purple':'gray'}>{e.deviceIds?.length??0}</Badge>
                      </td>
                      <td className="px-4 py-2.5">
                        <div className="flex gap-1.5 justify-end">
                          <button className="btn text-xs py-0.5 px-2"
                            onClick={ev=>{ev.stopPropagation();setSelected(e.id)}}>{t.emp_detail}</button>
                          {isAdmin && (
                            <button className="flex items-center px-2 py-0.5 rounded-lg text-xs bg-red-500 text-white hover:bg-red-600 transition-colors"
                              onClick={ev=>{ev.stopPropagation();deleteEmployee(e.id)}}>
                              <i className="ti ti-x text-[11px]" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab==='depts' && isAdmin && (
          <>
            <div className="flex justify-end mb-4">
              <button className="btn btn-primary" onClick={() => setDeptModal(true)}>
                <i className="ti ti-plus" aria-hidden="true" /> Thêm phòng ban
              </button>
            </div>
            <MasterTabGrid items={departments} employees={employees} fieldKey="dept" label="phòng ban" />
          </>
        )}

        {tab==='positions' && isAdmin && (
          <>
            <div className="flex justify-end mb-4">
              <button className="btn btn-primary" onClick={() => setPosModal(true)}>
                <i className="ti ti-plus" aria-hidden="true" /> Thêm chức vụ
              </button>
            </div>
            <MasterTabGrid items={positions} employees={employees} fieldKey="role_title" label="chức vụ" />
          </>
        )}
      </div>

      <EmployeePanel emp={emp} open={!!selected} onClose={() => setSelected(null)}
        onEdit={openEdit} devices={devices} canAssign={can.assignDevice()} t={t} />

      <EmployeeModal open={empModal} onClose={() => setEmpModal(false)}
        onSave={handleSave} initial={editing} deptNames={deptNames} positionNames={posNames} t={t} />

      <MasterModal open={deptModal} onClose={() => setDeptModal(false)}
        title="Quản lý phòng ban" items={departments}
        onAdd={addDept} onRename={renameDept} onDelete={deleteDept}
        placeholder="Tên phòng ban mới..." showPerms={false} />

      <MasterModal open={posModal} onClose={() => setPosModal(false)}
        title="Quản lý chức vụ" items={positions}
        onAdd={addPosition} onRename={renamePosition}
        onDelete={deletePosition}
        onUpdatePerms={(id, perms) => updatePosition(id, { permissions: perms })}
        placeholder="Tên chức vụ mới..." showPerms={true} />
    </>
  )
}
