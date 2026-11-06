# Region Monster Iteration Phase One Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand the game to ten level-gated regions with 130 cataloged monsters, selectable cultivation-realm difficulty, a compatible two-stage monster codex, and iteration requirements that scale beyond level 100.

**Architecture:** Define regions, monster catalogs, realm scaling, and iteration formulas in standalone pure modules. Adapt existing `game.js` boundaries without replacing battle, affix, skill, drop, save, or iteration subsystems; use stable IDs while retaining the existing region index contract.

**Tech Stack:** Static browser JavaScript, HTML/CSS, LocalStorage, Node assertion tests, Playwright browser verification, generated WebP artwork.

## Global Constraints

- This phase does not change the current ten-battle region loop or add expedition events.
- Region access depends on character level; realm difficulty depends on cultivation progress.
- Preserve existing monster skills, affixes, drops, HP synchronization, surrender, auto-battle, offline load, and skill loadouts.
- Preserve existing monster kill milestone rewards at 10, 50, 100, 500, and 1000 kills.
- Missing artwork must be generated in the approved A1 black-gold xianxia style.

---

### Task 1: Stable ten-region catalog and unlock formulas

**Files:**
- Create: `js/region-world-system.js`
- Create: `tmp/test-region-world-system.js`
- Modify: `index.html`

**Interfaces:**
- Produces:
  - `RegionWorldSystem.regions`
  - `getIterationTarget(completedIterations): number`
  - `getRegionUnlockLevel(regionIndex, completedIterations): number`
  - `isRegionUnlocked(regionIndex, level, completedIterations): boolean`
  - `normalizeRegionIndex(value): number`

- [ ] **Step 1: Write failing catalog and formula tests**

Assert the ten stable IDs/names/order, first-run levels `[1,15,30,45,60,75,90,105,120,135]`, second-run levels `[1,18,35,53,70,88,105,123,140,158]`, third-run levels `[1,20,40,60,80,100,120,140,160,180]`, and iteration targets 150/175/200.

- [ ] **Step 2: Verify failure**

Run: `node tmp/test-region-world-system.js`
Expected: FAIL because `RegionWorldSystem` does not exist.

- [ ] **Step 3: Implement immutable region definitions**

Use the approved IDs, names, themes, and background paths. Compute unlock levels with `regionIndex === 0 ? 1 : Math.round(getIterationTarget(iterations) * regionIndex / 10)`.

- [ ] **Step 4: Load before `game.js`**

Add the script to `index.html` before modules that consume the region catalog.

- [ ] **Step 5: Verify and commit**

Run syntax and catalog tests.
Commit: `feat: add ten-region world catalog`.

### Task 2: Build the 130-monster catalog

**Files:**
- Create: `js/region-monster-catalog.js`
- Create: `tmp/test-region-monster-catalog.js`
- Modify: `index.html`

**Interfaces:**
- Consumes: `RegionWorldSystem.regions`
- Produces:
  - `RegionMonsterCatalog.monsters`
  - `getByRegion(regionId, type)`
  - `getById(monsterId)`
  - `getBoss(regionId)`
  - `getLieutenant(regionId)`
  - `getLegacyNameMap()`

- [ ] **Step 1: Write failing catalog tests**

Assert exactly 13 monsters per region: eight normal, three elite, one lieutenant, one boss. Assert 130 unique IDs, localized unique display names, image paths, skills/drop descriptors, and valid region IDs.

- [ ] **Step 2: Verify failure**

Run: `node tmp/test-region-monster-catalog.js`
Expected: FAIL because the catalog module is absent.

- [ ] **Step 3: Create declarative monster records**

Reuse appropriate legacy monsters while assigning stable IDs. Fill each approved theme with new names. Store base icon, image, combat role, optional skill profile, and legacy names; do not duplicate records by realm.

- [ ] **Step 4: Provide legacy adapters**

Expose arrays compatible with existing normal/elite/boss generation and a legacy-name map for codex migration.

- [ ] **Step 5: Load, verify, and commit**

