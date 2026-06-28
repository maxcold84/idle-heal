AdversarialVerify: Todo 3 Catsnsoup Inspired Progression

recommendation: APPROVE
verdict: confirmed
confidence: high

originalIntent:
- Verify only Todo 3 from `.omo/plans/catsnsoup-inspired-progression.md`: lock the Cats & Soup-inspired feature contract in project docs and static data owner names without copying source-game names, mechanics, monetization, or live-ops commitments.

desiredOutcome:
- Docs describe the project-specific undersea translation: cat growth, equipment upgrades, aquarium decorations, collection milestones, and one-shot local mini-events.
- Docs/static owner names match `decorations.ts`, `collectionMilestones.ts`, `localEvents.ts`, and `progressionEconomy.ts`.
- Scoped docs/design/source text has no copied `Little Trunk`, `soup facility`, or `gem purchase` references.
- Monetization terms, if present, are only negative guardrails.
- Evidence artifacts prove the contract grep, anti-copy grep, monetization guardrail grep, owner filename grep, and `git diff --check`.

userOutcomeReview:
- Confirmed. `docs/GAME_DESIGN.md` now defines the cozy progression contract, static data owners, local-first scope, capped cat/equipment progression, decoration slots, milestones, and no server schedule for events.
- Confirmed. `docs/ECONOMY.md` documents `progressionEconomy.ts` as formula owner and names expected helper coverage for cat growth, equipment upgrades, decorations, milestones, and local events.
- Confirmed. `docs/CODEX_TASKS.md` gives downstream implementers the same feature contract, owner filenames, UI placement rules, and scope guardrails.
- `DESIGN.md` and `docs/ART_DIRECTION.md` required no Todo 3 changes; their existing guardrails remain compatible with the docs contract.

checkedArtifactPaths:
- `.omo/plans/catsnsoup-inspired-progression.md`
- `.omo/evidence/task-3-catsnsoup-inspired-progression.txt`
- `.omo/evidence/task-3-catsnsoup-inspired-progression-stop-hook-verification-3.txt`
- `docs/GAME_DESIGN.md`
- `docs/ECONOMY.md`
- `docs/CODEX_TASKS.md`
- `docs/ART_DIRECTION.md`
- `DESIGN.md`
- `.omo/ultraresearch/20260627-203704/SYNTHESIS.md`
- `apps/web/src/game/data/decorations.ts`
- `apps/web/src/game/data/collectionMilestones.ts`
- `apps/web/src/game/data/localEvents.ts`
- `apps/web/src/game/data/progressionEconomy.ts`

evidence:
- Plan Todo 3 requirements are at `.omo/plans/catsnsoup-inspired-progression.md:103-108`.
- Positive contract is present at `docs/GAME_DESIGN.md:13-23`, `docs/ECONOMY.md:3-20`, and `docs/CODEX_TASKS.md:13-30`.
- Static owner filenames are present at `docs/GAME_DESIGN.md:29-32`, `docs/ECONOMY.md:12`, and `docs/CODEX_TASKS.md:19-22`.
- Static owner files exist under `apps/web/src/game/data/`: `decorations.ts`, `collectionMilestones.ts`, `localEvents.ts`, and `progressionEconomy.ts`.
- Independent anti-copy grep for `Little Trunk|soup facility|gem purchase` over `docs DESIGN.md apps/web/src` returned exit 1 with no matches.
- Broader copied-name/mechanic scan returned only `DESIGN.md:5` using generic lowercase "underwater observatory"; no copied shop/facility/monetization proper noun appeared in scoped docs/design/source.
- Independent monetization grep over `docs DESIGN.md apps/web/src` returned only negative guardrails: `docs/ART_DIRECTION.md:24` and `docs/GAME_DESIGN.md:59`.
- Independent `git diff --check -- docs/GAME_DESIGN.md docs/ECONOMY.md docs/CODEX_TASKS.md DESIGN.md apps/web/src` exited 0.
- Evidence files are non-empty. Primary evidence lines 1-21 show positive contract grep, lines 27-37 show anti-copy and monetization checks, lines 41-46 show the requested adversarial classes, and line 55 shows `git diff --check` pass. Stop-hook evidence lines 4-27 show positive contract grep, lines 29-37 show anti-copy and monetization checks, lines 39-50 show owner filename grep, and lines 52-58 show artifact and diff checks.

repro:
- `rg -n "cat growth|equipment upgrade|aquarium decoration|collection milestone|local event" docs DESIGN.md`
- `rg -n "(?i)\b(Little Trunk|soup facility|gem purchase)\b" docs DESIGN.md apps/web/src`
- `rg -n "(?i)\b(ad|ads|payment|payments|premium currency|season pass|paid pass|real money|cash shop|in-app purchase|external art assets?|gacha|watch ad)\b" docs DESIGN.md apps/web/src`
- `rg -n "decorations\.ts|collectionMilestones\.ts|localEvents\.ts|progressionEconomy\.ts" docs/GAME_DESIGN.md docs/ECONOMY.md docs/CODEX_TASKS.md`
- `rg --files apps/web/src/game/data`
- `git diff --check -- docs/GAME_DESIGN.md docs/ECONOMY.md docs/CODEX_TASKS.md DESIGN.md apps/web/src`

adversarialClasses:
- untrusted_external_text: covered. Docs translate reference-game ideas into project-specific undersea/aquarium features and scoped anti-copy grep returned no forbidden terms.
- stale_state: covered. Docs and actual static owner filenames match the plan names.
- dirty_worktree: covered. Worktree has unrelated Todo 1/2 and source changes, but this review only evaluates Todo 3 docs/evidence plus static owner names and does not block on unrelated concurrent files.
- misleading_success_output: covered. Executor evidence was re-run independently; key grep and diff-check results match the evidence claims.

removeAiSlopsProgrammingPass:
- Loaded local `remove-ai-slops` and `programming` criteria, plus the TypeScript reference because scoped owner files are `.ts`.
- Direct Todo 3 diff/evidence pass found no excessive tests, deletion-only tests, tautological tests, implementation-mirroring tests, or unnecessary production extraction/parsing/normalization.
- The docs diff is scoped to contract language and owner naming. No production-code slop is attributable to Todo 3.

blockers:
- none

risks:
- `docs/ECONOMY.md` intentionally documents expected future helper coverage in `progressionEconomy.ts`; the current file only contains early clamp helpers from Todo 2. This is acceptable for Todo 3 contract locking, but future implementation todos must reconcile the documented helper list.
- The plan checkbox for Todo 3 remains unchecked in the plan file. This review verifies artifact completion, not plan bookkeeping.

exactEvidenceGaps:
- No blocking evidence gaps for the scoped Todo 3 checks.
