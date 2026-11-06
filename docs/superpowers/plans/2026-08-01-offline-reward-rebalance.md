# Offline Reward Rebalance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current level-driven 16-hour offline formula with an 8-hour, combat-readiness-aware reward model capped at two player levels.

**Architecture:** Add a small pure `OfflineRewardModel` module for snapshot normalization, representative-monster estimation, combat efficiency, level-budget calculation, and deterministic reward budgets. Keep random item generation, persistence, claiming, and DOM rendering in `js/game.js`, consuming the pure model through a narrow API.

**Tech Stack:** Browser JavaScript (IIFE/global module), Node.js `assert`/`vm` contract tests, static HTML/CSS.

## Global Constraints

- Effective offline time is at least 30 minutes and at most 8 hours.
- Full-efficiency progress is 0.25 level/hour for hours 0-4 and 0.15 level/hour for hours 4-8; one 8-hour claim targets 1.6 levels and cannot exceed two levels.
- Efficiency bands use safety ratio thresholds 1, 1.5, and 3, returning 25%, 50%, 80%, or 100%.
- Gold is 65% of equivalent expected normal-battle gold.
- Equipment checks occur at 2.5, 5, and 7.5 effective hours; consumable checks every 2 hours; one card check occurs at 8 hours.
- Offline simulation must not advance kills, quests, titles, codex, win streak, or region progress.
- Existing pending rewards remain byte-for-byte compatible and are not recalculated.
- Preserve atomic claim behavior when inventory capacity is insufficient.
- Do not add dependencies or restructure unrelated `js/game.js` systems.
- Before modifying each existing file during execution, create the institution-required timestamped `.bak` beside it and do not stage the backup.
- Verify desktop and mobile offline-summary layout without horizontal overflow.

---

## File Map

- Create `js/offline-reward-model.js`: pure calculations and constants; no DOM, randomness, storage, or `gameState` access.
- Create `tmp/test-offline-reward-model.js`: unit and boundary tests for the pure model.
- Modify `index.html`: load the model before `js/game.js` and bump the `game.js` cache query.
- Modify `js/game.js`: snapshot lifecycle, reward integration, bounded drop loops, claim-time stat recalculation, and summary metadata.
- Modify `css/xuanyuan-theme.css`: responsive model-v2 summary and warning styles.
- Modify `tmp/test-offline-reward-balance.js`: wiring and reward-limit contracts.
- Modify `tmp/test-offline-auto-claim.js`: legacy pending reward, snapshot, atomicity, and recalculation coverage.
- Modify `tmp/test-offline-reward-display.js`: new summary fields and labels.
- Modify `tmp/run-region-world-phase-one-regression.js`: register the new model test next to existing offline tests.
- Create `tmp/offline-reward-browser.spec.js`: desktop/mobile rendering and overflow check.

### Task 1: Pure offline reward model

**Files:**
- Create: `js/offline-reward-model.js`
- Create: `tmp/test-offline-reward-model.js`

**Interfaces:**
- Consumes: plain snapshot `{ level, exp, expToNext, atk, def, maxHp, speed, crit, critDmg, comboRate, armorPen, accuracy, dodge, dmgRed, blockChance, blockReduction, regionDifficulty, realmMonsterMultiplier, regionReward, expBonus, goldBonus }`.
- Produces: `window.OfflineRewardModel` and CommonJS export with `constants`, `normalizeSnapshot`, `buildRepresentativeMonster`, `estimateCombat`, `getLevelProgress`, `getExperienceForProgress`, `getTwoLevelExperienceCap`, and `calculateBudget`.

- [ ] **Step 1: Write the failing pure-model test**

Create `tmp/test-offline-reward-model.js` with fixed boundary scenarios:

```js
const assert = require('node:assert/strict');
const model = require('../js/offline-reward-model.js');

const base = {
  level: 20, exp: 0, expToNext: 814,
  atk: 120, def: 70, maxHp: 900, speed: 100,
  crit: 10, critDmg: 170, comboRate: 5,
  armorPen: 5, accuracy: 100, dodge: 5,
  dmgRed: 5, blockChance: 0, blockReduction: 0,
  regionDifficulty: 1, realmMonsterMultiplier: 1,
  regionReward: 1, expBonus: 0, goldBonus: 0,
};

assert.equal(model.constants.MAX_OFFLINE_HOURS, 8);
assert.equal(model.constants.MIN_OFFLINE_MINUTES, 30);
assert.equal(model.getLevelProgress(0.49), 0);
assert.equal(model.getLevelProgress(4), 1);
assert.equal(model.getLevelProgress(8), 1.6);
assert.equal(model.getLevelProgress(30), 1.6);

assert.equal(model.classifyEfficiency(0.9999), 0.25);
assert.equal(model.classifyEfficiency(1), 0.5);
assert.equal(model.classifyEfficiency(1.5), 0.8);
assert.equal(model.classifyEfficiency(3), 1);

const normalized = model.normalizeSnapshot({ ...base, atk: NaN, maxHp: -5 });
assert.equal(normalized.atk, 0);
assert.equal(normalized.maxHp, 1);

const cap = model.getTwoLevelExperienceCap(base);
assert(cap > base.expToNext);
assert(cap < base.expToNext * 3);

const strong = model.calculateBudget(base, 8 * 60 * 60 * 1000);
assert.equal(strong.effectiveHours, 8);
assert([0.25, 0.5, 0.8, 1].includes(strong.efficiency));
assert(strong.expReward <= strong.twoLevelExpCap);
assert.equal(strong.equipmentChecks, 3);
assert.equal(strong.consumableChecks, 4);
assert.equal(strong.cardChecks, 1);

const short = model.calculateBudget(base, 29 * 60 * 1000);
assert.equal(short.eligible, false);
assert.equal(short.expReward, 0);

const capped = model.calculateBudget(base, 24 * 60 * 60 * 1000);
assert.equal(capped.effectiveHours, 8);

const nearMax = model.calculateBudget({ ...base, level: 99 }, 8 * 60 * 60 * 1000);
assert(nearMax.expReward <= nearMax.twoLevelExpCap);

console.log('PASS: offline reward model');
```

- [ ] **Step 2: Run the test and verify the missing module failure**

Run: `node tmp/test-offline-reward-model.js`

Expected: FAIL with `Cannot find module '../js/offline-reward-model.js'`.

- [ ] **Step 3: Implement the pure model**

Create `js/offline-reward-model.js` as an IIFE/CommonJS module. Implement these exact rules:

```js
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.OfflineRewardModel = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  const constants = Object.freeze({
    MIN_OFFLINE_MINUTES: 30,
    MAX_OFFLINE_HOURS: 8,
    FIRST_PHASE_HOURS: 4,
    FIRST_PHASE_LEVELS_PER_HOUR: 0.25,
    SECOND_PHASE_LEVELS_PER_HOUR: 0.15,
    GOLD_RECOVERY_RATE: 0.65,
    ENCOUNTER_SECONDS: 2,
    MIN_BATTLE_SECONDS: 4,
    EQUIPMENT_CHECK_HOURS: Object.freeze([2.5, 5, 7.5]),
    CONSUMABLE_CHECK_INTERVAL_HOURS: 2,
    CARD_CHECK_HOURS: 8,
  });

  const finite = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;
  const clamp = (value, min, max) => Math.min(max, Math.max(min, finite(value, min)));

  function normalizeSnapshot(input = {}) {
    return {
      level: Math.round(clamp(input.level, 1, 100)),
      exp: Math.max(0, finite(input.exp)),
      expToNext: Math.max(1, finite(input.expToNext, 100)),
      atk: Math.max(0, finite(input.atk)), def: Math.max(0, finite(input.def)),
      maxHp: Math.max(1, finite(input.maxHp, 1)), speed: clamp(input.speed, 40, 300),
      crit: clamp(input.crit, 0, 50), critDmg: clamp(input.critDmg, 100, 300),
      comboRate: clamp(input.comboRate, 0, 35), armorPen: clamp(input.armorPen, 0, 40),
      accuracy: clamp(input.accuracy, 0, 100), dodge: clamp(input.dodge, 0, 75),
      dmgRed: clamp(input.dmgRed, 0, 75), blockChance: clamp(input.blockChance, 0, 75),
      blockReduction: clamp(input.blockReduction, 0, 90),
      regionDifficulty: Math.max(1, finite(input.regionDifficulty, 1)),
      realmMonsterMultiplier: Math.max(1, finite(input.realmMonsterMultiplier, 1)),
      regionReward: Math.max(1, finite(input.regionReward, 1)),
      regionIndex: Math.max(0, Math.floor(finite(input.regionIndex))),
      realmDifficulty: typeof input.realmDifficulty === 'string' ? input.realmDifficulty : 'qi_refining',
      capturedAt: Math.max(0, finite(input.capturedAt)),
      expBonus: clamp(input.expBonus, 0, 100), goldBonus: clamp(input.goldBonus, 0, 100),
    };
  }

  function getNextExpGrowth(level) {
    if (level < 25) return 1.15;
    if (level < 50) return 1.10;
    if (level < 75) return 1.08;
    return 1.06;
  }

  function getExperienceForProgress(player, progress) {
    const snapshot = normalizeSnapshot(player);
    let remaining = Math.max(0, finite(progress));
    let level = snapshot.level;
    let exp = snapshot.exp;
    let next = snapshot.expToNext;
    let reward = 0;
    while (remaining > 0 && level < 100) {
      const fraction = Math.min(1, remaining);
      const available = Math.max(0, next - exp);
      reward += fraction < 1 ? Math.floor(available * fraction) : available;
      remaining -= fraction;
      if (fraction < 1) break;
      level += 1; exp = 0; next = Math.floor(next * getNextExpGrowth(level - 1));
    }
    return Math.max(0, reward);
  }

  function getTwoLevelExperienceCap(player) {
    return getExperienceForProgress(player, 2);
  }

  function getLevelProgress(hours) {
    const effective = clamp(hours, 0, constants.MAX_OFFLINE_HOURS);
    if (effective < constants.MIN_OFFLINE_MINUTES / 60) return 0;
    const first = Math.min(effective, constants.FIRST_PHASE_HOURS) * constants.FIRST_PHASE_LEVELS_PER_HOUR;
    const second = Math.max(0, effective - constants.FIRST_PHASE_HOURS) * constants.SECOND_PHASE_LEVELS_PER_HOUR;
    return first + second;
  }

  function buildRepresentativeMonster(input) {
    const s = normalizeSnapshot(input);
    const realm = s.realmMonsterMultiplier;
    return {
      hp: Math.floor((100 + s.level * 14) * s.regionDifficulty * 1.3 * 1.2 * realm),
      atk: Math.floor((8 + s.level * 2.2) * s.regionDifficulty * 1.2 * realm),
      def: Math.floor((3 + s.level * 1.15) * s.regionDifficulty * 1.4 * 1.5 * realm),
      speed: 100, accuracy: 100, dodge: 0,
    };
  }

  function classifyEfficiency(safetyRatio) {
    if (safetyRatio >= 3) return 1;
    if (safetyRatio >= 1.5) return 0.8;
    if (safetyRatio >= 1) return 0.5;
    return 0.25;
  }

  function estimateCombat(input, monster = buildRepresentativeMonster(input)) {
    const s = normalizeSnapshot(input);
    const outgoingBase = Math.max(1, s.atk - monster.def * (1 - s.armorPen / 100));
    const critFactor = 1 + (s.crit / 100) * Math.max(0, s.critDmg / 100 - 1);
    const outgoingDps = outgoingBase * critFactor * (1 + s.comboRate / 100) * (s.speed / 100) * (s.accuracy / 100);
    const incomingBase = Math.max(0, monster.atk - s.def);
    const blockFactor = 1 - (s.blockChance / 100) * (s.blockReduction / 100);
    const incomingDps = incomingBase * (1 - s.dodge / 100) * (1 - s.dmgRed / 100) * blockFactor;
    const killSeconds = monster.hp / Math.max(0.01, outgoingDps);
    const defeatSeconds = incomingDps <= 0 ? Infinity : s.maxHp / incomingDps;
    const safetyRatio = defeatSeconds / Math.max(0.01, killSeconds);
    return { outgoingDps, incomingDps, killSeconds, defeatSeconds, safetyRatio, efficiency: classifyEfficiency(safetyRatio) };
  }

  function calculateBudget(input, offlineTimeMs) {
    const snapshot = normalizeSnapshot(input);
    const rawHours = Math.max(0, finite(offlineTimeMs)) / 3600000;
    const effectiveHours = Math.min(rawHours, constants.MAX_OFFLINE_HOURS);
    const eligible = effectiveHours >= constants.MIN_OFFLINE_MINUTES / 60;
    if (!eligible) return { eligible: false, effectiveHours, efficiency: 0, expReward: 0, goldReward: 0, equipmentChecks: 0, consumableChecks: 0, cardChecks: 0, estimatedKills: 0, twoLevelExpCap: getTwoLevelExperienceCap(snapshot) };
    const combat = estimateCombat(snapshot);
    const progress = getLevelProgress(effectiveHours) * combat.efficiency;
    const progressBudget = getExperienceForProgress(snapshot, progress);
    const twoLevelExpCap = getTwoLevelExperienceCap(snapshot);
    const expReward = Math.min(twoLevelExpCap, Math.floor(progressBudget * (1 + snapshot.expBonus / 100)));
    const battleSeconds = Math.max(constants.MIN_BATTLE_SECONDS, combat.killSeconds + constants.ENCOUNTER_SECONDS);
    const estimatedKills = Math.floor(effectiveHours * 3600 / battleSeconds * combat.efficiency);
    const goldPerKill = (10 + snapshot.level * 1.2) * snapshot.regionReward;
    const goldReward = Math.floor(estimatedKills * goldPerKill * constants.GOLD_RECOVERY_RATE * (1 + snapshot.goldBonus / 100));
    return {
      eligible, effectiveHours, efficiency: combat.efficiency, combat, estimatedKills,
      progress, progressBudget, twoLevelExpCap, expReward, goldReward,
      equipmentChecks: constants.EQUIPMENT_CHECK_HOURS.filter(hour => effectiveHours >= hour).length,
      consumableChecks: Math.min(4, Math.floor(effectiveHours / constants.CONSUMABLE_CHECK_INTERVAL_HOURS)),
      cardChecks: effectiveHours >= constants.CARD_CHECK_HOURS ? 1 : 0,
    };
  }

  return Object.freeze({ constants, normalizeSnapshot, buildRepresentativeMonster, classifyEfficiency, estimateCombat, getLevelProgress, getExperienceForProgress, getTwoLevelExperienceCap, calculateBudget });
});
```

