import { useState, useRef } from 'react'
import { useAppStore, DOC_CATEGORIES, formatStampTime } from '../store/appStore'
import { useAuth } from '../context/AuthContext'
import { Topbar, Modal, Badge } from '../components/ui'

const FILE_ICONS = {
  pdf:  { icon:'ti-file-type-pdf',  color:'text-red-500',   bg:'bg-red-50' },
  doc:  { icon:'ti-file-type-doc',  color:'text-blue-500',  bg:'bg-blue-50' },
  docx: { icon:'ti-file-type-doc',  color:'text-blue-500',  bg:'bg-blue-50' },
  xls:  { icon:'ti-file-type-xls',  color:'text-green-600', bg:'bg-green-50' },
  xlsx: { icon:'ti-file-type-xls',  color:'text-green-600', bg:'bg-green-50' },
  ppt:  { icon:'ti-file-type-ppt',  color:'text-orange-500',bg:'bg-orange-50' },
  pptx: { icon:'ti-file-type-ppt',  color:'text-orange-500',bg:'bg-orange-50' },
  default:{ icon:'ti-file',         color:'text-gray-400',  bg:'bg-gray-50' },
}

function getFileIcon(name='') {
  const ext = name.split('.').pop().toLowerCase()
  return FILE_ICONS[ext] ?? FILE_ICONS.default
}

function formatSize(bytes) {
  if (!bytes) return '—'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024*1024) return `${(bytes/1024).toFixed(1)} KB`
  return `${(bytes/(1024*1024)).toFixed(1)} MB`
}

const CAT_BADGE = {
  'Quy định':   'purple',
  'Hướng dẫn':  'blue',
  'Biểu mẫu':   'green',
  'Báo cáo':    'amber',
  'Khác':       'gray',
}

