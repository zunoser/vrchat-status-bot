import assert from "node:assert/strict";
import { test } from "node:test";
import {
  MIN_RECONNECT_DELAY_MS,
  nextReconnectDelay,
} from "./reconnect-delay.ts";

test("すぐ切れた接続が続くと倍々に伸び、60 秒で頭打ちになる", () => {
  const delays = Array.from({ length: 8 }).reduce<number[]>(
    (acc) => [...acc, nextReconnectDelay(acc.at(-1) ?? 0, 500)],
    [MIN_RECONNECT_DELAY_MS],
  );
  assert.deepEqual(
    delays,
    [1_000, 2_000, 4_000, 8_000, 16_000, 32_000, 60_000, 60_000, 60_000],
  );
});

test("しばらく保った接続が切れたら最短に戻る", () => {
  assert.equal(nextReconnectDelay(60_000, 60_000), 1_000);
  assert.equal(nextReconnectDelay(60_000, 59_999), 60_000);
});
