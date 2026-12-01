import { createVRChatClient } from "@vrchat-status-bot/vrchat";
import { z } from "zod";

const EnvSchema = z.object({
  VRCHAT_AUTH: z.string(),
});
const env = EnvSchema.parse(process.env);

const vrchatClient = createVRChatClient({
  authToken: env.VRCHAT_AUTH,
  userAgent: "zunoser/vrchat-status-bot/1.0.0",
});

vrchatClient.on("friend-online", (content) => {
  console.log(`Online: ${content.user.displayName}`);
});

vrchatClient.on("friend-offline", (content) => {
  console.log(`Offline: ${content.userId}`);
});

vrchatClient.on("unhandled", (message) => {
  console.warn(`Unhandled event: ${message.type}`);
});

vrchatClient.on("error", (error) => {
  console.error(error);
});

// 手元で流れを眺めるためのものなので、切れたら再接続せず失敗として終わる
vrchatClient.once("close", (code, reason) => {
  console.error(`VRChat WebSocket closed (code ${code}, reason "${reason}").`);
  process.exitCode = 1;
});
