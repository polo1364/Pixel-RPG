# Region and Realm Monster Affixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Scale monster affix counts from zero to five using equal region and realm progress, add three exclusive affixes for each of ten regions, apply all affix rewards correctly, and show every active affix in a compact second row.

**Architecture:** Keep the existing affix catalog and combat application code in `js/game.js`, adding small pure helpers for progress normalization, probability interpolation, target-count rolling, and compatible selection. Continue using `enemy.affixes` and `enemy.rewardMultipliers` as the runtime contract so skills, combat, codex, and saves remain compatible. Extend the existing `js/ui-enhance.js` affix tag renderer and theme CSS instead of creating a second battle-card component.

**Tech Stack:** Browser JavaScript, DOM/CSS, Node.js assertion scripts, Playwright browser verification.

## Global Constraints

- Region and realm progress have equal weight.
- Monster affix count is zero through five; five is the hard maximum.
- First region plus lowest realm preserves the current normal, elite, and boss count probabilities.
- Special bosses keep all fixed abilities and only receive compatible random affixes up to five total.
- Ten regions each have one basic, one advanced, and one boss-only regional affix.
- Universal affixes remain available in every region; regional affixes remain exclusive to their region.
- Existing duplicate prevention, major-survival mutual exclusion, effect caps, monster IDs, skills, images, and save compatibility remain intact.
- Desktop and mobile must show every affix without horizontal scrolling.

---

## File Map

- Modify `js/game.js`: affix catalogs, progress/count calculation, selection, special-boss merge, reward consumption, and test hooks.
- Modify `js/ui-enhance.js`: render the clean monster name and complete zero-to-five affix tag row.
- Modify `css/xuanyuan-theme.css`: compact desktop and wrapping mobile affix-row styling.
- Modify `service-worker.js`: bump the static cache version after JavaScript/CSS changes.
- Create `tmp/test-region-realm-monster-affixes.js`: deterministic logic, catalog, compatibility, caps, and reward tests.
- Create `tmp/region-realm-monster-affixes-browser.spec.js`: desktop/mobile rendered UI contract.
- Modify `tmp/run-region-world-phase-one-regression.js`: include the new deterministic test.

### Task 1: Progress score and zero-to-five count distribution

**Files:**
- Modify: `js/game.js:1952-1962`
- Create: `tmp/test-region-realm-monster-affixes.js`

**Interfaces:**
- Produces: `getMonsterAffixProgress(regionIndex, regionCount, realmIndex, realmCount): number`
- Produces: `getMonsterAffixCountWeights(monsterType, progress): number[]`
- Produces: `rollMonsterAffixCount(monsterType, progress, rng): number`
- Consumes: `REGIONS`, `CULTIVATION_REALMS`, and the active region-realm difficulty ID.

- [ ] **Step 1: Write the failing deterministic test**

Create a Node assertion test that loads the exported test hooks and checks exact endpoints plus monotonic averages:

```js
const assert = require('assert');
const hooks = require('./load-game-affix-hooks');

assert.strictEqual(hooks.getMonsterAffixProgress(0, 10, 0, 16), 0);
assert.strictEqual(hooks.getMonsterAffixProgress(9, 10, 15, 16), 1);
assert.deepStrictEqual(hooks.getMonsterAffixCountWeights('normal', 0), [0.70, 0.30, 0, 0, 0, 0]);
assert.deepStrictEqual(hooks.getMonsterAffixCountWeights('elite', 0), [0.20, 0.55, 0.25, 0, 0, 0]);
assert.deepStrictEqual(hooks.getMonsterAffixCountWeights('boss', 0), [0, 0, 0.65, 0.35, 0, 0]);
assert.deepStrictEqual(hooks.getMonsterAffixCountWeights('normal', 1), [0.05, 0.15, 0.30, 0.25, 0.15, 0.10]);
assert.deepStrictEqual(hooks.getMonsterAffixCountWeights('elite', 1), [0, 0.05, 0.15, 0.25, 0.30, 0.25]);
assert.deepStrictEqual(hooks.getMonsterAffixCountWeights('boss', 1), [0, 0, 0.05, 0.15, 0.35, 0.45]);
```

The loader may evaluate only the pure helper block from `js/game.js` in `vm`; it must not copy production formulas into the test.

