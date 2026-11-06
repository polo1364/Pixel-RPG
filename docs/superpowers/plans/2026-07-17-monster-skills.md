# Monster Skills Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add themed fixed and randomly selected monster skills to region, dungeon, and five-element battles without changing the existing ATB turn order.

**Architecture:** Create one isolated `MonsterSkillSystem` module containing catalogs, loadout selection, runtime state, decision logic, and pure effect resolution. Keep DOM rendering and mutation of the current battle variables in `game.js`, where the existing ATB loop already owns player/enemy HP. Persist only the active encounter runtime and rebuild catalog references from skill IDs on load.

**Tech Stack:** Browser JavaScript, Node `assert`/`vm` tests, existing HTML/CSS, Chrome CDP browser QA.

## Global Constraints

- Normal and elite monsters always use one fixed monster-specific skill.
- Region bosses draw 2-3 skills from eight monster-specific candidates.
- Special bosses draw 3-5 skills from twelve monster-specific candidates.
- Dungeon monsters draw 1-3 skills according to difficulty; five-element monsters draw 1-3 according to rank.
- Multi-skill loadouts are selected once per encounter, contain no duplicates, and survive save reloads.
- Enemy actions occur only when the existing enemy ATB gauge reaches 100%.
- Skill decisions use conditions plus weighted random selection; unavailable skills fall back to normal attack.
- Shared effect templates may be reused, but all displayed names, copy, visuals, values, and conditions remain monster-specific and Chinese.
- Control chaining, percentage-health damage, healing, revival, and damage-over-time use the caps in the approved design.
- Preserve existing monster affixes, elements, rewards, auto battle, character skills, and alternating combat log behavior.

---

## File Map

- Create `js/monster-skills.js`: catalogs, validation, loadout selection, runtime creation, AI choice, cooldown advancement, and pure effect command resolution.
- Modify `index.html`: load `monster-skills.js` immediately after `game.js` and add the enemy skill tray under the enemy health bar.
- Modify `js/game.js`: attach loadouts to every enemy source, apply skill commands inside the enemy ATB action, persist encounter runtime, and clear it at battle end.
- Modify `css/xuanyuan-theme.css`: enemy skill tray, revealed/hidden states, cooldowns, passive borders, charge warning, responsive tooltip placement.
- Create `tmp/test-monster-skill-catalog.js`: catalog completeness, IDs, Chinese copy, counts, and fixed skill contracts.
- Create `tmp/test-monster-skill-selection.js`: deterministic selection and category-limit tests.
- Create `tmp/test-monster-skill-runtime.js`: conditions, cooldowns, no-repeat choice, effect commands, caps, and cleanup.
- Create `tmp/test-monster-skill-game-wiring.js`: static integration contracts for all enemy entry points and save migration.
- Create `tmp/test-monster-skill-ui.js`: markup/CSS contracts.
- Create `tmp/qa-monster-skills-browser.js`: desktop/mobile browser verification with scripted encounters.

### Task 1: Core Catalog Contract and Loadout Selection

**Files:**
- Create: `js/monster-skills.js`
- Create: `tmp/test-monster-skill-catalog.js`
- Create: `tmp/test-monster-skill-selection.js`

**Interfaces:**
- Produces: `window.MonsterSkillSystem.catalogs`, `getMonsterDefinition(name)`, `createLoadout(enemy, context, rng)`, `validateCatalogs()`.
- `createLoadout` returns `{ monsterName, skillIds, revealedSkillIds, selectedAt }`.

- [ ] **Step 1: Write the failing catalog test**

Load `js/monster-skills.js` with `vm`, assert the system exists, and assert exact roster contracts:

```js
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const source = fs.readFileSync('js/monster-skills.js', 'utf8');
const context = { window: {} };
vm.createContext(context);
vm.runInContext(source, context);
const system = context.window.MonsterSkillSystem;
assert.ok(system);
assert.deepStrictEqual(JSON.parse(JSON.stringify(system.validateCatalogs())), { valid:true, errors:[] });
assert.strictEqual(system.catalogs.region.normal.length, 32);
assert.strictEqual(system.catalogs.region.elite.length, 16);
assert.strictEqual(system.catalogs.region.boss.length, 4);
assert.strictEqual(system.catalogs.region.specialBoss.length, 4);
assert.strictEqual(system.catalogs.dungeon.length, 25);
assert.strictEqual(system.catalogs.fiveElement.length, 20);
assert.strictEqual(system.getMonsterDefinition('小靈蟲').fixedSkillId, 'spirit-slime-spit');
assert.strictEqual(system.getMonsterDefinition('守山靈獸').skillPool.length, 8);
assert.strictEqual(system.getMonsterDefinition('狂暴魔尊').skillPool.length, 12);
console.log('PASS: monster skill catalog contracts');
```

