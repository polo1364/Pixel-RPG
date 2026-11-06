# Equipment Element Combination Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement eight functional equipment elements, category-specific effects, highest-only duplicate handling, and all 36 weapon-plus-ring composite effects with synchronized combat and UI behavior.

**Architecture:** Add a focused UMD-style `EquipmentElementSystem` module that owns catalogs, normalization, highest-value selection, composite resolution, scaling, descriptions, and per-battle trigger guards. Keep equipment generation, player-stat mutation, and battle event application in `js/game.js`, calling the shared module instead of duplicating rules. Existing bag and luxury renderers consume the same formatter so every surface displays identical effects.

**Tech Stack:** Static HTML, browser JavaScript, CommonJS-compatible UMD modules, Node `assert`/`vm` regression tests, Playwright browser verification.

## Global Constraints

- Base elements are exactly `fire`, `ice`, `thunder`, `poison`, `earth`, `wind`, `light`, and `dark` with Traditional Chinese display names.
- Weapon, armor, shield, and accessory effects must each stay within the responsibilities approved in the design.
- Every displayed elemental effect must mutate a real stat, status, damage, healing, shield, action-progress, or cooldown value.
- Only equipped weapon plus equipped ring activates a composite element; order does not matter and repeated elements are valid.
- Armor duplicates and accessory duplicates use the highest value per element, while the ring always uses its own value for composite strength.
- Composite extra attacks and immediate damage-over-time settlements cannot recursively trigger composites.
- Existing saves remain loadable; malformed or missing elemental data safely produces no effect.
- Preserve existing equipment names, rarities, affixes, sets, handedness, drops, and save fields outside this feature.
- Desktop and mobile UI must remain readable without horizontal overflow or clipped details.

---

## File Structure

- Create `js/equipment-element-system.js`: canonical element/category/composite catalogs, aggregation, scaling, descriptions, and trigger guard helpers.
- Modify `index.html`: load the new module before `game.js`; insert the composite display between set and special-effect displays; add scoped responsive styles.
- Modify `js/game.js`: delegate generation/formatting to the module, apply category effects and composites to real combat paths, refresh the new display.
- Modify `js/bag-enhance.js`: render canonical element descriptions from the shared module.
- Modify `js/luxury-card-renderer.js`: render the same canonical descriptions in equipment cards/details.
- Create `tmp/test-equipment-element-system.js`: deterministic unit tests for catalogs, 36 combinations, duplicate selection, scaling, and guards.
- Create `tmp/test-equipment-element-game-wiring.js`: source/runtime integration tests for generation, stats, combat hooks, save compatibility, and refresh calls.
- Create `tmp/test-equipment-element-ui.js`: DOM contract and renderer consistency tests.
- Create `tmp/equipment-element-browser.spec.js`: desktop/mobile interaction and visual verification.

---

### Task 1: Canonical element catalog and equipment aggregation

**Files:**
- Create: `js/equipment-element-system.js`
- Create: `tmp/test-equipment-element-system.js`

**Interfaces:**
- Produces: `window.EquipmentElementSystem` and `module.exports`.
- Produces: `ELEMENTS`, `VALUE_RANGES`, `COMPOSITES`, `normalizeElementItem(item)`, `getCategory(type)`, `selectHighestByElement(equipment, slots)`, `resolveLoadout(equipment)`, `getElementDescription(item)`, `createBattleState()`, and `canTrigger(state, key, turn, cooldown)`.

- [ ] **Step 1: Write failing catalog and combination tests**

Create `tmp/test-equipment-element-system.js` with these assertions, followed by `console.log('equipment element system tests passed');`:

