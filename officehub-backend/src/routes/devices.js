// ── devices.js ────────────────────────────────────────────────
const router  = require('express').Router()
const prisma  = require('../lib/prisma')
const { authMiddleware, adminOnly } = require('../middleware/auth')

router.get('/', authMiddleware, async (req, res) => {
  try {
    const devices = await prisma.device.findMany({
      include: { assignments: { include: { employee: true } } },
      orderBy: { createdAt: 'desc' }
    })
    // Flatten for FE
    const result = devices.map(d => ({
      ...d,
      assignedTo: d.assignments[0]?.employee?.name ?? null,
      assignedDate: d.assignments[0]?.assignedAt
        ? new Date(d.assignments[0].assignedAt).toLocaleDateString('vi-VN') : null,
    }))
    res.json(result)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.post('/', authMiddleware, adminOnly, async (req, res) => {
  try { res.status(201).json(await prisma.device.create({ data: req.body })) }
  catch (err) { res.status(500).json({ error: err.message }) }
})

router.patch('/:id', authMiddleware, adminOnly, async (req, res) => {
  try { res.json(await prisma.device.update({ where: { id: req.params.id }, data: req.body })) }
  catch (err) { res.status(500).json({ error: err.message }) }
})

router.post('/:id/assign', authMiddleware, adminOnly, async (req, res) => {
  try {
    const { employeeId } = req.body
    await prisma.device.update({ where: { id: req.params.id }, data: { status:'assigned' } })
    await prisma.deviceAssignment.upsert({
      where: { deviceId_employeeId: { deviceId: req.params.id, employeeId } },
      create: { deviceId: req.params.id, employeeId },
      update: { assignedAt: new Date() }
    })
    const device = await prisma.device.findUnique({
      where: { id: req.params.id },
      include: { assignments: { include: { employee: true } } }
    })
    const user = req.user
    await prisma.activityLog.create({
      data: { name:user.name, initials:user.initials, desc:`Cấp phát ${device.name}` }
    })
    res.json(device)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

module.exports = router
