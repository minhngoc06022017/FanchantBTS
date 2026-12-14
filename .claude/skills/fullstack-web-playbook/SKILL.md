---
name: fullstack-web-playbook
description: Sổ tay xây dựng website fullstack JavaScript/TypeScript theo đúng những gì người dùng đã học (khóa CyberSoft node_52 và các khóa FE). Dùng khi người dùng muốn tạo, thiết kế, sửa hoặc review một website, API, database, giao diện React/Next.js, hoặc triển khai Docker/CI/CD. Áp dụng cả khi chỉ nói chung chung như "làm web", "viết API", "làm trang admin", "deploy". Chứa stack chuẩn, cấu trúc thư mục, quy ước code, luồng đăng nhập/phân quyền, những điểm phải nâng cấp để đạt chuẩn chuyên nghiệp, và nhật ký kiến thức mới.
---

# Sổ tay Fullstack Web

> File này mô tả **cách người dùng xây web**. Khi đọc file này, hãy build theo đúng hướng dưới đây: dùng stack và quy ước họ đã quen, đồng thời áp dụng các **nâng cấp chuyên nghiệp** ở mục 8 (đừng sao chép lại các lỗi của code mẫu khi dạy học).
>
> Cập nhật lần cuối: 2026-12-14 · Phiên bản 3
>
> Bản gốc: repo GitHub `minhngoc06022017/FanchantBTS`, đường dẫn `.claude/skills/fullstack-web-playbook/SKILL.md`.

## 0. Cách làm việc với người dùng

- Giao tiếp bằng **tiếng Việt**. Thuật ngữ kỹ thuật giữ nguyên tiếng Anh (middleware, guard, DTO...).
- Người dùng đang **học để làm chuyên nghiệp**. Hãy giải thích *vì sao* chọn cách làm, không chỉ đưa code. Comment code bằng tiếng Việt, ngắn gọn, ở những chỗ không hiển nhiên.
- Ưu tiên tái sử dụng kiến thức đã học. Khi đưa vào công nghệ mới, nói rõ nó thay thế hoặc bổ sung cái gì họ đã biết.
- Làm theo từng bước nhỏ, chạy được ngay (ví dụ: DB → API → test bằng Swagger/Postman → FE).
- Chỉ làm sản phẩm **nguyên bản**: không sao chép một website hoặc game có sẵn (tên, hình ảnh, tài sản). Được phép lấy cảm hứng từ cơ chế hoặc thể loại.
- Không commit `.env`, file `client_secret*.json` hay bất kỳ secret nào.

## 1. Nền tảng đã học (bản đồ kiến thức)

| Tầng | Đã học |
|---|---|
| FE nền tảng | HTML5, CSS3, Sass, Tailwind, Bootstrap, UX/UI cơ bản, Git |
| JavaScript | DOM, điều kiện, vòng lặp, function, array, object, OOP, ES6+ (destructuring, spread, arrow, module, async/await), callback/Promise, AJAX/axios |
| TypeScript | type, interface, enum, tuple, generic, class |
| React | Vite, function component + hooks, props/state, event, conditional rendering, list, form (Formik + Yup) |
| Server state | TanStack Query (`useQuery`, `useMutation`, `useQueryClient.invalidateQueries`, `staleTime`, `enabled`...) |
| Next.js | App Router, route group `(auth)`, `[id]`, layout/template, SSR/SSG/ISR/CSR, `next/image`, `next/link`, `useRouter`, middleware, API routes, Server Actions, next-intl (i18n) |
| Database | MySQL (CRUD, JOIN, quan hệ 1-1/1-N/N-N, khóa ngoại), TablePlus, Docker để chạy MySQL |
| ORM | Sequelize (code-first, database-first), **Prisma** (chính) |
| Express | Express 5, mô hình MVC (router → controller → service), CORS, dotenv, error handler tập trung, Swagger, GraphQL, Multer (upload local và Cloudinary), Nodemailer, Socket.IO |
| Auth | bcrypt, JWT access + refresh token, Passport Google OAuth 2.0, 2FA (TOTP/Google Authenticator), phân quyền Role–Permission |
| NestJS | Module, Controller, Service, DI, DTO + `ValidationPipe`, Guard + Passport strategy, custom decorator (`@Public`, `@SkipPermission`), `@nestjs/config` |
| Test/Debug | Jest (unit test), debug trên VS Code, Postman (script lưu token) |
| DevOps | Docker (multi-stage), docker-compose, GitHub Actions CI (build + push Docker Hub) và CD (self-hosted runner trên VPS pull + `compose up`), nginx, VPS DigitalOcean |

