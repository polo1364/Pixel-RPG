# Companion, Pet, and Cultivation Card Rarity Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add dedicated companion and pet grade labels, then replace the legacy card presentation with an eight-slot, 54-card, six-school cultivation card system supporting ten grades and raster artwork.

**Architecture:** Preserve all persisted rarity IDs and introduce a small pure-data module for labels, card templates, grade scaling, resonance lookup, and one-time save migration. Keep existing battle/state ownership in `js/game.js`, using explicit adapters from the new module instead of rewriting the game loop. Generate one PNG source and one WebP runtime image per base card; HTML continues to own card text and frames.

**Tech Stack:** Static HTML, browser JavaScript, LocalStorage save data, Node-based contract tests, Playwright browser checks, PNG/WebP raster assets.

## Global Constraints

- Keep existing companion and pet stats, skills, drop rates, and evolution requirements unchanged.
- Do not rename persisted rarity IDs.
- Companion labels are `初契、靈契、玄契、戰契、天契、聖契`.
- Pet stage labels are `幼靈、玄獸、神獸`.
- Card labels are `凡符、靈符、法符、玄符、寶符、天符、仙籙、神籙、道籙、太初籙`.
- The deck has exactly eight ordered slots and allows active, trigger, and passive cards in any ratio.
- The card catalog has exactly 54 base cards: nine cards in each of six schools and three cards of each behavior type per school.
- Each school activates resonance at two, four, and six equipped cards.
- A base card ID can appear only once in a deck.
- Existing card rarity, level, experience, and compatible affixes must survive one-time migration.
- Card artwork must use PNG sources and WebP runtime files. Do not use SVG card artwork.
- Preserve existing unrelated DOM IDs, handlers, calculations, and save behavior.
- Verify relevant desktop and mobile views.

---

## File Map

- Create `js/companion-pet-card-rarity.js`: pure grade labels/colors, 54 card templates, scaling, resonance data, deck normalization, and save migration.
- Modify `index.html`: load the new module before `js/game.js`, update help copy, and bump cache query strings.
- Modify `js/game.js`: call the new APIs from companion, pet, card, drop, economy, battle, save, and log paths.
- Modify `js/luxury-card-renderer.js`: render ordered eight-slot decks, behavior/school badges, raster artwork, and grade labels.
- Create `assets/cards/source/*.png`: 54 source illustrations.
- Create `assets/cards/*.webp`: 54 optimized runtime illustrations.
- Create `assets/cards/card-art-manifest.json`: stable card ID to artwork mapping.
- Create `tmp/test-companion-pet-card-rarity.js`: pure label/catalog/grade tests.
- Create `tmp/test-cultivation-card-migration.js`: save conversion and idempotency tests.
- Create `tmp/test-cultivation-card-runtime.js`: deck, priority, trigger, passive, and resonance tests.
- Create `tmp/test-cultivation-card-economy.js`: ten-grade drop, shard, fusion, shop, and offline tests.
- Create `tmp/test-cultivation-card-assets.js`: raster asset and manifest validation.
- Create `tmp/cultivation-card-browser.spec.js`: desktop/mobile rendered behavior.
- Create `tmp/run-cultivation-card-regression.js`: one-command focused regression runner.

---

### Task 1: Dedicated Grade APIs and 54-Card Catalog

**Files:**
- Create: `js/companion-pet-card-rarity.js`
- Modify: `index.html`
- Test: `tmp/test-companion-pet-card-rarity.js`

**Interfaces:**
- Produces: `window.CultivationCardSystem`.
- Produces: `getCompanionRarityLabel(rarity: string): string`.
- Produces: `getPetStageLabel(stage: number|string): string`.
- Produces: `getCardRarityLabel(rarity: string): string`.
- Produces: `getCardRarityColor(rarity: string): string`.
- Produces: `getCardTemplate(cardId: string): CardTemplate|null`.
- Produces: `getAllCardTemplates(): CardTemplate[]`.
- Produces: `scaleCardEffect(cardId: string, rarity: string): ScaledCardEffect|null`.

- [ ] **Step 1: Write the failing grade and catalog contract**

Create `tmp/test-companion-pet-card-rarity.js` using `vm.runInContext` to load the browser module. Assert:

```js
assert.deepStrictEqual(
  ['common','fine','rare','epic','legendary','eternal'].map(api.getCompanionRarityLabel),
  ['初契','靈契','玄契','戰契','天契','聖契']
);
assert.deepStrictEqual([1,2,3].map(api.getPetStageLabel), ['幼靈','玄獸','神獸']);
assert.deepStrictEqual(
  ['Common','Uncommon','Fine','Rare','Epic','Legendary','Mythic','Eternal','World','Primordial']
    .map(api.getCardRarityLabel),
  ['凡符','靈符','法符','玄符','寶符','天符','仙籙','神籙','道籙','太初籙']
);
const cards = api.getAllCardTemplates();
assert.strictEqual(cards.length, 54);
for (const school of ['sword','guard','alchemy','beast','element','karma']) {
  const schoolCards = cards.filter(card => card.school === school);
  assert.strictEqual(schoolCards.length, 9);
  assert.strictEqual(schoolCards.filter(card => card.behavior === 'active').length, 3);
  assert.strictEqual(schoolCards.filter(card => card.behavior === 'trigger').length, 3);
  assert.strictEqual(schoolCards.filter(card => card.behavior === 'passive').length, 3);
}
```

- [ ] **Step 2: Run the test and verify RED**

Run: `node tmp/test-companion-pet-card-rarity.js`

Expected: FAIL because `js/companion-pet-card-rarity.js` does not exist.

- [ ] **Step 3: Implement the pure data module**

Use the 54 IDs, names, types, cooldowns, trigger limits, and base effects from `docs/superpowers/specs/2026-07-30-companion-pet-card-rarity-design.md`. Define immutable grade data:

```js
const CARD_GRADES = [
  { id:'Common', label:'凡符', multiplier:1.00, affixes:0, rules:'none', color:'#b8b8b8' },
  { id:'Uncommon', label:'靈符', multiplier:1.08, affixes:0, rules:'none', color:'#53d86a' },
  { id:'Fine', label:'法符', multiplier:1.18, affixes:1, rules:'none', color:'#27d7ff' },
  { id:'Rare', label:'玄符', multiplier:1.30, affixes:1, rules:'none', color:'#3f8cff' },
  { id:'Epic', label:'寶符', multiplier:1.45, affixes:2, rules:'none', color:'#b04cff' },
  { id:'Legendary', label:'天符', multiplier:1.62, affixes:2, rules:'minor', color:'#ffb72e' },
  { id:'Mythic', label:'仙籙', multiplier:1.82, affixes:3, rules:'minor', color:'#ff3f4f' },
  { id:'Eternal', label:'神籙', multiplier:2.05, affixes:3, rules:'major', color:'#ff4df0' },
  { id:'World', label:'道籙', multiplier:2.32, affixes:4, rules:'major_minor', color:'#4f7dff' },
  { id:'Primordial', label:'太初籙', multiplier:2.65, affixes:4, rules:'primordial', color:'#ffe36e' }
];
```

Normalize case without changing stored values. Apply multipliers only to damage, healing, shielding, and numeric buff strength; never multiply cooldown, duration, resource rewards, or trigger caps.

- [ ] **Step 4: Load the module before the game**

In `index.html`, insert:

```html
<script src="js/companion-pet-card-rarity.js?v=cultivation-card-v2-20260730a"></script>
```

immediately before the existing `js/game.js` script.

- [ ] **Step 5: Verify GREEN**

Run: `node tmp/test-companion-pet-card-rarity.js`

Expected: `PASS companion pet card rarity and catalog`

- [ ] **Step 6: Commit**

```powershell
git add -- js/companion-pet-card-rarity.js index.html tmp/test-companion-pet-card-rarity.js
git commit -m "feat: add dedicated cultivation card catalog"
```

---

### Task 2: One-Time Legacy Card Save Migration

**Files:**
- Modify: `js/companion-pet-card-rarity.js`
- Modify: `js/game.js`
- Test: `tmp/test-cultivation-card-migration.js`

**Interfaces:**
- Consumes: `getCardTemplate`, card grade normalization, and the 54-card catalog.
- Produces: `migrateLegacyCardState(cardsState: object): { state: object, migrated: boolean, report: object }`.
- Produces save marker: `cardsState.schemaVersion === 2`.

- [ ] **Step 1: Write failing migration fixtures**

Test an old save containing `blade_common`, `shield_rare`, `vitality_fine`, `precision_rare`, `counter_common`, and `eternal_thunder`. Assert:

```js
const first = api.migrateLegacyCardState(legacyCards);
assert.strictEqual(first.migrated, true);
assert.strictEqual(first.state.schemaVersion, 2);
assert.strictEqual(first.state.collection.length, legacyCards.collection.length);
assert.deepStrictEqual(
  first.state.collection.map(card => [card.rarity, card.level, card.exp]),
  legacyCards.collection.map(card => [card.rarity, card.level, card.exp])
);
assert.strictEqual(first.state.equipped.length, 8);
assert.strictEqual(new Set(first.state.equipped.filter(Boolean)).size,
  first.state.equipped.filter(Boolean).length);
const second = api.migrateLegacyCardState(first.state);
assert.strictEqual(second.migrated, false);
assert.deepStrictEqual(second.state, first.state);
```

- [ ] **Step 2: Verify RED**

Run: `node tmp/test-cultivation-card-migration.js`

Expected: FAIL because `migrateLegacyCardState` is undefined.

- [ ] **Step 3: Implement deterministic mappings**

Map legacy series as follows:

```js
const LEGACY_CARD_MAP = {
  blade_common:'sword_clear_heart',
  blade_fine:'sword_cleaving_mountain',
  blade_rare:'sword_chasing_shadow',
  blade_epic:'sword_ten_thousand',
  blade_legendary:'sword_heavenly_flight',
  warrior_common:'sword_sharp_aura',
  warrior_fine:'sword_selfless_realm',
  warrior_rare:'sword_last_intent',
  shield_common:'guard_forged_bones',
  shield_fine:'guard_vajra',
  shield_rare:'guard_gangqi',
  vitality_common:'alchemy_harmony',
  vitality_fine:'alchemy_rejuvenation',
  vitality_rare:'alchemy_meridian',
  precision_common:'karma_observe',
  precision_fine:'sword_expose_weakness',
  precision_rare:'karma_lucky_turn',
  counter_common:'guard_rebound',
  counter_fine:'guard_gather_force',
  counter_rare:'karma_return',
  eternal_thunder:'element_cycle_burst'
};
```

Resolve duplicate target IDs by selecting an unused card from the same school and behavior. Preserve UUID, rarity, level, experience, and compatible affixes. Fill an ordered eight-element `equipped` array and keep overflow cards in `collection`.

- [ ] **Step 4: Call migration once during save normalization**

In the existing save-load normalization flow in `js/game.js`, call the migration after `gameState.cards` exists and before card UI or combat reads it. Log a single localized migration summary only when `migrated === true`.

- [ ] **Step 5: Verify GREEN**

Run: `node tmp/test-cultivation-card-migration.js`

Expected: `PASS cultivation card migration`

- [ ] **Step 6: Commit**

```powershell
git add -- js/companion-pet-card-rarity.js js/game.js tmp/test-cultivation-card-migration.js
git commit -m "feat: migrate legacy cards to cultivation deck"
```

---

### Task 3: Companion and Pet Label Integration

**Files:**
- Modify: `js/game.js`
- Modify: `index.html`
- Test: `tmp/test-companion-pet-card-rarity.js`

**Interfaces:**
- Consumes: `getCompanionRarityLabel` and `getPetStageLabel`.
- Produces: localized companion/pet UI and new logs without raw rarity IDs.

- [ ] **Step 1: Extend the failing source contract**

Assert that player-visible companion and pet templates in `js/game.js` do not interpolate `${companion.rarity}`, `${petData.rarity}`, or `getRarityLabel(pet.rarity)`. Assert calls to the dedicated helpers exist in current companion, shop, codex, hatch, collection, evolution, and awakening paths.

- [ ] **Step 2: Verify RED**

Run: `node tmp/test-companion-pet-card-rarity.js`

Expected: FAIL listing legacy display paths.

- [ ] **Step 3: Replace display-only calls**

Use:

```js
getCompanionRarityLabel(companion.rarity)
getPetStageLabel(pet.stage)
```

at every player-visible path. Keep `getRarityColor` for existing colors and keep raw IDs for calculations, shard rewards, filters, and save data.

- [ ] **Step 4: Update help copy**

Add the six companion labels and three pet stages to the existing game-help sections without altering unrelated help content.

- [ ] **Step 5: Verify GREEN**

Run: `node tmp/test-companion-pet-card-rarity.js`

Expected: PASS.

- [ ] **Step 6: Commit**

```powershell
git add -- js/game.js index.html tmp/test-companion-pet-card-rarity.js
git commit -m "fix: localize companion and pet grades"
```

---

### Task 4: Eight-Slot Deck, Card Runtime, and Resonance

**Files:**
- Modify: `js/companion-pet-card-rarity.js`
- Modify: `js/game.js`
- Test: `tmp/test-cultivation-card-runtime.js`

