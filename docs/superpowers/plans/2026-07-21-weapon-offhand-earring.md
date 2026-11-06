# Weapon, Offhand, Shield, and Earring Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add single-hand weapons, two-hand weapons, shields, offhand projection, earrings, blocking, weighted regional drops, and 3/7/10 set thresholds without duplicating two-hand item state or attributes.

**Architecture:** Put the new data contracts and pure rules in `js/equipment-hand-system.js`, loaded before `game.js`, so migration, slot projection, weighted drops, blocking, and set contribution can be tested independently. Keep existing inventory, rarity, affix, combat, and rendering pipelines; integrate the new rules at their current boundaries instead of replacing those systems.

**Tech Stack:** Static HTML, CSS, browser JavaScript, Node.js assertion scripts, Playwright browser checks.

## Global Constraints

- All classes may equip every weapon type.
- A single-hand weapon uses the main hand and permits a shield in offhand.
- A two-hand weapon is stored only in `equipment.weapon`; the offhand renders the same item as a projection and never duplicates stats or item operations.
- A two-hand set weapon contributes two occupied set slots through `setSlotValue: 2`.
- Equipment set thresholds are exactly 3, 7, and 10 occupied slots.
- The final block chance cap is 45%; the final block reduction cap is 70%.
- Damage-over-time effects cannot be blocked; direct attacks and direct enemy skills can be blocked.
- Existing saves and equipment remain valid. Unknown legacy weapons default to `one_hand`.
- Desktop and mobile must render all ten equipment slots and readable projected two-hand state.

---

### Task 1: Pure equipment contracts, catalogs, and migration

**Files:**
- Create: `js/equipment-hand-system.js`
- Create: `tmp/test-equipment-hand-system.js`
- Modify: `index.html:2679-2685`

**Interfaces:**
- Produces: `window.EquipmentHandSystem` with `REGIONAL_ITEMS`, `DROP_WEIGHTS`, `normalizePlayerEquipment(player)`, `normalizeItem(item)`, `isTwoHanded(item)`, `getOffhandProjection(equipment)`, `getSetSlotContribution(item)`, `rollEquipmentCategory(rng)`, and `applyBlock(damage, player, options)`.
- Consumes: plain player and item objects only; no DOM or `gameState` dependency.

- [ ] **Step 1: Write the failing pure-rule test**

Create `tmp/test-equipment-hand-system.js` with assertions for:

```js
const assert = require('assert');
const system = require('../js/equipment-hand-system.js');

const player = { equipment: { weapon: { id: 'old', type: 'weapon', name: '木劍' } } };
system.normalizePlayerEquipment(player);
assert.strictEqual(player.equipment.offhand, null);
assert.strictEqual(player.equipment.earring, null);
assert.strictEqual(player.equipment.weapon.handedness, 'one_hand');

const twoHand = { id: 'great', type: 'weapon', handedness: 'two_hand', setName: '星河', setSlotValue: 2 };
assert.strictEqual(system.getOffhandProjection({ weapon: twoHand, offhand: null }), twoHand);
assert.strictEqual(system.getSetSlotContribution(twoHand), 2);

const shield = { id: 'shield', type: 'shield', handedness: 'off_hand', setName: '星河' };
assert.strictEqual(system.getSetSlotContribution(shield), 1);

assert.strictEqual(Object.values(system.DROP_WEIGHTS).reduce((sum, value) => sum + value, 0), 100);
assert.strictEqual(Object.values(system.REGIONAL_ITEMS).flatMap(region => region.oneHand).length, 12);
assert.strictEqual(Object.values(system.REGIONAL_ITEMS).flatMap(region => region.twoHand).length, 12);
assert.strictEqual(Object.values(system.REGIONAL_ITEMS).flatMap(region => region.shields).length, 12);
assert.strictEqual(Object.values(system.REGIONAL_ITEMS).flatMap(region => region.earrings).length, 12);

const blocked = system.applyBlock(100, { blockChance: 100, blockReduction: 30 }, { direct: true, rng: () => 0 });
assert.deepStrictEqual(blocked, { damage: 70, blocked: true, prevented: 30 });
assert.deepStrictEqual(system.applyBlock(100, { blockChance: 100, blockReduction: 70 }, { direct: false, rng: () => 0 }), { damage: 100, blocked: false, prevented: 0 });

console.log('Equipment hand system tests passed');
```

