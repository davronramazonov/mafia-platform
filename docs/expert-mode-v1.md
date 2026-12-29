# Expert mode rules (v1)

Expert mode uses configurable role counts and night actions.

## Mafia team count
- 6–8 players: 1 mafia
- 9–11 players: 2 mafia
- 12 players: 3 mafia
- 13–16 players: 4 mafia
- 17–19 players: 5 mafia
- 20 players: 5 by default; room creator may choose 6

The Don is included in the mafia total, not added on top. The remaining mafia slots are regular Mafia roles.

## Special roles
- Doctor: one protection role.
- Detective (Izquvar): checks one player per night and receives MAFIA / NOT_MAFIA.
- Sheriff (Mirshab): starts with 3 bullets. Each shot consumes one; no shots are possible at zero.
- Bully (Bezori): with the default expert rule, survives the first successful day vote against them. The vote is still resolved and consumed; the Bully's one-time immunity is marked as used.
- Citizens fill all remaining slots.

## Detective-to-Sheriff intelligence
If enabled, the Sheriff receives the ID of the player checked by the Detective that same night. The Sheriff does not receive the Detective's result in v1; this avoids silently sharing the Detective's full investigation.

## Implementation status
The pure rule helpers are in `packages/game-engine/src/expert-mode.ts`.
These functions are not yet wired into the API room creation, night resolution, vote resolution, or client room-settings screen. Do not treat the rules as live multiplayer behavior until those integrations and tests are completed.
