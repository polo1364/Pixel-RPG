# Starter Pack Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the current birth starter pack with an atomic, useful-but-random `starter_pack_v2` containing three Fine-or-Rare equipment items, one Common companion, two Common cards, and one balanced random supply bundle with capped iteration scaling.

**Architecture:** Add a small pure `StarterPackSystem` module that owns weights, iteration scaling, and supply definitions. Keep `game.js` responsible for adapting those decisions to the existing equipment, inventory, companion, card, UI, save, and reincarnation APIs. Build the complete reward batch before mutating state, preflight it against a simulated post-consumption inventory, then commit once with equipment automation disabled.

**Tech Stack:** Static HTML, browser JavaScript IIFEs, Node `assert`/`vm` regression tests, existing Playwright browser QA.

## Global Constraints

- Preserve the existing consumable subtype `starter_pack`.
- Starter packs remain manual-use inventory items.
- Every pack contains exactly three equipment items, one Common companion, two Common cards, and one supply bundle.
- The first equipment category uses weights `one_hand: 10` and `two_hand: 8`.
- The other two equipment categories use `EquipmentHandSystem.DROP_WEIGHTS` independently and may repeat.
- Every equipment item is Fine or Rare; base Rare chance is 15%.
- Rare chance is `min(30%, 15% + iterationCount × 3%)`.
- Supply multiplier is `min(1.5, 1 + iterationCount × 10%)`; discrete quantities and gold round down.
- Supply bundles each have 25% probability and use the exact values in the approved spec.
- Equipment delivery must not trigger automatic equipment.
- Capacity preflight counts stack merges and the slot released by consuming the current starter pack.
- Capacity failure consumes nothing and mutates no rewards, currency, materials, collection, statistics, quests, or logs other than the failure message.
- Existing duplicate companion and card behavior remains unchanged.
- Existing unclaimed starter packs in old saves use the new rules; already-opened packs are not reissued.
- Reincarnation starter packs scale from the iteration count at opening time.
- Reward UI must work on desktop and mobile with one vertical scroll owner.
- Do not change birth skills, classes, build resonance, normal regional drop rates, or reincarnation rewards outside the starter pack.

---

### Task 1: Add the Pure Starter Pack Rules Module

**Files:**
- Create: `js/starter-pack-system.js`
- Modify: `index.html:2698-2702`
- Create: `tmp/test-starter-pack-system.js`

**Interfaces:**
- Consumes: `EquipmentHandSystem.DROP_WEIGHTS`.
- Produces:
  - `window.StarterPackSystem.VERSION === 'starter_pack_v2'`
  - `getRareChance(iterationCount: number): number`
  - `getSupplyMultiplier(iterationCount: number): number`
  - `rollWeaponCategory(rng: () => number): 'one_hand' | 'two_hand'`
  - `rollEquipmentCategory(rng: () => number): string`
  - `rollRarity(iterationCount: number, rng: () => number): 'Fine' | 'Rare'`
  - `rollSupply(iterationCount: number, rng: () => number): SupplyReward`
  - `buildRewardPlan(iterationCount: number, rng: () => number): StarterPackPlan`

- [ ] **Step 1: Write the failing pure-rule test**

Create `tmp/test-starter-pack-system.js` with deterministic boundary assertions:

```js
const assert = require('assert');
global.EquipmentHandSystem = require('../js/equipment-hand-system.js');
const StarterPackSystem = require('../js/starter-pack-system.js');

assert.strictEqual(StarterPackSystem.VERSION, 'starter_pack_v2');
assert.strictEqual(StarterPackSystem.getRareChance(0), 0.15);
assert.strictEqual(StarterPackSystem.getRareChance(3), 0.24);
assert.strictEqual(StarterPackSystem.getRareChance(99), 0.30);
assert.strictEqual(StarterPackSystem.getSupplyMultiplier(0), 1);
assert.strictEqual(StarterPackSystem.getSupplyMultiplier(3), 1.3);
assert.strictEqual(StarterPackSystem.getSupplyMultiplier(99), 1.5);

assert.strictEqual(StarterPackSystem.rollWeaponCategory(() => 0), 'one_hand');
assert.strictEqual(StarterPackSystem.rollWeaponCategory(() => (10 / 18) - 0.000001), 'one_hand');
assert.strictEqual(StarterPackSystem.rollWeaponCategory(() => 10 / 18), 'two_hand');

assert.strictEqual(StarterPackSystem.rollRarity(0, () => 0.149999), 'Rare');
assert.strictEqual(StarterPackSystem.rollRarity(0, () => 0.15), 'Fine');
assert.strictEqual(StarterPackSystem.rollRarity(99, () => 0.299999), 'Rare');
assert.strictEqual(StarterPackSystem.rollRarity(99, () => 0.30), 'Fine');

const supplies = [0, 0.25, 0.50, 0.75].map(value =>
  StarterPackSystem.rollSupply(0, () => value)
);
assert.deepStrictEqual(supplies.map(supply => supply.id), [
  'medicine', 'endurance', 'forging', 'cultivation'
]);
assert.deepStrictEqual(supplies[0].items, [{ kind: 'hp', quantity: 30 }]);
assert.deepStrictEqual(supplies[1].items, [
  { kind: 'hp', quantity: 18 },
  { kind: 'ap', quantity: 2 }
]);
assert.deepStrictEqual(supplies[2].items, [
  { kind: 'hp', quantity: 15 },
  { kind: 'enhanceStone', quantity: 8 }
]);
assert.deepStrictEqual(supplies[3].items, [
  { kind: 'hp', quantity: 15 },
  { kind: 'exp', quantity: 1 },
  { kind: 'gold', quantity: 300 }
]);

const capped = StarterPackSystem.rollSupply(99, () => 0.75);
assert.deepStrictEqual(capped.items, [
  { kind: 'hp', quantity: 22 },
  { kind: 'exp', quantity: 1 },
  { kind: 'gold', quantity: 450 }
]);

// buildRewardPlan consumes seven rolls:
// weapon category, three rarities, two extra categories, and supply.
const values = [0, 0, 0, 0, 0, 0, 0];
const plan = StarterPackSystem.buildRewardPlan(0, () => values.shift());
assert.strictEqual(plan.version, 'starter_pack_v2');
assert.strictEqual(plan.equipment.length, 3);
assert.strictEqual(plan.equipment[0].category, 'one_hand');
assert.strictEqual(plan.companionCount, 1);
assert.strictEqual(plan.cardCount, 2);
```

- [ ] **Step 2: Run the test and verify RED**

Run:

```powershell
node tmp/test-starter-pack-system.js
```

Expected: FAIL because `js/starter-pack-system.js` does not exist.

- [ ] **Step 3: Implement the pure module**

Create `js/starter-pack-system.js` as a browser/CommonJS IIFE. Use immutable supply definitions and clamp RNG to `[0, 0.9999999999]`.

