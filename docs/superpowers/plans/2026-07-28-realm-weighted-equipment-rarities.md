# Realm-Weighted Equipment Rarities Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the eight equipment grades with ten realm-weighted grades（十階品階）, make set membership（套裝身分）an independent property, and preserve old saves（舊存檔）.

**Architecture:** Add one pure browser-global rarity module that owns grade metadata, interpolation, rolling, set chance, set detection, and legacy-item normalization. Keep `game.js` as the integration layer for equipment generation and persistence, while existing UI files consume the shared catalog instead of duplicating labels or colors.

**Tech Stack:** Static HTML, browser JavaScript, Node.js regression scripts using `assert`, existing CSS design system.

## Global Constraints

- Grade order is exactly `common`, `uncommon`, `fine`, `rare`, `epic`, `legendary`, `mythic`, `eternal`, `world`, `primordial`.
- Display labels are exactly 塵胚、淬鋒、蘊靈、銘紋、凝魄、通玄、承道、映天、鎮界、太初.
- Every current realm gives every grade a positive probability; higher realms monotonically shift expected value upward.
- Region combat uses selected realm difficulty; sources without difficulty use the player's current realm.
- Set chance interpolates from 1% at the first realm to 8% at the final realm.
- Set membership is independent from `rarity`; new set items retain a normal ten-grade rarity.
- Old equipment stats are never recalculated.
- Old `rarity: "set"` items become `rarity: "epic"` plus set membership, idempotently.
- Existing 3/6/9 set effects, equipment slots, one/two-hand rules, five-element effects, enhancement, reforging, and salvage behavior remain intact.
- Player-equipment sources include combat, exploration, shop（商店）, forging（煉器）, dungeons, and starter pack（新手禮包）.
- Verify both desktop and mobile（手機）layouts.
- Do not modify companion/card/pet rarity catalogs.
- Desktop and mobile UI must remain usable.

---

### Task 1: Add the pure ten-grade rarity engine

**Files:**
- Create: `js/equipment-rarity-system.js`
- Modify: `index.html:2755-2770`
- Create: `tmp/test-equipment-rarity-system.js`

**Interfaces:**
- Consumes: ordered realm objects shaped as `{ id: string }`.
- Produces: `window.EquipmentRaritySystem` with `grades`, `getGrade(id)`, `getWeights(realmId, realms)`, `rollGrade(realmId, realms, rng, minimumId)`, `getSetChance(realmId, realms)`, `isSetItem(item)`, and `normalizeLegacyItem(item)`.

- [ ] **Step 1: Write the failing engine test**

Create `tmp/test-equipment-rarity-system.js`:

```js
'use strict';
const assert = require('assert');
require('../js/equipment-rarity-system.js');

const system = globalThis.EquipmentRaritySystem;
const realms = Array.from({ length: 17 }, (_, index) => ({ id: `realm-${index}` }));
const ids = ['common','uncommon','fine','rare','epic','legendary','mythic','eternal','world','primordial'];
const labels = ['塵胚','淬鋒','蘊靈','銘紋','凝魄','通玄','承道','映天','鎮界','太初'];

assert.deepStrictEqual(system.grades.map(item => item.id), ids);
assert.deepStrictEqual(system.grades.map(item => item.label), labels);
for (const realm of realms) {
    const weights = system.getWeights(realm.id, realms);
    assert.strictEqual(weights.length, 10);
    assert.ok(weights.every(value => value > 0));
    assert.ok(Math.abs(weights.reduce((sum, value) => sum + value, 0) - 1) < 1e-9);
}
const expectedRanks = realms.map(realm =>
    system.getWeights(realm.id, realms).reduce((sum, weight, index) => sum + weight * index, 0)
);
for (let index = 1; index < expectedRanks.length; index += 1) {
    assert.ok(expectedRanks[index] >= expectedRanks[index - 1]);
}
assert.strictEqual(system.getSetChance(realms[0].id, realms), 0.01);
assert.strictEqual(system.getSetChance(realms[16].id, realms), 0.08);
assert.strictEqual(system.rollGrade(realms[0].id, realms, () => 0).id, 'common');
assert.strictEqual(system.rollGrade(realms[16].id, realms, () => 0.999999).id, 'primordial');
console.log('PASS equipment rarity system');
```

