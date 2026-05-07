"use client";

import type { CommentaryEntry } from "@/lib/use-live";

export function CommentaryPanel({ entries }: { entries: CommentaryEntry[] }) {
  if (entries.length === 0) {
    return <p className="muted">Waiting for the next play...</p>;
  }
  return (
    <ul className="commentary">
      {entries.map((e) => (
        <li key={`${e.ts}-${e.gameId}`}>
          <div className="muted">{new Date(e.ts).toLocaleTimeString()}</div>
          <div className={e.source === "claude" ? "src-claude" : "src-rules"}>
            {e.text}{" "}
            <span className="muted">[{e.source}]</span>
          </div>
        </li>
      ))}
    </ul>
  );
}
