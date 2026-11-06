# General Shop New Items Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add five reviewed general-shop items, including random material rewards, enhancement downgrade protection, one-affix reforge locking, and matching shop artwork.

**Architecture:** Keep the existing general shop and save schema as the integration points. Add a small pure CommonJS/browser module for item catalog, reward rolls, stack consumption, enhancement protection, and affix-lock validation; `game.js` wires those deterministic helpers into the current purchase, consumable, enhancement, and reforge flows. Keep artwork as five independent WebP files mapped by canonical item name in `ui-enhance.js`.

**Tech Stack:** Static HTML/CSS/JavaScript, CommonJS-compatible browser modules, Node assertion scripts, Playwright browser QA, WebP assets.

## Global Constraints

- Add exactly five items to the existing general shop `other` tab; do not add a shop tab or currency.
- Do not change existing item prices, effects, enhancement success rates, reforge costs, or equipment budgets.
- `強化石袋` costs 1,000 gold, gives 10 enhance stones, and has a daily limit of 5.
- `重鑄石匣` costs 2,500 gold, gives 3 reforge stones, and has a daily limit of 3.
- `煉器護符` costs 1,500 gold, stacks in inventory, has a daily limit of 3, and is consumed only to prevent a +11-or-higher failure downgrade.
- `詞條鎖靈符` costs 3,000 gold, stacks in inventory, has a daily limit of 2, and can retain exactly one existing prefix or suffix.
- `百煉材料箱` costs 2,000 gold, stacks in inventory, has a daily limit of 3, and rolls exactly three common material groups before independent rare rolls.
- Preserve old saves through optional fields and zero-value initialization; failed operations must not partially charge or consume resources.
- Generate five text-free xianxia-realistic item images and verify desktop 1440×900 plus mobile 390×844.

---

### Task 1: Deterministic New-Item Domain Module

**Files:**
- Create: `js/general-shop-items.js`
- Create: `tmp/test-general-shop-items-domain.js`
- Modify: `index.html` (load module before `js/game.js`)

**Interfaces:**
- Produces: `GeneralShopItems.catalog: Readonly<Record<string, ShopItem>>`
- Produces: `GeneralShopItems.createInventoryItem(subtype, quantity, idFactory): ConsumableItem`
- Produces: `GeneralShopItems.consumeStack(inventory, subtype, quantity): boolean`
- Produces: `GeneralShopItems.rollMaterialChest(rng): { common: Record<string, number>, bonus: Record<string, number> }`
- Produces: `GeneralShopItems.getLockableAffixes(item): Array<{ position: 'prefix'|'suffix', label: string, value: object }>`
- Produces: `GeneralShopItems.applyLockedAffix(item, lock): boolean`
- Consumes: no game globals; every helper receives explicit values.

- [ ] **Step 1: Write the failing domain tests**

Create assertions that verify the exact five catalog definitions, stack consumption without mutation on failure, three deterministic common chest draws, duplicate merging, all three independent bonuses, the 50/50 final bonus selection, and prefix/suffix-only lock candidates.

```js
const assert = require('assert');
const api = require('../js/general-shop-items.js');

assert.deepStrictEqual(
  Object.values(api.catalog).map(item => [item.name, item.price, item.maxPurchase]),
  [
    ['強化石袋', 1000, 5],
    ['重鑄石匣', 2500, 3],
    ['煉器護符', 1500, 3],
    ['詞條鎖靈符', 3000, 2],
    ['百煉材料箱', 2000, 3]
  ]
);

const rolls = [0, 0, 0, 0, 0, 0, 0.99, 0.99, 0.99];
const reward = api.rollMaterialChest(() => rolls.shift());
assert.deepStrictEqual(reward.common, { iron: 9 });
assert.deepStrictEqual(reward.bonus, {});

const inventory = [{ type:'consumable', subtype:'forge_guard_charm', quantity:1 }];
assert.strictEqual(api.consumeStack(inventory, 'forge_guard_charm', 2), false);
assert.strictEqual(inventory[0].quantity, 1);
```

- [ ] **Step 2: Run the domain tests and verify RED**

Run: `node tmp/test-general-shop-items-domain.js`

Expected: FAIL because `js/general-shop-items.js` does not exist.