- [ ] **Step 4: Run the pure-model test**

Run: `node tmp/test-offline-reward-model.js`

Expected: `PASS: offline reward model`.

- [ ] **Step 5: Commit the pure model**

```powershell
git add -- js/offline-reward-model.js tmp/test-offline-reward-model.js
git commit -m "feat: add offline reward simulation model"
```

### Task 2: Browser wiring and offline snapshot lifecycle

**Files:**
- Modify: `index.html:2920-2932`
- Modify: `js/game.js:1593, 5389-5392, 6569-6603`
- Modify: `tmp/test-offline-auto-claim.js`

**Interfaces:**
- Consumes: `OfflineRewardModel.normalizeSnapshot()` from Task 1.
- Produces: `createOfflineCombatSnapshot()`, `ensureOfflineCombatSnapshot()`, and `gameState.offline.combatSnapshot`.

- [ ] **Step 1: Back up existing files and add failing snapshot assertions**

Create timestamped backups with `Copy-Item`, then extend `tmp/test-offline-auto-claim.js` to assert:

```js
assert.match(game, /function createOfflineCombatSnapshot\(\)/);
assert.match(game, /gameState\.offline\.combatSnapshot/);
assert.match(game, /OfflineRewardModel\.normalizeSnapshot/);
assert.match(game, /regionDifficulty:/);
assert.match(game, /realmMonsterMultiplier:/);
```

