# Enterprise Student Management System — Backend API

Modular, database-independent **Node.js + Express.js** backend foundation for the Enterprise Student Management System.

> **Current Phase Status:** **MySQL has not been implemented in this phase.** Persistent CRUD operations, live database-backed authentication/sessions, and real analytical reports are intentionally deferred to the separate MySQL 8 integration phase. All database-dependent routes enforce validation, authentication, and role/resource authorization boundaries first, then return an honest `501 Not Implemented` (`DATABASE_INTEGRATION_PENDING`) response.

---

## 1. Project Overview & Architecture

The backend isolates configuration, routing, middleware, input validation, controllers, service boundaries, and automated verification cleanly under `backend/` while keeping `frontend/` untouched:

```text
backend/
├── src/
│   ├── config/           # Zod env validation (env.js), Pino redaction logger (logger.js), Helmet/CORS/cookie config (security.js)
│   ├── constants/        # HTTP status & error codes (http-status.js), RBAC roles & resource scopes (roles.js)
│   ├── controllers/      # Thin Express adapters binding services via fromService(...)
│   ├── middleware/       # Auth, RBAC/IDOR authz, Zod validation, rate limiting, request ID logging, 404, global error handler
│   ├── routes/           # Versioned /api/v1 modular route mounts and reusable CRUD router builder
│   ├── services/         # Integration-ready domain boundaries delegating to pending.service.js until MySQL lands
│   ├── utils/            # AppError, asyncHandler/fromService, Argon2id password utility, standardized JSON responses
│   ├── validators/       # Reusable Zod request schemas (params, query, body)
│   ├── app.js            # Testable Express factory createApp(options)
│   └── server.js         # Production HTTP listener & graceful SIGINT/SIGTERM shutdown
├── tests/                # Vitest + Supertest suite (zero database dependency)
├── .env.example          # Environment placeholder template
├── .gitignore            # Ignores .env, node_modules, logs, and test artifacts
├── package.json          # ES module ("type": "module") scripts and pinned dependencies
└── vitest.config.js      # Node test runner config
```

---

## 2. Technology Stack & Requirements

- **Runtime:** Node.js `>= 20.0.0` (verified on `v24.11.0`), npm `>= 10.0.0` (verified on `11.6.1`)
- **Framework:** Express.js `4.x` using native ES modules (`"type": "module"`)
- **Security & Parsing:** `helmet`, `cors`, `express-rate-limit`, `argon2` (`argon2id`), `dotenv`, `pino`
- **Validation:** `zod`
- **Testing:** `vitest`, `supertest`
- **Excluded by Design in This Phase:** MySQL drivers, ORMs, SQL files, migrations, seeders, Redis, fake arrays/mock DB persistence, or frontend edits.

---

## 3. Installation & Environment Configuration

```powershell
cd "D:\my files\FULL STACK(Codec) INternship\STudent MAnagement\backend"
npm install
```

Copy `.env.example` to `.env` before running locally (`cp .env.example .env`) — never commit `.env` or real secrets:

| Variable | Purpose | Default |
|---|---|---|
| `NODE_ENV` | Runtime mode (`development`, `test`, `production`) | `development` |
| `HOST` / `PORT` | Network bind interface and port | `127.0.0.1` / `5000` |
| `API_PREFIX` | Versioned API base path | `/api/v1` |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowlist (wildcard rejected in production) | Local dev origins |
| `BODY_LIMIT` | Maximum JSON / URL-encoded body size | `100kb` |
| `LOG_LEVEL` | Pino log level (`silent` by default in `test`) | `info` |
| `RATE_LIMIT_WINDOW_MS` / `MAX` | General API sliding window limit | `900000` / `100` |
| `AUTH_RATE_LIMIT_WINDOW_MS` / `MAX` | Stricter auth endpoint limit | `900000` / `10` |
| `COOKIE_NAME` / `SECURE` / `SAME_SITE` | Documented session cookie configuration | `sms_session` / `false` / `lax` |
| `SESSION_SECRET` | Secret placeholder (`>= 32` non-placeholder chars enforced in production) | Dev placeholder |
| `DATABASE_ENABLED` | Guardrail enforcing `false` during backend-only phase | `false` |

---

## 4. Running the Server

- **Development (auto-reload):** `npm run dev`
- **Production:** `npm start` (handles `SIGINT`, `SIGTERM`, `unhandledRejection`, and `uncaughtException` cleanly)
- **API Base URL:** `http://127.0.0.1:5000/api/v1`

### Health Check

```http
GET /api/v1/health
```

Returns `200 OK` verifying Express runtime health without claiming any database connection:

```json
{
  "success": true,
  "message": "Backend is running",
  "data": {
    "service": "Student Management System API",
    "status": "healthy",
    "uptimeSeconds": 12,
    "timestamp": "2026-12-18T00:00:00.000Z"
  },
  "meta": null
}
```

---

## 5. REST API Route Structure (`/api/v1`)

All protected routes require an authenticated `req.user` session context and fail closed with `401 Unauthorized` when absent. Valid requests reaching unintegrated database boundaries return `501 Not Implemented` (`DATABASE_INTEGRATION_PENDING`).

