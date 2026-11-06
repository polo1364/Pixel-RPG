# 稱號裝備與套裝系統實作計畫

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 將現有單稱號裝備擴充為依迭代進度解鎖的三個稱號槽，並加入同系列二件及三件套裝屬性。

**Architecture:** 沿用 `js/game.js` 內現有稱號資料、存檔遷移與屬性重算流程，新增純資料的稱號槽正規化、系列統計與套裝加成函式。`index.html` 僅提供固定稱號槽與列表容器，所有裝備及套裝判斷集中在 JavaScript，避免 UI 與計算規則分裂。

**Tech Stack:** 原生 JavaScript、HTML、CSS、Node.js 靜態與 VM 回歸測試。

## Global Constraints

- 稱號槽 1 初始開放，槽 2 於第 1 次迭代開放，槽 3 於第 5 次迭代開放。
- 同一稱號不能重複裝備，第一格為角色面板顯示的主稱號。
- 三個稱號原始加成完整保留；同系列三件同時取得二件及三件效果，各效果只套用一次。
- 第一階段不加入拖曳排序、主動技能、觸發效果、稱號強化或指定組合套裝。
- 舊 `titles.equipped` 必須遷移到 `titles.equippedSlots[0]`，不得遺失解鎖與領取進度。
- 重複屬性重算必須冪等，未知或失效稱號不得阻止載入。
- 稱號視窗必須可反覆開關，桌機與手機皆可完整捲動且不得裁切文字。

---

## File Map

- `js/game.js`: 稱號系列資料、套裝定義、槽位規則、裝備操作、加成計算、存檔遷移及 UI 渲染。
- `index.html`: 稱號視窗的三槽總覽、系列導覽、搜尋與稱號列表容器。
- `css/game-ui.css`: 稱號視窗桌機、平板與手機響應式排版。
- `tmp/test-title-loadout-data.js`: 槽位解鎖、正規化、系列計數及套裝加成測試。
- `tmp/test-title-loadout-migration.js`: 舊存檔與異常欄位遷移測試。
- `tmp/test-title-loadout-ui.js`: DOM ID、操作入口、捲動與響應式 CSS 契約測試。

---

### Task 1: 稱號系列、槽位規則與純資料計算

**Files:**
- Modify: `js/game.js:563`（`TITLES_DATA` 與稱號資料初始化附近）
- Create: `tmp/test-title-loadout-data.js`

**Interfaces:**
- Produces: `TITLE_SETS`, `getUnlockedTitleSlotCount(iterationCount)`, `normalizeEquippedTitleSlots(titles, iterationCount)`, `calculateTitleLoadoutBonuses(titleIds)`。
- Consumes: `TITLES_DATA`、現有稱號 `bonus` 欄位及角色迭代次數。

- [ ] **Step 1: 建立會失敗的槽位與套裝資料測試**

測試從 `js/game.js` 擷取並在 VM 中執行稱號純資料函式，至少驗證：

```js
assert.equal(getUnlockedTitleSlotCount(0), 1);
assert.equal(getUnlockedTitleSlotCount(1), 2);
assert.equal(getUnlockedTitleSlotCount(4), 2);
assert.equal(getUnlockedTitleSlotCount(5), 3);

assert.deepEqual(
  normalizeEquippedTitleSlots(
    { unlocked: ['crit_a', 'crit_b'], equippedSlots: ['crit_a', 'crit_a', 'crit_b'] },
    1
  ),
  ['crit_a', null, null]
);

const result = calculateTitleLoadoutBonuses(['crit_a', 'crit_b', 'crit_c']);
assert.deepEqual(result.activeSets, [{ series: 'critical', count: 3 }]);
assert.equal(result.sets.crit, 2);
assert.equal(result.sets.critDmg, 10);
```

- [ ] **Step 2: 執行測試並確認因介面尚未存在而失敗**

Run: `node tmp/test-title-loadout-data.js`

Expected: FAIL，訊息包含 `getUnlockedTitleSlotCount is not defined` 或 `TITLE_SETS is not defined`。

