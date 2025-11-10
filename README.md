bcards API (Node.js + TypeScript)

A production‑ready REST API for managing users and business cards.

- Tech: Node.js, TypeScript, Express 5, Mongoose (MongoDB), JWT, Joi, CORS, morgan
- Auth: JWT with roles (admin, business, regular)
- Validation: Joi for users and cards
- Tests: Mocha + Chai + Supertest with mongodb‑memory‑server

Quick Start

1) Prerequisites
- Node.js 18+
- npm

2) Install
- `npm ci` (or `npm install`)

3) Configure env (.env)
- See `.env.example` for all vars:
  - `PORT=3000`
  - `MONGO_URI` (local or Atlas)
  - `JWT_SECRET` (strong random string)
  - `CORS_ORIGINS` (CSV whitelist of allowed origins)

4) Run
- Dev: `npm run dev`
- Build: `npm run build`
- Start: `npm start`
- Health check: `GET /health` → `{ status: 'ok' }`

5) Tests
- Run all: `npm test`
- Watch: `npm run test:watch`

6) Seed (optional)
- Requires `MONGO_URI` pointing to a running DB
- `npm run seed`

Endpoints (Summary)

Users
- `POST /users` — Register (public)
- `POST /auth/login` — Login (public)
- `GET /users` — Admin only
- `GET /users/:id` — Owner or admin
- `PUT /users/:id` — Owner (full update, validated)
- `PATCH /users/:id` — Owner or admin (partial update, validated)
- `PATCH /users/:id/business` — Owner (toggle isBusiness)
- `DELETE /users/:id` — Admin only

Cards
- `GET /cards` — All cards (public)
- `GET /cards/my-cards` — Authenticated user’s cards
- `GET /cards/:id` — Card by id (public)
- `POST /cards` — Business user or admin (validated)
- `PUT /cards/:id` — Owner or admin (validated)
- `PATCH /cards/:id` — Owner or admin (validated)
- `PATCH /cards/:id/like` — Toggle like (authenticated)
- `DELETE /cards/:id` — Owner or admin

Auth & Roles
- JWT payload includes: `_id`, `isBusiness`, `isAdmin`
- Business or admin may create cards
- Owner or admin may update/delete their own cards
- Admin can list all users and delete users

Validation
- Users: `registerSchema`, `loginSchema`, `updateSchema`
- Cards: `cardCreateSchema`, `cardUpdateSchema`

Logging & CORS
- morgan logs each request
- CORS restricted via `CORS_ORIGINS` (comma‑separated list). Requests without an Origin header (e.g., server‑to‑server, tests) are allowed.

Project Scripts
- `dev` — Start in dev (ts-node)
- `build` — Compile TypeScript to `dist/`
- `start` — Run compiled app (`dist/start.js`)
- `test`, `test:watch` — Run test suite
- `seed` — Seed sample users/cards into DB referenced by `MONGO_URI`

Notes
- Tests use an in‑memory MongoDB instance and do not touch your real database.
- If using a browser client, add its origin to `CORS_ORIGINS`.
- For production, set strong `JWT_SECRET` and use secure `MONGO_URI`.

