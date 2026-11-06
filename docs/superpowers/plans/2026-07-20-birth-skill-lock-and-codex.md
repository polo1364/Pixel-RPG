# Birth Skill Lock and Skill Codex Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Lock the three birth-selected skills permanently after character creation while retaining a read-only loadout view and adding a complete skill codex to the game guide.

**Architecture:** Keep `player.skills` as the single source of truth and keep the existing creation selector as the only writer. Convert the in-game management modal into a renderer that reads the saved loadout without draft mutation, block the legacy reset item path, and render the guide codex directly from `SharedSkillSystem.catalog` so skill data is not duplicated.

**Tech Stack:** Vanilla JavaScript, HTML, CSS, Node `assert`/`vm` contract tests, existing browser QA scripts.

## Global Constraints

- Existing saves retain their current normalized skills and those skills become permanent.
- Do not add a parallel `birthSkills` field.
- Do not change skill balance, count, resonance points, combat reads, or creation randomization.
- The in-game skill configuration modal remains available but read-only.
- The guide lists every shared active and passive skill from the existing catalog.
- Desktop and mobile layouts must remain usable.
- Work directly in the current dirty workspace, preserve unrelated changes, create backups before editing existing files, and do not commit.

---

### Task 1: Convert In-Game Skill Configuration to Read-Only

**Files:**
- Modify: `index.html:1468`
- Modify: `js/game.js:1026-1038`
- Modify: `css/game-ui.css:893-895`
- Test: `tmp/test-shared-skill-management-ui.js`

**Interfaces:**
- Consumes: `SharedSkillSystem.normalizeSelection(selection)`, `getScaledSkill(id, level)`, and `getRank(level)`.
- Produces: `openSkillSelectionModal(): boolean`, `renderManagedSkillSelection(): void`, and `closeSkillSelectionModal(): void`; none may write `gameState.player.skills`.

- [ ] **Step 1: Back up every existing file before editing**

Run:

```powershell
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
Copy-Item index.html "index.html.$stamp.bak"
Copy-Item js/game.js "js/game.js.$stamp.bak"
Copy-Item css/game-ui.css "css/game-ui.css.$stamp.bak"
Copy-Item tmp/test-shared-skill-management-ui.js "tmp/test-shared-skill-management-ui.js.$stamp.bak"
```

Expected: four timestamped backup files exist.

- [ ] **Step 2: Rewrite the management test to specify read-only behavior**

Replace mutation assertions with these assertions:

```js
const originalSkills = context.gameState.player.skills.slice();
assert.strictEqual(context.openSkillSelectionModal(), true);
assert(elements['skill-management-slots'].innerHTML.includes('出生技能永久鎖定'));
assert(!elements['skill-management-slots'].innerHTML.includes('onclick="removeManagedSkill'));
assert(!elements['skill-modal-cards'].innerHTML.includes('onclick="selectManagedSkill'));
assert.strictEqual(typeof context.confirmSkillSelection, 'function');
assert.strictEqual(context.confirmSkillSelection(), false);
assert.deepStrictEqual(Array.from(context.gameState.player.skills), originalSkills);
assert.strictEqual(saves, 0);
```

Also assert that `index.html` contains one close button but no management randomize or confirm button.

- [ ] **Step 3: Run the test and verify RED**

Run: `node tmp/test-shared-skill-management-ui.js`

Expected: FAIL because the modal still renders mutation controls or `confirmSkillSelection()` changes `player.skills`.

- [ ] **Step 4: Implement the minimal read-only modal**

In `index.html`, change the subtitle to `出生時選定，建立角色後永久鎖定`, remove the randomize toolbar button, replace the confirmation action with a single `關閉` button, and keep the slot/catalog containers.

In the marked `shared-skill-management` block:

