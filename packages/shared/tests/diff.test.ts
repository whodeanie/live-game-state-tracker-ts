import { describe, expect, it } from "vitest";
import { diffStates, isMaterial } from "../src/diff.js";
import type { GameState } from "../src/types.js";

const baseline: GameState = {
  gameId: "g1",
  shortName: "BOS at LAL",
  homeTeam: "Lakers",
  awayTeam: "Celtics",
  homeScore: 90,
  awayScore: 88,
  period: 4,
  clock: "5:32",
  status: "In Progress",
  possession: "Lakers",
  lastPlay: null,
  startsAt: "2026-05-06T02:00:00Z",
};

describe("diffStates", () => {
  it("treats first observation as material on every dimension", () => {
    const d = diffStates(undefined, baseline);
    expect(d.scoreChanged).toBe(true);
    expect(d.homeDelta).toBe(90);
    expect(isMaterial(d)).toBe(true);
  });

  it("detects a 3 pointer", () => {
    const next = { ...baseline, homeScore: 93 };
    const d = diffStates(baseline, next);
    expect(d.scoreChanged).toBe(true);
    expect(d.homeDelta).toBe(3);
    expect(d.awayDelta).toBe(0);
  });

  it("detects no change", () => {
    const d = diffStates(baseline, baseline);
    expect(isMaterial(d)).toBe(false);
  });

  it("detects period change", () => {
    const d = diffStates(baseline, { ...baseline, period: 5 });
    expect(d.periodChanged).toBe(true);
  });
});
