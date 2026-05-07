"use client";

import { useLive } from "@/lib/use-live";
import { GamesPanel } from "@/components/GamesPanel";
import { CommentaryPanel } from "@/components/CommentaryPanel";

export default function HomePage() {
  const { connected, games, commentary } = useLive();
  return (
    <main>
      <h1>Live game state tracker</h1>
      <p className="muted">
        <span className={`dot ${connected ? "on" : "off"}`} />
        {connected ? "websocket connected" : "websocket disconnected"} . polling NBA scoreboard
        every seven seconds . Claude generates a one liner on every score change
      </p>

      <div className="grid">
        <div className="card">
          <h2 style={{ fontSize: 14, margin: 0 }}>Games</h2>
          <div style={{ marginTop: 10 }}>
            <GamesPanel games={games} />
          </div>
        </div>
        <div className="card">
          <h2 style={{ fontSize: 14, margin: 0 }}>Live commentary</h2>
          <div style={{ marginTop: 10 }}>
            <CommentaryPanel entries={commentary} />
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <h2 style={{ fontSize: 14, margin: 0 }}>How it works</h2>
        <p className="muted">
          The Hono server polls the ESPN unofficial scoreboard every seven seconds, diffs the
          response against the last snapshot per game, and broadcasts only material changes to all
          subscribed WebSocket clients. Score changes and status flips additionally trigger a
          Claude call for a one sentence color line, which gets broadcast as a separate
          commentary message. With no API key set, the server falls back to a deterministic rules
          based generator so demos still work offline.
        </p>
      </div>
    </main>
  );
}