```js
function renderManagedSkillSelection() {
  const system = getManagedSkillSystem();
  if (!system) return;
  const level = getManagedSkillLevel();
  const selected = Array.from(system.normalizeSelection(gameState.player.skills || []));
  const rank = system.getRank(level);
  const slots = document.getElementById('skill-management-slots');
  const catalog = document.getElementById('skill-modal-cards');
  const count = document.getElementById('skill-management-count');
  if (count) count.textContent = `出生技能永久鎖定 · ${selected.length} / 3`;
  if (slots) slots.innerHTML = [0, 1, 2].map(index => {
    const skill = selected[index] ? system.getScaledSkill(selected[index], level) : null;
    return `<article class="skill-management-slot is-readonly"><div class="skill-management-slot-index">${index + 1}</div><div class="skill-management-slot-copy">${skill ? `<div class="skill-management-slot-heading"><strong>${escapeSkillSelectionText(skill.name)}</strong><span>${skill.type === 'active' ? '主動技能' : '被動技能'} · ${rank} 階</span></div><p>${escapeSkillSelectionText(skill.description)}</p>` : '<strong>尚未配置</strong>'}</div></article>`;
  }).join('');
  if (catalog) catalog.innerHTML = system.catalog.map(definition => {
    const skill = system.getScaledSkill(definition.id, level);
    const isSelected = selected.includes(definition.id);
    return `<article class="skill-management-card is-readonly ${isSelected ? 'is-selected' : ''}"><span><strong>${escapeSkillSelectionText(skill.name)}</strong><em>${skill.type === 'active' ? '主動' : '被動'}</em></span><p>${escapeSkillSelectionText(skill.description)}</p>${skill.type === 'active' ? `<small>冷卻 ${skill.cooldown} 次出手</small>` : '<small>常駐被動</small>'}</article>`;
  }).join('');
}

function confirmSkillSelection() {
  addLog('系統', '出生技能永久鎖定，無法變更');
  return false;
}
```

Delete draft state and mutators (`selectedManagedSkills`, `lockedManagedSkillSlots`, `selectManagedSkill`, `toggleManagedSkillLock`, `removeManagedSkill`, and `randomizeManagedSkills`) from the marked block. `openSkillSelectionModal()` must normalize only for rendering and must not block viewing during battle.

Add `.is-readonly` styling using the existing card colors and remove pointer/hover affordances. Preserve the current mobile one-column media rule.

- [ ] **Step 5: Run focused tests and verify GREEN**

Run:

```powershell
node tmp/test-shared-skill-management-ui.js
node tmp/test-build-resonance.js
node --check js/game.js
```

Expected: all commands exit 0; the management test reports PASS and resonance still reads the same locked skills.

---

### Task 2: Block the Legacy Skill Reset Route

**Files:**
- Modify: `js/game.js:2773,4360-4410`
- Create: `tmp/test-birth-skill-lock.js`

**Interfaces:**
- Consumes: existing inventory item dispatch and `addLog(type, message)`.
- Produces: using a legacy `subType: 'skill_reset'` item leaves `player.skills` and `player.skill` unchanged and reports `出生技能無法重置`.

- [ ] **Step 1: Write a source-level failing contract test**

Create `tmp/test-birth-skill-lock.js` with assertions that the reset branch contains no assignments clearing skills and that new reset scrolls are no longer sold:

```js
const assert = require('assert');
const fs = require('fs');
const source = fs.readFileSync('js/game.js', 'utf8');
const resetBranch = source.match(/else if\(item\.subType === 'skill_reset'\)([\s\S]*?)else if\(item\.subType === 'bag_expand'\)/);
assert(resetBranch, 'legacy skill reset branch must remain handled');
assert(!/player\.skills\s*=\s*\[\]/.test(resetBranch[1]));
assert(!/player\.skill\s*=\s*null/.test(resetBranch[1]));
assert(resetBranch[1].includes('出生技能無法重置'));
assert(!source.includes("buySpecialItem('skill_reset')"));
console.log('birth skill lock: PASS');
```

- [ ] **Step 2: Run the test and verify RED**

Run: `node tmp/test-birth-skill-lock.js`

Expected: FAIL because the current branch clears both skill fields and the shop still sells the scroll.

- [ ] **Step 3: Implement the lock at the reset boundary**

Change the reset branch to:

```js
} else if (item.subType === 'skill_reset') {
  addLog('系統', '出生技能無法重置');
```

Remove the skill reset product card and its `buySpecialItem` case so players cannot purchase a knowingly unusable item. Preserve handling for already-owned legacy items and every unrelated consumable.

- [ ] **Step 4: Run focused tests and verify GREEN**

Run:

```powershell
node tmp/test-birth-skill-lock.js
node tmp/test-shared-skill-management-ui.js
node --check js/game.js
```

Expected: all commands exit 0 and skill configuration remains unchanged.

---

### Task 3: Add the Complete Skill Codex to Game Guide

**Files:**
- Modify: `index.html:619-1406`
- Modify: `js/game.js:4414`
- Modify: `css/game-ui.css`
- Create: `tmp/test-skill-codex.js`

**Interfaces:**
- Consumes: `SharedSkillSystem.catalog`, `getScaledSkill(id, level)`, `getRank(level)`, and `escapeSkillSelectionText(value)`.
- Produces: `renderSkillCodex(): void`; fills `#skill-codex-active` and `#skill-codex-passive` from the full catalog.

- [ ] **Step 1: Write the failing codex contract test**