| Module | Endpoints | Access Foundation |
|---|---|---|
| Health | `GET /health` | Public |
| Auth | `POST /auth/login` (public), `POST /auth/logout`, `GET /auth/me`, `POST /auth/change-password` | Common role-agnostic login + rate limit |
| Students | `GET /students`, `GET /students/:id`, `POST /students`, `PUT /students/:id`, `DELETE /students/:id` | `ADMIN`, scoped `FACULTY`/`STUDENT` reads; `ADMIN` mutations |
| Faculty | `GET /faculty`, `GET /faculty/:id`, `POST /faculty`, `PUT /faculty/:id`, `DELETE /faculty/:id` | `ADMIN`, self-scoped `FACULTY` reads; `ADMIN` mutations |
| Departments | `GET /departments`, `GET /departments/:id`, `POST /departments`, `PUT /departments/:id`, `DELETE /departments/:id` | Catalog reads for all roles; `ADMIN` mutations |
| Courses | `GET /courses`, `GET /courses/:id`, `POST /courses`, `PUT /courses/:id`, `DELETE /courses/:id` | Catalog reads for all roles; `ADMIN` mutations |
| Enrollments | `GET /enrollments`, `GET /enrollments/:id`, `POST /enrollments`, `PUT /enrollments/:id`, `DELETE /enrollments/:id` | Self-scoped `STUDENT`, `FACULTY` reads, `ADMIN` full access |
| Attendance | `GET /attendance`, `GET /attendance/:id`, `POST /attendance`, `PUT /attendance/:id` | Reads for all scoped roles; `ADMIN` & `FACULTY` writes |
| Academic Records | `GET /academic-records`, `GET /academic-records/:id`, `POST /academic-records`, `PUT /academic-records/:id` | Reads for all scoped roles; `ADMIN` & `FACULTY` writes |
| Notifications | `GET /notifications`, `GET /notifications/:id` | Scoped per authenticated user |
| Reports | `GET /reports/dashboard`, `GET /reports/students`, `GET /reports/attendance`, `GET /reports/academic-performance` | Strictly `ADMIN` |

---

## 6. Middleware, Validation, Auth & Security

- **Request Ordering:** `helmet` -> `requestLogger` (`X-Request-Id` correlation, zero body logging, Pino field redaction) -> strict allowlist `cors` -> `createApiRateLimiter` -> `express.json` / `express.urlencoded` with `BODY_LIMIT` -> `/api/v1` routers -> `notFoundHandler` -> `errorHandler`.
- **Zod Validation (`validateRequest`):** Validates `params`, `query`, and `body` cleanly via `.strict()` / typed schemas under `src/validators/`, mapping issues to HTTP `400 VALIDATION_ERROR`.
- **Authentication Architecture:** Single unified `POST /api/v1/auth/login` rejects client-submitted `role` fields and serves all user roles equally. Password hashing (`hashPassword`, `verifyPassword`, `needsRehash`) uses **Argon2id** (`64 MiB` memory, `3` iterations). `createAuthenticateUser` fails closed (`401`) unless a verified `sessionResolver` returns an active identity, ignoring custom identity headers or body claims.
- **Authorization Architecture:** `authorizeRoles` enforces `ADMIN | FACULTY | STUDENT` against verified `req.user.role` and rejects unrecognized roles (`403`). `authorizeResourceAccess` attaches `req.accessScope` and blocks cross-user student/faculty access (IDOR prevention).
- **Error Masking:** Production errors never expose stack traces or raw internal messages.

---

## 7. Automated Testing

No database is required to verify the backend:

```powershell
cd "D:\my files\FULL STACK(Codec) INternship\STudent MAnagement\backend"
npm run syntax-check
npm test
```

Test suites cover application initialization, environment validation, `/api/v1/health`, `404` & `500` error handling, malformed JSON (`400`), payload size limits (`413`), Helmet headers, CORS rejection (`403`), rate limiting (`429`), Argon2id hashing, fail-closed `401` authentication, RBAC/invalid-role/IDOR `403` guards, and consistent `501 DATABASE_INTEGRATION_PENDING` responses across endpoints.

---

## 8. Future MySQL 8 Integration Plan

1. **Database Connection Module:** Add a dedicated `src/config/database.js` pool layer and update `env.js` to permit `DATABASE_ENABLED=true` cleanly alongside MySQL credentials.
2. **Real Auth & Session Resolver:** Implement MySQL `users` table lookups + `verifyPassword(...)` inside `auth.service.js`, issue signed HTTP-only cookies or verified tokens using `buildSessionCookieOptions`, and wire a real `sessionResolver` into `createV1Router` / `createAuthenticateUser`.
3. **Repository/Query Migration:** Replace `createPendingServiceBoundary(...)` handlers inside `src/services/*.service.js` with parameterized MySQL queries honoring `req.accessScope` (`global`, `assigned-scope`, `self`) and relational integrity constraints across `departments`, `courses`, `students`, `faculty`, `enrollments`, `attendance`, and `academic_records`.
