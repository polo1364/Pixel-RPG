# Daily Quest Eligibility Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 每日任務只生成並允許接取玩家目前可使用玩法的任務。

**Architecture:** 以 `getQuestEligibility(quest)` 集中回傳資格與原因，讓生成、更新、接取與 UI 共用。保留 `canCompleteQuest()` 和 `getQuestRequirement()` 作相容包裝，不變更任務與存檔資料結構。

**Tech Stack:** Vanilla JavaScript、Node.js `assert` 契約測試。

## Global Constraints

- 不刪除或替換舊存檔中的已接任務。
- 不以暫時缺少貨幣或材料判斷玩法未解鎖。
- 靈獸必須讀取 `pets.collection`。
- 卡牌收集任務不要求事先持有卡牌；卡牌操作任務需要至少一張卡牌。
- 生成、更新與接取必須使用相同資格判斷。

---

### Task 1: 統一每日任務資格

**Files:**
- Create: `tmp/test-daily-quest-eligibility.js`
- Modify: `js/game.js:4526-4562`

**Interfaces:**
- Produces: `getQuestEligibility(quest): { eligible: boolean, reason: string }`。
- Preserves: `canCompleteQuest(quest): boolean`、`getQuestRequirement(quest): string`。

- [x] **Step 1: Write the failing contract test**

檢查集中資格函式、靈獸資料路徑、卡牌收集例外、安全補位、更新不回退鎖定池，以及接取二次驗證。

- [x] **Step 2: Run test and verify RED**

Run: `node tmp/test-daily-quest-eligibility.js`

Expected: FAIL，因舊程式沒有集中資格函式且仍讀取 `pets.owned`。

- [x] **Step 3: Implement the minimum eligibility change**

建立集中函式和固定基礎補位清單；讓生成、更新、接取與 UI 包裝函式共用結果。

- [x] **Step 4: Run test and verify GREEN**

Run: `node tmp/test-daily-quest-eligibility.js`

Expected: `PASS: daily quest eligibility contract`

- [x] **Step 5: Run regression verification**

Run: `node --check js/game.js; node tmp/test-daily-quest-eligibility.js; node tmp/test-offline-reward-balance.js`

Expected: 全部 exit code 0。