- [ ] **Step 2: Run the test and confirm the red state**

Run: `node tmp/test-region-realm-monster-affixes.js`

Expected: FAIL because the progress and five-count helpers do not exist.

- [ ] **Step 3: Add the minimal pure helpers**

Add endpoint tables and interpolation:

```js
const MONSTER_AFFIX_COUNT_ENDPOINTS = {
    normal: {
        early: [0.70, 0.30, 0, 0, 0, 0],
        late: [0.05, 0.15, 0.30, 0.25, 0.15, 0.10]
    },
    elite: {
        early: [0.20, 0.55, 0.25, 0, 0, 0],
        late: [0, 0.05, 0.15, 0.25, 0.30, 0.25]
    },
    boss: {
        early: [0, 0, 0.65, 0.35, 0, 0],
        late: [0, 0, 0.05, 0.15, 0.35, 0.45]
    }
};

function normalizeAffixProgress(index, count) {
    const last = Math.max(0, Math.floor(Number(count) || 0) - 1);
    if (last === 0) return 0;
    return Math.min(1, Math.max(0, Math.floor(Number(index) || 0) / last));
}

function getMonsterAffixProgress(regionIndex, regionCount, realmIndex, realmCount) {
    return (normalizeAffixProgress(regionIndex, regionCount) +
        normalizeAffixProgress(realmIndex, realmCount)) / 2;
}

function getMonsterAffixCountWeights(monsterType, progress) {
    const endpoint = MONSTER_AFFIX_COUNT_ENDPOINTS[monsterType] || MONSTER_AFFIX_COUNT_ENDPOINTS.normal;
    const t = Math.min(1, Math.max(0, Number(progress) || 0));
    return endpoint.early.map((value, index) =>
        Number((value + (endpoint.late[index] - value) * t).toFixed(12))
    );
}

function rollMonsterAffixCount(monsterType, progress, rng = Math.random) {
    const weights = getMonsterAffixCountWeights(monsterType, progress);
    let roll = Math.min(0.999999999, Math.max(0, Number(rng()) || 0));
    for (let count = 0; count < weights.length; count += 1) {
        roll -= weights[count];
        if (roll < 0) return count;
    }
    return 5;
}
```

- [ ] **Step 4: Wire actual region and realm indices into generation**

Resolve the realm index from the active difficulty ID and pass the computed progress into `generateMonsterAffixes`. Do not use `regionMultiplier` as a proxy.

```js
const realmIndex = Math.max(0, CULTIVATION_REALMS.findIndex(realm => realm.id === realmDifficulty));
const affixProgress = getMonsterAffixProgress(
    regionIndex, REGIONS.length, realmIndex, CULTIVATION_REALMS.length
);
generateMonsterAffixes(enemy, regionIndex, affixProgress);
```

- [ ] **Step 5: Run the focused test**

Run: `node tmp/test-region-realm-monster-affixes.js`

Expected: PASS for endpoint distributions, clamping, and monotonic sampling.

- [ ] **Step 6: Commit**

```powershell
git add -- js/game.js tmp/test-region-realm-monster-affixes.js
git commit -m "feat: scale monster affix counts by region and realm"
```

### Task 2: Thirty regional affixes and compatible five-affix selection

**Files:**
- Modify: `js/game.js:1937-1995`
- Modify: `tmp/test-region-realm-monster-affixes.js`

**Interfaces:**
- Consumes: `rollMonsterAffixCount(monsterType, progress, rng)`
- Produces: `selectMonsterAffixes(monsterType, regionIndex, targetCount, selected, rng): object[]`
- Preserves: `enemy.affixes`, `enemy.affixEffects`, `enemy.prefix`, `enemy.infix`, `enemy.suffix`.

- [ ] **Step 1: Extend the failing test for the regional catalog**

Assert that each index `0..9` has exactly three records with tiers `basic`, `advanced`, and `boss`, and that selecting region 7 can never return a region 0 affix. Assert that five deterministic selections contain five unique IDs and no two major-survival affixes.

- [ ] **Step 2: Run the test and confirm it fails**

Run: `node tmp/test-region-realm-monster-affixes.js`

Expected: FAIL because regions 4 through 9 and boss-tier regional records are absent.

- [ ] **Step 3: Expand `REGIONAL_MONSTER_AFFIXES` to the approved 30 records**