- [ ] **Step 3: Implement the pure module**

Use a UMD wrapper matching `inventory-utils.js`, freeze the catalog, normalize quantities to positive integers, and make chest reward selection use only the injected `rng`. Map common materials to `iron`, `spirit_stone`, `monster_core`, and `herb`; map bonuses to `rare_herb`, `rare_metal`, `enhanceStone`, and `reforgeStone`.

```js
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.GeneralShopItems = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const catalog = Object.freeze({
    enhance_stone_bag: Object.freeze({ name:'強化石袋', price:1000, maxPurchase:5, resetDaily:true, type:'enhance_stone_bag', value:10, icon:'🔨' }),
    reforge_stone_box: Object.freeze({ name:'重鑄石匣', price:2500, maxPurchase:3, resetDaily:true, type:'reforge_stone_box', value:3, icon:'💠' }),
    forge_guard_charm: Object.freeze({ name:'煉器護符', price:1500, maxPurchase:3, resetDaily:true, type:'shop_consumable', subtype:'forge_guard_charm', icon:'🧿' }),
    affix_lock_talisman: Object.freeze({ name:'詞條鎖靈符', price:3000, maxPurchase:2, resetDaily:true, type:'shop_consumable', subtype:'affix_lock_talisman', icon:'🔒' }),
    forging_material_chest: Object.freeze({ name:'百煉材料箱', price:2000, maxPurchase:3, resetDaily:true, type:'shop_consumable', subtype:'forging_material_chest', icon:'📦' })
  });
  const clone = value => JSON.parse(JSON.stringify(value));
  const createInventoryItem = (subtype, quantity, idFactory) => ({
    id:idFactory(), name:catalog[subtype].name, type:'consumable', subtype,
    quantity:Math.max(1, Math.floor(Number(quantity) || 1)), stackable:true
  });
  function consumeStack(inventory, subtype, quantity) {
    const required = Math.max(1, Math.floor(Number(quantity) || 1));
    const item = inventory.find(entry => entry?.type === 'consumable' && entry.subtype === subtype);
    if (!item || (Number(item.quantity) || 1) < required) return false;
    item.quantity = (Number(item.quantity) || 1) - required;
    if (item.quantity === 0) inventory.splice(inventory.indexOf(item), 1);
    return true;
  }
  const pools = [
    { key:'iron', min:3, max:6 }, { key:'spirit_stone', min:2, max:4 },
    { key:'monster_core', min:1, max:3 }, { key:'herb', min:3, max:6 }
  ];
  const amount = (entry, rng) => entry.min + Math.floor(rng() * (entry.max - entry.min + 1));
  function rollMaterialChest(rng) {
    const common = {}, bonus = {};
    for (let index = 0; index < 3; index++) {
      const entry = pools[Math.min(pools.length - 1, Math.floor(rng() * pools.length))];
      common[entry.key] = (common[entry.key] || 0) + amount(entry, rng);
    }
    if (rng() < 0.20) bonus.rare_herb = 1;
    if (rng() < 0.15) bonus.rare_metal = 1;
    if (rng() < 0.05) {
      const rewardKey = rng() < 0.5 ? 'enhanceStone' : 'reforgeStone';
      bonus[rewardKey] = rewardKey === 'enhanceStone' ? 5 : 2;
    }
    return { common, bonus };
  }
  function getLockableAffixes(item) {
    return ['prefix','suffix'].filter(position => item?.equipmentAffix?.[position]).map(position => ({
      position, label:item.equipmentAffix[position].name || position, value:clone(item.equipmentAffix[position])
    }));
  }
  function applyLockedAffix(item, lock) {
    if (!item?.equipmentAffix || !['prefix','suffix'].includes(lock?.position) || !lock.value) return false;
    item.equipmentAffix[lock.position] = clone(lock.value);
    return true;
  }
  return { catalog, createInventoryItem, consumeStack, rollMaterialChest, getLockableAffixes, applyLockedAffix };
});
```

- [ ] **Step 4: Load the module and verify GREEN**

Add `<script src="js/general-shop-items.js?v=general-shop-items-20260809a"></script>` immediately before the existing `game.js` script.

Run: `node tmp/test-general-shop-items-domain.js && node --check js/general-shop-items.js`

