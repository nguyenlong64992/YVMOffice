import { NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { translations, LANG_OPTIONS } from '../../i18n'

export default function Sidebar({ onClose }) {
  const { user, logout, setLang, can } = useAuth()
  const navigate = useNavigate()
  const [langOpen, setLangOpen] = useState(false)

  const t = translations[user?.lang ?? 'vi']
  const currentLang = LANG_OPTIONS.find(l => l.code === (user?.lang ?? 'vi'))

  const NAV = [
    { label: t.nav_overview, items: [
      { to: '/',          icon: 'ti-layout-dashboard', label: t.nav_dashboard },
    ]},
    { label: t.nav_operations, items: [
      ...(can.viewWorkflow()   ? [{ to: '/workflow',  icon: 'ti-git-branch',  label: t.nav_workflow }] : []),
      ...(can.viewDevices()    ? [{ to: '/devices',   icon: 'ti-devices',     label: t.nav_devices }] : []),
      ...(can.viewDocuments()  ? [{ to: '/documents', icon: 'ti-files',       label: 'Tài liệu' }] : []),
    ]},
    ...(can.viewEmployees() || can.viewSettings() ? [{ label: t.nav_system, items: [
      ...(can.viewEmployees() ? [{ to: '/employees', icon: 'ti-users',    label: t.nav_employees }] : []),
      ...(can.viewSettings()  ? [{ to: '/settings',  icon: 'ti-settings', label: t.nav_settings }] : []),
    ]}] : []),
  ]

  const handleLogout = () => { logout(); navigate('/login') }
  const handleNav    = () => { if (onClose) onClose() }

  return (
    <aside className="h-full w-[220px] bg-gray-50 border-r border-gray-100 flex flex-col">
      {/* Logo */}
      <div className="px-4 py-4 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-brand rounded-lg flex items-center justify-center text-white flex-shrink-0">
            <i className="ti ti-building text-base" />
          </div>
          <div>
            <div className="text-sm font-medium">OfficeHub</div>
            <div className="text-[11px] text-gray-400 leading-tight">Yaskawa Việt Nam</div>
          </div>
        </div>
        {onClose && (
          <button onClick={onClose} className="md:hidden p-1 text-gray-400 hover:text-gray-600">
            <i className="ti ti-x text-lg" />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-3 overflow-y-auto">
        {NAV.map(group => (
          <div key={group.label} className="mb-1">
            <div className="px-2 py-1.5 text-[10px] font-medium text-gray-400 uppercase tracking-wider">
              {group.label}
            </div>
            {group.items.map(item => (
              <NavLink key={item.to} to={item.to} end={item.to === '/'}
                onClick={handleNav}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-2.5 py-2 rounded-lg mb-0.5 text-[13px] transition-colors ` +
                  (isActive ? 'bg-brand-light text-brand font-medium' : 'text-gray-500 hover:bg-white')
                }>
                <i className={`ti ${item.icon} text-[17px]`} />
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-2 py-3 border-t border-gray-100 space-y-1 flex-shrink-0">
        {/* User */}
        <div className="px-2.5 py-2 flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-medium flex-shrink-0"
            style={{ background: '#EEEDFE', color: '#534AB7' }}>
            {user?.initials}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium truncate">{user?.name}</div>
            <div className="text-[11px] text-gray-400">{user?.username} · {user?.role}</div>
          </div>
        </div>

        {/* Language — "Language · VI" format, flag removed */}
        <div className="relative">
          <button onClick={() => setLangOpen(o => !o)}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[12px] text-gray-500 hover:bg-white transition-colors">
            <i className="ti ti-language text-sm text-gray-400 flex-shrink-0" />
            <span className="flex-1 text-left text-gray-400">Language</span>
            <span className="font-semibold text-gray-600 text-[11px] tracking-wide">
              {currentLang?.code.toUpperCase()}
            </span>
            <i className="ti ti-chevron-up-down text-gray-300 text-sm" />
          </button>
          {langOpen && (
            <div className="absolute bottom-full left-0 right-0 mb-1 bg-white border border-gray-100 rounded-lg shadow-lg overflow-hidden z-20">
              {LANG_OPTIONS.map(l => (
                <button key={l.code}
                  onClick={() => { setLang(l.code); setLangOpen(false) }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs hover:bg-gray-50 transition-colors ${
                    user?.lang === l.code ? 'text-brand font-medium bg-brand-light' : 'text-gray-600'}`}>
                  <span className="font-mono font-bold text-[11px] w-6">{l.code.toUpperCase()}</span>
                  <span className="flex-1 text-left">{l.label}</span>
                  {user?.lang === l.code && <i className="ti ti-check text-brand text-[11px]" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Logout */}
        <button onClick={handleLogout}
          className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-[12px] text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors">
          <i className="ti ti-logout text-sm" />
          {t.logout}
        </button>
      </div>
    </aside>
  )
}
