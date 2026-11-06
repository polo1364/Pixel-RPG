# Cultivation Four-Path Expansion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver the linked cultivation loop with 40 techniques, 50 alchemy recipes, 50 forging recipes, 60 enlightenment nodes, dual realm/region unlocks, save migration, responsive UI, and 200 unique visual assets.

**Architecture:** Put immutable catalogs in `js/cultivation-content.js` and pure rules in `js/cultivation-system.js`. Keep `js/game.js` responsible for state commits, combat integration, save migration, and existing modal rendering. Generate an asset manifest from the catalogs and make missing assets fail automated checks.

**Tech Stack:** Static HTML, CSS, browser JavaScript, Node.js assertion tests, WebP assets.

## Global Constraints

- Preserve the four existing tabs and existing save data.
- Content counts are exactly 40 techniques, 50 alchemy recipes, 50 forging recipes, and 60 enlightenment nodes.
- Unlocks require both cultivation realm and region progress.
- A character may equip at most three primary cultivation techniques.
- Techniques use milestones after levels 3, 6, and 9 and reach completion at level 10.
- Crafting success caps at 95% unless a recipe explicitly guarantees success.
- Every catalog entry has a unique image; emoji and generic placeholders are not accepted.
- Desktop and mobile must have one clear modal scroll owner.
- Do not add package dependencies.

---

### Task 1: Catalogs and validation

**Files:**
- Create: `js/cultivation-content.js`
- Create: `tmp/test-cultivation-content-catalog.js`
- Modify: `index.html`

**Interfaces:**
- Produces: `window.CultivationContent` with `techniques`, `alchemyRecipes`, `forgingRecipes`, `enlightenmentNodes`, `materials`, `realmRanks`, and `assetEntries`.

- [ ] **Step 1: Write the failing catalog test**

The test loads `js/cultivation-content.js` in a VM and asserts counts `40/50/50/60`, globally unique IDs, five tiers, valid prerequisite IDs, non-empty source descriptions, and unique `.webp` asset paths.

- [ ] **Step 2: Verify red**

Run: `node tmp/test-cultivation-content-catalog.js`  
Expected: FAIL because `js/cultivation-content.js` does not exist.

- [ ] **Step 3: Add the catalog**

Create a browser-safe IIFE:

```js
(function initCultivationContent(global) {
  const content = Object.freeze({
    techniques: Object.freeze([...]),
    alchemyRecipes: Object.freeze([...]),
    forgingRecipes: Object.freeze([...]),
    enlightenmentNodes: Object.freeze([...]),
    materials: Object.freeze([...]),
    realmRanks: Object.freeze({ qi_refining: 1, foundation: 1, golden_core: 2, nascent_soul: 2, deity_transformation: 3, body_fusion: 3, great_perfection: 4, tribulation: 4, true_immortal: 5 }),
  });
  content.assetEntries = Object.freeze([
    ...content.techniques,
    ...content.alchemyRecipes,
    ...content.forgingRecipes,
    ...content.enlightenmentNodes,
  ].map(entry => ({ id: entry.id, image: entry.image })));
  global.CultivationContent = content;
})(typeof window !== 'undefined' ? window : globalThis);
```

Every entry includes `id`, `name`, `category`, `tier`, `realm`, `region`, `source`, `image`, costs, and effects appropriate to its type.

- [ ] **Step 4: Load content before `game.js`**

Add `<script src="js/cultivation-content.js?..."></script>` before `game.js`.

- [ ] **Step 5: Verify green**

Run: `node tmp/test-cultivation-content-catalog.js`  
Expected: PASS with all four exact counts.

### Task 2: Pure unlock, progression, crafting, and quality engine

**Files:**
- Create: `js/cultivation-system.js`
- Create: `tmp/test-cultivation-system-engine.js`
- Modify: `index.html`

**Interfaces:**
- Consumes: `window.CultivationContent`.
- Produces: `window.CultivationSystem.createInitialState`, `normalizeState`, `getUnlockStatus`, `upgradeTechnique`, `craft`, `learnNode`, `getTechniqueBonuses`, and `getActiveTechniqueEffects`.

- [ ] **Step 1: Write failing deterministic engine tests**

Cover dual-gate unlocks, immutable failure on insufficient resources, milestone blocking at levels 3/6/9, three-primary limit, 95% cap, guaranteed recipe exception, seeded quality output, and two-of-three node layer unlocking.

- [ ] **Step 2: Verify red**

Run: `node tmp/test-cultivation-system-engine.js`  
Expected: FAIL because `CultivationSystem` is missing.

- [ ] **Step 3: Implement pure result objects**

All mutations return:

```js
{ ok: true, state: nextState, consumed: {}, granted: {}, events: [] }
```

Failures return:

```js
{ ok: false, reason: 'locked' | 'materials' | 'points' | 'milestone' | 'primary_limit', state: originalState }
```

The engine clones only the cultivation subtree and never reads DOM or global `gameState`.

- [ ] **Step 4: Load the engine after content and before `game.js`**

Add `<script src="js/cultivation-system.js?..."></script>`.

- [ ] **Step 5: Verify green**

Run: `node tmp/test-cultivation-system-engine.js`  
Expected: PASS.

### Task 3: Save migration and game integration

**Files:**
- Modify: `js/game.js`
- Modify: `tmp/test-cultivation-system-integrity.js`
- Create: `tmp/test-cultivation-save-migration.js`

