# OfficeHub Project Memory

Last updated: 2026-06-22

## Project

OfficeHub is an internal web app for Yaskawa Viet Nam. It is split into:

- `officehub/`: frontend React app.
- `officehub-backend/`: backend Express API.

Target deployment is an internal Windows Server:

- PostgreSQL on port `5432`.
- Node.js API on port `3001`.
- React static build served on port `80`.

## Frontend

Path: `officehub/`

Stack:

- React 18
- Vite 5
- React Router 6
- Zustand
- Tailwind CSS

Scripts:

- `npm run dev`: start Vite dev server.
- `npm run build`: build frontend to `dist/`.
- `npm run preview`: preview production build.

Main files:

- `src/App.jsx`: router config.
- `src/main.jsx`: app entry.
- `src/context/AuthContext.jsx`: current local auth/session/permissions logic.
- `src/store/appStore.js`: current local Zustand data/actions.
- `src/components/layout/AppLayout.jsx`: layout wrapper.
- `src/components/layout/Sidebar.jsx`: navigation.
- `src/components/ui/index.jsx`: shared UI components.
- `src/pages/Dashboard.jsx`
- `src/pages/Workflow.jsx`
- `src/pages/Devices.jsx`
- `src/pages/Employees.jsx`
- `src/pages/Documents.jsx`
- `src/pages/Settings.jsx`
- `src/pages/Login.jsx`
- `src/i18n/index.js`: Vietnamese/i18n strings.

Important frontend state:

- Frontend now uses the backend API for auth and main app data.
- `src/lib/api.js` stores JWT tokens and sends `Authorization: Bearer <token>`.
- `AuthContext.jsx` calls `/api/auth/login`, `/api/auth/me`, and `/api/auth/lang`.
- `appStore.js` loads and mutates data through backend endpoints for workflows, templates, devices, employees, departments, positions, announcements, activity, and documents.
- `Documents.jsx` uploads real files through `FormData` to `/api/documents`.
- `Devices.jsx` can assign available devices to employees through the backend.

Default local frontend login:

- Username: `Admin`
- Email: `admin@yaskawa.vn`
- Password: `Yaskawa$$2025`

Roles/permissions:

- `admin`: all pages and actions.
- `manager`: dashboard, workflow, devices, documents.
- `employee`: dashboard, workflow, documents.
- Position-specific permission matrix exists in the UI/store concept.

## Backend

Path: `officehub-backend/`

Stack:

- Node.js CommonJS
- Express 4
- Prisma 5
- PostgreSQL
- JWT auth
- bcryptjs
- multer for document uploads

Scripts:

- `npm run dev`: start API with nodemon.
- `npm start`: start API with Node.
- `npm run db:push`: run `prisma db push`.
- `npm run db:seed`: seed admin user and default workflow templates.
- `npm run studio`: open Prisma Studio.

Environment:

- Copy `.env.example` to `.env`.
- `DATABASE_URL="postgresql://officehub:YaskawaDB2025@localhost:5432/officehub"`
- `JWT_SECRET` must be changed for real deployment.
- `JWT_EXPIRES_IN="24h"`
- `PORT=3001`
- `UPLOAD_DIR="./uploads"`
- `MAX_FILE_SIZE=52428800`

API entry:

- `src/index.js`
- CORS currently allows `origin: '*'`.
- Serves uploaded files from `/uploads`.
- Health check: `GET /api/health`.

Backend route modules:

- `/api/auth`: login, current user, language update.
- `/api/users`: admin user CRUD.
- `/api/employees`: employee CRUD.
- `/api/departments`: department CRUD.
- `/api/positions`: position CRUD.
- `/api/workflows`: workflow instances and templates.
- `/api/devices`: device CRUD and assignment.
- `/api/documents`: document upload/list/delete.
- `/api/announcements`: announcements.
- `/api/activity`: activity log.

Backend auth:

- Login endpoint: `POST /api/auth/login` with `{ credential, password }`.
- Returns `{ token, user }`.
- Protected routes use `Authorization: Bearer <token>`.
- Seed admin account is created by `src/lib/seed.js`.

Seed backend login:

- Username: `Admin`
- Email: `admin@yaskawa.vn`
- Password: `Yaskawa$$2025`

## Database

Prisma schema path: `officehub-backend/prisma/schema.prisma`

Main models:

- `User`
- `Employee`
- `Department`
- `Position`
- `WorkflowTemplate`
- `Workflow`
- `Device`
- `DeviceAssignment`
- `Document`
- `Announcement`
- `ActivityLog`

Notable relationships:

- `Workflow.createdById -> User.id`
- `Workflow.templateId -> WorkflowTemplate.id`
- `DeviceAssignment.deviceId -> Device.id`
- `DeviceAssignment.employeeId -> Employee.id`
- `Announcement.createdById -> User.id`

## Current Product Modules

- Dashboard
- Workflow requests and approval steps
- Device inventory and assignment
- Employee management
- Document library/upload
- Announcements
- Settings for users, departments, positions, permissions, and workflow templates
- Activity log
- Vietnamese-first UI with role/permission controls

## Development Priorities

Recent integration completed:

1. Frontend auth is wired to backend JWT auth.
2. Frontend store is wired to backend API endpoints.
3. `/documents` route is enabled in the React router.
4. Backend auth middleware resolves the full current user from the database so activity logs have name/initials.

Remaining important next steps:

1. Normalize field names further between frontend and backend:
   - frontend uses `role_title` in some places.
   - backend uses `roleTitle`.
   - frontend local documents use `uploadedAt`/`url`.
   - backend documents use `createdAt`/`filePath`.
2. Add more visible error/loading states around API-backed pages.
3. Tighten production CORS from `'*'` to the actual internal frontend origin.
4. Consider upgrading `multer` from v1 to v2 later.

## Deployment Notes

Backend deployment:

1. Install Node.js LTS.
2. Install PostgreSQL.
3. Create `officehub` user/database.
4. Copy backend folder.
5. Create `.env`.
6. Run `npm install`.
7. Run `npx prisma db push`.
8. Run `npm run db:seed`.
9. Start with `npm start` or PM2.

Frontend deployment:

1. Copy `officehub/.env.example` to `officehub/.env`.
2. Set `VITE_API_URL=http://<IP-Server>:3001`.
3. Run `npm run build`.
4. Serve `dist/` on port `80` with `http-server`, nginx, IIS, or equivalent.

Open Windows Firewall inbound TCP ports:

- `80`
- `3001`

## Local Workspace Notes

The original zip files were:

- `C:\Users\long.nguyent\Downloads\officehub-backend.zip`
- `C:\Users\long.nguyent\Downloads\officehub_2.zip`

They were extracted into this workspace:

- `C:\Users\long.nguyent\Documents\app web nội bộ\officehub-backend`
- `C:\Users\long.nguyent\Documents\app web nội bộ\officehub`
