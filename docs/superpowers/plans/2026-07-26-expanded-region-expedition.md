# Expanded Region Expedition Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace each region's fixed ten-battle loop with a 15/20/25/30-win expedition containing checkpoints, milestone enemies, varied combat encounters, optional exploration events, staged rewards, and compatible saves.

**Architecture:** Put deterministic expedition rules and state transitions in focused standalone modules, then adapt `game.js` at its existing exploration, victory, defeat, rendering, save, and migration boundaries. Catalog data remains declarative so event content can expand without adding new branches to the combat loop.

**Tech Stack:** Static browser JavaScript, HTML/CSS, LocalStorage save data, Node assertion tests, Playwright browser verification, WebP artwork.

## Global Constraints

- Region win targets are exactly 15, 20, 25, and 30.
- Exploration events never increment battle wins.
- Defeat returns to the previous five-win checkpoint.
- Choice events stop auto battle and never restart it automatically.
- Preserve existing battle, monster-skill, surrender, HP synchronization, equipment drop, and offline-load behavior.
- Preserve `battleProgress` as the saved completed-win count.
- Reuse suitable existing artwork and generate missing A1 black-gold xianxia artwork as 256×256 WebP.

---

### Task 1: Deterministic expedition rules

**Files:**
- Create: `js/region-expedition-system.js`
- Create: `tmp/test-region-expedition-system.js`
- Modify: `index.html`

**Interfaces:**
- Produces:
  - `RegionExpeditionSystem.getTarget(regionIndex): number`
  - `RegionExpeditionSystem.getNode(regionIndex, nextWin): {type, win, checkpoint}`
  - `RegionExpeditionSystem.getStageMultiplier(progress): number`
  - `RegionExpeditionSystem.getPreviousCheckpoint(progress): number`
  - `RegionExpeditionSystem.shouldTriggerExplore(state, rng): boolean`

- [ ] **Step 1: Write failing deterministic tests**

Test targets `[15,20,25,30]`, the four approved milestone schedules, 5% stat growth per five wins, checkpoint rollback, 25% trigger chance, four-win pity, and final-boss exclusion.

- [ ] **Step 2: Verify failure**

Run: `node tmp/test-region-expedition-system.js`
Expected: FAIL because `RegionExpeditionSystem` is unavailable.

- [ ] **Step 3: Implement the pure rules module**

Use immutable region definitions:

```js
const DEFINITIONS = [
  {target:15, elites:[5,10], lieutenant:8, boss:15},
  {target:20, elites:[5,15], lieutenant:10, boss:20},
  {target:25, elites:[5,10,15,20], lieutenant:13, boss:25},
  {target:30, elites:[5,10,20,25], lieutenant:15, boss:30},
];
```

Resolve priority as `boss > lieutenant > elite > normal`. Stage multiplier is `1 + Math.floor(progress / 5) * 0.05`. Exploration pity triggers when `winsSinceExplore >= 4`.

- [ ] **Step 4: Load the module before `game.js`**

Add `<script src="js/region-expedition-system.js"></script>` to `index.html`.

- [ ] **Step 5: Verify and commit**

Run: `node --check js/region-expedition-system.js; node tmp/test-region-expedition-system.js`
Commit: `feat: add region expedition rules`.

### Task 2: Catalog the combat and exploration events

**Files:**
- Create: `js/region-expedition-content.js`
- Create: `tmp/test-region-expedition-content.js`
- Modify: `index.html`

**Interfaces:**
- Consumes: `RegionExpeditionSystem`
- Produces:
  - `RegionExpeditionContent.combatEvents` with 24 unique IDs
  - `RegionExpeditionContent.exploreEvents` with 20 unique IDs
  - `RegionExpeditionContent.regionalEvents` with four entries per region
  - `getCombatEvent(context, rng)`
  - `getExploreEvent(context, rng)`

- [ ] **Step 1: Write catalog contract tests**

Assert exact catalog counts, unique IDs, localized names, valid pools, two to three choices for choice events, valid image paths, and four regional events for every region.

- [ ] **Step 2: Verify failure**

Run: `node tmp/test-region-expedition-content.js`
Expected: FAIL because the catalog is missing.

- [ ] **Step 3: Add declarative event records**

Each combat record defines `id`, `name`, `pool`, `description`, `enemyMode`, `modifiers`, `reward`, and `imageKey`. Each exploration record defines `id`, `name`, `category`, `description`, `choices`, `regionIds`, and `image`.

