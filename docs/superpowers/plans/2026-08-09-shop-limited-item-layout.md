# Shop Limited Item Layout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the bag expansion ticket and daily reset stone use the same aligned action-row layout as other items in the general shop's Other category.

**Architecture:** Keep the existing `renderGeneralOtherShop()` data and purchase handlers. Add semantic classes and a fixed limit-status cell to the limited-item branch, then scope responsive CSS to the shop modal so desktop alignment and mobile wrapping are predictable.

**Tech Stack:** Static HTML, vanilla JavaScript template rendering, CSS, Node.js assertion scripts.

## Global Constraints

- Preserve all prices, effects, purchase limits, daily reset behavior, and transaction handlers.
- Bag expansion displays its remaining permanent purchase count.
- Reset stone displays `每日限購 1`.
- Desktop uses one aligned action row; narrow screens may wrap without horizontal overflow or clipping.
- Do not refactor unrelated shop categories.

---

### Task 1: Limited-item action-row contract

**Files:**
- Create: `tmp/test-shop-limited-item-layout.js`
- Modify: `js/game.js:5800-5840`
- Modify: `css/xuanyuan-theme.css:8048-8115,8418-8445`
- Modify: `index.html:35`

**Interfaces:**
- Consumes: `gameState.player.shopPurchases`, `buyGeneralItem(item)`, and existing `renderGeneralOtherShop()` item definitions.
- Produces: `.shop-purchase-row`, `.shop-limit-status`, `.shop-total-price`, and `.shop-buy-button` markup shared by limited-item cards.

- [ ] **Step 1: Write the failing layout-contract test**

```js
const assert = require('assert');
const fs = require('fs');
const game = fs.readFileSync('js/game.js', 'utf8');
const css = fs.readFileSync('css/xuanyuan-theme.css', 'utf8');

assert.match(game, /class="shop-purchase-row is-limited"/);
assert.match(game, /class="shop-limit-status"/);
assert.match(game, /getGeneralShopLimitLabel\(item\)/);
assert.match(game, /class="shop-total-price"/);
assert.match(css, /\.shop-purchase-row/);
assert.match(css, /\.shop-limit-status/);
assert.match(css, /@media[^}]+max-width:[^}]+[\s\S]*\.shop-purchase-row/);
console.log('shop limited item layout: PASS');
```

- [ ] **Step 2: Run the test and confirm RED**

Run: `node tmp/test-shop-limited-item-layout.js`

Expected: FAIL because `.shop-purchase-row is-limited` is absent.

- [ ] **Step 3: Add the limit-label helper and aligned limited markup**

Add beside `renderGeneralOtherShop()`:

```js
function getGeneralShopLimitLabel(item){
    if(item.resetDaily) return '每日限購 1';
    const purchaseKey = item.type + '_' + item.name;
    const purchased = Number(gameState.player.shopPurchases?.[purchaseKey]) || 0;
    return `剩餘 ${Math.max(0,item.maxPurchase - purchased)} 次`;
}
```

Replace only the limited branch with the common action structure:

```html
<div class="shop-purchase-row is-limited">
    <div class="shop-limit-status">${getGeneralShopLimitLabel(item)}</div>
    <div class="shop-total-price"><span>總價：</span><strong>💰 ${item.price}</strong></div>
    <button class="shop-buy-button" onclick='buyGeneralItem(${JSON.stringify(item)})'>購買</button>
</div>
```

- [ ] **Step 4: Add scoped desktop and mobile CSS**

```css
#shop-modal .shop-purchase-row {
    display:grid;
    grid-template-columns:minmax(0,1fr) auto auto;
    align-items:center;
    gap:8px;
    width:100%;
}
#shop-modal .shop-limit-status {
    min-height:42px;
    display:flex;
    align-items:center;
    padding:6px 12px;
    border:1px solid rgba(215,184,92,.38);
    border-radius:5px;
    color:#d8c89d;
}
#shop-modal .shop-total-price { min-width:80px;text-align:right; }
#shop-modal .shop-buy-button { min-width:70px; }
@media (max-width:640px) {
    #shop-modal .shop-purchase-row { grid-template-columns:1fr auto; }
    #shop-modal .shop-limit-status { grid-column:1 / -1; }
}
```

- [ ] **Step 5: Bump the theme cache key**

Change the `css/xuanyuan-theme.css` query value in `index.html` to `shop-limited-layout-20260809a`.

- [ ] **Step 6: Run focused verification**

Run:

```powershell
node tmp/test-shop-limited-item-layout.js
node --check js/game.js
git diff --check
```

Expected: all commands exit 0 and the test prints `shop limited item layout: PASS`.

- [ ] **Step 7: Verify rendered desktop and mobile layouts**

Open the local game over HTTP, inspect the Other shop at a desktop viewport and a narrow mobile viewport, and confirm:

- Bag expansion and reset stone price/buttons align with adjacent cards.
- Limit text is visible and correct.
- No vertical purchase buttons, horizontal overflow, or clipped content.
- Quantity controls remain unchanged on ordinary items.

- [ ] **Step 8: Commit the isolated implementation**

```powershell
git add js/game.js css/xuanyuan-theme.css index.html tmp/test-shop-limited-item-layout.js
git commit -m "fix: align limited shop item controls"
```