- [ ] **Step 2: Run the catalog test and verify RED**

Run: `node tmp/test-monster-skill-catalog.js`

Expected: FAIL because `js/monster-skills.js` does not exist.

- [ ] **Step 3: Write the failing deterministic selection test**

```js
const boss = system.createLoadout({ name:'守山靈獸', isBoss:true }, {}, () => 0);
assert.strictEqual(boss.skillIds.length, 2);
assert.strictEqual(new Set(boss.skillIds).size, boss.skillIds.length);
assert.ok(boss.skillIds.some(id => system.getSkill(id).tags.includes('attack')));
const special = system.createLoadout({ name:'狂暴魔尊', isBoss:true, isSpecialBoss:true }, {}, () => 0.999);
assert.strictEqual(special.skillIds.length, 5);
assert.ok(special.skillIds.filter(id => system.getSkill(id).tags.includes('control')).length <= 2);
assert.ok(special.skillIds.filter(id => system.getSkill(id).tags.includes('healing')).length <= 1);
assert.deepStrictEqual(
  Array.from(system.createLoadout({ name:'小靈蟲' }, {}, () => 0.5).skillIds),
  ['spirit-slime-spit']
);
```

- [ ] **Step 4: Implement the catalog schema and selector**

Use this public shape and include every monster and skill named in the approved design document:

```js
(function () {
  'use strict';
  const skills = Object.create(null);
  const definitions = Object.create(null);
  function addSkill(skill) { skills[skill.id] = Object.freeze(skill); }
  function addMonster(definition) { definitions[definition.name] = Object.freeze(definition); }
  function getSkill(id) { return skills[id] || null; }
  function getMonsterDefinition(name) { return definitions[name] || null; }
  function createLoadout(enemy, context, rng = Math.random) {
    const definition = getMonsterDefinition(enemy.baseName || enemy.name);
    if (!definition) return { monsterName:enemy.name, skillIds:[], revealedSkillIds:[], selectedAt:Date.now() };
    if (definition.fixedSkillId) return { monsterName:definition.name, skillIds:[definition.fixedSkillId], revealedSkillIds:[], selectedAt:Date.now() };
    const count = selectCount(definition.selection, context, rng);
    const skillIds = selectConstrainedSkills(definition.skillPool, count, definition.selection, rng);
    return { monsterName:definition.name, skillIds, revealedSkillIds:[], selectedAt:Date.now() };
  }
  window.MonsterSkillSystem = Object.freeze({ catalogs, getSkill, getMonsterDefinition, createLoadout, validateCatalogs });
})();
```

All IDs use lowercase kebab-case. Every skill record contains `id`, Chinese `name`, Chinese `description`, `icon`, `template`, `power`, positive integer `cooldown`, positive `weight`, `tags`, and `conditions`.

- [ ] **Step 5: Run core tests and verify GREEN**

Run: `node tmp/test-monster-skill-catalog.js; node tmp/test-monster-skill-selection.js`

Expected: both print `PASS`.

- [ ] **Step 6: Commit the core**

```powershell
git add js/monster-skills.js tmp/test-monster-skill-catalog.js tmp/test-monster-skill-selection.js
git commit -m "feat: add monster skill catalogs and loadout selection"
```

### Task 2: Runtime, AI Choice, and Pure Effect Commands

**Files:**
- Modify: `js/monster-skills.js`
- Create: `tmp/test-monster-skill-runtime.js`

**Interfaces:**
- Consumes: skill IDs produced by `createLoadout`.
- Produces: `createRuntime(loadout)`, `chooseAction(runtime, context, rng)`, `resolveSkill(runtime, skillId, context, rng)`, `finishEnemyAction(runtime, skillId)`, `clearRuntime(enemy)`.
- `resolveSkill` returns `{ skillId, skillName, logParts, commands }`; commands never touch the DOM or global game state.

