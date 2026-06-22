// ── announcements.js ──────────────────────────────────────────
const router = require('express').Router()
const prisma = require('../lib/prisma')
const { authMiddleware } = require('../middleware/auth')

router.get('/', authMiddleware, async (req, res) => {
  try {
    res.json(await prisma.announcement.findMany({
      include: { createdBy: { select: { name:true, initials:true } } },
      orderBy: { createdAt: 'desc' }
    }))
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, type, badgeLabel, to, dotColor, badge } = req.body
    const ann = await prisma.announcement.create({
      data: { title, type, badgeLabel, to, dotColor, badge, createdById: req.user.id },
      include: { createdBy: { select: { name:true } } }
    })
    await prisma.activityLog.create({
      data: { name:req.user.name, initials:req.user.initials, desc:`Đăng thông báo "${title}"` }
    })
    res.status(201).json(ann)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

module.exports = router