## 2. Stack mặc định cho dự án mới

Khi không có yêu cầu khác, dùng:

- **Monorepo** gồm 2 thư mục: `be/` (NestJS) và `fe/` (Next.js), cộng thêm `docker-compose.yml` ở gốc.
- **BE**: NestJS + TypeScript + Prisma + MySQL. Express 5 chỉ dùng cho API rất nhỏ hoặc khi luyện tập.
- **FE**: Next.js (App Router) + TypeScript + Mantine (UI) + Tailwind (layout nhanh) + TanStack Query (server state) + Zustand (client state nhỏ) + axios + next-intl. Form: Formik + Yup (hoặc react-hook-form + zod khi muốn dùng chung schema).
- **Realtime**: Socket.IO. **Upload**: Cloudinary. **Mail**: Nodemailer.
- **Chạy local**: MySQL trong Docker, quản lý bằng TablePlus.
- **Deploy**: Docker image → Docker Hub → VPS qua GitHub Actions, nginx làm reverse proxy + HTTPS.

Không dùng cùng lúc Redux, Zustand và Context cho cùng một việc. Dữ liệu lấy từ server thì để TanStack Query quản lý, state giao diện thì dùng Zustand.

## 3. Database & Prisma

### Mẫu bảng (luôn có các cột hệ thống)

```sql
CREATE TABLE IF NOT EXISTS `TABLE_TEMPLATE` (
  `id` INT PRIMARY KEY NOT NULL AUTO_INCREMENT,
  -- các cột nghiệp vụ ở đây
  `deletedBy` INT NOT NULL DEFAULT 0,
  `isDeleted` TINYINT(1) NOT NULL DEFAULT 0,
  `deletedAt` TIMESTAMP NULL DEFAULT NULL,
  `createdAt` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updatedAt` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

- Tên bảng PascalCase số nhiều (`Users`, `Articles`, `ChatGroups`), cột camelCase.
- **Xóa mềm**: đặt `isDeleted = 1`, `deletedAt`, `deletedBy`. Mọi truy vấn đọc phải lọc `isDeleted: false`.
- Quan hệ N-N dùng bảng trung gian (ví dụ `RolePermission`, `ChatGroupMembers`).
- Bảng auth chuẩn: `Roles`, `Permissions (name, endpoint, method, module)`, `RolePermission (roleId, permissionId, isActive)`, `Users (email unique, password nullable, googleId, facebookId, roleId default 2, avatar)`. Role 1 = ADMIN (bỏ qua kiểm tra quyền), role 2 = USER.

### Prisma

- Dùng phiên bản **prisma và @prisma/client giống nhau**. Với NestJS, đã ghim `prisma@6.19.0` vì bản 7 gây lỗi lúc học. Nếu đổi phiên bản, kiểm tra kỹ `generator` (`moduleFormat = "cjs"` cho Nest) và `prisma.config.ts` (`import 'dotenv/config'`).
- Client sinh ra đặt trong `src/.../prisma/generated/prisma` và thêm thư mục đó vào `.gitignore`.
- **Dự án mới: dùng `npx prisma migrate dev`** (schema là nguồn chuẩn, có lịch sử migration) thay vì `db pull`. `db pull` chỉ dùng khi tiếp nhận một DB có sẵn.
- Field `updatedAt` dùng `@updatedAt`, thêm `@@index` cho cột hay lọc hoặc là khóa ngoại.
- Seed dữ liệu (roles, permissions, admin) bằng `prisma/seed.ts`.

## 4. Backend

### 4.1 Express 5 (cấu trúc đã học)

```
server.js
src/
  routers/        root.router.js (mount /api), <module>.router.js
  controllers/    nhận req, gọi service, trả responseSuccess
  services/       logic nghiệp vụ + Prisma
  common/
    app-error/    appError (error handler cuối cùng)
    helpers/      exception.helper (BadRequest/Unauthorized/Forbidden), function.helper (responseSuccess/Error), status-code, build-query
    middlewares/  protect (JWT), check-permission (RBAC)
    constant/     app.constant.js (đọc env)
    prisma/ passport/ multer/ cloudinary/ node-mailler/ socket/ swagger/ graphql/
```

