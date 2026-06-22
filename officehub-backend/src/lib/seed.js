require('dotenv').config()
const bcrypt = require('bcryptjs')
const prisma = require('./prisma')

async function main() {
  console.log('🌱 Seeding database...')

  // Admin account
  const existing = await prisma.user.findFirst({ where: { username: 'Admin' } })
  if (!existing) {
    const hashed = await bcrypt.hash('Yaskawa$$2025', 10)
    await prisma.user.create({
      data: {
        username:    'Admin',
        email:       'admin@yaskawa.vn',
        password:    hashed,
        name:        'Administrator',
        initials:    'AD',
        role:        'admin',
        dept:        'Ban Giám đốc',
        roleTitle:   'Administrator',
        permissions: { dashboard:true, workflow:true, devices:true, documents:true, employees:true, settings:true },
      }
    })
    console.log('✅ Admin account created: Admin / Yaskawa$$2025')
  } else {
    console.log('ℹ️  Admin already exists, skipping')
  }

  // Seed default workflow templates
  const tmplCount = await prisma.workflowTemplate.count()
  if (tmplCount === 0) {
    await prisma.workflowTemplate.createMany({
      data: [
        {
          name: 'Đề xuất mua sắm',
          description: 'Quy trình duyệt mua sắm thiết bị, văn phòng phẩm',
          icon: 'ti-shopping-cart',
          steps: [
            { id:'s1', label:'Kiểm tra',  approver:{ type:'role', role:'manager', display:'Bất kỳ Manager' } },
            { id:'s2', label:'Phê duyệt', approver:{ type:'role', role:'admin',   display:'Admin / Giám đốc' } },
          ],
          followers: [],
        },
        {
          name: 'Xin nghỉ phép',
          description: 'Yêu cầu nghỉ phép hàng năm, nghỉ bệnh',
          icon: 'ti-calendar-off',
          steps: [
            { id:'s1', label:'Trưởng phòng', approver:{ type:'role', role:'manager', display:'Bất kỳ Manager' } },
            { id:'s2', label:'Giám đốc',     approver:{ type:'role', role:'admin',   display:'Admin / Giám đốc' } },
          ],
          followers: [],
        },
      ]
    })
    console.log('✅ Default templates created')
  }

  console.log('🎉 Seed complete')
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
