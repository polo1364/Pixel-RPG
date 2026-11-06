# 每日委託驗收

日期：2026-09-28。本批只接入既有每日任務；不是九職業故事引擎，也不代表階段 6 或副本玩法全部完成。

## 操作與原規則

入口：行旅選單 → 行程與記錄 → 每日委託。

- 專屬告示板、五件委託、交付印記與加賞帳頁；翡翠／紙本配色保持一致。桌機兩欄、手機直向單欄，手機加賞明細預設收合。方向鍵／Enter 可操作狀態、委託動作與確認；Tab 可到加賞展開按鈕，Esc 返回地圖。
- 保留原 41 種任務池與 getQuestEligibility 判定，每天抽取 5 件不同委託、3 次更新。更新仍可能抽回同一委託，不改機率或任務篩選規則。
- 全部／待接取／進行中／可領獎／已交付五種篩選。原接取前累計進度保持不變；領獎須已接取、已達目標且未領過。
- 單件報酬使用原 claimQuestReward；第三件自動加 200 靈石、3 碎片，第五件自動加 500 靈石、10 碎片、500 歷練。歷練升級與稱號判斷沿用原流程。
- 更新前告知消耗 1 次與清除該件進度。已接取／交付不能更新；沒有新增付費刷新。貨幣／歷練報酬不佔背包，滿包照常領取。
- 新介面每次操作暫緩原函式的內部存檔，最後完整保存一次；失敗回復 gameState 快照。戰鬥／結算中禁止開啟或操作。

## 修復與相容性

1. 原 claimQuestReward 遺漏 checkQuestMilestones，第三／五件沒有自動加賞。先以核心測試重現第三件少發，再接回原函式。
2. 當日舊存檔已有三件／五件完成但旗標未領，開啟新頁面時保存並補發一次；失敗回復旗標及資源。前幾日的遺失報酬不追溯，原檔沒有足夠日期與獎勵歷史。
3. 原每日重置僅在開舊任務視窗時檢查。現於進度事件、接取、更新與領獎前核對當地日期；畫面開著跨午夜也會刷新，回到視窗時再次核對。舊確認的日期不符就取消操作，累計完成數保留。
4. 原直接呼叫 refreshQuest 可替換已接取／已完成委託，與原介面限制矛盾；核心補上同樣限制。
5. 無新存檔格式或命名空間，仍用 pixel_rpg_game_save 九職業隔離。每日資料保留在原 dailyQuests 欄位。舊檔未提供 refreshCount 時，沿用原介面補為 3 的規則。

## 本次實際驗證

所有瀏覽器測試均建立新的 Playwright context，使用測試角色，沒有讀寫玩家使用中的瀏覽器存檔。手機為尺寸／觸控模擬，並非實體手機測試。

### 程式與靜態

- `node tests/test-pixel-daily-core.cjs`：26 項通過；第三／五件加賞、重複領取、接取、更新限制、三次額度、進度跨日、前一天領獎、累計完成保留。
- `node tests/test-pixel-save-slots.cjs`：38 項通過。
- 既有四項：`tmp/test-region-world-system.js`、`tmp/test-region-expedition-progress.js`、`tmp/test-region-world-save-migration.js`、`tmp/test-combat-turn-runtime.js` 全部通過。
- `node --check`：game.js、pixel-journey.js、pixel-daily.js 通過。

### 瀏覽器操作

- `tests/test-pixel-daily.cjs`：87 項，桌機 1440×900、手機直向 390×844、手機橫向 844×390。接取、接取前進度、確認取消、失敗還原、重試與連點只付一次；原五件報酬與兩次加賞、滿包領獎、升級、重載、刷新失敗／三次用盡、資格理由、過期確認、方向鍵／Enter／觸控、布局無橫向溢出，舊 UI 未開啟。
- `tests/test-pixel-daily-safety.cjs`：30 項。匯入九職業隔離角色、逐個切換及領獎、匯出／重匯入；真實地圖移動隨機遇敵及勝利進度一次、讀檔不重算、戰鬥阻擋；原卡牌取得累計委託；當日舊檔漏領加賞存檔失敗／補發一次；開著告示板跨午夜自動重置。
- 回歸 `tests/test-pixel-codex.cjs`：121 項通過。
- 回歸 `tests/test-pixel-journey-safety.cjs`：28 項通過。
- 上述瀏覽器合計 266 項，結果 JSON 的 errors 皆為空。

證據：`tmp/daily-qa/results.json`、`safety-results.json`；回歸另在 `tmp/codex-qa/results.json`、`tmp/native-journey-qa/safety-results.json`。

### HTTP 與畫面

- 重用專案現有 8322 服務，不啟停其他服務。index、30 個 Pixel JS/CSS 及 game.js 共 32 個資源 HTTP 200，下載內容與目前磁碟完全一致；版本為 daily-20260928a。
- 狀態與 SHA256：`tmp/daily-qa/http-results.json`。
- 已人工檢視桌機、手機直／橫向截圖：`tmp/daily-qa/desktop-daily.png`、`portrait-daily.png`、`landscape-daily.png`。長清單使用頁面內垂直捲動；手機加賞可展開。

## 限制與下一批

- 41 種委託定義全部保留，不表示每種任務的來源玩法已接入。副本與無盡塔仍依後續階段實作；相關委託明示尚待接入，可於未接取時使用更新額度。靈獸「餵養」沿用既有獲得經驗時的事件，沒有新增食物或手動餵食價格。
- 盤點既有來源：無盡塔兩項 endless_floors 目前未找到遊戲 JS 的進度事件呼叫，列為高階挑戰階段修復項目；本批不替它模擬通關或改完成門檻。
- 測試以隔離狀態設置完成目標驗證獎勵，另有一場實際地圖遇敵／勝利及一次真實卡牌取得事件。未宣稱自然完成全部 41 種委託；存檔失敗以寫入前拋錯模擬，未模擬系統斷電。
- 沒有修改 Idle-RPG、玩家存檔，沒有 commit、push 或部署。
- 下一批：成就與稱號操作頁。等待使用者驗收後再進行；職業故事、成長與高階挑戰依對照表保持待辦。

## 修改範圍

新增 `js/pixel-daily.js`、`css/pixel-daily.css`、三份 `tests/test-pixel-daily*.cjs` 及本文件。更新 `js/game.js`、`js/pixel-journey.js`、`js/pixel-world-view.js`、`index.html`、`README.md`、`docs/PHASE1_FEATURE_MATRIX.md`。

既有檔本批起始備份尾碼 `.bak.20260928-214500-750`；備份與 tmp 證據保持忽略，不提交。
