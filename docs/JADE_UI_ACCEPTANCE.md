# 原生介面分工與畫面驗收（2026-09-28）

本批接續野外隨機遭遇，重新設計目前已接入的操作介面。共用翠綠、米紙與方形邊框，但各功能有自己的內容結構；不把原有視窗搬進新面板。

本批修改／新增：`index.html`、`css/pixel-theme.css`、`js/pixel-journey.js`、`js/pixel-world-view.js`、`js/pixel-battle.js`、`js/pixel-slots-ui.js`、`assets/pixel-ui/jade-battle-stage.png`、`tests/test-pixel-jade-ui.cjs`、`tests/test-pixel-journey-safety.cjs`、`README.md`、本文件與 `docs/PHASE1_ENTRY_INVENTORY.json`。畫面預覽在 `tmp/jade-ui-qa/preview.html`，HTTP 與測試結果彙整在 `tmp/jade-ui-qa/verification-summary.json`。

## 本批成果

| 功能 | 操作布局 | 保留流程 |
|---|---|---|
| 地圖 | 全幅地圖、浮動角色氣血／體力、地點牌、小地圖、圖示入口 | 行走、互動、切圖、停止輸入 |
| 背包 | 分類、容量條、物品格、堆疊數量、品質色標、物品檢視 | 使用、裝備比較、出售確認；方向鍵上下按欄數移動 |
| 屬性 | 角色名錄與立繪、六項核心能力、可展開的攻擊／抗性／成長數值、現有效果來源 | 讀取既有角色數值及職業／套裝／元素效果；不重算一份數值 |
| 裝備 | 角色居中，十個裝備部位環繞，右側部位詳情與替換清單 | 原穿脫、主副手與容量限制 |
| 商店 | 藥師招牌、商品貨架、分類、獨立購買明細 | 原單價、限購、數量、資源不足與確認流程 |
| 出生技能 | 三式技能卷頁、主動／被動、原冷卻與效果、靈籙重置 | 原重置成功率、消耗與唯一性規則 |
| 角色名冊 | 九職業肖像、目前角色／已建立／空欄狀態、分開的備份操作區 | 原九欄隔離、切換及匯入匯出／恢復 |
| 行旅選單／世界總覽 | 功能導覽、分類與圖示；世界圖另有地標選取與區域詳情 | 原地圖解鎖條件與入口 |
| NPC 對話 | 場景底部的角色立繪、對話及選項 | 原方向鍵選項與 NPC 身分 |
| 收穫紀錄／戰鬥 | 收穫清單；戰鬥另有像素場景、敵人展示、角色狀態、戰報與結算操作 | 原隨機遇敵、戰鬥計算及單次獎勵結算 |

戰鬥背景由內建 imagegen 產生，接入 `assets/pixel-ui/jade-battle-stage.png`；敵人、物品和 NPC 延用現有素材。背景無文字，介面文字由 HTML 繪製。怪物與物品素材仍含原有繪畫風格，未宣稱全部素材已轉為像素圖。

## 追加：全寬背包與商店（2026-09-28）

移除空白時常駐的右側說明，物品格與商品貨架使用全寬。選取物品後切到詳情／購買明細，以「返回清單」回到列表；使用、裝備、出售、數量與確認購買沿用原流程。維持翠綠、米紙與方框風格。手機商品卡增加高度，確保名稱和價格留在卡片內。

追加驗證：`test-pixel-jade-ui.cjs` 82 項、`test-pixel-journey.cjs` 46 項通過；前者覆蓋桌機與手機直／橫向，後者覆蓋基本物品與交易操作。最新畫面在原預覽頁，完整本次證據見 [房屋與自動切圖驗收](BUILDINGS_ACCEPTANCE.md)。下面表格保留先前介面改版的歷史結果，不視為本次全部重跑。

## 先前介面改版驗證

### 檔案與自動回歸

- `node --check`：`pixel-journey.js`、`pixel-world-view.js`、`pixel-slots-ui.js`、`pixel-battle.js` 均通過。
- 四項既有回歸：`test-region-world-system.js`、`test-region-expedition-progress.js`、`test-region-world-save-migration.js`、`test-combat-turn-runtime.js` 均通過。
- `python tests/test-serve.py`：6 項通過。
- 功能盤點重新產生：66 個來源、45 個原視窗、474 個事件入口；盤點數量不代表全部完成原生介面接入。

### 8322 HTTP

- `python tools/serve.py --no-browser` 確認重用本專案既有服務。
- `index.html`、`css/pixel-theme.css`、`js/pixel-journey.js`、`js/pixel-battle.js`、戰鬥背景 PNG 均 HTTP 200。
- 未關閉其他服務，未操作 Idle-RPG。

### 實際 Chromium 操作

新建隔離 browser context；桌機 1440×900、手機直向 390×844、手機橫向 844×390。手機為瀏覽器觸控模擬，非實體手機。

| 測試 | 結果 | 證據 |
|---|---|---|
| `tests/test-pixel-jade-ui.cjs` | 67 項通過 | `tmp/jade-ui-qa/results.json` 及三種尺寸截圖 |
| `tests/test-pixel-journey.cjs` | 46 項通過 | `tmp/native-journey-qa/results.json` |
| `tests/test-pixel-journey-safety.cjs` | 28 項通過 | `tmp/native-journey-qa/safety-results.json` |
| `tests/test-pixel-ui-art.cjs` | 121 項通過 | `tmp/ui-art-qa/results.json` |
| `tests/test-pixel-phase2-layout.cjs` | 43 項通過 | `tmp/phase2-qa/layout-results.json` 及畫面 |
| `tests/test-pixel-phase2-recovery.cjs` | 10 項通過 | `tmp/phase2-qa/recovery-results.json` |
| `tests/test-pixel-battle.cjs` | 36 項通過 | `tmp/battle-qa/results.json` |

主流程包含真實 UI 創角、開禮包、穿脫、購買與連點、技能重置、存檔失敗／恢復，以及方向鍵行走觸發戰鬥。NPC 路徑測試以鍵盤走到村民，再互動。所有測試存檔只存在隔離 context。

視覺檢查後修正：手機 HUD 與小地圖重疊、橫向商品區太小、裝備選取文字對比、手機操作後的返回清單按鈕。截圖等待素材解碼，避免載入瞬間出現空白圖框。

新 UI 測試曾假設隨機禮包一定超過一排，出現 `desktop starter inventory spans rows` 斷言失敗；已改為依實際物品數驗證焦點移動／循環，未修改禮包機率。`tmp/jade-ui-qa/failure.json` 保留該調試紀錄；最終以 `results.json` 及以上成功重跑為準。

滿包測試另發現既有測試把容量改為 1 格，但原本 `applyTreasureStats` 會將容量恢復至少 50 格，造成計時相依的斷言失敗。本批只將安全測試改為用隔離佔位物品填滿 50 格，驗證後移除佔位物品；未更動正式容量規則。

## 分階段邊界

- 本批為目前原生頁面的設計與操作修正，沒有增加 NPC 任務、九線劇情、副本玩法或新的經濟規則。
- 未接入的強化／製作、修行、隨從、靈獸、卡牌、任務、成就、稱號與高階挑戰，仍依原階段接入；屆時分別採材料配方、修行進程、培養隊伍、收藏圖鑑、任務紀錄或挑戰選擇等對應布局，不能套背包／屬性模板充數。
- 創角與技能選擇原先已有各自專屬頁，本批未重做其流程。
- 保留 `pixel_rpg_game_save` 與所有既有資料；無 commit、push、部署。