Expected: PASS with catalog, reward, stack, and affix assertions complete.

- [ ] **Step 5: Commit Task 1**

```powershell
git add -- js/general-shop-items.js index.html tmp/test-general-shop-items-domain.js
git commit -m "feat: define general shop item domain"
```

---

### Task 2: Purchases, Daily Limits, Inventory Delivery, and Material Chest

**Files:**
- Modify: `js/game.js` in `renderGeneralOtherShop`, `buyGeneralItem`, and `useConsumable`
- Create: `tmp/test-general-shop-item-purchases.js`
- Create: `tmp/test-material-chest-runtime.js`

**Interfaces:**
- Consumes: `GeneralShopItems.catalog`, `createInventoryItem`, `rollMaterialChest`, and `consumeStack` from Task 1.
- Produces: the five live shop cards and their purchase effects.
- Produces: `applyMaterialChestRewards(reward): string[]` inside `game.js`, returning localized reward fragments for the log.

- [ ] **Step 1: Write failing purchase and chest runtime tests**

Use a VM harness that loads the real `game.js` shop slice with a controlled `gameState`. Assert exact gold deductions, daily counters, direct material grants, stack merging, full-bag rollback, and synchronized common `spirit_stone` / `monster_core` delivery to both alchemy and forging stores.

```js
assert.strictEqual(buyGeneralItem(GeneralShopItems.catalog.enhance_stone_bag, true), true);
assert.strictEqual(gameState.player.gold, 9000);
assert.strictEqual(gameState.materials.enhanceStone, 10);
assert.strictEqual(gameState.player.shopPurchases['enhance_stone_bag_強化石袋'].count, 1);

const before = JSON.stringify(gameState);
gameState.inventory = Array(gameState.maxInventory).fill({ type:'weapon' });
assert.strictEqual(buyGeneralItem(GeneralShopItems.catalog.forging_material_chest, true), false);
assert.strictEqual(gameState.player.gold, JSON.parse(before).player.gold);
```

- [ ] **Step 2: Run both tests and verify RED**

Run: `node tmp/test-general-shop-item-purchases.js; node tmp/test-material-chest-runtime.js`

Expected: FAIL because the catalog is not rendered or handled by `buyGeneralItem` / `useConsumable`.

- [ ] **Step 3: Render catalog items through the existing other-tab card template**

Rename the current literal array to `legacyItems`, append `Object.values(window.GeneralShopItems.catalog)`, and keep every new item limited so it uses the standardized limited row added by commit `aa44da4`.

```js
const newItems = window.GeneralShopItems ? Object.values(window.GeneralShopItems.catalog) : [];
const items = legacyItems.concat(newItems);
```

Make the mechanical declaration change from `const items = [` to `const legacyItems = [` without altering any of the six existing object literals, then add the two lines above immediately after the closing bracket.

- [ ] **Step 4: Add atomic purchase delivery**

Before charging a `shop_consumable`, preflight `InventoryUtils.addStackableItem` against a cloned inventory. After the existing gold and limit checks pass, deliver direct stones or the inventory item. If delivery fails, return `false` without changing gold or the daily count.

```js
case 'enhance_stone_bag':
  gameState.materials ??= {};
  gameState.materials.enhanceStone = (gameState.materials.enhanceStone || 0) + item.value;
  break;
case 'reforge_stone_box':
  gameState.materials ??= {};
  gameState.materials.reforgeStone = (gameState.materials.reforgeStone || 0) + item.value;
  break;
case 'shop_consumable':
  if (!addToInventory(GeneralShopItems.createInventoryItem(item.subtype, 1, () => Date.now() + Math.random()), false, false)) return false;
  break;
```

- [ ] **Step 5: Implement chest use and synchronized reward delivery**

In `useConsumable`, route `forging_material_chest` through `GeneralShopItems.rollMaterialChest(Math.random)`. Apply `herb` and `rare_herb` to alchemy; `iron` and `rare_metal` to forging; add `spirit_stone` and `monster_core` to both stores; add stone bonuses to `gameState.materials`. Consume one chest only after reward validation succeeds.

```js
const reward = GeneralShopItems.rollMaterialChest(Math.random);
const fragments = applyMaterialChestRewards(reward);
if (!GeneralShopItems.consumeStack(gameState.inventory, 'forging_material_chest', 1)) return false;
addLog('商店', `📦 百煉材料箱：${fragments.join('、')}`);
```