- [ ] **Step 1: Write failing runtime tests**

```js
const runtime = system.createRuntime({ monsterName:'守山靈獸', skillIds:['mountain-earthquake','mountain-heal'], revealedSkillIds:[] });
assert.deepStrictEqual(JSON.parse(JSON.stringify(runtime.cooldowns)), { 'mountain-earthquake':0, 'mountain-heal':0 });
assert.strictEqual(system.chooseAction(runtime, { enemyHp:900, enemyMaxHp:1000, playerBuffs:[] }, () => 0).skillId, 'mountain-earthquake');
system.finishEnemyAction(runtime, 'mountain-earthquake');
assert.ok(runtime.cooldowns['mountain-earthquake'] > 0);
assert.notStrictEqual(system.chooseAction(runtime, { enemyHp:900, enemyMaxHp:1000, playerBuffs:[] }, () => 0).skillId, 'mountain-earthquake');
assert.strictEqual(system.chooseAction(runtime, { enemyHp:250, enemyMaxHp:1000, playerBuffs:[] }, () => 0.999).skillId, 'mountain-heal');
const result = system.resolveSkill(runtime, 'mountain-earthquake', { enemyAtk:100, playerMaxHp:1000 }, () => 0);
assert.ok(result.commands.some(command => command.type === 'damage'));
assert.ok(result.commands.some(command => command.type === 'gaugeModifier'));
```

- [ ] **Step 2: Run runtime test and verify RED**

Run: `node tmp/test-monster-skill-runtime.js`

Expected: FAIL because `createRuntime` is not exported.

- [ ] **Step 3: Implement runtime and weighted decision functions**

```js
function createRuntime(loadout) {
  return {
    monsterName:loadout.monsterName,
    skillIds:loadout.skillIds.slice(),
    revealedSkillIds:(loadout.revealedSkillIds || []).slice(),
    cooldowns:Object.fromEntries(loadout.skillIds.map(id => [id, 0])),
    uses:Object.create(null),
    lastSkillId:null,
    controlResistance:0,
    charging:null,
    passives:Object.create(null)
  };
}
function chooseAction(runtime, context, rng = Math.random) {
  const candidates = runtime.skillIds.map(getSkill).filter(Boolean).filter(skill => isSkillAvailable(skill, runtime, context));
  const withoutRepeat = candidates.filter(skill => skill.id !== runtime.lastSkillId);
  const pool = withoutRepeat.length ? withoutRepeat : candidates;
  if (!pool.length) return { type:'normalAttack', skillId:null };
  return { type:'skill', skillId:weightedPick(pool, skill => effectiveWeight(skill, context), rng).id };
}
```

Implement one resolver per approved template and return commands from this closed vocabulary: `damage`, `healEnemy`, `enemyShield`, `playerDebuff`, `enemyBuff`, `gaugeModifier`, `dispelPlayer`, `cleanseEnemy`, `dotPlayer`, `counterStance`, `revive`, `charge`, `summonDecoy`, `copyPreviousSkill`.

- [ ] **Step 4: Add cap and immunity tests**

Assert percentage-health damage respects `min(raw, playerMaxHp * 0.22, enemyAtk * 6)`, healing skills respect `maxUsesPerBattle`, revival fires once, DOT stacks stop at two, and control resistance prevents consecutive hard control.

- [ ] **Step 5: Run runtime tests and verify GREEN**

Run: `node tmp/test-monster-skill-runtime.js`

Expected: `PASS: monster skill runtime and effect commands`.

- [ ] **Step 6: Commit runtime behavior**

```powershell
git add js/monster-skills.js tmp/test-monster-skill-runtime.js
git commit -m "feat: add monster skill runtime and decision engine"
```

### Task 3: Wire Skills Into Every Enemy Source

**Files:**
- Modify: `index.html:2627-2637`
- Modify: `js/game.js:1155-1210`
- Modify: `js/game.js:1729`
- Modify: `js/game.js:2560-2730`
- Modify: `js/game.js:4582-4700`
- Create: `tmp/test-monster-skill-game-wiring.js`

**Interfaces:**
- Consumes: `MonsterSkillSystem.createLoadout` and `createRuntime`.
- Produces: `attachMonsterSkills(enemy, context)` in `game.js`; every battle-bound enemy receives `enemy.skillLoadout` and `enemy.skillRuntime`.

