# Player and Monster Full Balance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebalance player power, monster scaling, and every major progression source so ordinary same-region builds remain viable and offline level gains never cause a damage-collapse regression.

**Architecture:** Introduce a small pure combat-balance module containing the smooth damage formula, region anchors, monster archetype multipliers, and deterministic simulation helpers. Keep runtime state, random monster identity/affixes, combat logs, saves, and UI in `js/game.js`; calibrate existing progression systems only where fixture reports prove they exceed the approved power budgets.

**Tech Stack:** Browser JavaScript (IIFE/CommonJS), Node.js `assert`/`vm` regression tests, existing static HTML runtime.

## Global Constraints

- The standard player uses current-region ordinary equipment plus basic companion, card, pet, cultivation, and other normally available progression.
- Current cultivation realm is the standard realm difficulty.
- Normal enemies require 4-6 player actions, elites 8-12, bosses 20-30, and special bosses 30-40.
- Same-region normal-monster auto-battle survival must be 90-95%, with recovery expected about every 8-12 battles.
- Offline rewards remain capped at 8 effective hours.
- Without equipment, region, or realm changes, gaining 1-2 levels may reduce average same-region damage by at most 5% and may add at most one action to a normal kill.
- Preserve all save data, IDs, ownership, drops, and high-quality progression advantages; do not reset or dynamically compress player power.
- Monsters use simulation-calibrated region curves, never the player's live equipment or live combat power.
- Defense-enhance affixes cap at +20%; health at +20%; attack at +15%; same-category modifiers combine once.
- No new dependencies and no unrelated `game.js` refactor.

---

## File Map

- Create `js/combat-balance.js`: pure formulas, region anchors, monster archetypes, bounded modifiers, and deterministic battle simulation.
- Create `tmp/combat-balance-fixtures.js`: fixed class/region/build fixtures for regions 1, 3, 6, and 10.
- Create `tmp/test-combat-balance-model.js`: formula boundaries and deterministic simulation tests.
- Create `tmp/test-combat-balance-matrix.js`: acceptance matrix for actions-to-kill, survival, progression budgets, and offline level deltas.
- Modify `index.html`: load `combat-balance.js` before `game.js` and bump only required cache tokens.
- Modify `js/game.js`: delegate core damage and enemy stat generation to the model while retaining identity, skill, affix, drop, and battle-state behavior.
- Modify `js/offline-reward-model.js`: reuse the shared damage model for representative combat estimation.
- Modify `js/region-world-system.js`: expose stable region anchor levels without changing unlock behavior.
- Modify `js/region-realm-difficulty.js`: preserve realm selection/rewards while making multiplier application explicit and single-pass.
- Modify progression modules only if matrix evidence requires it: `js/equipment-element-system.js`, `js/cultivation-system.js`, `js/companion-pet-card-rarity.js`, `js/build-resonance.js`, and `js/build-runtime.js`.
- Modify `tmp/run-region-world-phase-one-regression.js`: register the new balance tests.

### Task 1: Pure smooth-damage model

**Files:**
- Create: `js/combat-balance.js`
- Create: `tmp/test-combat-balance-model.js`

**Interfaces:**
- Produces `CombatBalance.calculateDamage(atk, def, armorPen, variance)`.
- Produces `CombatBalance.constants`, `clampFinite`, and CommonJS/browser exports.

- [ ] **Step 1: Write failing damage tests**

Cover exact deterministic cases with `variance = 1`: zero defense returns attack, equal attack/defense returns half attack, 100% penetration returns attack, higher defense decreases damage smoothly, malformed values remain finite, and attack 0 returns 0.

```js
const assert = require('node:assert/strict');
const balance = require('../js/combat-balance.js');
assert.equal(balance.calculateDamage(100, 0, 0, 1), 100);
assert.equal(balance.calculateDamage(100, 100, 0, 1), 50);
assert.equal(balance.calculateDamage(100, 100, 100, 1), 100);
assert(balance.calculateDamage(100, 101, 0, 1) > 1);
assert(Number.isFinite(balance.calculateDamage(NaN, Infinity, NaN, 1)));
assert.equal(balance.calculateDamage(0, 100, 0, 1), 0);
```

- [ ] **Step 2: Verify the missing-module failure**