Run syntax, count, uniqueness, and existing monster-skill catalog tests.
Commit: `feat: add ten-region monster catalog`.

### Task 3: Realm difficulty selection and scaling

**Files:**
- Create: `js/region-realm-difficulty.js`
- Create: `tmp/test-region-realm-difficulty.js`
- Modify: `index.html`
- Modify: `js/game.js`

**Interfaces:**
- Consumes: `CULTIVATION_REALMS`, player cultivation state, region ID
- Produces:
  - `getUnlockedDifficulties(player): RealmDifficulty[]`
  - `normalizeSelection(realmId, player): string`
  - `getMonsterMultiplier(realmId): number`
  - `getRewardMultiplier(realmId): number`
  - `getDropTier(realmId): string`
  - `formatMonsterName(realmId, baseName): string`

- [ ] **Step 1: Write failing realm tests**

Assert 18 difficulty entries, player cannot select future realms, lower realms remain selectable, monster multiplier `1 + index * 0.25`, reward multiplier `1 + index * 0.18`, and `[境界] 名稱` formatting.

- [ ] **Step 2: Verify failure**

Run: `node tmp/test-region-realm-difficulty.js`
Expected: FAIL because realm difficulty logic is missing.

- [ ] **Step 3: Implement pure difficulty functions**

Resolve the selected realm against the real `CULTIVATION_REALMS` order. Classify drop tiers into mortal, immortal, divine, and supreme bands without multiplying equipment rarity weights eighteen times.

- [ ] **Step 4: Add per-region selections**

Store selections under `gameState.regionDifficultyById`. New regions default to the player's highest available realm; invalid values normalize downward.

- [ ] **Step 5: Integrate generation and rewards**

Apply realm monster multiplier after regional base stats and before affixes. Apply reward multiplier once at existing experience/gold reward boundaries. Preserve the base monster ID/name for codex and use the prefixed name only for display.

- [ ] **Step 6: Verify and commit**

Run difficulty, battle damage, reward, affix, drop, and monster-skill tests.
Commit: `feat: add selectable realm difficulty`.

### Task 4: Save migration and region compatibility

**Files:**
- Create: `tmp/test-region-world-save-migration.js`
- Modify: `js/game.js`

**Interfaces:**
- Consumes: world catalog, realm difficulty normalization, legacy monster-name map
- Produces normalized:
  - `gameState.region`
  - `gameState.regionDifficultyById`
  - `gameState.iteration.completedBosses`
  - compatible codex entries

- [ ] **Step 1: Write failing migration tests**

Cover old region indexes 0–3, invalid indexes, missing selections, future-realm selections, old boss completion values, legacy monster names, malformed codex entries, and auto-battle cancellation.

- [ ] **Step 2: Verify failure**

Run: `node tmp/test-region-world-save-migration.js`
Expected: FAIL on missing ten-region migration.

- [ ] **Step 3: Normalize stable region data**

Keep the active numeric index contract, derive region ID from the new catalog, and initialize missing per-region difficulty selections. Convert boss completion records to stable region IDs.

- [ ] **Step 4: Migrate legacy codex data**

Map verified legacy monster names to stable monster IDs. Preserve unknown legacy entries under a compatibility collection that is excluded from current completion counts.

- [ ] **Step 5: Verify and commit**

Run migration, HP-sync, active-encounter, offline-load, and load-cancels-battle tests.
Commit: `feat: migrate ten-region saves`.

### Task 5: Integrate ten regions and monsters into battle

**Files:**
- Create: `tmp/test-ten-region-game-wiring.js`
- Modify: `js/game.js`

**Interfaces:**
- Consumes: world, monster, and realm difficulty modules
- Produces existing-compatible `REGIONS`, `MONSTERS`, `ELITE_MONSTERS`, `REGION_BOSSES`, and generated enemies with `catalogId`, `baseName`, `regionId`, `realmDifficulty`

- [ ] **Step 1: Write failing wiring tests**

Assert no hard-coded four-region assumptions, region unlock uses the dynamic formula, every region generates normal/elite/boss enemies, boss completion records stable IDs, and realm-prefixed display names do not break codex lookup.