Also add a runtime case where an existing `pendingRewards` object has no snapshot and assert `checkOfflineRewards()` returns that exact object without calling `calculateOfflineRewards()`; retain the existing identity assertion.

- [ ] **Step 2: Run the auto-claim test and verify failure**

Run: `node tmp/test-offline-auto-claim.js`

Expected: FAIL at `missing createOfflineCombatSnapshot` or the first new regex.

- [ ] **Step 3: Load the new module before `game.js`**

Insert before the `game.js` script in `index.html`:

```html
<script src="js/offline-reward-model.js?v=offline-reward-20260801a"></script>
```

Change the `game.js` query to a new offline-reward cache key while preserving all other script order.

- [ ] **Step 4: Add snapshot helpers and lifecycle wiring**

Near the existing offline functions in `js/game.js`, add:

```js
function createOfflineCombatSnapshot(){
  const region = REGIONS[gameState.region] || REGIONS[0];
  const realmDifficulty = getActiveRegionRealmDifficulty();
  const realmMonsterMultiplier = RegionRealmDifficulty.getMonsterMultiplier(realmDifficulty,CULTIVATION_REALMS);
  return OfflineRewardModel.normalizeSnapshot({
    level:gameState.player.level,exp:gameState.player.exp,expToNext:gameState.player.expToNext,
    atk:gameState.player.atk,def:gameState.player.def,maxHp:gameState.player.maxHp,
    speed:gameState.player.speed,crit:gameState.player.crit,critDmg:gameState.player.critDmg,
    comboRate:gameState.player.comboRate,armorPen:gameState.player.armorPen,
    accuracy:gameState.player.accuracy,dodge:gameState.player.dodge,dmgRed:gameState.player.dmgRed,
    blockChance:gameState.player.blockChance,blockReduction:gameState.player.blockReduction,
    regionIndex:gameState.region,regionDifficulty:region.difficulty || 1,
    regionReward:region.reward || 1,realmDifficulty:realmDifficulty,
    realmMonsterMultiplier:realmMonsterMultiplier,expBonus:gameState.player.expBonus,
    goldBonus:gameState.player.goldBonus,capturedAt:Date.now()
  });
}

function ensureOfflineCombatSnapshot(){
  if(!gameState.offline.combatSnapshot){
    gameState.offline.combatSnapshot = createOfflineCombatSnapshot();
  }
  return gameState.offline.combatSnapshot;
}
```

Update `recordOfflineTime()` so a completed online session records both `lastOnlineTime` and a fresh snapshot. In save migration, accept a missing snapshot without fabricating it until reward calculation, so old saves use current stats exactly once. Never replace `combatSnapshot` while an existing `pendingRewards` is unclaimed.

- [ ] **Step 5: Run snapshot and syntax tests**

Run:

```powershell
node --check js/game.js
node tmp/test-offline-auto-claim.js
```

Expected: syntax check exits 0 and test prints `PASS: offline rewards auto-claim contract`.

- [ ] **Step 6: Commit snapshot wiring**

```powershell
git add -- index.html js/game.js tmp/test-offline-auto-claim.js
git commit -m "feat: persist offline combat snapshots"
```

### Task 3: Integrate bounded rewards and claim-time stat recalculation

**Files:**
- Modify: `js/game.js:5218-5240, 5371-5392`
- Modify: `tmp/test-offline-reward-balance.js`
- Modify: `tmp/test-offline-auto-claim.js`

**Interfaces:**
- Consumes: `OfflineRewardModel.calculateBudget(snapshot, offlineTimeMs)`.
- Produces: reward objects with `modelVersion: 2`, `efficiency`, `efficiencyLabel`, `estimatedKills`, `levelProgress`, `twoLevelExpCap`, and existing reward fields.

