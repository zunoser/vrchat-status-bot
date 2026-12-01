# vrchat-status-bot

特定のユーザーがVRChatでアクティブかどうかを常時監視・Discord通知するBot

## Workspace

- `apps/logger`: VRChat の friend online/offline を標準出力へ記録する
- `apps/discord`: VRChat の friend online/offline を Discord チャンネルへ通知する
- `packages/vrchat`: VRChat WebSocket client とイベント型/schema(1 回の接続を扱う。再接続は持たない)

## Scripts

```sh
pnpm dev:logger
pnpm dev:discord
pnpm check
pnpm typecheck
pnpm test
```

## Environment

`apps/logger`:

- `VRCHAT_AUTH`

`apps/discord`:

- `VRCHAT_AUTH`
- `DISCORD_URL`: Webhook URL
- `FRIEND_USER_ID`
- `ONLINE_MESSAGE` (optional)
- `OFFLINE_MESSAGE` (optional)

`VRCHAT_AUTH` は VRChat の `auth` Cookie の値(`authcookie_...`)。

## 切断時の挙動

`apps/discord` は常駐する。VRChat との WebSocket が切れると理由をログに出して再接続する(サーバー側の切断も、応答が途絶えた接続も同じ)。待ち時間は 1 秒から始まり、すぐ切れる状態が続く間は 60 秒まで倍々に伸びる。

`VRCHAT_AUTH` が失効していると `VRChat closed the connection: authToken doesn't correspond with an active session` がログに出続ける。Cookie を取り直すまで復旧しない。

`apps/logger` は手元で流れを眺めるためのもので、切れたら終了コード 1 で終わる。
