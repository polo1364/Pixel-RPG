# 九職業特有機制與絕招 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 為九個職業建立一個不占共用技能槽的平衡特有機制，以及一個蓄力 12 次自身出手後由 AI 自動施放的職業絕招。

**Architecture:** 在 `js/skill-system.js` 內新增純函式 `ClassUltimateSystem`，統一管理九職業定義、戰鬥 runtime、事件解析與絕招決策；`js/game.js` 只在既有戰鬥事件呼叫 adapter，不保存跨場 runtime。介面沿用現有左欄與戰鬥速度條區域，顯示特有機制、絕招名稱及連續蓄力條。

**Tech Stack:** Vanilla JavaScript、DOM、CSS、Node.js `assert`/`vm` 測試、隔離 Chrome CDP QA。

## Global Constraints

- 特有機制和絕招都不占三個共用技能槽。
- 絕招從 0/12 開始蓄力；成功完成自身出手才增加 1，被控制不增加。
- 絕招施放後歸零，戰鬥結束亦歸零，不跨場保留。
- 一次出手機會只能執行絕招、共用主動技能或普通攻擊其中一項。
- 絕招不受普通技能冷卻縮減影響。
- 特有機制固定比例不隨等級成長；傷害、治療以當前攻擊或最大氣血計算。
- 戰鬥結束清除所有職業 runtime、來源護盾、層數和臨時效果。
- 不恢復舊 27 個推薦技能，也不修改 `darui_game_save` 儲存鍵。
- 不新增外部依賴。

---

## File Map

- `js/skill-system.js`: 新增職業定義、純 runtime、事件解析與絕招 AI。
- `js/game.js`: 建立/清除 runtime，接入開戰、出手、暴擊、命中、受擊、控制與屬性重算事件。
- `index.html`: 增加職業特有機制和絕招蓄力的語義化顯示容器。
- `css/game-ui.css`: 左欄摘要、戰鬥蓄力條、窄版布局與特效狀態。
- `tmp/test-class-ultimate-system.js`: 九職業定義、蓄力、AI 和清理的純邏輯契約。
- `tmp/test-class-mechanic-events.js`: 九職業事件效果與邊界測試。
- `tmp/test-class-ultimate-game-wiring.js`: `game.js` 接線與一次出手單一動作契約。
- `tmp/test-class-ultimate-ui.js`: fake DOM 顯示與更新測試。
- `tmp/test-class-ultimate-simulation.js`: 長回合、多職業、跨場模擬。
- `tmp/qa-class-ultimate-browser.js`: 隔離 Chrome profile 的桌機/手機互動 QA。

---

### Task 1: 職業定義與戰鬥 Runtime

**Files:**
- Modify: `js/skill-system.js`
- Create: `tmp/test-class-ultimate-system.js`

**Interfaces:**
- Consumes: `window.SharedSkillSystem` 現有共用技能 API。
- Produces: `window.ClassUltimateSystem`, `createRuntime(className, player)`, `finishAction(runtime, context)`, `canCastUltimate(runtime, context)`, `resolveUltimate(runtime, context)`, `clearRuntime(player)`。

- [ ] **Step 1: Write the failing catalog and runtime tests**

```js
const assert = require('assert');
const system = loadClassUltimateSystem();
assert.strictEqual(Object.keys(system.catalog).length, 9);
for (const [className, entry] of Object.entries(system.catalog)) {
  assert(entry.mechanic.name && entry.ultimate.name, className);
  const runtime = system.createRuntime(className, { maxHp: 1000, atk: 100 });
  assert.strictEqual(runtime.ultimateGauge, 0);
  assert.strictEqual(runtime.ultimateReady, false);
}
```

- [ ] **Step 2: Run the test and verify RED**

Run: `node tmp/test-class-ultimate-system.js`

Expected: FAIL because `ClassUltimateSystem` is undefined.

- [ ] **Step 3: Add the exact nine-class catalog**

