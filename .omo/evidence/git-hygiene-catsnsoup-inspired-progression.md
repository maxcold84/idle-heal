# Git Hygiene: catsnsoup-inspired-progression

Date: 2026-06-28
Workspace: `/Users/hanseunghun/cod25new/01. idle-heal`
Mode: STATUS, no staging or commits performed

## Ground Truth

- Branch: `main`
- Upstream: `origin/main`
- Recent commit style: sentence-case imperative, for example `Ignore Vitest cache and prune dist artifacts`
- Dirty entries: 216 status lines
- Tracked diff: 46 files, 2193 insertions, 1180 deletions
- `.omo/evidence` files currently present: 141
- tracked `.omo/evidence` files before this work: 14
- tracked `apps/web/dist` files before this work: 11
- `apps/web/node_modules` status: clean / empty
- `git diff --check`: clean

## Do Not Commit Yet Without Explicit Approval

The current branch is `main`. The safest PR-ready route is to create a feature branch first, for example:

```text
codex/catsnsoup-progression
```

No branch, stage, commit, push, reset, clean, or stash operation was performed during this pass.

## Proposed Atomic Commit Groups

### 1. Document the local progression contract

Suggested message:

```text
Document local aquarium progression contract
```

Paths:

- `docs/GAME_DESIGN.md`
- `docs/ECONOMY.md`
- `docs/CODEX_TASKS.md`

Rationale:

Defines the undersea, local-first Cats & Soup-inspired contract before the implementation details. Keeps scope guardrails and economy rules reviewable on their own.

### 2. Add local-first progression state and migration

Suggested message:

```text
Add local progression save migration
```

Paths:

- `apps/web/src/game/stores/gameStore.ts`
- `apps/web/src/lib/localSave.ts`
- `apps/web/src/lib/localSave.test.ts`
- `apps/web/src/lib/saveMerge.ts`
- `apps/web/src/lib/saveMerge.test.ts`
- `apps/web/src/game/i18nTypes.ts`

Rationale:

This is the persistence boundary. It should be independently revertable and reviewed with the legacy/corrupt save tests.

### 3. Add progression economy and gameplay systems

Suggested message:

```text
Add local cat and aquarium progression systems
```

Paths:

- `apps/web/src/game/data/progressionEconomy.ts`
- `apps/web/src/game/data/decorations.ts`
- `apps/web/src/game/data/collectionMilestones.ts`
- `apps/web/src/game/data/localEvents.ts`
- `apps/web/src/game/systems/CatProgressSystem.ts`
- `apps/web/src/game/systems/CatProgressSystem.test.ts`
- `apps/web/src/game/systems/EquipmentUpgradeSystem.ts`
- `apps/web/src/game/systems/EquipmentUpgradeSystem.test.ts`
- `apps/web/src/game/systems/DecorationSystem.ts`
- `apps/web/src/game/systems/DecorationSystem.test.ts`
- `apps/web/src/game/systems/CollectionMilestoneSystem.ts`
- `apps/web/src/game/systems/CollectionMilestoneSystem.test.ts`
- `apps/web/src/game/systems/LocalEventSystem.ts`
- `apps/web/src/game/systems/LocalEventSystem.test.ts`
- `apps/web/src/game/systems/ExpeditionPlanning.ts`
- `apps/web/src/game/systems/ExpeditionCompletionRewards.ts`
- `apps/web/src/game/systems/ExpeditionSystem.ts`
- `apps/web/src/game/systems/ExpeditionSystem.test.ts`
- `apps/web/src/game/systems/EconomySystem.ts`
- `apps/web/src/game/systems/EconomySystem.test.ts`
- `apps/web/src/game/systems/AquariumSystem.ts`
- `apps/web/src/game/systems/AquariumSystem.test.ts`
- `apps/web/src/game/systems/DiscoverySystem.ts`

Rationale:

Holds deterministic formulas and system behavior: cat training, equipment upgrades, decoration placement, one-shot milestones, local events, and expedition reward integration.

### 4. Expose progression through UI, rendering, audio, and i18n

Suggested message:

```text
Expose progression in game panels
```

Paths:

