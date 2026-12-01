import assert from "node:assert/strict";
import { test } from "node:test";
import { VRChatMessageSchema } from "./message.ts";

test("イベントの content は文字列のまま通す", () => {
  const content = JSON.stringify({ userId: "usr_1" });
  assert.deepEqual(
    VRChatMessageSchema.parse(
      JSON.stringify({ type: "friend-offline", content }),
    ),
    { type: "friend-offline", content },
  );
});

test("content が JSON でないイベントも通す", () => {
  assert.deepEqual(
    VRChatMessageSchema.parse(
      JSON.stringify({ type: "see-notification", content: "not_1" }),
    ),
    { type: "see-notification", content: "not_1" },
  );
});

test("content が無いイベントも通す", () => {
  assert.deepEqual(
    VRChatMessageSchema.parse(JSON.stringify({ type: "clear-notification" })),
    { type: "clear-notification" },
  );
});

test("エラーメッセージは err だけを取り出す", () => {
  assert.deepEqual(
    VRChatMessageSchema.parse(
      JSON.stringify({
        err: "authToken doesn't correspond with an active session",
        authToken: "authcookie_x",
        ip: "192.0.2.1",
      }),
    ),
    { err: "authToken doesn't correspond with an active session" },
  );
});

test("JSON でないメッセージと、どちらの形でもないメッセージは失敗する", () => {
  assert.throws(() => VRChatMessageSchema.parse("not json"));
  assert.throws(() => VRChatMessageSchema.parse(JSON.stringify({})));
  assert.throws(() => VRChatMessageSchema.parse(JSON.stringify(null)));
});