```js
const assert = require('assert');
const system = require('../js/equipment-element-system.js');

assert.deepStrictEqual(Object.keys(system.ELEMENTS),
  ['fire','ice','thunder','poison','earth','wind','light','dark']);
assert.strictEqual(Object.keys(system.COMPOSITES).length, 36);
assert.strictEqual(system.getCompositeKey('fire', 'ice'), 'fire+ice');
assert.strictEqual(system.getCompositeKey('ice', 'fire'), 'fire+ice');
assert.strictEqual(system.getCompositeKey('fire', 'fire'), 'fire+fire');
assert.strictEqual(system.COMPOSITES['fire+ice'].name, '冰焰蝕骨');

const equipment = {
  weapon: { type:'weapon', element:'fire', elementValue:0.12 },
  ring: { type:'ring', element:'ice', elementValue:0.08 },
  necklace: { type:'necklace', element:'ice', elementValue:0.15 },
  earring: { type:'earring', element:'dark', elementValue:0.11 },
  head: { type:'head', element:'earth', elementValue:0.08 },
  chest: { type:'chest', element:'earth', elementValue:0.14 },
  feet: { type:'feet', element:'wind', elementValue:0.09 },
};
const loadout = system.resolveLoadout(equipment);
assert.strictEqual(loadout.armor.earth.value, 0.14);
assert.strictEqual(loadout.accessories.ice.value, 0.15);
assert.strictEqual(loadout.accessories.dark.value, 0.11);
assert.strictEqual(loadout.composite.key, 'fire+ice');
assert.strictEqual(loadout.composite.strength, 0.10,
  'composite uses the ring itself, not the higher necklace');
```

- [ ] **Step 2: Run the unit test and verify the missing module failure**

Run: `node tmp/test-equipment-element-system.js`

Expected: FAIL with `Cannot find module '../js/equipment-element-system.js'`.

- [ ] **Step 3: Implement the UMD module and all 36 catalog records**

Use the established module wrapper from `js/equipment-hand-system.js`. Define immutable element metadata, per-category value ranges, and all 36 records from the approved spec. Normalize `boots` to `feet` and treat an equipped shield stored in `offhand` as category `shield` based on `item.type`.

The public result shape must be:

```js
{
  weapon: { element, value, item } | null,
  shield: { element, value, item } | null,
  armor: { [element]: { element, value, item, slot } },
  accessories: { [element]: { element, value, item, slot } },
  suppressed: [{ group, element, value, item, activeItem }],
  ring: { element, value, item } | null,
  composite: { key, name, effectId, description, strength, sameElement } | null
}
```

Use a stable order map to produce unordered keys:

```js
const ELEMENT_ORDER = ['fire','ice','thunder','poison','earth','wind','light','dark'];
function getCompositeKey(left, right) {
    if (!ELEMENTS[left] || !ELEMENTS[right]) return '';
    return ELEMENT_ORDER.indexOf(left) <= ELEMENT_ORDER.indexOf(right)
        ? `${left}+${right}` : `${right}+${left}`;
}
```

- [ ] **Step 4: Add tests for invalid data and trigger guards**

```js
assert.strictEqual(system.resolveLoadout({ weapon:{ element:'unknown', elementValue:1 } }).composite, null);
assert.strictEqual(system.normalizeElementItem({ element:'fire', elementValue:'bad' }).elementValue, 0);
const state = system.createBattleState();
assert.strictEqual(system.canTrigger(state, 'composite', 1, 0), true);
assert.strictEqual(system.canTrigger(state, 'composite', 1, 0), false);
assert.strictEqual(system.canTrigger(state, 'cleanse', 2, 3), true);
assert.strictEqual(system.canTrigger(state, 'cleanse', 3, 3), false);
assert.strictEqual(system.canTrigger(state, 'cleanse', 5, 3), true);
```

- [ ] **Step 5: Run and commit the isolated module**

Run: `node tmp/test-equipment-element-system.js`

Expected: `equipment element system tests passed`.

```powershell
git add js/equipment-element-system.js tmp/test-equipment-element-system.js
git commit -m "feat: add equipment element rule engine"
```

---

### Task 2: Equipment generation and canonical descriptions

**Files:**
- Modify: `index.html`
- Modify: `js/game.js`
- Modify: `js/bag-enhance.js`
- Modify: `js/luxury-card-renderer.js`
- Create: `tmp/test-equipment-element-game-wiring.js`

