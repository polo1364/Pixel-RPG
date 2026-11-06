# 回報畫面留白與裝備配置修正

日期：2026-10-11。範圍僅 Pixel-RPG；測試使用隔離的瀏覽器存檔。

## 修改內容與根因

- 裝備：免捲動網格曾把原來的人物與部位關係改為普通清單，人物摘要固定高度又小於實際文字。改為自適應摘要高度；桌機顯示中央既有人物圖，兩側依頭冠／耳飾、護甲／項鍊、主手／副手、手套／戒指、護腿／鞋履排列。手機沿用同樣部位順序分頁。方向鍵按可見位置移動，保留十個部位、空位圖片、裝備詳情與長名稱。
- 碎片商集：保留圖示、說明、數量及操作的網格結構；桌機雙欄，手機單欄。標題禁止把圖示與文字拆成上下兩行，避免小螢幕首頁只有標題。
- 圖鑑：保留怪物圖文與能力欄位結構，縮減標題、篩選器、插圖所占高度；移除重複外層導覽。
- 成就：單一導覽、較緊湊的標題與卡片，修正徽章超出卡片圖示欄。
- 稱號：桌機三個佩戴位置橫排，手機保持可讀的逐列排列。
- 心境臺：縮小摘要插圖與間距，保留淨心方法及階段的內部網格。
- 離線收益：減少收據列高，整理行囊與領取按鈕一起固定在底部。旋轉印章超出內容約 4 px，曾被分頁器誤判成第二頁；補足印章邊距後不再產生只有按鈕的空頁。

一般分頁處理不再攤平上述語意網格；沒有變更交易、獎勵、能力或存檔演算法。

## 檔案

- `js/pixel-pages.js`：網格保留、部位排列與方向鍵、收據按鈕位置。
- `css/pixel-pages.css`：七個畫面局部排版。
- `index.html`：上述 CSS／JS 快取版本更新為 `pages-20261011f`。
- 新增 `tests/test-pixel-reported-layouts.cjs`、`tests/test-pixel-equipment-layout.cjs`、`tests/test-pixel-reported-interactions.cjs`。
- 修改前主要檔案備份尾碼：`.bak.20261011-230742-839`。

## 驗證

使用本機 8322 服務、隔離 Chromium context，以及實際 NPC 服務入口；無修改使用者進度。

| 檢查 | 結果／範圍 |
| --- | --- |
| `node --check js/pixel-pages.js` | 通過 |
| 3 個正式檔案 HTTP read-back | 內容與磁碟檔案一致 |
| `test-pixel-reported-layouts.cjs` | 135 個狀態，逐頁檢查溢出／裁切；涵蓋 5 種視窗 |
| `test-pixel-equipment-layout.cjs` | 5 種視窗；文字、十部位、左右對應、方向鍵與詳情 |
| `test-pixel-reported-interactions.cjs` | 20 組操作；交易取消、保存失敗回復／重試、稱號領取佩戴、圖鑑領獎搜尋、淨心、離線領取與背包 |
| `test-pixel-pages-browser.cjs` | 176 個畫面狀態回歸通過 |
| `test-pixel-pages-density.cjs` | 162 個密度狀態通過 |
| `test-pixel-pages-groups.cjs` | 35 個緊湊群組狀態通過 |
| `test-pixel-offline-return.cjs` | 61 項離線重新進入／領取檢查通過 |

廣泛回歸先執行；後續部位順序與碎片標題修正以相應專項測試重新驗證。代表截圖及 JSON 結果在 `tmp/reported-layouts/`、`tmp/equipment-layout/`、`tmp/reported-interactions/`。桌機裝備截圖為 `tmp/equipment-layout/reported.png`。

## 邊界

手機為 Chromium 尺寸模擬（390×844、320×568、844×390），未做實體手機驗收。沒有宣稱所有玩法／任意存檔狀態均已驗證。未 commit、push 或部署；已開啟的遊戲需重新整理載入新版。
