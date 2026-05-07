import { z } from "zod";
import type { GameState } from "@lgst/shared";

const CompetitorSchema = z.object({
  homeAway: z.enum(["home", "away"]),
  team: z.object({
    abbreviation: z.string(),
    displayName: z.string(),
  }),
  score: z.string().optional(),
});

const SituationSchema = z
  .object({
    possession: z.string().optional(),
    lastPlay: z
      .object({
        text: z.string().optional(),
      })
      .optional(),
  })
  .optional();

const StatusSchema = z.object({
  period: z.number().optional(),
  displayClock: z.string().optional(),
  type: z.object({ description: z.string() }),
});

const EventSchema = z.object({
  id: z.string(),
  date: z.string(),
  shortName: z.string(),
  competitions: z.array(
    z.object({
      competitors: z.array(CompetitorSchema),
      status: StatusSchema,
      situation: SituationSchema,
    }),
  ),
});

const ScoreboardSchema = z.object({
  events: z.array(EventSchema),
});

export async function fetchScoreboard(url: string): Promise<GameState[]> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`scoreboard ${res.status}`);
  const json: unknown = await res.json();
  const parsed = ScoreboardSchema.parse(json);
  const out: GameState[] = [];
  for (const event of parsed.events) {
    const c = event.competitions[0];
    if (!c) continue;
    const home = c.competitors.find((x) => x.homeAway === "home");
    const away = c.competitors.find((x) => x.homeAway === "away");
    if (!home || !away) continue;
    out.push({
      gameId: event.id,
      shortName: event.shortName,
      homeTeam: home.team.displayName,
      awayTeam: away.team.displayName,
      homeScore: home.score ? Number(home.score) : 0,
      awayScore: away.score ? Number(away.score) : 0,
      period: c.status.period ?? null,
      clock: c.status.displayClock ?? null,
      status: c.status.type.description,
      possession: c.situation?.possession ?? null,
      lastPlay: c.situation?.lastPlay?.text ?? null,
      startsAt: event.date,
    });
  }
  return out;
}