**Interfaces:**
- Consumes: `EquipmentElementSystem.ELEMENTS`, `VALUE_RANGES`, `getCategory()`, `normalizeElementItem()`, and `getElementDescription()`.
- Produces: all new drops and reforges may roll any of eight elements with the correct category range.

- [ ] **Step 1: Write failing wiring tests**

Assert that `index.html` loads `js/equipment-element-system.js` before `js/game.js`; `game.js` sources elements and ranges from `window.EquipmentElementSystem`; shield and earring no longer masquerade as chest/ring for range selection; both renderers call the shared formatter.

```js
assert(index.indexOf('js/equipment-element-system.js') < index.indexOf('js/game.js'));
assert.match(game, /const ELEMENTS = window\.EquipmentElementSystem\.ELEMENTS/);
assert.match(game, /EquipmentElementSystem\.getElementDescription\(item\)/);
assert.match(bag, /EquipmentElementSystem\.getElementDescription\(item\)/);
assert.match(luxury, /EquipmentElementSystem\.getElementDescription\(item\)/);
```

- [ ] **Step 2: Run the wiring test and verify it fails**

Run: `node tmp/test-equipment-element-game-wiring.js`

Expected: FAIL because the new script and delegates are absent.

- [ ] **Step 3: Load the module and replace duplicated catalogs**

Insert before `game.js`:

```html
<script src="js/equipment-element-system.js?v=equipment-elements-20260801a"></script>
```

In `game.js`, fail clearly during development if the dependency is missing, then bind the canonical objects:

```js
const EquipmentElementSystem = window.EquipmentElementSystem;
if (!EquipmentElementSystem) throw new Error('EquipmentElementSystem 尚未載入');
const ELEMENTS = EquipmentElementSystem.ELEMENTS;
const ELEMENT_VALUE_RANGES = EquipmentElementSystem.VALUE_RANGES;
```

Retain the existing global `ELEMENTS` availability expected by old renderers until both renderers have migrated.

- [ ] **Step 4: Delegate value generation and descriptions**

Change `generateElementValue` to obtain category from `getCategory(equipType)` and use the matching range. Replace the body of `getEquipmentElementEffectDescription(item)` with the canonical formatter. Update all equipment generation paths that hard-code five elements, including seeded and normal drop paths, to use `Object.keys(ELEMENTS)`.

- [ ] **Step 5: Normalize legacy items without rerolling them**

At existing equipment/inventory load normalization points, call `normalizeElementItem`. Invalid elements become no-effect data; valid legacy five-element items retain their key and numeric value. Do not assign new elements to old items that had none.

- [ ] **Step 6: Run generation and renderer regressions**

Run:

```powershell
node tmp/test-equipment-element-game-wiring.js
node tmp/test-expanded-equipment-generation.js
node tmp/test-regional-equipment-affixes.js
node tmp/test-equipment-rarity-save-migration.js
```

Expected: all commands exit 0 with their existing pass messages.

- [ ] **Step 7: Commit generation and description integration**

```powershell
git add index.html js/game.js js/bag-enhance.js js/luxury-card-renderer.js tmp/test-equipment-element-game-wiring.js
git commit -m "feat: integrate eight equipment elements"
```

---

### Task 3: Highest-only stat aggregation and real category effects

**Files:**
- Modify: `js/equipment-element-system.js`
- Modify: `js/game.js`
- Modify: `tmp/test-equipment-element-system.js`
- Modify: `tmp/test-equipment-element-game-wiring.js`

**Interfaces:**
- Consumes: `resolveLoadout(equipment)`.
- Produces: `gameState.player.elementLoadout` and real player fields `dotDamageReduction`, `consecutiveHitReduction`, `critDamageReduction`, `poisonDamageReduction`, `debuffResistance`, `executeResistance`, `lifeStealResistance`, `healingReceivedBonus`, and `positiveEffectDurationBonus`.