```js
(function (root, factory) {
    const api = factory(root && root.EquipmentHandSystem);
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (root) root.StarterPackSystem = api;
})(typeof window !== 'undefined' ? window : globalThis, function (EquipmentHandSystem) {
    const VERSION = 'starter_pack_v2';
    const SUPPLIES = Object.freeze([
        Object.freeze({ id: 'medicine', name: '丹藥補給', items: Object.freeze([{ kind: 'hp', quantity: 30 }]) }),
        Object.freeze({ id: 'endurance', name: '續戰補給', items: Object.freeze([{ kind: 'hp', quantity: 18 }, { kind: 'ap', quantity: 2 }]) }),
        Object.freeze({ id: 'forging', name: '鍛造補給', items: Object.freeze([{ kind: 'hp', quantity: 15 }, { kind: 'enhanceStone', quantity: 8 }]) }),
        Object.freeze({ id: 'cultivation', name: '修行補給', items: Object.freeze([{ kind: 'hp', quantity: 15 }, { kind: 'exp', quantity: 1 }, { kind: 'gold', quantity: 300 }]) })
    ]);

    function cleanIteration(value) {
        return Math.max(0, Math.floor(Number(value) || 0));
    }

    function cleanRoll(rng) {
        return Math.min(0.9999999999, Math.max(0, Number((rng || Math.random)()) || 0));
    }

    function getRareChance(iterationCount) {
        return Math.min(0.30, 0.15 + cleanIteration(iterationCount) * 0.03);
    }

    function getSupplyMultiplier(iterationCount) {
        return Math.min(1.5, 1 + cleanIteration(iterationCount) * 0.10);
    }

    function rollWeaponCategory(rng) {
        return cleanRoll(rng) < 10 / 18 ? 'one_hand' : 'two_hand';
    }

    function rollEquipmentCategory(rng) {
        if (!EquipmentHandSystem) throw new Error('EquipmentHandSystem is required');
        return EquipmentHandSystem.rollEquipmentCategory(rng);
    }

    function rollRarity(iterationCount, rng) {
        return cleanRoll(rng) < getRareChance(iterationCount) ? 'Rare' : 'Fine';
    }

    function rollSupply(iterationCount, rng) {
        const source = SUPPLIES[Math.floor(cleanRoll(rng) * SUPPLIES.length)];
        const multiplier = getSupplyMultiplier(iterationCount);
        return {
            id: source.id,
            name: source.name,
            items: source.items.map(item => ({
                kind: item.kind,
                quantity: Math.floor(item.quantity * multiplier)
            }))
        };
    }

    function buildRewardPlan(iterationCount, rng) {
        return {
            version: VERSION,
            equipment: [
                { category: rollWeaponCategory(rng), rarity: rollRarity(iterationCount, rng) },
                { category: rollEquipmentCategory(rng), rarity: rollRarity(iterationCount, rng) },
                { category: rollEquipmentCategory(rng), rarity: rollRarity(iterationCount, rng) }
            ],
            companionCount: 1,
            cardCount: 2,
            supply: rollSupply(iterationCount, rng)
        };
    }

    return Object.freeze({
        VERSION,
        SUPPLIES,
        getRareChance,
        getSupplyMultiplier,
        rollWeaponCategory,
        rollEquipmentCategory,
        rollRarity,
        rollSupply,
        buildRewardPlan
    });
});
```

- [ ] **Step 4: Load the module before `game.js`**

In `index.html`, insert:

```html
<script src="js/equipment-hand-system.js?v=weapon-slots-20260721a"></script>
<script src="js/starter-pack-system.js?v=starter-pack-v2-20260723a"></script>
<script src="js/game.js?v=starter-pack-v2-20260723a"></script>
```

- [ ] **Step 5: Verify GREEN and syntax**

Run:

```powershell
node tmp/test-starter-pack-system.js
node --check js/starter-pack-system.js
```

Expected: both PASS.

- [ ] **Step 6: Commit**

```powershell
git add -- js/starter-pack-system.js index.html tmp/test-starter-pack-system.js
git commit -m "feat: add starter pack reward rules"
```

---

### Task 2: Generate Three Real Equipment Rewards

**Files:**
- Modify: `js/game.js:2631-2635, 3085-3114`
- Create: `tmp/test-starter-pack-generation.js`

**Interfaces:**
- Consumes: `StarterPackSystem.buildRewardPlan(iterationCount, rng)`.
- Produces:
  - `getStarterPackIterationCount(): number`
  - `selectExpandedEquipmentLoot(regionName, rng, forcedCategory?): ExpandedLoot`
  - `generateStarterPackEquipment(entry, rng): Equipment`
  - `buildStarterPackRewards(rng?): StarterPackRewards`

- [ ] **Step 1: Write the failing real-generator test**

The test must extract and execute the production functions with real `EquipmentHandSystem`, `REGIONS`, `REGION_LOOT`, and regional expanded pools. It must assert:

```js
const rewards = context.buildStarterPackRewards(sequenceRng([
  0.0, 0.9,       // one-hand, Fine
  0.10, 0.14,     // a weighted extra category, Rare
  0.35, 0.90,     // another category, Fine
  0.0,             // supply
  ...generationRolls
]));

assert.strictEqual(rewards.equipment.length, 3);
assert.strictEqual(rewards.equipment[0].type, 'weapon');
assert.strictEqual(rewards.equipment[0].handedness, 'one_hand');
assert(rewards.equipment.every(item => ['fine', 'rare'].includes(item.rarity)));
assert.strictEqual(rewards.companionIds.length, 1);
assert.strictEqual(rewards.cardIds.length, 2);
assert.strictEqual(rewards.supply.id, 'medicine');
```

Add independent boundary cases that force:

- first reward to `two_hand`;
- extra reward to `shield`;
- extra reward to `earring`;
- duplicate extra categories;
- iteration count above five, proving Rare and supply caps come from the pure module;
- two card RNG rolls, proving two real Common cards are selected.

- [ ] **Step 2: Run the test and verify RED**

Run:

```powershell
node tmp/test-starter-pack-generation.js
```

Expected: FAIL because `buildStarterPackRewards` does not exist and the current `openStarterPack` only creates two equipment items.

- [ ] **Step 3: Allow deterministic category selection**

Change the existing selector signature without changing default callers:

```js
function selectExpandedEquipmentLoot(regionName, rng = Math.random, forcedCategory = null) {
    const system = window.EquipmentHandSystem;
    const category = forcedCategory || system.rollEquipmentCategory(rng);
    // Keep the existing category map and pool selection unchanged.
}
```

Add `generateStarterPackEquipment` beside `generateItem`. For expanded categories use `selectExpandedEquipmentLoot(region.name, rng, category)`. For legacy armor/accessory categories, pick from `REGION_LOOT[region.name][category]`. Pass a concrete selected item into `createWeightedRegularEquipment`, so the normal affix, element, stable identity, handedness, and stat profile pipeline remains authoritative.

```js
function generateStarterPackEquipment(entry, rng = Math.random) {
    const region = REGIONS[gameState.region];
    if (!region || !entry) return null;
    const expanded = selectExpandedEquipmentLoot(region.name, rng, entry.category);
    let forcedLoot = expanded;
    if (!expanded.name) {
        const pool = (REGION_LOOT[region.name] || {})[entry.category] || [];
        if (!pool.length) return null;
        forcedLoot = {
            ...pool[Math.floor(rng() * pool.length)],
            category: entry.category
        };
    }
    return createWeightedRegularEquipment(region, entry.rarity, rng, forcedLoot);
}
```

- [ ] **Step 4: Build a mutation-free reward batch**

Add:

```js
function getStarterPackIterationCount() {
    return Math.max(0, Math.floor(Number(gameState.iteration?.count) || 0));
}

function buildStarterPackRewards(rng = Math.random) {
    const plan = window.StarterPackSystem.buildRewardPlan(getStarterPackIterationCount(), rng);
    const equipment = plan.equipment.map(entry => generateStarterPackEquipment(entry, rng));
    if (equipment.some(item => !item)) return null;

    const commonCompanions = Object.keys(ZODIAC_COMPANIONS)
        .filter(id => ZODIAC_COMPANIONS[id].rarity === 'common');
    const commonCards = Object.keys(CARDS)
        .filter(id => CARDS[id].rarity === 'Common');
    if (!commonCompanions.length || !commonCards.length) return null;

    return {
        version: plan.version,
        equipment,
        companionIds: [commonCompanions[Math.floor(rng() * commonCompanions.length)]],
        cardIds: [
            commonCards[Math.floor(rng() * commonCards.length)],
            commonCards[Math.floor(rng() * commonCards.length)]
        ],
        supply: plan.supply
    };
}
```

- [ ] **Step 5: Verify GREEN and existing generation regression**

Run:

```powershell
node tmp/test-starter-pack-generation.js
node tmp/test-expanded-equipment-generation.js
node tmp/test-expanded-equipment-handedness-regression.js
node --check js/game.js
```

Expected: all PASS.

- [ ] **Step 6: Commit**

```powershell
git add -- js/game.js tmp/test-starter-pack-generation.js
git commit -m "feat: generate useful random starter rewards"
```

---

### Task 3: Commit Starter Rewards Atomically

**Files:**
- Modify: `js/game.js:3032-3157`
- Create: `tmp/test-starter-pack-transaction.js`

**Interfaces:**
- Consumes: `buildStarterPackRewards(rng)`, `InventoryUtils.isStackable`, `InventoryUtils.addStackableItem`, `addToInventory(item, showLog, allowEquipmentAutomation)`, `obtainCompanion`, `getCard`.
- Produces:
  - `createStarterPackConsumable(kind, quantity): Item | null`
  - `preflightStarterPackRewards(packId, rewards): { ok, required, available }`
  - `applyStarterCompanionReward(companionId): void`
  - `applyStarterCardReward(cardId): void`
  - `commitStarterPackRewards(packId, rewards): boolean`
  - `openStarterPack(packId, rng?): boolean`

