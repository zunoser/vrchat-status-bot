export const MIN_RECONNECT_DELAY_MS = 1_000;
const MAX_RECONNECT_DELAY_MS = 60_000;
const STABLE_CONNECTION_MS = 60_000;

/**
 * 次に再接続するまでの待ち時間。
 * 接続がすぐ切れる間(認証切れ、VRChat の障害)は倍々に伸ばし、しばらく保った接続が切れたら最短に戻す。
 */
export const nextReconnectDelay = (
  previousDelayMs: number,
  connectionLifetimeMs: number,
) =>
  connectionLifetimeMs >= STABLE_CONNECTION_MS
    ? MIN_RECONNECT_DELAY_MS
    : Math.min(previousDelayMs * 2, MAX_RECONNECT_DELAY_MS);
