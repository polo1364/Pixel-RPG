# 成就與稱號驗收

日期：2026-09-28。收藏與養成第六批。只完成原成就／稱號的操作與記錄介面，不代表故事、套裝兌換、高階挑戰或全遊戲完成。

## 可操作成果

入口：行旅選單 → 行程與記錄 → 成就紀錄／稱號整備。兩頁可互相切換。

- 成就紀錄：原 156 個稱號目標，以旅程帳冊呈現原取得條件、進度、效果與待領／已領狀態。領取只取得稱號；沒有自行加上靈石或其他獎勵。獲得後須佩戴才有加成。
- 原 gameState.achievements 中的「無盡征途」另以摺頁記錄，包含 11 件套裝名稱、目前件數及已達成旗標。原兌換流程集齊後自動給 100,000 靈石與 50 可用迭代點數；新頁面不呼叫獎勵函式、不重新領取。其他未知舊成就 ID 保留並顯示歷史筆數。
- 稱號整備：主稱號與兩格副稱號；迭代 0／1／5 次開放一／二／三格。可指定任何已開放槽位、替換、卸下，以及和主欄交換。替換前清楚顯示原稱號仍保留名錄，不增加取得或裝備門檻。
- 十套系列顯示目前件數、兩件／三件門檻、已生效／未生效、本體與系列合計。沿用 calculateTitleLoadoutBonuses 及 recalculateStats；最終屬性仍遵守原上限。
- 兩頁皆支援分類、系列、全部／可領取／已獲得／未獲得／已裝備及名稱／取得方式搜尋。圖鑑分類整合原 codex_* 類別。
- 保持翡翠／紙本配色。成就採進度帳冊；稱號採佩印架與名錄，未套用背包／商店版型。手機可垂直捲動，系列明細可展開。方向鍵／Enter 操作分頁、名錄、欄位與確認，搜尋與下拉選單保留原生鍵盤行為。
- 地圖角色資訊顯示主稱號；原自動成就觸發時使用地圖內的通知樣式。

## 正確性與相容性

- 開啟頁面沿用 migrateTitleLoadout 與 checkTitleUnlocks 檢查舊資料及漏掉的待領資格；沒有繞過原條件。
- 操作經原 claimTitle、equipTitleToSlot、unequipTitleSlot、setPrimaryTitle；同步操作內的重複 saveGame 暫緩，最後完整保存一次。失敗回復角色、稱號、欄位、能力及系列效果。戰鬥／結算中禁止操作。
- 新版怪物圖鑑使用區域 ID，原稱號以名稱直接查詢，導致擊殺進度為零。隔離瀏覽器先重現，再接上現有 resolveMonsterCodexKey；涵蓋目前 ID、目前名稱、舊名稱與奇遇魔尊。新版進度／判定與舊 getTitleProgress 顯示共用修正，門檻不變。
- 初次通知驗證發現地圖模式會隱藏 body 的其他直接子節點；通知改掛到 pixel-world 內，不放寬全域隱藏規則。
- 仍使用 pixel_rpg_game_save 九角色欄位。沒有新增存檔格式、重置玩家進度，或把成就獎勵改為二次領取。

## 本次驗證

### 程式／靜態

- `node tests/test-pixel-honors-core.cjs`：8 項通過（妖獸 ID／名稱／舊名／奇遇／缺資料相容）。
- 原 `tmp/test-title-loadout-data.js`、`tmp/test-title-loadout-ui.js`、`tmp/test-title-loadout-offline.js`、`tmp/test-title-system-integrity.js`、`tmp/test-dynamic-region-title-count.js` 通過。
- `node tests/test-pixel-save-slots.cjs`：38 項通過。
- 既有四項 `tmp/test-region-world-system.js`、`tmp/test-region-expedition-progress.js`、`tmp/test-region-world-save-migration.js`、`tmp/test-combat-turn-runtime.js` 全部通過。
- game.js、pixel-honors.js、pixel-journey.js、pixel-world-view.js、pixel-battle.js 語法檢查通過。
- **既有測試環境失敗**：修改前 `node tmp/test-title-loadout-migration.js` 就出現 `ReferenceError: normalizeExploreEventCooldown is not defined`，位於其 VM 執行的 migrateGameData。此舊測試未提供目前需要的函式，本批未修改它、不列通過；改以本次真實瀏覽器匯入舊單稱號存檔驗證遷移。

