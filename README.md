# live-game-state-tracker-ts

Real time NBA game state via WebSocket. Per play AI commentary via Claude. TypeScript end to end. Deployable on free tier infrastructure.

> Educational analytics. Scoreboard data is best effort and broadcast delayed.

## What it shows

1. **Streaming architecture.** A Hono server polls the ESPN unofficial NBA scoreboard every seven seconds, diffs each game against the last snapshot, and broadcasts material changes to all subscribed WebSocket clients. Clients reconcile a `Map<gameId, GameState>` from `snapshot` and `update` messages.
2. **AI in the loop.** On every score change or status flip, the server calls Claude Sonnet 4.6 with a tight system prompt (one sentence, under 22 words, no markdown, no invented player names) and broadcasts the result as a `commentary` message. The client renders Claude lines in accent blue and rules based fallback lines in muted gray.
3. **Graceful degradation.** No `ANTHROPIC_API_KEY` set? The server falls back to a deterministic rules based generator. Demos still work offline.
4. **Strict TypeScript end to end.** A shared package (`@lgst/shared`) defines the wire types as a discriminated union. The React hook switches on `msg.type` with no casts. The diff function is pure and unit tested.

## Repo layout (npm workspaces monorepo)

```
packages/
  shared/   wire types and pure diff function. No runtime deps.
    src/{types,diff,index}.ts
    tests/diff.test.ts
  server/   Hono on Node with @hono/node-ws. Polling hub plus broadcast.
    src/{config,scoreboard,commentary,hub,index}.ts
    tests/commentary.test.ts
  web/      Next.js 15 client. WebSocket hook plus two panels.
    src/{app/{layout,page,globals.css},components/{GamesPanel,CommentaryPanel},lib/use-live}.ts(x)
```

## The wire protocol

Server emits a discriminated union:

```ts
type ServerMessage =
  | { type: "snapshot"; games: GameState[]; ts: string }
  | { type: "update"; gameId: string; state: GameState; diff: Diff; ts: string }
  | { type: "commentary"; gameId: string; text: string; source: "claude" | "rules"; ts: string }
  | { type: "ping"; ts: string };
```

The client receives a snapshot on connect and applies `update` messages incrementally. Commentary is a separate stream so the UI can throttle or filter.

## Run locally

```bash
cp .env.example .env
# optional: set ANTHROPIC_API_KEY in .env. without it, commentary uses rules fallback.
npm install
npm run dev:server   # http://localhost:8788, ws on /ws
npm run dev:web      # http://localhost:3001 (in another terminal)
```

## Deploy

1. **Frontend.** Vercel free tier on `packages/web`. Set `NEXT_PUBLIC_WS_BASE` to the deployed server URL (use `wss://` over TLS).
2. **Backend, choice A: Render free tier.** Web service, root dir `packages/server`, build `npm install && npm run build`, start `npm start`. Render supports WebSockets out of the box. Set `ANTHROPIC_API_KEY` if you want Claude commentary.
3. **Backend, choice B: Cloudflare Workers Durable Objects.** Slightly more work (swap `@hono/node-ws` for the WS adapter on Workers and store hub state in a Durable Object), but free tier is generous and the Durable Object gives you per game shard isolation.

## Tests

```bash
npm run test         # all workspaces
npm run typecheck
```

## License

MIT.
