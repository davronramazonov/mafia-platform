# Mafia Platform

Lightweight, responsive Mafia game website built with React, Vite, and TypeScript. The repository is a monorepo; the current first release target is the web frontend.

## Web frontend
- Responsive landing page for desktop and mobile.
- Feature overview and simple game instructions.
- Lobby screen prepared to read rooms from the API when configured.
- Dark graphite and burgundy visual identity.
- No database, Redis, voice, payment SDK, or heavy runtime dependency is required to build the website itself.

## Deploy to Vercel
The repository includes a root `vercel.json` configured for the web workspace.

1. Import `davronramazonov/mafia-platform` into Vercel.
2. Keep the project Root Directory as the repository root.
3. Vercel uses `npm install`, runs `npm run build --workspace=@mafia/web`, and serves `apps/web/dist`.
4. Deploy.

Environment variables:
- `VITE_API_URL`: public base URL of the API. Without it, the web app cannot create or join live rooms.
- `CORS_ORIGIN`: comma-separated exact frontend origins allowed by the API, e.g. `https://your-site.vercel.app`.
- `MAFIA_ADMIN_TOKEN`: long random secret used as `Authorization: Bearer <token>` for admin routes. Admin routes reject all requests when this is unset.

API safety:
- API requests are rate-limited to 120 requests per IP per minute.
- CORS is deny-by-default until `CORS_ORIGIN` is configured.
- Do not use demo identities or the in-memory store for a public production launch.

## Local development
```bash
npm install
npm run dev:web
```

## Project status
This repository is still a development MVP, not a production-ready multiplayer platform. The API currently stores users, rooms, games, wallets, and reports in process memory; a restart clears them. The current client still contains sample rooms and simulated game screens. Real identity/authentication, database persistence, real-time multiplayer, complete UI-to-API game flows, voice, payment provider integration, and production moderation remain unfinished. Never deploy the API publicly until authenticated identity and persistent storage are implemented and tested.

## API checks
```bash
npm run test --workspace=@mafia/api
npm run build --workspace=@mafia/api
npm run build --workspace=@mafia/web
```

The API rule tests cover role allocation for 6–20 players, mafia-count validation, Bully immunity, Detective-to-Sheriff intel, and Sheriff ammunition.


## Deployment

The web client is configured for GitHub Pages at `https://davronramazonov.github.io/mafia-platform/`. The Pages workflow builds `apps/web` and publishes its `dist` output on pushes to `main`.