- [ ] **Step 1: Replace regex-only balance coverage with failing behavioral coverage**

In `tmp/test-offline-reward-balance.js`, load `js/offline-reward-model.js`, extract `calculateOfflineRewards`, and stub existing random drop helpers. Add assertions for:

```js
assert.equal(rewards.modelVersion, 2);
assert.equal(rewards.offlineHours, 8);
assert(rewards.expReward <= rewards.twoLevelExpCap);
assert.equal(rewards.itemDrops.length <= 3, true);
assert.equal(rewards.cardDrops.length <= 1, true);
assert.equal(rewards.consumableChecks <= 4, true);
assert.equal(rewards.estimatedKills >= 0, true);
assert([25, 50, 80, 100].includes(rewards.efficiencyPercent));
```

Add a 24-hour input and a high `expBonus` input. Assert both remain capped. Add a legacy pending-reward fixture without `modelVersion` to `tmp/test-offline-auto-claim.js` and assert it is claimed unchanged.

- [ ] **Step 2: Run tests and verify the old formula fails**

Run:

```powershell
node tmp/test-offline-reward-balance.js
node tmp/test-offline-auto-claim.js
```

Expected: balance test FAIL because old rewards have no `modelVersion` and still cap at 16 hours; auto-claim remains PASS before claim changes.

- [ ] **Step 3: Integrate the model into `calculateOfflineRewards`**

Replace the time, efficiency, gold, and experience portions with:

```js
const snapshot = ensureOfflineCombatSnapshot();
const budget = OfflineRewardModel.calculateBudget(snapshot,offlineTimeMs);
const offlineHours = budget.effectiveHours;
const efficiencyPercent = Math.round(budget.efficiency * 100);
const efficiencyLabel = efficiencyPercent === 100 ? '穩定碾壓' : efficiencyPercent === 80 ? '正常獲勝' : efficiencyPercent === 50 ? '勉強獲勝' : '無法穩定擊敗';
const goldReward = budget.goldReward;
const expReward = budget.expReward;
```

Drive the existing random generators from `budget.equipmentChecks`, `budget.consumableChecks`, and `budget.cardChecks`. Change `generateOfflineItem()` to `generateOfflineItem(snapshot)` and select rarity from `snapshot.level`; call `generateItem('normal',rarity,Math.random,{regionIndex:snapshot.regionIndex,realmId:snapshot.realmDifficulty})`. Pass the same snapshot context to card generation. Preserve existing rarity, luck, companion, pet, shard, and inventory contracts.

Wrap only the pure budget call in a safe fallback so malformed legacy state cannot block loading:

```js
let budget;
try{
  budget = OfflineRewardModel.calculateBudget(snapshot,offlineTimeMs);
}catch(error){
  console.error('離線戰力估算失敗，改用保底效率:',error);
  const safeSnapshot = OfflineRewardModel.normalizeSnapshot({...snapshot,atk:0,def:0,maxHp:1});
  budget = OfflineRewardModel.calculateBudget(safeSnapshot,offlineTimeMs);
  budget.efficiency = 0.25;
}
```

Return all existing fields plus:

```js
modelVersion:2,
efficiency:budget.efficiency,
efficiencyPercent:efficiencyPercent,
efficiencyLabel:efficiencyLabel,
estimatedKills:budget.estimatedKills,
levelProgress:budget.progress,
twoLevelExpCap:budget.twoLevelExpCap,
consumableChecks:budget.consumableChecks
```

After a new reward object is persisted, clear `gameState.offline.combatSnapshot` only after a successful claim and let `recordOfflineTime()` create the next snapshot. Do not inspect or alter these fields for old pending rewards.

- [ ] **Step 4: Make level-up calculation converge on canonical derived stats**

After the existing `while(gameState.player.exp >= gameState.player.expToNext){levelUp();}` loop in `claimOfflineRewards`, call:

```js
recalculateStats();
gameState.player.hp = gameState.player.maxHp;
```

