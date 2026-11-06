# Random Birth Skills and Reset Scrolls Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace manual birth-skill selection with three retained random loadout choices and add two illustrated consumable scrolls that can fail while attempting to reset one locked skill.

**Architecture:** Add a small UMD-style `SkillResetSystem` pure-logic module beside `skill-system.js`; keep DOM rendering, inventory mutation, drop wiring, save migration, and battle-state refresh in `game.js`. Reuse `SharedSkillSystem.catalog`, `player.skills`, existing stackable inventory utilities, loot reveal, and item-art rendering rather than introducing new gameplay storage.

**Tech Stack:** Static HTML/CSS, browser JavaScript, Node `assert`/`vm` contract tests, Playwright browser QA, WebP raster assets.

## Global Constraints

- Birth selection creates at most three retained loadout options; each option contains exactly three unique skill IDs.
- The player may confirm any generated option without spending all three generation chances.
- `易訣靈籙` succeeds at 5%; `造化悟道籙` succeeds at 20%; failure consumes one scroll and leaves the skill unchanged.
- A successful reset excludes the original skill and the other two equipped skills from the replacement pool.
- Drop rates: easy scroll normal 0.3%, elite 1%, boss 2%; blessed scroll normal 0%, elite 0.2%, boss 0.8%.
- The bag is view-only for these scrolls; use starts from the reset button beside a configured skill.
- Skill cards are compact by default; effect details appear on hover/focus and by tap on mobile.
- Preserve `player.skills` and `player.skill` save compatibility; migrate legacy `skill_reset` items to `易訣靈籙`.
- Generate two non-SVG WebP item images with no black background and verify both desktop and mobile layouts.

---

## File Structure

- Create `js/skill-reset-system.js`: deterministic generation, replacement-pool validation, success roll, and scroll metadata.
- Create `tmp/test-skill-reset-system.js`: pure rules and probability-boundary tests.
- Modify `index.html`: birth-option markup, reset confirmation modal, script loading, and cache versions.
- Modify `js/game.js`: creation state/rendering, reset UI wiring, inventory consumption, save migration, loot drops, and runtime refresh.
- Modify `css/game-ui.css`: retained-option layout, compact skill cards, hover/focus/tap details, reset controls, and responsive modal layout.
- Modify `js/inventory-utils.js`: canonical scroll definitions, stack identity, value, and legacy normalization.
- Modify `js/luxury-card-renderer.js`: explicit item-art slugs for both scrolls.
- Create `assets/items/easy-skill-reset-scroll.webp` and `assets/items/blessed-skill-reset-scroll.webp`: final raster icons.
- Update `tmp/test-shared-skill-selection-ui.js`, `tmp/test-shared-skill-management-ui.js`, and `tmp/test-shared-skill-save-migration.js`.
- Create `tmp/test-skill-reset-drops.js` and `tmp/skill-reset-browser.spec.js`.

---

### Task 1: Pure Skill Reset Rules

**Files:**
- Create: `js/skill-reset-system.js`
- Create: `tmp/test-skill-reset-system.js`
- Modify: `index.html:2907`

**Interfaces:**
- Consumes: `SharedSkillSystem.catalog`, an optional RNG returning a number in `[0, 1)`.
- Produces: `window.SkillResetSystem.createBirthOption(catalog, excludedOptions, rng)`, `canCreateBirthOption(options)`, `getReplacementPool(catalog, equippedIds, targetIndex)`, `resolveReset(input)`, and immutable `SCROLLS` metadata.

- [ ] **Step 1: Write the failing pure-rule test**