```js
const CLASS_COMBAT_DEFINITIONS = {
  '護法真君': { mechanic:{ id:'guardian_aegis', name:'護體真訣' }, ultimate:{ id:'guardian_domain', name:'玄武鎮界' } },
  '狂戰真君': { mechanic:{ id:'berserker_blood', name:'浴血狂意' }, ultimate:{ id:'berserker_cleave', name:'破天狂斬' } },
  '影殺真君': { mechanic:{ id:'assassin_step', name:'追影步' }, ultimate:{ id:'assassin_execution', name:'無影絕殺' } },
  '道法真君': { mechanic:{ id:'tao_balance', name:'道法自然' }, ultimate:{ id:'tao_unity', name:'萬法歸一' } },
  '鐵壁真君': { mechanic:{ id:'bulwark_stillness', name:'不動如山' }, ultimate:{ id:'bulwark_immortal', name:'金剛不滅' } },
  '劍仙真君': { mechanic:{ id:'sword_chain', name:'劍意連環' }, ultimate:{ id:'sword_heaven', name:'一劍開天' } },
  '鏈甲真君': { mechanic:{ id:'chain_guard', name:'鏈式防禦' }, ultimate:{ id:'chain_array', name:'鎖天反陣' } },
  '靈智真君': { mechanic:{ id:'sage_deduction', name:'靈智推演' }, ultimate:{ id:'sage_revelation', name:'頓悟天機' } },
  '雲霄真君': { mechanic:{ id:'cloud_aegis', name:'雲霄護體' }, ultimate:{ id:'cloud_canopy', name:'九霄天幕' } }
};
```

- [ ] **Step 4: Implement deterministic gauge transitions**

```js
function finishAction(runtime, { completed = true, usedUltimate = false } = {}) {
  if (!completed || usedUltimate) return runtime;
  runtime.ultimateGauge = Math.min(12, runtime.ultimateGauge + 1);
  runtime.ultimateReady = runtime.ultimateGauge >= 12;
  return runtime;
}
```

Tests must prove controlled turns do not charge, the twelfth completed action makes the ultimate ready, and casting resets gauge to zero without immediately adding one.

- [ ] **Step 5: Run tests and syntax checks**

Run: `node tmp/test-class-ultimate-system.js && node --check js/skill-system.js`

Expected: PASS.

---

### Task 2: 九職業特有機制事件

**Files:**
- Modify: `js/skill-system.js`
- Create: `tmp/test-class-mechanic-events.js`

**Interfaces:**
- Consumes: `createRuntime(className, player)`。
- Produces: `resolveClassEvent(runtime, eventName, context, rng)`，回傳效果指令，不直接操作 DOM。

- [ ] **Step 1: Write failing event tests for all nine classes**

```js
assert.deepStrictEqual(resolve('道法真君', 'recalculate', {}), {
  atkMultiplier: 1.04, defMultiplier: 1.04, speedMultiplier: 1.04
});
assert.strictEqual(resolve('鐵壁真君', 'afterAction', { maxHp:1000 }).heal, 12);
assert.strictEqual(resolve('狂戰真君', 'beforeDamage', { hp:250, maxHp:1000 }).damageMultiplier, 1.15);
```

Add explicit tests for guardian fourth-action shield/cap, assassin once-per-action crit gauge, sword hit stacks/reset, chain 20% deterministic proc/cap, sage internal cooldown, and cloud one-time regeneration.

- [ ] **Step 2: Verify RED**

Run: `node tmp/test-class-mechanic-events.js`

Expected: FAIL because `resolveClassEvent` is missing.

- [ ] **Step 3: Implement effect-command resolver**

Return structured commands such as:

```js
{ shield:60, shieldSource:'guardian_aegis', shieldCap:120 }
{ heal:12 }
{ gaugeGain:8 }
{ damageMultiplier:1.10 }
{ reduceSkillCooldown:{ strategy:'longestOther', amount:1 } }
```

The resolver must never mutate permanent player stats. Runtime counters may be mutated only inside the supplied battle runtime.

- [ ] **Step 4: Implement HP and cap boundaries**

Use `Math.floor` for damage, healing and shield amounts. Clamp healing to missing HP, class-source shield to its source cap, berserker multiplier to `1.15`, and sword stacks to four.

- [ ] **Step 5: Run mechanic and shared-skill regression tests**

Run: `node tmp/test-class-mechanic-events.js && node tmp/test-shared-skill-active-combat.js && node tmp/test-shared-skill-passives.js`

Expected: PASS.

---

### Task 3: 絕招 AI 與九個效果解析器

**Files:**
- Modify: `js/skill-system.js`
- Extend: `tmp/test-class-ultimate-system.js`

**Interfaces:**
- Consumes: ready class runtime, current player/enemy/shared active cooldown context。
- Produces: `canCastUltimate(runtime, context)` and `resolveUltimate(runtime, context, rng)` effect commands compatible with existing `applyResolvedEffects` patterns。

