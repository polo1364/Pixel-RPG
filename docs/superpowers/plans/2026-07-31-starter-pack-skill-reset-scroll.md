# 出生禮包技能重置卷軸 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 出生禮包在保留既有內容的前提下，固定追加「易訣靈籙 ×2」。

**Architecture:** 沿用 `openStarterPack()` 與既有 `addConsumableToInventory()` 堆疊流程。卷軸資料從 `SkillResetSystem.SCROLLS.easy` 取得，避免名稱、subtype 與成功率產生第二份定義。

**Tech Stack:** Static HTML/JavaScript、Node `assert`/`vm` contract tests。

## Global Constraints

- 固定加入 `skill_reset_easy` ×2。
- 不加入 `skill_reset_blessed`。
- 不移除或改變既有出生禮包獎勵。
- 獎勵畫面與系統紀錄顯示「易訣靈籙 ×2」。

---

### Task 1: 出生禮包追加易訣靈籙

**Files:**
- Modify: `js/game.js` 的 `openStarterPack()`
- Test: `tmp/test-starter-pack-skill-reset-scroll.js`

**Interfaces:**
- Consumes: `SkillResetSystem.SCROLLS.easy`、`addConsumableToInventory(item)`。
- Produces: 出生禮包中的一個 `skill_reset_easy` 堆疊，數量增加 2。

- [ ] **Step 1: 寫入失敗測試**

測試擷取並執行真實 `openStarterPack()`，驗證開包後 easy 卷軸總數增加 2、blessed 為 0、結果文字包含「易訣靈籙 ×2」，且既有補給仍存在。

- [ ] **Step 2: 驗證 RED**

Run: `node tmp/test-starter-pack-skill-reset-scroll.js`

Expected: FAIL，因出生禮包尚未加入 `skill_reset_easy`。

- [ ] **Step 3: 最小實作**

在 `openStarterPack()` 的既有補給流程中建立：

```js
const resetScroll = {
  id: Date.now() + Math.random(),
  type: 'consumable',
  subtype: SkillResetSystem.SCROLLS.easy.subtype,
  name: SkillResetSystem.SCROLLS.easy.name,
  successRate: SkillResetSystem.SCROLLS.easy.successRate,
  quantity: 2
};
addConsumableToInventory(resetScroll);
```

同時沿用正式說明文字，並把 `易訣靈籙 ×2` 加入既有獎勵摘要與系統紀錄。

- [ ] **Step 4: 驗證 GREEN 與回歸**

Run:

```powershell
node tmp/test-starter-pack-skill-reset-scroll.js
node tmp/test-skill-reset-inventory.js
node tmp/test-shared-skill-save-migration.js
node tmp/test-birth-skill-lock.js
node --check js/game.js
git diff --check
```

Expected: 全部 PASS，語法與 whitespace 檢查無錯誤。

- [ ] **Step 5: 提交**

```powershell
git add js/game.js tmp/test-starter-pack-skill-reset-scroll.js
git commit -m "feat: add reset scrolls to starter pack"
```