- [ ] **Step 3: 新增系列與套裝定義**

在 `TITLES_DATA` 建立完成後，為現有稱號明確指定 `series`；不要依名稱在每次計算時猜測。加入：

```js
const TITLE_SETS = {
  cultivation: { name: '修仙之路', bonuses: { 2: { expBonus: 5 }, 3: { atk: 3, def: 3, hp: 3 } } },
  critical: { name: '暴擊宗師', bonuses: { 2: { crit: 2 }, 3: { critDmg: 10 } } },
  guardian: { name: '不滅守護', bonuses: { 2: { def: 4 }, 3: { dmgRed: 3 } } },
  boss_hunter: { name: '魔尊征伐', bonuses: { 2: { bossDmg: 5 }, 3: { ignoreDefense: 3 } } },
  wealth: { name: '財富之道', bonuses: { 2: { goldBonus: 6 }, 3: { luck: 3 } } },
  treasure: { name: '尋寶收藏', bonuses: { 2: { dropRate: 4 }, 3: { shardBonus: 6 } } },
  exploration: { name: '區域探索', bonuses: { 2: { expBonus: 4 }, 3: { monsterDmg: 5 } } },
  iteration: { name: '迭代輪迴', bonuses: { 2: { atk: 3, def: 3 }, 3: { hp: 5, maxAp: 5 } } },
  codex: { name: '圖鑑獵手', bonuses: { 2: { monsterDmg: 4 }, 3: { eliteDmg: 6 } } },
  zodiac: { name: '生肖仙緣', bonuses: { 2: { luck: 3 }, 3: { hpRegen: 2 } } }
};
```

未適合上述系列的活動稱號指定為 `special`，但不加入 `TITLE_SETS.special`。

- [ ] **Step 4: 實作純資料函式**

使用以下明確行為：

```js
function getUnlockedTitleSlotCount(iterationCount) {
  if ((Number(iterationCount) || 0) >= 5) return 3;
  if ((Number(iterationCount) || 0) >= 1) return 2;
  return 1;
}

function normalizeEquippedTitleSlots(titles, iterationCount) {
  const unlocked = new Set(Array.isArray(titles?.unlocked) ? titles.unlocked : []);
  const source = Array.isArray(titles?.equippedSlots)
    ? titles.equippedSlots.slice(0, 3)
    : [titles?.equipped || null, null, null];
  const allowedSlots = getUnlockedTitleSlotCount(iterationCount);
  const seen = new Set();
  return [0, 1, 2].map(index => {
    const id = source[index];
    if (index >= allowedSlots || !id || !TITLES_DATA[id] || !unlocked.has(id) || seen.has(id)) return null;
    seen.add(id);
    return id;
  });
}
```

`calculateTitleLoadoutBonuses(titleIds)` 回傳 `{ titles, sets, total, activeSets }`。合併屬性時將稱號 `dropRate` 正規化為計算層使用的 `dropBonus`，且不得修改 `TITLES_DATA`。

- [ ] **Step 5: 執行資料測試並確認通過**

Run: `node tmp/test-title-loadout-data.js`

Expected: `PASS: title loadout data and set bonuses`

- [ ] **Step 6: 提交純資料層**

```powershell
git add -- js/game.js tmp/test-title-loadout-data.js
git commit -m "feat: add title loadout and set bonus data"
```

---

### Task 2: 存檔遷移與三槽裝備操作

**Files:**
- Modify: `js/game.js:4457-4596`（稱號開關、渲染、領取與裝備流程）
- Modify: `js/game.js:4605-4640`（`migrateGameData` 稱號遷移附近）
- Create: `tmp/test-title-loadout-migration.js`

**Interfaces:**
- Consumes: Task 1 的 `getUnlockedTitleSlotCount` 與 `normalizeEquippedTitleSlots`。
- Produces: `equipTitleToSlot(titleId, slotIndex)`, `unequipTitleSlot(slotIndex)`, `setPrimaryTitle(slotIndex)`, `getEquippedTitleIds()`。

