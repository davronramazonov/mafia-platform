# Mafia Platform

Telegram Mafia game platform monorepo: Telegram bot, Mini App, Fastify API, game engine, admin dashboard, and database schema.

## Implemented in the current demo scaffold
- Mobile-first dark Mini App home screen with Home, Rooms, and Profile views.
- Fastify API health/readiness endpoints.
- Demo room listing, room creation, and room joining endpoints.
- Server-side demo feature-access checks: FREE, PRO_ONLY, TEMPORARILY_FREE, DISABLED.
- Admin demo endpoints to change feature access, grant/revoke PRO, and inspect audit events.
- Admin dashboard UI for feature monetization and manual PRO management.
- Telegram bot `/start` and `/help` commands.
- Game-engine helpers for role distribution, assignment, phase transitions, and win checks.
- Prisma schema for users, feature access, subscriptions, and admin audit logs.
- Docker Compose for local PostgreSQL and Redis.

## Stack
Node.js 20+, TypeScript, Fastify, grammY, React, Vite, PostgreSQL, Prisma, Redis.

## Quick start
1. `npm install`
2. API: `npm run dev:api`
3. Mini App: `npm run dev:web`
4. Admin demo: `npm run dev:admin`
5. Bot: set `BOT_TOKEN` as an environment secret, then `npm run dev:bot`.

See [docs/demo-setup.md](docs/demo-setup.md) for details.

## Important
This is an early demo scaffold, not a production-ready released game. Demo API data is held in memory and resets on restart. Prisma is not yet connected to API persistence. Telegram Web App authentication, real-time multiplayer game orchestration, real voice chat, payment processing, secure production admin authentication, and hosting deployment remain to be implemented. The admin demo header is not safe for public deployment.