- [ ] **Step 1: Write failing ultimate formula tests**

Test exact commands:

```js
assert.deepStrictEqual(cast('狂戰真君', ctx), [{ type:'damage', amount:320, canCrit:false }]);
assert.deepStrictEqual(cast('劍仙真君', ctx), [{ type:'damage', amount:300, armorPenPercent:35 }]);
assert.strictEqual(cast('影殺真君', ctx).filter(x => x.type === 'damage').length, 3);
```

Also verify guardian 25% shield/two hits, ironwall 30% heal/cleanse/three hits, chain three-hit stance, tao cleanse/three actions, cloud source-specific break damage, and sage conditions/fallback.

- [ ] **Step 2: Verify RED**

Run: `node tmp/test-class-ultimate-system.js`

Expected: FAIL on missing ultimate resolver.

- [ ] **Step 3: Implement stable AI conditions**

```js
function canCastUltimate(runtime, context) {
  if (!runtime?.ultimateReady) return false;
  if (runtime.className !== '靈智真君') return true;
  const active = context.sharedActiveCooldowns || [];
  const activeCount = context.equippedActiveSkillCount || 0;
  return activeCount === 0 || active.filter(value => value > 0).length >= 2;
}
```

- [ ] **Step 4: Implement all ultimate effect commands and reset semantics**

`resolveUltimate` must reset gauge only after a valid result is created. Sage holds 12/12 while conditions are false. Cloud break damage must be tagged `shieldSource:'cloud_canopy'` so unrelated shields cannot trigger it.

- [ ] **Step 5: Run all pure logic tests**

Run: `node tmp/test-class-ultimate-system.js && node tmp/test-class-mechanic-events.js && node --check js/skill-system.js`

Expected: PASS.

---

### Task 4: 戰鬥事件接線與單一主要動作

**Files:**
- Modify: `js/game.js`
- Create: `tmp/test-class-ultimate-game-wiring.js`

**Interfaces:**
- Consumes: `window.ClassUltimateSystem` pure APIs。
- Produces: `initializeClassCombat()`, `applyClassCombatEvent()`, `tryCastClassUltimate()`, `clearClassCombat()` adapters used by `battle()`。

- [ ] **Step 1: Write failing VM/wiring tests**

The test must execute extracted adapters and assert static battle ordering:

```js
assert(source.indexOf('tryCastClassUltimate') < source.indexOf('tryTriggerPlayerSkill'));
assert(source.includes('clearClassCombat()'));
```

Execute adapters to prove one action produces exactly one of `ultimate`, `sharedActive`, or `normalAttack`; controlled actions do not charge; victory and defeat both clear runtime.

- [ ] **Step 2: Verify RED**

Run: `node tmp/test-class-ultimate-game-wiring.js`

Expected: FAIL because adapters are absent.

- [ ] **Step 3: Add battle lifecycle adapters**

```js
function initializeClassCombat() {
  gameState.player.classCombat = window.ClassUltimateSystem.createRuntime(
    gameState.player.class,
    gameState.player
  );
}

function clearClassCombat() {
  window.ClassUltimateSystem.clearRuntime(gameState.player);
}
```

- [ ] **Step 4: Wire exact event points**

- `recalculateStats`: 道法 4% multipliers, based on pre-class base values, idempotent.
- battle start: cloud initial shield and runtime initialization.
- before player damage: berserker and sword multipliers.
- after crit: assassin gauge, once per action.
- after completed action: guardian counter, ironwall heal, cloud regeneration counter, sage internal cooldown, ultimate charge.
- miss/control: sword stack reset; controlled turn does not charge.
- incoming hit: chain proc, class ultimate reductions, chain counter, cloud source shield break.
- battle end: clear every class runtime and class-source temporary effect.

- [ ] **Step 5: Put ultimate before shared active selection**

```js
const ultimate = tryCastClassUltimate(enemy, atbState);
if (ultimate.triggered) {
  actionResult = ultimate;
} else {
  actionResult = tryTriggerPlayerSkill('onAttack', baseDamage, { enemy, atbState });
}
```

Do not execute the shared active or normal attack after an ultimate triggers.

- [ ] **Step 6: Run battle regressions**

Run: `node tmp/test-class-ultimate-game-wiring.js && node tmp/test-shared-skill-active-combat.js && node tmp/test-shared-skill-passive-game-wiring.js && node --check js/game.js`

Expected: PASS.

---

### Task 5: 左欄摘要與戰鬥蓄力介面