**Interfaces:**
- Consumes: `CultivationSystem.normalizeState`.
- Produces: `gameState.player.cultivationSystem` and stable derived bonuses.

- [ ] **Step 1: Add failing migration tests**

Test an old save with current `cultivation`, `techniques`, `alchemy`, `forging`, `enlightenment`, and `treasures`. Assert preserved levels/resources, idempotent second migration, and no duplicate rewards.

- [ ] **Step 2: Verify red**

Run: `node tmp/test-cultivation-save-migration.js`  
Expected: FAIL because the expanded subtree is not normalized.

- [ ] **Step 3: Integrate normalization and state commits**

Initialize `player.cultivationSystem` from the pure engine. Map legacy IDs once and keep unknown legacy IDs under `migration.unknownCultivationIds`. Route technique upgrades, crafting, and node learning through engine result objects before committing resources.

- [ ] **Step 4: Integrate derived attributes**

Replace duplicated catalog arithmetic with `CultivationSystem.getTechniqueBonuses`. Apply all learned base bonuses during `recalculateStats`; apply only three primary-technique special effects through the existing combat event bridge.

- [ ] **Step 5: Verify green**

Run:

```powershell
node tmp/test-cultivation-save-migration.js
node tmp/test-cultivation-system-integrity.js
```

Expected: both PASS.

### Task 4: Four-tab responsive UI and filters

**Files:**
- Modify: `index.html`
- Modify: `js/game.js`
- Modify: `css/xuanyuan-theme.css`
- Create: `tmp/test-cultivation-expanded-ui.js`

**Interfaces:**
- Consumes: content catalogs and `CultivationSystem.getUnlockStatus`.
- Produces: filtered cards for the existing four tabs.

- [ ] **Step 1: Write failing structural UI tests**

Assert controls for status, category, and tier filters; card image lazy loading; lock reason; source; costs; effect text; and primary-technique controls.

- [ ] **Step 2: Verify red**

Run: `node tmp/test-cultivation-expanded-ui.js`  
Expected: FAIL because filter controls are missing.

- [ ] **Step 3: Add shared renderer and filters**

Render only the active tab and current filtered page. Every image uses `loading="lazy"` and its catalog path. Locked cards remain visible and show exact realm and region requirements.

- [ ] **Step 4: Add responsive styles**

Desktop uses a two-column card grid where space permits. Mobile uses one column, full-width filters, 44px minimum tap targets, and the existing modal body as the only scroll owner.

- [ ] **Step 5: Verify green**

Run: `node tmp/test-cultivation-expanded-ui.js`  
Expected: PASS.

### Task 5: Asset production and manifest enforcement

**Files:**
- Create: `assets/cultivation/techniques/*.webp`
- Create: `assets/cultivation/alchemy/*.webp`
- Create: `assets/cultivation/forging/*.webp`
- Create: `assets/cultivation/enlightenment/*.webp`
- Create: `tmp/test-cultivation-assets.js`

**Interfaces:**
- Consumes: `CultivationContent.assetEntries`.
- Produces: 200 decodable, unique WebP files.

- [ ] **Step 1: Write failing asset test**

Assert every manifest path exists, starts with `RIFF`, is non-empty, has dimensions, and has a unique perceptual or byte hash.

- [ ] **Step 2: Verify red**

Run: `node tmp/test-cultivation-assets.js`  
Expected: FAIL listing missing paths.

- [ ] **Step 3: Generate all missing images**

Use the image-generation skill in batches grouped by category. Each prompt requires Eastern cultivation fantasy, dark background, gold rim light, centered silhouette, no text, no watermark, no UI frame, and a composition unique to the catalog item. Generate square sources, visually inspect contact sheets, then export individual WebP files to their manifest paths.

- [ ] **Step 4: Reject duplicates and placeholders**

Regenerate any missing, corrupt, visually duplicated, text-bearing, or generic-placeholder result.

- [ ] **Step 5: Verify green**

Run: `node tmp/test-cultivation-assets.js`  
Expected: `assets=200 missing=0 duplicate=0 invalid=0`.

### Task 6: Full regression and browser acceptance

**Files:**
- Modify only files required by failures found in this task.

**Interfaces:**
- Consumes: completed Tasks 1–5.
- Produces: verified desktop/mobile feature.

- [ ] **Step 1: Run syntax and full Node suite**

```powershell
node --check js/cultivation-content.js
node --check js/cultivation-system.js
node --check js/game.js
$tests=Get-ChildItem tmp -Filter 'test-*.js'; foreach($test in $tests){ node $test.FullName }
```

Expected: all commands exit 0.

- [ ] **Step 2: Browser-test desktop**

At 1440×900, open all four tabs; exercise every filter; learn a technique; craft one pill and one artifact; learn one node; save and reload. Confirm no console errors, request failures, or 404s.

- [ ] **Step 3: Browser-test mobile**

At 390×844, repeat tab/filter checks and confirm no horizontal overflow, nested scroll trap, clipped controls, or image layout shift.

- [ ] **Step 4: Verify save idempotence**

Reload twice and confirm attributes, inventory capacity, recipes, first-kill rewards, and profession experience do not increase on reload.

- [ ] **Step 5: Final diff review**

Run `git diff --check` and inspect `git status --short`. Preserve unrelated user files and report any remaining risk without claiming it is fixed.
