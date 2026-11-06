# Companion and Pet Drop Fix Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Repair rarity-filtered companion drops and make pet eggs drop across all ten regions with a monotonic progression curve.

**Architecture:** Keep battle reward ownership in `js/game.js`, but extract the two error-prone calculations into small pure helpers: one normalizes companion rarity matching and one returns the pet-egg base chance. The victory flow consumes those helpers without changing collection, duplicate, quest, loot-reveal, or save behavior.

**Tech Stack:** Browser JavaScript, Node.js `assert`/`vm` regression tests, existing PowerShell/Node regression runners.

## Global Constraints

- Preserve the existing independent 7.6% base companion roll.
- Pet-egg endpoints are normal 0.15%-1.5%, elite 0.6%-5%, boss 2%-12%, and special Boss 3%-18% from region 1 to region 10.
- Clamp region indexes to 0-9, retain the existing total-drop-bonus formula, and retain the final 25% cap.
- Keep dragon, mecha, and void egg families equally weighted.
- Do not change card, equipment, consumable, offline-reward, hatching, evolution, collection, duplicate, quest, loot-reveal, or save behavior.
- Before modifying an existing file, create its institution backup and do not stage the backup.

---

### Task 1: Repair rarity-filtered companion drops

**Files:**
- Modify: `js/game.js:3226-3233`
- Create: `tmp/test-companion-pet-drop-flow.js`

**Interfaces:**
- Consumes: `ZODIAC_COMPANIONS` entries with `rarity: string` and the existing rarity-weight key selected by `victory()`.
- Produces: `getAvailableCompanionsByRarity(companions, rarity, owned): Array<object>`.

- [ ] **Step 1: Write the failing companion rarity test**

Create `tmp/test-companion-pet-drop-flow.js` with a balanced-brace function extractor, evaluate `getAvailableCompanionsByRarity` in a VM, and assert lowercase templates match uppercase reward keys while owned entries are excluded:

```js
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');

const game = fs.readFileSync('js/game.js', 'utf8');

function extractFunction(name) {
  const start = game.indexOf(`function ${name}(`);
  assert.notStrictEqual(start, -1, `missing ${name}`);
  const bodyStart = game.indexOf('{', start);
  let depth = 0;
  for (let index = bodyStart; index < game.length; index += 1) {
    if (game[index] === '{') depth += 1;
    if (game[index] === '}' && --depth === 0) return game.slice(start, index + 1);
  }
  assert.fail(`unclosed ${name}`);
}

const context = {};
vm.createContext(context);
vm.runInContext(extractFunction('getAvailableCompanionsByRarity'), context);
const catalog = {
  rat: { id: 'rat', rarity: 'common' },
  tiger: { id: 'tiger', rarity: 'rare' },
};
assert.deepStrictEqual(
  JSON.parse(JSON.stringify(context.getAvailableCompanionsByRarity(catalog, 'Common', []))).map(item => item.id),
  ['rat'],
);
assert.deepStrictEqual(
  JSON.parse(JSON.stringify(context.getAvailableCompanionsByRarity(catalog, 'COMMON', ['rat']))),
  [],
);
```

- [ ] **Step 2: Run the test and verify RED**

Run: `node tmp/test-companion-pet-drop-flow.js`

Expected: FAIL with `missing getAvailableCompanionsByRarity`.

- [ ] **Step 3: Implement the smallest companion helper and wire it into victory**

Add immediately before `victory()`:

```js
function getAvailableCompanionsByRarity(companions, rarity, owned = []) {
  const normalizedRarity = String(rarity || '').trim().toLowerCase();
  const ownedIds = new Set((Array.isArray(owned) ? owned : []).map(entry => String(typeof entry === 'string' ? entry : entry?.id)));
  return Object.values(companions || {}).filter(companion =>
    String(companion?.rarity || '').trim().toLowerCase() === normalizedRarity &&
    !ownedIds.has(String(companion?.id))
  );
}
```

Replace the inline rarity-only filter in `victory()` with:

```js
const availableCompanions = getAvailableCompanionsByRarity(
  ZODIAC_COMPANIONS,
  selectedRarity,
  gameState.companions.owned,
);
```

Keep the existing final ownership guard before `obtainCompanion()`.

- [ ] **Step 4: Run the targeted test and verify GREEN**

Run: `node tmp/test-companion-pet-drop-flow.js`

Expected: companion rarity assertions pass.

- [ ] **Step 5: Commit the companion fix**

```powershell
git add -- js/game.js tmp/test-companion-pet-drop-flow.js
git commit -m "fix: restore rarity-filtered companion drops"
```

### Task 2: Add a ten-region pet-egg chance curve

**Files:**
- Modify: `js/game.js:3238-3241`
- Modify: `tmp/test-companion-pet-drop-flow.js`

**Interfaces:**
- Consumes: zero-based `regionIndex: number` and enemy flags `{ isElite, isBoss, isSpecialBoss }`.
- Produces: `getPetEggBaseDropChance(regionIndex, enemy): number` before player drop bonuses.

- [ ] **Step 1: Extend the test with all curve contracts**

Evaluate `getPetEggBaseDropChance`, then assert exact endpoints, non-zero values, monotonic growth, clamping, and type precedence:

```js
vm.runInContext(extractFunction('getPetEggBaseDropChance'), context);
const roles = [
  [{}, 0.0015, 0.015],
  [{ isElite: true }, 0.006, 0.05],
  [{ isBoss: true }, 0.02, 0.12],
  [{ isBoss: true, isSpecialBoss: true }, 0.03, 0.18],
];
for (const [enemy, first, last] of roles) {
  const chances = Array.from({ length: 10 }, (_, regionIndex) => context.getPetEggBaseDropChance(regionIndex, enemy));
  assert.ok(Math.abs(chances[0] - first) < 1e-12);
  assert.ok(Math.abs(chances[9] - last) < 1e-12);
  chances.forEach(chance => assert.ok(chance > 0));
  chances.slice(1).forEach((chance, index) => assert.ok(chance >= chances[index]));
  assert.strictEqual(context.getPetEggBaseDropChance(-5, enemy), chances[0]);
  assert.strictEqual(context.getPetEggBaseDropChance(99, enemy), chances[9]);
}
```

Also assert `victory()` retains the bonus multiplier and cap:

```js
const victory = extractFunction('victory');
assert.match(victory, /getPetEggBaseDropChance\(gameState\.region,enemy\)/);
assert.match(victory, /petEggDropChance \* \(1 \+ totalDropBonus \* 1\.5\)/);
assert.match(victory, /0\.25/);
assert.match(victory, /\['dragon','mecha','void'\]/);
assert.match(victory, /gameState\.pets\.eggs\.push/);
```

- [ ] **Step 2: Run the test and verify RED**

Run: `node tmp/test-companion-pet-drop-flow.js`

Expected: FAIL with `missing getPetEggBaseDropChance`.

- [ ] **Step 3: Implement the pure chance helper**

Add beside the companion helper:

```js
function getPetEggBaseDropChance(regionIndex, enemy = {}) {
  const clampedRegion = Math.min(9, Math.max(0, Math.floor(Number(regionIndex) || 0)));
  const progress = clampedRegion / 9;
  const endpoints = enemy.isSpecialBoss
    ? [0.03, 0.18]
    : enemy.isBoss
      ? [0.02, 0.12]
      : enemy.isElite
        ? [0.006, 0.05]
        : [0.0015, 0.015];
  return endpoints[0] + (endpoints[1] - endpoints[0]) * progress;
}
```

Replace the region-2/region-3 branch in `victory()` with:

```js
if (itemsDropped < dropCount) {
  let petEggDropChance = getPetEggBaseDropChance(gameState.region, enemy);
  petEggDropChance = Math.min(petEggDropChance * (1 + totalDropBonus * 1.5), 0.25);
  if (Math.random() < petEggDropChance) {
    const families = ['dragon', 'mecha', 'void'];
    const randomFamily = families[Math.floor(Math.random() * families.length)];
    dropItems.push({ type: 'petEgg', family: randomFamily });
    itemsDropped += 1;
  }
}
```

- [ ] **Step 4: Run targeted tests and verify GREEN**

Run:

```powershell
node tmp/test-companion-pet-drop-flow.js
node tmp/test-companion-pet-card-rarity.js
node tmp/test-region-realm-monster-affixes.js
```

Expected: all tests pass.

- [ ] **Step 5: Commit the pet curve**

```powershell
git add -- js/game.js tmp/test-companion-pet-drop-flow.js
git commit -m "feat: extend pet egg drops across ten regions"
```

### Task 3: Register and verify the regression

**Files:**
- Modify: `tmp/run-region-world-phase-one-regression.js`

**Interfaces:**
- Consumes: standalone `tmp/test-companion-pet-drop-flow.js`.
- Produces: automatic execution in the existing region-world regression runner.

- [ ] **Step 1: Write the failing runner registration assertion**

Run this read-only assertion before changing the runner:

```powershell
node -e "const fs=require('fs'),assert=require('assert');const source=fs.readFileSync('tmp/run-region-world-phase-one-regression.js','utf8');assert(source.includes('tmp/test-companion-pet-drop-flow.js'))"
```

Expected: FAIL with `AssertionError`.

- [ ] **Step 2: Register the targeted test**

Add `'tmp/test-companion-pet-drop-flow.js'` immediately after the existing companion/card rarity test, or beside the other battle-loot tests if that test is not currently registered. Do not reorder unrelated tests.

- [ ] **Step 3: Run focused and complete verification**

Run:

```powershell
node tmp/test-companion-pet-drop-flow.js
node tmp/run-cultivation-card-regression.js
node tmp/run-region-world-phase-one-regression.js
git diff --check
```

Expected:

- Drop-flow test passes.
- All non-browser cultivation-card tests pass; if the known card-slot visibility browser timeout recurs, report it separately and verify it is unchanged by this diff.
- Region-world runner passes with its count increased by one.
- `git diff --check` prints no errors.

- [ ] **Step 4: Review the final diff and commit runner registration**

```powershell
git diff --stat
git diff -- js/game.js tmp/test-companion-pet-drop-flow.js tmp/run-region-world-phase-one-regression.js
git add -- tmp/run-region-world-phase-one-regression.js
git commit -m "test: cover companion and pet drop progression"
```
