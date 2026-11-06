# Equipment Detail Card B Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the inventory equipment tooltip with the approved B-layout click modal while preserving every existing equipment action and calculation.

**Architecture:** Keep `js/bag-enhance.js` as the canonical renderer and add equipment-only B-card markup around its existing name, art, score, stat, affix, comparison, and action helpers. Reuse the existing body-mounted detail panel as a fixed modal shell so the inventory scroll container cannot clip it; non-equipment detail rendering remains unchanged.

**Tech Stack:** Static HTML, CSS, browser JavaScript, Node fixture tests, Playwright browser verification.

## Global Constraints

- Preserve `getEquipmentDisplayNameHtml` semantics and the existing equipment score/comparison calculation.
- Do not change item stats, drops, prices, enhancement, reforging, selling, or auto-equip behavior.
- Desktop must retain the approved B composition; mobile may stack columns but may not omit content.
- Equipment detail is click/keyboard opened, Escape/backdrop/close-button closed, and never clipped by the bag scroller.
- Missing equipment art must fall back to the existing slot glyph.

---

### Task 1: Lock the B-card rendering contract

**Files:**
- Create: `tmp/test-equipment-detail-card-b.js`
- Modify: `js/bag-enhance.js`

**Interfaces:**
- Consumes: existing `equipmentScore(item)`, `detailRows(item, current)`, `detailDescriptionRows(item)`, `itemArt(item)`, `detailActions(item)`.
- Produces: `renderEquipmentDetailCard(item, current): string` and B-card semantic class hooks.

- [ ] **Step 1: Write the failing fixture test**

Create a VM test that loads `js/bag-enhance.js`, renders a weapon with an image, enhancement, stats and affix, then asserts the generated HTML contains:

```js
[
  'bag-equipment-detail-card',
  'bag-equipment-hero',
  'bag-equipment-power',
  'bag-equipment-stat-columns',
  'bag-equipment-comparison',
  'bag-detail-actions'
].forEach(token => assert.match(html, new RegExp(token)));
```

Also assert the name, `+18`, score, sell and equip actions occur once.

- [ ] **Step 2: Run the fixture and verify RED**

Run: `node tmp/test-equipment-detail-card-b.js`

Expected: FAIL because `renderEquipmentDetailCard` or `.bag-equipment-detail-card` does not exist.

- [ ] **Step 3: Add the minimal equipment-only renderer**

In `js/bag-enhance.js`, add a renderer with this stable structure:

```js
function renderEquipmentDetailCard(item, current) {
    return '<article class="bag-equipment-detail-card">' +
        '<header class="bag-equipment-hero">...</header>' +
        '<div class="bag-equipment-power">...</div>' +
        '<div class="bag-equipment-stat-columns">...</div>' +
        '<section class="bag-equipment-comparison">...</section>' +
        '<footer class="bag-equipment-footer">...</footer>' +
    '</article>';
}
```

Build every value from the existing helpers; do not introduce another item-name, element-name, score, sell-price, or action calculation.

- [ ] **Step 4: Route equipment details through it**

In `showBagItemDetails`, branch only for `EQUIPMENT_TYPES.includes(item.type)`:

```js
panel.innerHTML = EQUIPMENT_TYPES.includes(item.type)
    ? renderEquipmentDetailCard(item, current)
    : renderExistingBagDetail(item, current);
```

Extract the existing non-equipment markup verbatim into `renderExistingBagDetail`.

- [ ] **Step 5: Verify GREEN and syntax**

Run: `node tmp/test-equipment-detail-card-b.js`

Expected: `PASS: B 版裝備詳情資料與結構完整`

Run: `node --check js/bag-enhance.js`

Expected: exit 0.

- [ ] **Step 6: Commit**

```powershell
git add -- js/bag-enhance.js tmp/test-equipment-detail-card-b.js
git commit -m "feat: render B layout equipment detail card"
```

### Task 2: Change equipment detail interaction from hover to modal

**Files:**
- Create: `tmp/test-equipment-detail-card-interaction.js`
- Modify: `js/bag-enhance.js`

**Interfaces:**
- Consumes: `showBagItemDetails`, `hideEquipComparison`, `bindCompactItemEvents`.
- Produces: equipment click-modal behavior and unchanged non-equipment preview behavior.

- [ ] **Step 1: Write the failing interaction test**

Assert equipment tiles do not bind `mouseenter`, do bind click and Enter/Space, and the panel supports backdrop and Escape close. Assert non-equipment tiles retain the current behavior.

```js
assert.equal(equipmentListeners.mouseenter, 0);
assert.equal(equipmentListeners.click, 1);
assert.equal(documentEscapeListenerCount, 1);
```

- [ ] **Step 2: Run the interaction test and verify RED**

Run: `node tmp/test-equipment-detail-card-interaction.js`

Expected: FAIL because equipment still binds hover listeners.

- [ ] **Step 3: Implement the smallest event split**

Update `bindCompactItemEvents` so equipment calls `showBagItemDetails` only from click and Enter/Space. Add modal state class and ARIA when it opens:

```js
panel.classList.toggle('is-equipment-modal', isEquipment);
panel.setAttribute('role', isEquipment ? 'dialog' : 'tooltip');
panel.setAttribute('aria-modal', isEquipment ? 'true' : 'false');
```

