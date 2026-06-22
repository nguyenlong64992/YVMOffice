# OfficeHub Backend — Hướng dẫn cài đặt trên Windows Server

## Kiến trúc sau khi deploy

```
Windows Server
├── PostgreSQL (port 5432)     ← database
├── Node.js API (port 3001)    ← backend
└── React build (port 80)      ← frontend (serve bằng http-server hoặc nginx)
```

---

## Bước 1: Cài Node.js

1. Vào https://nodejs.org → tải bản **LTS** (22.x)
2. Chạy installer, tick "Add to PATH"
3. Mở **Command Prompt**, kiểm tra:
   ```
   node --version
   npm --version
   ```

---

## Bước 2: Cài PostgreSQL

1. Vào https://www.postgresql.org/download/windows/
2. Tải và chạy installer
3. Trong quá trình cài:
   - Password cho user `postgres`: đặt gì đó nhớ được, ví dụ `postgres123`
   - Port: giữ mặc định `5432`
   - Locale: giữ mặc định
4. Sau khi cài xong, mở **pgAdmin** hoặc **psql**:
   ```sql
   -- Tạo user và database riêng cho app
   CREATE USER officehub WITH PASSWORD 'YaskawaDB2025';
   CREATE DATABASE officehub OWNER officehub;
   GRANT ALL PRIVILEGES ON DATABASE officehub TO officehub;
   ```

---

## Bước 3: Deploy Backend

1. Copy thư mục `officehub-backend` lên server (USB, share drive, hoặc git)

2. Mở Command Prompt trong thư mục `officehub-backend`:
   ```
   cd C:\officehub-backend
   ```

3. Tạo file `.env` (copy từ `.env.example`, điền đúng password):
   ```
   copy .env.example .env
   ```
   Mở `.env` bằng Notepad, sửa:
   ```
   DATABASE_URL="postgresql://officehub:YaskawaDB2025@localhost:5432/officehub"
   JWT_SECRET="đổi-chuỗi-này-thành-random-dài"
   ```

4. Cài dependencies:
   ```
   npm install
   ```

5. Tạo bảng database:
   ```
   npx prisma db push
   ```

6. Tạo tài khoản Admin mặc định:
   ```
   npm run db:seed
   ```

7. Chạy server:
   ```
   npm start
   ```
   Thấy `✅ OfficeHub API running on port 3001` là thành công.

8. Test thử:
   ```
   curl http://localhost:3001/api/health
   ```

---

## Bước 4: Chạy Backend như Windows Service (tự khởi động)

Cài `pm2` để backend tự restart khi server reboot:

```
npm install -g pm2
npm install -g pm2-windows-startup

cd C:\officehub-backend
pm2 start src/index.js --name officehub-api
pm2 save
pm2-startup install
```

---

## Bước 5: Deploy Frontend

1. Trên máy dev, build React app:
   ```
   cd officehub
   npm run build
   ```
   Ra thư mục `dist/`

2. Copy thư mục `dist/` lên server vào `C:\officehub-frontend\`

3. Cài http-server để serve static files:
   ```
   npm install -g http-server
   pm2 start "http-server C:\officehub-frontend -p 80" --name officehub-web
   pm2 save
   ```

4. Truy cập từ máy khác trong mạng:
   ```
   http://<IP-Server>
   ```

---

## Bước 6: Update Frontend để gọi Backend API

Trong file `officehub/.env` (tạo mới nếu chưa có):
```
VITE_API_URL=http://<IP-Server>:3001
```

Rebuild frontend sau khi thêm env:
```
npm run build
```

---

## Firewall Windows Server

Mở port cho cả mạng nội bộ:
1. Vào **Windows Defender Firewall** → **Advanced Settings**
2. **Inbound Rules** → **New Rule**
3. Port → TCP → `80, 3001` → Allow → tên: "OfficeHub"

---

## Cấu trúc thư mục trên server

```
C:\
├── officehub-backend\    ← Node.js API
│   ├── uploads\          ← file tài liệu upload
│   └── .env
└── officehub-frontend\   ← React build (dist/)
```

---

## Troubleshooting

**Lỗi "Cannot connect to database"**
→ Kiểm tra PostgreSQL đang chạy: `Services` → tìm `postgresql` → Start

**Lỗi "Port 3001 already in use"**
→ `netstat -ano | findstr :3001` → kill process đó

**Đồng nghiệp không vào được**
→ Kiểm tra firewall, đảm bảo dùng IP nội bộ (192.168.x.x) không phải localhost