Retain the eight existing IDs and values. Add the approved records from the design spec with stable snake-case IDs:

```js
{id:'azure_cloud', name:'青雲', tier:'boss', regions:[0],
 effect:{allStatsMultiplier:1.22,dodgeChance:0.08}, reward:{goldMultiplier:1.40,expMultiplier:1.40}},
{id:'mountain_seal', name:'鎮岳', tier:'boss', regions:[1],
 effect:{hpMultiplier:1.45,damageReduction:0.15}, reward:{goldMultiplier:1.42,expMultiplier:1.42}},
{id:'scarlet_glow', name:'赤霞', tier:'boss', regions:[2],
 effect:{atkMultiplier:1.35,elementalAttack:true}, reward:{goldMultiplier:1.42,expMultiplier:1.42}},
{id:'nether_return', name:'冥返', tier:'boss', regions:[3],
 effect:{revive:true,revivePercent:0.25}, reward:{goldMultiplier:1.48,expMultiplier:1.48,dropBonus:0.20}},
{id:'wind_patrol', name:'風巡', tier:'basic', regions:[4],
 effect:{dodgeChance:0.10,atkMultiplier:1.10}, reward:{goldMultiplier:1.15,expMultiplier:1.15}},
{id:'thunder_judgment', name:'雷罰', tier:'advanced', regions:[4],
 effect:{armorPen:0.18,doubleAttackChance:0.15}, reward:{goldMultiplier:1.27,expMultiplier:1.27}},
{id:'heavenly_might', name:'天威', tier:'boss', regions:[4],
 effect:{atkMultiplier:1.38,critRate:0.10}, reward:{goldMultiplier:1.43,expMultiplier:1.43}},
{id:'tribulation_flame', name:'劫火', tier:'basic', regions:[5],
 effect:{atkMultiplier:1.16,reflect:0.06}, reward:{goldMultiplier:1.15,expMultiplier:1.15}},
{id:'fallen_immortal', name:'殘仙', tier:'advanced', regions:[5],
 effect:{critRate:0.08,armorPen:0.16}, reward:{goldMultiplier:1.26,expMultiplier:1.26}},
{id:'ten_thousand_tribulations', name:'萬劫', tier:'boss', regions:[5],
 effect:{atkMultiplier:1.32,damageReduction:0.12}, reward:{goldMultiplier:1.42,expMultiplier:1.42}},
{id:'stellar_radiance', name:'星輝', tier:'basic', regions:[6],
 effect:{critRate:0.07,critDamage:0.18}, reward:{goldMultiplier:1.16,expMultiplier:1.16}},
{id:'stellar_stride', name:'星行', tier:'advanced', regions:[6],
 effect:{stackingAtk:0.025,maxStacks:5}, reward:{goldMultiplier:1.25,expMultiplier:1.25}},
{id:'falling_star', name:'星墜', tier:'boss', regions:[6],
 effect:{atkMultiplier:1.30,doubleAttackChance:0.18}, reward:{goldMultiplier:1.43,expMultiplier:1.43}},
{id:'immortal_armor', name:'仙甲', tier:'basic', regions:[7],
 effect:{defMultiplier:1.18,damageReduction:0.05}, reward:{goldMultiplier:1.14,expMultiplier:1.14}},
{id:'immortal_law', name:'仙律', tier:'advanced', regions:[7],
 effect:{defMultiplier:1.28,reflect:0.10}, reward:{goldMultiplier:1.26,expMultiplier:1.26}},
{id:'grand_void', name:'太虛', tier:'boss', regions:[7],
 effect:{allStatsMultiplier:1.25,regen:0.03}, reward:{goldMultiplier:1.45,expMultiplier:1.45}},
{id:'dragon_blood', name:'龍血', tier:'basic', regions:[8],
 effect:{hpMultiplier:1.22,critRate:0.05}, reward:{goldMultiplier:1.16,expMultiplier:1.16}},
{id:'divine_law', name:'神律', tier:'advanced', regions:[8],
 effect:{armorPen:0.20,damageReduction:0.10}, reward:{goldMultiplier:1.28,expMultiplier:1.28}},
{id:'nine_heavens', name:'九霄', tier:'boss', regions:[8],
 effect:{allStatsMultiplier:1.28,doubleAttackChance:0.12}, reward:{goldMultiplier:1.48,expMultiplier:1.48}},
{id:'chaos_current', name:'混流', tier:'basic', regions:[9],
 effect:{damageVariance:0.18,atkMultiplier:1.10}, reward:{goldMultiplier:1.16,expMultiplier:1.16}},
{id:'world_devourer', name:'吞界', tier:'advanced', regions:[9],
 effect:{lifeSteal:0.18,armorPen:0.15}, reward:{goldMultiplier:1.30,expMultiplier:1.30}},
{id:'primordial_chaos', name:'混沌', tier:'boss', regions:[9],
 effect:{atkMultiplier:1.45,hpMultiplier:1.40,damageReduction:0.15},
 reward:{goldMultiplier:1.55,expMultiplier:1.55,dropBonus:0.20}}
```

