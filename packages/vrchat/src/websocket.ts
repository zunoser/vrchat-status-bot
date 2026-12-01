import EventEmitter from "node:events";
import type TypedEmitter from "typed-emitter";
import WebSocket from "ws";
import {
  type RawVRChatWebSocketEvent,
  type VRChatWebSocketEvent,
  VRChatWebSocketEventSchema,
  VRChatWebSocketMessageSchema,
} from "./websocket.type.ts";

const HANDSHAKE_TIMEOUT_MS = 30_000;
const PING_INTERVAL_MS = 30_000;
const PONG_TIMEOUT_MS = 90_000;

export type VRChatWebSocketClientEvents = {
  error: (error: unknown) => void;
  close: (code: number, reason: string) => void;
  raw: (event: RawVRChatWebSocketEvent) => void;
  unhandled: (event: RawVRChatWebSocketEvent) => void;
} & {
  [T in VRChatWebSocketEvent["type"]]: (
    data: Extract<VRChatWebSocketEvent, { type: T }>["content"],
  ) => void;
};

type CreateVRChatWebSocketClientOptions = {
  authToken: string;
  userAgent: string;
};

/**
 * 再接続はしない。切断は `close` で伝えるので、その後どうするかは呼び出し側が決める。
 */
export const createVRChatWebSocketClient = ({
  authToken,
  userAgent,
}: CreateVRChatWebSocketClientOptions) => {
  const connection = new WebSocket(
    `wss://pipeline.vrchat.cloud/?authToken=${encodeURIComponent(authToken)}`,
    {
      handshakeTimeout: HANDSHAKE_TIMEOUT_MS,
      headers: {
        "User-Agent": userAgent,
      },
    },
  );

  const client = new EventEmitter({
    captureRejections: true,
  }) as TypedEmitter<VRChatWebSocketClientEvents>;

  connection.on("error", (error) => {
    client.emit("error", error);
  });

  connection.once("close", (code, reason) => {
    client.emit("close", code, reason.toString());
  });

  // 無言で切れた接続には close が来ないので、pong が途絶えたらこちらから切る
  connection.once("open", () => {
    const ping = setInterval(() => connection.ping(), PING_INTERVAL_MS);
    const deadline = setTimeout(() => connection.terminate(), PONG_TIMEOUT_MS);
    connection.on("pong", () => deadline.refresh());
    connection.once("close", () => {
      clearInterval(ping);
      clearTimeout(deadline);
    });
  });

  connection.on("message", (data) => {
    const message = VRChatWebSocketMessageSchema.safeParse(data.toString());
    if (!message.success) {
      client.emit("error", message.error);
      return;
    }

    if ("err" in message.data) {
      client.emit("error", new Error(`VRChat: ${message.data.err}`));
      return;
    }

    client.emit("raw", message.data);

    const event = VRChatWebSocketEventSchema.safeParse(message.data);
    if (event.success) {
      client.emit(event.data.type, event.data.content);
    } else {
      client.emit("unhandled", message.data);
    }
  });

  return Object.assign(client, {
    close: () => connection.close(),
  });
};
