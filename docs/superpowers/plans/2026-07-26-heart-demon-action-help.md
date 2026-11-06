# Heart Demon Action Help Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Display clear costs, limits, and outcomes for the three heart-demon actions.

**Architecture:** Add a static explanatory block between the dynamic effect summary and existing action buttons. Preserve all existing handlers and verify the text and responsive layout through the current UI contract test and browser.

**Tech Stack:** Static HTML, CSS, Node assertion tests, Playwright browser verification.

## Global Constraints

- Preserve existing button IDs, handlers, calculations, and save data.
- Help text must be visible without hover.
- Desktop uses three columns; mobile uses one column.

---

### Task 1: Heart-demon action help

**Files:**
- Modify: `index.html`
- Modify: `css/heart-demon-ui.css`
- Test: `tmp/test-heart-demon-ui.js`

**Interfaces:**
- Consumes: existing `.heart-demon-actions`
- Produces: `.heart-demon-action-help` and three `.heart-demon-help-item` elements

- [ ] **Step 1: Add failing assertions**

Assert that the help container and the exact costs/effects for meditation, cleansing pill, and challenge exist.

- [ ] **Step 2: Verify failure**

Run: `node tmp/test-heart-demon-ui.js`
Expected: FAIL because `.heart-demon-action-help` is absent.

- [ ] **Step 3: Add static help markup**

Insert three help items after `#heart-demon-active-effects`, using the approved Traditional Chinese text.

- [ ] **Step 4: Add responsive styling**

Use three equal columns on desktop and one column below 600px.

- [ ] **Step 5: Verify and commit**

Run: `node tmp/test-heart-demon-ui.js; node tmp/test-heart-demon-game-wiring.js`
Then verify 1200×900 and 390×844 with zero console errors.
Commit: `git commit -m "feat: explain heart demon actions"`.