- [ ] **Step 2: Verify failure**

Run: `node tmp/test-ten-region-game-wiring.js`
Expected: FAIL on four-region data and level checks.

- [ ] **Step 3: Replace source catalogs through adapters**

Build the existing runtime maps from `RegionMonsterCatalog` rather than duplicating a second set of monster definitions in `game.js`.

- [ ] **Step 4: Attach stable metadata**

Generated enemies retain their existing combat fields and additionally carry stable catalog/region/realm fields. `recordMonsterKill` receives the stable base identity.

- [ ] **Step 5: Preserve current ten-battle loop**

The current ninth-progress boss rule remains for phase one. Lieutenant records are cataloged but are not inserted into this loop.

- [ ] **Step 6: Verify and commit**

Run ten-region wiring, monster skills, affixes, surrender, HP sync, drops, and active-encounter tests.
Commit: `feat: connect ten-region battles`.

### Task 6: Expand the monster codex

**Files:**
- Create: `tmp/test-expanded-monster-codex.js`
- Modify: `js/game.js`
- Modify: `index.html`
- Modify: relevant codex CSS file following existing selectors

**Interfaces:**
- Consumes: stable monster catalog and realm difficulty order
- Produces codex entries:

```js
{
  id, name, regionId, type,
  discovered, unlocked,
  killCount, firstSeenTime, firstKillTime,
  highestRealmDifficulty,
  rewardsCollected
}
```

- [ ] **Step 1: Write failing codex tests**

Assert 130 entries, encounter discovery, defeat unlock, shared entry across realm variants, highest realm update, type/region filtering, unknown legacy isolation, and unchanged milestone reward IDs.

- [ ] **Step 2: Verify failure**

Run: `node tmp/test-expanded-monster-codex.js`
Expected: FAIL on missing discovery and stable IDs.

- [ ] **Step 3: Record discovery at encounter**

On enemy encounter, mark `discovered`, save first seen time, and log once without exposing full combat/drop details.

- [ ] **Step 4: Record defeat**

Unlock the full entry, increment `killCount`, update `highestRealmDifficulty` only when the new realm ranks higher, and retain the 10/50/100/500/1000 reward flow.

- [ ] **Step 5: Update codex rendering**

Add region and type filters. Discovered-but-undefeated entries show name, silhouette, and region; defeated entries show image, skills, possible affixes, drops, kill count, and highest realm.

- [ ] **Step 6: Verify and commit**

Run codex, title, milestone reward, and browser rendering tests.
Commit: `feat: expand monster codex`.

### Task 7: Dynamic iteration requirements

**Files:**
- Create: `tmp/test-dynamic-iteration-requirements.js`
- Modify: `js/game.js`
- Modify: `index.html`

**Interfaces:**
- Consumes: `RegionWorldSystem.getIterationTarget`, stable boss completion IDs
- Produces:
  - dynamic `canPerformIteration`
  - dynamic requirement rendering
  - reset of ten-region boss progress on successful iteration

- [ ] **Step 1: Write failing iteration tests**

Assert targets 150/175/200, all ten current-run bosses required, missing-region reporting, successful reset, realm and codex persistence, and existing retained items/shards/talents behavior.

- [ ] **Step 2: Verify failure**

Run: `node tmp/test-dynamic-iteration-requirements.js`
Expected: FAIL on hard-coded level 100 and four-region completion.

- [ ] **Step 3: Replace the level condition**

Use `getIterationTarget(gameState.iteration.count)`. Report exact current and required levels plus incomplete region names.

- [ ] **Step 4: Reset current-run world progress**

On iteration, reset character level, active region, battle progress, ten boss completion IDs, and region access. Preserve cultivation, codex, per-region realm selections, and all previously documented iteration retention.

- [ ] **Step 5: Update iteration UI**

Show the dynamic level requirement and completed bosses as `x/10`.

- [ ] **Step 6: Verify and commit**

Run dynamic iteration plus existing iteration integrity, retained equipment, skills, cultivation, and save tests.
Commit: `feat: scale iteration requirements`.

