# 尋寶視窗留白修正（2026-10-11）

## 原因與修改

免捲動分頁會將巢狀 grid / flex 轉為一般區塊，寶箱圖、名稱及說明因此失去原排列。實際待開箱狀態在 1209 × 919 視窗中將開啟按鈕推到第二頁；本次新增測試先重現 `開啟寶箱 directly reachable without paging` 失敗。

- `js/pixel-pages.js`：保留寶箱摘要排列；尋寶標題與主要操作分別固定在分頁上下方；分頁位置以寶箱及結算狀態區分。
- `css/pixel-pages.css`：尋寶視窗限寬、依內容收高，寶箱縮為 88 / 64 像素摘要；縮小內距；操作鈕保留 44 像素高度並平分寬度。
- `js/pixel-treasure.js`：原操作按鈕移至主內容層，保留原交易處理；方向鍵先選主要操作，不攔截分頁控制。
- `index.html`：更新上述資源版本。
- `tests/test-pixel-treasure-layout.cjs`：使用真實生成寶箱，涵蓋待開箱、獎勵、詳情、空箱、陷阱、暫不開啟、保存失敗及重試、NPC 歷史紀錄。

最近開箱仍只於 NPC 顯示。結算、獎勵機率及玩家存檔格式未變更。

## 本次驗證

設定 `PLAYWRIGHT_MODULE` 指向本機 bundled Playwright 後執行：

| 指令 | 結果 |
| --- | --- |
| `node tests/test-pixel-treasure-layout.cjs` | 45 個狀態檢查通過，每個狀態逐頁檢查內容裁切、捲動與操作可達性 |
| `node tests/test-pixel-treasure-browser.cjs` | 67 項通過，包含真實開箱、重載、滿包保留、領取及 HTTP 檔案核對 |
| `node tests/test-pixel-treasure-safety.cjs` | 29 項通過，包含保存回復、時段刷新、九存檔及避免重複結算 |
| `node tests/test-pixel-pages-browser.cjs` | 176 個畫面通過，無頁面錯誤 |
| `node --check js/pixel-pages.js` / `node --check js/pixel-treasure.js` | 通過 |

新增測試尺寸：1209 × 919、1440 × 900、390 × 844、320 × 568、844 × 390。桌機待開箱為單頁；短視窗與長獎勵說明可翻頁，操作鈕不隨內容離開畫面。

截圖及 JSON：`tmp/treasure-layout/`、`tmp/treasure-qa/`、`tmp/pixel-pages-qa/`。已目視核對桌機、手機與橫向截圖。使用隔離 Chromium 測試存檔，未操作使用者存檔；手機屬瀏覽器尺寸模擬，未驗收實體手機。

修改前備份後綴：`.bak.20261011-225557-540`。
