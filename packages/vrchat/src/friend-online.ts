import * as z from "zod";
import { JsonStringSchema } from "./json-string.ts";
import { UserSchema } from "./user.ts";

export const FriendOnlineSchema = JsonStringSchema.pipe(
  z.object({
    userId: z.string(),
    platform: z.string(),
    location: z.string(),
    canRequestInvite: z.boolean(),
    user: UserSchema,
  }),
);

export type FriendOnline = z.infer<typeof FriendOnlineSchema>;