Extend the auto-claim runtime stubs with a `recalculateStats` counter and assert successful claims call it once while rejected claims call it zero times.

- [ ] **Step 5: Run focused offline tests**

Run:

```powershell
node --check js/game.js
node tmp/test-offline-reward-model.js
node tmp/test-offline-reward-balance.js
node tmp/test-offline-auto-claim.js
```

Expected: all four commands exit 0 and each test prints its PASS marker.

- [ ] **Step 6: Commit reward integration**

```powershell
git add -- js/game.js tmp/test-offline-reward-balance.js tmp/test-offline-auto-claim.js
git commit -m "feat: rebalance offline progression rewards"
```

### Task 4: Offline summary UI and responsive verification

**Files:**
- Modify: `js/game.js:5369`
- Modify: `css/xuanyuan-theme.css:6444-6473`
- Modify: `tmp/test-offline-reward-display.js`
- Create: `tmp/offline-reward-browser.spec.js`

**Interfaces:**
- Consumes: model-v2 reward metadata from Task 3.
- Produces: summary labels for effective time, efficiency, estimated kills, and two-level protection.

- [ ] **Step 1: Add failing display contracts**

Extend `tmp/test-offline-reward-display.js`:

```js
assert.match(game, /掛機效率/);
assert.match(game, /estimatedKills/);
assert.match(game, /兩級上限/);
assert.match(game, /目前區域超出穩定掛機戰力/);
```

Create `tmp/offline-reward-browser.spec.js` using Playwright with this complete fixture and both required viewports:

```js
const { test, expect } = require('@playwright/test');

const viewports = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];

for (const viewport of viewports) {
  test(`offline reward summary ${viewport.name}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('http://127.0.0.1:8321/index.html');
    await page.waitForFunction(() => typeof window.showOfflineRewardsListModal === 'function');
    await page.evaluate(() => window.showOfflineRewardsListModal({
      modelVersion:2,offlineTime:28800000,offlineHours:8,
      timeCoefficient:1,efficiencyCoefficient:1,bonusCoefficient:1,
      goldMultiplier:1,expMultiplier:1,goldReward:1250,expReward:900,
      baseGoldPerHour:100,baseExpPerHour:100,shardReward:4,
      itemDrops:[],consumableDrops:[],cardDrops:[],shardDrops:{},
      companionExpReward:0,petExpReward:0,efficiencyPercent:25,
      efficiencyLabel:'無法穩定擊敗',estimatedKills:18,twoLevelExpCap:1200,
    }));
    const sheet = page.locator('.offline-reward-sheet');
    await expect(sheet).toContainText('掛機效率');
    await expect(sheet).toContainText('預估有效擊殺');
    await expect(sheet).toContainText('目前區域超出穩定掛機戰力');
    const overflow = await sheet.evaluate(el => el.scrollWidth > el.clientWidth + 1);
    expect(overflow).toBe(false);
  });
}
```

- [ ] **Step 2: Run display contract and verify failure**

Run: `node tmp/test-offline-reward-display.js`

Expected: FAIL because `掛機效率` is absent.

- [ ] **Step 3: Render model-v2 summary metadata with a legacy fallback**

Back up `css/xuanyuan-theme.css`, then in `showOfflineRewardsListModal(rewards)` derive safe defaults:

```js
const isModelV2 = rewards.modelVersion === 2;
const efficiencyPercent = isModelV2 ? Math.max(25,Math.min(100,Number(rewards.efficiencyPercent) || 25)) : null;
const efficiencyLabel = isModelV2 ? rewards.efficiencyLabel : '';
const estimateHtml = isModelV2 ? `<div class="offline-simulation-summary"><span>掛機效率 <b>${efficiencyPercent}% · ${escapeEquipmentSlotText(efficiencyLabel)}</b></span><span>預估有效擊殺 <b>${Math.max(0,Math.floor(Number(rewards.estimatedKills) || 0)).toLocaleString()}</b></span><span>歷練保護 <b>兩級上限</b></span></div>` : '';
const warningHtml = isModelV2 && efficiencyPercent === 25 ? '<p class="offline-efficiency-warning">目前區域超出穩定掛機戰力</p>' : '';
```

Insert `estimateHtml` and `warningHtml` below the existing efficiency line. Add these rules beside `.offline-efficiency-line` in `css/xuanyuan-theme.css`:

```css
.offline-simulation-summary { display:flex; flex-wrap:wrap; gap:6px 18px; padding:10px 0; color:#d0c6b3; font-size:.76rem; }
.offline-simulation-summary span { min-width:0; }
.offline-simulation-summary b { color:#79ddb0; font-size:.82rem; }
.offline-efficiency-warning { margin:0 0 10px; padding:8px 10px; border:1px solid rgba(230,157,76,.45); background:rgba(137,72,29,.18); color:#ffd39a; font-size:.8rem; }
@media (max-width: 520px) {
  .offline-simulation-summary { display:grid; grid-template-columns:1fr; gap:5px; }
}
```

- [ ] **Step 4: Run display and browser tests**

Start the existing local server with `start_server.bat` or `python -m http.server 8321`, then run:

```powershell
node tmp/test-offline-reward-display.js
npx playwright test tmp/offline-reward-browser.spec.js --reporter=line
```

Expected: display test PASS; Playwright reports both viewports PASS with no horizontal overflow.

- [ ] **Step 5: Commit the summary UI**

```powershell
git add -- js/game.js css/xuanyuan-theme.css tmp/test-offline-reward-display.js tmp/offline-reward-browser.spec.js
git commit -m "feat: explain offline reward efficiency"
```

### Task 5: Regression registration and final verification

**Files:**
- Modify: `tmp/run-region-world-phase-one-regression.js:31-38`

**Interfaces:**
- Consumes: all Task 1-4 tests.
- Produces: one regression runner that fails fast on the new model.

- [ ] **Step 1: Register the model test**

Insert immediately before `tmp/test-offline-auto-claim.js`:

```js
'tmp/test-offline-reward-model.js',
```

- [ ] **Step 2: Run syntax and focused regression checks**

Run:

```powershell
node --check js/offline-reward-model.js
node --check js/game.js
node tmp/test-offline-reward-model.js
node tmp/test-offline-reward-balance.js
node tmp/test-offline-auto-claim.js
node tmp/test-offline-reward-display.js
node tmp/test-title-loadout-offline.js
node tmp/test-region-world-save-migration.js
node tmp/test-cultivation-save-migration.js
```

Expected: every command exits 0 with its PASS marker.

- [ ] **Step 3: Run the existing region-world regression runner**

Run: `node tmp/run-region-world-phase-one-regression.js`

Expected: runner reaches its final `PASS <count>/<count> region world phase-one regression` line. If an unrelated pre-existing failure occurs, record the exact test and error; do not modify unrelated code.

- [ ] **Step 4: Repeat responsive browser verification**

Run: `npx playwright test tmp/offline-reward-browser.spec.js --reporter=line`

Expected: desktop and mobile scenarios PASS; browser console has no new errors.

- [ ] **Step 5: Inspect scope and whitespace**

Run:

```powershell
git diff --check
git status --short
git diff --stat
```

Expected: no whitespace errors; only planned source/test files plus known pre-existing user changes appear. Do not stage `.bak` or unrelated files.

- [ ] **Step 6: Commit regression registration**

```powershell
git add -- tmp/run-region-world-phase-one-regression.js
git commit -m "test: cover offline reward rebalance"
```

## Completion Criteria

- New claims cap at 8 effective hours and two levels while old pending claims remain unchanged.
- Combat efficiency is deterministic, bounded, and tested at all four threshold edges.
- Reward quantities respect 3 equipment checks, 4 consumable checks, and 1 card check.
- Successful claims recalculate player derived stats once; rejected claims remain atomic.
- Summary UI explains efficiency and protection at desktop/mobile widths without overflow.
- Focused tests and the existing region-world regression runner pass, or any unrelated pre-existing failure is reported with exact evidence.
