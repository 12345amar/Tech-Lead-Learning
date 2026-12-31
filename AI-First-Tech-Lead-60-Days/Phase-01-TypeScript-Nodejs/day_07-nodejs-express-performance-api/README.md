# Day 07 — Node.js + Express Performance API

A small runnable Express API demonstrating Redis cache-aside, TTL, pagination, request timing, and a replaceable data repository.

## Features

- Express REST API for listing and retrieving users.
- Redis cache-aside with a configurable TTL.
- Cache invalidation on user update.
- Pagination with `page` and `limit` query parameters.
- Request duration logging with a request ID.
- Liveness and readiness endpoints.
- Graceful shutdown for HTTP server and Redis.
- In-memory demo repository so the project runs without a database.

## Requirements

- Node.js 20 or newer.
- npm.
- Redis 6 or newer (optional for local demo; the app falls back to no-cache mode if Redis is unavailable).

## Setup

```bash
cd day_07-nodejs-express-performance-api
npm install
cp .env.example .env
npm run dev
```

Start Redis separately, for example with Docker:

```bash
docker run --name day07-redis -p 6379:6379 -d redis:7-alpine
```

Then set `REDIS_URL=redis://localhost:6379` in `.env` and restart the app.

## API endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health/live` | Process liveness |
| GET | `/health/ready` | Readiness, including Redis when configured as required |
| GET | `/api/users?page=1&limit=10` | List users with pagination |
| GET | `/api/users/:id` | Get one user (cache-aside) |
| PUT | `/api/users/:id` | Update user and invalidate cache |

Example:

```bash
curl 'http://localhost:3000/api/users?page=1&limit=5'
curl 'http://localhost:3000/api/users/1'
curl -X PUT 'http://localhost:3000/api/users/1' \
  -H 'Content-Type: application/json' \
  -d '{"name":"Updated User"}'
```

## Cache behaviour

1. `GET /api/users/:id` checks `user:<id>` in Redis.
2. A hit returns the cached JSON.
3. A miss reads from the demo repository and writes to Redis with `CACHE_TTL_SECONDS`.
4. `PUT /api/users/:id` updates the repository and deletes the matching cache key.

If Redis is unavailable and `REDIS_REQUIRED=false`, the service logs the problem and serves requests using the repository without caching. In production, choose an explicit failure policy based on the service's requirements.

## Project structure

```text
src/
├── app.js
├── routes/
│   └── userRoutes.js
├── services/
│   └── userService.js
├── config/
│   └── redis.js
└── middleware/
    └── requestLogger.js
package.json
.env.example
.gitignore
```

## Important design notes

- The repository is in-memory for learning. Data resets when the process restarts. Replace it with MySQL/PostgreSQL for persistence.
- For multiple API instances, use a shared Redis instance and a shared persistent database.
- This is a learning project, not a complete production service. Add authentication, validation, rate limiting, automated tests, secrets management, and database migrations before production use.
- Cache keys and invalidation must be extended when related data or list endpoints are cached.

## Performance experiment

1. Call `GET /api/users/1` once to populate the cache.
2. Call it again and compare `X-Response-Time` and server logs.
3. Stop Redis and observe fallback behaviour when `REDIS_REQUIRED=false`.
4. Explain why a warm cache can reduce source reads, but do not treat one local timing sample as a benchmark. Use repeatable load tests and p95/p99 measurements.

## Interview takeaway

**Measure first. Use cache-aside for suitable repeated reads. Set a TTL. Invalidate on writes. Keep app instances stateless. Optimise database access. Validate every change with load testing and monitoring.**