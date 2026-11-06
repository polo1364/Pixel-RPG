# Region Pagination Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the ten simultaneous region cards with a recognizable ten-tab selector and one image-led region preview without changing region progression or save behavior.

**Architecture:** Keep `RegionWorldSystem` and the existing region-change and realm-difficulty handlers as the only gameplay sources of truth. Add a transient preview index used only while the modal is open, render ten navigation buttons plus one detail panel, and style the same markup responsively for two desktop rows and a horizontally scrollable mobile tab strip.

**Tech Stack:** Static HTML, CSS, vanilla JavaScript, Node.js assertions, Playwright browser checks.

## Global Constraints

- Preserve the ten existing regions, their order, unlock levels, realm difficulty, battle, monsters, drops, iteration rules, and save format.
- Use each region's existing `background` field from `assets/regions/world/`; do not introduce a duplicate image map.
- Previewing a tab must not change `gameState.region`.
- Reopening the modal must preview `gameState.region`, not the last unconfirmed tab.
- Desktop uses two rows of five full region names; mobile uses a horizontally scrollable tab strip.
- Locked regions remain previewable but cannot be entered.
- Preserve the existing `changeRegion(index)` and `selectRegionRealmDifficulty(index, realmId)` gameplay entry points.

---

## File Structure

- Modify `js/game.js`: transient preview state, tab/detail rendering, image fallback, and existing handler wiring.
- Modify `css/region-world.css`: ten-tab navigation, single preview panel, locked/current/preview states, and responsive behavior.
- Modify `tmp/test-region-world-ui.js`: fast structural and runtime assertions for the new renderer.
- Modify `tmp/region-world-ui-browser.spec.js`: desktop/mobile behavior, layout, image, locking, and overflow coverage.
- Modify `index.html`: bump only the `region-world.css` cache query after the stylesheet changes.

### Task 1: Region Tab and Preview Renderer

**Files:**
- Modify: `js/game.js:4852-4855`
- Modify: `tmp/test-region-world-ui.js:24-160`

**Interfaces:**
- Consumes: `window.RegionWorldSystem.regions`, `getRuntimeRegionUnlockLevel(index)`, `isRuntimeRegionUnlocked(index)`, `getRegionRealmDifficultySelection(regionId)`, `renderRegionRealmDifficultySelector(region, index)`.
- Produces: `previewRegion(index): boolean`, `renderRegionPreview(index): string`, and a revised `openRegionModal(): void`.

- [ ] **Step 1: Replace the old card-count assertions with failing pagination assertions**

Add structural checks that require the new functions and class contracts:

```js
const previewRegion = functionBody(game, 'previewRegion');
const renderRegionPreview = functionBody(game, 'renderRegionPreview');
assert.match(openRegionModal, /region-world-tabs/, 'region modal must render the ten-tab navigation');
assert.match(openRegionModal, /previewRegion\(gameState\.region\)/, 'opening must reset preview to the current region');
assert.match(previewRegion, /isRuntimeRegionUnlocked/, 'preview state must expose locked status');
assert.doesNotMatch(previewRegion, /gameState\.region\s*=/, 'previewing must not change the active region');
assert.match(renderRegionPreview, /region\.background/, 'preview must use the region background field');
assert.match(renderRegionPreview, /renderRegionRealmDifficultySelector/, 'preview must keep realm difficulty selection');
```

Extend the fake DOM so `region-list` accepts `innerHTML`, call `openRegionModal()`, then assert:

```js
assert.strictEqual((list.innerHTML.match(/class="region-world-tab/g) || []).length, 10);
assert.strictEqual((list.innerHTML.match(/class="region-world-preview/g) || []).length, 1);
assert.match(list.innerHTML, /aria-selected="true"/);
assert.strictEqual(context.gameState.region, 0, 'opening and previewing preserve the active region');
```

Add `renderRegionModalContent`, `renderRegionPreview`, and `previewRegion` to the existing `vm.runInContext(functionBody(...))` function list before `openRegionModal`.

- [ ] **Step 2: Run the focused test and confirm it fails**

Run:

```powershell
node tmp/test-region-world-ui.js
```

Expected: FAIL because `previewRegion` and `renderRegionPreview` do not exist and the renderer still creates ten cards.

- [ ] **Step 3: Implement the transient renderer**

Near the existing region modal functions, add a module-local preview index and HTML renderers:

