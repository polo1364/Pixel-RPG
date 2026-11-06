# Progression Terminology Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Display every player-level progression reward and bonus as「歷練」while preserving subsystem-specific experience labels.

**Architecture:** Extend the existing source-contract test to enumerate player progression renderers and protected subsystem labels. Apply exact, context-aware text replacements in existing UI/catalog files without changing runtime field names or save data.

**Tech Stack:** Browser JavaScript, static HTML, Node.js source-contract tests.

## Global Constraints

- Player `exp`, `expBonus`, and `expToNext` display as「歷練」.
- Alchemy, forging, card, pet, and companion experience retain their subsystem-specific labels.
- Cultivation points, realms, breakthroughs, and lore「修為」remain unchanged.
- No save schema or numeric behavior changes.

---

### Task 1: Player Progression Display Contract

**Files:**
- Modify: `tmp/test-experience-terminology.js`
- Modify: `js/game.js`
- Modify: `js/game2.js`
- Modify: `js/dungeon-visuals.js`
- Modify: `js/luxury-card-renderer.js`
- Modify: `index.html`

**Interfaces:**
- Consumes: existing player progression fields and renderer strings.
- Produces: one canonical visible label,「歷練」, for player-level progression.

- [ ] **Step 1: Add failing assertions for stale player-facing labels**

Assert the battle reward name is not「修為經驗」; player reward logs and labels do not use standalone「經驗／EXP」; dungeon reward visuals use「歷練」; and protected labels「煉丹經驗」and「煉器經驗」remain.

- [ ] **Step 2: Run the terminology test and confirm RED**

Run: `node tmp/test-experience-terminology.js`

Expected: FAIL on the current battle loot label or another stale player-progression string.

- [ ] **Step 3: Apply exact player-progression text replacements**

Replace only strings whose data source is player `exp`, `expBonus`, or `expToNext`, including battle loot, quests, shop, dungeon rewards, iteration reset copy, title copy, buffs, help, and player progression item names.

- [ ] **Step 4: Update the game cache token and dependent contracts**

Set the `game.js` token to `progression-terminology-20260813a` in `index.html` and cache-dependent tests.

- [ ] **Step 5: Run focused verification**

```powershell
node tmp/test-experience-terminology.js
node tmp/test-stamina-terminology.js
node tmp/test-premium-combat-vfx-router.js
node tmp/test-probabilistic-lifesteal.js
node --check js/game.js
node --check js/game2.js
node --check js/dungeon-visuals.js
node --check js/luxury-card-renderer.js
git diff --check -- index.html js/game.js js/game2.js js/dungeon-visuals.js js/luxury-card-renderer.js tmp/test-experience-terminology.js tmp/test-stamina-terminology.js tmp/test-premium-combat-vfx-router.js
```

Expected: all commands exit 0.

- [ ] **Step 6: Commit scoped changes**

```powershell
git add -- index.html js/game.js js/game2.js js/dungeon-visuals.js js/luxury-card-renderer.js tmp/test-experience-terminology.js tmp/test-stamina-terminology.js tmp/test-premium-combat-vfx-router.js
git commit -m "fix: unify player progression terminology"
```