- [ ] **Step 4: Generalize selection from three positions to five records**

Keep prefix/infix/suffix only as display metadata. Select the target number from compatible tier-filtered pools, preferring one regional affix when available and filling remaining slots from universal pools. Use `areMonsterAffixesCompatible` before every append, stop when no compatible candidate remains, and cap with `.slice(0, 5)`.

- [ ] **Step 5: Merge special-boss fixed abilities safely**

Start from a copied fixed-ability array, roll the boss target count, and request only `Math.max(0, targetCount - fixed.length)` additions. Exclude duplicate IDs, preserve fixed ordering, and call the same effect/reward accumulator used by ordinary affixes.

- [ ] **Step 6: Run focused and existing affix tests**

Run:

```powershell
node tmp/test-region-realm-monster-affixes.js
node tmp/test-affix-balance.js
node tmp/test-special-boss-compatibility.js
```

Expected: all three print PASS.

- [ ] **Step 7: Commit**

```powershell
git add -- js/game.js tmp/test-region-realm-monster-affixes.js
git commit -m "feat: add ten-region monster affix pools"
```

### Task 3: Affix reward and special-boss reward correctness

**Files:**
- Modify: `js/game.js:1970-1995`
- Modify: `js/game.js:2460-2505`
- Modify: `tmp/test-region-realm-monster-affixes.js`

**Interfaces:**
- Produces: `enemy.rewardMultipliers = {gold:number, exp:number, drop:number}`
- Consumes: this one contract in `victory`; no parallel `enemy.goldMultiplier`, `enemy.expMultiplier`, or `enemy.dropBonus` reward path remains.

- [ ] **Step 1: Add failing behavioral reward assertions**

Create deterministic enemies with one `goldMultiplier`, one `expMultiplier`, and one `dropBonus` affix. Invoke the extracted reward calculation and assert exact gold/experience multiplication and that a fixed random roll succeeds only after the affix drop bonus is included. Repeat for a special boss.

- [ ] **Step 2: Run the focused test and confirm it fails**

Run: `node tmp/test-region-realm-monster-affixes.js`

Expected: FAIL because `affixDropBonus` is calculated but unused and special bosses write a parallel reward shape.

- [ ] **Step 3: Normalize reward accumulation**

Make both ordinary and special bosses use:

```js
enemy.rewardMultipliers = {
    gold: totalGoldMult * specialBossBaseMultiplier,
    exp: totalExpMult * specialBossBaseMultiplier,
    drop: Math.min(totalDropBonus, 0.75)
};
```

For non-special enemies, `specialBossBaseMultiplier` is `1`.

- [ ] **Step 4: Apply drop bonus once in the actual item-drop roll**

Add `affixDropBonus` to the existing combined drop chance immediately before its current clamp. Do not multiply it again by affix count and do not change unrelated title, luck, streak, iteration, or buff bonuses.

- [ ] **Step 5: Run reward and regression tests**

Run:

```powershell
node tmp/test-region-realm-monster-affixes.js
node tmp/test-affix-balance.js
node tmp/run-region-world-phase-one-regression.js
```

Expected: PASS with no existing region-world regression failure.

- [ ] **Step 6: Commit**

```powershell
git add -- js/game.js tmp/test-region-realm-monster-affixes.js
git commit -m "fix: apply monster affix rewards consistently"
```

### Task 4: Compact complete affix row

**Files:**
- Modify: `js/ui-enhance.js:300-365`
- Modify: `css/xuanyuan-theme.css:6013-6121`
- Modify: `css/xuanyuan-theme.css:6488-6497`
- Create: `tmp/region-realm-monster-affixes-browser.spec.js`