```js
let regionPreviewIndex = 0;

function renderRegionPreview(index) {
    const regions = window.RegionWorldSystem?.regions || REGIONS;
    const region = regions[index];
    if (!region) return '';
    const unlockLevel = getRuntimeRegionUnlockLevel(index);
    const locked = !isRuntimeRegionUnlocked(index);
    const completedBosses = Array.isArray(gameState.iteration?.completedBosses)
        ? gameState.iteration.completedBosses
        : [];
    const selectedRealmId = getRegionRealmDifficultySelection(region.id);
    const realm = CULTIVATION_REALMS.find(entry => entry.id === selectedRealmId) || CULTIVATION_REALMS[0];
    const difficulty = window.RegionRealmDifficulty;
    const monsterMultiplier = difficulty ? difficulty.getMonsterMultiplier(selectedRealmId, CULTIVATION_REALMS).toFixed(2) : '1.00';
    const rewardMultiplier = difficulty ? difficulty.getRewardMultiplier(selectedRealmId, CULTIVATION_REALMS).toFixed(2) : '1.00';
    const dropTier = difficulty ? difficulty.getDropTier(selectedRealmId, CULTIVATION_REALMS) : 'mortal';
    const bossComplete = completedBosses.includes(region.id);
    return `<article class="region-world-preview${locked ? ' is-locked' : ''}">
        <div class="region-world-preview__image" role="img" aria-label="${region.name}區域圖片">
            <img class="region-world-preview__art" src="${region.background}" alt="" onerror="this.hidden=true;this.parentElement.classList.add('has-image-error')">
            <div class="region-world-preview__shade" aria-hidden="true"></div>
            <div class="region-world-preview__fallback">${region.name}</div>
            <div class="region-world-preview__heading"><span>${index + 1} / ${regions.length}</span><h3>${region.name}</h3><p>${region.theme}</p></div>
            ${locked ? `<div class="region-world-preview__lock">🔒 等級 ${unlockLevel} 解鎖</div>` : ''}
        </div>
        <div class="region-world-preview__details">
            <div class="region-world-card__meta">解鎖等級 ${unlockLevel} · 目前境界：${realm?.name || selectedRealmId} · 怪物 ×${monsterMultiplier} · 獎勵 ×${rewardMultiplier} · 掉落：${dropTier}</div>
            <div class="region-world-card__boss ${bossComplete ? 'is-complete' : 'is-pending'}">本輪首領：${bossComplete ? '已完成' : '未完成'}</div>
            ${renderRegionRealmDifficultySelector(region, index)}
            <button type="button" class="region-world-select" ${locked ? 'disabled aria-disabled="true"' : `onclick="changeRegion(${index})"`}>${locked ? `等級 ${unlockLevel} 解鎖` : '前往此區域'}</button>
        </div>
    </article>`;
}

function previewRegion(index) {
    const regions = window.RegionWorldSystem?.regions || REGIONS;
    const normalizedIndex = Number(index);
    if (!Number.isInteger(normalizedIndex) || !regions[normalizedIndex]) return false;
    regionPreviewIndex = normalizedIndex;
    const list = document.getElementById('region-list');
    if (!list) return false;
    list.innerHTML = renderRegionModalContent();
    return true;
}
```

Add `renderRegionModalContent()` to build ten full-name buttons and one preview:

```js
function renderRegionModalContent() {
    const regions = window.RegionWorldSystem?.regions || REGIONS;
    const tabs = regions.map((region, index) => {
        const locked = !isRuntimeRegionUnlocked(index);
        const current = gameState.region === index;
        const selected = regionPreviewIndex === index;
        return `<button type="button" class="region-world-tab${current ? ' is-current' : ''}${selected ? ' is-selected' : ''}${locked ? ' is-locked' : ''}" onclick="previewRegion(${index})" aria-selected="${selected}" role="tab"><span class="region-world-tab__name">${region.name}</span>${current ? '<span class="region-world-tab__current">目前</span>' : ''}${locked ? '<span aria-hidden="true">🔒</span>' : ''}</button>`;
    }).join('');
    return `<nav class="region-world-tabs" role="tablist" aria-label="區域選擇">${tabs}</nav>${renderRegionPreview(regionPreviewIndex)}`;
}
```

Replace `openRegionModal()` so it opens the modal and calls `previewRegion(gameState.region)`. Do not assign `gameState.region` anywhere in the preview functions.

- [ ] **Step 4: Run the focused test**

Run:

```powershell
node tmp/test-region-world-ui.js
```

Expected: `PASS region world UI`.

- [ ] **Step 5: Commit the renderer and test**

```powershell
git add -- js/game.js tmp/test-region-world-ui.js
git commit -m "feat: add region tab preview renderer"
```

### Task 2: Responsive Black-Gold Region Layout

**Files:**
- Modify: `css/region-world.css:1-176`
- Modify: `index.html` cache query for `css/region-world.css`
- Modify: `tmp/test-region-world-ui.js:24-45`

