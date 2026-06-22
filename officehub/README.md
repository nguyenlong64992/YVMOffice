# OfficeHub — Yaskawa Việt Nam

## Setup

```bash
cd officehub
npm install
npm run dev
```

Mở http://localhost:5173

## Cấu trúc project

```
src/
├── context/
│   └── AuthContext.jsx     # Auth + role (Admin/Manager/Employee)
├── store/
│   └── appStore.js         # Zustand store — workflows, devices, employees, announcements
├── components/
│   ├── layout/
│   │   ├── AppLayout.jsx   # Wrapper layout
│   │   └── Sidebar.jsx     # Nav + role switcher (dev)
│   └── ui/
│       └── index.jsx       # Modal, Topbar, Avatar, Badge, MetricCard, SlidePanel
├── pages/
│   ├── Dashboard.jsx
│   ├── Workflow.jsx
│   ├── Devices.jsx
│   ├── Employees.jsx
│   └── Settings.jsx
├── App.jsx                 # Router config
└── main.jsx
```

## Roles

| Role     | Quyền |
|----------|-------|
| Admin    | Toàn quyền: đăng thông báo, quản lý thiết bị, thêm user, cài đặt |
| Manager  | Duyệt workflow, xem thiết bị (không cấp phát) |
| Employee | Tạo workflow, xem thông báo, xem thiết bị trong profile |

Dev: đổi role qua dropdown dưới sidebar.

## Bước tiếp theo

- [ ] Kết nối Supabase (auth thật + DB)
- [ ] Workflow detail page (xem chi tiết từng bước, comment)
- [ ] Cấp phát thiết bị với modal chọn nhân viên
- [ ] Push notification realtime
- [ ] Export báo cáo PDF/Excel
