# Battle Surrender Button Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a battle-only surrender button above the auto-battle button that resolves the active encounter through its existing defeat path.

**Architecture:** Keep one active surrender callback beside the existing active battle cancel callback. The battle closure owns registration and cleanup, while the page-level `surrenderBattle()` function only validates state, disables the control, sets HP to zero, and invokes that callback. HTML and theme CSS provide one initially hidden, full-width danger button without changing horizontal layout.

**Tech Stack:** Static HTML, CSS, browser JavaScript, Node.js assertion scripts.

## Global Constraints

- The button label is `🏳️ 投降` and it appears directly above `#auto-explore-btn`.
- The button is visible only while a battle is active and is disabled immediately after activation.
- Surrender sets current HP to `0` and uses the encounter's existing defeat callback, including custom defeat callbacks.
- Ordinary defeat, auto-battle, save/load, and non-battle behavior remain unchanged.
- Desktop and mobile controls remain full-width and vertically arranged.

---

### Task 1: Surrender UI and battle lifecycle wiring

**Files:**
- Create: `tmp/test-battle-surrender.js`
- Modify: `index.html:379`
- Modify: `js/game.js:939-951, 1545-1557`
- Modify: `css/xuanyuan-theme.css:3695-3795`

**Interfaces:**
- Consumes: `gameState.player.hp`, `isBattleInProgress`, the battle-local `finishBattleDefeat()` callback, and existing `defeat()` behavior.
- Produces: page-level `surrenderBattle(): boolean`, `setSurrenderButtonVisible(visible: boolean): void`, and active callback storage `activeBattleSurrender`.

- [ ] **Step 1: Write the failing regression test**

```js
const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const game = fs.readFileSync(path.join(root, 'js', 'game.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css', 'xuanyuan-theme.css'), 'utf8');

const controls = html.slice(html.indexOf('<div class="battle-controls-inner">'), html.indexOf('</div>', html.indexOf('<div class="battle-controls-inner">')));
assert.ok(controls.indexOf('id="surrender-btn"') < controls.indexOf('id="auto-explore-btn"'), 'surrender must appear above auto battle');
assert.match(controls, /id="surrender-btn"[^>]*onclick="surrenderBattle\(\)"[^>]*hidden/);

assert.match(game, /let activeBattleSurrender\s*=\s*null;/);
assert.match(game, /function surrenderBattle\(\)[^{]*\{[^}]*isBattleInProgress[^}]*gameState\.player\.hp\s*=\s*0;[^}]*activeBattleSurrender\(\)/s);
assert.match(game, /activeBattleSurrender\s*=\s*finishBattleDefeat;/);
assert.match(game, /activeBattleSurrender\s*=\s*null;/);
assert.match(game, /setSurrenderButtonVisible\(true\)/);
assert.match(game, /setSurrenderButtonVisible\(false\)/);

assert.match(css, /#surrender-btn\s*\{[^}]*width:\s*100%[^}]*position:\s*absolute/s);
assert.match(css, /@media\s*\(max-width:\s*760px\)[\s\S]*#surrender-btn/);

console.log('Battle surrender regression test passed');
```

- [ ] **Step 2: Run the regression test and verify RED**

Run: `node tmp/test-battle-surrender.js`

Expected: FAIL with `surrender must appear above auto battle` because `#surrender-btn` does not exist.

- [ ] **Step 3: Add the initially hidden button above auto battle**

Replace the contents of `.battle-controls-inner` in `index.html` with:

```html
<button onclick="surrenderBattle()" id="surrender-btn" type="button" hidden>🏳️ 投降</button>
<button onclick="toggleAutoExplore()" id="auto-explore-btn" class="btn-gold" type="button">⟡ 開始自動戰鬥</button>
```

- [ ] **Step 4: Add the page-level lifecycle helpers**

Add beside `activeBattleCancel` in `js/game.js`:

```js
let activeBattleSurrender = null;
```

Add beside `cancelActiveBattle()`:

```js
function setSurrenderButtonVisible(visible){const button = document.getElementById('surrender-btn');if(!button) return;button.hidden = !visible;button.disabled = false;}
function surrenderBattle(){if(!isBattleInProgress || typeof activeBattleSurrender !== 'function') return false;const surrender = activeBattleSurrender;activeBattleSurrender = null;const button = document.getElementById('surrender-btn');if(button) button.disabled = true;gameState.player.hp = 0;surrender();return true;}
```

Update `cancelActiveBattle()` so non-combat resets also clear and hide surrender:

```js
function cancelActiveBattle(){const cancel = activeBattleCancel;activeBattleCancel = null;activeBattleSurrender = null;if(typeof cancel === 'function') cancel();else clearActiveEncounter();activeBattleStartPlayerHp = null;setSurrenderButtonVisible(false);}
```

- [ ] **Step 5: Register and clear surrender inside the active battle**

In `closeBattleRuntime()`, after clearing `activeBattleCancel`, add:

```js
activeBattleSurrender = null;
setSurrenderButtonVisible(false);
```

Immediately after assigning `activeBattleCancel = cancelBattle`, add:

```js
activeBattleSurrender = finishBattleDefeat;
setSurrenderButtonVisible(true);
```

- [ ] **Step 6: Style the desktop and mobile control**

Append to `css/xuanyuan-theme.css`:

```css
#surrender-btn {
    width: 100%;
    min-height: 44px;
    position: absolute;
    left: 0;
    bottom: 76px;
    border: 1px solid rgba(218, 109, 82, 0.9);
    border-radius: 4px;
    background: linear-gradient(180deg, rgba(145, 55, 38, 0.94), rgba(62, 24, 18, 0.98));
    color: #ffe0c2;
    font: inherit;
    font-size: 1.05rem;
    font-weight: 700;
    cursor: pointer;
}

#surrender-btn[hidden] { display: none; }
#surrender-btn:disabled { cursor: wait; opacity: 0.65; }
.arena-stage .arena-info:has(#surrender-btn:not([hidden])) #battle-speed-panel { bottom: 142px; }

@media (max-width: 760px) {
    #surrender-btn { min-height: 40px; bottom: 62px; font-size: 0.95rem; }
    .arena-stage .arena-info:has(#surrender-btn:not([hidden])) #battle-speed-panel { bottom: 116px; }
}
```

- [ ] **Step 7: Run focused automated verification**

Run:

```powershell
node tmp/test-battle-surrender.js
node tmp/test-hp-ui-sync.js
node tmp/test-load-cancels-active-battle.js
node tmp/test-unload-cancels-battle-hp-loss.js
node --check js/game.js
```

Expected: all four scripts print their pass messages and `node --check` exits with code `0`.

- [ ] **Step 8: Verify desktop and mobile behavior in browser**

Serve with `python -m http.server 8321`, open `http://localhost:8321/index.html`, and verify at desktop width `1440px` and mobile width `390px`:

1. Before combat, surrender is hidden.
2. During combat, surrender appears directly above and at the same width as the auto-battle button.
3. Clicking surrender once stops combat, hides the button, stops auto-battle, resets progress and streak through the existing defeat flow, and leaves HP at 10% of maximum.
4. The speed bars remain above the surrender button without overlap.

- [ ] **Step 9: Review the scoped diff**

Run:

```powershell
git diff --check -- index.html js/game.js css/xuanyuan-theme.css tmp/test-battle-surrender.js
git diff -- index.html js/game.js css/xuanyuan-theme.css tmp/test-battle-surrender.js
```

Expected: no new whitespace errors in changed lines; the diff contains only surrender UI, lifecycle wiring, styles, and its regression test.