- [ ] **Step 1: 建立舊存檔與操作失敗測試**

測試案例必須涵蓋：

```js
const oldSave = {
  iteration: { count: 1 },
  titles: { unlocked: ['crit_a'], equipped: 'crit_a', progress: {} }
};
migrateTitleLoadout(oldSave);
assert.deepEqual(oldSave.titles.equippedSlots, ['crit_a', null, null]);

assert.equal(equipTitleToSlot('crit_b', 2), false); // 第 5 次迭代前第三格鎖定
assert.equal(equipTitleToSlot('crit_a', 1), false); // 禁止重複
assert.equal(equipTitleToSlot('crit_b', 1), true);
assert.deepEqual(gameState.titles.equippedSlots, ['crit_a', 'crit_b', null]);
```

- [ ] **Step 2: 執行測試並確認缺少遷移與操作函式**

Run: `node tmp/test-title-loadout-migration.js`

Expected: FAIL，訊息指出 `migrateTitleLoadout` 或 `equipTitleToSlot` 不存在。

- [ ] **Step 3: 實作存檔遷移**

新增：

```js
function migrateTitleLoadout(state) {
  if (!state.titles) state.titles = { unlocked: [], claimable: [], progress: {} };
  state.titles.equippedSlots = normalizeEquippedTitleSlots(
    state.titles,
    state.iteration?.count || 0
  );
  if (!Array.isArray(state.titles.claimable)) state.titles.claimable = [];
  if (!state.titles.progress || typeof state.titles.progress !== 'object') state.titles.progress = {};
}
```

在 `migrateGameData` 內只呼叫一次。保留 `titles.equipped`，但新程式不得再以它作為權威來源。

- [ ] **Step 4: 實作安全的三槽操作**

每個操作先驗證稱號存在、已領取、欄位索引為 `0..2`、欄位已解鎖且沒有重複。合法操作統一執行：

```js
recalculateStats();
updateUI();
updateTitlesUI();
saveGame();
```

`setPrimaryTitle(slotIndex)` 只交換 `equippedSlots[0]` 與目標欄位，不複製稱號。

- [ ] **Step 5: 將角色面板與離線獎勵改讀主稱號及三槽總和**

角色面板名稱只讀：

```js
const primaryTitleId = gameState.titles?.equippedSlots?.[0] || null;
```

離線獎勵或其他直接讀取 `titles.equipped` 的流程，改由 `calculateTitleLoadoutBonuses(getEquippedTitleIds()).total` 取得金幣與歷練加成，禁止只讀第一格。

- [ ] **Step 6: 執行遷移與既有稱號測試**

Run:

```powershell
node tmp/test-title-loadout-migration.js
node tmp/test-title-system-integrity.js
node --check js/game.js
```

Expected: 三項皆 PASS，且語法檢查無輸出。

- [ ] **Step 7: 提交存檔與操作層**

```powershell
git add -- js/game.js tmp/test-title-loadout-migration.js
git commit -m "feat: support three equipped title slots"
```

---

### Task 3: 將三稱號與套裝加成接入角色屬性

**Files:**
- Modify: `js/game.js:2111-2117`（`recalculateStats` 稱號套用點）
- Modify: `js/game.js:4595-4596`（`applyTitleBonuses`）
- Modify: `tmp/test-title-loadout-data.js`

**Interfaces:**
- Consumes: `getEquippedTitleIds()`、`calculateTitleLoadoutBonuses()`。
- Produces: 冪等的 `applyTitleBonuses()`，並更新 `gameState.titleBonuses`。

- [ ] **Step 1: 新增屬性冪等與套裝門檻測試**

建立包含完整基準屬性的角色，連續執行兩次完整重算，驗證數值相同：

```js
recalculateStats();
const first = pickStats(gameState.player);
recalculateStats();
const second = pickStats(gameState.player);
assert.deepEqual(second, first);
assert.equal(gameState.titleBonuses.activeSets[0].count, 3);
```

再卸下一個稱號並重算，確認三件效果消失、二件效果保留。

- [ ] **Step 2: 執行測試並確認現有單稱號實作失敗**