- [ ] **Step 1: Write failing duplicate and category-stat tests**

Add deterministic assertions that two fire armor pieces contribute only the larger value, fire and wind armor can both contribute, accessory duplicates use their maximum, and a shield never enters armor aggregation. Add source/runtime assertions that `recalculateStats()` stores `player.elementLoadout` and initializes every new player field to zero before applying loadout bonuses.

- [ ] **Step 2: Run tests and verify failure**

Run:

```powershell
node tmp/test-equipment-element-system.js
node tmp/test-equipment-element-game-wiring.js
```

Expected: FAIL on absent real-stat aggregation.

- [ ] **Step 3: Replace dominant-element summation with resolved loadout**

In `recalculateStats()`, call:

```js
const elementLoadout = EquipmentElementSystem.resolveLoadout(gameState.player.equipment);
gameState.player.elementLoadout = elementLoadout;
```

Apply all active armor and accessory entries, not only one dominant element. Reset derived elemental fields on every recalculation to prevent repeated refreshes from accumulating bonuses.

- [ ] **Step 4: Wire each category effect to a real value**

Map the approved matrix to existing stats where possible (`crit`, `critDmg`, `dodge`, `accuracy`, `speed`, `comboRate`, `dmgRed`, `lifeSteal`, `blockChance`, `blockReduction`) and the explicit new fields listed above. Clamp player-facing percentages at the limits from the design. Shield reaction metadata remains in `elementLoadout.shield` for the incoming-hit path instead of being converted into a passive armor stat.

- [ ] **Step 5: Run stat and equipment regressions**

Run:

```powershell
node tmp/test-equipment-element-system.js
node tmp/test-equipment-element-game-wiring.js
node tmp/test-equipment-slot-integration.js
node tmp/test-equipment-hand-system.js
node tmp/test-player-blocking.js
```

Expected: all exit 0.

- [ ] **Step 6: Commit stat aggregation**

```powershell
git add js/equipment-element-system.js js/game.js tmp/test-equipment-element-system.js tmp/test-equipment-element-game-wiring.js
git commit -m "feat: apply category-specific element stats"
```

---

### Task 4: Battle statuses, shield reactions, and 36 composite resolvers

**Files:**
- Modify: `js/equipment-element-system.js`
- Modify: `js/game.js`
- Create: `tmp/test-equipment-element-combat.js`

**Interfaces:**
- Consumes: `player.elementLoadout`, `createBattleState()`, `canTrigger()`, composite `effectId`, and scaling caps.
- Produces: `resolveWeaponElement(event)`, `resolveArmorElements(event)`, `resolveShieldElement(event)`, `resolveAccessoryElements(event)`, and `resolveComposite(event)` command arrays.

- [ ] **Step 1: Write deterministic combat resolver tests**

Use plain event objects and zero-valued RNG to verify at least one representative from every mechanic family: burn, freeze, chain lightning, poison, armor break, follow-up, healing, curse, block reaction, DOT settlement, shield grant, cleanse, action progress, and execute. Then iterate all 36 records and assert each returns at least one recognized command rather than description-only data.

Recognized command types must be explicit:

```js
const COMMANDS = new Set([
  'damage','dot','settleDot','debuff','buff','heal','shield','cleanse',
  'actionProgress','armorBreak','freeze','curse','executeBonus'
]);
Object.values(system.COMPOSITES).forEach(composite => {
  const commands = system.resolveComposite(createEvent(composite));
  assert(commands.length > 0);
  commands.forEach(command => assert(COMMANDS.has(command.type)));
});
```

- [ ] **Step 2: Run combat tests and verify failure**

Run: `node tmp/test-equipment-element-combat.js`

Expected: FAIL because resolver functions do not exist.

- [ ] **Step 3: Implement pure command resolvers**

Keep formulas and caps in `equipment-element-system.js`. Resolver functions must not directly access DOM or `gameState`; they receive event state and return commands. Mark composite-produced commands with `source:'composite'` and `recursive:false`.

