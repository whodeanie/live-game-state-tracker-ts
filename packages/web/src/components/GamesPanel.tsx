"use client";

import type { GameState } from "@lgst/shared";

export function GamesPanel({ games }: { games: Map<string, GameState> }) {
  const list = [...games.values()].sort((a, b) =>
    a.startsAt.localeCompare(b.startsAt),
  );
  if (list.length === 0) {
    return <p className="muted">No active games right now.</p>;
  }
  return (
    <div>
      {list.map((g) => (
        <div key={g.gameId} className="game">
          <div>
            <div>
              <span className="tag">{g.status}</span> {g.shortName}
            </div>
            <div className="muted">
              {g.period ? `Q${g.period}` : ""} {g.clock ?? ""}{" "}
              {g.possession ? `. ${g.possession} ball` : ""}
            </div>
          </div>
          <div className="score">
            {g.awayTeam} {g.awayScore}
          </div>
          <div className="score">
            {g.homeTeam} {g.homeScore}
          </div>
        </div>
      ))}
    </div>
  );
}
