# 商店道具圖與重新登入離線收益修復

日期：2026-10-11。範圍僅 Pixel-RPG；未操作正式玩家存檔，未 commit、push 或部署。

## 道具圖

- 根因：`ItemCardUI.itemArtImage` 依泛用關鍵字分類，丹藥、藥水、卷軸常落到 `elixir-herb`；強化藥水誤中「強化」而顯示強化石。
- `js/luxury-card-renderer.js` 優先依商店 type、背包 subtype / subType 與已知階級名稱找圖。保留素材與未知項目的既有 fallback。
- 新增 `assets/items/consumables/` 23 張 1254 × 1254 透明 PNG，涵蓋截圖中原本錯圖的 23 件商品。另 5 件特殊商品沿用既有專屬圖，共核對 28 件。沒有聲稱重製全遊戲道具。
- 使用內建 image_gen，各圖片獨立生成；提示描述與來源記錄在 `art-source/consumable-icons-20261011/provenance.json`。素材已複製到專案，原始生成檔保留。
- `css/pixel-item-art.css` 將 items / shops/items 的縮小取樣改為 auto，避免高解析圖縮到小格時出現鋸齒雜點；原圖像素風格保留。裝備、靈獸、卡牌取樣規則未改。
- `index.html` 更新圖示程式與 CSS 版本，讓重新整理取得新檔。

## 離線收益

- 根因：讀檔時先執行稱號解鎖，新增可領稱號可能觸發存檔，提前更新 lastOnlineTime，導致本次離線時間歸零。
- `js/game.js` 改為先計算離線收益，再檢查稱號；不更改收益倍率、門檻、上限或領取規則。
- `js/pixel-world-view.js` 在入場後對待領收益顯示客舍領取提醒。仍透過 NPC 領取，未自動發獎；重讀保留同一筆待領收益。
- 此修復避免後續重現；沒有補算已被過去存檔覆蓋、無法還原的歷史離線時段。

## 驗證

- `node tests/test-pixel-consumable-art.cjs`：166 項通過。修改前實際重現小回血丹錯用草藥圖。
- `node tests/test-pixel-consumable-art-browser.cjs`：79 項通過。隔離 Chromium 存檔，1440 × 900 桌機與 390 × 844 手機模擬，NPC 商店三分類、28 件圖片解碼、縮放、清單／詳情一致性、背包與強化藥水詳情。
- `node tests/test-pixel-item-art-cache.cjs`：20 項通過，包含全部 413 張既有素材 HTTP hash 與舊圖快取回歸。該測試原本直接遠端開服務而逾時，已改用現行 NPC 測試 helper。
- `node tests/test-pixel-offline-return.cjs`：61 項通過，正常讀檔、新稱號、低於門檻、重讀保留、儲存失敗回復、重試與連點僅領一次。
- `node tests/test-pixel-year-offline-boundaries.cjs`：46 項通過，含九職業 400 天離線上限與時鐘倒退。
- `node tests/test-pixel-service-access-browser.cjs`：45 項通過。
- `node --check`：game.js、pixel-world-view.js、luxury-card-renderer.js 通過。
- 執行 browser 測試需 `PLAYWRIGHT_MODULE` 指向本機已安裝的 Playwright；HTTP 服務使用 `python tools/serve.py`，埠號 8322。首次 browser 檢查遇服務停止 `ERR_CONNECTION_REFUSED`，重啟本專案服務後完成。
- 證據：`tmp/consumable-art-qa/results.json`、同目錄桌機／手機截圖、`tmp/item-art-cache-qa/results.json`、`tmp/offline-return-qa/results.json`、`tmp/year-simulation/offline-boundaries/results.json`、`tmp/service-access-qa/results.json`。

## 邊界

已查看桌機三分類、手機回復清單與背包詳情截圖；手機為 Chromium 觸控與視窗模擬，尚無實體手機驗收。新 PNG 合計約 19.7 MB，保留原解析度與透明度，尚未另做傳輸格式壓縮。既有 413 張素材 hash 維持不變。
