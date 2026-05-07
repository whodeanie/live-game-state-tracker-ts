/**
 * In memory broadcast hub. Tracks connected clients and the last known state
 * per game. Owns the polling loop.
 */
import { diffStates, isMaterial, type GameState, type ServerMessage } from "@lgst/shared";
import { generateCommentary } from "./commentary.js";
import { fetchScoreboard } from "./scoreboard.js";
import type { Settings } from "./config.js";

export interface Client {
  id: number;
  send: (data: string) => void;
  isOpen: () => boolean;
}

export class Hub {
  private readonly clients = new Map<number, Client>();
  private readonly states = new Map<string, GameState>();
  private nextClientId = 1;
  private pollTimer: NodeJS.Timeout | null = null;

  constructor(private readonly settings: Settings) {}

  addClient(send: (data: string) => void, isOpen: () => boolean): Client {
    const id = this.nextClientId++;
    const client: Client = { id, send, isOpen };
    this.clients.set(id, client);
    this.sendSnapshot(client);
    return client;
  }

  removeClient(id: number): void {
    this.clients.delete(id);
  }

  private sendSnapshot(c: Client): void {
    const msg: ServerMessage = {
      type: "snapshot",
      games: [...this.states.values()],
      ts: new Date().toISOString(),
    };
    if (c.isOpen()) c.send(JSON.stringify(msg));
  }

  private broadcast(msg: ServerMessage): void {
    const payload = JSON.stringify(msg);
    for (const c of this.clients.values()) {
      if (c.isOpen()) c.send(payload);
    }
  }

  start(): void {
    if (this.pollTimer) return;
    void this.tick();
    this.pollTimer = setInterval(() => {
      void this.tick();
    }, this.settings.pollIntervalMs);
  }

  stop(): void {
    if (this.pollTimer) clearInterval(this.pollTimer);
    this.pollTimer = null;
  }

  private async tick(): Promise<void> {
    let games: GameState[];
    try {
      games = await fetchScoreboard(this.settings.scoreboardUrl);
    } catch (err: unknown) {
      console.error("[hub] scoreboard fetch failed:", err);
      return;
    }
    for (const game of games) {
      const prev = this.states.get(game.gameId);
      const diff = diffStates(prev, game);
      this.states.set(game.gameId, game);
      if (!isMaterial(diff)) continue;
      this.broadcast({
        type: "update",
        gameId: game.gameId,
        state: game,
        diff,
        ts: new Date().toISOString(),
      });
      if (diff.scoreChanged || diff.statusChanged) {
        const result = await generateCommentary({
          apiKey: this.settings.anthropicApiKey,
          model: this.settings.anthropicModel,
          state: game,
          diff,
        });
        this.broadcast({
          type: "commentary",
          gameId: game.gameId,
          text: result.text,
          source: result.source,
          ts: new Date().toISOString(),
        });
      }
    }
  }
}
