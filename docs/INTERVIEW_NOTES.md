# Interview notes: Key Rush

## 60-second pitch

Key Rush is a real-time multiplayer typing platform. You can practice solo in several modes, see which keys slow you down, and race friends with a join code. The server recomputes every score from the keystroke log, so the leaderboards can't be faked from the browser.

## Why I chose X over Y

- **TypeScript + Node over Spring Boot:** one language across frontend and backend, faster to build for a solo project. I plan to use Spring Boot in a different project.
- **PostgreSQL:** runs, users and keystroke logs are relational data. Keystrokes are stored as JSONB because they are read as a whole and not queried per key.
- **Redis sorted sets:** leaderboards need ranking. A sorted set keeps order automatically, so top 10 is one fast command instead of an SQL sort on every request.
- **Socket.IO over raw WebSockets:** rooms, acknowledgements and automatic reconnection are built in.
- **JWT auth:** stateless, so the API needs no session store.
- **CSS design tokens:** a theme is one CSS block that overrides variables.

## Talking points

- **Server-side validation:** `validateRun.ts` replays the keystroke log (type pushes, delete pops), recomputes WPM and accuracy, checks timestamp order and impossible speeds, and saves the server's numbers.
- **Real-time sync:** the server owns room state and broadcasts the full room on every change, so clients can't drift. Everyone gets the same seed, so no big text travels over the socket.
- **Disconnects:** on disconnect the player is removed, the host passes to the next player, empty rooms are deleted, and a race ends when all remaining players finish or a 70-second timer fires.
- **Keystroke data modeling:** each entry has kind, char, expected, correct and time since start. The heatmap and validation are both derived from this one log.
- **Animation:** the caret glides using a CSS transform (GPU-friendly), not layout changes.

## What I'd change at 10x scale

- Room state in Redis instead of server memory, so several server instances can share rooms (Socket.IO Redis adapter).
- The server issues the target text and checks keystrokes against it, since today it trusts the `expected` and `correct` fields.
- Server sends an exact start timestamp for races, so clocks are synchronized to within network jitter.
- A real build step (`tsc`) instead of running with `tsx`, plus rate limiting on auth and run endpoints.
- Move leaderboard rebuilds to a background job if the data grows.
- Rate limits are per-IP in memory; behind several instances they would move to Redis

## Bugs I fixed (good stories)

- Race clock started on each player's first key, so players were out of sync. Fixed by starting it at countdown end.
- CORS broke on deploy because of a trailing slash in the frontend URL.
- Chrome's spellcheck underline made blind mode unreadable.

## Letter Rain

- Separate arcade game: letters fall, you type them to pop them. +10 per pop, 3 lives.
- Breather after a miss: screen clears, speed drops, difficulty eases and recovers as you score (prevents the panic loop).
- Leaderboard in Redis (`lb:rain`). The server checks the score is a multiple of 10 and not more than the maximum spawn rate allows for that duration. Honest limit: a determined cheater could still fake a believable score.

## Next up

- Email: verification on signup and password reset (Brevo, free tier).