- `apps/web/src/main.ts`
- `apps/web/src/game/GameApp.ts`
- `apps/web/src/game/i18n.ts`
- `apps/web/src/game/i18nCatalog.ts`
- `apps/web/src/game/scenes/AquariumScene.ts`
- `apps/web/src/game/entities/AquariumTank.ts`
- `apps/web/src/game/entities/AquariumTank.test.ts`
- `apps/web/src/game/systems/AudioSystem.ts`
- `apps/web/src/game/systems/AudioSystem.test.ts`
- `apps/web/src/game/ui/AquariumPanel.ts`
- `apps/web/src/game/ui/AquariumPanel.test.ts`
- `apps/web/src/game/ui/AquariumLocalEventSection.ts`
- `apps/web/src/game/ui/CollectionMilestoneSection.ts`
- `apps/web/src/game/ui/CatCollectionPanel.ts`
- `apps/web/src/game/ui/CatCollectionPanel.test.ts`
- `apps/web/src/game/ui/CreatureDexPanel.ts`
- `apps/web/src/game/ui/CreatureDexPanel.test.ts`
- `apps/web/src/game/ui/CreatureDiscoveryModal.ts`
- `apps/web/src/game/ui/EquipmentPanel.ts`
- `apps/web/src/game/ui/EquipmentPanel.test.ts`
- `apps/web/src/game/ui/ExpeditionPanel.ts`
- `apps/web/src/game/ui/ExpeditionPanel.test.ts`
- `apps/web/src/game/ui/progression-panels.css`
- `apps/web/src/game/ui/expedition-preview.css`
- `apps/web/src/game/ui/modal-overflow.css`

Rationale:

Keeps visual/user-facing behavior together: panel controls, Korean/English copy, vector decorations, soft local feedback, and responsive layout CSS.

### 5. Add browser QA, build config, and generated web output

Suggested message:

```text
Verify progression in browser QA
```

Paths:

- `.gitignore`
- `apps/web/vite.config.ts`
- `apps/web/playwright.config.ts`
- `apps/web/e2e/progression-flow.spec.ts`
- `apps/web/e2e/progression-panels.spec.ts`
- `apps/web/dist/index.html`
- deleted old `apps/web/dist/assets/*` hash files
- added new `apps/web/dist/assets/*` hash files

Rationale:

The repo tracks `apps/web/dist`, so the build hash rotation should be staged with the QA/build config that produced it. This group also keeps browser test stabilization (`workers: 1`) and cache relocation together.

### 6. Record orchestration plan and verification evidence

Suggested message:

```text
Record progression verification evidence
```

Paths:

- `.omo/boulder.json`
- `.omo/plans/catsnsoup-inspired-progression.md`
- `.omo/start-work/ledger.jsonl`
- `.omo/evidence/*catsnsoup*`
- `.omo/evidence/playwright-task-1/.last-run.json`
- `.omo/lazycodex-executor-verify/019f08d6-2216-71c2-bf6d-8086b5c2f8d7-019f092e-7c7a-75b3-bd97-90362da6f14f.json` deletion

Rationale:

This separates durable OMO process state from product code. There are many historical reject/remediation artifacts; keep them if the repository treats `.omo/evidence` as auditable execution history. If the PR should stay lean, include only final reports and screenshots, then leave older remediation transcripts uncommitted.

Recommended minimum evidence subset for a lean PR:

- `.omo/evidence/final-verification-catsnsoup-inspired-progression.md`
- `.omo/evidence/final-verification-typecheck-catsnsoup-inspired-progression.txt`
- `.omo/evidence/final-verification-build-catsnsoup-inspired-progression.txt`
- `.omo/evidence/final-verification-test-catsnsoup-inspired-progression.txt`
- `.omo/evidence/final-verification-browser-catsnsoup-inspired-progression.txt`
- `.omo/evidence/review-work-goal-rerun-catsnsoup-inspired-progression.md`
- `.omo/evidence/review-work-qa-catsnsoup-inspired-progression.md`
- `.omo/evidence/review-work-code-quality-catsnsoup-inspired-progression.md`
- `.omo/evidence/review-work-security-catsnsoup-inspired-progression.md`
- `.omo/evidence/review-work-context-catsnsoup-inspired-progression.md`
- `.omo/evidence/visual-qa-objective-catsnsoup-inspired-progression.md`
- `.omo/evidence/visual-qa-pass-a-catsnsoup-inspired-progression.md`
- `.omo/evidence/visual-qa-pass-b-catsnsoup-inspired-progression.md`
- `.omo/evidence/debugging-runtime-audit-catsnsoup-inspired-progression.md`
- `.omo/evidence/task-12-catsnsoup-desktop.png`
- `.omo/evidence/task-12-catsnsoup-mobile.png`
- `.omo/evidence/task-12-legacy-migration.png`
- `.omo/evidence/playwright-task-1/.last-run.json`

## Verification Already Available

- Final verification: typecheck, build, full Vitest, browser QA all PASS.
- Review-work aggregate: PASS after browser artifact refresh.
- Visual QA objective/pass A/pass B: PASS.
- Debugging runtime audit: PASS.
- Latest Playwright `.last-run.json`: `status=passed`, `failedTests=[]`.
- No listener remained on TCP `4173` at the last completion check.
- `apps/web/node_modules` status is clean.

## Open Decision Before Commit

Choose one:

1. Full audit trail: commit all `.omo/evidence` files currently present.
2. Lean PR: commit only the minimum final evidence subset above and leave historical reject/remediation transcripts uncommitted.

After that decision, create a branch before staging:

```text
codex/catsnsoup-progression
```