Thứ tự middleware trong `server.js`: `express.json()` → `cors({ origin: [...] })` → `helmet()` → `morgan('dev')` → `passport.initialize()` → `express.static('public')` → `app.use('/api', rootRouter)` → `app.use(appError)` (luôn cuối cùng). Dùng `http.createServer(app)` để gắn Socket.IO.

Express 5 tự bắt lỗi của hàm async, nên controller không cần try/catch. Chỉ cần `throw new BadRequestException(...)` trong service.

### 4.2 NestJS (mặc định cho dự án mới)

```
src/
  main.ts                 global prefix 'api', ValidationPipe({ transform, whitelist, forbidNonWhitelisted }), global guards, Swagger, CORS, helmet
  app.module.ts           ConfigModule.forRoot({ isGlobal: true }) + các module
  modules-api/<feature>/  controller, service, module, dto/ (nest g resource modules-api/<feature>)
  modules-system/         prisma/ (PrismaService), token/ (TokenService), mail/, cloudinary/, socket/
  common/
    constant/ decorators/ (@Public, @SkipPermission, @User) guard/ (protect, check-permission + strategy) helper/ (build-query) filters/ interceptors/
```

- Luồng request: Middleware → **Guard** (Protect → CheckPermission) → Interceptor → **Pipe** (validate DTO) → Controller → Service → Interceptor (bọc response) → Exception Filter.
- `ProtectGuard` là guard toàn cục và bỏ qua những route có `@Public()`. `CheckPermissionGuard` bỏ qua `@SkipPermission()` và role admin.
- **Mọi DTO phải có decorator `class-validator`** (`@IsEmail`, `@IsString`, `@MinLength`, `@IsInt`, `@Type(() => Number)`...). Không để DTO rỗng.
- Bọc response chuẩn bằng một `ResponseInterceptor` toàn cục, xử lý lỗi bằng một `AllExceptionsFilter` thay vì gọi `responseSuccess` thủ công ở mỗi controller.

### 4.3 Chuẩn response API

```json
{ "status": "success", "statusCode": 200, "message": "Get all articles successfully", "data": {} }
{ "status": "error", "statusCode": 400, "message": "Người dùng đã tồn tại" }
```

Phân trang: `GET /api/article?page=1&pageSize=10&filters={"title":"abc"}` trả về `data = { page, pageSize, totalItem, totalPage, items }`.

### 4.4 Auth & phân quyền

- Đăng ký: kiểm tra email đã tồn tại chưa, hash mật khẩu bằng `bcrypt` (salt 10), không bao giờ trả `password` về client.
- Đăng nhập: trả cặp token. Access token sống ngắn (**15 phút**), refresh token dài (**7 ngày**), dùng 2 secret khác nhau.
- **Chuẩn chuyên nghiệp: token nằm trong cookie HttpOnly** (`Secure`, `SameSite=Lax`, refresh cookie có `path=/api/auth/refresh-token`), không lưu ở localStorage và không truyền qua URL. FE gọi axios với `withCredentials: true`.
- Refresh: **xoay vòng token** (mỗi lần refresh cấp token mới và thu hồi token cũ). Lưu hash của refresh token trong bảng `RefreshTokens (userId, tokenHash, expiresAt, revokedAt, userAgent)` để logout hoặc thu hồi được.
- Google OAuth: Passport `google-oauth20` → callback tạo user nếu chưa có → set cookie → redirect FE.
- 2FA: TOTP (Google Authenticator) có QR code, bước xác minh riêng sau khi nhập đúng mật khẩu.
- RBAC: permission = `method + endpoint` (ví dụ `GET /api/article/:id`), kiểm tra theo `roleId` của user qua `RolePermission.isActive`.
- **Quy ước mã lỗi với FE** (đã thống nhất trong repo FE): 401 = phiên không hợp lệ (FE logout), 403 + access token hết hạn = FE gọi refresh rồi gửi lại request **một lần**. Với dự án mới, nên tách rõ hơn: hết hạn trả `401` kèm `code: "TOKEN_EXPIRED"`, thiếu quyền trả `403`.