Create `tmp/test-skill-codex.js` that extracts the renderer from `js/game.js`, supplies a 48-entry fake catalog, invokes it, and asserts:

```js
assert(html.includes('data-tab="skills"'));
assert(html.includes('id="panel-skills"'));
assert.strictEqual(activeCards, catalog.filter(skill => skill.type === 'active').length);
assert.strictEqual(passiveCards, catalog.filter(skill => skill.type === 'passive').length);
assert(activeHtml.includes('冷卻 3 次出手'));
assert(passiveHtml.includes('被動'));
```

Also assert the renderer escapes catalog text before assigning `innerHTML`.

- [ ] **Step 2: Run the test and verify RED**

Run: `node tmp/test-skill-codex.js`

Expected: FAIL because the skills tab, panel, and renderer do not exist.

- [ ] **Step 3: Add the guide tab and empty semantic containers**

Add a tab beside the existing guide tabs:

```html
<button class="modal-tab how-to-play-tab" onclick="switchHowToPlayTab('skills')" data-tab="skills">技能圖鑑</button>
```

Add `#panel-skills` with introductory copy explaining that birth skills are permanent, plus `#skill-codex-active` and `#skill-codex-passive` sections.

- [ ] **Step 4: Render the catalog from the existing system**

Add:

```js
function renderSkillCodex() {
  const system = window.SharedSkillSystem;
  if (!system || !Array.isArray(system.catalog)) return false;
  const level = Math.max(1, Number(gameState?.player?.level) || 1);
  const render = type => system.catalog
    .filter(definition => definition.type === type)
    .map(definition => {
      const skill = system.getScaledSkill(definition.id, level);
      return `<article class="skill-codex-card"><h4>${escapeSkillSelectionText(skill.name)}</h4><p>${escapeSkillSelectionText(skill.description)}</p>${type === 'active' ? `<small>冷卻 ${Number(skill.cooldown) || 0} 次出手</small>` : '<small>被動</small>'}</article>`;
    }).join('');
  document.getElementById('skill-codex-active').innerHTML = render('active');
  document.getElementById('skill-codex-passive').innerHTML = render('passive');
  return true;
}
```

Call `renderSkillCodex()` from `openHowToPlay()` and when switching to the skills tab. Use responsive grid CSS (`repeat(auto-fit,minmax(240px,1fr))`, one column below 720px) within the existing guide body scroll owner.

- [ ] **Step 5: Run focused tests and verify GREEN**

Run:

```powershell
node tmp/test-skill-codex.js
node tmp/test-shared-skill-management-ui.js
node --check js/game.js
git diff --check -- index.html js/game.js css/game-ui.css tmp/test-skill-codex.js
```

Expected: all tests and checks exit 0.

---

### Task 4: Browser and Regression Verification

**Files:**
- Modify if needed: `tmp/qa-shared-skill-browser.js`
- Verify only: `index.html`, `js/game.js`, `css/game-ui.css`

**Interfaces:**
- Consumes: completed read-only modal, reset guard, and skill codex.
- Produces: screenshots and assertions demonstrating desktop/mobile usability and immutable skills.

- [ ] **Step 1: Extend browser QA before any production adjustment**

Add assertions that capture `gameState.player.skills`, open the in-game skill modal, verify there are no mutation controls, close it, and confirm the array is unchanged. Open the guide skills tab and assert rendered card count equals `SharedSkillSystem.catalog.length`.

- [ ] **Step 2: Run browser QA at desktop and mobile sizes**

Run: `node tmp/qa-shared-skill-browser.js`. Configure the script's two viewport checks to use 1280×800 and 390×844.

Expected: no horizontal overflow, modal close button remains reachable, guide cards render, and screenshots are saved under `tmp/`.

- [ ] **Step 3: Run the complete relevant regression set**

Run:

```powershell
node tmp/test-birth-skill-lock.js
node tmp/test-skill-codex.js
node tmp/test-shared-skill-management-ui.js
node tmp/test-build-resonance.js
node tmp/test-build-runtime.js
node tmp/test-build-ui.js
node --check js/game.js
git diff --check -- index.html js/game.js css/game-ui.css tmp/test-birth-skill-lock.js tmp/test-skill-codex.js tmp/test-shared-skill-management-ui.js
```

Expected: every command exits 0; no whitespace errors; resonance points remain based on the locked birth skills.

- [ ] **Step 4: Review the final diff for scope**

Run:

```powershell
git diff -- index.html js/game.js css/game-ui.css tmp/test-birth-skill-lock.js tmp/test-skill-codex.js tmp/test-shared-skill-management-ui.js
```

Expected: only read-only skill UI, reset blocking, skill codex, responsive styles, and corresponding tests changed. Do not stage or commit.
