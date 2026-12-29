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

Optional environment variable:
- `VITE_API_URL`: public base URL of the API, only when the backend is deployed. Without it, the website and landing page still build and run; live rooms remain unavailable until the API is connected.

## Local development
```bash
npm install
npm run dev:web
```

## Project status
This is the first lightweight web release, not a finished production multiplayer game. The web landing page and lobby shell are implemented. Real user authentication, persistent rooms, complete game orchestration, Socket.IO multiplayer, voice, payments, and production moderation still need implementation. Do not expose the existing demo admin API to the public internet.
