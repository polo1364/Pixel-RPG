# Gambler Reward Reveal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the gambler result reveal with equipment artwork, rarity-specific presentation, and safe input locking without changing reward odds or costs.

**Architecture:** Keep the existing reel and reward generation flow. Add a presentation-only result renderer using `ItemCardUI.equipmentArtImage`, CSS rarity states, and one in-flight guard around `performGamble`.

**Tech Stack:** HTML, CSS, vanilla JavaScript, Node contract tests.

## Global Constraints

- Do not change quality weights, affix chances, costs, inventory behavior, or save behavior.
- Reuse existing equipment artwork and provide a slot fallback.
- Respect `prefers-reduced-motion` and prevent repeated rolls during animation.

---

### Task 1: Lock the presentation contract

**Files:**
- Create: `tmp/test-gambler-reveal-ui.js`

- [ ] Assert that the result renderer resolves equipment artwork and emits rarity-specific classes.
- [ ] Assert that `performGamble` has an in-flight guard and unlocks after success or rollback.
- [ ] Run `node tmp/test-gambler-reveal-ui.js` and confirm it fails before implementation.

### Task 2: Implement the reward reveal

**Files:**
- Modify: `js/game.js`
- Modify: `css/xuanyuan-theme.css`
- Modify: `index.html`

- [ ] Render the won equipment image, rarity, name, slot, affix, and free-roll marker.
- [ ] Add a compact reveal stage with rarity glow, particles, and responsive sizing.
- [ ] Lock the roll button during reel movement and always unlock on terminal paths.
- [ ] Bump asset query versions so the browser loads the new files.

### Task 3: Verify

**Files:**
- Test: `tmp/test-gambler-reveal-ui.js`

- [ ] Run the gambler contract test.
- [ ] Run JavaScript syntax checks and `git diff --check`.
- [ ] Confirm reduced-motion and narrow viewport CSS are present.