```js
const rules = require('../js/skill-reset-system.js');
const catalog = Array.from({ length: 8 }, (_, index) => ({ id: `skill-${index + 1}` }));
const first = rules.createBirthOption(catalog, [], () => 0);
assert.strictEqual(first.length, 3);
assert.strictEqual(new Set(first).size, 3);
assert.strictEqual(rules.canCreateBirthOption([first, first, first]), false);
assert.deepStrictEqual(rules.getReplacementPool(catalog, ['skill-1', 'skill-2', 'skill-3'], 1).map(x => x.id), catalog.slice(3).map(x => x.id));
assert.strictEqual(rules.resolveReset({ scrollType: 'easy', roll: 0.049, catalog, equippedIds: ['skill-1','skill-2','skill-3'], targetIndex: 0, rng: () => 0 }).success, true);
assert.strictEqual(rules.resolveReset({ scrollType: 'easy', roll: 0.05, catalog, equippedIds: ['skill-1','skill-2','skill-3'], targetIndex: 0, rng: () => 0 }).success, false);
assert.strictEqual(rules.resolveReset({ scrollType: 'blessed', roll: 0.199, catalog, equippedIds: ['skill-1','skill-2','skill-3'], targetIndex: 0, rng: () => 0 }).success, true);
```

- [ ] **Step 2: Run the test and verify RED**

Run: `node tmp/test-skill-reset-system.js`

Expected: FAIL because `js/skill-reset-system.js` does not exist.

- [ ] **Step 3: Implement the minimal UMD rule module**

```js
const SCROLLS = Object.freeze({
  easy: Object.freeze({ subtype: 'skill_reset_easy', name: '易訣靈籙', successRate: 0.05 }),
  blessed: Object.freeze({ subtype: 'skill_reset_blessed', name: '造化悟道籙', successRate: 0.20 })
});

function canCreateBirthOption(options) {
  return Array.isArray(options) && options.length < 3;
}

function getReplacementPool(catalog, equippedIds, targetIndex) {
  const excluded = new Set((equippedIds || []).filter((_, index) => index !== targetIndex));
  excluded.add((equippedIds || [])[targetIndex]);
  return (catalog || []).filter(skill => skill && skill.id && !excluded.has(skill.id));
}
```

Implement deterministic sampling without replacement, validate `targetIndex`, and return `{ success, replacementId, reason }` without mutating input arrays.

- [ ] **Step 4: Load the module before `game.js` and verify GREEN**

Add `<script src="js/skill-reset-system.js?v=skill-reset-20260731a"></script>` after `skill-system.js`, then run:

`node tmp/test-skill-reset-system.js && node --check js/skill-reset-system.js`

Expected: PASS and syntax exit code 0.

- [ ] **Step 5: Commit**

```powershell
git add -- js/skill-reset-system.js tmp/test-skill-reset-system.js index.html
git commit -m "feat: add skill reset rules"
```

---

### Task 2: Three Retained Birth-Skill Options

**Files:**
- Modify: `index.html:80-102`
- Modify: `js/game.js:1634-1640`
- Modify: `css/game-ui.css` creation-skill rules
- Modify: `tmp/test-shared-skill-selection-ui.js`
- Modify: `tmp/shared-skill-selection-browser.spec.js`

**Interfaces:**
- Consumes: `SkillResetSystem.createBirthOption()` and `canCreateBirthOption()`.
- Produces: `creationSkillOptions: string[][]`, `selectedCreationOptionIndex: number`, `generateCreationSkillOption()`, and `selectCreationSkillOption(index)`.

- [ ] **Step 1: Replace the old manual-selection assertions with failing retained-option assertions**

Test that `showSkillSelection()` automatically creates option one, each `generateCreationSkillOption()` call appends rather than overwrites, a fourth call is rejected, option zero remains selectable after three generations, and `confirmSkill()` commits exactly the selected option.

```js
run('showSkillSelection()');
assert.strictEqual(run('creationSkillOptions.length'), 1);
run('generateCreationSkillOption()');
run('generateCreationSkillOption()');
assert.strictEqual(run('creationSkillOptions.length'), 3);
const firstOption = Array.from(run('creationSkillOptions[0]'));
run('selectCreationSkillOption(0)');
run('confirmSkill()');
assert.deepStrictEqual(Array.from(context.gameState.player.skills), firstOption);
```

