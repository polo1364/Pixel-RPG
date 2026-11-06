# 所有商店與 NPC 顯示品質檢查

日期：2026-10-11。使用者先要求 NPC 圖，之後指定所有商店也檢查，再確認 NPC 顯示調整同樣保留。此次只處理 Pixel-RPG。

## 商店

檢查桌機 1440 × 900、手機模擬 390 × 844 共 44 個頁面，涵蓋：

- 百草藥鋪：回復、戰鬥、其他。
- 碎片商店：帳冊、裝備貨架、回復補給、增益靈丹、歷練書、珍品貨單、卡牌、輪迴兌換。
- 百草丹房、百煉鍛爐、功法、裝備工坊、套裝收藏。
- 金木水火土五行商人，以及當日巡迴奇物商人。

修復前 392 次圖片出現仍使用像素化縮小（不是 392 張不同素材），集中於丹藥、鍛造、功法、卡牌兌換。圖片沒有載入失敗，主要問題是詳細原圖縮成小格時取樣產生雜點。

- `css/pixel-item-art.css`：丹藥、鍛造、功法圖片使用平滑縮小；碎片商店卡牌同樣處理。保留前次道具與裝備修正。
- `js/pixel-shard-market.js`：回復補給及背包擴充券改用共用專屬圖，與百草藥鋪／行囊一致。
- `js/luxury-card-renderer.js`：完全回血丹對應極品回血丹圖，兩者都回復 100% 氣血；未改價格或功效。
- `js/five-elements-visuals.js`：50 件五行兌換裝備圖加入既有快取版本，避免同一路徑取回過時素材。
- `index.html`：更新受影響 JS、CSS 版本。

檢查後 44 頁共 732 次圖片出現、296 個不同圖片 URL，全部成功解碼，沒有取樣或水平溢出異常。核對七件碎片回復補給的圖示對應、50 件五行裝備圖版本。已查看丹房、碎片補給與手機鍛造前後截圖。這是顯示取樣與引用修復，並非重新生成所有商店原圖。

## NPC

`js/pixel-world-renderer.js` 原本對圖集 NPC 設定 `imageSmoothingEnabled = false`；獨立圖則只用 low 品質。現統一為高品質平滑取樣，保留來源裁切、48px 身高、腳底錨點、每人獨立 identity。對話立繪本來已是 auto，未改其 CSS。

完整媒體測試在桌機逐一解碼／繪製／裁切 1,386 個人形 NPC，並在桌機與手機執行 10 個實際 authored 地圖／對話抽樣。另在兩種視窗以實際商店 NPC 比較地圖修改前後、核對對話取樣。地圖改善已觀察到；原始圖集的細節上限仍由素材決定，沒有用放大像素宣稱新細節。

## 本次驗證與證據

- `node tests/test-pixel-shop-art-browser.cjs`：44 頁 PASS，0 異常圖片出現；結果及截圖 `tmp/all-shop-art-qa/after/`。修改前證據在 `before/`。
- `node tests/test-pixel-consumable-art.cjs`：167 項 PASS。
- `node tests/test-pixel-shard-market.cjs`：87 項 PASS、12 項 HTTP 核對；涵蓋桌機、直向、橫向、交易、存檔及錯誤回復。結果 `tmp/shard-market-qa/results.json`。
- `node tests/test-pixel-all-npc-media-browser.cjs`：12,510 項 PASS，1,386 個 identity、10 個實際抽樣；結果 `tmp/all-npc-media-qa/results.json`。新增取樣斷言在修復前失敗，修復後通過。此測試的 contact sheet 是既有獨立像素化預覽，不作為此次取樣前後證據。
- `node tmp/check-npc-clarity.cjs`：桌機／手機地圖前後截圖與對話取樣 PASS，證據 `tmp/npc-clarity-qa/`。before 使用隔離 context 載入舊取樣程式，沒有回寫正式檔。
- `node --check`：pixel-world-renderer.js、pixel-shard-market.js、five-elements-visuals.js、luxury-card-renderer.js、shop art 測試通過。

測試使用隔離 Chromium 存檔；手機為觸控視窗模擬，尚未實體手機驗收。沒有操作使用者玩家存檔，未 commit、push 或部署。HTTP 使用 Pixel-RPG 本機 8322 服務。