**Interfaces:**
- Consumes: `enemy.baseName`, `enemy.affixes[0..4]`, affix `name`, `description`, `rarity`, and regional marker.
- Produces DOM: `.monster-affix-tags > .monster-affix-tag` with zero through five children.

- [ ] **Step 1: Write the failing desktop/mobile browser test**

At 1440×900 and 390×844, inject an enemy with five affixes, call the current battle-card update path, and assert:

```js
expect(await page.locator('.monster-affix-tag').count()).toBe(5);
await expect(page.locator('.battle-enemy-name')).toContainText('玄陰鬼將');
await expect(page.locator('.battle-enemy-name')).not.toContainText('幽冥狂暴星界');
const overflow = await page.locator('.monster-affix-tags').evaluate(el =>
    el.scrollWidth > el.clientWidth && getComputedStyle(el).overflowX !== 'visible'
);
expect(overflow).toBe(false);
```

Also assert each tag has a non-empty accessible label containing its name and description.

- [ ] **Step 2: Run the browser test and confirm it fails**

Run: `node tmp/region-realm-monster-affixes-browser.spec.js`

Expected: FAIL because the renderer handles only the current three positional seals/name contract.

- [ ] **Step 3: Render all affixes in the second row**

Use `enemy.baseName || enemy.name` for the main name and map every `enemy.affixes.slice(0, 5)` into a compact tag. Keep the existing tooltip content. Mark regional tags from the catalog metadata and assign stable tone classes by category rather than array position.

- [ ] **Step 4: Apply the approved A styling**

Set the tag container to `display:flex`, `flex-wrap:wrap`, `gap:3px`, and `overflow:visible`. Keep tags at the existing small type scale, use `white-space:nowrap`, and reduce mobile padding without hiding labels. Do not position the row over the portrait or HP bar.

- [ ] **Step 5: Run desktop and mobile browser verification**

Run: `node tmp/region-realm-monster-affixes-browser.spec.js`

Expected: PASS for both viewports with five visible tags, clean name, no horizontal overflow, and intact battle controls.

- [ ] **Step 6: Commit**

```powershell
git add -- js/ui-enhance.js css/xuanyuan-theme.css tmp/region-realm-monster-affixes-browser.spec.js
git commit -m "feat: show all monster affixes in battle"
```

### Task 5: Regression runner, cache, and final verification

**Files:**
- Modify: `tmp/run-region-world-phase-one-regression.js`
- Modify: `service-worker.js`

**Interfaces:**
- Consumes all previous tasks.
- Produces one repeatable logic regression command plus one rendered browser command.

- [ ] **Step 1: Add the new deterministic test to the region-world runner**

Insert `tmp/test-region-realm-monster-affixes.js` after the existing affix-balance test so failures stop the runner with the child process exit code.

- [ ] **Step 2: Bump the service-worker cache version**

Change only the existing cache-version token so browsers retrieve the modified JavaScript and CSS. Do not alter cached paths or fetch strategy.

- [ ] **Step 3: Run syntax checks**

Run:

```powershell
node --check js/game.js
node --check js/ui-enhance.js
node --check tmp/test-region-realm-monster-affixes.js
node --check tmp/region-realm-monster-affixes-browser.spec.js
```

Expected: no output and exit code 0.

- [ ] **Step 4: Run focused and full related tests**

Run:

```powershell
node tmp/test-region-realm-monster-affixes.js
node tmp/test-affix-balance.js
node tmp/test-special-boss-compatibility.js
node tmp/run-region-world-phase-one-regression.js
node tmp/region-realm-monster-affixes-browser.spec.js
```

Expected: every command exits 0 and prints its PASS summary.

- [ ] **Step 5: Inspect the rendered game**

Serve the project over HTTP, open the normal game page, force a five-affix final-region/highest-realm enemy through the deterministic test hook, and capture desktop plus mobile screenshots. Confirm the main name, all five labels, HP bar, portrait, automatic-battle controls, and tooltip content remain visible.

- [ ] **Step 6: Commit**

```powershell
git add -- service-worker.js tmp/run-region-world-phase-one-regression.js
git commit -m "test: verify region realm monster affixes"
```
