# Expert mode rules (v1)

Ekspert rejimi xona yaratish oynasida yoqiladi. O‘yinchi soni va rollar taqsimoti xona boshlanishidan oldin ko‘rsatiladi.

## Mafia count
- 6–8 players: 1 mafia
- 9–11 players: 2 mafia
- 12 players: 3 mafia
- 13–16 players: 4 mafia
- 17–19 players: 5 mafia
- 20 players: 5 by default; host may select 6

Don is included in the mafia total. For example, 4 mafia means 1 Don + 3 regular Mafia.

If a room starts before reaching its capacity, mafia count is recalculated for the actual player count. The custom 5/6 selection applies when a 20-player room is full.

## Expert roles
- Doctor: one protection action each night.
- Detective (Izquvar): checks one player per night and privately receives MAFIA / NOT_MAFIA.
- Sheriff (Mirshab): starts with 3 bullets. Each SHOOT consumes one bullet. At zero bullets, shooting is rejected; the Sheriff may PASS.
- Bully (Bezori): survives the first successful day-vote elimination. The vote is consumed; the Bully's one-time immunity is then spent.
- Citizens fill the remaining slots.

## Detective-to-Sheriff information
When enabled, the Sheriff receives the ID of the player checked by the Detective on that same night. The Detective's MAFIA / NOT_MAFIA result remains private to the Detective.

## Implemented
- Pure role allocation, validation, vote immunity and bullet-count helpers: `packages/game-engine/src/expert-mode.ts`.
- API room creation accepts `expertMode` and `mafiaCount`.
- API preview endpoint: `GET /api/v1/expert/preview?playerCount=16` (optionally `&mafiaCount=6` for 20).
- Game start assigns expert roles and initializes Sheriff bullets / Bully immunity.
- Sheriff SHOOT/PASS actions are processed by the night-action endpoint.
- Detective target is exposed as private `sheriffIntel` only to the Sheriff for that game night.
- Vote resolution consumes the Bully's one-time immunity without eliminating them.
- Lobby has an Expert settings panel with player-count slider, 20-player mafia selector, role preview and API room-creation call.

## Remaining limitations before production
The API currently uses in-memory demo storage, not PostgreSQL; state resets on server restart. Demo identity defaults remain in the API. There is no WebSocket real-time sync, and the current sample game screens are not yet wired to every game API action. CI/build tests have not yet been run. Treat this as an integrated expert-mode prototype, not a production multiplayer release.
