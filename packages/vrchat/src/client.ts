import EventEmitter, { on } from "node:events";
import WebSocket from "ws";
import { type FriendOffline, FriendOfflineSchema } from "./friend-offline.ts";
import { type FriendOnline, FriendOnlineSchema } from "./friend-online.ts";
import { type VRChatEventMessage, VRChatMessageSchema } from "./message.ts";

const HANDSHAKE_TIMEOUT_MS = 30_000;
const PING_INTERVAL_MS = 30_000;
const PONG_TIMEOUT_MS = 90_000;

export type VRChatClientEvents = {
  "friend-online": [content: FriendOnline];
  "friend-offline": [content: FriendOffline];
  /** このクライアントが中身を知らない種類のイベント */
  unhandled: [message: VRChatEventMessage];
  error: [error: unknown];
  /** 接続の終わり。理由を問わず、接続ごとに必ず 1 回だけ起きる */
  close: [code: number, reason: string];
};

export type VRChatClientOptions = {
  authToken: string;
  userAgent: string;
};

/**
 * VRChat の WebSocket に 1 回接続する。再接続はしない。
 */
export const createVRChatClient = ({
  authToken,
  userAgent,
}: VRChatClientOptions) => {
  const socket = new WebSocket(
    `wss://pipeline.vrchat.cloud/?authToken=${encodeURIComponent(authToken)}`,
    {
      handshakeTimeout: HANDSHAKE_TIMEOUT_MS,
      headers: { "User-Agent": userAgent },
    },
  );

  const client = new EventEmitter<VRChatClientEvents>({
    captureRejections: true,
  });

  socket.once("close", (code, reason) => {
    client.emit("close", code, reason.toString());
  });

  // 無言で切れた接続には close が来ないので、pong が途絶えたらこちらから切る
  socket.once("open", () => {
    const ping = setInterval(() => socket.ping(), PING_INTERVAL_MS);
    const deadline = setTimeout(() => socket.terminate(), PONG_TIMEOUT_MS);
    socket.on("pong", () => deadline.refresh());
    socket.once("close", () => {
      clearInterval(ping);
      clearTimeout(deadline);
    });
  });

  const receive = async () => {
    for await (const [data] of on(socket, "message", { close: ["close"] })) {
      const message = VRChatMessageSchema.parse(String(data));
      if ("err" in message) {
        throw new Error(`VRChat closed the connection: ${message.err}`);
      }

      switch (message.type) {
        case "friend-online": {
          const content = FriendOnlineSchema.safeParse(message.content);
          if (content.success) {
            client.emit("friend-online", content.data);
          } else {
            client.emit("error", content.error);
          }
          break;
        }
        case "friend-offline": {
          const content = FriendOfflineSchema.safeParse(message.content);
          if (content.success) {
            client.emit("friend-offline", content.data);
          } else {
            client.emit("error", content.error);
          }
          break;
        }
        default:
          client.emit("unhandled", message);
      }
    }
  };

  // 接続の失敗も、封筒が読めないメッセージも、この接続を続けられない
  receive().catch((error: unknown) => {
    client.emit("error", error);
    socket.terminate();
  });

  return Object.assign(client, {
    close: () => socket.close(),
  });
};