### Task 8: Region and difficulty UI

**Files:**
- Create: `css/region-world.css`
- Create: `tmp/test-region-world-ui.js`
- Modify: `index.html`
- Modify: `js/game.js`

**Interfaces:**
- Consumes: region definitions, unlock formula, per-region realm selection, boss completion
- Produces: region cards and difficulty selector using existing region modal/open handlers

- [ ] **Step 1: Write failing UI contract tests**

Assert ten cards, required level text, selected realm, monster/reward multipliers, boss completion, locked state, and mobile media rules.

- [ ] **Step 2: Verify failure**

Run: `node tmp/test-region-world-ui.js`
Expected: FAIL on the old region UI.

- [ ] **Step 3: Render ten stable region cards**

Display background, name, unlock level, selected realm difficulty, and current-run boss state. Locked cards cannot be selected.

- [ ] **Step 4: Add the realm difficulty selector**

List all 18 realms, disable future realms, show monster/reward multipliers and drop band, and require confirmation before resetting active progress when changing difficulty.

- [ ] **Step 5: Add responsive CSS**

Desktop uses a readable grid; mobile uses one card per row and a scrollable difficulty list without horizontal overflow.

- [ ] **Step 6: Verify and commit**

Run UI contracts and Playwright checks at 1200×900 and 390×844.
Commit: `feat: add region difficulty UI`.

### Task 9: Region and monster artwork

**Files:**
- Create: `assets/regions/world/*.webp`
- Create: `assets/monsters/regions/<region-id>/*.webp`
- Create: `tmp/test-region-monster-assets.js`
- Modify: world and monster catalogs only for final verified paths

**Interfaces:**
- Consumes: ten region records and 130 monster records
- Produces: ten region backgrounds, ten 4×4 source atlases retained outside runtime if desired, and 130 independent runtime monster WebPs

- [ ] **Step 1: Write failing asset tests**

Assert all catalog paths exist, WebP signatures, intended dimensions, distinct semantic hashes, and no empty images.

- [ ] **Step 2: Reuse verified existing artwork**

Reuse only images that match the new monster identity and region theme. Do not duplicate one image under multiple monster IDs.

- [ ] **Step 3: Generate missing region backgrounds**

Generate ten text-free A1 black-gold xianxia landscapes with distinct silhouettes and region palettes.

- [ ] **Step 4: Generate monster atlases**

For each region, generate strict 4×4 black-gutter sheets containing the approved eight normal, three elite, lieutenant, and boss designs. Use the three remaining panels for future event enemies or neutral region motifs.

- [ ] **Step 5: Crop and encode**

Crop exact cells, visually inspect representative images from every atlas, and export independent WebPs with stable monster-ID filenames.

- [ ] **Step 6: Verify and commit**

Run asset integrity and HTTP 404 tests.
Commit: `feat: add ten-region artwork`.

### Task 10: Full phase-one regression

**Files:**
- Modify only files required by failures caused by this phase.

**Interfaces:**
- Consumes: all phase-one modules and adapters
- Produces: a verified feature branch without expedition-event work

- [ ] **Step 1: Run all new tests**

Run every `tmp/test-region-*`, `tmp/test-ten-region-*`, `tmp/test-expanded-monster-codex.js`, and `tmp/test-dynamic-iteration-requirements.js`.

- [ ] **Step 2: Run affected existing regressions**

Run monster skills/runtime/save, HP sync, surrender, auto battle, active encounters, offline load, equipment drops, codex titles/rewards, cultivation integrity, and iteration integrity tests.

- [ ] **Step 3: Browser test critical flows**

Verify region unlocking, locked cards, per-region realm selection, prefixed monster names, encounter discovery, defeat unlock, boss completion, dynamic iteration requirements, save/reload, desktop/mobile, console, and network health.

- [ ] **Step 4: Confirm deferred scope**

Verify that the battle counter remains `/10` and no expedition/event/checkpoint logic was introduced.

- [ ] **Step 5: Final verification commit**

If verification requires fixes, commit only those fixes with `fix: finalize region world phase one`.