- [ ] **Step 4: Add safe selection fallback**

Unknown or empty pools return the standard encounter record rather than throwing.

- [ ] **Step 5: Load, verify, and commit**

Run: `node --check js/region-expedition-content.js; node tmp/test-region-expedition-content.js`
Commit: `feat: add expedition event catalogs`.

### Task 3: Save state and migration

**Files:**
- Create: `tmp/test-region-expedition-save-migration.js`
- Modify: `js/game.js`

**Interfaces:**
- Consumes: `RegionExpeditionSystem.getTarget`
- Produces player-independent `gameState.expedition`:

```js
{
  version: 1,
  checkpoint: 0,
  winsSinceExplore: 0,
  pendingEvent: null,
  claimedRewards: [],
}
```

- [ ] **Step 1: Write migration tests**

Test missing state, malformed values, old `battleProgress` values, pending-event preservation, claimed-reward deduplication, and auto battle forced off after load.

- [ ] **Step 2: Verify failure**

Run: `node tmp/test-region-expedition-save-migration.js`
Expected: FAIL because expedition state is absent.

- [ ] **Step 3: Add default state and normalization**

Normalize progress to the active region target, derive checkpoint from progress when missing, clamp pity to `0..4`, deduplicate claimed reward IDs, and retain only catalog-backed pending events.

- [ ] **Step 4: Integrate save/load**

Include normalized state in the existing snapshot and migration path. Do not serialize timers or resume auto battle.

- [ ] **Step 5: Verify and commit**

Run migration plus existing save, active-encounter, HP-sync, and load-cancels-battle tests.
Commit: `feat: migrate region expedition state`.

### Task 4: Connect combat selection, victory, defeat, and surrender

**Files:**
- Create: `tmp/test-region-expedition-game-wiring.js`
- Modify: `js/game.js`

**Interfaces:**
- Consumes: expedition rules/content modules and existing `generateEnemy`, `battle`, `victory`, `defeat`
- Produces:
  - milestone-aware enemy selection
  - combat-event context stored with the active encounter
  - checkpoint rollback

- [ ] **Step 1: Write wiring tests**

Assert hard-coded `>= 9` and `/10` behavior is removed, region target drives boss selection, event modifiers are applied once, exploration events do not increment progress, and defeat/surrender use previous checkpoint.

- [ ] **Step 2: Verify failure**

Run: `node tmp/test-region-expedition-game-wiring.js`
Expected: FAIL on old ten-battle constants.

- [ ] **Step 3: Adapt encounter creation**

Resolve the next node using `battleProgress + 1`. Generate normal, elite, lieutenant, or boss enemies through existing constructors, then apply the event and stage modifiers without bypassing monster-skill or affix attachment.

- [ ] **Step 4: Adapt victory and defeat**

On victory, increment `battleProgress` once, update checkpoint, resolve milestone rewards, and then evaluate exploration trigger unless the node was final boss. On defeat or surrender, set progress to `getPreviousCheckpoint(currentProgress)`.

- [ ] **Step 5: Preserve multi-wave encounters**

Store the current wave and event ID in the active encounter so reload cannot duplicate a completed wave or its reward.

- [ ] **Step 6: Verify and commit**

Run expedition wiring, monster-skill runtime/save, surrender, HP-sync, active-encounter, and load-cancellation tests.
Commit: `feat: connect expedition combat flow`.

### Task 5: Exploration choices and staged rewards

**Files:**
- Create: `js/region-expedition-ui.js`
- Create: `css/region-expedition.css`
- Create: `tmp/test-region-expedition-ui.js`
- Modify: `index.html`
- Modify: `js/game.js`

**Interfaces:**
- Consumes: `gameState.expedition.pendingEvent`, exploration catalog, existing inventory/currency/material helpers
- Produces:
  - `RegionExpeditionUI.open(event)`
  - `RegionExpeditionUI.choose(choiceId)`
  - `RegionExpeditionUI.restorePending()`
  - `claimExpeditionReward(rewardId)`

- [ ] **Step 1: Write UI and reward tests**

Assert modal IDs, localized choices, pending-event persistence before display, one-time rewards, checkpoint/lieutenant/boss reward sources, and auto battle stopping.

- [ ] **Step 2: Verify failure**

Run: `node tmp/test-region-expedition-ui.js`
Expected: FAIL because the modal and UI module are absent.

