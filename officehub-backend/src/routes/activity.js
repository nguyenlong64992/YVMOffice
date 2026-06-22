const router = require('express').Router()
const prisma = require('../lib/prisma')
const { authMiddleware } = require('../middleware/auth')

router.get('/', authMiddleware, async (req, res) => {
  try {
    res.json(await prisma.activityLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
    }))
  } catch (err) { res.status(500).json({ error: err.message }) }
})

module.exports = router