- [ ] **Step 2: Run the creation tests and verify RED**

Run: `node tmp/test-shared-skill-selection-ui.js`

Expected: FAIL on missing `creationSkillOptions` or `generateCreationSkillOption`.

- [ ] **Step 3: Replace manual catalog UI with retained option cards**

Update the HTML copy to explain three retained random options. Keep IDs `skill-selection`, `creation-skill-slots`, `creation-skill-count`, `randomize-skills-btn`, and `confirm-skill-btn`; remove direct catalog selection controls while preserving IDs required by older loaders only when harmless.

Render each generated option as one button/article with three scaled skill summaries and set `aria-pressed` for the selected option. Render locked placeholders up to three total cards. Label the generator `產生方案（剩餘 N 次）` and disable it at zero.

- [ ] **Step 4: Implement creation state and confirmation**

```js
let creationSkillOptions = [];
let selectedCreationOptionIndex = -1;

function generateCreationSkillOption() {
  if (!isCreationSkillSelectionActive() || !window.SkillResetSystem.canCreateBirthOption(creationSkillOptions)) return false;
  const option = window.SkillResetSystem.createBirthOption(window.SharedSkillSystem.catalog, creationSkillOptions, Math.random);
  if (option.length !== 3) return false;
  creationSkillOptions.push(option);
  if (selectedCreationOptionIndex < 0) selectedCreationOptionIndex = 0;
  renderCreationSkillSelection();
  return true;
}
```

Reset state in `showSkillSelection()`, auto-generate the first option, and have `confirmSkill()` commit only `creationSkillOptions[selectedCreationOptionIndex]`.

- [ ] **Step 5: Add responsive CSS and run DOM tests**

Desktop uses `grid-template-columns:repeat(3,minmax(0,1fr))`; `@media(max-width:720px)` uses one column. Cards may grow vertically and must not clip descriptions.

Run: `node tmp/test-shared-skill-selection-ui.js && node tmp/test-birth-skill-lock.js && node tmp/test-screen-overlay-display.js`

Expected: all PASS.

- [ ] **Step 6: Run browser creation flow**

Update `tmp/shared-skill-selection-browser.spec.js` to generate all three options, select option one after option three exists, confirm it, and verify no horizontal overflow at 390×844 and 1440×900.

Start the existing local HTTP server on port 8321, then run: `npx playwright test tmp/shared-skill-selection-browser.spec.js`

Expected: PASS at both viewports with no page errors.

- [ ] **Step 7: Commit**

```powershell
git add -- index.html js/game.js css/game-ui.css tmp/test-shared-skill-selection-ui.js tmp/shared-skill-selection-browser.spec.js
git commit -m "feat: add retained random birth skill options"
```

---

### Task 3: Scroll Inventory Contracts and Save Migration

**Files:**
- Modify: `js/inventory-utils.js`
- Modify: `js/game.js:3803-3912, save-load migration section around 6270`
- Modify: `tmp/test-shared-skill-save-migration.js`
- Create: `tmp/test-skill-reset-inventory.js`

**Interfaces:**
- Consumes: `InventoryUtils.addStackableItem()`, existing inventory arrays, and `SkillResetSystem.SCROLLS`.
- Produces: canonical subtypes `skill_reset_easy` and `skill_reset_blessed`, and `migrateSkillResetScrolls(inventory)`.

- [ ] **Step 1: Write failing stack and migration tests**

Test canonical names/descriptions, separate stacks for the two subtypes, quantity preservation, and migration of both `subtype` and `subType` legacy `skill_reset` items into `skill_reset_easy`.

```js
const migrated = migrate([{ name: '技能重置卷', type: 'consumable', subtype: 'skill_reset', quantity: 4 }]);
assert.strictEqual(migrated[0].name, '易訣靈籙');
assert.strictEqual(migrated[0].subtype, 'skill_reset_easy');
assert.strictEqual(migrated[0].quantity, 4);
```