Run: `node tmp/test-combat-balance-model.js`

Expected: FAIL with `Cannot find module '../js/combat-balance.js'`.

- [ ] **Step 3: Implement the minimal pure formula**

Implement effective defense as `max(0, def * (1 - clamp(armorPen, 0, 100) / 100))` and base damage as `atk * atk / (atk + effectiveDef)`. Apply a supplied variance in `[0.9, 1.1]`, floor only the final value, and return `0` for non-positive attack.

- [ ] **Step 4: Run the model test**

Run: `node tmp/test-combat-balance-model.js`

Expected: `PASS: combat balance model`.

- [ ] **Step 5: Commit**

```powershell
git add -- js/combat-balance.js tmp/test-combat-balance-model.js
git commit -m "feat: add smooth combat damage model"
```

### Task 2: Runtime damage integration

**Files:**
- Modify: `index.html`
- Modify: `js/game.js` (`calculateDamage` and its direct callers)
- Modify: `tmp/test-combat-balance-model.js`
- Modify: `tmp/test-shared-skill-simulation.js`
- Modify: `tmp/test-monster-skill-simulation.js`

**Interfaces:**
- Consumes `CombatBalance.calculateDamage` from Task 1.
- Preserves existing `calculateDamage(atk, def, armorPen = 0)` signature and random 0.9-1.1 runtime variance.

- [ ] **Step 1: Add failing runtime wiring assertions**

Extract `calculateDamage` from `js/game.js`, supply a stubbed `CombatBalance`, and assert normal attacks, shared skills, enemy attacks, and monster skills call the same smooth formula without bypassing penetration.

- [ ] **Step 2: Run focused tests and capture the old subtraction failures**

```powershell
node tmp/test-combat-balance-model.js
node tmp/test-shared-skill-simulation.js
node tmp/test-monster-skill-simulation.js
```

- [ ] **Step 3: Load and delegate to the shared model**

Load `js/combat-balance.js` immediately before `js/offline-reward-model.js` and `js/game.js`. Replace only the body of `calculateDamage` with a guarded call to `CombatBalance.calculateDamage(atk, def, armorPen, 0.9 + Math.random() * 0.2)`; do not alter its signature or combat-log callers.

- [ ] **Step 4: Run syntax and combat tests**

```powershell
node --check js/combat-balance.js
node --check js/game.js
node tmp/test-combat-balance-model.js
node tmp/test-shared-skill-simulation.js
node tmp/test-monster-skill-simulation.js
```

- [ ] **Step 5: Commit**

```powershell
git add -- index.html js/game.js tmp/test-combat-balance-model.js tmp/test-shared-skill-simulation.js tmp/test-monster-skill-simulation.js
git commit -m "feat: use smooth damage in runtime combat"
```

### Task 3: Region anchors and calibrated monster archetypes

**Files:**
- Modify: `js/combat-balance.js`
- Modify: `js/region-world-system.js`
- Modify: `js/region-realm-difficulty.js`
- Modify: `js/game.js` (`generateEnemy`)
- Create: `tmp/combat-balance-fixtures.js`
- Create: `tmp/test-combat-balance-matrix.js`
- Modify: `tmp/test-ten-region-game-wiring.js`
- Modify: `tmp/test-region-realm-difficulty.js`
- Modify: `tmp/test-region-realm-monster-affixes.js`

**Interfaces:**
- Produces `RegionWorldSystem.getRegionBalanceAnchor(regionIndex, completedIterations)` using the existing unlock curve.
- Produces `CombatBalance.buildMonsterStats({ regionIndex, anchorLevel, realmIndex, iterationCount, type, variance })`.
- `generateEnemy` keeps all existing identity, catalog, skill, affix, reward, and codex fields.

- [ ] **Step 1: Add failing fixed-anchor tests**

Assert region anchors are independent of current player level, monotonically increase through ten regions, and remain compatible with `getRegionUnlockLevel`. Assert raising a player fixture by two levels in the same region does not alter the generated base monster.

- [ ] **Step 2: Add failing monster archetype tests**

For deterministic variance 1, verify normal/elite/boss/special-boss output is finite and ordered, with starting multipliers `1/2/5/7` HP, `1/1.25/1.4/1.5` attack, and `1/1.15/1.25/1.3` defense.