- [ ] **Step 1: Write a failing static wiring test**

Read `index.html` and `js/game.js`; assert `monster-skills.js` loads after `game.js`, `attachMonsterSkills` exists, and calls occur in `generateEnemy`, normal dungeon creation, five-element challenge creation, and endless enemy creation. Time-cycle and tribulation encounters remain unchanged because they are outside the approved monster catalog.

- [ ] **Step 2: Run wiring test and verify RED**

Run: `node tmp/test-monster-skill-game-wiring.js`

Expected: FAIL because the script and attachment helper are absent.

- [ ] **Step 3: Add the script and attachment helper**

```html
<script src="js/game.js?v=monster-skills-20260717a"></script>
<script src="js/monster-skills.js?v=monster-skills-20260717a"></script>
```

```js
function attachMonsterSkills(enemy, context = {}) {
  const system = window.MonsterSkillSystem;
  if (!system || !enemy) return enemy;
  const saved = gameState.activeEncounter?.enemySkillRuntime;
  if (saved && saved.monsterName === (enemy.baseName || enemy.name)) {
    enemy.skillRuntime = system.restoreRuntime(saved);
    enemy.skillLoadout = { monsterName:saved.monsterName, skillIds:saved.skillIds.slice(), revealedSkillIds:saved.revealedSkillIds.slice() };
  } else {
    enemy.skillLoadout = system.createLoadout(enemy, context, Math.random);
    enemy.skillRuntime = system.createRuntime(enemy.skillLoadout);
  }
  return enemy;
}
```

Call the helper after each enemy has its final base name, type flags, stats, and element, but before calling `battle(enemy, ...)`. Context includes `source`, `region`, `difficulty`, `fiveElement`, and `fiveElementRank` when applicable.

- [ ] **Step 4: Run wiring test and existing enemy integrity tests**

Run: `node tmp/test-monster-skill-game-wiring.js; node tmp/test-class-ultimate-game-wiring.js; node tmp/test-shared-skill-active-combat.js`

Expected: all pass.

- [ ] **Step 5: Commit enemy-source integration**

```powershell
git add index.html js/game.js tmp/test-monster-skill-game-wiring.js
git commit -m "feat: attach skills to all battle enemies"
```

### Task 4: Execute Enemy Skills in the ATB Battle Loop

**Files:**
- Modify: `js/game.js:1217-1390`
- Modify: `tmp/test-monster-skill-game-wiring.js`
- Create: `tmp/test-monster-skill-simulation.js`

**Interfaces:**
- Consumes: pure command results from `MonsterSkillSystem.resolveSkill`.
- Produces: `applyMonsterSkillCommands(result, battleContext)` and `performEnemyAction(enemy, battleContext)`.
- Extends: `battle(enemy, customVictoryCallback = null, customDefeatCallback = null, battleOptions = {})`; `battleOptions.initialAtbState` restores an interrupted encounter and defaults to `{ player:0, enemy:0 }`.

- [ ] **Step 1: Write failing alternating-turn simulation tests**

Build a deterministic ATB simulation with enemy speed reaching 100 first and assert exactly one enemy action is emitted, player HP changes once, runtime cooldown advances once, and no action occurs while the gauge is below 100. Also assert a supplied `initialAtbState` is copied rather than reset or mutated by reference.

- [ ] **Step 2: Run simulation and verify RED**

Run: `node tmp/test-monster-skill-simulation.js`

Expected: FAIL because `performEnemyAction` is absent.

- [ ] **Step 3: Extract and replace the existing enemy attack branch**

```js
function performEnemyAction(enemy, context) {
  const system = window.MonsterSkillSystem;
  const runtime = enemy.skillRuntime;
  const choice = system && runtime ? system.chooseAction(runtime, buildMonsterSkillContext(enemy, context), Math.random) : { type:'normalAttack' };
  if (choice.type !== 'skill') return performEnemyNormalAttack(enemy, context);
  const result = system.resolveSkill(runtime, choice.skillId, buildMonsterSkillContext(enemy, context), Math.random);
  applyMonsterSkillCommands(result, { enemy, runtime, ...context });
  system.finishEnemyAction(runtime, choice.skillId);
  persistActiveEncounter(enemy);
  addLog('戰鬥', `第 ${context.round} 回合　${enemy.baseName || enemy.name}施展「${result.skillName}」${result.logParts.join('，')}`);
  return result;
}
```

