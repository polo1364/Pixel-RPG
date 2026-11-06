# Equipment Slot Quick Actions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the oversized left equipment enhance button with compact, consistent enhance, reforge, and unequip actions, and remove duplicate actions from the hover tooltip.

**Architecture:** Keep the existing `updateEquipmentSlots()` renderer and the established `quickEnhanceEquipment`, `quickReforgeEquipment`, and `unequipItem` handlers. Change only the slot action markup and scoped theme CSS, then verify pointer hit-testing and behavior through the existing static and Playwright regression tests.

**Tech Stack:** Static HTML, CSS, vanilla JavaScript, Node.js assertions, Playwright Chromium.

## Global Constraints

- Preserve existing equipment calculations, costs, validation, two-handed projection behavior, and storage contracts.
- Each action must stop click propagation.
- Hover details retain metadata and stats but contain no enhance or reforge buttons.
- Desktop and 390px mobile layouts must keep all actions inside the equipment slot.
- Do not add dependencies or refactor unrelated equipment code.

---

### Task 1: Compact equipment slot action group

**Files:**
- Modify: `js/game.js` (`updateEquipmentSlots` equipped-item markup)
- Modify: `css/xuanyuan-theme.css` (equipment slot action styles)
- Modify: `index.html` (CSS and game script cache versions)
- Test: `tmp/test-equipment-slot-hover-click.js`
- Test: `tmp/test-equipment-slot-hover-click-browser.js`

**Interfaces:**
- Consumes: `quickEnhanceEquipment(slot)`, `quickReforgeEquipment(slot)`, `unequipItem(slot)`, `canEnhanceNow`, `canReforgeNow`, `effectiveSlot`.
- Produces: `.body-slot-quick-actions` containing `.is-enhance`, `.is-reforge`, and `.is-unequip` buttons; hover tooltip without `.body-slot-tooltip-actions`.

- [ ] **Step 1: Write the failing static contract**

Update `tmp/test-equipment-slot-hover-click.js` to assert that the renderer contains the three action classes, the tooltip action markup is absent, and the scoped CSS supplies a sufficiently large transparent/visual hit target.

```js
assert.ok(game.includes('body-slot-quick-actions'), 'equipped slots need a compact action group');
['is-enhance', 'is-reforge', 'is-unequip'].forEach(name => {
    assert.ok(game.includes(name), `missing ${name} action`);
});
assert.ok(!/body-slot-tooltip[\s\S]*?body-slot-tooltip-actions/.test(equippedMarkup), 'hover tooltip must not duplicate actions');
assert.match(ruleBody('.body-slot-quick-actions button {'), /min-(?:width|height):\s*36px;/);
```

- [ ] **Step 2: Run the static contract and confirm RED**

Run: `node tmp/test-equipment-slot-hover-click.js`

Expected: FAIL because the current renderer only has `.body-slot-quick-enhance` and still renders `.body-slot-tooltip-actions`.

- [ ] **Step 3: Replace renderer markup with the compact group**

In `updateEquipmentSlots()`, render three `type="button"` controls after the item name. Use `onclick="...;event.stopPropagation();"`; disable enhance/reforge when their existing `can*Now` values are false. Remove the tooltip action block entirely. Keep tooltip title, rarity, set name, element text, and stats unchanged.

```html
<div class="body-slot-quick-actions">
  <button class="is-enhance" onclick="quickEnhanceEquipment(slot);event.stopPropagation();">鍛</button>
  <button class="is-reforge" onclick="quickReforgeEquipment(slot);event.stopPropagation();">鑄</button>
  <button class="is-unequip" onclick="unequipItem(slot);event.stopPropagation();">卸</button>
</div>
```

- [ ] **Step 4: Style the group as subordinate equipment controls**

Replace `.body-slot-quick-enhance` rules with a compact three-column action group. Use muted borders/background by default, gold/jade highlights only when usable or hovered, and preserve at least a 36px rendered hit target after the scaled sidebar. Position the group without covering the item artwork or truncating the full slot width.

```css
.body-slot-quick-actions {
    display: grid;
    grid-template-columns: repeat(3, minmax(36px, 1fr));
    gap: 4px;
}
.body-slot-quick-actions button {
    min-width: 44px;
    min-height: 44px;
}
```

- [ ] **Step 5: Extend browser behavior and responsive assertions**

Update `tmp/test-equipment-slot-hover-click-browser.js` to hit-test all three buttons, click enhance and confirm the item stays equipped, then click unequip and confirm it returns to inventory. At 390px, assert every action rectangle remains inside its slot rectangle.

```js
for (const selector of ['.is-enhance', '.is-reforge', '.is-unequip']) {
    assert.equal(await hitTest(selector), true);
}
await slot.locator('.is-enhance').click();
assert.equal(await page.evaluate(() => gameState.player.equipment.weapon.enhance), 2);
```

- [ ] **Step 6: Run focused and regression verification**

Run:

```powershell
node tmp/test-equipment-slot-hover-click.js
node tmp/test-equipment-list-layout.js
node tmp/test-equipment-slot-integration.js
node tmp/test-expanded-equipment-assets.js
node --check js/game.js
git diff --check
```

Expected: all commands exit 0. Run `tmp/test-equipment-slot-hover-click-browser.js` against `python -m http.server 8321 --bind 127.0.0.1`; expected desktop and 390px assertions to pass with no page or console errors.

- [ ] **Step 7: Commit the implementation**

```powershell
git add -- js/game.js css/xuanyuan-theme.css index.html tmp/test-equipment-slot-hover-click.js tmp/test-equipment-slot-hover-click-browser.js
git commit -m "fix: refine equipment slot quick actions"
```
