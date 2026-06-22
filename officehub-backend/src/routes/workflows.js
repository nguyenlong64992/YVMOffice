const router = require('express').Router()
const prisma = require('../lib/prisma')
const { authMiddleware } = require('../middleware/auth')

function makeStamp(action, user) {
  return { action, username: user.username, name: user.name, initials: user.initials, timestamp: new Date().toISOString() }
}

router.get('/', authMiddleware, async (req, res) => {
  try {
    const workflows = await prisma.workflow.findMany({
      include: { template: true },
      orderBy: { createdAt: 'desc' }
    })
    res.json(workflows)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { templateId, title } = req.body
    const user = req.user

    const tmpl = await prisma.workflowTemplate.findUnique({ where: { id: templateId } })
    if (!tmpl) return res.status(404).json({ error: 'Template not found' })

    const steps = [
      { label:'Tạo yêu cầu', status:'done', approver:null, stamp: makeStamp('CREATED', user) },
      ...tmpl.steps.map((s,i) => ({ label:s.label, status:i===0?'active':'wait', approver:s.approver, stamp:null })),
    ]

    const wf = await prisma.workflow.create({
      data: {
        title, templateId, steps, followers: tmpl.followers,
        status: 'pending',
        progress: Math.round((1/steps.length)*100),
        assignee: { name: user.name, initials: user.initials },
        createdById: user.id,
      }
    })

    // Log activity
    await prisma.activityLog.create({
      data: { name:user.name, initials:user.initials, desc:`Tạo yêu cầu "${title}"` }
    })

    res.status(201).json(wf)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// POST /api/workflows/:id/approve
router.post('/:id/approve', authMiddleware, async (req, res) => {
  try {
    const user = req.user
    const wf   = await prisma.workflow.findUnique({ where: { id: req.params.id } })
    if (!wf) return res.status(404).json({ error: 'Workflow not found' })

    const steps    = wf.steps
    const activeIdx = steps.findIndex(s => s.status === 'active')
    if (activeIdx === -1) return res.status(400).json({ error: 'No active step' })

    const label = steps[activeIdx].label.toLowerCase()
    const stampAction = (label.includes('kiểm') || label.includes('check')) ? 'CHECKED' : 'APPROVED'

    const newSteps = steps.map((s, i) => {
      if (i === activeIdx) return { ...s, status:'done', stamp: makeStamp(stampAction, user) }
      if (i === activeIdx+1) return { ...s, status:'active' }
      return s
    })

    const doneCount = newSteps.filter(s => s.status==='done').length
    const isDone    = doneCount === newSteps.length

    const updated = await prisma.workflow.update({
      where: { id: req.params.id },
      data: {
        steps: newSteps,
        status: isDone ? 'done' : 'pending',
        progress: Math.round((doneCount/newSteps.length)*100),
      }
    })

    await prisma.activityLog.create({
      data: { name:user.name, initials:user.initials, desc:`Phê duyệt "${wf.title}"` }
    })

    res.json(updated)
  } catch (err) { res.status(500).json({ error: err.message }) }
})

// Workflow Templates
router.get('/templates', authMiddleware, async (req, res) => {
  try { res.json(await prisma.workflowTemplate.findMany({ orderBy: { createdAt: 'asc' } })) }
  catch (err) { res.status(500).json({ error: err.message }) }
})
router.post('/templates', authMiddleware, async (req, res) => {
  try { res.status(201).json(await prisma.workflowTemplate.create({ data: req.body })) }
  catch (err) { res.status(500).json({ error: err.message }) }
})
router.patch('/templates/:id', authMiddleware, async (req, res) => {
  try { res.json(await prisma.workflowTemplate.update({ where: { id: req.params.id }, data: req.body })) }
  catch (err) { res.status(500).json({ error: err.message }) }
})
router.delete('/templates/:id', authMiddleware, async (req, res) => {
  try { await prisma.workflowTemplate.delete({ where: { id: req.params.id } }); res.json({ ok: true }) }
  catch (err) { res.status(500).json({ error: err.message }) }
})

module.exports = router