Keep all existing affix, elemental, reflect, shield, survival, companion, pet, and defeat processing around the extracted normal attack. Commands mutate only through the provided battle context references so `enemyHp` and `playerHp` remain the battle loop's source of truth.

- [ ] **Step 4: Add command integration assertions**

Test damage, enemy heal, shield absorption, player debuff expiration, gauge modification, DOT cap, charge telegraph/resolve, revive-once, and fallback normal attack.

- [ ] **Step 5: Run focused and regression tests**

Run: `node tmp/test-monster-skill-simulation.js; node tmp/test-shared-skill-active-combat.js; node tmp/test-class-ultimate-simulation.js; node tmp/test-class-mechanic-events.js`

Expected: all pass with one action per full gauge.

- [ ] **Step 6: Commit battle execution**

```powershell
git add js/game.js tmp/test-monster-skill-simulation.js tmp/test-monster-skill-game-wiring.js
git commit -m "feat: execute monster skills through enemy ATB actions"
```

### Task 5: Save Migration and Encounter Persistence

**Files:**
- Modify: `js/game.js:773-840`
- Modify: `js/save-enhance.js`
- Create: `tmp/test-monster-skill-save-migration.js`

**Interfaces:**
- Produces: `gameState.activeEncounter = null | { enemySnapshot, enemySkillRuntime, atbState, savedAt }` and `resumeActiveEncounter()`.
- Consumes: `MonsterSkillSystem.serializeRuntime` and `restoreRuntime`.

- [ ] **Step 1: Write failing migration tests**

Test an old save without `activeEncounter`, a current save with an active boss, malformed skill IDs, and a completed battle. Assert old saves migrate to `null`, valid runtimes preserve skill IDs/cooldowns/reveals, unknown IDs are removed, `resumeActiveEncounter()` restarts the saved enemy with its saved ATB values, and battle completion clears the encounter.

- [ ] **Step 2: Run migration test and verify RED**

Run: `node tmp/test-monster-skill-save-migration.js`

Expected: FAIL because encounter migration is absent.

- [ ] **Step 3: Implement safe serialization and migration**

```js
function normalizeActiveEncounter(saved) {
  if (!saved || !saved.enemySnapshot || !saved.enemySkillRuntime || !window.MonsterSkillSystem) return null;
  const runtime = window.MonsterSkillSystem.restoreRuntime(saved.enemySkillRuntime);
  if (!runtime.skillIds.length) return null;
  return { enemySnapshot:saved.enemySnapshot, enemySkillRuntime:runtime, atbState:saved.atbState || { player:0, enemy:0 }, savedAt:Number(saved.savedAt) || Date.now() };
}
```

Persist after loadout creation, after each enemy action, and from the existing unload snapshot path. Clear on victory, defeat, cancellation, treasure replacement, region switch, and new game.

After a successful `loadGame()`, call `resumeActiveEncounter()` once. It rebuilds the enemy from `enemySnapshot`, restores its skill runtime, passes the saved ATB state into `battle`, and then clears the one-shot resume flag so repeated UI updates cannot start duplicate battle intervals.

- [ ] **Step 4: Run save and prior persistence tests**

Run: `node tmp/test-monster-skill-save-migration.js; node tmp/test-shared-skill-save-migration.js`

Expected: both pass.

- [ ] **Step 5: Commit persistence support**

```powershell
git add js/game.js js/save-enhance.js tmp/test-monster-skill-save-migration.js
git commit -m "feat: persist active monster skill encounters"
```

### Task 6: Enemy Skill Tray, Tooltips, and Charge Warning

**Files:**
- Modify: `index.html:366-371`
- Modify: `js/game.js:1390-1485`
- Modify: `css/xuanyuan-theme.css`
- Create: `tmp/test-monster-skill-ui.js`

**Interfaces:**
- Produces: `renderEnemySkillTray(enemy)`, `updateEnemySkillTray(enemy)`, `clearEnemySkillTray()`.
- Uses `#enemy-skill-tray` and `#enemy-charge-warning` beneath the enemy HP bar.

- [ ] **Step 1: Write failing UI contract test**

Assert the two IDs exist, `showEnemyHP` renders the tray, `hideEnemyHP` clears it, CSS includes fixed icon dimensions, cooldown styling, passive styling, tooltip viewport constraints, charge warning, and mobile rules.