- [ ] **Step 2: Run the test and verify RED**

Run: `node tmp/test-equipment-hand-system.js`

Expected: FAIL with `Cannot find module '../js/equipment-hand-system.js'`.

- [ ] **Step 3: Implement the pure module and all 48 names**

Create a UMD-style module whose export includes these exact structures:

```js
(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) module.exports = api;
    if (root) root.EquipmentHandSystem = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
    const REGIONAL_ITEMS = Object.freeze({
        '初入仙途': Object.freeze({
            oneHand: ['青鋒短劍', '精鐵單刀', '玄木法劍'],
            twoHand: ['開山重劍', '盤龍長槍', '鎮山戰錘'],
            shields: ['木紋圓盾', '精鐵方盾', '青銅護心盾'],
            earrings: ['青石耳墜', '風鈴耳環', '靈木耳飾']
        }),
        '築基洞府': Object.freeze({
            oneHand: ['靈紋劍', '清風刀', '聚靈法劍'],
            twoHand: ['破岩重劍', '靈蛇長槍', '震地戰錘'],
            shields: ['聚靈法盾', '玄鐵塔盾', '清風護靈盾'],
            earrings: ['聚靈耳墜', '清風玉璫', '玄鐵耳扣']
        }),
        '金丹秘境': Object.freeze({
            oneHand: ['丹霞劍', '赤金戰刀', '金丹法劍'],
            twoHand: ['焚岳巨劍', '鎮魔長戟', '裂地重錘'],
            shields: ['丹火玄盾', '鎏金塔盾', '鎮魔護法盾'],
            earrings: ['丹霞耳墜', '鎏金玉璫', '鎮魂耳飾']
        }),
        '元嬰深淵': Object.freeze({
            oneHand: ['星隕劍', '虛空戰刀', '幻影法劍'],
            twoHand: ['裂空巨刃', '星河戰戟', '深淵魔錘'],
            shields: ['星環靈盾', '虛空壁壘', '深淵玄盾'],
            earrings: ['星砂耳墜', '虛空玉璫', '深淵魂墜']
        })
    });
    const DROP_WEIGHTS = Object.freeze({ one_hand: 10, two_hand: 8, shield: 10, earring: 8, head: 8, chest: 8, gloves: 8, legs: 8, feet: 8, ring: 12, necklace: 12 });
```

Implement `normalizeItem()` with name-based two-hand detection for `重劍|巨刃|長刀|長槍|長杖|靈弓|弓|弩|戰錘|重錘|魔錘|雙劍|戰戟|長戟`; all unmatched legacy weapons become `one_hand`. Clamp blocking inside `applyBlock()` and calculate prevented damage from the floored result.

- [ ] **Step 4: Load the module before game.js**

Add to `index.html` immediately before `game.js`:

```html
<script src="js/equipment-hand-system.js?v=weapon-slots-20260721a"></script>
```

- [ ] **Step 5: Run Task 1 tests**

Run:

```powershell
node tmp/test-equipment-hand-system.js
node --check js/equipment-hand-system.js
```

Expected: the test prints `Equipment hand system tests passed`; syntax check exits `0`.

---

### Task 2: Save migration, equip transactions, slot projection, and 3/7/10 sets

**Files:**
- Create: `tmp/test-equipment-slot-integration.js`
- Modify: `js/game.js:974, 2301-2435, 4865`

**Interfaces:**
- Consumes: `EquipmentHandSystem.normalizePlayerEquipment`, `isTwoHanded`, `getOffhandProjection`, and `getSetSlotContribution`.
- Produces: `getDisplayedEquipment(slot)`, safe `equipItem()`/`quickEquipItem()` transactions, projected `unequipItem('offhand')`, and `calculateEquippedSetSlots(equipment)`.

- [ ] **Step 1: Write a failing integration test**

Create a source-contract test that reads `js/game.js` and asserts:

```js
assert.match(source, /equipment:\{weapon:null,offhand:null/);
assert.match(source, /earring:null/);
assert.match(source, /EquipmentHandSystem\.normalizePlayerEquipment\(loadedState\.player\)/);
assert.match(source, /function getDisplayedEquipment\(slot\)/);
assert.match(source, /function calculateEquippedSetSlots\(equipment\)/);
assert.match(source, /getSetSlotContribution/);
assert.match(source, /SET_BONUS_THRESHOLDS\s*=\s*\[3,7,10\]/);
assert.doesNotMatch(source, /count\s*>=\s*8/);
```