Run: `node tmp/test-title-loadout-data.js`

Expected: FAIL，實際值只包含單一 `titles.equipped` 或重算後數值增加。

- [ ] **Step 3: 重寫 `applyTitleBonuses` 為聚合套用**

核心流程：

```js
function applyTitleBonuses() {
  const result = calculateTitleLoadoutBonuses(getEquippedTitleIds());
  const bonus = result.total;
  const baseStats = getBaseStats();
  // 百分比主屬性以現有稱號規則套用，次要屬性直接加算。
  gameState.titleBonuses = result;
  applyExistingStatCaps(gameState.player);
}
```

不要在此函式讀寫 `equippedSlots`，不要把計算結果寫回稱號資料。`maxAp` 必須保留「原本滿靈氣時，提升上限後仍維持滿值」行為。

- [ ] **Step 4: 更新屬性明細來源**

在現有 `statsBreakdown` 增加：

```js
gameState.player.statsBreakdown.titles = result.titles;
gameState.player.statsBreakdown.titleSets = result.sets;
```

UI 顯示總值時可使用 `result.total`，但 hover 明細必須能區分「稱號」與「稱號套裝」。

- [ ] **Step 5: 執行稱號、迭代與語法回歸測試**

Run:

```powershell
node tmp/test-title-loadout-data.js
node tmp/test-title-loadout-migration.js
node tmp/test-title-system-integrity.js
node tmp/test-iteration-system-integrity.js
node --check js/game.js
```

Expected: 全部 PASS。

- [ ] **Step 6: 提交屬性整合**

```powershell
git add -- js/game.js tmp/test-title-loadout-data.js
git commit -m "feat: apply title set bonuses to player stats"
```

---

### Task 4: 稱號管理視窗與響應式排版

**Files:**
- Modify: `index.html:1604-1645`（稱號模態）
- Modify: `js/game.js:4457-4483`（`updateTitlesUI` 與 `renderTitles`）
- Modify: `css/game-ui.css`（稱號模態樣式區）
- Create: `tmp/test-title-loadout-ui.js`

**Interfaces:**
- Consumes: Task 2 的槽位操作函式與 Task 3 的 `gameState.titleBonuses`。
- Produces: `renderTitleLoadoutSlots()`, `renderTitleSetSummary()`, `selectTitleReplacementSlot(titleId)`。

- [ ] **Step 1: 建立 UI 契約失敗測試**

測試 `index.html` 與 CSS 必須包含：

```js
for (const id of [
  'title-loadout-slots',
  'title-bonus-summary',
  'title-set-navigation',
  'title-search-input',
  'titles-content'
]) assert(html.includes(`id="${id}"`));

assert(css.includes('.title-loadout-grid'));
assert(css.includes('@media'));
assert(css.includes('overflow-y:auto'));
```

並檢查 `js/game.js` 有三個操作入口及替換欄位選擇流程。

- [ ] **Step 2: 執行 UI 契約測試並確認失敗**

Run: `node tmp/test-title-loadout-ui.js`

Expected: FAIL，指出 `title-loadout-slots` 不存在。

- [ ] **Step 3: 重構稱號模態 HTML**

建立以下未巢狀卡片的結構：

```html
<section id="title-loadout-slots" class="title-loadout-grid"></section>
<aside id="title-bonus-summary" class="title-loadout-summary"></aside>
<nav id="title-set-navigation" class="title-series-nav"></nav>
<input id="title-search-input" type="search" placeholder="搜尋稱號">
<section id="titles-content" class="title-catalog-grid"></section>
```

保留原本分類頁籤及關閉按鈕。模態內容區使用單一垂直捲動容器，關閉按鈕不得覆蓋列表。

- [ ] **Step 4: 實作三槽、總覽與列表渲染**

槽位顯示：欄位名稱、稱號名稱、主要加成、鎖定條件及主稱號標記。列表顯示：名稱、中文品階、系列、取得條件、屬性與單一主要按鈕。

搜尋使用標題與取得說明的本地字串篩選：