- [ ] **Step 2: Run UI test and verify RED**

Run: `node tmp/test-monster-skill-ui.js`

Expected: FAIL because tray markup is absent.

- [ ] **Step 3: Add semantic markup and renderer**

```html
<div id="enemy-skill-tray" class="enemy-skill-tray" aria-label="敵方技能"></div>
<div id="enemy-charge-warning" class="enemy-charge-warning" hidden></div>
```

```js
function renderEnemySkillTray(enemy) {
  const tray = document.getElementById('enemy-skill-tray');
  const system = window.MonsterSkillSystem;
  if (!tray || !system || !enemy.skillRuntime) return;
  tray.innerHTML = enemy.skillRuntime.skillIds.map(id => renderEnemySkillIcon(system.getSkill(id), enemy.skillRuntime)).join('');
}
```

Unrevealed skills show Chinese name and icon only. First successful cast adds the ID to `revealedSkillIds`; revealed tooltips show full Chinese description and remaining cooldown. Tooltips use fixed positioning or the established portal helper so the enemy panel cannot clip them.

- [ ] **Step 4: Add responsive CSS**

Use 36px desktop and 32px mobile icon slots, wrapping without resizing. Keep the tray outside the name and HP bar flow. Limit tooltip width to `min(320px, calc(100vw - 24px))` and reposition at viewport edges.

- [ ] **Step 5: Run UI and modal regression tests**

Run: `node tmp/test-monster-skill-ui.js; node tmp/test-screen-overlay-display.js; node tmp/test-core-modal-scroll.js`

Expected: all pass.

- [ ] **Step 6: Commit enemy skill UI**

```powershell
git add index.html js/game.js css/xuanyuan-theme.css tmp/test-monster-skill-ui.js
git commit -m "feat: show monster skills and charge warnings"
```

### Task 7: Browser QA and Full Regression

**Files:**
- Create: `tmp/qa-monster-skills-browser.js`
- Modify only if QA exposes a concrete defect: files from Tasks 1-6

**Interfaces:**
- Verifies the complete feature through the real browser runtime.

- [ ] **Step 1: Create deterministic browser fixtures**

Start a local static server in the QA script, launch headless Chrome, enter `game-main`, and inject one normal, elite, region boss, special boss, dungeon boss, and five-element guardian through the real attachment and battle functions.

- [ ] **Step 2: Assert desktop behavior at 1280x900**

Verify loadout counts, one action per enemy gauge completion, cooldown decrement, revealed tooltip copy, charge warning visibility, no overlap with enemy HP/name/images, no stale hover after battle, and zero console exceptions.

- [ ] **Step 3: Assert mobile behavior at 390x844**

Verify icon wrapping, no horizontal document overflow, tooltip fully inside viewport, readable Chinese labels, scroll-independent placement, and no overlap with the auto-battle control.

- [ ] **Step 4: Capture evidence screenshots**

Write `tmp/monster-skills-desktop-qa.png` and `tmp/monster-skills-mobile-qa.png`.

- [ ] **Step 5: Run the complete relevant suite**

```powershell
node tmp/test-monster-skill-catalog.js
node tmp/test-monster-skill-selection.js
node tmp/test-monster-skill-runtime.js
node tmp/test-monster-skill-game-wiring.js
node tmp/test-monster-skill-simulation.js
node tmp/test-monster-skill-save-migration.js
node tmp/test-monster-skill-ui.js
node tmp/test-shared-skill-system.js
node tmp/test-shared-skill-active-combat.js
node tmp/test-class-ultimate-system.js
node tmp/test-class-ultimate-simulation.js
node tmp/qa-monster-skills-browser.js
```

Expected: every command exits 0; browser QA reports desktop/mobile PASS and no console exceptions.

- [ ] **Step 6: Review the final diff and commit QA**

```powershell
git diff --check
git status --short
git add tmp/qa-monster-skills-browser.js
git commit -m "test: verify monster skills in browser"
```

## Delivery Sequence

Tasks 1-2 produce a pure, testable engine. Task 3 connects every enemy source without changing combat behavior. Task 4 activates skills in the existing ATB loop. Task 5 makes active encounters reload-safe. Task 6 exposes the system in the battle UI. Task 7 provides desktop/mobile and regression evidence.
