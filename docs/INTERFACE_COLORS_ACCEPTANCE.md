# 介面語意文字色彩（2026-10-01）

## 本次範圍

- 攻擊／傷害：赭紅；防禦／護盾：藍；氣血／體力：玫瑰色。
- 靈石、碎片與材料：金褐；歷練、修為、境界及收錄進度：紫。
- 增益與完成狀態：綠；消耗、扣除、未滿足條件與失敗：紅。
- 五行使用完整詞語辨識，例如「火屬性」「水靈根」；故事中的單一字不觸發五行顏色。
- 行旅選單依六個功能分組著色標題。深色資訊區使用較亮的同類色調。

沿用 `PixelReadability`，只觀察原生功能頁、地圖對話內容、村民服務內容、角色名冊及戰鬥結算的文字更新。只替換文字節點；保留原文、數字、正負號、控制項及事件。按鈕、連結、輸入框、圖片與既有對話／裝備格式化文字不再加工。消耗的顏色在句子分隔處重置，避免後續獎勵或能力數值被誤標為扣除。

沒有修改戰鬥、成長、交易、存檔或原專案 Idle-RPG 的規則。

## 修改檔案

- `js/pixel-readability.js`、`css/pixel-readability.css`：分類、局部文字觀察、背景明暗與色彩。
- `js/pixel-journey.js`、`js/pixel-world-view.js`、`js/pixel-life.js`、`js/pixel-slots-ui.js`、`js/pixel-battle.js`：接入各原生介面。
- `index.html`：更新本次修改資源的快取版本。
- `tests/test-pixel-interface-colors.cjs`、`tests/test-pixel-readability.cjs`：文字原樣、安全性、動態更新、控制項與色彩驗證。
- `tests/test-pixel-story.cjs`：共用創角測試以正常「跳過開場」按鈕處理影片遮罩，避免創角／重載測試被攔截。

## 驗收方式

```powershell
node tests/test-pixel-readability.cjs
node tests/test-pixel-interface-colors.cjs
node tests/test-pixel-readability-browser.cjs
node tests/test-pixel-supplies.cjs
node tests/test-pixel-battle.cjs
```

Playwright 可透過既有 `PLAYWRIGHT_MODULE` 指定本機套件路徑。

色彩檢查涵蓋 39 個功能頁及行旅選單，使用桌機 1440×900、手機直向 390×844、手機橫向 844×390。對有顯示的新增語意文字計算前景／背景對比，要求至少 4.5:1；空頁及未顯示的詳情不代表已驗證其所有操作。另測動態更新、重複加工、消耗／收益分段、HTML 字面文字、輸入及按鈕事件、遊戲狀態不變與橫向溢出。

目前測試輸出及截圖：`tmp/interface-colors-qa/`、`tmp/readability-qa/`、`tmp/supplies-qa/`、`tmp/battle-qa/`。這些是本次瀏覽器驗證，不是實體手機或全遊戲長期遊玩的證據。
