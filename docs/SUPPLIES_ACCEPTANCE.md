# 補給設定接入驗收 — 2026-09-30

本批為階段 8 的第一組便利功能收尾；不代表階段 8 或全功能驗收全部完成。

## 可操作成果

- 地圖 → 行旅選單 → 隨身整備 → 補給設定。
- 玉色標頭、紙色藥匣配置：氣血快照、自動喝藥開關、30／40／50／60／70% 門檻、生命藥存量與既有藥品圖片。窄螢幕上下排列；橫向畫面可捲動。
- 使用方向鍵移動焦點，Enter 操作，Esc 返回地圖。開頁清除移動輸入，戰鬥／結算期間禁止開頁及保存。
- 編輯先留在草稿，按「保存補給設定」才生效。離頁捨棄未保存變更；「還原未保存變更」恢復已存設定。可直接開啟原生行囊、補給交易。
- 頁面氣血與藥量是開頁／操作時快照，沒有另加持續輪詢。原自然恢復、非戰鬥自動喝藥時間流程仍運作。

## 原規則與資料相容

- 實際 `tryAutoPotion()` 目前轉呼叫 `autoUsePotion()`：依 `autoPotionConfig.enabled/threshold` 判斷，氣血**低於**門檻才喝，選原計算中回復量最高的一種，兩秒冷卻。
- 生命藥範圍沿用 `getAvailableHPPotions()`；混合氣血／體力藥不列入自動規則，仍可從行囊手動使用。不新增自動採購、費用或藥效。
- 舊檔已有 `autoPotionConfig` 但缺少 `enabled` 時顯示關閉，與原引擎一致；整個設定物件缺失時由原 loader 初始化為開啟。55% 等有效自訂門檻保留於選項，未被默改。
- 原 `setAutoPotion(potionName)` 已是空函式，`_oldTryAutoPotion()` 是停用路徑。因此功能表的「指定藥品」是歷史入口缺項，這批未自行恢復舊玩法；保留 `selectedPotionId`、`potionName` 等舊資料。
- 新頁保存時同步 `autoPotionConfig.threshold` 與 `autoPotionThreshold`，避免既有讀檔優先讀舊欄位而將新門檻覆蓋。未改寫原載入流程；過去已不一致的舊檔仍按原欄位優先順序載入，可在新頁重新設定。
- 使用既有 `persistGameSnapshot` 與九欄儲存；失敗還原完整 `gameState`，顯示錯誤且保留草稿供重試。保存不額外立即呼叫用藥。
- 未修改 `game.js` 戰鬥／藥效、未更動存檔格式。未使用玩家瀏覽器資料，未改 Idle-RPG、未 commit／push／部署。

## 本次驗證

### 程式／隔離儲存檢查

- `node --check`：pixel-supplies、pixel-journey、pixel-world-view 三檔通過。
- `node tests/test-pixel-supplies-save.cjs`：22 項通過。九職業補給設定各自保存、舊檔備份、匯入九欄、寫入失敗保留原資料。
- `node tests/test-pixel-save-slots.cjs`：38 項通過。
- `node tests/test-pixel-world.js`：4029 項通過，130 地圖／難度定義及無盡變體。
- 既有四項回歸皆通過：`tmp/test-region-world-system.js`、`tmp/test-region-expedition-progress.js`、`tmp/test-region-world-save-migration.js`、`tmp/test-combat-turn-runtime.js`。

### 8322 HTTP

- `python tools/serve.py --no-browser` 確認埠上既有服務為此 Pixel-RPG 專案，重用服務，沒有終止其他程序。
- 瀏覽器測試對 index、supplies JS／CSS、journey JS、world-view JS 共五檔檢查 HTTP 200，且回傳 SHA-256 與磁碟檔一致。

### 實際 Chromium 操作

- `tests/test-pixel-supplies.cjs`：81 項通過、零 pageerror；紀錄 `tmp/supplies-qa/results.json`。
- 每次使用新的隔離 context：1440×900 桌機、390×844 手機直向、844×390 手機橫向。手機為 Chromium 裝置模擬，不宣稱實體手機驗證。
- 實際創角 → 地圖選單 → 補給設定；鍵盤選擇、停止移動、空藥匣、藥品素材載入、保存／重讀、開關持久化、行囊及商店連結均通過；無水平溢出或舊版縮放。
- 桌機注入存檔失敗，核對完整記憶體狀態與存檔字串均未改變；重試與連點無額外用藥。
- 呼叫原喝藥引擎驗證等於門檻不喝、低於門檻選最大回復藥、滿血上限、兩秒冷卻、冷卻後可再喝、無藥／只有混合藥不扣資源。
- 桌機額外以隔離角色實際走路隨機遇敵，確認原喝藥流程被呼叫並消耗原有藥品；未聲稱本批重跑所有職業戰鬥。
- 圖片解碼與繪製完成後取得截圖；最初測試過早截圖導致圖像尚未繪出，修正等候後已檢視桌機及直／橫向成果。

畫面：`tmp/supplies-qa/desktop-supplies.png`、`portrait-supplies.png`、`portrait-stock.png`、`landscape-supplies.png`、`landscape-stock.png`、`desktop-live-battle.png`。

## 功能對照盤點與下一批

| 項目 | 本次判定 | 後續 |
|---|---|---|
| 自動喝藥 | 原生設定接入並驗證 | 指定藥品停用現況如上，不新增另一套用藥規則 |
| 日誌篩選／清除 | 仍只有原完整篩選與清除入口；新戰鬥已有訊息 | 下一批接入原生行旅日誌，保留類型與清除語意 |
| 完整說明與快捷鍵 | 地圖按鍵已接入，完整說明仍待核對 | 後續便利功能批次 |
| 音效／演出 | 原音效與演出模組保留，尚未完成新頁控制驗收 | 後續便利功能批次 |
| 放置探索／駐地修行 | `startAutoExplore` 會拒絕地圖模式，目前不能算接入 | 另批處理互斥、返回與結算 |
| 裝備品質／元素／套裝效果總覽 | 新屬性頁已有來源摘要，矩陣仍待接入的文字可能過時 | 需專項核對所有操作，這批不直接改為全通過 |
| 原系統缺陷 | 商店限購重複計數、生肖價格、擴充效果與材料來源等仍列於既有驗收文件 | 分批定位與修復，不自行改價格、機率或解鎖條件 |

等待本批驗收，再進行行旅日誌與篩選／清除。