- [ ] **Step 4: Add one command application bridge in `game.js`**

Create `applyEquipmentElementCommands(commands, context)` beside the battle helpers. It is the only function allowed to translate commands into `enemy.burns`, `enemy.poisons`, `enemy.debuffs`, player healing/shield, damage, logs, VFX, and ATB progress. Route weapon attack, direct incoming hit, successful block, turn start/end, kill, and cleanse events through it.

- [ ] **Step 5: Remove the old mixed armor/weapon/accessory branches**

Replace the current `armorElement`, `weaponElement`, and `accessoryElement` single-element branches only after the new event bridge covers them. Keep elemental strength/weakness unless a regression proves it conflicts; extend its keys to the new catalog using canonical metadata.

- [ ] **Step 6: Test recursion, caps, and enemy compatibility**

Add assertions that composite commands cannot re-enter `resolveComposite`, immediate DOT settlements cannot crit/steal/chain, action progress caps at 12%, defensive cooldowns block early reuse, boss DOT caps remain effective, and malformed state returns an empty command list.

- [ ] **Step 7: Run combat regressions**

Run:

```powershell
node tmp/test-equipment-element-combat.js
node tmp/test-player-blocking.js
node tmp/test-hp-ui-sync.js
node tmp/test-unload-cancels-battle-hp-loss.js
node tmp/test-special-boss-compatibility.js
node tmp/test-class-mechanic-events.js
```

Expected: all exit 0.

- [ ] **Step 8: Commit battle integration**

```powershell
git add js/equipment-element-system.js js/game.js tmp/test-equipment-element-combat.js
git commit -m "feat: activate equipment composite elements in combat"
```

---

### Task 5: Composite display and synchronized equipment surfaces

**Files:**
- Modify: `index.html`
- Modify: `js/game.js`
- Modify: `js/bag-enhance.js`
- Modify: `js/luxury-card-renderer.js`
- Create: `tmp/test-equipment-element-ui.js`
- Create: `tmp/equipment-element-browser.spec.js`

**Interfaces:**
- Consumes: `resolveLoadout()` and canonical formatters.
- Produces: `updateCompositeElementDisplay()` and DOM IDs `composite-element-display`, `composite-element-summary`, and `composite-element-detail`.

- [ ] **Step 1: Write failing DOM-order and text-sync tests**

Assert exact order:

```js
const setAt = index.indexOf('id="set-effect-display"');
const compositeAt = index.indexOf('id="composite-element-display"');
const specialAt = index.indexOf('id="special-effects-display"');
assert(setAt < compositeAt && compositeAt < specialAt);
assert.match(game, /function updateCompositeElementDisplay\(\)/);
assert.match(game, /updateSetEffectDisplay\(\);updateCompositeElementDisplay\(\);updateSpecialEffectsDisplay\(\);/);
```

Test active, same-element, missing-ring, missing-weapon, and malformed-element output. Assert suppressed duplicates include `同類裝備已有較高效果`.

- [ ] **Step 2: Run the UI test and verify failure**

Run: `node tmp/test-equipment-element-ui.js`

Expected: FAIL because the composite display is absent.

- [ ] **Step 3: Insert the composite panel in the approved position**

Add semantic markup between the existing panels:

```html
<div id="composite-element-display" class="equipment-composite-effect" tabindex="0">
  <div class="equipment-composite-title">☯ 目前複元素效果：</div>
  <div id="composite-element-summary">尚未啟動</div>
  <div id="composite-element-detail" class="equipment-composite-detail"></div>
</div>
```

Use scoped CSS. On pointer hover or keyboard focus show the detail; on touch keep the summary self-contained and expose detail through a tap without relying exclusively on hover.

- [ ] **Step 4: Implement one display refresh path**

`updateCompositeElementDisplay()` must call `resolveLoadout()` and escape every item-derived string. Active output includes name, weapon value, ring value, strength, and short effect. Inactive output states whether weapon, ring, or element is missing. Call it from `updateEquipmentSlots()` so equip, unequip, reforge, load, and UI refresh remain synchronized.

