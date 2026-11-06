# Heart Demon Tab Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move the existing five-heart-demon interface into its own cultivation tab and restore a full-width realm page.

**Architecture:** Preserve every existing heart-demon element ID and handler while relocating the aside into a new `cult-heartdemon-content` panel. Extend the existing cultivation tab switcher to show and refresh that panel.

**Tech Stack:** Static HTML, CSS, browser JavaScript, Node assertion tests.

## Global Constraints

- Preserve heart-demon state, calculations, handlers, and save format.
- Desktop heart-demon layout must be readable; mobile must remain single-column.
- Do not refactor unrelated cultivation tabs.

---

### Task 1: Tab markup and switching

**Files:**
- Modify: `index.html`
- Modify: `js/game.js`
- Test: `tmp/test-heart-demon-ui.js`

**Interfaces:**
- Consumes: `HeartDemonUI.refresh()`
- Produces: `cult-tab-heartdemon`, `cult-heartdemon-content`

- [ ] **Step 1: Update the UI contract test**

Assert the new tab and content IDs exist, the heart-demon aside is inside the new content panel, and the old two-column wrapper is absent.

- [ ] **Step 2: Run the test and confirm failure**

Run: `node tmp/test-heart-demon-ui.js`
Expected: FAIL because `cult-tab-heartdemon` is missing.

- [ ] **Step 3: Move the existing markup**

Add the heart-demon tab after the realm tab, close the realm content after `cultivation-realm-column`, and place the unchanged aside in `cult-heartdemon-content`.

- [ ] **Step 4: Extend tab switching**

Set `cult-heartdemon-content` display based on `tab === 'heartdemon'` and call `HeartDemonUI.refresh()` when selected.

- [ ] **Step 5: Run syntax and contract tests**

Run: `node --check js/game.js; node tmp/test-heart-demon-ui.js`
Expected: PASS.

### Task 2: Responsive layout and browser verification

**Files:**
- Modify: `css/heart-demon-ui.css`
- Test: `tmp/test-heart-demon-ui.js`

**Interfaces:**
- Consumes: `#cult-heartdemon-content`, existing heart-demon IDs
- Produces: desktop two-column meter layout and mobile single-column layout

- [ ] **Step 1: Replace obsolete split-layout assertions**

Assert the CSS no longer defines the 65/35 realm split and defines a two-column desktop layout for `#heart-demon-meters`.

- [ ] **Step 2: Update scoped CSS**

Remove `#cultivation-heart-demon-layout`; make the heart-demon panel full width, use two meter columns on desktop, and retain one column below 600px.

- [ ] **Step 3: Run relevant regression tests**

Run: `node tmp/test-heart-demon-ui.js; node tmp/test-heart-demon-game-wiring.js; node tmp/test-cultivation-system-integrity.js`
Expected: all PASS.

- [ ] **Step 4: Verify rendered browser output**

At 1200×900, verify realm content fills the panel and the heart-demon tab shows two meter columns. At 390×844, verify one meter column and accessible actions. Confirm zero console errors.

- [ ] **Step 5: Commit**

Run: `git add index.html js/game.js css/heart-demon-ui.css tmp/test-heart-demon-ui.js docs/superpowers/plans/2026-07-26-heart-demon-tab.md && git commit -m "feat: move heart demons to cultivation tab"`
