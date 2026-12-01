import { createVRChatClient } from "@vrchat-status-bot/vrchat";
import { WebhookClient } from "discord.js";
import { z } from "zod";
import {
  MIN_RECONNECT_DELAY_MS,
  nextReconnectDelay,
} from "./reconnect-delay.ts";

const EnvSchema = z.object({
  DISCORD_URL: z.url(),
  VRCHAT_AUTH: z.string(),

  FRIEND_USER_ID: z.string(),
  ONLINE_MESSAGE: z.string().default("A friend has come online!"),
  OFFLINE_MESSAGE: z.string().default("A friend has gone offline!"),
});
const env = EnvSchema.parse(process.env);

const webhookClient = new WebhookClient({ url: env.DISCORD_URL });

const connect = (reconnectDelayMs: number) => {
  const connectedAt = performance.now();
  const vrchatClient = createVRChatClient({
    authToken: env.VRCHAT_AUTH,
    userAgent: "zunoser/vrchat-status-bot/1.0.0",
  });

  vrchatClient.on("friend-online", async ({ userId }) => {
    if (userId === env.FRIEND_USER_ID) {
      await webhookClient.send({ content: env.ONLINE_MESSAGE });
    }
  });

  vrchatClient.on("friend-offline", async ({ userId }) => {
    if (userId === env.FRIEND_USER_ID) {
      await webhookClient.send({ content: env.OFFLINE_MESSAGE });
    }
  });

  vrchatClient.on("error", (error) => {
    console.error(error);
  });

  vrchatClient.once("close", (code, reason) => {
    const delayMs = nextReconnectDelay(
      reconnectDelayMs,
      performance.now() - connectedAt,
    );
    console.error(
      `VRChat WebSocket closed (code ${code}, reason "${reason}"). Reconnecting in ${delayMs} ms.`,
    );
    setTimeout(connect, delayMs, delayMs);
  });
};

connect(MIN_RECONNECT_DELAY_MS);