- [ ] **Step 2: Run inventory tests and verify RED**

Run: `node tmp/test-skill-reset-inventory.js && node tmp/test-shared-skill-save-migration.js`

Expected: FAIL because new canonical subtypes and migration do not exist.

- [ ] **Step 3: Add canonical definitions and values**

Add exact descriptions and distinct sell values in `CONSUMABLE_VALUES`; include `successRate` in stable stack-effect fields so incompatible scroll definitions cannot merge accidentally.

- [ ] **Step 4: Implement idempotent migration**

Normalize legacy reset items during save load before inventory rendering. Merge multiple migrated easy-scroll stacks through `InventoryUtils`, preserve total quantity, and leave blessed scrolls unchanged.

- [ ] **Step 5: Keep bag direct-use blocked with precise guidance**

Change the old refusal from `出生技能無法重置` to `請前往技能配置，選擇要重置的技能` for both new subtypes; do not consume the item from `useItem()`.

- [ ] **Step 6: Run inventory and legacy regression tests**

Run: `node tmp/test-skill-reset-inventory.js && node tmp/test-shared-skill-save-migration.js && node tmp/test-birth-skill-lock.js`

Expected: all PASS.

- [ ] **Step 7: Commit**

```powershell
git add -- js/inventory-utils.js js/game.js tmp/test-skill-reset-inventory.js tmp/test-shared-skill-save-migration.js
git commit -m "feat: add skill reset scroll inventory support"
```

---

### Task 4: Compact Hover Skill Cards and Reset Confirmation UI

**Files:**
- Modify: `index.html:1515-1532`
- Modify: `js/game.js:1641-1646`
- Modify: `css/game-ui.css` skill-management rules
- Modify: `tmp/test-shared-skill-management-ui.js`

**Interfaces:**
- Consumes: `SkillResetSystem.resolveReset()`, canonical inventory scroll stacks, `SharedSkillSystem.getScaledSkill()`.
- Produces: `openSkillResetConfirm(index)`, `selectSkillResetScroll(subtype)`, `confirmSkillReset()`, and `closeSkillResetConfirm()`.

- [ ] **Step 1: Write failing management UI behavior tests**

Assert each configured slot has a reset button and a focusable detail trigger with `aria-expanded`/`aria-describedby`; default card HTML must not contain visible inline `<p>` effect text. Simulate 5% failure and 20% success, verifying one-item consumption, unchanged skills on failure, excluded replacement on success, `player.skill` synchronization, save, UI update, and log text.

- [ ] **Step 2: Run the management test and verify RED**

Run: `node tmp/test-shared-skill-management-ui.js`

Expected: FAIL because reset controls and dialog functions do not exist.

- [ ] **Step 3: Add the confirmation modal markup**

Add a dialog with IDs `skill-reset-modal`, `skill-reset-target`, `skill-reset-options`, `skill-reset-warning`, and `skill-reset-confirm`. Keep the modal hidden until a skill reset is requested.

- [ ] **Step 4: Render compact skill cards and accessible detail popovers**

The visible card contains only skill name, type, rank, and reset button. Put current description, cooldown/passive status, and next-rank description inside a positioned detail element. Use CSS `:hover`, `:focus-within`, and an `.is-details-open` class; toggle the class for mobile taps and close on second tap, outside tap, focus loss, or Escape.

- [ ] **Step 5: Implement transactional scroll consumption**

Revalidate target index and inventory quantity immediately before mutation, decrement exactly one scroll, then call `resolveReset`. On failure log `悟法未成，技能維持不變`; on success replace only the requested array index, update `player.skill`, rebuild any cached combat skill state through the existing battle initialization path, render, save, and announce `原技能 → 新技能`.

- [ ] **Step 6: Add responsive and overflow CSS**

