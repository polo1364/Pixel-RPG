# 地圖文字清晰度與讀檔轉場修正（2026-09-28）

## 範圍與根因

- 地圖畫布在桌機以 1.2 倍顯示，NPC／入口文字原先一起畫在低解析度畫布，受 `image-rendering:pixelated` 放大；也未使用裝置像素密度。
- 地圖標題繼承舊介面的 ZCOOL 裝飾字型，改為 Microsoft JhengHei／系統無襯線字型；生活面板標題同步處理。部分 9–12px 提示字加大。
- 原本 `requestEntry()` 使用零延遲計時器，讀檔先開啟舊主畫面再切圖；改為同步檢查並進圖。離線結算仍走原流程，背景改為世界圖並隱藏舊主畫面。
- 修正創角畫面 observer 在離線結算時覆寫手機 viewport 的時序問題。

## 實作

- `js/pixel-world-view.js`：新增不接收輸入的文字畫布，解析度為 CSS 尺寸 × devicePixelRatio；旋轉、視窗尺寸或 DPR 改變時重設；座標仍對齊原地圖鏡頭。進圖檢查改為同步。
- `js/pixel-world-renderer.js`：NPC、入口、地標文字畫到文字層，字級從 12 改 14 個世界像素；地形、角色、移動、碰撞及存檔不變。
- `css/pixel-world.css`、`css/pixel-life.css`：清晰字型、提示字級與文字層配置。
- `css/pixel-onboarding.css`、`js/pixel-onboarding.js`：離線結算背景與 viewport。
- `index.html`：上述資源版本；`docs/PHASE1_ENTRY_INVENTORY.json`：更新來源雜湊，仍為 62 來源、45 視窗、468 事件入口。
- `tests/test-pixel-text-entry.cjs`：文字解析度、旋轉、真實載入按鈕、離線結算與顯式返回舊介面回歸。

## 本次證據

全部瀏覽器測試使用獨立暫存 context，不存取玩家瀏覽器存檔。

- `node tests/test-pixel-text-entry.cjs`：61 項通過。1440×900 DPR 1／1.25、390×844 DPR 3、844×390 DPR 2。重新整理後按載入，在 animation frame 採樣中舊 HUD 可見幀數為 0。離線收益原流程可確認且不重複領獎。
- `node tests/test-pixel-movement-dialogue.cjs`：66 項通過；桌機鍵盤、手機觸控模擬、方向鍵對話、NPC 比例及服務介面。
- `node tests/test-pixel-phase2-recovery.cjs`：10 項通過。
- `node tests/test-pixel-phase2.cjs`：45 項通過，含九角色切換、舊檔遷移、匯入匯出及基本生活操作；結果在 `tmp/phase2-qa/results.json`。
- `node tests/test-pixel-world.js`：3757 項通過；`node tests/test-pixel-save-slots.cjs`：38 項通過。
- 原四項回歸 `tmp/test-region-world-system.js`、`tmp/test-region-expedition-progress.js`、`tmp/test-region-world-save-migration.js`、`tmp/test-combat-turn-runtime.js` 均通過。
- 三個變動 JS 的 `node --check` 通過；`python tests/test-serve.py`：6 項通過。
- 8322 現有服務身分為 Pixel-RPG；首頁及六個變動 JS/CSS 均 HTTP 200，回應內容與工作目錄 bytes 相同，見 `tmp/text-entry-qa/http.json`。

畫面與結果位於 `tmp/text-entry-qa/`：`desktop.png`、`desktop-125.png`、`portrait.png`、`landscape.png`、對應的 `offline-*.png`、`results.json`。移動／對話另見 `tmp/movement-dialogue-qa/results.json`。

## 邊界

- 尚未在實體手機驗證。DPR 1.25 是裝置像素密度模擬，並非聲稱操作 Windows 縮放設定或瀏覽器縮放按鈕。
- 若存檔有未完成戰鬥／無盡挑戰，仍保留既有戰鬥恢復與進圖限制，可能顯示原戰鬥介面；本次未重製階段 3 戰鬥場景。一般讀檔與離線結算不再展示舊主畫面。
- 離線收益視窗本身保留既有結算 UI 與規則，只有背景／viewport 改變。
- 未修改 Idle-RPG、玩家存檔或玩法數值，未 commit、push、部署。既有檔修改前已備份。