**Interfaces:**
- Consumes: `.region-world-tabs`, `.region-world-tab`, `.region-world-preview`, `.region-world-preview__image`, `.region-world-preview__details`.
- Produces: two desktop rows of five tabs, mobile horizontal scrolling, and distinct current/selected/locked visual states.

- [ ] **Step 1: Write failing stylesheet contract checks**

Replace the old grid assertions with:

```js
assert.match(css, /\.region-world-tabs\s*\{[^}]*grid-template-columns:\s*repeat\(5,\s*minmax\(0,\s*1fr\)\)/s);
assert.match(css, /\.region-world-tab\.is-current/, 'current region needs a distinct state');
assert.match(css, /\.region-world-tab\.is-selected/, 'previewed region needs a distinct state');
assert.match(css, /\.region-world-tab\.is-locked/, 'locked region needs a distinct state');
assert.match(css, /\.region-world-preview__image/, 'preview requires an image stage');
assert.match(css, /@media\s*\(max-width:\s*767px\)[\s\S]*?\.region-world-tabs\s*\{[^}]*overflow-x:\s*auto/s);
assert.match(css, /@media\s*\(max-width:\s*767px\)[\s\S]*?grid-auto-flow:\s*column/s);
```

- [ ] **Step 2: Run the focused test and confirm the CSS failure**

Run:

```powershell
node tmp/test-region-world-ui.js
```

Expected: FAIL because the stylesheet still defines the two-card grid.

- [ ] **Step 3: Replace card-grid styles with the approved layout**

Implement:

```css
#region-list.region-world-grid {
    min-width: 0;
    overflow-x: hidden;
    overflow-y: auto;
    padding: 2px 4px 8px;
}

.region-world-tabs {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 6px;
    margin-bottom: 12px;
}

.region-world-tab {
    min-width: 0;
    min-height: 44px;
    border: 1px solid rgba(226, 190, 102, .3);
    border-radius: 6px;
    color: #c9b98f;
    background: rgba(28, 18, 8, .9);
}

.region-world-tab.is-current { color: #9ae6b4; border-color: rgba(92, 210, 139, .72); }
.region-world-tab.is-selected { color: #ffe69a; border-color: #e4bb50; box-shadow: inset 0 -3px #e4bb50; }
.region-world-tab.is-locked { filter: saturate(.35); opacity: .7; }

.region-world-preview {
    overflow: hidden;
    border: 1px solid rgba(226, 190, 102, .36);
    border-radius: 10px;
    background: #17100b;
}

.region-world-preview__image {
    position: relative;
    min-height: 280px;
    background-color: #100b07;
    background-position: center;
    background-size: cover;
}

.region-world-preview__details { display: grid; gap: 10px; padding: 14px; }
.region-world-preview__art { width: 100%; height: 100%; object-fit: cover; }
.region-world-preview__shade { position: absolute; inset: 0; background: linear-gradient(0deg, rgba(8,5,3,.92), rgba(8,5,3,.12)); }
.region-world-preview__fallback { position: absolute; inset: 0; display: none; place-items: center; color: #b9a16a; font-size: 1.2rem; }
.region-world-preview__image.has-image-error .region-world-preview__fallback { display: grid; }
.region-world-preview__heading { position: absolute; right: 18px; bottom: 18px; left: 18px; color: #f6dda0; }
.region-world-preview__lock { position: absolute; inset: 0; display: grid; place-items: center; color: #ffe5a0; background: rgba(5, 4, 3, .48); font-weight: 700; }
```

In the mobile media query, use:

```css
.region-world-tabs {
    display: grid;
    grid-auto-flow: column;
    grid-auto-columns: minmax(126px, 42vw);
    grid-template-columns: none;
    overflow-x: auto;
    overscroll-behavior-inline: contain;
    scroll-snap-type: inline mandatory;
    padding-bottom: 6px;
}
.region-world-tab { scroll-snap-align: start; }
.region-world-preview__image { min-height: 210px; }
.region-world-preview__details { padding: 12px; }
```

Keep the existing realm-selector rules. Remove only obsolete `.region-world-card` layout rules. Increment the `css/region-world.css?v=` value in `index.html`.

- [ ] **Step 4: Run the focused test**

Run:

```powershell
node tmp/test-region-world-ui.js
```

Expected: `PASS region world UI`.

- [ ] **Step 5: Commit the responsive styling**

```powershell
git add -- css/region-world.css index.html tmp/test-region-world-ui.js
git commit -m "style: add responsive region pagination layout"
```

### Task 3: Browser Behavior and Regression Coverage

**Files:**
- Modify: `tmp/region-world-ui-browser.spec.js:52-124`
- Modify only if a defect is found: `js/game.js`, `css/region-world.css`

