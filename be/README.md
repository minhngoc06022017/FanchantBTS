# be/ — Backend

Chưa khởi tạo. Stack dự kiến (theo skill `fullstack-web-playbook`):

- NestJS + TypeScript
- Prisma + MySQL (chạy MySQL bằng Docker)
- JWT access/refresh token trong cookie HttpOnly, phân quyền Role–Permission
- Swagger tại `/api/docs`

## Việc BE sẽ đảm nhận cho game

- Giữ đáp án của ngày ở server, để người chơi không xem được trong code FE
- API kiểm tra lượt đoán và trả kết quả so sánh từng thuộc tính
- Tài khoản người chơi, lưu lịch sử, chuỗi ngày thắng, thống kê
- Trang admin quản lý dữ liệu (thay cho các file `data.js`, `quotes.js` viết tay)

## Khởi tạo (khi bắt đầu)

```powershell
npx @nestjs/cli new . --package-manager npm --skip-git
```
