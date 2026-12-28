# Mafia Platform — Architecture

## Services
- `apps/bot`: Telegram bot entry point and commands.
- `apps/web`: Telegram Mini App frontend.
- `apps/api`: Fastify HTTP API.
- `packages/game-engine`: game rules and state transitions.
- `packages/shared`: shared TypeScript contracts.
- `packages/database`: Prisma schema and database client package.

## Security boundaries
- Telegram identity must be verified server-side using Telegram Web App init data before issuing a session.
- Secret roles and night actions must never be included in public room responses.
- Admin endpoints require server-side authorization and every privileged change must be audited.
- Bot tokens and database credentials belong only in environment secrets, never in source control.

## Monetization
Feature access is controlled by `FeatureAccess` records. Each feature can be `FREE`, `PRO_ONLY`, `TEMPORARILY_FREE`, or `DISABLED`. Subscription grants are stored with start/end dates and grantor identity. Admin changes are written to `AdminAuditLog`.

## Voice
The game engine owns phase and player-alive state. A voice session manager applies those permissions to LiveKit rooms. Telegram group-call control is a separate integration and must not be assumed available through the Telegram Bot API.

## Current stage
Foundation scaffold only. Authentication, persistence integration, game sessions, realtime transport, admin UI, and deployment are not complete yet.
