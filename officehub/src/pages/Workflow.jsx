import { useState } from 'react'
import { useAppStore, formatStampTime } from '../store/appStore'
import { useAuth } from '../context/AuthContext'
import { translations } from '../i18n'
import { Topbar, Modal, Badge } from '../components/ui'

const STEP_STYLE = {
  done:   'bg-green-50 text-green-700',
  active: 'bg-brand-light text-brand',
  wait:   'bg-gray-100 text-gray-400',
}

const STAMP_STYLE = {
  CREATED:  { bg: 'bg-blue-50',   border: 'border-blue-200',  text: 'text-blue-700',  label: 'CREATED'  },
  CHECKED:  { bg: 'bg-amber-50',  border: 'border-amber-200', text: 'text-amber-700', label: 'CHECKED'  },
  APPROVED: { bg: 'bg-green-50',  border: 'border-green-200', text: 'text-green-700', label: 'APPROVED' },
}

// ── Personal Stamp ────────────────────────────────────────────
function Stamp({ stamp, lang }) {
  if (!stamp) return null
  const s = STAMP_STYLE[stamp.action] ?? STAMP_STYLE.APPROVED
  const t = translations[lang ?? 'vi']
  const actionLabel = { CREATED: t.stamp_created, CHECKED: t.stamp_checked, APPROVED: t.stamp_approved }

  return (
    <div className={`inline-flex flex-col items-center border-2 ${s.border} ${s.bg} rounded-lg px-3 py-2 min-w-[100px]`}>
      <div className={`text-[11px] font-bold tracking-widest uppercase ${s.text} border-b ${s.border} pb-1 mb-1.5 w-full text-center`}>
        {actionLabel[stamp.action] ?? stamp.action}
      </div>
      <div className="text-[10px] text-gray-500 font-medium">{stamp.username}</div>
      <div className="text-[9px] text-gray-400 mt-0.5 text-center leading-tight">
        {formatStampTime(stamp.timestamp)}
      </div>
    </div>
  )
}

