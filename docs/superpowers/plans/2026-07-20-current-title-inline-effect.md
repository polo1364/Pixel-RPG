# Current Title Inline Effect Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Display the primary title's formatted bonus beside its name in the main screen's left-column current-title badge.

**Architecture:** Keep `TITLES_DATA` and `formatTitleBonusList()` as the only data/format sources. Add one effect node to the existing badge and update it in the existing `updateUI()` title branch.

**Tech Stack:** Vanilla HTML/CSS/JavaScript, Node `assert`/`vm` UI tests, existing browser QA.

## Global Constraints

- Modify only the main screen left-column `#current-title-badge`; do not alter the title management modal.
- Show title name and its own bonus on the same flex row; allow wrapping on narrow screens.
- Do not change title values or display total/set bonuses.
- Preserve unrelated dirty-workspace changes, create backups, and do not commit.

---

### Task 1: Render the Current Title Effect Inline

**Files:**
- Modify: `index.html:144-147`
- Modify: `js/game.js:2376`
- Modify: `css/game-ui.css`
- Modify: `tmp/test-title-loadout-ui.js`

**Interfaces:**
- Consumes: `TITLES_DATA[primaryTitleId].bonus` and `formatTitleBonusList(bonus)`.
- Produces: `#current-title-effect`, updated together with `#current-title-name` by `updateUI()`.

- [ ] **Step 1: Back up all existing files**

```powershell
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
Copy-Item index.html "index.html.$stamp.bak"
Copy-Item js/game.js "js/game.js.$stamp.bak"
Copy-Item css/game-ui.css "css/game-ui.css.$stamp.bak"
Copy-Item tmp/test-title-loadout-ui.js "tmp/test-title-loadout-ui.js.$stamp.bak"
```

- [ ] **Step 2: Add a failing UI contract test**

Extend `tmp/test-title-loadout-ui.js` to assert that `index.html` contains `id="current-title-effect"`, and that the extracted `updateUI()` title branch assigns:

```js
currentTitleEffect.textContent = formatTitleBonusList(titleData.bonus);
```

Also assert that missing/invalid primary title hides the badge and clears the effect text.

- [ ] **Step 3: Run RED**

Run: `node tmp/test-title-loadout-ui.js`

Expected: FAIL because `#current-title-effect` does not exist.

- [ ] **Step 4: Implement the minimal display**

Change the badge body to:

```html
<div class="current-title-line">
  <div id="current-title-name">無</div>
  <div id="current-title-effect"></div>
</div>
```

In `updateUI()`, obtain the effect node and set it from `formatTitleBonusList(titleData.bonus)` whenever the primary title is valid. Clear both name/effect before hiding invalid or empty state.

Add scoped CSS:

```css
.current-title-line{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap;min-width:0}
#current-title-effect{color:#85d5b0;font-size:.78rem;line-height:1.35;overflow-wrap:anywhere}
```

- [ ] **Step 5: Run GREEN and regression checks**

```powershell
node tmp/test-title-loadout-ui.js
node tmp/test-title-loadout-data.js
node tmp/test-title-loadout-migration.js
node --check js/game.js
git diff --check -- index.html js/game.js css/game-ui.css tmp/test-title-loadout-ui.js
```

Expected: all title tests and syntax pass; only documented pre-existing unrelated whitespace may remain.

- [ ] **Step 6: Verify desktop and mobile visually**

Use the actual local app at desktop `1280×800` and mobile `390×844`. Equip a title with a known bonus, confirm name/effect share one row when space permits, narrow screens wrap without horizontal overflow, and save screenshots under `tmp/`.
