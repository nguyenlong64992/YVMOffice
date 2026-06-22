const jwt = require('jsonwebtoken')
const prisma = require('../lib/prisma')

async function authMiddleware(req, res, next) {
  const header = req.headers.authorization
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'No token provided' })
  }
  try {
    const token = header.split(' ')[1]
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const user = await prisma.user.findUnique({
      where: { id: payload.id },
      select: {
        id:true, username:true, email:true, name:true, initials:true,
        role:true, dept:true, roleTitle:true, lang:true, permissions:true,
        employeeId:true,
      }
    })
    if (!user) return res.status(401).json({ error: 'Invalid or expired token' })
    req.user = user
    next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' })
  }
}

function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' })
  }
  next()
}

module.exports = { authMiddleware, adminOnly }