// ── Workflow Card ─────────────────────────────────────────────
function WorkflowCard({ wf, onApprove }) {
  const { can, user } = useAuth()
  const [expanded, setExpanded] = useState(false)
  const t = translations[user?.lang ?? 'vi']

  const activeStep = wf.steps.find(s => s.status === 'active')
  const canApproveNow = wf.status === 'pending' && activeStep && can.approveStep(activeStep)

  return (
    <div className="border border-gray-100 rounded-xl p-4 mb-3 bg-white">
      <div className="flex justify-between items-start mb-3">
        <div className="min-w-0 flex-1">
          <div className="text-sm font-medium truncate">{wf.title}</div>
          <div className="text-xs text-gray-400 mt-0.5">
            {t.wf_created_by} {wf.createdBy} · {formatStampTime(wf.createdAt)}
          </div>
          {activeStep && (
            <div className="text-xs text-brand mt-0.5">
              ⏳ {t.wf_pending}: {activeStep.label}
              {activeStep.approver?.type === 'user' && ` · ${activeStep.approver.name}`}
              {activeStep.approver?.type === 'dept' && ` · Phòng ${activeStep.approver.dept}`}
              {activeStep.approver?.type === 'role' && ` · ${activeStep.approver.display}`}
            </div>
          )}
        </div>
        <Badge variant={wf.status === 'done' ? 'green' : 'amber'} >
          {wf.status === 'done' ? t.status_done : t.status_pending}
        </Badge>
      </div>

      {/* Steps pills */}
      <div className="flex items-center gap-1 flex-wrap mb-3">
        {wf.steps.map((step, i) => (
          <span key={i} className="contents">
            <span className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] ${STEP_STYLE[step.status]}`}>
              {step.status === 'done'   && <i className="ti ti-check text-[10px]" />}
              {step.status === 'active' && <i className="ti ti-clock text-[10px]" />}
              {step.label}
            </span>
            {i < wf.steps.length - 1 && <span className="text-gray-200 text-xs">→</span>}
          </span>
        ))}
      </div>

      {/* Progress */}
      <div className="h-1 bg-gray-100 rounded-full overflow-hidden mb-3">
        <div className="h-1 rounded-full transition-all"
          style={{ width:`${wf.progress}%`, background: wf.status==='done' ? '#639922' : '#534AB7' }} />
      </div>

      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <div className="w-5 h-5 rounded-full bg-brand-light text-brand text-[9px] flex items-center justify-center font-medium">
              {wf.assignee.initials}
            </div>
            {wf.assignee.name}
          </div>
          {wf.followers?.length > 0 && (
            <div className="flex items-center gap-1 text-xs text-gray-300">
              <i className="ti ti-eye text-[10px]" />
              {wf.followers.map(f => f.name).join(', ')}
            </div>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button className="text-xs text-gray-400 hover:text-gray-600"
            onClick={() => setExpanded(e => !e)}>
            {expanded ? t.wf_collapse : t.wf_detail}
          </button>
          {canApproveNow && (
            <button className="btn btn-primary text-xs py-1 px-2.5"
              onClick={() => onApprove(wf.id, user)}>
              {t.wf_approve}: {activeStep.label} →
            </button>
          )}
          {wf.status === 'pending' && !canApproveNow && activeStep && (
            <span className="text-xs text-gray-300 italic">{t.wf_not_your_turn}</span>
          )}
        </div>
      </div>

      {/* Expanded: step detail + stamps */}
      {expanded && (
        <div className="mt-4 pt-4 border-t border-gray-50">
          <div className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-3">{t.wf_steps_detail}</div>
          <div className="space-y-3">
            {wf.steps.map((step, i) => (
              <div key={i} className="flex gap-3 items-start">
                {/* Status dot */}
                <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                  step.status==='done' ? 'bg-green-500' : step.status==='active' ? 'bg-brand' : 'bg-gray-200'}`} />
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-medium text-gray-700">{step.label}</span>
                    {step.approver && (
                      <span className="text-[11px] text-gray-400 flex items-center gap-1">
                        {step.approver.type === 'user'
                          ? <><i className="ti ti-user text-[10px]" /> {step.approver.name}</>
                          : step.approver.type === 'dept'
                          ? <><i className="ti ti-building text-[10px]" /> Phòng {step.approver.dept}</>
                          : <><i className="ti ti-users text-[10px]" /> {step.approver.display}</>}
                      </span>
                    )}
                  </div>
                  {/* Stamp */}
                  {step.stamp && (
                    <div className="mt-2">
                      <Stamp stamp={step.stamp} lang={user?.lang} />
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ── Kanban Card ───────────────────────────────────────────────
function KanbanCard({ wf, onApprove }) {
  const { can, user } = useAuth()
  const t = translations[user?.lang ?? 'vi']
  const activeStep = wf.steps.find(s => s.status === 'active')
  const canApproveNow = wf.status === 'pending' && activeStep && can.approveStep(activeStep)

  return (
    <div className="bg-white border border-gray-100 rounded-lg p-3 mb-2 shadow-sm">
      <div className="text-xs font-medium text-gray-700 mb-1.5 leading-snug">{wf.title}</div>
      <div className="text-[11px] text-gray-400 mb-2">{wf.createdBy}</div>
      <div className="h-1 bg-gray-100 rounded-full overflow-hidden mb-2">
        <div className="h-1 rounded-full"
          style={{ width:`${wf.progress}%`, background: wf.status==='done' ? '#639922' : '#534AB7' }} />
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-[11px] text-gray-400">
          <div className="w-4 h-4 rounded-full bg-brand-light text-brand text-[9px] flex items-center justify-center font-medium">
            {wf.assignee.initials}
          </div>
          {wf.assignee.name}
        </div>
        {canApproveNow && (
          <button className="btn btn-primary text-[11px] py-0.5 px-2" onClick={() => onApprove(wf.id, user)}>
            {t.wf_approve} →
          </button>
        )}
      </div>
      {activeStep && (
        <div className="mt-2 pt-2 border-t border-gray-50 text-[11px] text-brand">
          ⏳ {activeStep.label}
        </div>
      )}
    </div>
  )
}

function KanbanView({ workflows, onApprove }) {
  const { user } = useAuth()
  const t = translations[user?.lang ?? 'vi']
  const activeLabels = [...new Set(
    workflows.filter(w => w.status==='pending')
      .map(w => w.steps.find(s => s.status==='active')?.label).filter(Boolean)
  )]
  const columns = [
    ...activeLabels.map(label => ({
      key: label, title: label, variant: 'amber',
      items: workflows.filter(w => w.status==='pending' && w.steps.find(s => s.status==='active')?.label===label),
    })),
    { key:'done', title: t.wf_done, variant:'green', items: workflows.filter(w => w.status==='done') },
  ]

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {columns.map(col => (
        <div key={col.key} className="min-w-[220px] w-[220px] flex-shrink-0">
          <div className="flex items-center gap-2 mb-3">
            <span className={`badge badge-${col.variant}`}>{col.title}</span>
            <span className="text-xs text-gray-400">{col.items.length}</span>
          </div>
          {col.items.map(wf => <KanbanCard key={wf.id} wf={wf} onApprove={onApprove} />)}
          {col.items.length===0 && (
            <div className="border border-dashed border-gray-100 rounded-lg p-4 text-center text-xs text-gray-300">{t.kanban_empty}</div>
          )}
        </div>
      ))}
    </div>
  )
}

// ── Create modal ──────────────────────────────────────────────
function CreateModal({ open, onClose, templates, currentUser, onSubmit, t }) {
  const [selectedTemplate, setSelectedTemplate] = useState(null)
  const [title, setTitle] = useState('')
  const tmpl = templates.find(t => t.id === selectedTemplate)

  const handleSubmit = () => {
    if (!selectedTemplate || !title.trim()) return
    onSubmit(selectedTemplate, title, currentUser)
    setSelectedTemplate(null); setTitle(''); onClose()
  }

  return (
    <Modal open={open} onClose={onClose} title={t.wf_create}>
      <div className="space-y-4">
        <div>
          <label className="text-xs text-gray-400 mb-2 block font-medium">{t.wf_select_flow}</label>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {templates.length === 0
              ? <p className="text-xs text-gray-300 text-center py-4">Chưa có template. Admin cần tạo template trước.</p>
              : templates.map(t2 => (
                <div key={t2.id} onClick={() => setSelectedTemplate(t2.id)}
                  className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                    selectedTemplate===t2.id ? 'border-brand bg-brand-light' : 'border-gray-100 hover:bg-gray-50'}`}>
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    selectedTemplate===t2.id ? 'bg-brand text-white' : 'bg-gray-100 text-gray-400'}`}>
                    <i className={`ti ${t2.icon}`} />
                  </div>
                  <div>
                    <div className="text-sm font-medium">{t2.name}</div>
                    <div className="text-xs text-gray-400">{t2.description}</div>
                  </div>
                </div>
              ))
            }
          </div>
        </div>
        {tmpl && (
          <>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">{t.wf_req_title}</label>
              <input className="form-input" placeholder={`${tmpl.name}...`}
                value={title} onChange={e => setTitle(e.target.value)} />
            </div>
            <div className="bg-gray-50 rounded-lg p-3 space-y-1.5">
              <div className="text-xs text-gray-400 font-medium mb-2">{t.wf_approval_flow}</div>
              {tmpl.steps.map((s, i) => (
                <div key={i} className="flex items-center gap-2 text-xs text-gray-600">
                  <span className="w-4 h-4 rounded-full bg-white border border-gray-200 flex items-center justify-center text-[10px] text-gray-400">{i+1}</span>
                  <span className="font-medium w-24">{s.label}</span>
                  <span className="text-gray-400">
                    {s.approver?.type==='user' ? s.approver.name
                     : s.approver?.type==='dept' ? `Phòng ${s.approver.dept}`
                     : s.approver?.display}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
        <div className="flex justify-end gap-2 pt-1">
          <button className="btn" onClick={onClose}>{t.cancel}</button>
          <button className="btn btn-primary" onClick={handleSubmit}
            disabled={!selectedTemplate || !title.trim()}
            style={{ opacity: (!selectedTemplate || !title.trim()) ? 0.5 : 1 }}>
            <i className="ti ti-send" /> {t.wf_submit}
          </button>
        </div>
      </div>
    </Modal>
  )
}

// ── Main ──────────────────────────────────────────────────────
export default function WorkflowPage() {
  const { user } = useAuth()
  const t = translations[user?.lang ?? 'vi']
  const { workflows, templates, createWorkflowFromTemplate, approveWorkflow } = useAppStore()
  const [tab, setTab]           = useState('all')
  const [viewMode, setViewMode] = useState('list')
  const [modalOpen, setModalOpen] = useState(false)

  const pending  = workflows.filter(w => w.status==='pending')
  const done     = workflows.filter(w => w.status==='done')
  const displayed = tab==='pending' ? pending : tab==='done' ? done : workflows

  return (
    <>
      <Topbar title={t.wf_title} subtitle={t.wf_subtitle} actions={
        <div className="flex items-center gap-2">
          <div className="flex border border-gray-200 rounded-lg overflow-hidden">
            <button onClick={() => setViewMode('list')}
              className={`px-2.5 py-1.5 text-xs flex items-center gap-1 transition-colors ${viewMode==='list' ? 'bg-brand text-white' : 'bg-white text-gray-400 hover:bg-gray-50'}`}>
              <i className="ti ti-list text-sm" /> {t.list_view}
            </button>
            <button onClick={() => setViewMode('kanban')}
              className={`px-2.5 py-1.5 text-xs flex items-center gap-1 transition-colors ${viewMode==='kanban' ? 'bg-brand text-white' : 'bg-white text-gray-400 hover:bg-gray-50'}`}>
              <i className="ti ti-layout-columns text-sm" /> {t.kanban_view}
            </button>
          </div>
          <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <i className="ti ti-plus" /> {t.wf_create}
          </button>
        </div>
      } />

      <div className="p-4 md:p-6 flex-1">
        <div className="flex gap-1 border-b border-gray-100 mb-5">
          {[
            { key:'all',     label:`${t.wf_all} (${workflows.length})` },
            { key:'pending', label:`${t.wf_pending} (${pending.length})` },
            { key:'done',    label: t.wf_done },
          ].map(tb => (
            <button key={tb.key} onClick={() => setTab(tb.key)}
              className={`px-3.5 py-2 text-[13px] border-b-2 -mb-px transition-colors ${
                tab===tb.key ? 'text-brand border-brand font-medium' : 'text-gray-400 border-transparent hover:text-gray-600'}`}>
              {tb.label}
            </button>
          ))}
        </div>

        {viewMode==='list'
          ? <>
              {displayed.map(wf => <WorkflowCard key={wf.id} wf={wf} onApprove={approveWorkflow} />)}
              {displayed.length===0 && <div className="text-center text-gray-300 py-16 text-sm">{t.wf_empty}</div>}
            </>
          : <KanbanView workflows={displayed} onApprove={approveWorkflow} />
        }
      </div>

      <CreateModal open={modalOpen} onClose={() => setModalOpen(false)}
        templates={templates} currentUser={user}
        onSubmit={createWorkflowFromTemplate} t={t} />
    </>
  )
}
