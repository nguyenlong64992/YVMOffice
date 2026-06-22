import { useState } from 'react'
import { useAppStore } from '../store/appStore'
import { useAuth } from '../context/AuthContext'
import { translations } from '../i18n'
import { Topbar, Modal, MetricCard } from '../components/ui'
import { formatStampTime } from '../store/appStore'

export default function Dashboard() {
  const { user, can } = useAuth()
  const t = translations[user?.lang ?? 'vi']
  const { announcements, workflows, devices, activityLog, addAnnouncement } = useAppStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState({ title:'', type:'Thông báo', to:'Toàn công ty', body:'' })

  const pendingCount  = workflows.filter(w => w.status==='pending').length
  const assignedCount = devices.filter(d => d.status==='assigned').length

  const handlePost = () => {
    if (!form.title.trim()) return
    const ann = {
      id: `a-${Date.now()}`, title: form.title, from: user.name,
      to: form.to, type: form.type, time: new Date().toISOString(),
      dotColor: '#534AB7', badge: 'badge-purple', badgeLabel: form.type,
    }
    addAnnouncement(ann, user)
    setModalOpen(false)
    setForm({ title:'', type:'Thông báo', to:'Toàn công ty', body:'' })
  }

  const dateStr = new Date().toLocaleDateString(
    user?.lang==='ja' ? 'ja-JP' : user?.lang==='en' ? 'en-US' : 'vi-VN',
    { weekday:'long', day:'2-digit', month:'2-digit', year:'numeric' }
  )

  return (
    <>
      <Topbar title={t.dash_title} subtitle={dateStr}
        actions={can.postAnnouncement() && (
          <button className="btn btn-primary" onClick={() => setModalOpen(true)}>
            <i className="ti ti-plus" /> {t.btn_post_notif}
          </button>
        )}
      />

      <div className="p-4 md:p-6 flex-1">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
          <MetricCard label={t.dash_notif_month}  value={announcements.length} />
          <MetricCard label={t.dash_wf_running}   value={workflows.length} />
          <MetricCard label={t.dash_dev_assigned} value={assignedCount} />
          <MetricCard label={t.dash_pending}      value={pendingCount} valueColor="text-amber-700" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Announcements */}
          <div className="bg-white border border-gray-100 rounded-xl p-4">
            <h2 className="text-sm font-medium mb-3">{t.dash_internal}</h2>
            {announcements.length === 0
              ? <p className="text-xs text-gray-300 py-6 text-center">Chưa có thông báo nào.</p>
              : <div className="space-y-2">
                  {announcements.slice(0,5).map(a => (
                    <div key={a.id} className="border border-gray-100 rounded-lg p-3 flex gap-3">
                      <div className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: a.dotColor }} />
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] font-medium truncate">{a.title}</div>
                        <div className="text-[11px] text-gray-400">{a.from} · {a.to}</div>
                        <div className="text-[11px] text-gray-300 mt-0.5">{formatStampTime(a.time)}</div>
                      </div>
                      <span className={`badge ${a.badge} self-start flex-shrink-0`}>{a.badgeLabel}</span>
                    </div>
                  ))}
                </div>
            }
          </div>

          {/* Activity log — dynamic */}
          <div className="bg-white border border-gray-100 rounded-xl p-4">
            <h2 className="text-sm font-medium mb-3">{t.dash_activity}</h2>
            {activityLog.length === 0
              ? <p className="text-xs text-gray-300 py-6 text-center">Chưa có hoạt động nào.</p>
              : <div>
                  {activityLog.slice(0,5).map((act, i) => (
                    <div key={act.id} className="flex gap-3 py-2.5 border-b border-gray-50 last:border-b-0">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-medium flex-shrink-0"
                        style={{ background: act.color, color: act.tc }}>{act.initials}</div>
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium">{act.name}</div>
                        <div className="text-[12px] text-gray-400 truncate">{act.desc}</div>
                        <div className="text-[11px] text-gray-300 mt-0.5">{formatStampTime(act.time)}</div>
                      </div>
                    </div>
                  ))}
                </div>
            }
          </div>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={t.btn_post_notif}>
        <div className="space-y-3.5">
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Tiêu đề</label>
            <input className="form-input" value={form.title} onChange={e => setForm(p => ({...p, title:e.target.value}))} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Loại</label>
              <select className="form-select" value={form.type} onChange={e => setForm(p => ({...p, type:e.target.value}))}>
                <option>Thông báo</option><option>Chính sách</option><option>Sự kiện</option><option>Báo cáo</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-400 mb-1 block">Gửi đến</label>
              <select className="form-select" value={form.to} onChange={e => setForm(p => ({...p, to:e.target.value}))}>
                <option>Toàn công ty</option><option>Ban Giám đốc</option><option>Phòng IT</option><option>Phòng KD</option>
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Nội dung</label>
            <textarea className="form-input" rows={4} value={form.body}
              onChange={e => setForm(p => ({...p, body:e.target.value}))} style={{ resize:'vertical' }} />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button className="btn" onClick={() => setModalOpen(false)}>{t.cancel}</button>
            <button className="btn btn-primary" onClick={handlePost}>
              <i className="ti ti-send" /> Đăng ngay
            </button>
          </div>
        </div>
      </Modal>
    </>
  )
}
