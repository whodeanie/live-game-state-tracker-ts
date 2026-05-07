/* eslint-disable no-console */
import { serve } from "@hono/node-server";
import { createNodeWebSocket } from "@hono/node-ws";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { loadSettings } from "./config.js";
import { Hub } from "./hub.js";

const settings = loadSettings();
const hub = new Hub(settings);
hub.start();

const app = new Hono();
app.use("*", cors());

app.get("/health", (c) => c.json({ ok: true }));

const { injectWebSocket, upgradeWebSocket } = createNodeWebSocket({ app });

app.get(
  "/ws",
  upgradeWebSocket(() => {
    let clientId = 0;
    return {
      onOpen(_event, ws) {
        const c = hub.addClient(
          (data) => ws.send(data),
          () => ws.readyState === 1,
        );
        clientId = c.id;
      },
      onClose() {
        hub.removeClient(clientId);
      },
      onError() {
        hub.removeClient(clientId);
      },
    };
  }),
);

const server = serve({ fetch: app.fetch, port: settings.port }, (info) => {
  console.log(`[lgst-server] listening on http://localhost:${info.port}`);
  console.log(`[lgst-server] websocket endpoint: ws://localhost:${info.port}/ws`);
  console.log(
    `[lgst-server] commentary source: ${settings.anthropicApiKey ? "claude" : "rules (no API key set)"}`,
  );
});

injectWebSocket(server);
