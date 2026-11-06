# 行旅日誌驗收 — 2026-09-30

## 本批成果

- 地圖 → 行旅選單 → 行程與記錄 → 行旅日誌。
- 依現有玉色／紙色介面設計記事清單，最新紀錄在前、每則顯示原時間與類型。桌機雙欄呈現時間／內容，手機直向改上下排列，窄橫向可捲動。
- 原五個分類（全部、戰鬥、技能、掉落、系統）依原 `data-log-type` 精確比對；其餘實際出現的類型加入下拉選單，不合併或丟棄分類。例如「攻擊」仍是其他類型，不默改為「戰鬥」。
- 使用 MutationObserver 接收原日誌更新；僅在此頁開啟時監聽，關閉或切頁即停止。新訊息到達不重建整個頁面或移除操作焦點。
- 原生日誌不受舊日誌篩選的 hidden 樣式影響，也不改舊介面的篩選選項。內容以純文字呈現，不複製舊日誌 HTML、樣式或事件。
- 清除前提供頁內確認，初始焦點放在「保留紀錄」；說明會清除所有分類中已顯示的標準日誌。空清單不能重複清除。方向鍵移動按鈕焦點，Enter 操作，下拉選單沿用瀏覽器鍵盤操作；Esc 返回地圖。

## 沿用規則與邊界

- 原 `displayLog()` 保留最近 200 則標準日誌。新介面直接讀取同一來源，沒有另一份日誌資料庫，不改保存上限、不持久化、不新增存檔欄位。
- `addLog()` 的部分類型經過每 500ms 輸出佇列；佇列清空時可能執行 `battleEndCallback`。新頁清除只呼叫原 `clearBattleLog({confirmed:true})`，不清空 `logQueue`、不改計時器、不解除戰鬥旗標或執行結算。待輸出訊息仍會陸續出現。
- `game.js` 本批只替清除函式增加已在原生頁面確認的選項。舊入口不帶選項時，仍需瀏覽器確認，取消仍不清除；清除後仍由原 `addLog` 寫入一次系統回執。
- 戰鬥／結算中禁止開啟本頁與執行新頁清除。既有戰鬥畫面中的即時訊息維持原行為。
- 無盡塔的 `#endless-battle-log` 是獨立來源，不在此標準日誌頁中，也不被清除；本批沒有改寫或額外整合塔內日誌。
- 清除日誌無法復原，但不影響角色資料、物品、任務、獎勵或存檔。頁面重新整理後從當次執行重新記錄；既有九欄切換本來透過重新載入切換。

## 本次證據

### 靜態與回歸

- `node --check js/game.js`、`js/pixel-journal.js`、`js/pixel-journey.js`、`js/pixel-world-view.js` 通過。
- 既有四項回歸通過：`tmp/test-region-world-system.js`、`tmp/test-region-expedition-progress.js`、`tmp/test-region-world-save-migration.js`、`tmp/test-combat-turn-runtime.js`。
- 功能矩陣與 `PHASE1_ENTRY_INVENTORY.json` 對應列同步；只更新本批狀態。

### 8322 HTTP

- `python tools/serve.py --no-browser` 已成功在 8322 啟動本專案伺服器。
- index、game、journal JS／CSS、journey、world-view 共六檔 HTTP 200，回傳 SHA-256 與本地檔案相同。

### 實際瀏覽器

- `tests/test-pixel-journal.cjs`：75 項通過、HTTP 六檔通過、零 pageerror；紀錄在 `tmp/journal-qa/results.json`。
- 使用隔離 Chromium context，桌機 1440×900、手機直向 390×844、橫向 844×390；手機為瀏覽器模擬，未宣稱實體手機操作。
- 三種尺寸均經創角與實際選單操作：鍵盤分類、停止移動、即時新增類型、取消清除、確認／連點清除、關閉監聽、重新開頁及重新載入；無橫向溢出、沒有套用舊版縮放。
- 三種尺寸清除前後比較完整 `gameState` 與真實 localStorage 儲存字串均一致。測試先同步原資源恢復時間，避免將背景恢復的時間戳變動誤判為清除副作用。
- 桌機額外驗證原 200 則上限、空篩選／空清單、純文字呈現、舊確認取消、戰鬥禁用、待輸出佇列與完成回呼保留；回呼只執行一次。
- 桌機以隔離測試角色實際走路隨機遇敵；沿用測試 helper 將攻防提高至 1e9 並補滿氣血以加速完成原勝利流程，返回後從日誌讀到勝利類型。此項只驗證日誌接線，未驗證自然新角色戰力或平衡；沒有另呼叫獎勵或新增結算。
- 初次固定資料測試遇到 `portrait ignores legacy hidden filter` 失敗：來源診斷確認是創角「遊戲已存檔」訊息仍在原佇列，稍後才加入。改為等待佇列自然結束後建立固定測試資料，未刪除生產佇列或修改原排程。

畫面：`tmp/journal-qa/desktop-journal.png`、`portrait-journal.png`、`landscape-journal.png`、三尺寸 `*-confirm.png`、`desktop-battle-journal.png`。

## 修改檔案

- 新增 `js/pixel-journal.js`、`css/pixel-journal.css`、`tests/test-pixel-journal.cjs`、本驗收文件。
- 局部更新 `js/game.js`、`js/pixel-journey.js`、`js/pixel-world-view.js`、`index.html`。
- 更新 README、AGENTS、功能矩陣及 ENTRY_INVENTORY。
- 修改前備份時間記於 `tmp/journal-backup.txt`；檔案差異記於 `tmp/journal-qa/batch-diff.txt`。

## 未完成項目

這是階段 8 的日誌批次，不是全功能收尾完成。完整操作說明、音效控制、駐地修行、獨立塔日誌專項，以及各系統先前列出的缺陷仍需後續處理。下一批先整理並接入適合地圖操作的完整說明，等待本批驗收。

全程僅操作 Pixel-RPG；未修改玩家瀏覽器存檔或 Idle-RPG，未 commit、push 或部署。
