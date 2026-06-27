# Wave 1 Codebase QA Surface

Source: Explorer subagent 019f08de-3726-7653-8b06-b604499506b5, independently cross-checked by direct reads.

## Key Findings

- `apps/web/package.json` has `dev`, `build`, `preview`, and `typecheck`; it has no `test` script.
- Playwright is installed as a dependency, but there is no configured browser test surface.
- `docs/CODEX_TASKS.md` explicitly recommends Vitest unit tests for `EconomySystem`, `DiscoverySystem`, `ExpeditionSystem`, and `OfflineRewardSystem`.
- Local save uses `cat-undersea-expedition-save-v1`; QA must clear that key between new-save and migration scenarios.
- Runtime QA should use Vite preview after a production build, then drive the actual browser UI.

## Recommended Future Commands

```bash
cd /Users/hanseunghun/cod25new/01.\ idle-heal/apps/web
npm run typecheck
npm run build
npm run preview -- --host 127.0.0.1
```

## EXPAND

- Add Vitest setup before progression changes.
- Add Playwright QA script or documented browser QA flow after implementation.
