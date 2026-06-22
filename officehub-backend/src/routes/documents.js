const router = require('express').Router()
const multer = require('multer')
const path   = require('path')
const fs     = require('fs')
const prisma = require('../lib/prisma')
const { authMiddleware } = require('../middleware/auth')

const uploadDir = process.env.UPLOAD_DIR || './uploads'
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename:    (req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_')
    cb(null, `${Date.now()}_${safe}`)
  }
})
const upload = multer({
  storage,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 52428800 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf','.doc','.docx','.xls','.xlsx','.ppt','.pptx','.txt']
    const ext = path.extname(file.originalname).toLowerCase()
    cb(null, allowed.includes(ext))
  }
})

router.get('/', authMiddleware, async (req, res) => {
  try { res.json(await prisma.document.findMany({ orderBy: { createdAt: 'desc' } })) }
  catch (err) { res.status(500).json({ error: err.message }) }
})

router.post('/', authMiddleware, upload.array('files', 20), async (req, res) => {
  try {
    const { category, description } = req.body
    const user = req.user
    const docs = []

    for (const file of req.files) {
      const ext = path.extname(file.originalname).replace('.','').toLowerCase()
      const doc = await prisma.document.create({
        data: {
          name:        file.originalname,
          fileType:    ext,
          size:        file.size,
          category:    category || 'Khác',
          description: description || null,
          filePath:    `/uploads/${file.filename}`,
          uploadedBy:  user.name,
        }
      })
      docs.push(doc)
    }

    await prisma.activityLog.create({
      data: { name:user.name, initials:user.initials, desc:`Upload ${docs.length} tài liệu` }
    })
    res.status(201).json(docs)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const doc = await prisma.document.findUnique({ where: { id: req.params.id } })
    if (!doc) return res.status(404).json({ error: 'Not found' })
    // Delete file from disk
    const fullPath = path.join(process.cwd(), doc.filePath)
    if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath)
    await prisma.document.delete({ where: { id: req.params.id } })
    res.json({ ok: true })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

module.exports = router
