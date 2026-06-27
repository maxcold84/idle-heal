# Wave 1 Codebase Feature Surface

Source: Explorer subagent 019f08de-2ebe-7bd3-9066-1176a3b5bda3, independently cross-checked by direct reads.

## Key Findings

- The current game already has the loop needed for cozy idle progression: expedition setup, wait timer, claim, discovery chance, shell/research reward, aquarium upgrade, offline reward.
- The strongest extension seams are `GameState`/`PersistedGameState`, `EconomySystem`, `AquariumSystem`, `DiscoverySystem`, `ExpeditionSystem`, and the existing DOM panels.
- Cat and equipment panels are display-only, making them natural upgrade/growth targets.
- Expedition selection is UI-local, so richer progression should move important selections into store state or avoid relying on panel instance state.
- PocketBase sync exists but should be treated as optional and experimental.

## References

- apps/web/src/game/stores/gameStore.ts:26-58
- apps/web/src/game/systems/ExpeditionSystem.ts:36-98
- apps/web/src/game/systems/EconomySystem.ts:22-50
- apps/web/src/game/systems/AquariumSystem.ts:8-33
- apps/web/src/game/systems/DiscoverySystem.ts:23-67
- apps/web/src/game/ui/CatCollectionPanel.ts:18-40
- apps/web/src/game/ui/EquipmentPanel.ts:18-39
- docs/CODEX_TASKS.md:13-21

## EXPAND

none - feature seams are clear enough for planning.