- [ ] **Step 3: Implement anchor-based monster stats**

Derive a benchmark player base from the region anchor, then calculate monster HP from expected smooth damage times the target midpoint (5, 10, 25, 35 actions). Calculate attack from benchmark effective HP and the survival target. Apply realm and iteration adjustments once through named factors; do not pass current player level or equipment into this function.

- [ ] **Step 4: Integrate `generateEnemy` without disturbing content**

Replace only its HP/ATK/DEF base calculation and type-stat multiplier block. Retain catalog selection, names, images, crit, dodge, accuracy, skills, rewards, affix rolls, encounter persistence, and special-boss compatibility.

- [ ] **Step 5: Reduce stat affix caps and prevent duplicate multiplication**

Set health enhance to 1.20, attack enhance to 1.15, and defense enhance to 1.20. Ensure each category is applied exactly once after base archetype generation; retain reward multipliers separately.

- [ ] **Step 6: Run focused monster regressions**

```powershell
node tmp/test-combat-balance-model.js
node tmp/test-combat-balance-matrix.js
node tmp/test-ten-region-game-wiring.js
node tmp/test-region-realm-difficulty.js
node tmp/test-region-realm-monster-affixes.js
node tmp/test-special-boss-compatibility.js
```

- [ ] **Step 7: Commit**

```powershell
git add -- js/combat-balance.js js/region-world-system.js js/region-realm-difficulty.js js/game.js tmp/combat-balance-fixtures.js tmp/test-combat-balance-matrix.js tmp/test-ten-region-game-wiring.js tmp/test-region-realm-difficulty.js tmp/test-region-realm-monster-affixes.js
git commit -m "feat: anchor monster stats to region progression"
```

### Task 4: Player power-source budget audit and calibration

**Files:**
- Modify: `tmp/combat-balance-fixtures.js`
- Modify: `tmp/test-combat-balance-matrix.js`
- Modify only when proven necessary: `js/game.js`, `js/equipment-element-system.js`, `js/cultivation-system.js`, `js/companion-pet-card-rarity.js`, `js/build-resonance.js`, `js/build-runtime.js`
- Modify corresponding existing tests for any changed module.

**Interfaces:**
- Produces a machine-readable report for base/class/level, equipment, companion, card, pet, cultivation, titles, talents, spirit root, treasure, resonance, and iteration contributions.
- Keeps `recalculateStats()` idempotent and preserves all existing public state fields.

- [ ] **Step 1: Build the three fixture tiers at regions 1, 3, 6, and 10**

Create explicit ordinary, normal, and high-build data. Ordinary fixtures include ordinary regional equipment and basic versions of every available system; high fixtures use existing catalog maxima, never invented items.

- [ ] **Step 2: Add budget assertions**

Assert approximate ordinary-build shares: base/class/level/realm 35%, equipment 30%, companion+card+pet 20%, other systems 15%. Assert no single other system exceeds 8% and that normal/high fixtures remain strictly stronger than ordinary fixtures.

- [ ] **Step 3: Run the report before changing progression values**

Run: `node tmp/test-combat-balance-matrix.js --report`

Expected: a table naming each failing region, class, build tier, system share, action count, and survival result. Save no generated report file.

- [ ] **Step 4: Correct only proven outliers**

For each failed budget, change the smallest existing coefficient or duplicate stacking path. Prefer consolidating duplicate percentage multiplication over reducing content values. Add a focused regression assertion beside each changed subsystem.

- [ ] **Step 5: Verify idempotence and system compatibility**

```powershell
node tmp/test-title-loadout-data.js
node tmp/test-equipment-slot-integration.js
node tmp/test-equipment-element-game-wiring.js
node tmp/test-cultivation-system-integrity.js
node tmp/test-cultivation-system-engine.js
node tmp/test-iteration-system-integrity.js
node tmp/test-combat-balance-matrix.js
```

- [ ] **Step 6: Commit only files actually required by evidence**

```powershell
git add -- tmp/combat-balance-fixtures.js tmp/test-combat-balance-matrix.js js/game.js js/equipment-element-system.js js/cultivation-system.js js/companion-pet-card-rarity.js js/build-resonance.js js/build-runtime.js
git commit -m "balance: align player progression power budgets"
```

Do not stage a listed progression module if its values did not require changes.

