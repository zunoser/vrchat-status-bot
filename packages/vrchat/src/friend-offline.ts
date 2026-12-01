import * as z from "zod";
import { JsonStringSchema } from "./json-string.ts";

export const FriendOfflineSchema = JsonStringSchema.pipe(
  z.object({
    userId: z.string(),
    platform: z.string(),
  }),
);

export type FriendOffline = z.infer<typeof FriendOfflineSchema>;