- [ ] **Step 2: Run the test and confirm the missing-module failure**

Run: `node tmp/test-equipment-rarity-system.js`

Expected: FAIL because `js/equipment-rarity-system.js` does not exist.

- [ ] **Step 3: Implement the shared catalog and interpolation**

Create `js/equipment-rarity-system.js` as an IIFE. Use these exact grade records:

```js
const grades = [
    ['common','塵胚','#9A948A',0.5,[0,1],0,1],
    ['uncommon','淬鋒','#63A89B',0.7,[1,1],5,2],
    ['fine','蘊靈','#4E91D8',0.9,[1,2],10,3],
    ['rare','銘紋','#8067C7',1.2,[2,2],20,5],
    ['epic','凝魄','#C95786',1.5,[2,3],35,8],
    ['legendary','通玄','#D8783F',2.0,[3,3],50,12],
    ['mythic','承道','#D6AD45',2.5,[3,4],65,20],
    ['eternal','映天','#39C5CE',3.3,[4,4],80,35],
    ['world','鎮界','#D94B46',4.2,[4,5],90,55],
    ['primordial','太初','#F1E4B5',5.2,[5,5],100,80],
].map(([id,label,color,budgetMultiplier,subAffixes,elementChance,shards], rank) =>
    Object.freeze({id,label,color,budgetMultiplier,subAffixes,elementChance,shards,rank})
);
```

Use the approved probability anchors, expressed as normalized arrays:

```js
const anchors = [
    { position:0, weights:[60,25,10,3.5,1,0.3,0.12,0.05,0.02,0.01] },
    { position:7 / 16, weights:[4,8,14,20,22,16,9,4.5,1.8,0.7] },
    { position:1, weights:[0.05,0.1,0.2,0.45,1.2,3,8,18,29,40] },
];
```

`getWeights` must clamp unknown realm IDs to the first realm, linearly interpolate between adjacent anchors, and normalize the result. `rollGrade` must honor an optional minimum rank by zeroing lower weights before normalization. `normalizeLegacyItem` must mutate only equipment-like objects, preserve all stats, convert old `set` rarity to `epic`, set `isSet: true`, and refresh `rarityLabel`/`color`.

- [ ] **Step 4: Load the module before `game.js`**

Add to `index.html` immediately after `region-realm-difficulty.js` and before `game.js`:

```html
<script src="js/equipment-rarity-system.js?v=realm-rarity-20260728a"></script>
```

- [ ] **Step 5: Verify the engine**

Run: `node tmp/test-equipment-rarity-system.js`

Expected: `PASS equipment rarity system`

- [ ] **Step 6: Commit the engine**

```powershell
git add -- js/equipment-rarity-system.js index.html tmp/test-equipment-rarity-system.js
git commit -m "feat: add realm-weighted equipment rarity engine"
```

---

### Task 2: Integrate ten grades and independent set rolls into equipment generation

**Files:**
- Modify: `js/game.js:861-868,2858-2900`
- Create: `tmp/test-realm-equipment-generation.js`

**Interfaces:**
- Consumes: `EquipmentRaritySystem.rollGrade`, `getSetChance`, `getGrade`, and `isSetItem`.
- Produces: generated equipment with `rarity` in the ten-grade catalog and optional `isSet`, `setName`, and `setPiece`.

- [ ] **Step 1: Write the failing generation contract test**

Create a source-level regression test that reads `js/game.js` and asserts:

```js
assert.match(game, /const RARITIES\s*=\s*window\.EquipmentRaritySystem\.grades/);
assert.match(game, /function getEquipmentRealmId\(dropContext/);
assert.match(game, /EquipmentRaritySystem\.rollGrade/);
assert.match(game, /EquipmentRaritySystem\.getSetChance/);
assert.doesNotMatch(generateItemSource, /selectedRarity\s*!==\s*'Set'/);
assert.match(generateItemSource, /isSet:\s*true/);
assert.match(createWeightedSource, /grade\.budgetMultiplier/);
assert.match(game, /world/);
assert.match(game, /primordial/);
```

Also expose the existing deterministic generation harness in the same way as current equipment tests and assert that a forced `world` and `primordial` grade produces matching labels, colors, positive primary stats, and the configured sub-affix limits.

