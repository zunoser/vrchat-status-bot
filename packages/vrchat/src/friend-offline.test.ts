import assert from "node:assert/strict";
import { test } from "node:test";
import { FriendOfflineSchema } from "./friend-offline.ts";

test("文字列化された content を開く", () => {
  assert.deepEqual(
    FriendOfflineSchema.parse(
      JSON.stringify({ userId: "usr_1", platform: "standalonewindows" }),
    ),
    { userId: "usr_1", platform: "standalonewindows" },
  );
});

test("JSON でない content、形が違う content、無い content は失敗する", () => {
  assert.equal(FriendOfflineSchema.safeParse("usr_1").success, false);
  assert.equal(
    FriendOfflineSchema.safeParse(JSON.stringify({ userId: 1 })).success,
    false,
  );
  assert.equal(FriendOfflineSchema.safeParse(undefined).success, false);
});
