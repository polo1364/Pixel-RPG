# 戰鬥場景玩家境界名稱 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 讓戰鬥場景玩家名稱固定顯示為 `[境界名稱] 玩家名`，並隨境界資料即時同步。

**Architecture:** 在 `js/game.js` 增加一個純格式化 helper，由 `updateUI()` 更新既有 `#player-name`。境界名稱只從 `CULTIVATION_REALMS` 解析，資料無效時回退第一境界。

**Tech Stack:** Static HTML/CSS/JavaScript、Node `assert`/`vm`、Playwright browser QA。

## Global Constraints

- 顯示格式為 `[境界名稱] 玩家名`。
- 不顯示層數，不顯示 raw realm ID。
- 不新增 DOM，不改變現有玩家名稱視覺樣式與戰鬥流程。
- 無效境界回退第一個境界。

---

### Task 1: 玩家境界名稱格式與同步

**Files:**
- Modify: `js/game.js` 的玩家名稱格式化與 `updateUI()`
- Modify only if required for narrow responsive safety: `css/game-ui.css`
- Create: `tmp/test-player-realm-battle-name.js`
- Create or update: `tmp/player-realm-battle-name-browser.spec.js`

**Interfaces:**
- Consumes: `gameState.player.name`、`gameState.player.cultivation.realm`、`CULTIVATION_REALMS`。
- Produces: `formatPlayerRealmBattleName(player, realms): string`。

- [ ] **Step 1: 寫失敗測試**

測試：正常值產生 `[煉氣期] 蝦蝦`；境界改為築基期後產生 `[築基期] 蝦蝦`；無效 ID 回退第一境界；輸出不包含 realm ID 或層數；`updateUI()` 使用此 helper。

- [ ] **Step 2: 驗證 RED**

Run: `node tmp/test-player-realm-battle-name.js`

Expected: FAIL，因 helper 尚不存在且 `updateUI()` 仍只輸出玩家名稱。

- [ ] **Step 3: 最小實作**

```js
function formatPlayerRealmBattleName(player, realms = CULTIVATION_REALMS) {
    const list = Array.isArray(realms) ? realms : [];
    const realmId = player?.cultivation?.realm;
    const realm = list.find(entry => entry.id === realmId) || list[0];
    const playerName = player?.name || '';
    return realm?.name ? `[${realm.name}] ${playerName}` : playerName;
}
```

讓 `updateUI()` 的 `#player-name` 使用此 helper。

- [ ] **Step 4: 驗證 GREEN 與瀏覽器版面**

Run:

```powershell
node tmp/test-player-realm-battle-name.js
node tmp/test-birth-skill-lock.js
node --check js/game.js
node tmp/player-realm-battle-name-browser.spec.js
git diff --check
```

Browser QA 使用 390×844 與 1440×900，驗證顯示正確且頁面水平 overflow ≤1px。

- [ ] **Step 5: 提交**

```powershell
git add js/game.js css/game-ui.css tmp/test-player-realm-battle-name.js tmp/player-realm-battle-name-browser.spec.js
git commit -m "feat: show player realm in battle"
```

只 stage 實際修改的上述檔案。