### Task 5: Offline level-gain and save compatibility

**Files:**
- Modify: `js/offline-reward-model.js`
- Modify: `tmp/test-offline-reward-model.js`
- Modify: `tmp/test-offline-reward-balance.js`
- Modify: `tmp/test-offline-auto-claim.js`
- Modify: `tmp/test-region-world-save-migration.js`
- Modify: `tmp/test-combat-balance-matrix.js`

**Interfaces:**
- Offline estimation consumes `CombatBalance.calculateDamage` and the same region-anchor monster model.
- Existing pending rewards and save payloads remain compatible.

- [ ] **Step 1: Add failing online/offline parity cases**

For every region checkpoint, compare representative offline damage with deterministic online damage. Add level `L`, `L+1`, and `L+2` fixtures without equipment/region/realm changes; assert average damage loss is at most 5% and normal kill actions increase by at most one.

- [ ] **Step 2: Replace the offline subtraction formula**

Update `estimateCombat` to call `CombatBalance.calculateDamage(..., 1)` and build its representative monster from the shared anchor model. Retain the approved 8-hour reward cap, efficiency thresholds, item limits, and legacy pending-reward behavior.

- [ ] **Step 3: Verify save and offline behavior**

```powershell
node tmp/test-offline-reward-model.js
node tmp/test-offline-reward-balance.js
node tmp/test-offline-auto-claim.js
node tmp/test-title-loadout-offline.js
node tmp/test-region-world-save-migration.js
node tmp/test-combat-balance-matrix.js
```

- [ ] **Step 4: Commit**

```powershell
git add -- js/offline-reward-model.js tmp/test-offline-reward-model.js tmp/test-offline-reward-balance.js tmp/test-offline-auto-claim.js tmp/test-region-world-save-migration.js tmp/test-combat-balance-matrix.js
git commit -m "fix: keep offline level gains combat-positive"
```

### Task 6: Regression registration and final measured verification

**Files:**
- Modify: `tmp/run-region-world-phase-one-regression.js`
- Modify: `tmp/test-region-world-cache-version.js`

**Interfaces:**
- Produces one fail-fast regression runner covering the shared model and complete matrix.

- [ ] **Step 1: Register both balance tests**

Add `tmp/test-combat-balance-model.js` and `tmp/test-combat-balance-matrix.js` before the existing offline tests.

- [ ] **Step 2: Run syntax and focused balance verification**

```powershell
node --check js/combat-balance.js
node --check js/offline-reward-model.js
node --check js/game.js
node tmp/test-combat-balance-model.js
node tmp/test-combat-balance-matrix.js --report
```

Expected: all syntax checks exit 0; all matrix rows meet their action, survival, power-ordering, and offline-delta targets.

- [ ] **Step 3: Run the complete existing regression suite**

Run: `node tmp/run-region-world-phase-one-regression.js`

Expected: final `PASS <count>/<count> region world phase-one regression` line.

- [ ] **Step 4: Perform a browser smoke test**

Serve at `http://127.0.0.1:8321/index.html`, load a new game and an old-save fixture, fight one normal and one boss encounter at desktop 1440x900 and mobile 390x844, and confirm finite damage, correct HP updates, no new console errors, and no combat layout regression.

- [ ] **Step 5: Inspect exact scope**

```powershell
git diff --check
git status --short
git diff --stat HEAD~5..HEAD
```

Expected: no whitespace errors; no `.bak`, screenshot, `.superpowers/brainstorm`, or unrelated user artifact is staged.

- [ ] **Step 6: Commit regression registration**

```powershell
git add -- tmp/run-region-world-phase-one-regression.js tmp/test-region-world-cache-version.js
git commit -m "test: enforce full combat balance matrix"
```

## Completion Criteria

- All four region checkpoints and all classes pass the approved action-count and survival targets with ordinary fixtures.
- Normal and high-quality progression remains measurably stronger than ordinary progression.
- Every named player system is represented in the contribution report; only measured outliers are changed.
- Monster stats are independent of live player equipment and do not fully rescale for one or two same-region levels.
- Online and offline estimators share the smooth damage and anchored monster models.
- Existing saves, pending offline rewards, drops, monster identity, skills, affixes, codex, and battle-state behavior pass regression tests.
