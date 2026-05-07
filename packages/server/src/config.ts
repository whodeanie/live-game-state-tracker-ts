import { z } from "zod";

const Schema = z.object({
  anthropicApiKey: z.string().default(""),
  anthropicModel: z.string().default("claude-sonnet-4-6"),
  scoreboardUrl: z.string().url(),
  pollIntervalMs: z.number().int().positive().default(7000),
  port: z.number().int().positive().default(8788),
});

export type Settings = z.infer<typeof Schema>;

export function loadSettings(): Settings {
  return Schema.parse({
    anthropicApiKey: process.env.ANTHROPIC_API_KEY ?? "",
    anthropicModel: process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-6",
    scoreboardUrl:
      process.env.ESPN_NBA_SCOREBOARD ??
      "https://site.api.espn.com/apis/site/v2/sports/basketball/nba/scoreboard",
    pollIntervalMs: Number(process.env.POLL_INTERVAL_MS ?? "7000"),
    port: Number(process.env.PORT ?? "8788"),
  });
}
