# 移動、NPC 比例與對話介面修正（2026-09-28）

本批僅修正階段 2 的操作問題，沒有接入階段 3 戰鬥或任務。所有瀏覽器驗證使用拋棄式 Chromium context；未存取玩家既有存檔，未操作 Idle-RPG，未 commit、push 或部署。

## 修正與根因

- `js/ui-motion.js`：隱藏的舊戰鬥日誌仍觸發 GSAP 入場動畫。量測 transform 時重插 DOM 節點，又被 MutationObserver 視為新日誌，動畫數量從 41、77 增至 113，而實際僅 5 則日誌。現在只動畫可見的 `.log-entry`，用 WeakSet 保證每個節點只啟動一次；保留日誌資料及原介面可見日誌動畫。
- `js/pixel-world-view.js`：附近提示、操作名稱、座標及 disabled 狀態只在內容改變時寫回，避免每幀觸發全域 DOM 觀察器。
- `js/pixel-world-renderer.js`：NPC 圖塊的透明邊界讓人物實際僅約 22px 高，且腳底與世界座標不符。圖集載入後首次繪製量測可見範圍並快取，保持長寬比，繪製為 48px 高、腳底對齊世界座標；九職業正面站立人物約 42–52px 高。未重製圖檔，六村民仍共用既有 NPC 外觀。
- `js/pixel-life.js`、`css/pixel-life.css`：NPC 交談採底部精簡對話框，顯示說話者、台詞與操作；背景地圖保持可見。隱藏交談中無關的靈石列，加入對話標題及台詞無障礙資訊，下一步按鈕接受鍵盤焦點。進入背包、商店等功能恢復原生活視窗尺寸。既有台詞、58px 互動範圍、保存及交易流程不變。
- `index.html`：上述五個資源使用新版查詢字串，避免舊快取。

## 真實計時量測

`tmp/profile-pixel-movement.cjs`：1440×900，建立隔離護法角色；左右交替按鍵 8 次，每次 500ms，再靜止 6.5 秒。使用瀏覽器真實時間、PerformanceObserver 及 CPU profiler，沒有模擬時鐘。修正前後為各一次同場景量測，並非硬體效能保證。

| 指標 | 修正前 | 修正後 |
|---|---:|---:|
| 畫格間隔中位數 | 16.7ms | 16.7ms |
| 畫格間隔 P95 | 33.3ms | 16.8ms |
| 超過 34ms 畫格 | 19 | 1 |
| 地圖 DOM 變動 | 1724 | 19 |

修正前有規律、逐漸增長的 51–75ms 長任務，CPU 熱點為 GSAP transform 量測；修正後此次量測未觀察到長任務。證據：`tmp/movement-before.json`、`tmp/movement-after.json`、同名前後 `.cpuprofile`。

補充追溯：`tmp/movement-dialogue-qa/baseline-console-observations.json` 保存本次修正前互動診斷的三次動畫數／日誌數摘錄（由工具 console 輸出轉錄，非重新量測）；`sprite-measurements.json` 是唯讀 alpha ≥ 128 素材邊界檢查，列出 NPC 舊縮放公式及九職業站立高度。

## 本次驗證

| 類別 | 方法與結果 |
|---|---|
| 靜態語法 | 四支變更 JS 均通過 `node --check` |
| 四項既有回歸 | `tmp/test-region-world-system.js`、`tmp/test-region-expedition-progress.js`、`tmp/test-region-world-save-migration.js`、`tmp/test-combat-turn-runtime.js` 均通過 |
| 地圖與存檔 | `tests/test-pixel-world.js` 3757 項、`tests/test-pixel-save-slots.cjs` 38 項通過 |
| 新增瀏覽器驗證 | `tests/test-pixel-movement-dialogue.cjs` 42 項通過；真實計時鍵盤／觸控移動、停止與朝向、隱藏日誌不累積動畫、可見日誌動畫與重插防重、NPC 尺寸／脚底、對話停止移動／Enter 續談／保存／Esc 退出／返回背包版型 |
| 六 NPC 與生活回歸 | `tests/test-pixel-phase2-layout.cjs` 45 項通過；六村民路線、交談、村莊與山麓往返，桌機及手機直橫向生活選單、禮包、購物與觸控 |
| HTTP 8322 | 身分端點確認 Pixel-RPG 專案；index 與五個變更資源共 6 個 HTTP 200，回應內容逐一與磁碟 bytes 相同；`tests/test-serve.py` 6 項通過。沿用既有正確伺服器，沒有重啟其他服務 |
| 功能盤點 | 重新產生 `docs/PHASE1_ENTRY_INVENTORY.json`：61 來源、45 靜態視窗、469 事件入口；僅更新來源盤點，不將後續功能標為完成 |

瀏覽器尺寸：桌機 1440×900、手機直向 390×844、橫向 844×390。畫面及新增驗證結果在 `tmp/movement-dialogue-qa/`：`dialogue-*.png`、`npc-scale-*.png`、`results.json`、`http-results.json`。生活回歸本次結果在 `tmp/phase2-qa/layout-results.json`。

舊版路線測試原本在地圖第一個 requestAnimationFrame 排程後才安裝模擬時鐘，本次先執行時角色未前進。已將安裝時機移至頁面載入前，讓首個 RAF 與路線驅動共用時鐘，45 項重新通過；未為測試改變正式移動速度、碰撞或焦點規則。新增測試及效能比較使用真實計時，與此模擬時鐘回歸分開記錄。

## 邊界

- 手機為 Chromium 觸控模擬，尚未驗證實體 Android／iOS。
- 本批沒有新增 NPC 專屬素材、任務、戰鬥、獎勵或調整数值。
- 效能數字是此機器一次對照量測；未宣稱所有裝置完全無掉幀。
- 保留階段 2 的九角色欄位及存檔契約，等待使用者驗收，不自動進入下一階段。
