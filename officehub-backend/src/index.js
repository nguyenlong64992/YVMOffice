require('dotenv').config()
const express = require('express')
const cors    = require('cors')
const path    = require('path')
const fs      = require('fs')

const authRoutes         = require('./routes/auth')
const userRoutes         = require('./routes/users')
const employeeRoutes     = require('./routes/employees')
const deptRoutes         = require('./routes/departments')
const positionRoutes     = require('./routes/positions')
const workflowRoutes     = require('./routes/workflows')
const deviceRoutes       = require('./routes/devices')
const documentRoutes     = require('./routes/documents')
const announcementRoutes = require('./routes/announcements')
const activityRoutes     = require('./routes/activity')

const app  = express()
const PORT = process.env.PORT || 3001

// ── Middleware ────────────────────────────────────────────────
app.use(cors({
  origin: '*',  // tighten in production if needed
  methods: ['GET','POST','PUT','PATCH','DELETE'],
  allowedHeaders: ['Content-Type','Authorization'],
}))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))

// Serve uploaded files
const uploadDir = process.env.UPLOAD_DIR || './uploads'
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true })
app.use('/uploads', express.static(path.resolve(uploadDir)))

// ── Routes ────────────────────────────────────────────────────
app.use('/api/auth',          authRoutes)
app.use('/api/users',         userRoutes)
app.use('/api/employees',     employeeRoutes)
app.use('/api/departments',   deptRoutes)
app.use('/api/positions',     positionRoutes)
app.use('/api/workflows',     workflowRoutes)
app.use('/api/devices',       deviceRoutes)
app.use('/api/documents',     documentRoutes)
app.use('/api/announcements', announcementRoutes)
app.use('/api/activity',      activityRoutes)

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }))

// ── Global error handler ──────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' })
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ OfficeHub API running on port ${PORT}`)
})