- [ ] **Step 5: Synchronize detail renderers**

Ensure bag cards, equipment slots/tooltips, detail modal, special-effect panel, and composite panel all use canonical formatters. Do not duplicate numeric effect prose in `bag-enhance.js` or `luxury-card-renderer.js`.

- [ ] **Step 6: Run UI and existing equipment tests**

Run:

```powershell
node tmp/test-equipment-element-ui.js
node tmp/test-expanded-equipment-ui.js
node tmp/test-expanded-equipment-ui-review.js
node tmp/test-equipment-rarity-ui.js
node tmp/test-screen-overlay-display.js
```

Expected: all exit 0.

- [ ] **Step 7: Run desktop and mobile browser verification**

Start: `python -m http.server 8321`

Run: `npx playwright test tmp/equipment-element-browser.spec.js --reporter=line`

The browser test must verify at 1440×900 and 390×844:

- panel order is set → composite → special;
- equipping weapon and ring updates the composite without reload;
- unequipping either item returns to an explicit inactive state;
- hover/focus detail is not clipped on desktop;
- tap-accessible detail works on mobile;
- no horizontal overflow and no console/page errors.

Expected: `2 passed`.

- [ ] **Step 8: Commit UI synchronization**

```powershell
git add index.html js/game.js js/bag-enhance.js js/luxury-card-renderer.js tmp/test-equipment-element-ui.js tmp/equipment-element-browser.spec.js
git commit -m "feat: show synchronized composite element effects"
```

---

### Task 6: Full regression and final evidence

**Files:**
- Modify: `index.html` to carry the final cache-busting query versions for changed scripts

**Interfaces:**
- Consumes: all prior tasks.
- Produces: final regression evidence and cache-safe script URLs.

- [ ] **Step 1: Verify the repository has no service-worker cache contract**

Run: `rg -n "serviceWorker|CACHE_VERSION|caches\.open" . --glob '!*.bak*' --glob '!tmp/**' --glob '!.git/**'`

Expected: no matches. Do not create a service worker. Confirm `index.html` uses a new dated query version for `equipment-element-system.js`, `game.js`, `bag-enhance.js`, and `luxury-card-renderer.js` so a normal reload fetches the changed assets.

- [ ] **Step 2: Run all feature and adjacent regressions**

```powershell
node tmp/test-equipment-element-system.js
node tmp/test-equipment-element-game-wiring.js
node tmp/test-equipment-element-combat.js
node tmp/test-equipment-element-ui.js
node tmp/test-expanded-equipment-generation.js
node tmp/test-equipment-slot-integration.js
node tmp/test-player-blocking.js
node tmp/test-hp-ui-sync.js
node tmp/test-special-boss-compatibility.js
node tmp/test-equipment-rarity-save-migration.js
```

Expected: every process exits 0.

- [ ] **Step 3: Run syntax and whitespace checks**

```powershell
node --check js/equipment-element-system.js
node --check js/game.js
node --check js/bag-enhance.js
node --check js/luxury-card-renderer.js
git diff --check
```

Expected: all exit 0 with no whitespace errors.

- [ ] **Step 4: Repeat browser verification with a clean page load**

Run: `npx playwright test tmp/equipment-element-browser.spec.js --reporter=line`

Expected: `2 passed`, zero browser console/page errors.

- [ ] **Step 5: Review the final diff for scope**

Run: `git status --short` and `git diff --stat HEAD~4..HEAD`.

Confirm that unrelated `.superpowers`, screenshots, backups, and temporary user files are neither staged nor committed.

- [ ] **Step 6: Commit final query-version adjustments if Task 5 did not already include them**

```powershell
git add index.html
git commit -m "chore: refresh equipment element assets"
```

Run this commit only if `index.html` still has an uncommitted query-version change; otherwise skip it rather than creating an empty commit.