// ── Upload modal ──────────────────────────────────────────────
function UploadModal({ open, onClose, onUpload }) {
  const [files,    setFiles]    = useState([])
  const [category, setCategory] = useState(DOC_CATEGORIES[0])
  const [desc,     setDesc]     = useState('')
  const [dragging, setDragging] = useState(false)
  const fileRef = useRef()

  const handleDrop = (e) => {
    e.preventDefault(); setDragging(false)
    const dropped = Array.from(e.dataTransfer.files)
    setFiles(prev => [...prev, ...dropped])
  }

  const handlePick = (e) => {
    setFiles(prev => [...prev, ...Array.from(e.target.files)])
    e.target.value = ''
  }

  const removeFile = (i) => setFiles(prev => prev.filter((_,idx) => idx!==i))

  const handleUpload = async () => {
    await onUpload({
      files,
      category,
      description: desc,
    })
    setFiles([]); setDesc(''); onClose()
  }

  if (!open) return null

  return (
    <Modal open={open} onClose={onClose} title="Upload tài liệu">
      <div className="space-y-4">
        {/* Drop zone */}
        <div
          onClick={() => fileRef.current.click()}
          onDragOver={e => { e.preventDefault(); setDragging(true) }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors ${
            dragging ? 'border-brand bg-brand-light' : 'border-gray-200 hover:border-brand/40 hover:bg-gray-50'}`}>
          <i className="ti ti-cloud-upload text-3xl text-gray-300 block mb-2" aria-hidden="true" />
          <div className="text-sm font-medium text-gray-600">Kéo thả file vào đây</div>
          <div className="text-xs text-gray-400 mt-1">hoặc nhấn để chọn file · PDF, Word, Excel, PowerPoint</div>
          <input ref={fileRef} type="file" multiple className="hidden"
            accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
            onChange={handlePick} />
        </div>

        {/* File list */}
        {files.length > 0 && (
          <div className="space-y-1.5 max-h-36 overflow-y-auto">
            {files.map((f,i) => {
              const fi = getFileIcon(f.name)
              return (
                <div key={i} className="flex items-center gap-2.5 p-2 border border-gray-100 rounded-lg">
                  <div className={`w-8 h-8 rounded-lg ${fi.bg} flex items-center justify-center flex-shrink-0`}>
                    <i className={`ti ${fi.icon} ${fi.color}`} aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-medium truncate">{f.name}</div>
                    <div className="text-[11px] text-gray-400">{formatSize(f.size)}</div>
                  </div>
                  <button className="text-gray-300 hover:text-red-400 p-1" onClick={() => removeFile(i)}>
                    <i className="ti ti-x text-sm" aria-hidden="true" />
                  </button>
                </div>
              )
            })}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Danh mục</label>
            <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
              {DOC_CATEGORIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs text-gray-400 mb-1 block">Mô tả (tuỳ chọn)</label>
            <input className="form-input" placeholder="Mô tả ngắn..."
              value={desc} onChange={e => setDesc(e.target.value)} />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button className="btn" onClick={onClose}>Huỷ</button>
          <button className="btn btn-primary" onClick={handleUpload}
            disabled={files.length===0} style={{ opacity:files.length===0?0.5:1 }}>
            <i className="ti ti-upload" aria-hidden="true" /> Upload {files.length>0?`(${files.length} file)`:''}
          </button>
        </div>
      </div>
    </Modal>
  )
}

// ── Main Documents page ───────────────────────────────────────
export default function Documents() {
  const { user } = useAuth()
  const { documents, addDocument, deleteDocument } = useAppStore()

  const [search,    setSearch]    = useState('')
  const [catFilter, setCatFilter] = useState('')
  const [uploadOpen,setUploadOpen]= useState(false)
  const [viewMode,  setViewMode]  = useState('grid') // 'grid' | 'list'

  const filtered = documents.filter(d =>
    (!search    || d.name.toLowerCase().includes(search.toLowerCase()) || d.description?.toLowerCase().includes(search.toLowerCase())) &&
    (!catFilter || d.category===catFilter)
  )

  // Group by category for grid view
  const grouped = DOC_CATEGORIES.reduce((acc, cat) => {
    const items = filtered.filter(d => d.category===cat)
    if (items.length>0) acc[cat] = items
    return acc
  }, {})

  const handleUpload = (docData) => addDocument(docData, user)

  return (
    <>
      <Topbar title="Tài liệu" subtitle="Tài liệu nội bộ công ty" actions={
        <div className="flex items-center gap-2">
          <div className="flex border border-gray-200 rounded-lg overflow-hidden">
            <button onClick={() => setViewMode('grid')}
              className={`px-2.5 py-1.5 text-xs transition-colors ${viewMode==='grid'?'bg-brand text-white':'bg-white text-gray-400 hover:bg-gray-50'}`}>
              <i className="ti ti-layout-grid text-sm" aria-hidden="true" />
            </button>
            <button onClick={() => setViewMode('list')}
              className={`px-2.5 py-1.5 text-xs transition-colors ${viewMode==='list'?'bg-brand text-white':'bg-white text-gray-400 hover:bg-gray-50'}`}>
              <i className="ti ti-list text-sm" aria-hidden="true" />
            </button>
          </div>
          <button className="btn btn-primary" onClick={() => setUploadOpen(true)}>
            <i className="ti ti-upload" aria-hidden="true" /> Upload
          </button>
        </div>
      } />

      <div className="p-4 md:p-6 flex-1">
        {/* Search + filter bar */}
        <div className="flex gap-3 mb-6">
          <div className="relative flex-1 max-w-sm">
            <i className="ti ti-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-300 text-sm" aria-hidden="true" />
            <input className="form-input pl-8" placeholder="Tìm tài liệu..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex gap-1.5">
            <button onClick={() => setCatFilter('')}
              className={`px-3 py-1.5 rounded-lg text-xs border transition-colors ${!catFilter?'bg-brand text-white border-brand':'bg-white text-gray-500 border-gray-200 hover:border-gray-300'}`}>
              Tất cả
            </button>
            {DOC_CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setCatFilter(cat===catFilter?'':cat)}
                className={`px-3 py-1.5 rounded-lg text-xs border transition-colors hidden sm:block ${catFilter===cat?'bg-brand text-white border-brand':'bg-white text-gray-500 border-gray-200 hover:border-gray-300'}`}>
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Empty */}
        {filtered.length===0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center mb-4">
              <i className="ti ti-files text-3xl text-gray-200" aria-hidden="true" />
            </div>
            <div className="text-sm font-medium text-gray-400 mb-1">
              {documents.length===0 ? 'Chưa có tài liệu nào' : 'Không tìm thấy tài liệu'}
            </div>
            <div className="text-xs text-gray-300">
              {documents.length===0 ? 'Nhấn "Upload" để thêm tài liệu đầu tiên' : 'Thử thay đổi từ khoá tìm kiếm'}
            </div>
          </div>
        )}

        {/* Grid view — grouped by category */}
        {viewMode==='grid' && filtered.length>0 && (
          <div className="space-y-6">
            {Object.entries(grouped).map(([cat, docs]) => (
              <div key={cat}>
                <div className="flex items-center gap-2 mb-3">
                  <h2 className="text-sm font-medium text-gray-700">{cat}</h2>
                  <span className="text-xs text-gray-400">({docs.length})</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                  {docs.map(doc => {
                    const fi = getFileIcon(doc.name)
                    return (
                      <div key={doc.id}
                        className="group bg-white border border-gray-100 rounded-xl p-4 hover:border-brand/30 hover:shadow-sm transition-all cursor-pointer relative">
                        {/* File icon */}
                        <div className={`w-12 h-12 rounded-xl ${fi.bg} flex items-center justify-center mb-3 mx-auto`}>
                          <i className={`ti ${fi.icon} ${fi.color} text-2xl`} aria-hidden="true" />
                        </div>
                        {/* Name */}
                        <div className="text-xs font-medium text-gray-700 text-center leading-tight line-clamp-2 mb-1">
                          {doc.name}
                        </div>
                        <div className="text-[10px] text-gray-400 text-center">{formatSize(doc.size)}</div>
                        {/* Hover actions */}
                        <div className="absolute inset-0 bg-white/90 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-3">
                          <div className="text-[11px] text-gray-500 text-center truncate w-full font-medium">{doc.name}</div>
                          <div className="text-[10px] text-gray-400">{doc.uploadedBy} · {formatStampTime(doc.uploadedAt).slice(0,10)}</div>
                          <div className="flex gap-1.5 mt-1">
                            <a href={doc.url} target="_blank" rel="noreferrer"
                              className="btn text-xs py-0.5 px-2" onClick={e=>e.stopPropagation()}>
                              <i className="ti ti-eye text-[11px]" aria-hidden="true" /> Xem
                            </a>
                            <a href={doc.url} download={doc.name}
                              className="btn text-xs py-0.5 px-2" onClick={e=>e.stopPropagation()}>
                              <i className="ti ti-download text-[11px]" aria-hidden="true" />
                            </a>
                            <button className="flex items-center px-1.5 py-0.5 rounded-md text-[11px] bg-red-500 text-white hover:bg-red-600"
                              onClick={e=>{e.stopPropagation();deleteDocument(doc.id,user)}}>
                              <i className="ti ti-trash text-[11px]" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* List view */}
        {viewMode==='list' && filtered.length>0 && (
          <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse min-w-[560px]">
                <thead>
                  <tr className="bg-gray-50 text-[11px] text-gray-400 uppercase tracking-wide">
                    <th className="text-left px-4 py-2.5 font-medium">Tên tài liệu</th>
                    <th className="text-left px-4 py-2.5 font-medium">Danh mục</th>
                    <th className="text-left px-4 py-2.5 font-medium">Kích cỡ</th>
                    <th className="text-left px-4 py-2.5 font-medium">Người upload</th>
                    <th className="text-left px-4 py-2.5 font-medium">Ngày upload</th>
                    <th className="px-4 py-2.5" />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(doc => {
                    const fi = getFileIcon(doc.name)
                    return (
                      <tr key={doc.id} className="border-t border-gray-50 hover:bg-gray-50/50">
                        <td className="px-4 py-2.5">
                          <div className="flex items-center gap-2.5">
                            <div className={`w-8 h-8 rounded-lg ${fi.bg} flex items-center justify-center flex-shrink-0`}>
                              <i className={`ti ${fi.icon} ${fi.color}`} aria-hidden="true" />
                            </div>
                            <div>
                              <div className="text-[13px] font-medium">{doc.name}</div>
                              {doc.description && <div className="text-[11px] text-gray-400">{doc.description}</div>}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-2.5">
                          <Badge variant={CAT_BADGE[doc.category]??'gray'}>{doc.category}</Badge>
                        </td>
                        <td className="px-4 py-2.5 text-xs text-gray-400">{formatSize(doc.size)}</td>
                        <td className="px-4 py-2.5 text-xs text-gray-500">{doc.uploadedBy}</td>
                        <td className="px-4 py-2.5 text-xs text-gray-400">{formatStampTime(doc.uploadedAt).slice(0,10)}</td>
                        <td className="px-4 py-2.5">
                          <div className="flex gap-1.5 justify-end">
                            <a href={doc.url} target="_blank" rel="noreferrer" className="btn text-xs py-0.5 px-2">
                              <i className="ti ti-eye text-[11px]" aria-hidden="true" /> Xem
                            </a>
                            <a href={doc.url} download={doc.name} className="btn text-xs py-0.5 px-2">
                              <i className="ti ti-download text-[11px]" aria-hidden="true" />
                            </a>
                            <button className="flex items-center px-2 py-0.5 rounded-lg text-xs bg-red-500 text-white hover:bg-red-600 transition-colors"
                              onClick={() => deleteDocument(doc.id, user)}>
                              <i className="ti ti-x text-[11px]" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <UploadModal open={uploadOpen} onClose={() => setUploadOpen(false)} onUpload={handleUpload} />
    </>
  )
}
