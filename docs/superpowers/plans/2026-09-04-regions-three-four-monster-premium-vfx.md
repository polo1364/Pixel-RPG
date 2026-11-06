# Regions Three and Four Monster Premium VFX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver market-quality, non-repeating normal, skill, charge, revive, and persistent monster combat VFX for Scarlet Forest and Nether Abyss without changing the READY first-two-region or character assets.

**Architecture:** Extend the existing region-specific catalog, Godot choreography, exporter, canonical manifest, browser router, and real-battle QA pipeline. Each monster owns one normal recipe; normal/elite/lieutenant/boss monsters own 1/2/3/5 stable-ID skills. Presentation observes existing battle events and never mutates gameplay state.

**Tech Stack:** Godot 4.7 typed GDScript, authored transparent atlases, JavaScript browser runtime, Node contract tests, Chromium real-battle QA.

## Global Constraints

- Scope is exactly `scarlet_forest` and `nether_abyss`: 26 monsters, 26 normals, 44 skills, 70 logical actions.
- Canonical keys are `monsters/<regionId>/<monsterId>/<effectId>/<phase>`.
- Normal/elite/lieutenant/boss skill counts are exactly 1/2/3/5 per monster.
- Every normal and logical skill must have a distinct pixel-derived silhouette fingerprint; metadata, names, colors, or hashes cannot prove uniqueness.
- Scarlet identity uses flame fauna, toxic vines, charred wood, venom ritual, and vermilion feather grammar. Nether identity uses ghostflame, bone, corpse-river, soul chains, judgment seals, and imperial wraith grammar. Recolor-only reuse is forbidden.
- Persistent effects remain visible for the real gameplay duration, refresh without flicker, and exit only on real status removal. Revive uses `enter -> loop -> main -> exit` and cannot play `main` when the revive does not occur.
- Skill real-battle composites must pass: changed ratio `>= 0.05`, mean RGB delta `>= 4`, luminance delta `>= 1`, bbox ratio `>= 0.14`, and each metric `>= 1.2x` the same-monster normal.
- Preserve all existing 2,876 first-two-region monster PNGs and 1,374 character PNGs byte-identical.
- Use 512x512 RGBA8 output, transparent corners, at least 8px safe edge, zero opaque-near-black pixels, deterministic representative identity frames, and fail-closed export/QA.
- No production entry or PNG for regions five through ten.

---

### Task 1: Freeze the two-region roster and 44 stable-ID skills

**Files:**
- Modify: `js/monster-skills.js`
- Create: `tmp/test-regions-three-four-monster-skill-catalog.js`

**Interfaces:** Produces `getByMonsterId(monsterId)` entries for all 26 roster IDs and stable skill IDs consumed by the VFX catalog.

- [ ] **Step 1: Write RED catalog coverage**
  Assert exact roster tiers `8/3/1/1` per region, exact skill counts `1/2/3/5`, 44 unique stable IDs, template/cooldown completeness, at least one attack per multi-skill pool, and no display-name lookup dependency.
- [ ] **Step 2: Run RED**
  Run `node tmp/test-regions-three-four-monster-skill-catalog.js`; expect the first Scarlet stable skill ID to be missing.
- [ ] **Step 3: Add explicit regional skill tables**
  Add `SCARLET_NETHER_REGION_SKILLS` and explicit overrides. Preserve gameplay powers/templates of the current fixed/pool skills wherever they already exist; only assign stable region identity and tier pools.
- [ ] **Step 4: Run GREEN and commit**
  Run the new test plus `node tmp/test-monster-skill-runtime.js` and `node tmp/test-monster-skill-simulation.js`; commit `feat: catalog regions three and four monster skills`.

### Task 2: Emit real lifecycle events for revive and new persistent templates

**Files:**
- Modify: `js/monster-skills.js`
- Modify: `js/game.js`
- Create: `tmp/test-regions-three-four-monster-vfx-events.js`

**Interfaces:** Produces observer-only `{regionId, monsterId, skillId, phase, lifecycle, kind}` events; revive phases are `enter/loop/main/exit`.

- [ ] **Step 1: Write RED transitions**
  Assert real mutation points for shield, buff, counter, debuff, DOT, and revive; observer exceptions must not affect battle state or saves.
- [ ] **Step 2: Run RED**
  Expect missing Scarlet/Nether lifecycle events.
- [ ] **Step 3: Add minimal observer emissions**
  Reuse the Task 2 bridge; do not add VFX shadow state. Revive `main` fires only when HP restoration actually occurs.
