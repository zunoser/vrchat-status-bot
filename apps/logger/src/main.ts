import { createVRChatWebSocketClient } from "@vrchat-status-bot/vrchat";
import { z } from "zod";

const EnvSchema = z.object({
  VRCHAT_AUTH: z.string(),
});
const env = EnvSchema.parse(process.env);

const vrchatClient = createVRChatWebSocketClient({
  authToken: env.VRCHAT_AUTH,
  userAgent: "zunoser/vrchat-status-bot/1.0.0",
});

vrchatClient.on("error", (error) => {
  console.error(error);
});

// 再接続は持たない。終了して、プロセスの再起動(Docker の restart など)に任せる
vrchatClient.on("close", (code, reason) => {
  console.error(`VRChat WebSocket closed: ${code} ${reason}`);
  process.exitCode = 1;
});

vrchatClient.on("friend-online", (content) => {
  console.log(`Online: ${content.user.displayName}`);
});

vrchatClient.on("friend-offline", (content) => {
  console.log(`Offline: ${content.userId}`);
});

vrchatClient.on("unhandled", (event) => {
  console.warn(`Unhandled event: ${event.type}`);
});
