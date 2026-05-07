/**
 * Wire types shared by the WebSocket server and the Next.js client.
 *
 * Server -> client message envelope is a discriminated union so the React
 * code can switch on `type` without casts.
 */

export interface GameState {
  gameId: string;
  shortName: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  period: number | null;
  clock: string | null;
  status: string;
  possession: string | null;
  lastPlay: string | null;
  startsAt: string;
}

export interface Diff {
  scoreChanged: boolean;
  homeDelta: number;
  awayDelta: number;
  periodChanged: boolean;
  statusChanged: boolean;
  possessionChanged: boolean;
}

export type ServerMessage =
  | { type: "snapshot"; games: GameState[]; ts: string }
  | { type: "update"; gameId: string; state: GameState; diff: Diff; ts: string }
  | { type: "commentary"; gameId: string; text: string; source: "claude" | "rules"; ts: string }
  | { type: "ping"; ts: string };

export type ClientMessage = { type: "subscribe"; gameId?: string };
