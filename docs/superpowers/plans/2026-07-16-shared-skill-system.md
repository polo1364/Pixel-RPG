# Shared Skill System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the single class-preferred skill with 48 shared skills, three unrestricted selections, automatic five-level scaling, random locked slots, and compatible auto-combat behavior.

**Architecture:** Add `js/skill-system.js` as the owner of skill definitions, scaling, selection state, UI rendering, cooldown state, and combat effect evaluation. Keep `game.js` changes narrow: initialize and migrate `player.skills`, call the skill system at existing battle lifecycle points, and render the three-skill summary through the new module.

**Tech Stack:** Vanilla JavaScript, existing HTML/CSS, existing ATB battle loop, LocalStorage save snapshots, Node contract tests, headless Chrome verification.

## Global Constraints

- All 48 skills are shared by every class and must work independently.
- A character selects exactly three unique skills with no active/passive ratio restriction.
- Skill rank is `Math.ceil(playerLevel / 5)`, clamped to 1 through 20.
- Active skills use action-count cooldowns and no resource cost.
- At most one active skill is cast for each completed player ATB turn.
- Existing character, inventory, equipment, companion, card, pet, dungeon, and endless data must survive migration.
- Old `player.skill` remains readable during migration but new saves use `player.skills` as the source of truth.

---

### Task 1: Define and validate the shared skill catalog

**Files:**
- Create: `js/skill-system.js`
- Create: `tmp/test-shared-skill-system.js`
- Modify: `index.html`

**Interfaces:**
- Produces `window.SharedSkillSystem` with `catalog`, `getRank(level)`, `getScaledSkill(id, level)`, `normalizeSelection(value)`, and `randomize(selection, locked, rng)`.

- [ ] Write a failing Node VM test requiring 48 unique IDs, 24 active and 24 passive entries, valid cooldowns, finite rank-1/rank-20 values, and no class restriction fields.
- [ ] Implement the 48 definitions from the approved specification as data-driven formulas.
- [ ] Implement rank clamping and scaled descriptions without mutating catalog definitions.
- [ ] Implement normalization that removes unknown and duplicate IDs and limits output to three.
- [ ] Implement deterministic randomization with injected RNG and lock preservation.
- [ ] Load the module after `game3.js` and before UI enhancement scripts.
- [ ] Run `node tmp/test-shared-skill-system.js` and `node --check js/skill-system.js`.

### Task 2: Build the three-slot selection UI

**Files:**
- Modify: `index.html`
- Modify: `css/game-ui.css`
- Modify: `js/skill-system.js`
- Test: `tmp/test-shared-skill-system.js`

**Interfaces:**
- Produces `openCreationSelection()`, `selectSkill(id)`, `toggleLock(index)`, `randomizeUnlocked()`, and `confirmCreationSelection()`.

- [ ] Replace the single selection surface with three stable slots, a shared searchable catalog, random button, lock controls, and selected count.
- [ ] Render type, current rank effect, next-rank effect, and action cooldown in Chinese.
- [ ] Disable already selected catalog entries and prevent duplicate selection in state and UI.
- [ ] Preserve the existing confirm button ID while routing it to three-selection validation.
- [ ] Add responsive two-column/one-column catalog layouts without viewport-scaled font sizes or clipped text.
- [ ] Add DOM contract tests for all required IDs and Chinese labels.

### Task 3: Persist and migrate three skills safely

**Files:**
- Modify: `js/game.js`
- Modify: `js/skill-system.js`
- Test: `tmp/test-shared-skill-migration.js`

**Interfaces:**
- Consumes old `{ player: { skill: string|null } }` saves.
- Produces normalized `{ player: { skills: string[0..3], skill: string|null } }`, where `skill` mirrors the first slot only for legacy readers.

- [ ] Write failing migration tests for valid old skill, unknown old skill, duplicate new skills, and already valid three-skill saves.
- [ ] Initialize new characters with `skills: []`.
- [ ] Migrate a valid old skill into slot one without altering any unrelated save fields.
- [ ] Preserve `player.skill` as a compatibility mirror and update it whenever selections change.
- [ ] Ensure snapshots persist formula inputs and IDs, never calculated rank effects or runtime cooldowns.
- [ ] Run migration tests and existing save-related contract checks.

### Task 4: Integrate active-skill auto casting

**Files:**
- Modify: `js/game.js`
- Modify: `js/skill-system.js`
- Create: `tmp/test-shared-skill-combat.js`

**Interfaces:**
- Produces `beginBattle(player, enemy)`, `chooseActive(context)`, `resolveActive(id, context)`, `afterPlayerAction(context)`, and `endBattle()`.

- [ ] Write deterministic tests for emergency, cleanse, control, buff, damage, and basic-attack fallback priority.
- [ ] Reset per-battle cooldowns and transient skill state at encounter start.
- [ ] Call `chooseActive` once when the player's ATB gauge reaches 100%.
- [ ] Resolve one compatible result object containing damage, healing, shield, buff, debuff, gauge, and combat-log data.
- [ ] Decrement action cooldowns after each completed player action.
- [ ] Keep ordinary attacks available while all active skills are cooling down or their conditions are false.
- [ ] Clear skill cooldown and transient visual state at battle end.

### Task 5: Integrate passive effects and caps

**Files:**
- Modify: `js/game.js`
- Modify: `js/skill-system.js`
- Test: `tmp/test-shared-skill-combat.js`

**Interfaces:**
- Produces `getStatBonuses(player)`, `onBattleEvent(event, context)`, and capped passive result objects.

- [ ] Apply static passives during stat recalculation without permanently accumulating repeated calls.
- [ ] Handle battle-start, player-action, normal-attack, damage-taken, dodge, lethal, kill, and next-battle events.
- [ ] Clamp reduction, crit, dodge, lifesteal, cooldown reduction, reflection, and boss conversion to existing global limits.
- [ ] Confirm three passive skills complete combat without active-cast assumptions.
- [ ] Verify every passive has at least one deterministic trigger test.

### Task 6: Update in-game skill management and summaries

**Files:**
- Modify: `index.html`
- Modify: `js/game.js`
- Modify: `js/skill-system.js`
- Modify: `css/game-ui.css`

**Interfaces:**
- Reuses the same three-slot selector for creation and later skill-reset management.

- [ ] Replace single-skill left-panel text with three compact rows and current rank.
- [ ] Update the skill-selection modal to edit all three skills and preserve current selections until confirmation.
- [ ] Make skill-reset consumables open the three-slot editor without clearing saved choices before confirmation.
- [ ] Remove visible class-preferred and class-exclusive labels while leaving class combat stats unchanged.

### Task 7: Balance simulation and browser verification

**Files:**
- Create: `tmp/simulate-shared-skills.js`
- Modify only for defects: `js/skill-system.js`, `js/game.js`, `css/game-ui.css`

**Interfaces:**
- Consumes seeded combat contexts across ranks 1, 10, and 20.
- Produces per-skill sustained damage, healing, mitigation, trigger count, and outlier report.

- [ ] Simulate at least 100 battles per skill at ranks 1, 10, and 20 with seeded randomness.
- [ ] Flag same-purpose long-run value outliers above 20% and adjust formulas rather than adding hidden weights.
- [ ] Verify creation selection, random lock states zero through three, confirmation, save/reload, and legacy migration in Chrome.
- [ ] Verify three-active, three-passive, and mixed combinations in a complete battle.
- [ ] Check desktop and mobile layouts for clipped text, horizontal overflow, modal reopening, console errors, and failed requests.
- [ ] Run all new Node tests plus syntax checks for every modified JavaScript file.
