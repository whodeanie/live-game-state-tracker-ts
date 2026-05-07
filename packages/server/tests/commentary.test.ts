import { describe, expect, it } from "vitest";
import { rulesBased } from "../src/commentary.js";
import type { GameState } from "@lgst/shared";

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

describe("rulesBased commentary", () => {
  it("calls a 3 pointer when home delta is 3", () => {
    const text = rulesBased(
      { ...baseline, homeScore: 93 },
      { homeDelta: 3, awayDelta: 0, scoreChanged: true, periodChanged: false, statusChanged: false, possessionChanged: false },
    );
    expect(text.toLowerCase().includes("triple") || text.toLowerCase().includes("arc")).toBe(true);
  });

  it("announces final on status change to final", () => {
    const text = rulesBased(
      { ...baseline, status: "Final" },
      { homeDelta: 0, awayDelta: 0, scoreChanged: false, periodChanged: false, statusChanged: true, possessionChanged: false },
    );
    expect(text.toLowerCase().includes("final")).toBe(true);
  });
});