- [ ] **Step 6: Verify GREEN and regress the existing shop**

Run:

```powershell
node tmp/test-general-shop-items-domain.js
node tmp/test-general-shop-item-purchases.js
node tmp/test-material-chest-runtime.js
node tmp/test-general-shop-prices.js
node --check js/game.js
```

Expected: all scripts PASS and the original 23 prices remain unchanged.

- [ ] **Step 7: Commit Task 2**

```powershell
git add -- js/game.js tmp/test-general-shop-item-purchases.js tmp/test-material-chest-runtime.js
git commit -m "feat: sell shop materials and random chest"
```

---

### Task 3: Enhancement Downgrade Protection

**Files:**
- Modify: `js/game.js` in `enhanceEquipment`
- Create: `tmp/test-enhancement-guard-charm.js`

**Interfaces:**
- Consumes: `GeneralShopItems.consumeStack(inventory, 'forge_guard_charm', 1)`.
- Produces: unchanged `enhanceEquipment(itemId): boolean`; on protected failure it still returns `false` because enhancement did not succeed.

- [ ] **Step 1: Write a failing four-case enhancement test**

Drive the real function with injected deterministic `Math.random`: success with charm, +10 failure with charm, +11 failure with charm, and +11 failure without charm. Assert gold and stones always charge once after preflight, the charm only disappears in the third case, and only the fourth case loses an enhancement level.

```js
const item = { id:1, name:'測試劍', type:'weapon', rarity:'rare', enhance:11 };
gameState.inventory = [item, GeneralShopItems.createInventoryItem('forge_guard_charm', 1, () => 2)];
Math.random = () => 0.99;
assert.strictEqual(enhanceEquipment(1), false);
assert.strictEqual(item.enhance, 11);
assert.strictEqual(gameState.inventory.some(entry => entry.subtype === 'forge_guard_charm'), false);
```

- [ ] **Step 2: Run and verify RED**

Run: `node tmp/test-enhancement-guard-charm.js`

Expected: FAIL because a +11 failure currently decrements `item.enhance`.

- [ ] **Step 3: Add the smallest failure-branch integration**

Only change the branch that currently executes `item.enhance--`. Check for the charm immediately before decrementing; consume it atomically and log protection. Do not alter success calculation or resource charging.

```js
const protectedFromDowngrade = GeneralShopItems.consumeStack(gameState.inventory, 'forge_guard_charm', 1);
if (protectedFromDowngrade) {
  addLog('強化', `🧿 煉器護符生效！${escapeEquipmentSlotText(item.name)} 保持 +${item.enhance}`);
} else {
  item.enhance--;
  addLog('強化', `❌ 強化失敗！${escapeEquipmentSlotText(item.name)} 降級至 +${item.enhance}`);
}
```

- [ ] **Step 4: Verify GREEN**

Run: `node tmp/test-enhancement-guard-charm.js && node --check js/game.js`

Expected: PASS for all four cases.

- [ ] **Step 5: Commit Task 3**

```powershell
git add -- js/game.js tmp/test-enhancement-guard-charm.js
git commit -m "feat: protect high enhancement levels"
```

---

### Task 4: Prefix or Suffix Lock During Reforge

**Files:**
- Modify: `index.html` (add reforge-lock modal markup)
- Modify: `css/game-ui.css` (responsive lock-choice styles)
- Modify: `js/game.js` in reforge entry points and `reforgeEquipment`
- Modify: `js/bag-enhance.js` only if its wrapper must forward the selected lock position
- Create: `tmp/test-reforge-affix-lock.js`
- Create: `tmp/test-reforge-affix-lock-browser.js`

**Interfaces:**
- Consumes: `GeneralShopItems.getLockableAffixes`, `applyLockedAffix`, and `consumeStack`.
- Produces: `requestReforgeEquipment(itemId): boolean`, which opens the selector only when a lock talisman and lockable affix exist; otherwise calls normal reforge.
- Produces: `confirmReforgeEquipment(itemId, position): boolean` and `cancelReforgeEquipment(): void`.
- Changes: `reforgeEquipment(itemId, lockPosition = null): boolean`; existing one-argument calls remain valid.