- [ ] **Step 2: Verify RED**

Run: `node tmp/test-equipment-slot-integration.js`

Expected: FAIL because `offhand`, `earring`, and the set-slot helper are absent.

- [ ] **Step 3: Add slots and migrate every state reset/load boundary**

Add `offhand:null` after `weapon:null` and `earring:null` after `necklace:null` in initial game state, missing-equipment fallback, and iteration reset. In `migrateGameData(loadedState)`, call:

```js
window.EquipmentHandSystem.normalizePlayerEquipment(loadedState.player);
```

- [ ] **Step 4: Implement projected slot access and transactional equip rules**

Add:

```js
function getDisplayedEquipment(slot){
    if(slot === 'offhand') return gameState.player.equipment.offhand || window.EquipmentHandSystem.getOffhandProjection(gameState.player.equipment);
    return gameState.player.equipment[slot] || null;
}
```

Before equipping a two-hand weapon, move a real offhand shield back to inventory only after confirming `inventory.length < maxInventory`. Reject shield equip while a two-hand weapon is active. Route offhand projection unequip to `unequipItem('weapon')`. Never write the two-hand item into `equipment.offhand`.

- [ ] **Step 5: Replace set counting with occupied-slot contribution**

Define:

```js
const SET_BONUS_THRESHOLDS = [3,7,10];
function calculateEquippedSetSlots(equipment){
    const totals = {};
    const seen = new Set();
    Object.values(equipment || {}).forEach(item => {
        if(!item || !item.setName || seen.has(item.id)) return;
        seen.add(item.id);
        totals[item.setName] = (totals[item.setName] || 0) + window.EquipmentHandSystem.getSetSlotContribution(item);
    });
    return totals;
}
```

Use these totals in `calculateSetEffects()`, equipment-slot highlighting, codex complete-set derivation, set-aware auto-equipment scoring, and title progress. Remove legacy hard-coded 2/4/6/8 display and comparisons.

- [ ] **Step 6: Verify Task 2**

Run:

```powershell
node tmp/test-equipment-slot-integration.js
node tmp/test-title-system-integrity.js
node tmp/test-title-loadout-migration.js
node --check js/game.js
```

Expected: all scripts exit `0`.

---

### Task 3: Regional generation, stats, blocking, shop, rewards, and auto-equip

**Files:**
- Create: `tmp/test-expanded-equipment-generation.js`
- Create: `tmp/test-player-blocking.js`
- Modify: `js/game.js:843-910, 1609-1612, 2250-2330, 2613-2668, 4973-5205`
- Modify: `js/bag-enhance.js:4-35, 132-180, 337-460`

**Interfaces:**
- Consumes: Task 1 catalogs and rules; Task 2 slots and set scoring.
- Produces: weighted `generateItem()` support for 48 names, derived `accuracy`, `blockChance`, `blockReduction`, direct-hit blocking, and configuration-aware auto-equipment.

- [ ] **Step 1: Write failing generation and blocking tests**

The generation test must assert all 48 names appear in a 20,000-roll deterministic sample, only known categories are returned, and observed category percentages remain within ±1.5 percentage points of `DROP_WEIGHTS`. The blocking test must extract the incoming-hit path and assert it calls:

```js
EquipmentHandSystem.applyBlock(damage, gameState.player, { direct: directIncoming, rng: Math.random })
```

and logs `🛡️ 格擋！減少` only when `blocked` is true.

- [ ] **Step 2: Verify RED**

Run:

```powershell
node tmp/test-expanded-equipment-generation.js
node tmp/test-player-blocking.js
```

Expected: both fail because weighted generation and combat blocking are not wired.

- [ ] **Step 3: Add regional item pools and profile-based stats**

Map `one_hand` and `two_hand` to `type:'weapon'` with their matching `handedness`; map shields and earrings to their own types. Preserve the existing rarity/affix budget, then apply type modifiers:

```js
if(item.handedness === 'one_hand') item.atk = Math.floor(item.atk * 0.85);
if(item.handedness === 'two_hand') item.atk = Math.floor(item.atk * 1.4);
```

Use region-index ranges from the spec for speed, accuracy, critical damage, blocking, and speed penalties. Add `accuracy`, `blockChance`, and `blockReduction` to item formatting, enhanced-stat aggregation, reforging, equipment score, and player stat caps.

