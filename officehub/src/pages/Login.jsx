import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { LANG_OPTIONS } from '../i18n'

const T = {
  vi: { title:'Đăng nhập', subtitle:'Hệ thống quản lý nội bộ Yaskawa Việt Nam', field:'Email hoặc tên đăng nhập', pw:'Mật khẩu', btn:'Đăng nhập', err:'Thông tin đăng nhập không đúng', remember:'Ghi nhớ đăng nhập' },
  en: { title:'Sign In', subtitle:'Yaskawa Vietnam Internal Management System', field:'Email or username', pw:'Password', btn:'Sign In', err:'Invalid credentials', remember:'Remember me' },
  ja: { title:'ログイン', subtitle:'ヤスカワベトナム社内管理システム', field:'メールまたはユーザー名', pw:'パスワード', btn:'ログイン', err:'ログイン情報が正しくありません', remember:'ログイン情報を記憶する' },
}

export default function Login() {
  const { login, loadRemembered } = useAuth()
  const navigate = useNavigate()
  const [uiLang,     setUiLang]     = useState('vi')
  const [credential, setCredential] = useState('')
  const [password,   setPassword]   = useState('')
  const [remember,   setRemember]   = useState(false)
  const [error,      setError]      = useState('')
  const [loading,    setLoading]    = useState(false)

  // Pre-fill remembered credential
  useEffect(() => {
    const saved = loadRemembered()
    if (saved?.credential) {
      setCredential(saved.credential)
      setRemember(true)
    }
  }, [])

  const t = T[uiLang]

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(credential.trim(), password, remember)
      navigate('/')
    } catch (err) {
      setError(err.message || t.err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      {/* Lang switcher */}
      <div className="flex gap-1 mb-8">
        {LANG_OPTIONS.map(l => (
          <button key={l.code} onClick={() => setUiLang(l.code)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              uiLang===l.code ? 'bg-brand text-white border-brand' : 'bg-white text-gray-500 border-gray-200 hover:border-gray-300'}`}>
            {l.code.toUpperCase()}
          </button>
        ))}
      </div>

      <div className="w-full max-w-sm bg-white border border-gray-100 rounded-2xl p-6 md:p-8 shadow-sm">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-brand rounded-xl flex items-center justify-center text-white mb-3">
            <i className="ti ti-building text-2xl" />
          </div>
          <h1 className="text-lg font-semibold text-gray-900">{t.title}</h1>
          <p className="text-xs text-gray-400 text-center mt-1 leading-relaxed">{t.subtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs text-gray-400 mb-1 block">{t.field}</label>
            <input className="form-input" autoComplete="username" autoFocus
              value={credential} onChange={e => setCredential(e.target.value)} />
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">{t.pw}</label>
            <input className="form-input" type="password" autoComplete="current-password"
              value={password} onChange={e => setPassword(e.target.value)} />
          </div>

          {/* Remember me */}
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 accent-brand cursor-pointer" />
            <span className="text-xs text-gray-500">{t.remember}</span>
          </label>

          {error && (
            <div className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-lg px-3 py-2 flex items-center gap-1.5">
              <i className="ti ti-alert-circle text-sm" /> {error}
            </div>
          )}

          <button type="submit" disabled={loading || !credential || !password}
            className="btn btn-primary w-full justify-center py-2.5 mt-1"
            style={{ opacity: (!credential || !password) ? 0.5 : 1 }}>
            {loading
              ? <><i className="ti ti-loader-2 animate-spin" /> Đang xử lý...</>
              : <><i className="ti ti-login" /> {t.btn}</>}
          </button>
        </form>
      </div>
    </div>
  )
}