- [ ] **Step 4: Run GREEN and commit**
  Run event, runtime, simulation, save-migration, and production-parity tests; commit `feat: emit regions three and four monster VFX events`.

### Task 3: Author six regional atlas libraries

**Files:**
- Create: `godot-vfx/assets/monster_vfx/scarlet-fauna-atlas.png`
- Create: `godot-vfx/assets/monster_vfx/scarlet-forest-atlas.png`
- Create: `godot-vfx/assets/monster_vfx/scarlet-command-atlas.png`
- Create: `godot-vfx/assets/monster_vfx/nether-spirit-atlas.png`
- Create: `godot-vfx/assets/monster_vfx/nether-bone-atlas.png`
- Create: `godot-vfx/assets/monster_vfx/nether-command-atlas.png`
- Create matching `_alpha.png` files and Godot imports
- Modify: `godot-vfx/tests/test_monster_vfx_atlases.gd`

**Interfaces:** Each 4x2 atlas exposes eight isolated authored cells with 32px gutters.

- [ ] **Step 1: Write RED atlas contracts**
  Require 48 unique cells, alpha/source agreement, exact Euclidean fringe checks, no duplicate with all existing monster/character cells, zero gutter bleed, and motif-specific silhouette gates.
- [ ] **Step 2: Generate and normalize exactly six source atlases**
  Use one generation call per atlas; targeted edits require evidence and a recorded call ledger. Produce separate alpha companions without repainting.
- [ ] **Step 3: Inspect composites and run GREEN**
  Inspect light/dark/checker composites at native scale; mutations for duplicate/fringe/gutter must RED. Commit `feat: author regions three and four monster VFX atlases`.

### Task 4: Extend the physical VFX catalog

**Files:**
- Modify: `godot-vfx/scripts/monster_vfx_catalog.gd`
- Modify: `godot-vfx/scripts/premium_monster_effect.gd`
- Modify: `godot-vfx/tests/test_monster_vfx_catalog.gd`
- Modify: `godot-vfx/tests/test_premium_monster_effect_unknown.gd`

**Interfaces:** Adds physical entries for all 70 logical actions; persistent actions expand to enter/loop/exit and revive expands to enter/loop/main/exit.

- [ ] **Step 1: Write RED exact-count and path tests**
  Derive expected entries independently from the JS roster; assert canonical paths, frames, durations, fallback kinds, phases, and defensive copies.
- [ ] **Step 2: Add explicit catalog entries and host dispatch**
  Unknown entries must fail closed in an isolated child process with nonzero exit and one diagnostic.
- [ ] **Step 3: Run GREEN and commit**
  Run focused and full Godot tests; commit `feat: catalog regions three and four monster VFX`.

### Task 5: Compose all Scarlet Forest choreography

**Files:**
- Create: `godot-vfx/scripts/scarlet_monster_vfx_choreography.gd`
- Modify: `godot-vfx/scripts/premium_monster_effect.gd`
- Modify: `godot-vfx/tests/test_premium_monster_effect.gd`

**Interfaces:** Produces `supports/build/seek` for 13 normals and 22 Scarlet skills.

- [ ] **Step 1: Write RED raster contracts**
  Sample `[0,.15,.35,.5,.7,.9,1]`; require authored alpha, 512 source bounds, 595 pairwise separation, skill > normal, three-stage anticipation, exact multi-hit beats, and persistent moving seams.
- [ ] **Step 2: Implement 35 explicit frozen recipes**
  Give flame fox, vine serpent, fire spirit, venom spider, ember bird, parasite, flower sprite, lava lizard, python, treant, priest, marquis, and vermilion boss different materials and motion axes.
- [ ] **Step 3: Capture every action and commit**
  Produce overview and pre-hit sequences, score COMP/LIGHT/MOT/SLOP/ORIG/ID, require isolated Grade A, then commit `feat: compose Scarlet Forest monster VFX`.

### Task 6: Compose all Nether Abyss choreography

**Files:**
- Create: `godot-vfx/scripts/nether_monster_vfx_choreography.gd`
- Modify: `godot-vfx/scripts/premium_monster_effect.gd`
- Modify: `godot-vfx/tests/test_premium_monster_effect.gd`

**Interfaces:** Produces `supports/build/seek` for 13 normals and 22 Nether skills including revive.

