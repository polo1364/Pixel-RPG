# Offline Reward Balance Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 將離線資源、倍率與額外掉落限制在已核准的穩健型平衡範圍內。

**Architecture:** 保留 `calculateOfflineRewards(offlineTimeMs)` 的介面與所有既有回傳欄位，只在函式內調整係數、封頂及掉落間隔。以靜態契約測試鎖定平衡常數，避免之後不慎回復成無上限疊乘。

**Tech Stack:** Vanilla JavaScript、Node.js `assert` 契約測試。

## Global Constraints

- 最低結算時間維持 30 分鐘，最長結算 16 小時。
- 修行效率最高 2.2 倍，通用加成最高 1.6 倍。
- 金幣與經驗專精各自最高 1.75 倍。
- 裝備最多 5 件、卡牌最多 2 次、消耗品最多 8 次、碎片最多 12 個。
- 隨從經驗為離線經驗 35%，靈獸經驗為 20%。
- 不變更存檔結構與領取流程。

---

### Task 1: 鎖定離線獎勵平衡契約

**Files:**
- Create: `tmp/test-offline-reward-balance.js`
- Modify: `js/game.js:3466-3487`

**Interfaces:**
- Consumes: `calculateOfflineRewards(offlineTimeMs)` 與 `generateOfflineConsumables(offlineHours, region)`。
- Produces: 原有離線獎勵物件，欄位名稱不變。

- [x] **Step 1: Write the failing test**

建立 Node 契約測試，檢查四段時間效率、`Math.min` 倍率上限、掉落上限及隨從／靈獸經驗比例。

- [x] **Step 2: Run test to verify it fails**

Run: `node tmp/test-offline-reward-balance.js`

Expected: FAIL，指出舊公式沒有 2.2／1.6／1.75 上限或仍使用舊掉落數量。

- [x] **Step 3: Write minimal implementation**

在 `calculateOfflineRewards` 中套用核准常數：時間效率 `1/0.95/0.90/0.85`、效率與專精封頂、裝備與卡牌間隔和上限、碎片上限、夥伴經驗比例；在 `generateOfflineConsumables` 將檢查上限改為 8。

- [x] **Step 4: Run test to verify it passes**

Run: `node tmp/test-offline-reward-balance.js`

Expected: `PASS: offline reward balance contract`

- [x] **Step 5: Run regression verification**

Run: `node --check js/game.js; node tmp/test-battle-loot-reveal.js; node tmp/test-affix-balance.js`

Expected: 全部 exit code 0。