**Interfaces:**
- Produces: `normalizeDeck(cardIds: Array<string|null>): Array<string|null>`.
- Produces: `getSchoolResonances(deck, collection): ResonanceState[]`.
- Produces: `getNextActiveCard(deck, collection, cooldowns): CardInstance|null`.
- Produces: `applyCardEvent(eventName, context): CardResolution[]`.
- Consumes: existing combat stats and action resolution in `js/game.js`.

- [ ] **Step 1: Write failing runtime tests**

Cover:

```js
assert.strictEqual(api.normalizeDeck(new Array(12).fill(null)).length, 8);
assert.throws(() => api.validateDeck(['same','same',null,null,null,null,null,null]),
  /同名卡牌只能裝備一張/);
assert.strictEqual(api.getNextActiveCard(deck, collection, cooldowns).uuid, firstReadyInSlotOrder.uuid);
assert.deepStrictEqual(
  api.getSchoolResonances(sixSwordDeck, collection).find(row => row.school === 'sword').tiers,
  [2,4,6]
);
assert.strictEqual(api.applyCardEvent('criticalHit', context)
  .filter(effect => effect.cardId === 'sword_chasing_shadow').length, 1);
```

Also assert beast cards safely return inactive resolutions when no pet is equipped.

- [ ] **Step 2: Verify RED**

Run: `node tmp/test-cultivation-card-runtime.js`

Expected: FAIL because runtime functions are undefined.

- [ ] **Step 3: Implement pure runtime resolution**

Return declarative effects such as:

```js
{ kind:'damage', source:'card', cardId, multiplier:0.45 }
{ kind:'healPercentMaxHp', source:'card', cardId, value:0.12 }
{ kind:'shieldPercentMaxHp', source:'card', cardId, value:0.10, duration:3 }
{ kind:'buff', source:'card', cardId, stat:'crit', value:0.03, duration:null }
```

Do not mutate global game state in the module. Store per-battle cooldowns, trigger turn stamps, marks, resonance flags, and one-use effects in the existing battle state.

- [ ] **Step 4: Integrate explicit battle hooks**

In `js/game.js`, call the resolver at:

- battle start for passives and initial resonance;
- player action selection for ordered active cards;
- critical hit, block, dodge, heal, debuff, low-health, pet action, and kill events for triggers;
- turn end for cooldowns, delayed cause marks, damage-over-time, and duration expiry;
- battle end to clear temporary card state.

Use the existing damage/heal/shield functions so combat logs, health synchronization, and defeat handling remain authoritative.

- [ ] **Step 5: Verify GREEN**

Run: `node tmp/test-cultivation-card-runtime.js`

Expected: `PASS cultivation card runtime`

- [ ] **Step 6: Run existing combat checks**

Run:

```powershell
node tmp/test-battle-loot-reveal.js
node tmp/test-hp-ui-sync.js
```

Expected: both PASS.

- [ ] **Step 7: Commit**

```powershell
git add -- js/companion-pet-card-rarity.js js/game.js tmp/test-cultivation-card-runtime.js
git commit -m "feat: add cultivation card combat runtime"
```

---

### Task 5: Ten-Grade Drops, Shards, Fusion, Shop, and Offline Rewards

**Files:**
- Modify: `js/companion-pet-card-rarity.js`
- Modify: `js/game.js`
- Test: `tmp/test-cultivation-card-economy.js`

**Interfaces:**
- Produces: `rollCardGrade(context, rng): CardGrade`.
- Produces: `getCardShardAmount(rarity): number`.
- Produces: `getCardUpgradeCost(level, rarity): number`.
- Produces: `getNextCardGrade(rarity): string|null`.
- Consumes: region index, cultivation realm, enemy role, and existing luck modifiers.

- [ ] **Step 1: Write failing economy tests**

Assert every grade has non-zero weight, weights sum to one after normalization, late-realm expected grade rank exceeds early-realm rank over deterministic 100,000-roll samples, Primordial has no next grade, and all ten shard/cost entries are positive integers.

Verify battle and offline generation return real card instances for each forced grade:

```js
for (const grade of api.cardGrades) {
  const card = api.createCardInstance('sword_cleaving_mountain', grade.id, () => 0.25);
  assert.strictEqual(card.rarity, grade.id);
  assert.ok(card.affixes.length === grade.affixes);
}
```

- [ ] **Step 2: Verify RED**

Run: `node tmp/test-cultivation-card-economy.js`