- [ ] **Step 2: Run the test and confirm it fails on the old `Set` branch**

Run: `node tmp/test-realm-equipment-generation.js`

Expected: FAIL because `game.js` still uses `RARITIES[8]` and the old `Set` branch.

- [ ] **Step 3: Replace duplicated rarity metadata**

Set:

```js
const RARITIES = window.EquipmentRaritySystem.grades;
```

Extend compatibility maps to include both cases of `World`/`Primordial`, and source all budget multipliers, sub-affix ranges, element chances, colors, labels, and salvage shards from the shared grade record.

- [ ] **Step 4: Resolve the source realm**

Add:

```js
function getEquipmentRealmId(dropContext = null) {
    const selected = dropContext?.realmId;
    if (selected && CULTIVATION_REALMS.some(realm => realm.id === selected)) return selected;
    return gameState.player.cultivation?.realm || CULTIVATION_REALMS[0].id;
}
```

When combat builds `dropContext`, pass the selected region difficulty realm ID instead of the old coarse `dropTier`.

- [ ] **Step 5: Roll grade and set independently**

Refactor `generateItem` so it:

1. Resolves `realmId`.
2. Uses a forced grade only as `minimumId`; otherwise rolls normally.
3. Calls `createWeightedRegularEquipment` with the grade ID.
4. Independently rolls `rng() < getSetChance(realmId, CULTIVATION_REALMS)`.
5. If set succeeds, creates the regional set piece using the already rolled grade, sets `isSet: true`, and preserves existing set contracts.
6. Applies element generation using the rolled grade rather than `'set'`.

- [ ] **Step 6: Verify generation and existing equipment contracts**

Run:

```powershell
node tmp/test-realm-equipment-generation.js
node tmp/test-expanded-equipment-generation.js
node tmp/test-expanded-equipment-handedness-regression.js
node tmp/test-five-element-ten-piece-sets.js
node tmp/test-regional-equipment-affixes.js
```

Expected: all commands print PASS and exit 0.

- [ ] **Step 7: Commit generation integration**

```powershell
git add -- js/game.js tmp/test-realm-equipment-generation.js
git commit -m "feat: generate equipment grades by realm"
```

---

### Task 3: Migrate old saves without changing equipment stats

**Files:**
- Modify: `js/game.js:5814-5867`
- Create: `tmp/test-equipment-rarity-save-migration.js`

**Interfaces:**
- Consumes: `EquipmentRaritySystem.normalizeLegacyItem`.
- Produces: `migrateEquipmentRarities(state)` returning the same state object after idempotent inventory/equipment normalization.

- [ ] **Step 1: Write the failing migration test**

The test must construct a state containing:

- one equipped old `rarity: "set"` item,
- one inventory old `rarity: "set"` item,
- one old `eternal` item,
- one unknown-rarity item.

Snapshot every numeric stat before migration, call the exposed migration helper twice, then assert:

```js
assert.strictEqual(oldSet.rarity, 'epic');
assert.strictEqual(oldSet.isSet, true);
assert.strictEqual(oldSet.rarityLabel, '凝魄');
assert.deepStrictEqual(afterNumericStats, beforeNumericStats);
assert.strictEqual(eternal.rarityLabel, '映天');
assert.strictEqual(unknown.rarity, 'legacy_unknown');
assert.deepStrictEqual(afterSecondMigration, afterFirstMigration);
```

- [ ] **Step 2: Run and confirm the missing migration failure**

Run: `node tmp/test-equipment-rarity-save-migration.js`

Expected: FAIL because `migrateEquipmentRarities` is not implemented.

- [ ] **Step 3: Implement one traversal helper**

Add:

```js
function migrateEquipmentRarities(state) {
    if (!state || typeof state !== 'object') return state;
    const seen = new Set();
    const normalize = item => {
        if (!item || typeof item !== 'object' || seen.has(item)) return;
        seen.add(item);
        window.EquipmentRaritySystem.normalizeLegacyItem(item);
    };
    (state.inventory || []).forEach(normalize);
    Object.values(state.player?.equipment || {}).forEach(normalize);
    (state.iteration?.reincarnationEquipment || []).forEach(normalize);
    return state;
}
```

