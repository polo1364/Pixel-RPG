# Probabilistic Lifesteal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace damage-proportional player basic-attack lifesteal with a capped chance that heals 1%–3% of maximum HP.

**Architecture:** Add one deterministic helper in the existing combat runtime file that consumes the injected battle RNG and returns a lifesteal resolution. The player basic-attack path applies that resolution through the existing healing, resistance, statistics, and logging flow.

**Tech Stack:** Browser JavaScript, Node.js contract tests, existing `game.js` combat runtime.

## Global Constraints

- `lifeSteal` is the trigger chance in percent and is capped at 50%.
- A successful trigger heals a uniformly selected 1%–3% of player maximum HP, floored to an integer and at least 1 HP.
- Only a landed, damaging player basic attack can trigger general lifesteal.
- Existing skill, ultimate, pet, card, counter, reflect, damage-over-time, set healing, and monster lifesteal behavior remains unchanged.
- Existing save fields and stat sources remain compatible.

---

### Task 1: Deterministic Lifesteal Resolution

**Files:**
- Modify: `js/game.js`
- Create: `tmp/test-probabilistic-lifesteal.js`

**Interfaces:**
- Consumes: `lifeStealPercent: number`, `maxHp: number`, `rng: () => number`.
- Produces: `resolvePlayerBasicAttackLifesteal(lifeStealPercent, maxHp, rng): { triggered: boolean, chancePercent: number, healPercent: number, healAmount: number }`.

- [ ] **Step 1: Write the failing helper contract test**

Create a VM-based source test that loads the real helper and verifies: 0% never triggers; 3% triggers below `0.03` but not at or above it; 80% is capped to 50%; recovery rolls of `0`, `0.5`, and near `1` yield 1%, 2%, and nearly 3% max-HP healing; tiny max HP still heals at least 1.

- [ ] **Step 2: Run the focused test and confirm RED**

Run: `node tmp/test-probabilistic-lifesteal.js`

Expected: FAIL because `resolvePlayerBasicAttackLifesteal` is absent.

- [ ] **Step 3: Implement the minimal pure helper**

Add a top-level function that clamps the chance to `0..50`, uses the first RNG draw for triggering, and only after success uses a second RNG draw for `0.01 + rng() * 0.02`. Clamp RNG values to `[0, 1)` and return a structured resolution without mutating game state.

- [ ] **Step 4: Run the focused test and confirm GREEN**

Run: `node tmp/test-probabilistic-lifesteal.js`

Expected: `probabilistic lifesteal tests passed`.

### Task 2: Basic-Attack Integration and Regression

**Files:**
- Modify: `js/game.js`
- Modify: `index.html`
- Modify: `tmp/test-probabilistic-lifesteal.js`
- Modify: `tmp/test-premium-combat-vfx-router.js`

**Interfaces:**
- Consumes: Task 1 `resolvePlayerBasicAttackLifesteal`, existing `battleRng`, `applyBattlePlayerHealing`, `battleStats.totalLifeSteal`.
- Produces: Basic-attack-only probabilistic lifesteal behavior and updated static asset cache token.

- [ ] **Step 1: Add a failing source integration assertion**

Assert that the real basic-attack block calls `resolvePlayerBasicAttackLifesteal(gameState.player.lifeSteal + comboEffects.lifeSteal * 100, gameState.player.maxHp, battleRng)` and that the old `Math.floor(finalDmg * lifeStealCap / 100)` formula is absent.

- [ ] **Step 2: Run the focused test and confirm RED**

Run: `node tmp/test-probabilistic-lifesteal.js`

Expected: FAIL because the combat block still uses damage-proportional lifesteal.

- [ ] **Step 3: Wire the helper into the existing basic-attack block**

After a landed basic attack, resolve lifesteal, pass `healAmount` to `applyBattlePlayerHealing` with the existing `{ source: 'lifeSteal', lifesteal: true, resistanceTarget: enemy }` options, accumulate actual healing, and log only when actual healing is positive.

- [ ] **Step 4: Update the game cache token and dependent contract**

Change the `game.js` query token in `index.html` and `tmp/test-premium-combat-vfx-router.js` to `probabilistic-lifesteal-20260813a`.

- [ ] **Step 5: Run focused and regression verification**

Run:

```powershell
node tmp/test-probabilistic-lifesteal.js
node tmp/test-premium-combat-vfx-router.js
node tmp/test-region-world.js
node --check js/game.js
git diff --check -- js/game.js index.html tmp/test-probabilistic-lifesteal.js tmp/test-premium-combat-vfx-router.js
```

Expected: all commands exit 0; the region/world suite reports all tests passing.

- [ ] **Step 6: Commit the implementation**

```powershell
git add -- js/game.js index.html tmp/test-probabilistic-lifesteal.js tmp/test-premium-combat-vfx-router.js
git commit -m "balance: make lifesteal probabilistic"
```
