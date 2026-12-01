import * as z from "zod";

const parseJsonContent = (value: string, ctx: z.RefinementCtx) => {
  try {
    return JSON.parse(value);
  } catch {
    ctx.addIssue({
      code: "custom",
      message: "Invalid JSON",
      params: {
        reason: "invalid_json",
      },
    });

    return z.NEVER;
  }
};

const BadgeSchema = z.object({
  assignedAt: z.string().nullable().optional(),
  badgeDescription: z.string(),
  badgeId: z.string(),
  badgeImageUrl: z.string(),
  badgeName: z.string(),
  hidden: z.boolean().nullable().optional(),
  showcased: z.boolean(),
  updatedAt: z.string().nullable().optional(),
});

const UserSchema = z.object({
  ageVerificationStatus: z.enum(["18+", "hidden", "verified"]),
  ageVerified: z.boolean(),
  allowAvatarCopying: z.boolean(),

  badges: z.array(BadgeSchema).optional(),

  bio: z.string(),
  bioLinks: z.array(z.string()),
  currentAvatarImageUrl: z.string(),
  currentAvatarTags: z.array(z.string().min(1)),
  currentAvatarThumbnailImageUrl: z.string(),
  date_joined: z.string(),

  developerType: z.enum(["internal", "moderator", "none", "trusted"]),
  displayName: z.string(),
  friendKey: z.string(),
  friendRequestStatus: z.string().optional(),

  id: z.string(),
  instanceId: z.string().optional(),
  isFriend: z.boolean(),

  last_activity: z.string(),
  last_login: z.string(),
  last_mobile: z.string().nullable().optional(),
  last_platform: z.string(),

  location: z.string().optional(),
  note: z.string().optional(),
  platform: z.string().optional(),

  profilePicOverride: z.string(),
  profilePicOverrideThumbnail: z.string(),
  pronouns: z.string(),

  state: z.enum(["active", "offline", "online"]),
  status: z.enum(["active", "ask me", "busy", "join me", "offline"]),
  statusDescription: z.string(),

  tags: z.array(z.string().min(1)),
  travelingToInstance: z.string().optional(),
  travelingToLocation: z.string().optional(),
  travelingToWorld: z.string().optional(),

  userIcon: z.string(),
  username: z.string().optional(),
  worldId: z.string().optional(),
});

export const FriendOnlineSchema = z.object({
  userId: z.string(),
  platform: z.string(),
  location: z.string(),
  canRequestInvite: z.boolean(),
  user: UserSchema,
});

export const FriendOfflineSchema = z.object({
  userId: z.string(),
  platform: z.string(),
});

export const VRChatWebSocketEventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("friend-online"),
    content: FriendOnlineSchema,
  }),
  z.object({
    type: z.literal("friend-offline"),
    content: FriendOfflineSchema,
  }),
]);

export type VRChatWebSocketEvent = z.infer<typeof VRChatWebSocketEventSchema>;

export const RawVRChatWebSocketEventSchema = z.object({
  type: z.string(),
  content: z.string().transform(parseJsonContent),
});

export type RawVRChatWebSocketEvent = z.infer<
  typeof RawVRChatWebSocketEventSchema
>;

/**
 * 認証切れなどのとき、VRChat はイベントの代わりにこれを 1 通送って切断する。
 */
export const VRChatWebSocketErrorSchema = z.object({
  err: z.string(),
});

export const VRChatWebSocketMessageSchema = z
  .string()
  .transform(parseJsonContent)
  .pipe(z.union([VRChatWebSocketErrorSchema, RawVRChatWebSocketEventSchema]));