Call it from `migrateGameData` after equipment-slot migration and before assigning `gameState`.

- [ ] **Step 4: Verify migration and load regressions**

Run:

```powershell
node tmp/test-equipment-rarity-save-migration.js
node tmp/test-equipment-slot-integration.js
node tmp/test-load-cancels-active-battle.js
node tmp/test-unload-cancels-battle-hp-loss.js
```

Expected: all commands exit 0.

- [ ] **Step 5: Commit migration**

```powershell
git add -- js/game.js tmp/test-equipment-rarity-save-migration.js
git commit -m "fix: migrate legacy equipment rarities"
```

---

### Task 4: Connect every equipment source to realm-aware generation

**Files:**
- Modify: `js/game.js:2898-2900,3371-3412,3731-3748,3818-3820,5200-5215`
- Create: `tmp/test-realm-equipment-source-wiring.js`

**Interfaces:**
- Consumes: `generateItem(enemyType, minimumRarity, rng, { realmId, regionIndex })`.
- Produces: all player-equipment sources routed through the same realm-aware generator.

- [ ] **Step 1: Write the failing source-wiring test**

Read `game.js`, isolate the functions for starter pack, dungeon reward, time-cycle dungeon, set-box shop, gambler fallback, and combat drops. Assert each passes either the selected region realm or player realm into `generateItem`/`createWeightedRegularEquipment`. Assert no player-equipment source assigns `RARITIES[8]`, `rarity:'set'`, or `rarity:"set"`.

- [ ] **Step 2: Run and confirm the old fixed-rarity paths fail**

Run: `node tmp/test-realm-equipment-source-wiring.js`

Expected: FAIL on starter pack, dungeon, and set-box fixed-rarity paths.

- [ ] **Step 3: Route non-combat sources through the shared context**

Add:

```js
function getPlayerEquipmentDropContext(regionIndex = gameState.region) {
    return {
        regionIndex,
        realmId: gameState.player.cultivation?.realm || CULTIVATION_REALMS[0].id,
    };
}
```

Use it for starter packs, shops, forging, fixed rewards, and dungeons without realm selection. Preserve each source's old forced rarity as a minimum grade. Combat and exploration must use the selected region difficulty realm.

- [ ] **Step 4: Convert set boxes**

Set boxes still guarantee set membership, but first roll a normal grade from the player's current realm, then create the set piece with that grade and `isSet: true`.

- [ ] **Step 5: Verify all source wiring**

Run:

```powershell
node tmp/test-realm-equipment-source-wiring.js
node tmp/test-starter-pack-system.js
node tmp/test-battle-loot-reveal.js
node tmp/test-dungeon-battle-ui-wiring.js
node tmp/test-region-drop-tier-flow.js
```

Expected: all commands exit 0.

- [ ] **Step 6: Commit source integration**

```powershell
git add -- js/game.js tmp/test-realm-equipment-source-wiring.js
git commit -m "feat: apply realm grades to equipment sources"
```

---

### Task 5: Update filters, dual labels, automation, and cache keys

**Files:**
- Modify: `index.html:2349-2436,2755-2785`
- Modify: `js/game.js:6101-6115`
- Modify: `js/bag-enhance.js`
- Modify: `js/luxury-card-renderer.js`
- Modify: `css/xuanyuan-theme.css`
- Create: `tmp/test-equipment-rarity-ui.js`

**Interfaces:**
- Consumes: `EquipmentRaritySystem.grades`, `getGrade`, and `isSetItem`.
- Produces: eleven filter controls, intersection filtering, dual grade/set badges, and ten-grade auto-salvage.

- [ ] **Step 1: Write the failing UI contract test**

Assert:

```js
for (const id of ['common','uncommon','fine','rare','epic','legendary','mythic','eternal','world','primordial','set']) {
    assert.match(html, new RegExp(`id="salvage-${id}"`));
}
assert.match(game, /salvage-world/);
assert.match(game, /salvage-primordial/);
assert.match(uiSources, /EquipmentRaritySystem\.isSetItem/);
assert.match(uiSources, /equipment-grade-badge/);
assert.match(uiSources, /equipment-set-badge/);
assert.match(css, /\.equipment-grade-badge/);
assert.match(css, /\.equipment-set-badge/);
assert.match(css, /\.rarity-primordial/);
```

