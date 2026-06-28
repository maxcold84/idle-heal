# Security Review: catsnsoup-inspired-progression

<verdict>PASS</verdict>
<severity>NONE</severity>
<blocking_issues></blocking_issues>

## Scope

Read-only security lane for the completed Cats & Soup-inspired progression implementation. Product source, tests, docs, package files, and existing dirty worktree state were not edited by this review. This artifact is the only file written for the requested deliverable.

Checked paths and evidence:

- `git diff --name-only`
- `apps/web/src/lib/localSave.ts`
- `apps/web/src/lib/saveMerge.ts`
- `apps/web/src/game/stores/gameStore.ts`
- Progression systems and UI that persist or render progression state:
  - `apps/web/src/game/systems/AquariumSystem.ts`
  - `apps/web/src/game/systems/DecorationSystem.ts`
  - `apps/web/src/game/systems/CatProgressSystem.ts`
  - `apps/web/src/game/systems/EquipmentUpgradeSystem.ts`
  - `apps/web/src/game/systems/CollectionMilestoneSystem.ts`
  - `apps/web/src/game/systems/LocalEventSystem.ts`
  - `apps/web/src/game/systems/ExpeditionSystem.ts`
  - `apps/web/src/game/ui/AquariumPanel.ts`
  - `apps/web/src/game/ui/AquariumLocalEventSection.ts`
  - `apps/web/src/game/ui/CollectionMilestoneSection.ts`
  - `apps/web/src/game/ui/CatCollectionPanel.ts`
  - `apps/web/src/game/ui/EquipmentPanel.ts`
  - `apps/web/src/game/ui/ExpeditionPanel.ts`
  - `apps/web/src/game/ui/CreatureDexPanel.ts`
  - `apps/web/src/game/ui/CreatureDiscoveryModal.ts`
  - `apps/web/src/game/ui/dom.ts`
- `apps/web/src/lib/pocketbase.ts`, `apps/web/src/game/systems/SaveSystem.ts`, `apps/web/src/game/ui/SyncDebugPanel.ts` as indirect sync/shared-save boundaries.
- `apps/web/package.json`, `apps/web/package-lock.json`, `apps/web/playwright.config.ts`, `apps/web/vite.config.ts`
- `docs/GAME_DESIGN.md`, `docs/CODEX_TASKS.md`, `docs/ECONOMY.md`
- `.omo/evidence/f4-scope-fidelity-catsnsoup-inspired-progression-gate-review.md`
- `.omo/evidence/final-verification-catsnsoup-inspired-progression.md`

## Diff Inventory

`git diff --name-only` shows progression implementation changes across local save, store, systems, UI, docs, generated dist assets, and evidence artifacts. Dependency/package-relevant changed files are only:

- `apps/web/playwright.config.ts`
- `apps/web/vite.config.ts`

`git diff -- apps/web/package.json apps/web/package-lock.json` produced no diff. No new dependency or lockfile entry was introduced by this implementation. I did not run a network CVE audit; there are no new packages to audit for introduced dependency risk in this diff.

## Findings

### XSS / Unsafe HTML Injection

Verdict: PASS.

Evidence:

