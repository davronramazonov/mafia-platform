# Shadow City — Match Rules v1.0

## 1. Match lifecycle

`WAITING → ROLE_ASSIGNMENT → NIGHT → DAY → VOTING → (NIGHT | FINISHED)`

The server is the only authority allowed to change phase. Every phase has a server timestamp and deadline. Clients display the remaining time but cannot decide when a phase ends.

## 2. Initial roles

| Role | Faction | Night ability | Public information |
|---|---|---|---|
| Don | Mafia | Coordinates the faction's target | None |
| Mafia | Mafia | Participates in faction target selection | None |
| Doctor | City | Protects one eligible player | None |
| Detective | City | Receives a private investigation result | None |
| Sheriff | City | Uses a limited special action according to the selected ruleset | None |
| Citizen | City | No night action | None |

The exact role counts are stored in a named ruleset version. The role allocator must reject invalid compositions rather than silently creating a malformed match.

## 3. Information visibility

- A player receives their own role and private objective.
- Mafia members receive only the faction information allowed by the ruleset.
- Night actions and investigation results are private.
- Public match state contains alive/dead status, phase, deadline and public log.
- All roles are revealed after the match ends.
- API responses must never serialize hidden roles or private actions to other players.

## 4. Night action validation

Every action validates:
- authenticated actor identity;
- actor belongs to this match;
- actor is alive;
- phase is NIGHT;
- role can perform the requested action;
- target belongs to this match and is alive;
- target restrictions;
- actor has not already submitted an action;
- action is within the current ruleset.

Invalid actions do not mutate game state. Repeated requests must be idempotent or rejected safely.

## 5. Night resolution

Night actions are collected until the deadline or all required actors have submitted. The server resolves actions in a documented deterministic order. The order and tie-break rules must be versioned and covered by tests. A protected target survives a valid attack. The public log does not expose private action details during the match.

## 6. Day and voting

- The day phase opens public discussion.
- Voting begins after the discussion deadline or a host-independent server rule.
- Each living player may cast one vote.
- A player cannot vote twice or change a vote unless the ruleset explicitly allows vote changes.
- Dead players cannot vote.
- Tie handling is explicit and deterministic (initial default: no elimination on a tie).
- The eliminated player's role is not revealed until the ruleset's reveal moment.

## 7. Win conditions

- City wins when no living Mafia faction member remains.
- Mafia wins when living Mafia members are equal to or greater than all other living players combined.
- The server checks win conditions after every resolution that can change alive status.
- A finished match cannot accept further actions.

## 8. Personal objectives

Objectives are optional and secondary. Each objective has:
- stable objective ID and version;
- eligible roles;
- clear completion condition;
- progress state private to the player;
- reward amount and anti-farming limits.

Objective rewards never change role abilities or faction win conditions. Objective assignment must not reveal a player's role through public messages or reward patterns.

## 9. Evidence and incidents — post-MVP rules

Evidence and incidents are disabled until their own balance specification and automated test suite are approved. Evidence is not a guaranteed role detector. Incidents cannot override core faction win conditions.

## 10. Match integrity

- All random role allocation uses server-side cryptographic randomness.
- The server persists an append-only event record for consequential actions.
- Player reconnect uses authenticated match membership.
- Host disconnect does not stop a match.
- Timer deadlines are stored server-side.
- Administrative interventions are logged.
- Bot/test players must be clearly marked and never mixed into public matchmaking as real people.
