const router = require('express').Router()
const bcrypt = require('bcryptjs')
const prisma = require('../lib/prisma')
const { authMiddleware, adminOnly } = require('../middleware/auth')

// GET /api/users
router.get('/', authMiddleware, adminOnly, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id:true, username:true, email:true, name:true, initials:true,
        role:true, dept:true, roleTitle:true, permissions:true,
        employeeId:true, createdAt:true,
      },
      orderBy: { createdAt: 'asc' }
    })
    res.json(users)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// POST /api/users
router.post('/', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { name, username, email, password, role, dept, roleTitle, permissions, employeeId } = req.body
    if (!name || !username || !password)
      return res.status(400).json({ error: 'Thiếu thông tin bắt buộc' })

    const exists = await prisma.user.findFirst({ where: { OR: [{ username }, ...(email ? [{ email }] : [])] } })
    if (exists) return res.status(409).json({ error: 'Username hoặc email đã tồn tại' })

    const hashed  = await bcrypt.hash(password, 10)
    const initials = name.trim().split(' ').map(w=>w[0]).slice(-2).join('').toUpperCase()

    const user = await prisma.user.create({
      data: { name, username, email, password: hashed, role: role||'employee', dept, roleTitle, permissions, employeeId, initials },
      select: { id:true, username:true, email:true, name:true, initials:true, role:true, dept:true, roleTitle:true, permissions:true, employeeId:true }
    })
    res.status(201).json(user)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// PATCH /api/users/:id
router.patch('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    const { password, ...rest } = req.body
    const data = { ...rest }
    if (password) data.password = await bcrypt.hash(password, 10)
    if (data.name) data.initials = data.name.trim().split(' ').map(w=>w[0]).slice(-2).join('').toUpperCase()

    const user = await prisma.user.update({
      where: { id },
      data,
      select: { id:true, username:true, email:true, name:true, initials:true, role:true, dept:true, roleTitle:true, permissions:true, employeeId:true }
    })
    res.json(user)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// DELETE /api/users/:id
router.delete('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    if (id === req.user.id) return res.status(400).json({ error: 'Không thể xóa tài khoản đang đăng nhập' })
    await prisma.user.delete({ where: { id } })
    res.json({ ok: true })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

module.exports = router
