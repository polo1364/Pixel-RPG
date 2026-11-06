# Card Slot Picker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the card-first deck interaction with an empty-slot-first eligible-card picker and place every card level beside its name.

**Architecture:** Keep the existing eight-slot deck, card collection, validation, stat recalculation, and persistence paths. Add one transient target-slot value and one nested picker modal; candidate clicks call the existing `equipCultivationCard(cardUuid, slotIndex)` path. Keep renderer changes presentational.

**Tech Stack:** Static HTML/CSS, browser JavaScript, existing `ItemCardUI` renderer, Playwright browser regression scripts.

## Global Constraints

- Clicking an empty deck slot opens a dedicated picker for that exact slot.
- The picker excludes equipped card instances and cards whose template ID duplicates another equipped card.
- Selecting a candidate equips immediately; close, backdrop, and `Esc` cancel without mutation.
- Existing inspect, unequip, upgrade, salvage, resonance, stat, quest, save, and deck-size behavior remains unchanged.
- Card levels render beside card names in collection, picker, and equipped cards.
- Desktop uses a centered picker; mobile uses a near-full-width bottom sheet.
- Do not change card data, rarity, drop rates, upgrade formulas, or save schema.

---

### Task 1: Empty-slot picker behavior

**Files:**
- Modify: `tmp/cultivation-card-browser.spec.js`
- Modify: `index.html`
- Modify: `js/game.js`

**Interfaces:**
- Consumes: `handleCultivationDeckSlot(slotIndex)`, `equipCultivationCard(cardUuid, slotIndex)`, `getCultivationCardInstance(reference)`.
- Produces: `openCultivationCardPicker(slotIndex)`, `closeCultivationCardPicker()`, `selectCultivationCardForSlot(cardUuid)`, transient `cultivationCardTargetSlotIndex`.

- [ ] **Step 1: Write the failing browser assertions**

Replace the old card-first sequence in `verifyViewport` with assertions equivalent to:

```js
await slots.nth(2).click();
await expectVisible(page, '#cultivation-card-picker.active');
assert.strictEqual(await page.locator('#cultivation-card-picker-title').innerText(), '選擇第 3 格出戰卡牌');
assert.strictEqual(await page.locator('#cultivation-card-picker [data-card-uuid="test-sword-duplicate"]').count(), 0);
assert.strictEqual(await page.locator('#cultivation-card-picker [data-card-uuid="test-sword-active"]').count(), 0);
await page.locator('#cultivation-card-picker [data-card-uuid="test-guard-active"]').click();
assert.strictEqual(await slots.nth(2).getAttribute('data-card-id'), 'guard_tortoise');
assert.strictEqual(await page.locator('#cultivation-card-picker.active').count(), 0);
```

Add a cancellation assertion that snapshots `gameState.cards.equipped`, opens slot four, presses `Escape`, and confirms the snapshot is unchanged.

- [ ] **Step 2: Run the browser test and verify RED**

Run: `node tmp/cultivation-card-browser.spec.js`

Expected: FAIL because `#cultivation-card-picker` and the slot-first flow do not exist.

- [ ] **Step 3: Add the nested picker markup and responsive CSS**

Add to `index.html` inside `#card-modal`:

```html
<div class="cultivation-card-picker" id="cultivation-card-picker" aria-hidden="true">
  <button class="cultivation-card-picker-backdrop" type="button" aria-label="取消選卡" onclick="closeCultivationCardPicker()"></button>
  <section class="cultivation-card-picker-panel" role="dialog" aria-modal="true" aria-labelledby="cultivation-card-picker-title">
    <header><h3 id="cultivation-card-picker-title">選擇出戰卡牌</h3><button type="button" onclick="closeCultivationCardPicker()" aria-label="關閉">×</button></header>
    <p>只顯示目前可裝備的卡牌</p>
    <div id="cultivation-card-picker-list"></div>
  </section>
</div>
```

Use fixed overlay positioning within the viewport, a centered panel above `600px`, and `align-items:flex-end` plus near-full width below `600px`. Ensure the nested picker has a higher stacking order than `#card-modal` content and only its list scrolls.

- [ ] **Step 4: Implement the smallest slot-first controller**

In `js/game.js`, add transient state and candidate filtering:

```js
let cultivationCardTargetSlotIndex = null;

function isCultivationCardEligibleForSlot(card, slotIndex) {
    const state = ensureCultivationCardState();
    if (!card || state.equipped.some(reference => isSameCardUuid(reference, card.uuid))) return false;
    return !state.equipped.some((reference, index) => {
        if (index === slotIndex || reference === null) return false;
        return getCultivationCardInstance(reference)?.id === card.id;
    });
}
```