- [ ] **Step 1: Write failing cross-function transaction tests**

Use real production functions in a VM harness and assert:

```js
const before = JSON.stringify(context.gameState);
const failed = context.openStarterPack('pack-1', fixedRng);
assert.strictEqual(failed, false);
assert.strictEqual(JSON.stringify(context.gameState), before);
assert(context.logs.at(-1).includes('出生禮包需要'));
```

Cover all of these independently:

1. Full inventory where consuming `pack-1` releases enough room: succeeds.
2. Full inventory where a quantity-1 pack releases one slot but that is still insufficient: fails with zero state mutation except one failure log.
3. An existing HP stack reduces required slots.
4. A success produces exactly three equipment items and passes `allowEquipmentAutomation === false` for each.
5. A pack stack with `quantity: 2` consumes exactly one pack, does not release a slot, and reports capacity correctly.
6. A prevalidated state helper throwing causes rollback to the exact pre-open state and keeps the pack.
7. A duplicate Common companion follows the existing shard conversion, returns success, and does not roll back the pack.
8. Duplicate card IDs follow the current `getCard()` behavior exactly: append another physical card to the collection and apply the same quest/statistics/collection side effects; do not invent an upgrade or shard conversion.
9. Retry after freeing space grants exactly once.
10. Materials and gold from supplies are applied only on success.
11. A failed preflight adds exactly one log whose full text equals `出生禮包需要 X 格，目前只剩 Y 格`; assert the actual X/Y produced by the simulation.
12. Table-drive medicine, endurance, forging, and cultivation bundles against empty inventory, same-effect existing stacks, and different-effect stacks.

- [ ] **Step 2: Run the test and verify RED**

Run:

```powershell
node tmp/test-starter-pack-transaction.js
```

Expected: FAIL because the current flow awards incrementally and removes the pack outside `openStarterPack`.

- [ ] **Step 3: Add supply-item adaptation and capacity simulation**

Map supply kinds to existing item shapes:

```js
function createStarterPackConsumable(kind, quantity) {
    const templates = {
        hp: { type: 'consumable', subtype: 'hp_percent', name: '小回血丹', description: '回復25%最大氣血', recovery: 0.25 },
        ap: { type: 'consumable', subtype: 'ap_fixed', name: '小回氣丹', description: '回復5點體力', recovery: 5 },
        exp: { type: 'consumable', subtype: 'exp', name: '小經驗丹', description: '獲得600經驗', exp: 600 }
    };
    const template = templates[kind];
    return template ? { id: Date.now() + Math.random(), ...template, quantity } : null;
}
```

`preflightStarterPackRewards` must clone the inventory and consume exactly one matching starter pack in the simulation. If its quantity is greater than one, decrement the cloned stack and release no slot; only remove the stack when quantity reaches zero. Then simulate three non-stackable equipment pushes and each stackable consumable through `InventoryUtils.addStackableItem`. Gold and `enhanceStone` consume no slots. Define `available` as the number of empty slots after that one-unit consumption, and `required` as the number of additional slots the simulated rewards need after all valid stack merges. Return those exact values for the failure message.

- [ ] **Step 4: Extract side-effect-free companion/card state helpers**

Do not call `obtainCompanion()` or `getCard()` inside the transaction: both existing APIs perform logging, persistence, audio, quest, statistics, or UI work before returning, and `obtainCompanion()` legitimately returns `false` when a duplicate is converted to shards.

Extract the smallest pure state-mutation helpers from their existing branches:

- validate all companion/card IDs before any mutation;
- `applyStarterCompanionReward` must reproduce the existing new-companion and duplicate-to-shards state changes without logging, audio, UI, or saving;
- `applyStarterCardReward` must reproduce the existing `getCard()` state changes without logging, UI, audio, or saving, including appending another physical card when the same card ID is already owned; it must not add a new upgrade or shard conversion;
- keep the public `obtainCompanion()` and `getCard()` behavior unchanged by having them call the shared state helper and then perform their existing presentation/persistence effects.

Add parity tests proving the public APIs and silent helpers produce the same relevant state deltas for both new and duplicate rewards.