**Files:**
- Modify: `index.html`
- Modify: `css/game-ui.css`
- Modify: `js/game.js`
- Create: `tmp/test-class-ultimate-ui.js`

**Interfaces:**
- Consumes: class catalog and current battle runtime。
- Produces: `updateClassIdentityDisplay()` and `updateUltimateGaugeDisplay()`。

- [ ] **Step 1: Write failing fake-DOM tests**

Require these IDs:

```html
<div id="class-mechanic-name"></div>
<div id="class-mechanic-description"></div>
<div id="class-ultimate-name"></div>
<div id="class-ultimate-description"></div>
<div id="class-ultimate-gauge-fill"></div>
<span id="class-ultimate-gauge-value">0/12</span>
```

Test idle `0/12`, active `7/12`, ready state, class switching, long Chinese text wrapping, and no missing-element exception during save loading.

- [ ] **Step 2: Verify RED**

Run: `node tmp/test-class-ultimate-ui.js`

Expected: FAIL because the semantic nodes and update functions do not exist.

- [ ] **Step 3: Add compact semantic markup**

Place the class mechanism and ultimate summary under the existing class identity area. Place the battle gauge beside the existing player action gauge, not over character art or HP bars.

- [ ] **Step 4: Add stable responsive CSS**

```css
.class-ultimate-gauge { min-width:0; height:8px; overflow:hidden; }
.class-ultimate-gauge-fill { width:var(--ultimate-progress,0%); transform-origin:left; }
@media (max-width:720px) {
  .class-combat-summary { grid-template-columns:1fr; }
}
@media (prefers-reduced-motion:reduce) {
  .class-ultimate-gauge-fill { transition:none; }
}
```

Do not size text with viewport units. Ensure labels wrap and do not resize the combat board.

- [ ] **Step 5: Add update functions with null-safe DOM access**

Set `--ultimate-progress` to `gauge / 12 * 100%`; use `0/12` outside battle. Ready state displays `絕招就緒` without changing element dimensions.

- [ ] **Step 6: Run UI and existing modal tests**

Run: `node tmp/test-class-ultimate-ui.js && node tmp/test-shared-skill-management-ui.js && node tmp/test-shared-skill-selection-ui.js`

Expected: PASS.

---

### Task 6: 長回合模擬與隔離瀏覽器 QA

**Files:**
- Create: `tmp/test-class-ultimate-simulation.js`
- Create: `tmp/qa-class-ultimate-browser.js`
- Modify: `.superpowers/sdd/progress.md`

**Interfaces:**
- Consumes: completed class and shared-skill systems。
- Produces: repeatable verification evidence only。

- [ ] **Step 1: Build deterministic multi-class simulation**

Run every class through at least four configurations: three actives, three passives, mixed skills, and low/high speed. Simulate at least 500 completed player actions overall and assert:

```js
assert(Number.isFinite(player.hp));
assert(runtime.ultimateGauge >= 0 && runtime.ultimateGauge <= 12);
assert(actions.every(action => action.primaryActionCount === 1));
assert.strictEqual(Object.prototype.hasOwnProperty.call(player, 'classCombat'), false);
```

- [ ] **Step 2: Run simulation and fix only reproducible failures**

Run: `node tmp/test-class-ultimate-simulation.js`

Expected: PASS with totals for battles, actions and ultimate casts.

- [ ] **Step 3: Add isolated Chrome CDP QA**

Use a fresh temporary `--user-data-dir`; never load the user's Chrome profile. Verify desktop and 390px mobile:

- new game reaches class and skill selection;
- each class shows the correct mechanism and ultimate;
- battle gauge starts at 0/12 and updates without resizing;
- no horizontal overflow, clipped Chinese text, or overlap with HP/art/action bars;
- modal close/reopen and shared three-skill management still work;
- browser console has no uncaught exceptions.

- [ ] **Step 4: Run the complete regression suite**

Run:

```powershell
Get-ChildItem tmp\test-shared-skill-*.js,tmp\test-class-*.js |
  Sort-Object Name |
  ForEach-Object { node $_.FullName; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } }
node tmp\qa-class-ultimate-browser.js
node --check js\skill-system.js
node --check js\game.js
```

Expected: all tests PASS and browser QA reports desktop/mobile success.

- [ ] **Step 5: Mark the progress ledger complete**

Update `.superpowers/sdd/progress.md` only after all tests pass. Record any unrelated existing `git diff --check` warnings without modifying unrelated lines.