`handleCultivationDeckSlot(slotIndex)` must keep filled-slot inspection but call `openCultivationCardPicker(slotIndex)` for empty slots. `selectCultivationCardForSlot(cardUuid)` must revalidate through `equipCultivationCard`, close only after success, and leave failure feedback visible. Reset the target on picker close and main modal close. Add one document `keydown` listener that closes only the active picker on `Escape`.

- [ ] **Step 5: Render only eligible candidates**

Render `#cultivation-card-picker-list` from `state.collection.filter(card => isCultivationCardEligibleForSlot(card, targetIndex))`, reusing `renderCultivationCollectionCard` with a picker-specific click callback or wrapper. When the filtered list is empty, render `目前沒有可裝備到第 N 格的卡牌。`.

- [ ] **Step 6: Run the browser test and verify GREEN**

Run: `node tmp/cultivation-card-browser.spec.js`

Expected: PASS for desktop and mobile slot-first equip, duplicate exclusion, and cancellation.

- [ ] **Step 7: Commit Task 1**

```powershell
git add -- index.html js/game.js tmp/cultivation-card-browser.spec.js
git commit -m "feat: equip cultivation cards from empty slots"
```

### Task 2: Put card level beside the name

**Files:**
- Modify: `tmp/cultivation-card-browser.spec.js`
- Modify: `js/luxury-card-renderer.js`
- Modify: `index.html`

**Interfaces:**
- Consumes: existing `renderCultivationDeckSlot` and `renderCultivationCollectionCard` card objects.
- Produces: `.cultivation-card-name-row` and `.cultivation-card-level` consistently across deck, collection, and picker cards.

- [ ] **Step 1: Write failing level-position assertions**

For one collection card and one filled deck slot, assert that the name and level share `.cultivation-card-name-row`, the level text equals `Lv. N`, and their bounding rectangles overlap vertically within two pixels.

```js
const nameRow = card.locator('.cultivation-card-name-row');
assert.strictEqual(await nameRow.locator('.cultivation-card-level').innerText(), 'Lv. 4');
const boxes = await nameRow.locator('strong, .cultivation-card-level').evaluateAll(nodes => nodes.map(node => node.getBoundingClientRect()));
assert.ok(Math.abs(boxes[0].top - boxes[1].top) <= 2);
```

- [ ] **Step 2: Run the browser test and verify RED**

Run: `node tmp/cultivation-card-browser.spec.js`

Expected: FAIL because the level is currently rendered as separate metadata.

- [ ] **Step 3: Update the renderer and scoped CSS**

Change deck and collection card title output to:

```html
<div class="cultivation-card-name-row">
  <strong>卡牌名稱</strong>
  <span class="cultivation-card-level">Lv. N</span>
</div>
```

Remove the duplicate level entry from the metadata list. Use flex alignment, a small fixed gap, `min-width:0`, and a non-wrapping level badge; allow the name to wrap without pushing the level outside the card.

- [ ] **Step 4: Run the browser test and verify GREEN**

Run: `node tmp/cultivation-card-browser.spec.js`

Expected: PASS at desktop and mobile viewports with equal card sizing and no horizontal overflow.

- [ ] **Step 5: Commit Task 2**

```powershell
git add -- index.html js/luxury-card-renderer.js tmp/cultivation-card-browser.spec.js
git commit -m "fix: align cultivation card levels with names"
```

### Task 3: Cache contract and full regression

**Files:**
- Modify: `index.html`
- Modify: `tmp/test-region-world-cache-version.js`

**Interfaces:**
- Consumes: script query tokens in `index.html` and expected-token assertions.
- Produces: a matching new cache token for changed card scripts.

- [ ] **Step 1: Write the failing cache assertion**

Update `tmp/test-region-world-cache-version.js` to require a new token such as `card-slot-picker-20260731a` for changed card assets, then run it before changing `index.html`.

Run: `node tmp/test-region-world-cache-version.js`

Expected: FAIL because `index.html` still references the previous token.

- [ ] **Step 2: Update script cache tokens**

Change only the query strings for changed card scripts in `index.html` to the exact expected token; do not reorder scripts.

- [ ] **Step 3: Run focused and broad verification**

```powershell
node tmp/test-region-world-cache-version.js
node tmp/cultivation-card-browser.spec.js
node tmp/run-cultivation-card-regression.js
node tmp/run-region-world-phase-one-regression.js
```

Expected: all commands PASS, with the broader suite reporting `46/46` or its updated full count.

- [ ] **Step 4: Inspect fresh desktop and mobile screenshots**

Confirm the picker is centered on desktop, bottom-aligned and fully reachable on mobile, candidate cards have equal dimensions, names and levels align, and no overlay or horizontal clipping exists.

- [ ] **Step 5: Commit Task 3**

```powershell
git add -- index.html tmp/test-region-world-cache-version.js
git commit -m "test: cover cultivation card slot picker"
```
