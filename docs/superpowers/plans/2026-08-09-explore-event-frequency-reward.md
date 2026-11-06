# Explore Event Frequency and Reward Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reduce random exploration events to 20%, prevent consecutive events with one forced monster encounter, and modestly increase event rewards.

**Architecture:** Keep `triggerRandomEvent` as the single selection entry point in `js/game.js`. Store a normalized `exploreEventCooldown` integer in `gameState`, consume it before random selection, and set it after any non-enemy result. Adjust only the existing event reward formulas and preserve all other combat entry points.

**Tech Stack:** Static HTML, browser JavaScript, Node `assert`/`vm` regression scripts.

## Global Constraints

- Eligible exploration draws are 80% enemy and 20% non-combat event.
- One enemy exploration is forced after every non-combat event.
- Numeric event rewards follow the approved increases; equipment rarity and count do not change.
- Old or invalid saved cooldown values normalize to 0.
- No new event types, UI, assets, dependencies, or combat architecture changes.

---

### Task 1: Event selection and cooldown

**Files:**
- Create: `tmp/test-explore-event-balance.js`
- Modify: `js/game.js:1647,1998`

**Interfaces:**
- Consumes: `gameState.exploreEventCooldown`, `Math.random()`.
- Produces: `normalizeExploreEventCooldown(value): number` and `triggerRandomEvent(): 'enemy'|'treasure'|'buff'|'rest'|'merchant'|'special'`.

- [ ] **Step 1: Write the failing fixed-random test**

Create a VM-backed test that extracts the two functions and asserts boundaries `0.799999 -> enemy`, `0.80 -> treasure`, `0.875 -> buff`, `0.925 -> rest`, `0.96 -> merchant`, `0.985 -> special`; after an event, assert cooldown is `1`, the next call returns `enemy` without consuming RNG, then a later call resumes selection.

- [ ] **Step 2: Verify RED**

Run: `node tmp/test-explore-event-balance.js`
Expected: FAIL because `normalizeExploreEventCooldown` and the new thresholds/cooldown do not exist.

- [ ] **Step 3: Implement the minimal selector**

Add `exploreEventCooldown:0` to initial state. Normalize with `Math.max(0, Math.floor(Number(value) || 0))`. In `triggerRandomEvent`, consume positive cooldown before drawing; otherwise select using thresholds `0.80`, `0.875`, `0.925`, `0.96`, `0.985`, set cooldown to `1` for every non-enemy result, and return the result.

- [ ] **Step 4: Verify GREEN**

Run: `node tmp/test-explore-event-balance.js`
Expected: PASS for all boundaries and cooldown behavior.

### Task 2: Reward formulas and save migration

**Files:**
- Modify: `tmp/test-explore-event-balance.js`
- Modify: `js/game.js:1999-2014,6678`

**Interfaces:**
- Consumes: existing treasure, buff, rest, merchant, and special event formulas.
- Produces: `EXPLORE_EVENT_REWARD_MULTIPLIER = 1.2`, `EXPLORE_EVENT_BUFF_MULTIPLIER = 1.15`, migrated `loadedState.exploreEventCooldown`.

- [ ] **Step 1: Extend the test and verify RED**

Assert the production source uses the `1.2` reward multiplier for numeric treasure/special rewards, `1.15` for buff values, rest range `0.35 + Math.random() * 0.30`, merchant successful returns with approximately 20% higher net gain, and migration normalization. Assert equipment generation remains a single unchanged `generateItem('normal', ...)` call per equipment branch.

Run: `node tmp/test-explore-event-balance.js`
Expected: FAIL on missing constants and migration.

- [ ] **Step 2: Implement approved reward changes**

Apply the numeric multiplier before flooring gold, experience, shards, enhance stones, and reforge stones in treasure/special handlers. Multiply generated buff strength by `1.15`; change rest healing to 35%–65%; increase only successful merchant net returns while retaining costs and failure behavior. Normalize cooldown in `migrateGameData`.

- [ ] **Step 3: Verify GREEN**

Run: `node tmp/test-explore-event-balance.js`
Expected: PASS for selection, cooldown, rewards, equipment invariants, and migration.

### Task 3: Browser delivery and regression

**Files:**
- Modify: `index.html:2944`
- Modify: `tmp/test-explore-event-balance.js`

**Interfaces:**
- Consumes: updated `js/game.js` behavior.
- Produces: cache-busted browser delivery and regression evidence.

- [ ] **Step 1: Add and verify cache assertion RED**

Assert `index.html` loads `js/game.js?v=explore-event-balance-20260809a`; run the focused test and observe failure against the prior cache key.

- [ ] **Step 2: Update the cache key and verify GREEN**

Change the script query string, then run:

```powershell
node tmp/test-explore-event-balance.js
node tmp/test-explore-event-scenes.js
node tmp/test-explore-encounter-reentry.js
node tmp/test-region-world-save-migration.js
node --check js/game.js
git diff --check
```

Expected: every test prints PASS, syntax check exits 0, and diff check reports no errors.

- [ ] **Step 3: Commit implementation**

```powershell
git add -- js/game.js index.html tmp/test-explore-event-balance.js
git commit -m "balance: reduce exploration event frequency"
```