Expected: FAIL because ten-grade card economy APIs are incomplete.

- [ ] **Step 3: Implement realm-aware grade weights**

Use a ten-element positive weight curve. Realm and region increase a progression score; move probability mass upward without setting any grade to zero. Enemy role applies a bounded bonus in the order normal, elite, boss, special boss. Normalize once before rolling.

- [ ] **Step 4: Replace five-grade hard-coded arrays**

Replace card-only hard-coded rarity lists and maps in battle drop, offline drop, shard overview, shard display, fusion, upgrade, and shard shop. Do not replace equipment rarity arrays.

All player-facing card text must use `getCardRarityLabel`; all card borders and badges must use `getCardRarityColor`.

- [ ] **Step 5: Verify GREEN**

Run: `node tmp/test-cultivation-card-economy.js`

Expected: `PASS cultivation card economy`

- [ ] **Step 6: Commit**

```powershell
git add -- js/companion-pet-card-rarity.js js/game.js tmp/test-cultivation-card-economy.js
git commit -m "feat: expand card economy to ten grades"
```

---

### Task 6: Card Management UI and Responsive Deck Layout

**Files:**
- Modify: `js/luxury-card-renderer.js`
- Modify: `js/game.js`
- Modify: `index.html`
- Test: `tmp/cultivation-card-browser.spec.js`

**Interfaces:**
- Consumes: eight-slot deck, card templates, scaled effects, grade labels/colors, and resonance state.
- Produces DOM attributes: `data-card-id`, `data-card-school`, `data-card-behavior`, `data-card-rarity`, `data-deck-slot`.

- [ ] **Step 1: Write failing Playwright assertions**

At desktop 1440×900 and mobile 390×844, assert:

```js
await expect(page.locator('[data-deck-slot]')).toHaveCount(8);
await expect(page.locator('[data-card-school="sword"]').first()).toContainText('劍訣');
await expect(page.locator('[data-card-behavior="active"]').first()).toContainText('主動');
await expect(page.locator('.card-school-resonance')).toContainText('2張');
await expect(page.locator('body')).not.toContainText(/\b(Common|Fine|Rare|Epic|Legendary|Mythic|Eternal|World|Primordial)\b/);
```

Assert no horizontal overflow and card details remain inside the viewport.

- [ ] **Step 2: Verify RED**

Run: `node tmp/cultivation-card-browser.spec.js`

Expected: FAIL because the deck has legacy slots and labels.

- [ ] **Step 3: Render ordered deck and collection**

Render eight numbered slots with drag-free click selection: click a collection card, then click a slot to equip it. Reject duplicate base IDs with a localized message. Show school, behavior, grade, cooldown/trigger text, scaled effect, affixes, and active 2/4/6 resonance.

- [ ] **Step 4: Add responsive styling**

Use existing modal colors and borders. Desktop uses an eight-slot two-row grid; mobile uses a horizontally scrollable single-row deck with snap points and a vertically stacked detail panel. Keep one modal scroll owner.

- [ ] **Step 5: Update game help**

Document eight slots, three behavior types, six schools, 2/4/6 resonance, ordered auto-cast, and the ten card labels.

- [ ] **Step 6: Verify GREEN**

Run: `node tmp/cultivation-card-browser.spec.js`

Expected: PASS at both viewports.

- [ ] **Step 7: Commit**

```powershell
git add -- js/luxury-card-renderer.js js/game.js index.html tmp/cultivation-card-browser.spec.js
git commit -m "feat: redesign cultivation card management"
```

---

### Task 7: Generate and Validate 54 Raster Card Illustrations

**Files:**
- Create: `assets/cards/card-art-manifest.json`
- Create: `assets/cards/source/*.png`
- Create: `assets/cards/*.webp`
- Test: `tmp/test-cultivation-card-assets.js`

**Interfaces:**
- Produces manifest entries: `{ id, school, source, runtime, alt }`.
- Consumes all 54 stable card IDs from `getAllCardTemplates()`.

- [ ] **Step 1: Write the failing asset contract**

Assert:

```js
assert.strictEqual(manifest.length, 54);
assert.deepStrictEqual(
  manifest.map(row => row.id).sort(),
  api.getAllCardTemplates().map(card => card.id).sort()
);
for (const row of manifest) {
  assert.match(row.source, /\.png$/);
  assert.match(row.runtime, /\.webp$/);
  assert.ok(fs.existsSync(row.source));
  assert.ok(fs.existsSync(row.runtime));
  assert.ok(fs.statSync(row.runtime).size <= 350 * 1024);
  assert.ok(!/\.svg$/i.test(row.source + row.runtime));
}
```