- [ ] **Step 4: Wire blocking after existing mitigation and before HP subtraction**

Inside `applyPlayerIncomingHit`, immediately before final damage is recorded/subtracted:

```js
const blockResult = window.EquipmentHandSystem.applyBlock(damage,gameState.player,{direct:directIncoming,rng:Math.random});
damage = blockResult.damage;
if(blockResult.blocked){
    addLog('戰鬥',`🛡️ 格擋！減少 ${blockResult.prevented} 點傷害`);
    emitCombatVfx('player','shield','格擋');
}
```

The monster DOT path continues bypassing `applyBlock()` through `direct:false`.

- [ ] **Step 5: Extend every equipment source and inventory consumer**

Add shield/earring support to treasure rewards, merchant rewards, shop, gambler filters and tabs, dungeon equipment rewards, endless rewards, bag type maps, slot labels/icons, quick equip, salvage, protection, comparison, and equipment-score functions. Auto-equip compares the total score of `one-hand + shield` against `two-hand`, including set threshold changes and inventory capacity.

- [ ] **Step 6: Verify Task 3**

Run:

```powershell
node tmp/test-expanded-equipment-generation.js
node tmp/test-player-blocking.js
node tmp/test-auto-salvage-integrity.js
node tmp/test-affix-balance.js
node tmp/test-iteration-system-integrity.js
node --check js/game.js
node --check js/bag-enhance.js
```

Expected: all commands exit `0`.

---

### Task 4: Character equipment UI, cards, codex, help, and responsive layout

**Files:**
- Create: `tmp/test-expanded-equipment-ui.js`
- Modify: `index.html:287-330, 607-630, 800-900, 1606-1860, 2507-2515`
- Modify: `js/game.js:2301-2435, 2664, 2791-2835, 5205`
- Modify: `js/luxury-card-renderer.js`
- Modify: `js/build-resonance.js:72-90`
- Modify: `css/game-ui.css`
- Modify: `css/xuanyuan-theme.css`

**Interfaces:**
- Consumes: `getDisplayedEquipment()`, new item fields, and Task 2/3 slot contracts.
- Produces: `#equip-offhand`, `#equip-earring`, two-hand projection UI, category labels, card stats, codex entries, gambler options, and game-help copy.

- [ ] **Step 1: Write a failing UI contract test**

Assert `index.html` contains both new slot IDs, offhand and earring click handlers, game-help text containing `3／7／10`, and gambler buttons for `one_hand`, `two_hand`, `shield`, and `earring`. Assert renderer sources contain labels for `單手武器`, `雙手武器`, `盾牌`, `耳環`, `格擋率`, and `格擋減傷`.

- [ ] **Step 2: Verify RED**

Run: `node tmp/test-expanded-equipment-ui.js`

Expected: FAIL because new slot IDs are missing.

- [ ] **Step 3: Add ten-slot character UI and projection state**

Add `.body-slot-offhand` and `.body-slot-earring` beside the current weapon and accessories. `updateEquipmentSlots()` must render the projection with `data-projected="two-hand"` and text `雙手占用`, while binding detail/unequip actions to the main-hand item ID.

- [ ] **Step 4: Extend cards, codex, resonance, gambler, and help**

Render handedness badges and the three new stats. `build-resonance.js` must deduplicate equipment by item ID before collecting sources so the projected offhand never adds a second skill source. Update game help with main/offhand rules, blocking formula, earrings, and the exact 3/7/10 thresholds.

- [ ] **Step 5: Add responsive styles**

Desktop uses the existing body-equipment layout with ten anchored slots; mobile switches the slot list to a two-column grid. Projected offhand uses the same rarity border as the main-hand item plus a visible `雙手占用` badge. At 390px width no slot may overflow the character panel.

- [ ] **Step 6: Verify Task 4**

Run:

```powershell
node tmp/test-expanded-equipment-ui.js
node tmp/test-build-resonance.js
node tmp/test-build-game-wiring.js
node tmp/test-card-modal-layout.js
node --check js/luxury-card-renderer.js
node --check js/build-resonance.js
```

Expected: all commands exit `0`.

---

### Task 5: Equipment artwork mapping

**Files:**
- Create: 12 WebP files under `assets/equipment/weapons/one-hand/`
- Create: 12 WebP files under `assets/equipment/weapons/two-hand/`
- Create: 12 WebP files under `assets/equipment/shields/`
- Create: 12 WebP files under `assets/equipment/earrings/`
- Create: `tmp/test-expanded-equipment-assets.js`
- Modify: `js/luxury-card-renderer.js`