**Interfaces:**
- Consumes: browser globals `openRegionModal()`, `previewRegion(index)`, and existing `changeRegion(index)`.
- Produces: desktop/mobile evidence that the approved layout works without gameplay regressions.

- [ ] **Step 1: Update the browser assertions for the single-preview model**

After opening the modal, click `.region-world-tab:nth-child(2)` and collect:

```js
const ui = await page.evaluate(() => {
    const tabs = document.querySelector('.region-world-tabs');
    const preview = document.querySelector('.region-world-preview');
    const image = document.querySelector('.region-world-preview__image');
    const modal = document.querySelector('#region-modal .modal-content');
    return {
        tabCount: document.querySelectorAll('.region-world-tab').length,
        previewCount: document.querySelectorAll('.region-world-preview').length,
        selectedCount: document.querySelectorAll('.region-world-tab.is-selected').length,
        currentCount: document.querySelectorAll('.region-world-tab.is-current').length,
        selectedName: document.querySelector('.region-world-tab.is-selected .region-world-tab__name')?.textContent,
        previewName: preview?.querySelector('h3')?.textContent,
        activeRegion: window.eval('gameState.region'),
        tabColumns: getComputedStyle(tabs).gridTemplateColumns.split(' ').length,
        tabOverflowX: getComputedStyle(tabs).overflowX,
        imageHeight: image?.getBoundingClientRect().height || 0,
        modalOverflow: modal.scrollWidth > modal.clientWidth,
    };
});
```

Assert:

```js
assert.strictEqual(ui.tabCount, 10, `${viewport.name}: ten tabs`);
assert.strictEqual(ui.previewCount, 1, `${viewport.name}: one preview`);
assert.strictEqual(ui.selectedCount, 1, `${viewport.name}: one selected tab`);
assert.strictEqual(ui.currentCount, 1, `${viewport.name}: one current region`);
assert.strictEqual(ui.selectedName, '玄石洞窟', `${viewport.name}: selected region name`);
assert.strictEqual(ui.previewName, '玄石洞窟', `${viewport.name}: preview follows tab`);
assert.strictEqual(ui.activeRegion, 0, `${viewport.name}: preview must not change active region`);
assert.ok(ui.imageHeight >= (viewport.name === 'desktop' ? 280 : 200), `${viewport.name}: image stage height`);
assert.strictEqual(ui.modalOverflow, false, `${viewport.name}: modal horizontal overflow`);
if (viewport.name === 'desktop') assert.strictEqual(ui.tabColumns, 5, 'desktop: five columns');
if (viewport.name === 'mobile') assert.strictEqual(ui.tabOverflowX, 'auto', 'mobile: tabs scroll horizontally');
```

Also lower the player level, preview the second region, and verify its CTA is disabled with text matching `等級 N 解鎖`.

Finally, force the preview image to a missing URL, wait for its `error` event, and assert `.region-world-preview__image.has-image-error` is present and `.region-world-preview__fallback` is visible.

- [ ] **Step 2: Run the browser test**

Run:

```powershell
node tmp/region-world-ui-browser.spec.js
```

Expected: `PASS region world UI browser` with desktop and mobile result objects, zero page errors, zero unexpected request failures, and no modal overflow.

- [ ] **Step 3: Fix only defects exposed by the browser assertions**

If a failure occurs, change only the selector, renderer, or CSS rule directly responsible. Do not alter region data, unlock formulas, battle state, or save fields.

- [ ] **Step 4: Run the complete relevant regression set**

Run:

```powershell
node tmp/test-region-world-ui.js
node tmp/region-world-ui-browser.spec.js
node tmp/run-region-world-phase-one-regression.js
node tmp/region-world-phase-one-browser.spec.js
```

Expected:

```text
PASS region world UI
PASS region world UI browser
PASS 44/44
PASS region world phase one browser
```

- [ ] **Step 5: Commit browser coverage and any minimal fixes**

```powershell
git add -- tmp/region-world-ui-browser.spec.js js/game.js css/region-world.css
git commit -m "test: verify region pagination in browser"
```

## Final Review Checklist

- [ ] The modal shows ten complete region names and only one detail preview.
- [ ] Desktop tabs form two rows of five; mobile tabs scroll horizontally.
- [ ] Current, selected, and locked states are visually distinct.
- [ ] The selected region image comes from `region.background`.
- [ ] Locked regions can be previewed but not entered.
- [ ] A preview click never changes `gameState.region`.
- [ ] Reopening resets the preview to the current region.
- [ ] Realm difficulty remains selectable through the existing handler.
- [ ] No new save fields or duplicated unlock calculations were introduced.
- [ ] All four focused and regression commands pass.
