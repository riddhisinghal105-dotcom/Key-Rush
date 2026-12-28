# Key Rush

A synthwave typing test platform with accounts, keystroke analytics, server-side score validation and Redis leaderboards.

**Live demo:** https://key-rush-pi.vercel.app
![Key Rush overview](docs/images/overview.gif)
![Letter Rain](docs/images/rain.gif)
![Typing run](docs/images/solo.gif)

**Try it in 60 seconds:** click Login, register, finish a test, then open Leaderboard and History. To try multiplayer, open the site in two windows, click Race, create a room in one and join with the code in the other.
(The API runs on a free Render instance, so the first request after idle can take ~50 seconds.)

## Features

- 60-second typing test with a gliding caret, live WPM gauge, combo meter and per-key flash keyboard
- Modes: normal, blind, survival (one mistake ends the run) and daily challenge (same text for everyone, seeded by date)
- Accounts with JWT auth and run history
- Key heatmap: shows your slowest and most error-prone keys after each run
- Server-side validation: the server recomputes WPM and accuracy from the keystroke log and rejects mismatches
- Leaderboards (all-time and daily) backed by Redis sorted sets
- Multiplayer races: 4-letter join codes, shared seeded text, live progress bars, synchronized start and a results table (Socket.IO)
- Theme system built on CSS design tokens (synthwave, terminal)
- Letter Rain: a separate arcade mode where falling letters must be typed before they hit the floor
- Ghost mode: race your own best run
- Code-typing mode and a light "clean" theme alongside synthwave and terminal
- Email verification on signup and password reset by email (Brevo, hashed one-time tokens that expire)
- Letter Rain: a separate arcade game with a Redis leaderboard and a breather after a miss
- Ghost mode (race your best run), code-typing mode, and three themes (synthwave, terminal, clean)

## Architecture

```mermaid
flowchart LR
    B[React + TypeScript<br/>Vercel] -->|REST + JWT + WebSocket| A[Express + Socket.IO API<br/>Render]
  A -->|runs, users| P[(PostgreSQL<br/>Neon)]
  A -->|sorted sets| R[(Redis<br/>Upstash)]
```

## Tech stack

React, TypeScript, Vite, Node.js, Express, Socket.IO, PostgreSQL (Neon), Redis (Upstash), JWT, bcrypt, Vitest, Brevo (transactional email).

## Design decisions

- **Typing engine is a separate module.** `src/engine` has no styling or React; components only consume its output.
- **Never trust the client.** The browser sends a keystroke log; `server/src/validateRun.ts` replays it, recomputes WPM and accuracy, checks timestamps for impossible speeds, and saves the server's numbers.
- **Redis for leaderboards.** A sorted set keeps players ordered automatically, so top-10 is one fast command. `ZADD ... GT` keeps only a player's best score.
- **Design tokens.** All colors and fonts are CSS variables, so a theme is one CSS block.

## Known limitations and what I'd change at scale

- The server trusts the `expected`/`correct` fields in the log. A stronger version has the server issue the target text and compare against it.
- The API runs TypeScript via `tsx`; a production build step (`tsc`) would be better.
- Leaderboards are not split by mode, except for the daily board.
- Add rate limiting on auth and run endpoints.
- Free-tier email sends from a personal sender address, so verification mails may land in spam.

## Run locally

```bash
# API
cd server
npm install
# create server/.env with: DATABASE_URL, JWT_SECRET, REDIS_URL, FRONTEND_URL
npm run dev

# Frontend (new terminal, project root)
npm install
npm run dev
```

Frontend: http://localhost:5173, API: http://localhost:4000. Set `VITE_API_URL` to point the frontend at a deployed API.

## Tests

```bash
npm test              # typing engine (frontend)
cd server && npm test # run validation + room logic

```