- [ ] **Step 5: Implement rollback-safe commit**

Before mutation, snapshot `gameState` with the repository's JSON-save-compatible data model:

```js
function commitStarterPackRewards(packId, rewards) {
    const snapshot = JSON.stringify(gameState);
    try {
        const packIndex = gameState.inventory.findIndex(item =>
            item.id == packId && (item.subtype === 'starter_pack' || item.subType === 'starter_pack')
        );
        if (packIndex < 0) return false;
        const pack = gameState.inventory[packIndex];
        if ((Number(pack.quantity) || 1) > 1) pack.quantity -= 1;
        else gameState.inventory.splice(packIndex, 1);

        rewards.equipment.forEach(item => {
            if (!addToInventory(item, false, false)) throw new Error('starter equipment delivery failed');
        });
        rewards.companionIds.forEach(applyStarterCompanionReward);
        rewards.cardIds.forEach(applyStarterCardReward);
        // Apply stackable consumables through addToInventory(..., false, false).
        // Apply gold and enhanceStone directly after initializing their containers.
        return true;
    } catch (error) {
        gameState = JSON.parse(snapshot);
        return false;
    }
}
```

Keep reward-modal creation, success logging, audio, `updateUI`, and `saveGame` outside this function so rollback occurs before any irreversible presentation or persistence side effect. The transaction test must spy on `localStorage`, `saveGame`, logs, audio, UI, quests, collection, and statistics and prove that failure changes none of them.

- [ ] **Step 6: Move pack consumption ownership into `openStarterPack`**

Replace the old `starter_pack` branch:

```js
if (item.subtype === 'starter_pack' || item.subType === 'starter_pack') {
    const opened = openStarterPack(item.id);
    if (opened) closeBagModal();
    return opened;
}
```

`openStarterPack(packId, rng)` must build rewards, preflight, emit exactly one capacity log with the full text `出生禮包需要 ${required} 格，目前只剩 ${available} 格` on capacity failure, call the commit once, and only after success show rewards, log, play audio, update, and save.

- [ ] **Step 7: Verify GREEN and inventory regressions**

Run:

```powershell
node tmp/test-starter-pack-transaction.js
node tmp/test-equipment-slot-integration.js
node tmp/test-offline-auto-claim.js
node tmp/test-auto-salvage-integrity.js
node --check js/game.js
git diff --check
```

Expected: all PASS.

- [ ] **Step 8: Commit**

```powershell
git add -- js/game.js tmp/test-starter-pack-transaction.js
git commit -m "fix: open starter packs atomically"
```

---

### Task 4: Present Rewards and Verify Reincarnation Compatibility

**Files:**
- Modify: `js/game.js:3117-3146`
- Modify: `js/bag-enhance.js:210-220`
- Modify: `index.html:2699-2715`
- Create: `tmp/test-starter-pack-ui.js`
- Create: `tmp/starter-pack-browser.spec.js`

**Interfaces:**
- Consumes: committed `StarterPackRewards`, `StarterPackSystem.VERSION`, existing safe item-formatting helpers.
- Produces:
  - `showStarterPackRewards(rewards): void`
  - Safe log line containing `starter_pack_v2`, supply name, and a reward summary.

- [ ] **Step 1: Write the failing UI and compatibility test**

The VM/DOM test must assert:

```js
context.showStarterPackRewards(sampleRewards);
const html = elements.rewardModal.innerHTML;
assert(html.includes('裝備'));
assert(html.includes('隨從與卡牌'));
assert(html.includes('鍛造補給'));
assert(html.includes('雙手'));
assert(html.includes('耳環'));
assert(html.includes('精良'));
assert(!html.includes('<script'));
```

Also assert:

- the existing birth-created item still has subtype `starter_pack`;
- the reincarnation chest still grants subtype `starter_pack`;
- neither item stores rolled rewards or an iteration snapshot;
- bag copy describes three equipment items, one companion, two cards, and a random supply bundle;
- the success log includes `starter_pack_v2`;
- hostile imported names using `<img src=x onerror=...>`, `<svg onload=...>`, and quote-breaking attribute payloads render only as text;
- the resulting modal contains no unexpected `img`, `svg`, `script`, event-handler attributes, or unsafe URLs;
- a browser sentinel remains unchanged after rendering and interacting with the modal.