- [ ] **Step 1: Write RED raster and revive contracts**
  Add the Task 5 gates plus revive telegraph, loop soul gathering, main bone reconstruction, failed-revive exit, and no main peak without actual revive.
- [ ] **Step 2: Implement 35 explicit frozen recipes**
  Separate wisp, skeleton, crow, soul flame, bone hound, yaksha, beetle, corpse general, reaper, mage, judge, ghost general, and emperor silhouettes.
- [ ] **Step 3: Capture every action and commit**
  Inspect all actions and lifecycle sequences at true 512 output; require isolated Grade A; commit `feat: compose Nether Abyss monster VFX`.

### Task 7: Export and audit the second 91-entry batch

**Files:**
- Modify: `godot-vfx/scripts/png_sequence_exporter.gd`
- Modify: `godot-vfx/scripts/export_cli.gd`
- Modify: exporter tests and `assets/battles/vfx/manifest.json`
- Create: `assets/battles/vfx/monsters/{scarlet_forest,nether_abyss}/`

**Interfaces:** Extends `--monster-premium-only` without changing character or first-two-region projection.

- [ ] **Step 1: Freeze existing ledgers and write disk RED**
  Freeze 2,876 monster and 1,374 character hashes; require new canonical keys and complete RGBA/safe-edge/black-matte/identity-frame contracts.
- [ ] **Step 2: Export with real OpenGL3**
  Use transactional sequence-union framing and semantic representative identity frames.
- [ ] **Step 3: Audit and commit**
  Prove old hashes unchanged, new ledger reproducible, and commit `feat: export regions three and four monster VFX`.

### Task 8: Route the two new regions through the lifecycle-safe browser player

**Files:**
- Modify: `js/monster-combat-vfx-router.js`
- Modify: `js/combat-vfx-player.js`
- Modify: `js/ui-enhance.js`
- Modify: `js/game.js`
- Modify: `index.html`
- Create: focused Node router/player/integration tests

**Interfaces:** Existing `MonsterCombatVfxRouter.resolve()` and `window.playMonsterCombatVfx(payload)` consume all new canonical keys.

- [ ] **Step 1: Write RED router/lifecycle races**
  Cover all new physical keys, 26 normals, persistent replacement, revive success/failure, victory/defeat/cancel/replacement, and late manifest/image loads.
- [ ] **Step 2: Extend narrow routing only**
  Preserve generation ownership, authoritative clear, enemy/player mount rules, HUD stacking, and cache tokens.
- [ ] **Step 3: Run GREEN and commit**
  Run syntax, router, player, event, integration, and parity tests; commit `feat: route regions three and four monster VFX`.

### Task 9: Run real-battle browser and full regression QA

**Files:**
- Create: `tmp/qa-regions-three-four-monster-vfx-browser.js`
- Create: `.superpowers/sdd/regions-three-four-monster-vfx-report.md`

**Interfaces:** Uses `battle() -> ATB -> MonsterBattleSkillBridge.performEnemyAction`, official arena/HUD DOM, committed manifest, and real PNG requests.

- [ ] **Step 1: Write source and mutation RED**
  Require exact roster/action/physical counts, 44 skill before/with composites, all lifecycle journeys, seven viewports, three backgrounds, forced manifest/PNG 500 children, and commit/blob binding.
- [ ] **Step 2: Run the committed authoritative browser matrix**
  Enforce the global absolute/relative composite gates, containment/HUD checks, all persistent/revive cycles with zero nodes/layers/RAF/timers/pending/maps, and screenshots for every normal/skill/phase.
- [ ] **Step 3: Run Node and Godot matrices**
  Require errors 0, port closed, all prior-batch hashes unchanged, `VFX_TESTS_OK`, and zero black-matte pixels.
- [ ] **Step 4: Commit evidence and obtain independent READY review**
  READY requires Critical 0 and Important 0; commit `test: verify regions three and four monster VFX release`.

### Task 10: Record the regions three and four batch boundary

**Files:**
- Modify: `.superpowers/sdd/progress.md`
- Modify: `.superpowers/sdd/regions-three-four-monster-vfx-report.md`

**Interfaces:** Records exact commits, counts, ledgers, commands, evidence hashes, review verdict, and the regions five and six boundary.

- [ ] **Step 1: Recompute all cited evidence**
  Verify manifest/PNG/screenshot ledgers, old asset identity, log hashes, scope, and `git diff --check`.
- [ ] **Step 2: Commit documentation-only handoff**
  Commit `docs: close regions three and four monster VFX batch`; do not begin regions five through ten.