### 4.5 Upload, mail, realtime, docs

- Multer: `diskStorage` để lưu local trong `public/images`, `memoryStorage` khi đẩy lên Cloudinary. Giới hạn dung lượng và kiểm tra mimetype.
- Mail gửi bất đồng bộ, không chặn response. Không viết cứng địa chỉ người nhận.
- Socket.IO: xác thực bằng token lúc handshake, mỗi cuộc chat là một room (`chatGroupId`), cuộc chat 1-1 có khóa `keyForChatOne`.
- Swagger ở `/api/docs`, bật `persistAuthorization`.

## 5. Frontend (Next.js)

```
src/
  app/                (auth)/login, (auth)/register, (client)/(home), (client)/profile, admin/..., login-callback, layout.tsx, not-found.tsx
  page/               component trang thực tế (app/*/page.tsx chỉ import từ đây)
  components/         theo tính năng: article/, chat/, modal/, custom/, skeletons/, provider/ (Mantine, TanStack, Socket, Toast...)
  layouts/            ClientLayout, AdminLayout, AuthLayout
  api/
    core.api.ts       axios instance + interceptor refresh token (dùng chung một refreshPromise)
    services/*.api.ts gọi API, trả { status, message, data }
    tantask/*.tanstack.ts  hook useQuery/useMutation bọc services
  constant/           endpoint.constant, router.constant, app.constant (NEXT_PUBLIC_*)
  helpers/ hooks/ stores/ (zustand) types/ i18n/ styles/
messages/en.json, vi.json   (next-intl)
```

Quy trình thêm một tính năng FE:

1. Khai báo type trong `types/<feature>.type.ts`.
2. Thêm endpoint vào `constant/endpoint.constant`.
3. Viết hàm gọi API trong `api/services/<feature>.api.ts`.
4. Viết hook trong `api/tantask/<feature>.tanstack.ts`: queryKey là `["get-all-article", payload]`; mutation `onSuccess` gọi `invalidateQueries`.
5. Viết component, có đủ 4 trạng thái **loading (skeleton) / error / empty / data**.
6. Thêm chuỗi i18n vào `messages/*.json`.

UI: Mantine theme hỗ trợ dark/light, responsive mobile-first, `next/image` cho ảnh, toast thông báo kết quả mutation. Biến môi trường FE phải có tiền tố `NEXT_PUBLIC_` và được truyền lúc build Docker qua `ARG`.

## 6. DevOps

- `.env` + `.env.example` (commit file example, không commit `.env`). Đọc env tập trung trong một file constant/config, **không `console.log` secret**.
- Dockerfile multi-stage (deps → builder → runner), Next.js dùng `output: 'standalone'`.
- `docker-compose.yml` gồm: `mysql` (có volume), `be`, `fe`, `nginx`.
- CI (`.github/workflows/ci.yml`): push `main` → lint + test → build image → push Docker Hub (secret lưu trong GitHub Secrets).
- CD (`cd.yml`): `workflow_run` sau khi CI xong → chạy self-hosted runner trên VPS → `docker compose pull && up -d && docker image prune -af`.
- Dùng `dive` để soi dung lượng image.

## 7. Công cụ

Node 22, npm, nodemon (Express), Nest CLI, Prisma CLI, Postman (script `pm.globals.set("accessToken", ...)`), TablePlus, Docker Desktop, jwt.io, VS Code snippets cho router/controller/service CRUD.

## 8. Checklist chuyên nghiệp (code mẫu lúc học còn thiếu, dự án thật phải có)

