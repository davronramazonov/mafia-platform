# Shadow City — Technical Architecture v1.0

## 1. Current baseline

The repository currently contains a React/Vite frontend and a Fastify API. The API store is in-memory and demo-oriented. Existing room and game endpoints are a prototype, not production multiplayer infrastructure. The existing UI and components can be reused selectively.

## 2. Target architecture

- Web client: React, TypeScript, Vite.
- API: Fastify, TypeScript.
- Real-time transport: WebSocket (authenticated connection).
- Database: PostgreSQL.
- ORM and migrations: Prisma.
- Ephemeral coordination, presence and timers: Redis.
- Static assets: versioned object storage/CDN.
- Observability: structured logs, metrics, error reporting and health checks.

## 3. Service boundaries

### Identity
Registration, login, Telegram identity verification, sessions, account status.

### City
Public announcements, districts, events and navigation metadata.

### Matchmaking and rooms
Room discovery, creation, membership, capacity, visibility, invitations and host permissions.

### Game engine
Ruleset versions, role allocation, phase transitions, action validation, resolution, win checks and match reports.

### Progression
XP, achievements, titles, cosmetic inventory and seasonal statistics.

### Social
Friends, clubs, invitations, moderation and reports (later).

### Admin
Feature flags, moderation, audit log and operational controls.

## 4. Security boundaries

- Never trust userId supplied in a request body as proof of identity.
- Derive actor identity from a verified session/JWT.
- Validate WebSocket membership and permissions on every command.
- Keep private roles, objectives and actions out of public serializers.
- Apply rate limits to authentication, room creation, chat and actions.
- Use schema validation at all API boundaries.
- Keep secrets in environment variables; never commit credentials.
- Record moderation and administrative actions in an audit log.

## 5. Persistence model (target)

Core tables:
- User
- AuthIdentity
- Session
- PlayerProfile
- Room
- RoomMember
- Match
- MatchPlayer
- MatchEvent
- MatchAction (private access)
- Vote
- Ruleset
- ObjectiveDefinition
- PlayerObjective
- Achievement
- PlayerAchievement
- CosmeticItem
- PlayerInventory
- Season
- PlayerSeasonStat
- Report
- AuditLog

MatchEvent should retain a public/private visibility classification. Private action payloads must be access-controlled separately.

## 6. Real-time protocol

Client commands:
- room.join
- room.leave
- room.ready
- match.start (host only)
- match.action
- match.vote
- match.chat
- match.reconnect

Server events:
- room.snapshot
- room.member_joined
- room.member_left
- match.started
- match.phase_changed
- match.public_event
- match.private_role
- match.private_objective
- match.private_result
- match.finished
- error

Every command carries a request ID. Server responses are correlated and idempotency is enforced for actions.

## 7. Deployment and operations

- Separate web and API deployments.
- PostgreSQL backups and migration checks.
- Redis health checks.
- TLS only in production.
- CORS allowlist.
- Rate limits and request size limits.
- Liveness and readiness endpoints.
- Graceful shutdown.
- Environment validation at startup.
- Staging environment before production.

## 8. Migration plan

1. Freeze and test current API behavior.
2. Introduce typed domain services and explicit ruleset.
3. Add PostgreSQL schema and migrations.
4. Move rooms, matches and results from in-memory arrays to repositories.
5. Add authenticated identity; remove trust in request-body user IDs.
6. Add WebSocket gateway and reconnect support.
7. Add integration and concurrency tests.
8. Add progression only after match persistence is stable.

## 9. Production gate

No public launch claim until database persistence, authentication, server-authoritative multiplayer, reconnect, abuse controls, automated tests, deployment health and a full multi-device match are verified.