- [ ] **Step 2: Run the test and verify RED**

Run:

```powershell
node tmp/test-starter-pack-ui.js
```

Expected: FAIL because the current modal is an ungrouped list and the bag copy describes the old contents.

- [ ] **Step 3: Render grouped safe reward sections**

Build modal content from escaped text and allowlisted colors only. Use the existing equipment label, rarity label, handedness, and stat-formatting helpers. The modal structure must have one scroll owner:

```html
<div class="modal active starter-pack-reward-modal">
  <section class="modal-content starter-pack-reward-panel">
    <header>出生禮包開啟成功</header>
    <div class="starter-pack-reward-scroll">
      <section data-section="equipment">...</section>
      <section data-section="collection">...</section>
      <section data-section="supply">...</section>
    </div>
    <button type="button" data-action="close">收下獎勵</button>
  </section>
</div>
```

Add narrowly scoped CSS in the existing `index.html` style area or the existing theme file only if that file already owns modal styling. At `max-width: 600px`, use `width: calc(100vw - 24px)` and `max-height: calc(100vh - 24px)`.

- [ ] **Step 4: Update descriptions and cache tokens**

Use this exact bag description in both creation and reincarnation paths:

```text
[一次性] 開啟獲得3件精良以上裝備、1個普通隨從、2張普通卡牌與隨機補給
```

Update `bag-enhance.js` fallback text to match. Keep the `starter-pack-system.js` and `game.js` tokens added in Task 1; bump the changed `bag-enhance.js` token to `starter-pack-v2-20260723a`.

- [ ] **Step 5: Add browser QA**

Create `tmp/starter-pack-browser.spec.js` by following the repository's existing Playwright loader/server pattern. Verify at:

- `390 × 844`
- `768 × 1024`
- `1440 × 900`

For each viewport:

- seed a starter pack and sufficient inventory capacity;
- open the bag and use the pack through the visible button;
- assert the grouped modal is visible;
- assert three equipment cards, one companion entry, two card entries, and one supply section;
- assert document and panel horizontal overflow are zero;
- assert `.starter-pack-reward-scroll` is the only vertical scroll owner;
- scroll to the bottom and click the close button;
- seed hostile imported reward names and assert the XSS sentinel is unchanged;
- assert zero page errors, console errors, failed requests, and HTTP errors.

- [ ] **Step 6: Run focused and full verification**

Run:

```powershell
node tmp/test-starter-pack-system.js
node tmp/test-starter-pack-generation.js
node tmp/test-starter-pack-transaction.js
node tmp/test-starter-pack-ui.js
node tmp/test-expanded-equipment-generation.js
node tmp/test-equipment-slot-integration.js
node tmp/test-iteration-system-integrity.js
node tmp/starter-pack-browser.spec.js
```

Then run syntax over every changed JavaScript file and every `tmp/test-*.js` test. Run the complete `tmp/test-*.js` inventory and report the existing monster-skill migration baseline failure separately only if its blob remains identical to baseline. Finish with:

```powershell
git diff --check
```

Expected:

- all starter-pack focused tests PASS;
- all three browser viewports PASS with clean console/network health;
- no new full-suite failures;
- `git diff --check` produces no errors.

- [ ] **Step 7: Commit**

```powershell
git add -- js/game.js js/bag-enhance.js index.html tmp/test-starter-pack-ui.js tmp/starter-pack-browser.spec.js
git commit -m "feat: present redesigned starter pack rewards"
```

---

## Final Review Gate

Generate a whole-feature review package from the commit before Task 1 through Task 4 HEAD. A fresh reviewer must verify:

- every approved spec requirement has a corresponding product-flow test;
- the capacity check includes the consumed pack slot and stack merging;
- failure and rollback paths are atomic;
- equipment automation is disabled during delivery;
- real regional generation preserves handedness, stable identity, affixes, and elements;
- reincarnation scaling uses opening-time iteration count;
- reward markup escapes all item-controlled strings;
- desktop and mobile modal behavior is usable;
- no unrelated birth, skill, class, resonance, normal drop, or reincarnation behavior changed.

Critical or Important findings require one complete fix wave, covering tests, and re-review before completion.
