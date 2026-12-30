# Shadow City — Delivery Roadmap v1.0

## Phase A — Product foundation
- Product specification, screen map and match rules.
- Define Uzbek-first UI terminology and localization keys.
- Document state transitions and API contracts.
- Remove misleading demo labels from production-facing copy.

**Exit gate:** product and rules are internally consistent and testable.

## Phase B — Reliable core match
- Explicit versioned role composition.
- Server-side phase deadlines and transition service.
- Role/action validation and private serializers.
- Voting, tie handling and win-condition tests.
- Multi-device room and match flow.
- Reconnect and disconnect policy.

**Exit gate:** complete match works on separate devices with no private-information leaks.

## Phase C — Persistence and identity
- PostgreSQL and Prisma migrations.
- Verified authentication and sessions.
- Persist rooms, memberships, matches, events and reports.
- Remove in-memory demo store from production path.

**Exit gate:** restart-safe state and authenticated membership.

## Phase D — Shadow City differentiation
- Personal objectives.
- Evidence system.
- City incidents.
- Match chronicle and post-match analysis.

**Exit gate:** each system has balance tests, clear player-facing rules and anti-abuse controls.

## Phase E — Retention and social
- Profiles and stats.
- XP, achievements and titles.
- Friends and clubs.
- Seasonal ladder and tournaments.
- Moderation tooling.

**Exit gate:** progression cannot be exploited for farming or harassment.

## Phase F — Premium presentation and monetization
- Verified locally hosted character assets.
- Role reveal and phase transitions.
- Sound design and accessibility.
- Cosmetic inventory and payment verification.

**Exit gate:** no pay-to-win effects; performance and mobile compatibility verified.

## Release quality gates
- TypeScript build passes.
- Unit and integration tests pass.
- API schema validation passes.
- No critical/high security issues remain.
- Mobile browser and Telegram WebView smoke tests pass.
- Monitoring, backups and rollback procedure exist.
- Product claims match the actual implementation.