Close equipment modal on its close button, Escape, or backdrop click. Keep action-button clicks from closing before their existing handlers run.

- [ ] **Step 4: Verify GREEN and regression behavior**

Run: `node tmp/test-equipment-detail-card-interaction.js`

Expected: `PASS: 裝備詳情只由點擊或鍵盤開啟並可完整關閉`

Run: `node --check js/bag-enhance.js`

Expected: exit 0.

- [ ] **Step 5: Commit**

```powershell
git add -- js/bag-enhance.js tmp/test-equipment-detail-card-interaction.js
git commit -m "fix: open equipment details as a stable modal"
```

### Task 3: Match the approved B composition responsively

**Files:**
- Create: `tmp/test-equipment-detail-card-b-css.js`
- Modify: `css/xuanyuan-theme.css`
- Modify: `index.html`

**Interfaces:**
- Consumes: B-card classes produced by Task 1.
- Produces: desktop two-column card and mobile stacked card with viewport-safe scrolling.

- [ ] **Step 1: Write the failing CSS contract test**

Assert the stylesheet contains a fixed modal backdrop, a desktop hero split, two stat columns, side-by-side comparison, mobile stacking, 44px touch actions, and viewport maximum height.

```js
assert.match(css, /\.bag-hover-compare-panel\.is-equipment-modal/);
assert.match(css, /grid-template-columns:\s*minmax\(180px/);
assert.match(css, /@media \(max-width:\s*700px\)/);
assert.match(css, /min-height:\s*44px/);
```

- [ ] **Step 2: Run the CSS test and verify RED**

Run: `node tmp/test-equipment-detail-card-b-css.js`

Expected: FAIL because the B-card layout rules do not exist.

- [ ] **Step 3: Add B-layout CSS without changing unrelated cards**

Add scoped rules under `.bag-hover-compare-panel.is-equipment-modal`:

```css
.bag-hover-compare-panel.is-equipment-modal {
    inset: 0;
    width: auto;
    max-height: none;
    display: grid;
    place-items: center;
    padding: 20px;
    background: rgba(3, 3, 3, 0.72);
}
.bag-equipment-detail-card {
    width: min(760px, calc(100vw - 40px));
    max-height: calc(100vh - 40px);
    overflow: auto;
}
.bag-equipment-hero { display: grid; grid-template-columns: minmax(180px, 0.8fr) minmax(260px, 1.2fr); }
.bag-equipment-stat-columns,
.bag-equipment-comparison { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
```

At `max-width:700px`, keep the hero image/name split, stack stat/comparison columns, and use `min-height:44px` for action buttons.

- [ ] **Step 4: Update cache busting**

Change only the affected `xuanyuan-theme.css` and `bag-enhance.js` query versions in `index.html` to `equipment-detail-b-20260809a`.

- [ ] **Step 5: Verify GREEN**

Run: `node tmp/test-equipment-detail-card-b-css.js`

Expected: `PASS: B 版裝備詳情桌機與手機 CSS 契約完整`

Run: `git diff --check`

Expected: exit 0.

- [ ] **Step 6: Commit**

```powershell
git add -- css/xuanyuan-theme.css index.html tmp/test-equipment-detail-card-b-css.js
git commit -m "style: match B equipment detail composition"
```

### Task 4: Browser verification and visual acceptance

**Files:**
- Create: `tmp/test-equipment-detail-card-b-browser.js`
- Modify: `js/bag-enhance.js` or `css/xuanyuan-theme.css` only if browser evidence finds a scoped defect.

**Interfaces:**
- Consumes: completed B-card UI.
- Produces: repeatable desktop/mobile browser evidence.

- [ ] **Step 1: Add Playwright fixtures**

Seed one equipped weapon and one inventory weapon with long Traditional Chinese names, enhancement, art, base stats, affixes, element, set and sell value. At `1440x900` and `390x844`, open the bag and click the inventory weapon.

- [ ] **Step 2: Assert layout and interaction**

```js
await expect(card).toBeVisible();
expect(await card.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
expect(await page.locator('.bag-equipment-comparison').isVisible()).toBe(true);
expect(await page.locator('.bag-detail-actions button').first().boundingBox()).toMatchObject({ height: expect.any(Number) });
```

Also verify Escape closes the modal and reopening then clicking Equip runs the existing action.

- [ ] **Step 3: Run browser verification**

Run with the project HTTP server:

```powershell
$env:NODE_PATH='C:\Users\User\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules'
& 'C:\Users\User\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' tmp/test-equipment-detail-card-b-browser.js
```

Expected: `PASS: B 版裝備詳情桌機與手機構圖、關閉及裝備操作正常`

- [ ] **Step 4: Run focused regressions**

Run:

```powershell
node tmp/test-equipment-detail-card-b.js
node tmp/test-equipment-detail-card-interaction.js
node tmp/test-equipment-detail-card-b-css.js
node tmp/test-equipment-element-name-dedup.js
node tmp/test-equipment-slot-integration.js
node --check js/bag-enhance.js
git diff --check
```

Expected: every test prints PASS; syntax and diff checks exit 0.

- [ ] **Step 5: Commit verification**

```powershell
git add -- tmp/test-equipment-detail-card-b-browser.js
git commit -m "test: verify B equipment detail card"
```
