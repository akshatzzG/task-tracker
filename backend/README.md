# Task Tracker API

A modular REST API for authenticated task management. It uses Express 5, MongoDB/Mongoose, JWT bearer access tokens, bcrypt password hashing, Zod request validation, and structured Pino logging.

## Architecture

`src/routes` maps endpoints to validation and controllers. Controllers translate HTTP requests and responses; `src/services` holds business rules and database operations; `src/models` defines indexed Mongoose schemas. Configuration, middleware, and response/error utilities are separate. The task service always scopes reads and writes by the user ID from verified authentication middleware.

```text
src/
  config/       environment, database, logger
  controllers/  HTTP handlers
  middleware/   authentication, validation, sanitization, errors
  models/       User and Task schemas
  routes/       versioned auth and task routes
  services/     authentication and task business logic
  utils/        API errors/responses, async wrapper, text sanitizer
  validators/   strict Zod request schemas
  app.js        Express application
  server.js     startup, process signals, database lifecycle
tests/          Jest/Supertest integration tests
postman/        importable Postman collection
```

## Requirements and Setup

- Node.js 20 or newer
- MongoDB 6 or newer, locally or through a managed MongoDB service

From this directory:

```sh
npm install
```

Copy `.env.example` to `.env`. Set `MONGODB_URI` to your database, and replace `JWT_SECRET` with a randomly generated value of at least 32 characters. Keep `.env` out of source control. Configure `CORS_ORIGIN` as a comma-separated list of exact frontend origins.

Start a local MongoDB service, then run:

```sh
npm run dev
```

For production, set `NODE_ENV=production` and all required environment values through the deployment platform's secret/configuration manager. Before deploying the API, run `npm run db:indexes` against the target database; this creates the schema indexes explicitly because automatic index builds are disabled in production. Existing duplicate user emails must be resolved before this command can create the unique email index. Then run `npm start`. The process exits unsuccessfully if configuration or the initial database connection fails. SIGINT/SIGTERM close the HTTP server and MongoDB connection gracefully.

## Environment

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `NODE_ENV` | No | `development` | `development`, `test`, or `production` |
| `PORT` | No | `3000` | HTTP port |
| `MONGODB_URI` | Yes | None | MongoDB connection URI |
| `JWT_SECRET` | Yes | None | HS256 signing secret, at least 32 characters |
| `JWT_EXPIRES_IN` | No | `15m` | Access token lifetime (`s`, `m`, `h`, or `d`) |
| `CORS_ORIGIN` | No | `http://localhost:5173,http://localhost:5174` | Comma-separated allowed origins |
| `AUTH_RATE_LIMIT_WINDOW_MS` | No | `900000` | Authentication request window |
| `AUTH_RATE_LIMIT_MAX` | No | `20` | Requests per IP per authentication window |
| `BCRYPT_SALT_ROUNDS` | No | `12` | bcrypt work factor (10–14) |

## API

All API responses use `{ "success", "message", "data", "errors" }`; list responses also include pagination `meta`. Error responses omit `data` and never include stack traces or database details. JSON request bodies are limited to 16 KB. Authentication uses `Authorization: Bearer <accessToken>`.

### Health

`GET /health` reports service/database readiness. It returns `200` when MongoDB is connected and `503` otherwise.

### Authentication

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | No | Create account |
| `POST` | `/api/v1/auth/login` | No | Authenticate and issue access token |
| `GET` | `/api/v1/auth/me` | Yes | Get current user |
| `POST` | `/api/v1/auth/logout` | Yes | Revoke all current access tokens for the account |

Registration body:

```json
{ "name": "Taylor Example", "email": "taylor@example.com", "password": "CorrectHorseBattery9" }
```

Passwords must be 12–128 characters and contain lowercase, uppercase, and numeric characters. Passwords are bcrypt-hashed and never returned. JWT access tokens are signed using HS256 and expire according to `JWT_EXPIRES_IN`. Logout increments a per-user token version, invalidating that user's previously issued access tokens.

### Tasks

All task endpoints require a bearer access token.

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/api/v1/tasks` | Create task |
| `GET` | `/api/v1/tasks` | List/filter/search/sort/paginate tasks |
| `GET` | `/api/v1/tasks/:id` | Get one task |
| `PATCH` | `/api/v1/tasks/:id` | Update supplied fields, including status |
| `DELETE` | `/api/v1/tasks/:id` | Delete task |

Create body (only the title is required):

```json
{
  "title": "Prepare release",
  "description": "Review the final checklist",
  "status": "pending",
  "priority": "high",
  "dueDate": "2026-12-01T17:00:00.000Z"
}
```

`status` is `pending`, `in-progress`, or `completed`; `priority` is `low`, `medium`, or `high`. `dueDate` is an ISO 8601 timestamp or `null`. The server derives task ownership from the verified token; client-supplied `userId` and unknown properties are rejected.

List query parameters:

| Parameter | Values | Default |
| --- | --- | --- |
| `status` | `pending`, `in-progress`, `completed` | No filter |
| `priority` | `low`, `medium`, `high` | No filter |
| `dueBefore` | ISO 8601 timestamp | No filter |
| `dueAfter` | ISO 8601 timestamp | No filter |
| `search` | Title substring, up to 100 characters | No filter |
| `sortBy` | `createdAt`, `dueDate` | `createdAt` |
| `sortOrder` | `asc`, `desc` | `desc` |
| `page` | Positive integer | `1` |
| `limit` | Integer 1–100 | `20` |

Example: `GET /api/v1/tasks?status=pending&priority=high&search=release&page=1&limit=10`.

Example error:

```json
{
  "success": false,
  "message": "Request validation failed",
  "errors": [{ "field": "body.title", "message": "String must contain at least 1 character(s)" }]
}
```

## Security and Operations

Helmet sets security headers. CORS allows only configured origins. Authentication endpoints have IP-based rate limits. Zod schemas reject unknown input fields; Mongo-style operators/dotted keys are rejected and Mongoose filter sanitization is enabled. User-provided text is stripped of HTML markup. Authorization checks are enforced at the database query boundary, returning 404 for inaccessible task IDs to avoid disclosing another user's records.

Use TLS at the ingress/load balancer, a managed MongoDB deployment with network restrictions and least-privilege credentials, a high-entropy secret manager value, backups, monitoring, and an external/shared rate-limit store when deploying multiple API replicas. The bundled rate limiter uses its default in-memory store and is not shared across instances. Configure reverse-proxy trust only when the deployment topology is known; this API does not blindly trust forwarded IP headers.

## Testing

```sh
npm test
```

Jest and Supertest exercise the API against `mongodb-memory-server`; its MongoDB binary may need to be downloaded on first run. The tests cover account registration/login/logout, invalid credentials/input, task CRUD, authentication, user isolation, search/filter/sort, and pagination.

## Postman

Import `postman/task-tracker-api.postman_collection.json`. Set collection variables `baseUrl` (for example `http://localhost:3000`) and `token` (the access token returned by login/register). The collection includes health, auth, and task requests.