```js
const query = document.getElementById('title-search-input').value.trim().toLowerCase();
const visible = titles.filter(title => `${title.name} ${title.howToGet}`.toLowerCase().includes(query));
```

三格已滿時顯示小型欄位選擇模態，不使用瀏覽器 `prompt`。

- [ ] **Step 5: 加入穩定且響應式的 CSS**

桌機三欄、平板兩欄、手機一欄。固定控制尺寸並允許名稱換行：

```css
.title-loadout-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px; }
.title-catalog-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:10px; }
.titles-modal-scroll { overflow-y:auto; overflow-x:hidden; min-height:0; }
.title-name { overflow-wrap:anywhere; }
@media (max-width:900px) { .title-catalog-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
@media (max-width:600px) { .title-loadout-grid,.title-catalog-grid { grid-template-columns:1fr; } }
```

- [ ] **Step 6: 執行 UI 與所有稱號回歸測試**

Run:

```powershell
node tmp/test-title-loadout-ui.js
node tmp/test-title-loadout-data.js
node tmp/test-title-loadout-migration.js
node tmp/test-title-system-integrity.js
node --check js/game.js
```

Expected: 全部 PASS。

- [ ] **Step 7: 啟動伺服器並進行桌機與手機視覺驗證**

Run: `powershell -ExecutionPolicy Bypass -File .\start_server.ps1`（若專案沒有此腳本，使用既有 `start_server.bat`）。

在 `http://localhost:8321/index.html` 驗證 `1440x900`、`1024x768`、`390x844`：

- 三槽不改變視窗寬度。
- 鎖定條件完整可讀。
- 中文長名稱不裁切。
- 稱號列表與模態可完整捲動。
- 關閉後可再次開啟。
- 三格全滿時替換欄位模態可正常操作。

- [ ] **Step 8: 提交稱號介面**

```powershell
git add -- index.html css/game-ui.css js/game.js tmp/test-title-loadout-ui.js
git commit -m "feat: redesign title management loadout"
```

---

### Task 5: 最終完整性與存檔回歸

**Files:**
- Modify: `tmp/test-title-loadout-data.js`
- Modify: `tmp/test-title-loadout-migration.js`
- Modify: `tmp/test-title-loadout-ui.js`
- Modify: `index.html:1365-1388`（遊戲說明稱號章節）

**Interfaces:**
- Consumes: 前四個 Task 的完整功能。
- Produces: 可重複執行的稱號系統驗收套件與更新後遊戲說明。

- [ ] **Step 1: 補齊端到端狀態情境測試**

建立一個由舊存檔開始的情境：遷移單稱號、完成第 1 次迭代、裝備第二個同系列稱號、取得二件效果、完成第 5 次迭代、裝備第三個稱號、取得三件效果、卸下一件並退回二件效果，最後序列化與重新載入後結果相同。

- [ ] **Step 2: 更新遊戲內稱號說明**

說明必須明確列出：三槽解鎖條件、主稱號規則、同系列二件與三件效果，以及迭代保留稱號。移除「只能裝備一個稱號」或同義舊文案。

- [ ] **Step 3: 執行最終測試集合**

Run:

```powershell
node --check js/game.js
node tmp/test-title-loadout-data.js
node tmp/test-title-loadout-migration.js
node tmp/test-title-loadout-ui.js
node tmp/test-title-system-integrity.js
node tmp/test-iteration-system-integrity.js
git diff --check
```

Expected: 所有 Node 測試 PASS；`git diff --check` 不得出現本次修改行的空白錯誤。

- [ ] **Step 4: 最終桌機與手機冒煙測試**

確認新遊戲、載入舊存檔、稱號領取、三槽裝備、主稱號交換、套裝啟閉、模態重開及存檔重新整理後狀態保持。

- [ ] **Step 5: 提交說明與驗收測試**

```powershell
git add -- index.html tmp/test-title-loadout-data.js tmp/test-title-loadout-migration.js tmp/test-title-loadout-ui.js
git commit -m "test: cover title loadout and set system"
```
