# 怪物像素素材正式接入（2026-10-04）

## 結果與範圍

使用者已確認完整預覽並授權「替換吧」。正式遊戲載入 421 張核准的 512 × 512 透明 PNG；
沒有重新生成或更動已核准圖的像素。原圖、預覽與舊素材仍保留，可回復。

| 身分 | 圖片數 | 對應方式 |
| --- | ---: | --- |
| 十個區域 | 130 | RegionMonsterCatalog 的 catalogId |
| 一般副本 | 25 | 五副本 × 五難度 |
| 時辰秘境 | 5 | 五個配置時辰 |
| 五行 | 20 | 按敵人完整名稱共用，覆蓋 75 層 |
| 境界天劫 | 17 | 當前境界 |
| 心魔 | 5 | 實際主心魔；恢復戰鬥可按敵名辨識 |
| 無盡塔 | 15 | 五個職業圖示 × 普通／精英／守護者，支援無限樓層 |
| 特殊首領 | 4 | 特殊首領 catalogId／id |
| 長篇劇情 | 200 | 職業、任務、節點；覆蓋 216 次交鋒 |
| 合計 | 421 | 492 個配置對應，含 130 個區域身分及 362 個其他綁定 |

## 接入

- `assets/battles/monsters-v1/`：421 個正式 PNG 與 `catalog.json`，記錄原預覽路徑、SHA256、透明身形範圍及腳底。
- `tools/import-pixel-monsters.cjs`：匯入前核對全量 SHA256；拒絕覆寫內容不同的既有正式素材或目錄清單。
- `js/pixel-monster-art-data.js`／`js/pixel-monster-art.js`：本地同步載入圖片對應資料；依原戰鬥資料選圖，不修改敵人能力或存檔格式。
- `js/region-monster-catalog.js`：區域圖片路徑改指向正式 PNG，既有圖鑑等使用相同目錄資料。
- `js/pixel-battle.js`：保留原挑戰文字與裝飾流程，最後套用核准圖片，移除該張圖的舊圖集裁切設定。
- `js/pixel-battle-vfx.js`／`css/pixel-monster-art.css`：按可見身形與腳底繪製，透明背景、nearest/pixelated 過濾；角色與怪物共用 48 邏輯像素基準，保留核准的大／小體型比例，隨戰場空間縮放。
- `js/pixel-dungeons.js`／`js/pixel-time-dungeons.js`／`js/pixel-elements.js`／`js/pixel-cultivation.js`：副本準備、守護者、五行敵人與圖鑑、天劫／主心魔預覽改用新素材。
- `index.html`：新增目錄與繪製程式、樣式，更新相關腳本的快取版本。

未修改 `js/game.js`、戰鬥數值、掉落、獎勵、扣款或玩家存檔。僅限 Pixel-RPG；沒有操作 Idle-RPG。
修改前的檔案副本在 `tmp/monster-integration-backups/`，附原路徑與時間；不提交備份。

## 驗證

使用 bundled Node.js／Sharp／Playwright。怪物專項報告與截圖在 `tmp/monster-integration-qa/`；其他回歸報告保留在各自的 QA 目錄。

- `node tests/test-pixel-monster-art.cjs`：**5,204 項通過**。核對 421 張核准來源、RGBA／512px 解碼、492 個配置對應、完整身形與固定腳底，以及主要規則資料未變。
- `node tests/test-pixel-monster-art-browser.cjs`：**5,520 項通過**。桌機、390px 直式手機、844px 橫式手機、2 倍 DPR；每種模式正式繪製全部 421 張，桌機遍歷全部 492 個綁定。包含準備頁圖片、無裁切／無橫向溢出、透明邊框、實際野外遭遇及同敵人存檔恢復。
- HTTP：核對 8322 服務的 Pixel-RPG workspace 身分，**425 個 HTTP 200／SHA256 回讀通過**，其中 421 個為正式 PNG。
- `node tests/test-pixel-dungeons.cjs`：**55 項、15 個 HTTP 回讀通過**。
- `node tests/test-pixel-time-dungeons.cjs`：**67 項、17 個 HTTP 回讀通過**。
- `node tests/test-pixel-elements.cjs`：**67 項、17 個 HTTP 回讀通過**。
- 上述三種挑戰使用實際入場、勝敗、保存與恢復流程，驗證原結算與單次扣款，不只換圖。
- `node tests/test-pixel-battle-vfx-core.cjs`：**1,124 項通過**；`node tests/test-pixel-battle-backgrounds.cjs`：**188 項通過**。
- `node tests/test-pixel-battle-compatibility.cjs`：九職業 **31 項通過**，包含滿包、保存失敗後重試不重發獎勵。
- `node tests/test-pixel-battle-vfx-browser.cjs`：**47 項通過**，包含正常 ATB 出招、技能／怪物特效、素材失敗及收尾。
- 既有 9,074 個基準檔案回讀：僅 8 個預定正式接入檔案不同，沒有缺檔或非目標變更。
- 更新五份副本／秘境／五行測試的舊圖集斷言，並配合現有選單分類與開場影片；未移除交易或結算驗證。

## 邊界

完整遍歷怪物圖的戰鬥展示是隔離測試情境；只有回歸測試提到的流程使用實際挑戰結算。
手機為瀏覽器觸控模擬，未在實體手機驗證。全部瀏覽器測試使用新 context，未讀寫使用者目前的存檔。
沒有 commit、push 或外部部署。重新整理本機遊戲即可載入已更新腳本。