- [ ] **Validate mọi input**: DTO + class-validator (Nest) hoặc zod (Express).
- [ ] **Whitelist filter/sort**: `buildQuery` chỉ cho lọc những field cho phép (không bao giờ lọc được `password`). Đặt `pageSize` tối thiểu 1, tối đa khoảng 100.
- [ ] Không trả `stack` lỗi về client khi chạy production. Log có cấu trúc (pino hoặc winston).
- [ ] Không log secret. CORS chỉ cho phép domain thật.
- [ ] `helmet`, rate limit (`@nestjs/throttler` / `express-rate-limit`) cho login, register, refresh.
- [ ] Token trong cookie HttpOnly, refresh token có xoay vòng và thu hồi được.
- [ ] Mã lỗi HTTP đúng nghĩa (400 validate, 401 chưa xác thực, 403 không đủ quyền, 404, 409 trùng dữ liệu).
- [ ] Dùng transaction (`prisma.$transaction`) khi ghi nhiều bảng.
- [ ] Migration + seed, index cho cột hay truy vấn.
- [ ] Test: unit test service (Jest) + e2e cho luồng auth.
- [ ] ESLint + Prettier, TypeScript `strict`.
- [ ] Swagger mô tả đủ DTO và response.
- [ ] FE: xử lý loading/error/empty, chặn route bằng middleware, có SEO metadata, kiểm tra accessibility cơ bản.
- [ ] Healthcheck endpoint `/api/health`, có backup DB.

## 9. Quy trình build một website mới

1. Chốt ý tưởng và danh sách tính năng (MVP trước).
2. Thiết kế DB (ERD) → `schema.prisma` → migrate + seed.
3. Khởi tạo BE NestJS: config, Prisma, auth, guard → từng module CRUD → Swagger → test.
4. Khởi tạo FE Next.js: provider, layout, core.api → trang auth → từng tính năng theo quy trình ở mục 5.
5. Viết Docker + compose chạy local cả hệ thống → CI/CD → deploy VPS + domain + HTTPS.
6. Review lại theo checklist mục 8.

## 10. Dự án đã/đang làm

| Dự án | Mô tả | Trạng thái |
|---|---|---|
| node_52 ExpressJS | Mạng xã hội mini: bài viết, auth, Google login, RBAC, chat Socket.IO, GraphQL, upload | Đã học xong (code mẫu của lớp) |
| node_52 NestJS | Port phần auth + article sang Nest với guard/strategy | Đã học xong |
| node_fe_nextjs | FE cho mạng xã hội: admin role/permission, chat, 2FA, i18n, Docker CI/CD | Code mẫu tham khảo |
| Loldle (vanilla JS), repo FanchantBTS: FE ở `fe/`, BE (sắp làm) ở `be/` | Game đoán hằng ngày, i18n, gọi API ngoài | Dở dang. Đây là bản sao game có sẵn, nếu phát triển tiếp thì chuyển thành game nguyên bản (giữ cơ chế đoán hằng ngày) |

## 11. Nhật ký kiến thức mới

> Mỗi khi người dùng học thêm điều gì, thêm một dòng vào đây (mới nhất ở trên) và cập nhật mục liên quan ở phía trên nếu nó thay đổi cách build. Tăng "Phiên bản" ở đầu file.

| Ngày | Kiến thức | Áp dụng thế nào |
|---|---|---|
| 2026-12-14 | Chia repo FanchantBTS thành monorepo `fe/` + `be/` | Phiên bản 3: một repo cho mỗi sản phẩm, FE và BE chung repo |
| 2026-12-14 | Đưa sổ tay và Loldle lên repo FanchantBTS | Phiên bản 2: bản trong repo là bản gốc |
| 2026-12-14 | Tạo sổ tay từ tài liệu khóa CyberSoft (BE node_52 + FE) | Phiên bản 1 |

## 12. Cách cập nhật file này (dành cho Claude)

Khi người dùng nói "thêm kiến thức mới" hoặc vừa học xong một công nghệ hay kỹ thuật:

1. Thêm một dòng vào mục 11.
2. Cập nhật bảng mục 1. Nếu công nghệ đó trở thành lựa chọn mặc định thì sửa cả mục 2 và các mục chi tiết.
3. Nếu có quy ước mới (cấu trúc thư mục, mã lỗi, mẫu code), sửa đúng mục đó. Không viết trùng ở nhiều nơi.
4. Tăng phiên bản và ngày cập nhật ở đầu file. Giữ file gọn: thông tin cũ không còn đúng thì sửa hoặc xóa, đừng để chồng lên nhau.
5. Sửa bản trong repo FanchantBTS (bản gốc), rồi chép đè sang `~/.claude/skills/fullstack-web-playbook/SKILL.md` để Claude Code dùng được ở mọi thư mục. Commit với message dạng `docs(skill): ...`.