- [ ] **Step 1: Write failing runtime tests**

Assert normal reforge remains unchanged without a lock; cancellation changes nothing; prefix and suffix deep objects survive their respective locked reforge; the other affix may change; illegal `infix`, missing affix, insufficient currency, and missing talisman do not consume anything.

```js
const lockedPrefix = JSON.parse(JSON.stringify(item.equipmentAffix.prefix));
assert.strictEqual(reforgeEquipment(item.id, 'prefix'), true);
assert.deepStrictEqual(item.equipmentAffix.prefix, lockedPrefix);
assert.strictEqual(findQuantity('affix_lock_talisman'), 0);
```

- [ ] **Step 2: Run runtime test and verify RED**

Run: `node tmp/test-reforge-affix-lock.js`

Expected: FAIL because `reforgeEquipment` ignores a second argument and clears the expanded profile.

- [ ] **Step 3: Make reforge lock validation and commit atomic**

Resolve the requested candidate before any charge. Verify all normal costs plus one talisman. Deep-clone only `equipmentAffix.prefix` or `.suffix`; after the existing random generation and `applyExpandedEquipmentProfile`, restore it with `applyLockedAffix`. Consume the talisman in the same commit section as gold, shards, and reforge stones.

```js
const lock = lockPosition
  ? GeneralShopItems.getLockableAffixes(item).find(entry => entry.position === lockPosition)
  : null;
if (lockPosition && (!lock || !hasStack('affix_lock_talisman'))) return false;
// After every resource preflight succeeds:
if (lock) GeneralShopItems.consumeStack(gameState.inventory, 'affix_lock_talisman', 1);
// After the existing reforge generators finish:
if (lock) GeneralShopItems.applyLockedAffix(item, lock);
```

- [ ] **Step 4: Add the selector modal and route all reforge buttons through it**

The modal lists only returned prefix/suffix candidates and has explicit `保留並重鑄`, `不保留直接重鑄`, and `取消` actions. Replace quick, inventory-token, and bag reforge entry points with `requestReforgeEquipment`; retain `reforgeEquipment` as the final operation.

```html
<div id="reforge-lock-modal" class="modal unified-modal" aria-hidden="true">
  <div class="modal-content reforge-lock-panel" role="dialog" aria-modal="true" aria-labelledby="reforge-lock-title">
    <h3 id="reforge-lock-title">選擇保留詞條</h3>
    <div id="reforge-lock-options"></div>
    <button type="button" onclick="confirmReforgeWithoutLock()">不保留直接重鑄</button>
    <button type="button" onclick="cancelReforgeEquipment()">取消</button>
  </div>
</div>
```

- [ ] **Step 5: Write and run browser RED/GREEN checks**

Open both 1440×900 and 390×844, mount an equipment item with prefix and suffix plus one lock talisman, open reforge from the equipment modal and bag, verify both choices are visible, cancel preserves resources, confirmation closes the modal, and no horizontal overflow appears.

Run: `$env:NODE_PATH='C:\Users\User\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules'; & 'C:\Users\User\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' tmp/test-reforge-affix-lock-browser.js`

Expected: PASS for 2 viewports with zero page or console errors.

- [ ] **Step 6: Commit Task 4**

```powershell
git add -- index.html css/game-ui.css js/game.js js/bag-enhance.js tmp/test-reforge-affix-lock.js tmp/test-reforge-affix-lock-browser.js
git commit -m "feat: lock one affix during reforge"
```

---

### Task 5: Generate and Map Five Item Images

**Files:**
- Create: `assets/shops/items/enhance-stone-bag.webp`
- Create: `assets/shops/items/reforge-stone-box.webp`
- Create: `assets/shops/items/forge-guard-charm.webp`
- Create: `assets/shops/items/affix-lock-talisman.webp`
- Create: `assets/shops/items/forging-material-chest.webp`
- Modify: `js/ui-enhance.js` in shop item artwork mapping
- Create: `tmp/test-general-shop-item-art.js`

**Interfaces:**
- Consumes: canonical item names from `GeneralShopItems.catalog`.
- Produces: `newShopItemImages`, an exact name-to-asset mapping used before legacy atlas lookup.

