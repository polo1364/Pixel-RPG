# React Bits Phase One Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add restrained React Bits-inspired motion to the existing vanilla JavaScript game without changing game logic or layout dimensions.

**Architecture:** Extend the existing `window.UIMotion` module with delegated pointer/focus handlers and narrowly scoped observers. Keep all visual styling in a new stylesheet loaded after the current theme files, and expose small public hooks only where dynamically rendered battle or background state needs an explicit signal.

**Tech Stack:** HTML, CSS, vanilla JavaScript, GSAP 3.13, Playwright/browser verification.

## Global Constraints

- Do not introduce React, WebGL, Canvas, or a new animation dependency.
- Do not modify combat values, turn order, drops, save format, or modal lifecycle.
- Animate transform, opacity, and CSS custom properties only; do not resize layout boxes.
- Respect `prefers-reduced-motion` and disable pointer-follow effects on touch devices.
- Preserve existing Chinese rarity labels, colors, tooltip positioning, and dynamic rendering.

---

### Task 1: Add motion contract checks

**Files:**
- Create: `tmp/test-ui-motion-phase-one.js`
- Inspect: `index.html`
- Inspect: `js/ui-motion.js`

**Interfaces:**
- Consumes: static HTML script/style declarations and the `window.UIMotion` module source.
- Produces: a Node assertion script that verifies stylesheet loading and required public motion hooks.

- [ ] **Step 1: Write a failing Node assertion script**

Check that `index.html` loads `css/react-bits-motion.css`, and that `js/ui-motion.js` exports `refresh`, `playCombatEffect`, `clearCombatEffects`, and `transitionRegionBackground`.

- [ ] **Step 2: Run the assertion script and verify RED**

Run: `node tmp/test-ui-motion-phase-one.js`

Expected: FAIL because the stylesheet and hooks do not exist yet.

### Task 2: Add stable visual styles

**Files:**
- Create: `css/react-bits-motion.css`
- Modify: `index.html`
- Test: `tmp/test-ui-motion-phase-one.js`

**Interfaces:**
- Consumes: existing `.quick-btn`, `.entity-card`, inventory item, battle actor, tooltip, and arena selectors.
- Produces: opt-in classes `rb-interactive`, `rb-tilt`, `rb-rarity-*`, `rb-combat-*`, and `rb-background-transition`.

- [ ] **Step 1: Add the stylesheet link after existing project styles**

Load the file before scripts so all dynamic nodes inherit styling immediately.

- [ ] **Step 2: Implement right-button sheen and focus styles**

Use pseudo-elements and CSS variables without changing button width, height, padding, or grid tracks.

- [ ] **Step 3: Implement rarity, tilt, battle, and background classes**

Provide static reduced-motion fallbacks and mobile-safe overflow behavior.

- [ ] **Step 4: Run the assertion script**

Expected: style assertion passes while missing JavaScript hooks still fail.

### Task 3: Extend delegated UI motion behavior

**Files:**
- Modify: `js/ui-motion.js`
- Test: `tmp/test-ui-motion-phase-one.js`

**Interfaces:**
- Consumes: dynamically rendered DOM and existing GSAP global.
- Produces:
  - `UIMotion.refresh(root?: Element): void`
  - `UIMotion.playCombatEffect(type: string, side?: string, element?: string): void`
  - `UIMotion.clearCombatEffects(): void`
  - `UIMotion.transitionRegionBackground(target: Element, url: string): void`

- [ ] **Step 1: Add idempotent node classification**

Classify current and newly inserted right buttons, inventory items, cards, companions, and pets. Infer rarity from existing class names, data attributes, and Chinese labels without modifying content.

- [ ] **Step 2: Add delegated pointer sheen and tilt**

Update CSS variables from pointer position; use `gsap.quickTo` for card rotation and reset on pointer leave. Skip on coarse pointers and reduced motion.

- [ ] **Step 3: Add battle effect hooks and cleanup**

Map `critical`, `dodge`, `combo`, `metal`, `wood`, `water`, `fire`, and `earth` to temporary classes. Scope the class to the requested side and kill prior tweens before starting a new effect.

- [ ] **Step 4: Add image-preloaded background transition**

Preload the requested URL; fade only after load succeeds and preserve the current background on error.

- [ ] **Step 5: Observe dynamic content narrowly**

Observe right-panel, inventory modal, companion, card, pet, and battle containers only. Disconnect or avoid duplicate observers through the existing one-time initialization guard.

- [ ] **Step 6: Run the assertion script and JavaScript syntax checks**

Run: `node tmp/test-ui-motion-phase-one.js`

Run: `node --check js/ui-motion.js`

Expected: both commands pass.

### Task 4: Connect existing background and combat render paths

**Files:**
- Modify only when required: `js/region-backgrounds.js`
- Modify only when required: relevant battle render file discovered from existing calls
- Test: `tmp/test-ui-motion-phase-one.js`

**Interfaces:**
- Consumes: the four public `UIMotion` hooks from Task 3.
- Produces: calls at existing state-change points without changing state transitions.

- [ ] **Step 1: Locate current background assignment and battle feedback entry points**

Prefer existing custom events or DOM state changes. Add explicit hook calls only where observers cannot distinguish actor/effect correctly.

- [ ] **Step 2: Wire hooks with null-safe guards**

Use `window.UIMotion && typeof window.UIMotion.<hook> === 'function'` so gameplay remains functional if GSAP or the motion file is unavailable.

- [ ] **Step 3: Repeat syntax and contract checks**

Run checks for every modified JavaScript file and expect exit code 0.

### Task 5: Browser and responsive verification

**Files:**
- Modify only for defects found: `css/react-bits-motion.css`, `js/ui-motion.js`

**Interfaces:**
- Consumes: completed phase-one effects.
- Produces: verified desktop/mobile behavior with no runtime exceptions.

- [ ] **Step 1: Start or reuse the project HTTP server**

Use `start_server.bat` or its documented command and identify the active localhost URL.

- [ ] **Step 2: Verify desktop interactions**

Check right navigation hover/focus, inventory rarity, tooltip visibility, companion/card/pet tilt, background transition, and one complete battle.

- [ ] **Step 3: Verify mobile layout and reduced motion**

Check a representative mobile viewport for horizontal overflow, clipped text, and disabled pointer-follow effects.

- [ ] **Step 4: Check console and network health**

No new uncaught exceptions, missing stylesheet, missing asset, or failed script requests are acceptable.

- [ ] **Step 5: Record verification and residual risks**

Report exact commands, browser checks, changed files, and any existing unrelated console warnings separately.
