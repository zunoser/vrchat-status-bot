# vrchat-status-bot

特定のユーザーがVRChatでアクティブかどうかを常時監視・Discord通知するBot

## Workspace

- `apps/logger`: VRChat の friend online/offline を標準出力へ記録する
- `apps/discord`: VRChat の friend online/offline を Discord チャンネルへ通知する
- `packages/vrchat`: VRChat WebSocket client とイベント型/schema

## Scripts

```sh
pnpm dev:logger
pnpm dev:discord
pnpm check
pnpm typecheck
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

VRChat との WebSocket が切れると、理由をログに出して終了コード 1 で終了する(認証切れ、サーバー側の切断、応答が途絶えた接続のいずれも同じ)。再接続はプロセスの再起動に任せているので、Docker なら `restart: unless-stopped` などを付けて動かす。

`VRCHAT_AUTH` が失効している場合は `VRChat: authToken doesn't correspond with an active session` がログに出る。Cookie を取り直すまで復旧しない。
