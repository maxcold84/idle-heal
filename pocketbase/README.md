# PocketBase Setup

The game remains fully playable without PocketBase. Local storage is the primary save path, and cloud sync runs only when a player logs in from the debug sync panel.

## Run PocketBase

1. Download PocketBase for your platform from `https://pocketbase.io/docs/`.
2. Start it from this folder:

```sh
pocketbase serve --dir ./pb_data --hooksDir ./pb_hooks
```

3. Open the admin UI at `http://127.0.0.1:8090/_/`.
4. Set the web app endpoint when needed:

```sh
VITE_POCKETBASE_URL=http://127.0.0.1:8090
```

## Auth

Use the built-in `users` auth collection with email and password auth enabled. Login is optional; anonymous/offline play continues to use local storage.

## `player_save` Collection

Create a base collection named `player_save`.

| Field | Type | Required | Notes |
| --- | --- | --- | --- |
| `user` | relation to `users`, single | yes | Owner of the save. |
| `save_data` | json | yes | Full compact `PersistedGameState` snapshot. |
| `updated_at` | date | yes | Last local gameplay save time. |
| `last_calculated_at` | date | yes | Last offline reward calculation time. |

Recommended index:

```sql
CREATE UNIQUE INDEX idx_player_save_user ON player_save (user);
```

Recommended API rules:

```txt
listRule:   @request.auth.id != "" && user = @request.auth.id
viewRule:   @request.auth.id != "" && user = @request.auth.id
createRule: @request.auth.id != "" && user = @request.auth.id
updateRule: @request.auth.id != "" && user = @request.auth.id
deleteRule: @request.auth.id != "" && user = @request.auth.id
```

## Sync Behavior

- Local save loads first and never waits for PocketBase.
- If logged in, startup sync fetches `player_save` in the background.
- If both local and remote saves exist, the app chooses the newer base by `updated_at`, then `last_calculated_at`.
- Currency (`shellCoins`, `researchPoints`) uses the higher value only when save timestamps are within five minutes.
- `discoveredCreatures`, `ownedCats`, and `ownedEquipment` are unioned.
- `aquariumLevel` uses the maximum value.
- `activeExpedition` uses the expedition with the latest `startedAt`.
- Failed or unreachable PocketBase requests report in the debug panel and do not block play.

## Hooks

Hooks live in `pocketbase/pb_hooks`.

- Keep hook files ES5-compatible: use `var` and `function`, not `let`, `const`, arrow functions, optional chaining, or template literals.
- Do not use `setTimeout` or timer-based logic in hooks.
- Keep hook calculations deterministic and immediate.
- Mirror economy changes with `docs/ECONOMY.md` when server-side validation expands.

Current hooks validate `player_save.save_data`, default missing sync dates, and reserve files for future offline reward and expedition claim validation.
