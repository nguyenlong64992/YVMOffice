const router = require('express').Router()
const prisma = require('../lib/prisma')
const { authMiddleware, adminOnly } = require('../middleware/auth')

router.get('/', authMiddleware, async (req, res) => {
  try { res.json(await prisma.position.findMany({ orderBy: { name: 'asc' } })) }
  catch (err) { res.status(500).json({ error: err.message }) }
})
router.post('/', authMiddleware, adminOnly, async (req, res) => {
  try { res.status(201).json(await prisma.position.create({ data: { name: req.body.name, permissions: req.body.permissions } })) }
  catch (err) { res.status(500).json({ error: err.message }) }
})
router.patch('/:id', authMiddleware, adminOnly, async (req, res) => {
  try { res.json(await prisma.position.update({ where: { id: req.params.id }, data: req.body })) }
  catch (err) { res.status(500).json({ error: err.message }) }
})
router.delete('/:id', authMiddleware, adminOnly, async (req, res) => {
  try { await prisma.position.delete({ where: { id: req.params.id } }); res.json({ ok: true }) }
  catch (err) { res.status(500).json({ error: err.message }) }
})
module.exports = router