Ensure the popover uses viewport-safe max width, does not cover `.skill-reset-button`, and the modal has exactly one vertical scroll owner. On mobile anchor the detail panel within the card rather than beyond the viewport edge.

- [ ] **Step 7: Run management, save, and syntax tests**

Run: `node tmp/test-shared-skill-management-ui.js && node tmp/test-shared-skill-save-migration.js && node --check js/game.js`

Expected: all PASS.

- [ ] **Step 8: Commit**

```powershell
git add -- index.html js/game.js css/game-ui.css tmp/test-shared-skill-management-ui.js
git commit -m "feat: add skill reset confirmation flow"
```

---

### Task 5: Monster Drop Integration

**Files:**
- Modify: `js/game.js:2997-3055`
- Create: `tmp/test-skill-reset-drops.js`

**Interfaces:**
- Consumes: enemy flags `isElite`, `isBoss`, `isSpecialBoss`, stackable inventory addition, and canonical scroll templates.
- Produces: `rollSkillResetScrollDrop(enemy, rng)` returning `null` or one consumable template.

- [ ] **Step 1: Write failing boundary tests for every enemy type**

```js
assert.strictEqual(roll(normal, 0.0029).subtype, 'skill_reset_easy');
assert.strictEqual(roll(normal, 0.003), null);
assert.strictEqual(roll(elite, 0.0019, 'blessed').subtype, 'skill_reset_blessed');
assert.strictEqual(roll(boss, 0.0079, 'blessed').subtype, 'skill_reset_blessed');
assert.strictEqual(forceBlessedOnNormal(), null);
```

Use separate deterministic rolls for easy and blessed scrolls so one failed check does not shift unrelated drop calculations.

- [ ] **Step 2: Run the drop test and verify RED**

Run: `node tmp/test-skill-reset-drops.js`

Expected: FAIL because `rollSkillResetScrollDrop` is missing.

- [ ] **Step 3: Implement exact drop tables**

```js
const SKILL_RESET_DROP_RATES = Object.freeze({
  normal: { easy: 0.003, blessed: 0 },
  elite: { easy: 0.01, blessed: 0.002 },
  boss: { easy: 0.02, blessed: 0.008 }
});
```

Treat `isSpecialBoss` as boss. Route rewards through the existing consumable loot entry, loot reveal, inventory stack, and drop log paths.

- [ ] **Step 4: Run drop and battle-loot regressions**

Run: `node tmp/test-skill-reset-drops.js && node tmp/test-regional-equipment-affixes.js && node tmp/test-special-boss-compatibility.js`

Expected: all PASS.

- [ ] **Step 5: Commit**

```powershell
git add -- js/game.js tmp/test-skill-reset-drops.js
git commit -m "feat: add skill reset scroll drops"
```

---

### Task 6: Generate and Wire Scroll Artwork

**Files:**
- Create: `assets/items/easy-skill-reset-scroll.webp`
- Create: `assets/items/blessed-skill-reset-scroll.webp`
- Modify: `js/luxury-card-renderer.js:361-370, 520-555`
- Modify: `index.html` luxury renderer cache version
- Modify: `tmp/test-expanded-equipment-assets.js`

**Interfaces:**
- Consumes: item subtypes `skill_reset_easy` and `skill_reset_blessed`.
- Produces: stable item-art slugs and two centered WebP icons.

- [ ] **Step 1: Add failing art-resolution tests**

Assert `ItemCardUI.itemArtImage({ subtype:'skill_reset_easy' })` ends in `assets/items/easy-skill-reset-scroll.webp`, the blessed subtype resolves separately, both files exist, are WebP, are not byte-identical, and have no SVG fallback.

- [ ] **Step 2: Run asset tests and verify RED**

Run: `node tmp/test-expanded-equipment-assets.js`

Expected: FAIL because mappings and files do not exist.

- [ ] **Step 3: Generate both raster icons with the image generation skill**

