import * as z from "zod";
import { JsonStringSchema } from "./json-string.ts";

/**
 * イベントの封筒。`content` の形は `type` ごとに違い、JSON でないもの
 * (`see-notification` は通知 ID)も、無いもの(`clear-notification`)もあるので、ここでは開かない。
 */
export const VRChatEventMessageSchema = z.object({
  type: z.string(),
  content: z.string().optional(),
});

export type VRChatEventMessage = z.infer<typeof VRChatEventMessageSchema>;

/**
 * 認証切れなど、接続が使えない状態のとき VRChat はイベントの代わりにこれを送って切断する。
 */
export const VRChatErrorMessageSchema = z.object({
  err: z.string(),
});

export const VRChatMessageSchema = JsonStringSchema.pipe(
  z.union([VRChatErrorMessageSchema, VRChatEventMessageSchema]),
);
