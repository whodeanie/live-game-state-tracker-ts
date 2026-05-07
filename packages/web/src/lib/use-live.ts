"use client";

import { useEffect, useRef, useState } from "react";
import type { GameState, ServerMessage } from "@lgst/shared";

export interface CommentaryEntry {
  ts: string;
  gameId: string;
  text: string;
  source: "claude" | "rules";
}

export interface UseLiveResult {
  connected: boolean;
  games: Map<string, GameState>;
  commentary: CommentaryEntry[];
}

export function useLive(): UseLiveResult {
  const [connected, setConnected] = useState(false);
  const [games, setGames] = useState<Map<string, GameState>>(new Map());
  const [commentary, setCommentary] = useState<CommentaryEntry[]>([]);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const base = process.env.NEXT_PUBLIC_WS_BASE ?? "ws://localhost:8788";
    const ws = new WebSocket(`${base}/ws`);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onerror = () => setConnected(false);

    ws.onmessage = (ev: MessageEvent<string>) => {
      const msg = JSON.parse(ev.data) as ServerMessage;
      if (msg.type === "snapshot") {
        const next = new Map<string, GameState>();
        for (const g of msg.games) next.set(g.gameId, g);
        setGames(next);
      } else if (msg.type === "update") {
        setGames((prev) => {
          const next = new Map(prev);
          next.set(msg.gameId, msg.state);
          return next;
        });
      } else if (msg.type === "commentary") {
        setCommentary((prev) =>
          [
            { ts: msg.ts, gameId: msg.gameId, text: msg.text, source: msg.source },
            ...prev,
          ].slice(0, 50),
        );
      }
    };

    return () => ws.close();
  }, []);

  return { connected, games, commentary };
}
