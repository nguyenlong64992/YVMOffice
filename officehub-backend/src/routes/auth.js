const router  = require('express').Router()
const bcrypt  = require('bcryptjs')
const jwt     = require('jsonwebtoken')
const prisma  = require('../lib/prisma')
const { authMiddleware } = require('../middleware/auth')

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { credential, password } = req.body
    if (!credential || !password)
      return res.status(400).json({ error: 'Vui lòng nhập tài khoản và mật khẩu' })

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { username: credential.trim() },
          { email:    credential.trim() },
        ]
      }
    })

    if (!user) return res.status(401).json({ error: 'Thông tin đăng nhập không đúng' })

    const valid = await bcrypt.compare(password, user.password)
    if (!valid) return res.status(401).json({ error: 'Thông tin đăng nhập không đúng' })

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    )

    const { password: _, ...safeUser } = user
    res.json({ token, user: safeUser })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/auth/me — verify token & return current user
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id:true, username:true, email:true, name:true, initials:true,
        role:true, dept:true, roleTitle:true, lang:true, permissions:true,
        employeeId:true, createdAt:true,
      }
    })
    if (!user) return res.status(404).json({ error: 'User not found' })
    res.json(user)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PATCH /api/auth/lang — update language preference
router.patch('/lang', authMiddleware, async (req, res) => {
  try {
    const { lang } = req.body
    const user = await prisma.user.update({
      where: { id: req.user.id },
      data: { lang },
      select: { id:true, lang:true }
    })
    res.json(user)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

module.exports = router