**Interfaces:**
- Consumes: all 48 exact item names from `EquipmentHandSystem.REGIONAL_ITEMS`.
- Produces: deterministic `equipmentArtImage(item)` paths for every new item and real image files at those paths.

- [ ] **Step 1: Write the failing asset coverage test**

Build the expected slug from each name using an explicit name-to-path map exported by the renderer. Assert every one of the 48 paths exists, ends in `.webp`, is larger than 1 KB, and begins with a valid RIFF/WebP header.

- [ ] **Step 2: Verify RED**

Run: `node tmp/test-expanded-equipment-assets.js`

Expected: FAIL with the first missing one-hand weapon image.

- [ ] **Step 3: Generate four consistent 12-item asset batches**

Use the image-generation tool once per category with an exact 4×3 contact-sheet prompt: isolated Chinese-xianxia equipment icons, transparent or uniform dark background, centered full object, gold-and-jade classical UI lighting, no text, no hands, no characters. Slice each sheet into twelve square images in row-major order matching the regional catalog order and convert to WebP. Do not reuse one image for multiple names.

- [ ] **Step 4: Map every name to its asset**

Add explicit renderer maps for all 48 names. Unknown shield and earring items fall back to category art; the 48 named regional items must not use fallbacks.

- [ ] **Step 5: Verify Task 5**

Run:

```powershell
node tmp/test-expanded-equipment-assets.js
node --check js/luxury-card-renderer.js
```

Expected: asset coverage prints `48 expanded equipment assets verified` and syntax exits `0`.

---

### Task 6: Full regression and desktop/mobile browser QA

**Files:**
- Create: `tmp/expanded-equipment-browser.spec.js`
- Modify only files identified by a failing regression attributable to Tasks 1-5.

**Interfaces:**
- Consumes: the completed expanded equipment system.
- Produces: automated proof of save compatibility, equip behavior, combat blocking, set thresholds, artwork, and responsive UI.

- [ ] **Step 1: Add browser scenarios**

At desktop 1440×900 and mobile 390×844, automate these exact scenarios:

1. Old save loads with null offhand/earring and a one-hand legacy weapon.
2. Single-hand plus shield shows two different item cards and both sets of stats once.
3. Two-hand weapon shows the same name in both slots, `雙手占用` only in offhand, one inventory ID, one stat application, and two set-slot contribution.
4. Full inventory rejects switching from shield to two-hand without losing either item.
5. Earring equips, renders its art and stats, and contributes one set slot.
6. Set displays activate only at 3, 7, and 10.
7. Forced direct hit blocks; forced DOT bypasses block.
8. No horizontal overflow at either viewport.

- [ ] **Step 2: Run all focused and existing regressions**

Run:

```powershell
node tmp/test-equipment-hand-system.js
node tmp/test-equipment-slot-integration.js
node tmp/test-expanded-equipment-generation.js
node tmp/test-player-blocking.js
node tmp/test-expanded-equipment-ui.js
node tmp/test-expanded-equipment-assets.js
node tmp/test-auto-salvage-integrity.js
node tmp/test-affix-balance.js
node tmp/test-iteration-system-integrity.js
node tmp/test-title-system-integrity.js
node tmp/test-build-resonance.js
node tmp/expanded-equipment-browser.spec.js
node --check js/equipment-hand-system.js
node --check js/game.js
node --check js/bag-enhance.js
node --check js/luxury-card-renderer.js
```

Expected: every command exits `0`, browser output reports both viewports passing, and browser console/network error lists are empty.

- [ ] **Step 3: Review scoped differences**

Run:

```powershell
git diff --check -- index.html js/equipment-hand-system.js js/game.js js/bag-enhance.js js/luxury-card-renderer.js js/build-resonance.js css/game-ui.css css/xuanyuan-theme.css tmp/test-equipment-hand-system.js tmp/test-equipment-slot-integration.js tmp/test-expanded-equipment-generation.js tmp/test-player-blocking.js tmp/test-expanded-equipment-ui.js tmp/test-expanded-equipment-assets.js tmp/expanded-equipment-browser.spec.js
git status --short
```

Expected: no new whitespace errors in changed lines; unrelated pre-existing workspace changes remain untouched and are reported separately.