- App source scan for `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `dangerouslySetInnerHTML`, `eval(`, `new Function`, `fetch(`, `WebSocket`, `EventSource`, and `sendBeacon` under `apps/web/src` returned no matches.
- Shared DOM helper renders dynamic strings through `textContent`, not HTML: `apps/web/src/game/ui/dom.ts:5-15`.
- New/changed UI surfaces pass translated/static/domain text into that helper:
  - Decorations and action labels in `apps/web/src/game/ui/AquariumPanel.ts:86-153`
  - Local events in `apps/web/src/game/ui/AquariumLocalEventSection.ts`
  - Milestones in `apps/web/src/game/ui/CollectionMilestoneSection.ts`
  - Cat/equipment/expedition panels reviewed similarly.
- Generated `dist` contains Vite/Pixi runtime code, including framework preloading and Pixi internals. The application source does not introduce user-controlled code execution or HTML sinks.

### Local Storage / Save Boundary

Verdict: PASS.

Evidence:

- `apps/web/src/lib/localSave.ts:57-76` parses persisted game state with Zod before use.
- `apps/web/src/lib/localSave.ts:83-101` removes invalid or unparsable local saves instead of hydrating them.
- `apps/web/src/lib/localSave.ts:108-113` only returns normalized data after schema success.
- `apps/web/src/lib/localSave.ts:142-166` filters game keys through known key guards and clamps progression values.
- `apps/web/src/lib/localSave.ts:200-235` normalizes cat progress and equipment levels to bounded game values.
- `apps/web/src/lib/localSave.ts:237-276` bounds local event progress and preserves only typed claimed flags.
- `apps/web/src/game/data/decorations.ts:105-135` normalizes placements by known slot/key, allowed slot, one slot occupant, one placement per decoration, and ownership filtering.
- `apps/web/src/lib/saveMerge.ts:40-80` merges only validated known-key progression fields.
- `apps/web/src/lib/saveMerge.ts:111-127`, `apps/web/src/lib/saveMerge.ts:180-234` filter/clamp merged remote/local decoration, milestone, and local event fields.

No PII was added to localStorage. Persisted additions are game progression only: cat progress, equipment levels, owned/placed decorations, claimed milestones, and local event progress.

### Command Injection / Path / File Risks

Verdict: PASS.

Evidence:

- Reviewed source is browser TypeScript with no shell/process execution.
- No new file path construction or filesystem access exists in the changed app code.
- Playwright config change only sets `workers: 1`; web server remains bound to `127.0.0.1:4173` (`apps/web/playwright.config.ts:8-18`).
- Vite config change only sets `cacheDir: ".vite-cache"` (`apps/web/vite.config.ts:4-6`).

### Auth / AuthZ / Privacy / Error Leakage

Verdict: PASS for introduced risk.

Evidence:

- No auth or sync implementation code changed except consumers now share the expanded save shape. `git diff -- apps/web/src/lib/pocketbase.ts apps/web/src/game/systems/SaveSystem.ts apps/web/src/game/ui/SyncDebugPanel.ts` showed no changes to those files.
- Existing optional PocketBase sync remains guarded by `isPocketBaseAuthenticated()` in `apps/web/src/lib/pocketbase.ts` and `SaveSystem`.
- Progression save fields sent through optional sync are game state, not credentials.
- Existing debug sync panel displays the authenticated email and PocketBase error message via `textContent`; this is pre-existing and not introduced by this implementation.

### Remote Network / Monetization / External Assets

Verdict: PASS.

Evidence:

- Source scan for external URLs/assets under `apps/web/src` and docs found only existing local dev URLs/PocketBase default (`http://127.0.0.1:8090`) and guardrail text.
- Docs state PocketBase is optional and local-first: `docs/GAME_DESIGN.md:63`.
- Docs explicitly reject ads, payments, premium currency, login requirements, and external art assets: `docs/GAME_DESIGN.md:75`.
- Scope guardrails reject account requirements, remote schedule dependency, and external asset dependency: `docs/CODEX_TASKS.md:34-38`.
- Economy docs state local events are fixed, one-shot, and no server-authored economy tables exist: `docs/ECONOMY.md:123-130`.
- F4 scope evidence independently approved no monetization/live-ops additions beyond negative guardrails: `.omo/evidence/f4-scope-fidelity-catsnsoup-inspired-progression-gate-review.md:16-18`.

Gameplay "purchase" wording is local shell-coin decoration progression, not payment/IAP. No ads, payments, premium currency, remote live event schedule, or new external asset dependency was introduced.

### Supply Chain

Verdict: PASS for introduced risk.

Evidence:

- `apps/web/package.json` dependency list is unchanged; no package diff was present.
- `apps/web/package-lock.json` is unchanged.
- `apps/web/package.json:15-30` shows the existing dependency set only.
- `apps/web/playwright.config.ts` and `apps/web/vite.config.ts` changed test/build behavior, not dependencies or external package resolution.

### Verification Evidence Consulted

- Final verification report records passing `npm run typecheck`, `npm run build`, `npm run test -- --run --reporter=verbose`, and browser QA: `.omo/evidence/final-verification-catsnsoup-inspired-progression.md:17-24`.
- The same final verification report records no preview listener left behind and clean `apps/web/node_modules`: `.omo/evidence/final-verification-catsnsoup-inspired-progression.md:20-24`, `.omo/evidence/final-verification-catsnsoup-inspired-progression.md:48-60`.
- `git diff --check` returned no whitespace/path-format warnings.

## Non-Blocking Notes

- Existing optional PocketBase debug UI displays PocketBase-provided error strings and the logged-in email in the local UI. This was not introduced by the progression implementation, uses `textContent`, and is not a blocking issue for this security lane.
- Existing generated Pixi/Vite bundle code contains runtime patterns such as framework preloading and Pixi internals. Reviewed application source does not add user-controlled execution or HTML injection paths.

## Result

<verdict>PASS</verdict>
<severity>NONE</severity>
<blocking_issues></blocking_issues>
