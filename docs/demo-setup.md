# Local Demo Setup

## Requirements
- Node.js 20+
- npm 10+
- Docker Desktop (only if starting PostgreSQL and Redis)

## Install
Run `npm install` from the repository root.

## Start the API
Run `npm run dev:api`. Health endpoint: `http://localhost:3000/health`.

## Start the Mini App
In another terminal run `npm run dev:web`, then open the Vite URL printed in the terminal.

## Start the admin demo
Run `npm run dev:admin` and open the Vite URL printed in the terminal. The demo admin header is `x-demo-admin: mafia-demo-admin`; this is intentionally a local demo shortcut and MUST be replaced with secure authentication before public deployment.

## Start the Telegram bot
Set `BOT_TOKEN` in your environment, then run `npm run dev:bot`. Never commit the token to Git.

## Important demo limitations
The current API demo stores rooms, feature settings, PRO grants, and audit events in process memory. Restarting the API resets them. The Prisma schema is prepared but not connected to the API yet. Telegram login verification, persistent sessions, real voice transport, real payment processing, production-grade admin authorization, and deployment are not implemented in this demo scaffold.
