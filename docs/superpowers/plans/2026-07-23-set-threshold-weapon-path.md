# Set Threshold and Weapon Path Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Move all player equipment sets to 3 / 6 / 9, add a weapon-specific 9-piece bonus, and show equipped/missing set pieces in item details.

**Architecture:** Keep the existing set catalog and slot-contribution system. Extend set-effect calculation with one derived weapon path, and add a read-only checklist builder to the existing bag detail panel.

**Tech Stack:** Static HTML, CSS, JavaScript, Node assertion tests, Playwright browser verification.

## Global Constraints

- Ten-piece equipment catalogs remain unchanged.
- Inventory-only items do not satisfy the checklist.
- Two-handed weapons contribute two slots without duplicating the projected offhand.
- Existing saves require no migration.

---

### Task 1: Thresholds and weapon path

**Files:**
- Modify: `js/game.js`
- Modify: `index.html`
- Test: `tmp/test-equipment-slot-integration.js`
- Test: `tmp/test-five-element-ten-piece-sets.js`

**Interfaces:**
- Produces: `SET_BONUS_THRESHOLDS = [3,6,9]`
- Produces: `setEffects.weaponPath` with `one_hand` or `two_hand`

- [ ] Update tests to require 3 / 6 / 9 and assert one-hand versus two-hand 9-piece bonuses.
- [ ] Run the focused tests and confirm threshold/path failures.
- [ ] Move all `SET_EFFECTS` tiers from 7/10 to 6/9 and derive the weapon path during `calculateSetEffects()`.
- [ ] Update help and active-set display.
- [ ] Run focused tests until green.

### Task 2: Equipment detail checklist

**Files:**
- Modify: `js/bag-enhance.js`
- Modify: `css/bag-enhance.css`
- Test: `tmp/test-expanded-equipment-ui-review.js`

**Interfaces:**
- Produces: `buildSetChecklist(item)` returning escaped checklist HTML or an empty string.

- [ ] Add a failing detail-panel test for equipped/missing pieces and both weapon routes.
- [ ] Build requirements from existing set definitions and current equipped state.
- [ ] Insert the checklist into the existing detail panel.
- [ ] Add compact green/missing styles with a single-column mobile layout.
- [ ] Run the focused UI test until green.

### Task 3: Verification

**Files:**
- Modify: `index.html` cache tokens when required.
- Test: all `tmp/test-*.js`

- [ ] Run syntax checks and all Node tests.
- [ ] Open a set item detail at desktop and 390px mobile widths.
- [ ] Verify checklist content, 3 / 6 / 9 labels, weapon path, overflow, console errors, and 404 responses.
- [ ] Commit only files belonging to this feature.