The filter fixture must prove: grade only matches grade, set only matches every set, and grade plus set uses intersection.

- [ ] **Step 2: Run and confirm missing controls and badges**

Run: `node tmp/test-equipment-rarity-ui.js`

Expected: FAIL because `world`, `primordial`, and dual badges are absent.

- [ ] **Step 3: Render the eleven controls**

Update the auto-salvage/filter markup to include ten grade checkboxes using the approved labels and colors, plus the separate set checkbox. Keep the existing element IDs for the first eight grades and add `salvage-world` and `salvage-primordial`.

- [ ] **Step 4: Implement intersection semantics**

Treat selected grade IDs as one group and set as a separate boolean:

```js
const matchesGrade = selectedGrades.length === 0 || selectedGrades.includes(item.rarity);
const matchesSet = !setOnly || window.EquipmentRaritySystem.isSetItem(item);
return matchesGrade && matchesSet;
```

Use `isSetItem` for `protectSet`, auto-salvage, bag filtering, and dual-badge rendering; do not compare `item.rarity === 'set'` in new UI logic.

- [ ] **Step 5: Add restrained badge styling**

Use grade color for name/border/badge. Add `.rarity-primordial` with ivory text, pale-gold outline, and low-motion glow. Add an independent green-to-gold `.equipment-set-badge`. At `max-width: 760px`, allow badge rows to wrap without horizontal overflow.

- [ ] **Step 6: Bump cache keys**

Update query strings for every modified static JS/CSS asset to `realm-rarity-20260728a`.

- [ ] **Step 7: Verify UI contracts and syntax**

Run:

```powershell
node tmp/test-equipment-rarity-ui.js
node tmp/test-auto-salvage-integrity.js
node tmp/test-expanded-equipment-ui.js
node tmp/test-expanded-equipment-ui-review.js
node --check js/game.js
node --check js/bag-enhance.js
node --check js/luxury-card-renderer.js
git diff --check
```

Expected: all commands exit 0.

- [ ] **Step 8: Verify rendered desktop and mobile UI**

Serve with `python -m http.server 8321`, open `http://localhost:8321/index.html`, and verify:

- desktop viewport shows eleven readable controls,
- mobile viewport at 390×844 wraps controls without clipping,
- a set item shows both grade and set badges,
- no console errors,
- modified assets return HTTP 200.

- [ ] **Step 9: Commit UI integration**

```powershell
git add -- index.html js/game.js js/bag-enhance.js js/luxury-card-renderer.js css/xuanyuan-theme.css tmp/test-equipment-rarity-ui.js
git commit -m "feat: display ten equipment grades and set badges"
```

---

### Task 6: Run the final focused regression gate

**Files:**
- Modify only if a failure is caused by this feature.

**Interfaces:**
- Consumes: all preceding tasks.
- Produces: fresh evidence for release readiness.

- [ ] **Step 1: Run the complete focused suite**

```powershell
node tmp/test-equipment-rarity-system.js
node tmp/test-realm-equipment-generation.js
node tmp/test-equipment-rarity-save-migration.js
node tmp/test-realm-equipment-source-wiring.js
node tmp/test-equipment-rarity-ui.js
node tmp/test-expanded-equipment-generation.js
node tmp/test-expanded-equipment-handedness-regression.js
node tmp/test-five-element-ten-piece-sets.js
node tmp/test-regional-equipment-affixes.js
node tmp/test-auto-salvage-integrity.js
node tmp/test-starter-pack-system.js
node tmp/test-battle-loot-reveal.js
node tmp/test-region-drop-tier-flow.js
node --check js/equipment-rarity-system.js
node --check js/game.js
git diff --check
```

Expected: every command exits 0 with no assertion failures.

- [ ] **Step 2: Review the final diff**

Run:

```powershell
git status --short
git diff --stat HEAD~5..HEAD
git log -6 --oneline
```

Confirm only intended feature files/tests were committed and pre-existing backup/brainstorm files remain untouched.

- [ ] **Step 3: Record final browser evidence**

Recheck desktop and mobile, capture the grade filter and one dual-badge set item, and report any unrelated existing console/network warnings separately.
