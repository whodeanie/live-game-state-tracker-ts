import type { Diff, GameState } from "./types.js";

/**
 * Detects what changed between two snapshots of the same game. Pure, fully
 * unit testable. Returned booleans drive both the broadcast logic and the AI
 * commentary trigger (we only call Claude when something material moved).
 */
export function diffStates(prev: GameState | undefined, next: GameState): Diff {
  if (!prev) {
    return {
      scoreChanged: true,
      homeDelta: next.homeScore,
      awayDelta: next.awayScore,
      periodChanged: true,
      statusChanged: true,
      possessionChanged: true,
    };
  }
  return {
    scoreChanged: prev.homeScore !== next.homeScore || prev.awayScore !== next.awayScore,
    homeDelta: next.homeScore - prev.homeScore,
    awayDelta: next.awayScore - prev.awayScore,
    periodChanged: prev.period !== next.period,
    statusChanged: prev.status !== next.status,
    possessionChanged: prev.possession !== next.possession,
  };
}

export function isMaterial(diff: Diff): boolean {
  return (
    diff.scoreChanged ||
    diff.statusChanged ||
    (diff.periodChanged && diff.periodChanged !== diff.scoreChanged)
  );
}
