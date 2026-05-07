/**
 * Per play AI commentary. Calls Claude with a strict one line prompt.
 *
 * Falls back to a rules based generator when ANTHROPIC_API_KEY is missing or
 * any error occurs. The fallback path keeps demos working without an API key
 * (and during interview screen shares).
 */
import Anthropic from "@anthropic-ai/sdk";
import type { Diff, GameState } from "@lgst/shared";

const SYSTEM_PROMPT = [
  "You are a play by play assistant. Given a current NBA game state and what",
  "just changed, write ONE short sentence of color, under 22 words, like a",
  "broadcaster filling time between plays. Do not invent player names. Do",
  "not include scores beyond what is provided. Plain text. No markdown. No",
  "em dashes or en dashes. End with a period.",
].join(" ");

interface CommentaryArgs {
  apiKey: string;
  model: string;
  state: GameState;
  diff: Diff;
}

export interface CommentaryResult {
  text: string;
  source: "claude" | "rules";
}

export async function generateCommentary(args: CommentaryArgs): Promise<CommentaryResult> {
  if (!args.apiKey) return { text: rulesBased(args.state, args.diff), source: "rules" };
  try {
    const client = new Anthropic({ apiKey: args.apiKey });
    const message = await client.messages.create({
      model: args.model,
      max_tokens: 80,
      temperature: 0.5,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: buildUser(args.state, args.diff) }],
    });
    const text = message.content
      .filter((c): c is Anthropic.TextBlock => c.type === "text")
      .map((c) => c.text)
      .join(" ")
      .trim();
    if (!text) return { text: rulesBased(args.state, args.diff), source: "rules" };
    return { text, source: "claude" };
  } catch {
    return { text: rulesBased(args.state, args.diff), source: "rules" };
  }
}

function buildUser(state: GameState, diff: Diff): string {
  const lines = [
    `Game: ${state.awayTeam} at ${state.homeTeam}`,
    `Score: ${state.awayTeam} ${state.awayScore}, ${state.homeTeam} ${state.homeScore}`,
    `Period ${state.period ?? "?"} . Clock ${state.clock ?? "?"}`,
    `Status: ${state.status}`,
    `Possession: ${state.possession ?? "n/a"}`,
    `Last play: ${state.lastPlay ?? "n/a"}`,
    "",
    "Changes since last update:",
    `  homeDelta=${diff.homeDelta}, awayDelta=${diff.awayDelta}`,
    `  scoreChanged=${diff.scoreChanged}, periodChanged=${diff.periodChanged}, statusChanged=${diff.statusChanged}, possessionChanged=${diff.possessionChanged}`,
  ];
  return lines.join("\n");
}

export function rulesBased(state: GameState, diff: Diff): string {
  if (diff.statusChanged && state.status.toLowerCase().includes("final")) {
    return `Final from ${state.shortName}. ${state.homeTeam} ${state.homeScore}, ${state.awayTeam} ${state.awayScore}.`;
  }
  if (diff.scoreChanged) {
    if (Math.abs(diff.homeDelta) === 3) {
      return `${state.homeTeam} cash in from beyond the arc; lead now ${state.homeScore} to ${state.awayScore}.`;
    }
    if (Math.abs(diff.awayDelta) === 3) {
      return `${state.awayTeam} bury a triple; ${state.awayScore} to ${state.homeScore}.`;
    }
    if (diff.homeDelta > 0) {
      return `${state.homeTeam} convert; up to ${state.homeScore}.`;
    }
    if (diff.awayDelta > 0) {
      return `${state.awayTeam} answer; ${state.awayScore} on the board.`;
    }
  }
  if (diff.periodChanged) {
    return `Period ${state.period} underway in ${state.shortName}.`;
  }
  return `${state.awayTeam} ${state.awayScore} at ${state.homeTeam} ${state.homeScore}, clock ${state.clock ?? "n/a"}.`;
}