- [ ] **Step 1: Write the failing asset mapping test**

Assert all five catalog names have unique `.webp` mappings, every file exists, each file is non-empty, and `ui-enhance.js` uses the mapping before `atlasA` / `atlasB` fallback.

```js
for (const [name, file] of Object.entries(expected)) {
  assert(source.includes(`'${name}':'${file}'`));
  assert(fs.statSync(path.join(root, file)).size > 1000);
}
```

- [ ] **Step 2: Run and verify RED**

Run: `node tmp/test-general-shop-item-art.js`

Expected: FAIL because mappings and files do not exist.

- [ ] **Step 3: Generate the five approved images**

Use the imagegen skill and the exact visual descriptions from the approved spec. Generate square, text-free, consistent xianxia-realistic item icons with centered subjects and dark transparent or dark solid backgrounds. Convert/export each final image to WebP at a consistent square resolution; do not draw names into the images.

- [ ] **Step 4: Add explicit image mapping**

Before legacy atlas matching, locate the card's canonical item name and apply the full-image asset.

```js
var newShopItemImages = {
  '強化石袋':'assets/shops/items/enhance-stone-bag.webp',
  '重鑄石匣':'assets/shops/items/reforge-stone-box.webp',
  '煉器護符':'assets/shops/items/forge-guard-charm.webp',
  '詞條鎖靈符':'assets/shops/items/affix-lock-talisman.webp',
  '百煉材料箱':'assets/shops/items/forging-material-chest.webp'
};
```

For these items, set `background-size: cover`, centered positioning, and no atlas index. Preserve every legacy atlas mapping unchanged.

- [ ] **Step 5: Verify assets and commit Task 5**

Run: `node tmp/test-general-shop-item-art.js && node --check js/ui-enhance.js`

Expected: five unique images found and all mapping assertions PASS.

```powershell
git add -- assets/shops/items js/ui-enhance.js tmp/test-general-shop-item-art.js
git commit -m "feat: add artwork for new shop items"
```

---

### Task 6: Full Browser QA, Cache Busting, and Regression Gate

**Files:**
- Modify: `index.html` resource query versions
- Create: `tmp/test-general-shop-new-items-browser.js`

**Interfaces:**
- Consumes: every runtime and asset produced by Tasks 1–5.
- Produces: final desktop/mobile verification evidence and cache-busted loading.

- [ ] **Step 1: Write the final browser test before cache changes**

At 1440×900 and 390×844, verify all five cards, exact prices, daily labels, five successful image responses, material counts after purchase/open, protected high-level enhancement, reforge modal interaction, no viewport overflow, no failed requests, and no console/page errors.

- [ ] **Step 2: Run the browser test and verify RED on stale version assertions**

Run: `$env:NODE_PATH='C:\Users\User\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules'; & 'C:\Users\User\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' tmp/test-general-shop-new-items-browser.js`

Expected: FAIL until `index.html` references the final new versions.

- [ ] **Step 3: Update cache-busting query strings**

Set the affected scripts to one final feature version:

```html
<script src="js/general-shop-items.js?v=general-shop-items-20260809b"></script>
<script src="js/game.js?v=general-shop-items-20260809b"></script>
<script src="js/ui-enhance.js?v=general-shop-items-20260809b"></script>
```

- [ ] **Step 4: Run the complete regression gate**

Run:

```powershell
node tmp/test-general-shop-items-domain.js
node tmp/test-general-shop-item-purchases.js
node tmp/test-material-chest-runtime.js
node tmp/test-enhancement-guard-charm.js
node tmp/test-reforge-affix-lock.js
node tmp/test-general-shop-item-art.js
node tmp/test-general-shop-prices.js
node --check js/general-shop-items.js
node --check js/game.js
node --check js/ui-enhance.js
$env:NODE_PATH='C:\Users\User\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules'
& 'C:\Users\User\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin\node.exe' tmp/test-general-shop-new-items-browser.js
git diff --check
```

Expected: every Node test PASS, 3 syntax checks PASS, browser PASS for both viewports, and `git diff --check` exits 0.

- [ ] **Step 5: Commit Task 6**

```powershell
git add -- index.html tmp/test-general-shop-new-items-browser.js
git commit -m "test: verify new general shop items"
```
