import { useState, useEffect } from 'react'
import { useAppStore } from '../store/appStore'
import { useAuth } from '../context/AuthContext'
import { translations } from '../i18n'
import { Topbar, Modal } from '../components/ui'

const ICONS = ['ti-shopping-cart','ti-calendar-off','ti-receipt','ti-users','ti-briefcase','ti-file-text','ti-tools','ti-truck']

// ── Approver Picker ───────────────────────────────────────────
function ApproverPicker({ value, onChange, employees, depts, positions, t }) {
  const type = value?.type ?? 'role'

  const setType = (newType) => {
    if (newType === 'role')     onChange({ type:'role',     role:'manager', display: t.approver_any_manager })
    if (newType === 'dept')     onChange({ type:'dept',     dept:'',        display:'' })
    if (newType === 'position') onChange({ type:'position', position:'',    display:'' })
    if (newType === 'user')     onChange({ type:'user',     id:'',          name:'', initials:'' })
  }

  return (
    <div className="flex gap-2 flex-wrap items-center">
      <select className="form-select w-auto text-xs py-1 px-2" value={type} onChange={e => setType(e.target.value)}>
        <option value="role">{t.approver_by_role}</option>
        <option value="dept">{t.approver_by_dept}</option>
        <option value="position">Theo chức vụ</option>
        <option value="user">{t.approver_specific}</option>
      </select>

      {type === 'role' && (
        <select className="form-select w-auto text-xs py-1 px-2"
          value={value?.role ?? 'manager'}
          onChange={e => onChange({ type:'role', role:e.target.value, display: e.target.value==='admin' ? t.approver_admin : t.approver_any_manager })}>
          <option value="manager">{t.approver_any_manager}</option>
          <option value="admin">{t.approver_admin}</option>
        </select>
      )}

      {type === 'dept' && (
        <>
          <select className="form-select w-auto text-xs py-1 px-2"
            value={value?.dept ?? ''}
            onChange={e => onChange({ type:'dept', dept:e.target.value, display:e.target.value })}>
            <option value="">{t.approver_select_dept}</option>
            {depts.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
          {value?.dept && (
            <span className="text-[11px] text-gray-400 italic">
              → {employees.filter(e => e.dept===value.dept).map(e => e.name).join(', ') || 'Chưa có nhân viên'}
            </span>
          )}
        </>
      )}

      {type === 'position' && (
        <>
          <select className="form-select w-auto text-xs py-1 px-2"
            value={value?.position ?? ''}
            onChange={e => onChange({ type:'position', position:e.target.value, display:e.target.value })}>
            <option value="">Chọn chức vụ...</option>
            {(positions??[]).map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          {value?.position && (
            <span className="text-[11px] text-gray-400 italic">
              → {employees.filter(e => e.role_title===value.position).map(e => e.name).join(', ') || 'Chưa có nhân viên'}
            </span>
          )}
        </>
      )}

      {type === 'user' && (
        <select className="form-select w-auto text-xs py-1 px-2"
          value={value?.id ?? ''}
          onChange={e => {
            const emp = employees.find(em => em.id===e.target.value)
            if (emp) onChange({ type:'user', id:emp.id, name:emp.name, initials:emp.initials })
          }}>
          <option value="">{t.approver_select}</option>
          {employees.map(em => <option key={em.id} value={em.id}>{em.name} — {em.dept}</option>)}
        </select>
      )}
    </div>
  )
}

// ── Follower Picker ───────────────────────────────────────────
function FollowerPicker({ value=[], onChange, employees, depts }) {
  const [filterDept, setFilterDept] = useState('')
  const shown = filterDept ? employees.filter(e => e.dept===filterDept) : employees

  const toggle = (emp) => {
    const exists = value.find(f => f.id===emp.id)
    onChange(exists ? value.filter(f => f.id!==emp.id) : [...value, { id:emp.id, name:emp.name, initials:emp.initials }])
  }

  const toggleDept = () => {
    const deptEmps = employees.filter(e => e.dept===filterDept)
    const allSelected = deptEmps.every(e => value.find(f => f.id===e.id))
    if (allSelected) onChange(value.filter(f => !deptEmps.find(e => e.id===f.id)))
    else {
      const toAdd = deptEmps.filter(e => !value.find(f => f.id===e.id)).map(e => ({ id:e.id, name:e.name, initials:e.initials }))
      onChange([...value, ...toAdd])
    }
  }

  return (
    <div>
      <div className="flex gap-2 mb-2 flex-wrap items-center">
        <select className="form-select w-auto text-xs py-1 px-2" value={filterDept} onChange={e => setFilterDept(e.target.value)}>
          <option value="">Tất cả phòng ban</option>
          {depts.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
        {filterDept && (
          <button className="text-xs text-brand underline" onClick={toggleDept}>Chọn/bỏ cả phòng</button>
        )}
      </div>
      {employees.length===0
        ? <p className="text-xs text-gray-300 py-2">Chưa có nhân viên nào.</p>
        : <div className="flex flex-wrap gap-1.5">
            {shown.map(emp => {
              const active = value.find(f => f.id===emp.id)
              return (
                <button key={emp.id} onClick={() => toggle(emp)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs border transition-colors ${
                    active ? 'bg-brand-light text-brand border-brand' : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'}`}>
                  <div className="w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-medium"
                    style={{ background:emp.color??'#EEEDFE', color:emp.tc??'#534AB7' }}>{emp.initials}</div>
                  {emp.name}
                  {active && <i className="ti ti-check text-[10px]" />}
                </button>
              )
            })}
          </div>
      }
    </div>
  )
}

// ── Template Modal ────────────────────────────────────────────
function TemplateModal({ open, onClose, onSave, employees, depts, positions, t, initial }) {
  const blank = { name:'', description:'', icon:'ti-file-text', steps:[], followers:[] }
  const [form, setForm] = useState(initial ?? blank)

  // sync when editing changes
  useEffect(() => { setForm(initial ?? blank) }, [initial?.id])

  const addStep    = () => setForm(f => ({ ...f, steps:[...f.steps, { id:`s${Date.now()}`, label:'', approver:{ type:'role', role:'manager', display:t.approver_any_manager } }] }))
  const removeStep = (id) => setForm(f => ({ ...f, steps:f.steps.filter(s => s.id!==id) }))
  const updateStep = (id, patch) => setForm(f => ({ ...f, steps:f.steps.map(s => s.id!==id ? s : { ...s, ...patch }) }))

  const handleSave = () => {
    if (!form.name.trim() || form.steps.length===0) return
    onSave({ ...form, id: form.id ?? `tmpl-${Date.now()}`, createdAt: form.createdAt ?? new Date().toLocaleDateString('vi-VN') })
    onClose()
  }

  if (!open) return null

  return (
    <Modal open={open} onClose={onClose} title={initial ? 'Chỉnh sửa template' : t.set_add_tmpl}>
      <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <label className="text-xs text-gray-400 mb-1 block">Tên quy trình *</label>
            <input className="form-input" value={form.name} onChange={e => setForm(f=>({...f,name:e.target.value}))} />
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Icon</label>
            <select className="form-select" value={form.icon} onChange={e => setForm(f=>({...f,icon:e.target.value}))}>
              {ICONS.map(ic => <option key={ic} value={ic}>{ic.replace('ti-','')}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className="text-xs text-gray-400 mb-1 block">Mô tả</label>
          <input className="form-input" value={form.description} onChange={e => setForm(f=>({...f,description:e.target.value}))} />
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-xs text-gray-400 font-medium">{t.set_steps}</label>
            <button className="btn text-xs py-0.5 px-2" onClick={addStep}>
              <i className="ti ti-plus text-[11px]" /> {t.set_add_step}
            </button>
          </div>
          {form.steps.length===0 && (
            <div className="text-xs text-gray-300 py-3 text-center border border-dashed border-gray-200 rounded-lg">Thêm bước phê duyệt</div>
          )}
          <div className="space-y-2">
            {form.steps.map((step, i) => (
              <div key={step.id} className="border border-gray-100 rounded-lg p-3 bg-gray-50">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs text-gray-400 w-12 flex-shrink-0">Bước {i+1}</span>
                  <input className="form-input text-xs py-1 flex-1" placeholder="Tên bước..."
                    value={step.label} onChange={e => updateStep(step.id, { label:e.target.value })} />
                  <button className="text-red-400 hover:text-red-600 p-1" onClick={() => removeStep(step.id)}>
                    <i className="ti ti-x text-sm" />
                  </button>
                </div>
                <div className="flex items-start gap-2">
                  <span className="text-xs text-gray-400 w-12 flex-shrink-0 pt-1">Approver</span>
                  <ApproverPicker value={step.approver} employees={employees} depts={depts} positions={positions} t={t}
                    onChange={approver => updateStep(step.id, { approver })} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="text-xs text-gray-400 mb-2 block font-medium">
            {t.set_followers} <span className="font-normal text-gray-300">(nhận thông báo, không cần approve)</span>
          </label>
          <FollowerPicker value={form.followers} employees={employees} depts={depts}
            onChange={followers => setForm(f=>({...f,followers}))} />
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-4 border-t border-gray-100 mt-4">
        <button className="btn" onClick={onClose}>{t.cancel}</button>
        <button className="btn btn-primary" onClick={handleSave}
          disabled={!form.name.trim() || form.steps.length===0}
          style={{ opacity:(!form.name.trim()||form.steps.length===0)?0.5:1 }}>
          <i className="ti ti-check" /> {t.set_save_tmpl}
        </button>
      </div>
    </Modal>
  )
}

// ── Main Settings page ────────────────────────────────────────
export default function Settings() {
  const { user: authUser, can } = useAuth()
  const { templates, employees, departments, positions, addTemplate, updateTemplate, deleteTemplate, getDeptNames, getPositionNames } = useAppStore()
  const t = translations[authUser?.lang ?? 'vi']

  const [modalOpen,    setModalOpen]    = useState(false)
  const [editingTmpl,  setEditingTmpl]  = useState(null)

  if (!can.manageUsers()) {
    return (
      <>
        <Topbar title={t.set_title} />
        <div className="flex flex-1 items-center justify-center text-gray-300 text-sm p-8">{t.set_no_access}</div>
      </>
    )
  }

  const depts = getDeptNames()
  const posNames = getPositionNames()

  const handleSave = (tmpl) => {
    if (editingTmpl) updateTemplate(tmpl.id, tmpl)
    else addTemplate(tmpl)
  }

  const openCreate = () => { setEditingTmpl(null); setModalOpen(true) }
  const openEdit   = (tmpl) => { setEditingTmpl(tmpl); setModalOpen(true) }

  return (
    <>
      <Topbar title={t.set_title} subtitle={t.set_subtitle} actions={
        <button className="btn btn-primary" onClick={openCreate}>
          <i className="ti ti-plus" /> {t.set_add_tmpl}
        </button>
      } />

      <div className="p-4 md:p-6 flex-1">
        <h2 className="text-sm font-medium mb-4">{t.set_templates} ({templates.length})</h2>

        <div className="space-y-3">
          {templates.map(tmpl => (
            <div key={tmpl.id} className="bg-white border border-gray-100 rounded-xl p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-lg bg-brand-light text-brand flex items-center justify-center flex-shrink-0">
                    <i className={`ti ${tmpl.icon} text-base`} />
                  </div>
                  <div>
                    <div className="text-sm font-medium">{tmpl.name}</div>
                    <div className="text-xs text-gray-400">{tmpl.description}</div>
                  </div>
                </div>
                <div className="flex gap-1.5 flex-shrink-0">
                  <button className="btn text-xs py-1 px-2.5" onClick={() => openEdit(tmpl)}>
                    <i className="ti ti-pencil text-[12px]" /> {t.edit_}
                  </button>
                  <button
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-red-500 text-white hover:bg-red-600 transition-colors"
                    onClick={() => deleteTemplate(tmpl.id)}>
                    <i className="ti ti-x text-[12px]" /> {t.delete_}
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] text-gray-400 px-2 py-0.5 bg-gray-50 rounded-full">Bắt đầu</span>
                {tmpl.steps.map((s, i) => (
                  <span key={i} className="contents">
                    <span className="text-gray-200 text-xs">→</span>
                    <span className="text-[11px] bg-gray-50 text-gray-500 rounded-full px-2.5 py-0.5">
                      {s.label}
                      <span className="text-gray-300 mx-1">·</span>
                      <span className="text-gray-400">
                        {s.approver?.type==='user' ? s.approver.name
                         : s.approver?.type==='dept' ? `Phòng ${s.approver.dept}`
                         : s.approver?.display}
                      </span>
                    </span>
                  </span>
                ))}
              </div>

              {tmpl.followers?.length>0 && (
                <div className="flex items-center gap-1.5 mt-2 text-xs text-gray-400">
                  <i className="ti ti-eye text-[11px]" />
                  {tmpl.followers.map(f => f.name).join(', ')}
                </div>
              )}
            </div>
          ))}

          {templates.length===0 && (
            <div className="text-center text-gray-300 py-16 text-sm border border-dashed border-gray-200 rounded-xl">
              {t.set_no_templates}
            </div>
          )}
        </div>
      </div>

      <TemplateModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
        employees={employees}
        depts={depts}
        positions={posNames}
        t={t}
        initial={editingTmpl}
      />
    </>
  )
}
