// ── Modal ─────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children }) {
  if (!open) return null
  return (
    <>
      <div className="fixed inset-0 bg-black/30 z-40" onClick={onClose} />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-32px)] max-w-[460px] bg-white rounded-xl border border-gray-200 z-50 p-5 md:p-6 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-5">
          <h2 className="text-[15px] font-medium">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
            <i className="ti ti-x text-lg" />
          </button>
        </div>
        {children}
      </div>
    </>
  )
}

// ── Topbar ─────────────────────────────────────────────────────
export function Topbar({ title, subtitle, actions }) {
  return (
    <div className="px-4 md:px-6 py-3.5 border-b border-gray-100 flex items-center justify-between bg-white sticky top-0 z-10 flex-shrink-0">
      <div className="min-w-0">
        <h1 className="text-base font-medium truncate">{title}</h1>
        {subtitle && <p className="text-xs text-gray-400 mt-0.5 hidden sm:block">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 ml-3 flex-shrink-0">{actions}</div>}
    </div>
  )
}

// ── Avatar ─────────────────────────────────────────────────────
export function Avatar({ initials, size = 'sm', color = '#EEEDFE', tc = '#534AB7' }) {
  const sz = size === 'lg' ? 'w-12 h-12 text-base' : size === 'md' ? 'w-8 h-8 text-xs' : 'w-6 h-6 text-[10px]'
  return (
    <div className={`${sz} rounded-full flex items-center justify-center font-medium flex-shrink-0`}
      style={{ background: color, color: tc }}>
      {initials}
    </div>
  )
}

// ── Badge ───────────────────────────────────────────────────────
export function Badge({ variant = 'gray', children }) {
  const map = {
    purple: 'badge-purple', green: 'badge-green', amber: 'badge-amber',
    blue: 'badge-blue', red: 'badge-red', gray: 'badge-gray',
  }
  return <span className={`badge ${map[variant] ?? map.gray}`}>{children}</span>
}

// ── MetricCard ──────────────────────────────────────────────────
export function MetricCard({ label, value, valueColor }) {
  return (
    <div className="bg-gray-50 rounded-lg p-3 md:p-3.5">
      <div className="text-xs text-gray-400 mb-1.5 leading-tight">{label}</div>
      <div className={`text-xl md:text-[22px] font-medium ${valueColor ?? ''}`}>{value}</div>
    </div>
  )
}

// ── SlidePanel ──────────────────────────────────────────────────
export function SlidePanel({ open, onClose, title, children }) {
  return (
    <>
      {open && <div className="fixed inset-0 bg-black/30 z-40" onClick={onClose} />}
      <div className={`fixed top-0 right-0 w-full sm:w-[360px] h-full bg-white border-l border-gray-100 z-50 overflow-y-auto p-5 transition-transform duration-200 ${open ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex justify-between items-center mb-5">
          <span className="text-[15px] font-medium">{title}</span>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 p-1">
            <i className="ti ti-x text-lg" />
          </button>
        </div>
        {children}
      </div>
    </>
  )
}