- [ ] **Step 3: Add the event modal**

Render image, title, description, costs, risks, rewards, and two to three buttons. Buttons are disabled when a verified resource requirement is not met.

- [ ] **Step 4: Implement transactional choices**

Persist `pendingEvent` before opening. On choice, validate resources again, apply exactly one result, record resolution, save, clear pending state, and close. A combat choice starts the generated encounter but leaves auto battle off.

- [ ] **Step 5: Implement staged chests**

Use stable reward IDs such as `region-2-checkpoint-10` within the current expedition state. Reset `claimedRewards` only when the player switches region or completes the final boss. Check the ID before applying and persist the claim in the same save operation.

- [ ] **Step 6: Restore pending events on load**

After game initialization, reopen valid unresolved events without reapplying their initial effect.

- [ ] **Step 7: Verify and commit**

Run UI, migration, reward, inventory, offline-load, and auto-battle tests.
Commit: `feat: add expedition choices and rewards`.

### Task 6: Progress UI and responsive presentation

**Files:**
- Modify: `index.html`
- Modify: `js/game.js`
- Modify: `css/region-expedition.css`
- Modify: `tmp/test-region-expedition-ui.js`

**Interfaces:**
- Consumes: region target and node definitions
- Produces: `#expedition-progress-track`, milestone markers, encounter rule summary, reward-source labels

- [ ] **Step 1: Extend failing UI assertions**

Assert dynamic progress text, checkpoint/elite/lieutenant/boss marker classes, encounter name/rule elements, and mobile CSS.

- [ ] **Step 2: Replace `/10` rendering**

Render `${displayProgress}/${RegionExpeditionSystem.getTarget(regionIndex)}` and marker positions as percentages of the active target.

- [ ] **Step 3: Add encounter and result messaging**

Before battle, show event name, special rule, and reward multiplier. On defeat, log the exact checkpoint. Chest results identify their source.

- [ ] **Step 4: Add responsive CSS**

Keep marker labels legible at desktop width and reduce them to icons/short labels below 600px without horizontal overflow.

- [ ] **Step 5: Verify and commit**

Run UI contracts and browser checks at 1200×900 and 390×844.
Commit: `feat: show expedition milestones`.

### Task 7: Artwork acquisition and integrity

**Files:**
- Create: `assets/events/expedition/*.webp`
- Create: `tmp/test-region-expedition-assets.js`
- Modify: `js/region-expedition-content.js`

**Interfaces:**
- Consumes: catalog `image` and `imageKey`
- Produces: approximately 32–40 distinct 256×256 WebP assets

- [ ] **Step 1: Write failing asset integrity tests**

Collect every catalog image path and assert existence, `WEBP` signature, 256×256 dimensions, and unique hashes for distinct semantic assets.

- [ ] **Step 2: Reuse matching existing assets**

Map existing treasure, rest, merchant, mine, hidden-area, training-ground, and other semantically correct artwork before generating anything new.

- [ ] **Step 3: Generate missing artwork**

Use image generation for missing region/type and exploration-event images. Require A1 black-gold xianxia composition, no text, no watermark, no UI, and square-safe framing.

- [ ] **Step 4: Crop and encode**

Export each independent asset to 256×256 WebP with stable descriptive filenames.

- [ ] **Step 5: Verify and commit**

Run the asset integrity test and HTTP 404 scan.
Commit: `feat: add expedition event artwork`.

### Task 8: Full regression and completion

**Files:**
- Modify only files required by failures introduced by this feature.

**Interfaces:**
- Consumes: all previous task outputs
- Produces: verified feature branch

- [ ] **Step 1: Run expedition tests**

Run all `tmp/test-region-expedition-*.js` files and syntax checks.

- [ ] **Step 2: Run affected regressions**

Run monster-skill runtime/save, surrender, HP synchronization, active encounter, offline load, auto battle, cultivation integrity, inventory, and equipment-drop tests.

- [ ] **Step 3: Browser verification**

Verify all four targets, markers, event modal choices, auto-battle stop, checkpoint rollback, reload restoration, desktop/mobile layout, console errors, and network failures.

- [ ] **Step 4: Review saved-state compatibility**

Load a pre-feature save fixture and confirm no health loss, duplicate rewards, resumed battle, or invalid progress.

- [ ] **Step 5: Final commit if verification required fixes**

Commit only verified fixes with `fix: finalize region expedition flow`.
