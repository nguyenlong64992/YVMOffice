// ── employees.js ──────────────────────────────────────────────
const router = require('express').Router()
const prisma = require('../lib/prisma')
const { authMiddleware, adminOnly } = require('../middleware/auth')

router.get('/', authMiddleware, async (req, res) => {
  try {
    const employees = await prisma.employee.findMany({ orderBy: { createdAt: 'asc' } })
    res.json(employees)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.post('/', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { name, username, email, dept, roleTitle, role, color, tc, avatar } = req.body
    const emp = await prisma.employee.create({
      data: { name, username, email, dept, roleTitle, role: role||'employee', color, tc, avatar }
    })
    res.status(201).json(emp)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.patch('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    const data = { ...req.body }
    delete data.initials
    const emp = await prisma.employee.update({ where: { id: req.params.id }, data })
    res.json(emp)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.delete('/:id', authMiddleware, adminOnly, async (req, res) => {
  try {
    await prisma.employee.delete({ where: { id: req.params.id } })
    res.json({ ok: true })
  } catch (err) { res.status(500).json({ error: err.message }) }
})

module.exports = router