Use an image metadata reader available in the workspace to assert runtime images share one aspect ratio and minimum dimensions.

- [ ] **Step 2: Verify RED**

Run: `node tmp/test-cultivation-card-assets.js`

Expected: FAIL because the manifest and raster files do not exist.

- [ ] **Step 3: Generate school-consistent PNG illustrations**

Generate one text-free centered action scene per card, using:

- sword: cyan-blue sword light;
- guard: gold-brown protective aura;
- alchemy: jade-green pill fire;
- beast: violet-cyan spirit light;
- element: five-color elemental energy;
- karma: black-white composition with red fate threads.

Keep the main subject inside the center 70% and reserve 12% safe space at top and bottom. Reject images containing readable text, logos, modern objects, UI frames, or black rectangular backgrounds.

- [ ] **Step 4: Convert runtime assets to WebP**

Use the available image conversion tool discovered from workspace dependencies. Preserve aspect ratio, resize consistently, and encode each WebP under 350 KB without visible banding.

- [ ] **Step 5: Write the complete manifest**

Every card ID maps to:

```json
{
  "id": "sword_cleaving_mountain",
  "school": "sword",
  "source": "assets/cards/source/sword_cleaving_mountain.png",
  "runtime": "assets/cards/sword_cleaving_mountain.webp",
  "alt": "青冥劍修揮劍斷開山岳的招式場景"
}
```

- [ ] **Step 6: Verify GREEN**

Run: `node tmp/test-cultivation-card-assets.js`

Expected: `PASS cultivation card raster assets (54/54)`

- [ ] **Step 7: Commit**

```powershell
git add -- assets/cards js/luxury-card-renderer.js tmp/test-cultivation-card-assets.js
git commit -m "feat: add cultivation card raster artwork"
```

---

### Task 8: Focused Regression Runner, Cache Bust, and Final Browser QA

**Files:**
- Create: `tmp/run-cultivation-card-regression.js`
- Modify: `index.html`
- Test: all focused tests and existing related regressions.

**Interfaces:**
- Produces one command that fails on the first failed card/companion/pet test.

- [ ] **Step 1: Create the regression runner**

Run these scripts sequentially with `spawnSync(process.execPath, [test], { stdio:'inherit' })`:

```js
[
  'tmp/test-companion-pet-card-rarity.js',
  'tmp/test-cultivation-card-migration.js',
  'tmp/test-cultivation-card-runtime.js',
  'tmp/test-cultivation-card-economy.js',
  'tmp/test-cultivation-card-assets.js',
  'tmp/test-battle-loot-reveal.js',
  'tmp/test-card-modal-layout.js',
  'tmp/cultivation-card-browser.spec.js'
]
```

- [ ] **Step 2: Run focused regression**

Run: `node tmp/run-cultivation-card-regression.js`

Expected: all scripts PASS and runner prints `PASS cultivation card regression`.

- [ ] **Step 3: Bump browser cache keys**

Update the query strings for `js/companion-pet-card-rarity.js`, `js/game.js`, and `js/luxury-card-renderer.js` to one shared release token. If a service worker cache list contains these files, update its cache version and file list without changing unrelated offline behavior.

- [ ] **Step 4: Run broader project regressions**

Inspect current `tmp/run-*-regression.js` scripts and run the smallest runner that covers battle, save migration, equipment, region progression, and static asset integrity. Record exact failures and distinguish pre-existing fixture failures from new regressions.

- [ ] **Step 5: Final desktop and mobile inspection**

Serve the project over HTTP. Verify in a real browser:

- companion labels and pet stage labels;
- eight deck slots and slot-order active casting;
- all six school filters and resonance states;
- ten card grade labels with no raw English IDs;
- migrated save reloading without duplicate conversion;
- WebP artwork loading with no SVG fallback;
- no console errors, missing assets, horizontal overflow, or clipped detail panels.

- [ ] **Step 6: Commit**

```powershell
git add -- index.html tmp/run-cultivation-card-regression.js
git commit -m "test: verify cultivation card redesign"
```

---

## Final Acceptance

Run:

```powershell
node tmp/run-cultivation-card-regression.js
git status --short
```

Expected:

- every focused test passes;
- 54/54 PNG sources and WebP runtime images exist;
- no card display uses raw English rarity IDs;
- no formal card artwork is SVG;
- git status contains only known user-owned unrelated files.