Generate one consistent pair: easy scroll as blue-green paper talisman with silver runes and faint aura; blessed scroll as ivory-gold jade talisman with purple-gold runes and a stronger blessing halo. Use centered single-object composition, no text, no logo, no frame, no black background, and enough transparent/neutral edge space for compact cards.

- [ ] **Step 4: Inspect, crop only if necessary, and convert to WebP**

Use `view_image` on both final files. Verify the subject is visually centered and occupies a consistent percentage of the canvas; preserve transparency when the generator supplies it.

- [ ] **Step 5: Add exact subtype-to-art mappings**

Extend `ITEM_ART_BY_SLUG` and `itemArtSlug()` with explicit subtype checks before generic `scroll`, `pill`, or `elixir` matching. Bump the luxury renderer cache query in `index.html`.

- [ ] **Step 6: Run asset tests**

Run: `node tmp/test-expanded-equipment-assets.js && node --check js/luxury-card-renderer.js`

Expected: PASS and syntax exit code 0.

- [ ] **Step 7: Commit**

```powershell
git add -- assets/items/easy-skill-reset-scroll.webp assets/items/blessed-skill-reset-scroll.webp js/luxury-card-renderer.js index.html tmp/test-expanded-equipment-assets.js
git commit -m "feat: add skill reset scroll artwork"
```

---

### Task 7: End-to-End Browser QA and Final Regression

**Files:**
- Create: `tmp/skill-reset-browser.spec.js`
- Modify: `index.html` final cache versions if any source changed after prior bumps

**Interfaces:**
- Consumes: all prior tasks.
- Produces: reproducible desktop/mobile verification of creation, hover/tap details, reset outcomes, inventory counts, and artwork.

- [ ] **Step 1: Build deterministic browser fixtures**

Seed inventory with two easy scrolls and two blessed scrolls. Stub RNG once for a guaranteed failure and once for a guaranteed success. Preserve one real save/load cycle in the test rather than calling render functions only.

- [ ] **Step 2: Verify creation flow at 390×844 and 1440×900**

Generate all three options, verify earlier options remain visible, select option one, confirm, and assert `player.skills` equals option one. Check zero horizontal overflow and reachable confirm controls.

- [ ] **Step 3: Verify skill details and reset flow**

Desktop: hover and keyboard focus show identical current/next effects. Mobile: tapping toggles the same details. Open reset for one target, verify copy and counts, force failure and assert count decrements while skill remains; force success and assert one skill changes without duplicates.

- [ ] **Step 4: Verify artwork and bag restrictions**

Open the bag, confirm both images load, are centered, and have no black rectangular background. Clicking the bag item must only show details; the reset action remains available only from skill configuration.

- [ ] **Step 5: Run the full relevant suite**

```powershell
node tmp/test-skill-reset-system.js
node tmp/test-shared-skill-selection-ui.js
node tmp/test-shared-skill-management-ui.js
node tmp/test-skill-reset-inventory.js
node tmp/test-shared-skill-save-migration.js
node tmp/test-skill-reset-drops.js
node tmp/test-birth-skill-lock.js
node tmp/test-expanded-equipment-assets.js
node --check js/skill-reset-system.js
node --check js/game.js
node --check js/inventory-utils.js
node --check js/luxury-card-renderer.js
$env:SKILL_RESET_BROWSER_TEST_PORT='8321'; node tmp/skill-reset-browser.spec.js
git diff --check
```

Expected: all Node tests PASS, all syntax checks exit 0, browser QA passes both viewports with no page errors or failed asset requests, and `git diff --check` reports no whitespace errors.

- [ ] **Step 6: Review the final diff scope**

Stage only the feature files listed by this plan. Do not stage existing `.superpowers` progress files, browser screenshots, backups, or unrelated generated assets.

- [ ] **Step 7: Commit final QA harness**

```powershell
git add -- tmp/skill-reset-browser.spec.js index.html
git commit -m "test: verify skill reset flow in browser"
```