### 瀏覽器操作

所有測試使用 Playwright 新 context 與隔離角色，沒有讀寫玩家目前的瀏覽器存檔。手機為尺寸及觸控模擬，非實體手機。

- `tests/test-pixel-honors.cjs`：105 項，1440×900、390×844、844×390。156 項目錄、搜尋／分類／持有篩選、資格、取消、存檔失敗回復、領取重試與連點不重複；原迭代槽位條件、指定槽／替換／卸下／主欄交換、角色實際攻擊變化、二件／三件系列加成、地圖主稱號、讀檔保持、方向鍵／Enter／觸控與無橫向溢出；舊視窗及瀏覽器確認未開啟。
- `tests/test-pixel-honors-safety.cjs`：32 項。九職業匯入／切換／逐一領取裝備、資料隔離、匯出／重匯入；舊單稱號遷移和未知成就記錄保留；真實地圖移動遇敵／勝利達標、戰鬥阻擋兩頁；原自動成就回呼連續兩次只給一份獎勵、原生通知可見、記錄頁與重載不重發；裝備動態圖鑑門檻及妖獸稱號進度。
- 回歸：`tests/test-pixel-daily.cjs` 87 項、`tests/test-pixel-journey-safety.cjs` 28 項、`tests/test-pixel-codex.cjs` 121 項。
- 本批上述瀏覽器合計 373 項，errors 均為空。結果分別在 `tmp/honors-qa/results.json`、`safety-results.json`、`tmp/daily-qa/results.json`、`tmp/native-journey-qa/safety-results.json`、`tmp/codex-qa/results.json`。

### HTTP／畫面

- 重用現有 8322 專案服務。index、32 個 Pixel JS/CSS 與 game.js 共 34 個資源 HTTP 200，內容逐一與磁碟相同；版本 honors-20260928a。
- `tmp/honors-qa/http-results.json` 保存狀態及 SHA256。
- 截圖：`tmp/honors-qa/{desktop,portrait,landscape}-{titles,achievements,title-effects}.png`。已檢視桌機／手機直向稱號及手機橫向成就畫面；長內容以頁內捲動查閱。

## 邊界與下一批

- 高階槽位和系列用隔離角色設置迭代次數及達成統計測試，並非自然遊玩五次迭代。另有一場真實地圖遇敵／勝利達成擊殺目標，測試角色使用強化裝備加快事件驗證。
- 自動成就以原完成檢查函式驗證單次發獎，沒有宣稱新介面已接入 11 件套裝兌換。未宣稱自然完成全部 156 項條件，尤其高階挑戰與日期活動。
- 存檔失敗以寫入前拋錯模擬，未模擬斷電或跨瀏覽器同時寫入。稱號合計不代表突破原屬性上限。
- 未修改 Idle-RPG，未 commit、push 或部署。
- 等待使用者驗收；下一批為裝備工坊：強化、重鑄、鎖詞條及分解。故事任務、高階挑戰與其他未接入系統仍依功能對照表保持待辦。

## 檔案

新增 pixel-honors.js、pixel-honors.css、三份 test-pixel-honors*.cjs 及本報告。更新 game.js、pixel-journey.js、pixel-world-view.js、pixel-battle.js、index.html、README.md、PHASE1_FEATURE_MATRIX.md。

既有檔起始備份尾碼 `.bak.20260928-220004-182`。後續修改另做備份，備份與 tmp 證據不提交。
