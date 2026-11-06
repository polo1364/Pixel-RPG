# 階段 1：新手村與角色外觀

## 交付範圍

- 九職業各一張 160×192 透明像素立繪及一套 320×256 行走圖集（各 20 格，共 180 格）。護法、狂戰沿用前批成果；本批接入影殺、道法、鐵壁、劍仙、鏈甲、靈智與雲霄，七名角色的新動作外觀等待使用者驗收。
- 每格 64×64，圖集由上至下為前、左、右、後；每列為獨立站立＋四個步行姿勢。腳底基準 (32,56)，10fps 行走循環，停步維持朝向。撞牆停止步行動畫，開選單、失焦、切圖與觸控取消清除移動。
- 創角顯示職業立繪，選取後顯示四向動畫預覽；遵守減少動態效果偏好。現有九職業、技能選擇與存檔內容不變。
- 新增青禾村，保留青雲城與十區原 ID。客舍附近出生；客舍、村長家、藥鋪、鐵匠鋪、演武場、古樹與村口均有可達地標。
- 青禾村 ⇄ 青雲山麓雙向切圖，世界總覽新增青禾村標記；保留原主城與副本通路。
- [原功能對照表](PHASE1_FEATURE_MATRIX.md)、[入口來源清單](PHASE1_ENTRY_INVENTORY.json)、[世界與九線架構](PHASE1_WORLD_STORY.md)。

## 素材來源與整理

使用內建 `image_gen.imagegen`，九個職業分別生成，不是單張人物換色。原始角色設定沿用本專案九職業性別、武器及主色。

- 最終素材：`assets/pixel-characters/*-portrait.png`、`*-walk.png`。
- 生成來源：`assets/pixel-characters/source/`。雲霄第一版立繪與第一排靠得太近，以 imagegen 修正間距，使用 `cloud-v2.png`；初稿保留作來源追蹤。
- 提示詞：`assets/pixel-characters/prompts.json`，間距修正版記錄於 `revision-prompts.json`。
- `tools/pack-pixel-characters.cjs` 只裁切透明留白、nearest-neighbor 縮放與排列；不重畫、換色或合成角色。`packing.json` 記錄每格來源區域、縮放與腳底基準。
- 舊 `assets/classes/` 及其引用保留；新地圖不再共用原本第 14 格靜態人物。

### 前次行走修正紀錄（2026-09-28；未通過動作美術驗收）

- 舊步行格的姿態太相似，部分連續格缺少雙腳收回的過渡；另有角色在生成格中的中心不穩，以及創角循環與地圖循環不同的問題。
- 九套行走圖重新透過內建 imagegen 製作，來源保存在 `source/walk-v2/`；提示詞及局部修正版記錄在 `walk-revision-prompts.json`。立繪沿用原來源，不更換。
- 打包器改以角色裁切框上方 35% 中 alpha≥128 的像素平均 X 座標對齊左右位置；這是上身定位近似，不是頭部或骨架辨識。裁切框下緣統一落在 y=56，使用每角色共用縮放，減少武器、髮尾和披風寬度變化造成的左右位移；打包器不額外畫腿或改色。
- 地圖與創角預覽统一使用「步行格 1 → 2 → 3 → 2」，每循環 0.4 秒；地圖以实际位移推進時間，移速仍為 125 px/s。撞牆、停步及失焦回站立格。
- 修正前後動態比較在 `tmp/walk-qa/preview.html`、`tmp/walk-qa/walking-comparison.gif`，由實際圖集渲染擷取。比較工具為 `tools/preview-pixel-walk.cjs`；這是素材預覽，不是戰鬥或新玩法。
- 本次重新執行階段 1 操作測試 350 項（新增 4 個預覽／地圖切格一致性檢查）、地圖邏輯 3,757 項通過。自動檢查不保證動作美術完全自然，仍需使用者視覺驗收。

### 前次護法步態接入紀錄（2026-09-28；以下為該批次狀態）

- 使用者已確認護法的正面、左右側面與背面完整逐格樣本。正式護法圖集保留原站立格，將已確認的 16 個行走格原樣納入；沒有分割身體或腿部拼接。
- 護法行走循環為 `1 → 2 → 3 → 4`，停步使用 `0`；每循環仍為 0.4 秒，移速不變。職業素材表提供欄數及循環，地圖渲染、狀態快照及創角預覽沿用同一份設定。其餘八職業仍使用原循環，不能算新步態已完成。
- 已確認圖集位於 `assets/pixel-characters/source/whole-walk-v4/guardian-approved.png`；原站立圖集位於該目錄的 `idle/guardian.png`。`manifest.json` 僅列入護法；狂戰草稿尚未通過，不會自動套用。
- `tools/pack-pixel-walk-cycles.cjs` 只裁切完整姿勢、縮放及排格。`tools/pack-pixel-characters.cjs` 會依職業欄數保留新格式，並呼叫新打包器；新格式來源紀錄在 `assets/pixel-characters/walk-cycle-packing.json`。重跑完整打包器後護法圖集雜湊不變，其餘八套行走圖亦與修改前相同。
- 狂戰已嘗試整張圖集、分方向、單格完整姿勢及站立造型參考。生成仍出現同腳前伸、腿部遮擋不正確，或重畫後比例與髮向不一致；這些草稿沒有進入遊戲。其餘七職業尚未開始本輪重製，完整九職業修正未完成。

本次重新驗證（隔離 Chromium context，不讀取既有玩家存檔）：

| 類型 | 指令／證據 | 結果 |
|---|---|---|
| 已確認步態專項 | `node tests/test-approved-walk.cjs` | 212 項通過：正式護法 16 個步行格逐像素等於已確認樣本、4 個站立格等於原素材；桌機鍵盤及手機直／橫向觸控完整播放四格、停步保留朝向、行旅選單清除輸入、資源不變 |
| 階段 1 操作回歸 | `node tests/test-pixel-phase1.cjs` | 386 項通過：九職業、148 個圖格、每職業創角預覽與地圖切格同步、村口往返及手機操作 |
| 原有四項回歸 | README 列出的區域系統、區域進度、存檔遷移、戰鬥 runtime | 四項均通過 |
| 8322 HTTP | 上述兩組瀏覽器檢查 | 主頁與本機素材無 HTTP 失敗，無執行錯誤 |
| 圖片整理重現性 | 重跑 `node tools/pack-pixel-characters.cjs` 並比對 SHA-256 | 護法重打包無漂移，其餘八職業行走圖未變 |

專項操作截圖與 JSON 在 `tmp/approved-walk-qa/`；一般階段 1 操作證據在 `tmp/phase1-qa/`。手機為 Chromium 390×844／844×390 模擬觸控，未以實體手機驗證。本次沒有重跑下表其餘歷史項目；不可把歷史結果當作本輪證據。

### 前次狂戰步態接入（2026-09-28；以下為該批次狀態）

- 修正完整角色姿勢：正面通過格、左側反向跨步與抬腳格、右側反向跨步格、背面反向跨步格；另調整背面兩個通過格的播放次序。沒有切下腿部、交換肢體或程式拼接身體。
- 狂戰沿用原四個站立格，新增行走循環 `1 → 2 → 3 → 4`。現行 `manifest.json` 包含護法與狂戰；狂戰來源為 `berserker-reviewed.png`，`reviewed` 表示本輪製作者逐格檢視，不代表已獲使用者驗收。
- 每個重畫的完整姿勢只做透明裁切、等比 nearest-neighbor 縮放及排格；來源和座標記錄在 `source/whole-walk-v4/berserker-crop-report.json`，提示詞與草稿檢查在 `berserker-corrections.json`、`review-20260928.json`，右側末次姿勢及比例修正在 `berserker-right-final-prompt.json`、`berserker-right-compact-prompt.json`。實際採用檔案以裁切報告為準。
- `tests/test-approved-walk.cjs` 改為檢查素材清單中的所有已接入職業，不再只測護法。逐像素核對來源、四格循環與桌機／觸控操作；這些自動檢查不能判斷動作美術是否自然。
- 影殺、鐵壁、鏈甲的新整張草稿仍有同腳重複、盾牌朝向或鏈錘漏畫問題，未接入遊戲；道法、劍仙、靈智、雲霄本輪只有整理造型參考。其餘七職業正式行走圖保持原版，不能算完成。

本次實際重新驗證（隔離 Chromium context，不讀取既有玩家存檔）：

| 類型 | 指令／證據 | 結果 |
|---|---|---|
| 步態專項 | `node tests/test-approved-walk.cjs` | 422 項通過：護法及狂戰共 40 格來源逐像素核對、四向完整循環、停步朝向、開啟選單後輸入數為 0、資源不變 |
| 階段 1 操作回歸 | `node tests/test-pixel-phase1.cjs` | 390 項通過：九職業、152 個圖格、創角／地圖動畫一致、村口往返及手機操作 |
| 原有四項回歸 | `tmp/test-region-world-system.js`、`tmp/test-region-expedition-progress.js`、`tmp/test-region-world-save-migration.js`、`tmp/test-combat-turn-runtime.js` | 四項均通過 |
| 8322 HTTP／瀏覽器 | 上述兩組瀏覽器檢查 | 無本機 HTTP 失敗與執行錯誤 |
| 四方向預覽頁 | `node tmp/berserker-four-directions/verify.cjs` | 桌機、390×844 直向、844×390 橫向；播放／暫停／逐格可操作，HTTP 200，沒有水平溢出 |
| 打包重現性 | `node tools/pack-pixel-characters.cjs` 前後比對 SHA-256 | 九套正式行走圖雜湊全部不變 |

實際遊戲截圖與結果在 `tmp/approved-walk-qa/`、`tmp/phase1-qa/`。素材預覽在 `tmp/berserker-four-directions/`，與遊戲操作證據分開。遊戲手機操作為 Chromium 觸控模擬，預覽頁為手機尺寸 viewport 及 click 操作檢查，未驗證實體手機。專項選單檢查是在放開按鍵／觸控後執行，未測持續按住移動時開啟選單。預覽 GIF 為方便檢視使用慢速 5fps，遊戲維持 10fps。本次未重跑下表其餘歷史項目。

### 本次其餘七職業步態接入（2026-09-28）

- 影殺、道法、鐵壁、劍仙、鏈甲、靈智、雲霄均改用 `1 → 2 → 3 → 4` 步行循環；每方向保留原站立格 `0`。地圖、創角預覽與快照共用 `js/pixel-character-art.js` 設定，移速與 10fps 不變。
- 新增 112 個完整步行姿勢。內建 imagegen 按步態階段生成，逐格檢查前後腳、側面重疊、背面鞋底與左右手道具；異常格以完整角色重畫。未切割、拼接肢體或鏡像角色。鏈甲、劍仙補畫曾發生服裝／主色漂移，靈智曾出現缺靴及白色光霧，雲霄曾把武器畫成高舉，均未採用這些草稿。
- 來源位於 `assets/pixel-characters/source/whole-walk-v4/`；`phase-sources.json` 指定四張階段圖與單格覆寫。`phase-prompts-*.json`、`remaining-correction-prompts.json`、`remaining-final-prompts.json` 保留生成提示詞。最終採用格與座標以七份 `*-crop-report.json` 為準。
- `tools/build-character-walk-atlas.cjs` 僅裁切完整人物、等比 nearest-neighbor 縮放及排格；以裁切框上方 30% 的不透明像素平均 X 對齊，並非骨架辨識。每格縮放限制高度 52px 及距水平定位點 28px。輸出候選圖到 `tmp/remaining-walk-qa/`，經檢視後複製為来源 `*-reviewed.png`；`reviewed` 表示製作者檢視，不代表使用者已驗收。
- 正式打包器沿用 `tools/pack-pixel-walk-cycles.cjs`，`manifest.json` 現有九職業。安裝保留四個站立格，沒有改動玩家存檔或任何戰鬥／獎勵流程。
- 初次操作回歸發現劍仙第 12 格腳底偏高：補畫實際為 1254×1254，覆寫裁切曾錯用 640px 半寬而混入下一排邊緣。修正為實際 627px 半寬，並新增來源裁切越界檢查；全部新圖的腳底、透明邊界重新檢查通過。

本批驗證紀錄（本段為現行結果；上段及下表保留歷史）：

| 類型 | 指令／證據 | 結果 |
|---|---|---|
| 步態專項 | `node tests/test-approved-walk.cjs` | 1,892 項通過：九職業共 180 格與來源逐像素核對，桌機鍵盤及手機直／橫向四格循環、停步保留朝向、選單輸入清除、資源不變；無瀏覽器執行錯誤或本機 HTTP 失敗 |
| 階段 1 操作 | `node tests/test-pixel-phase1.cjs` | 418 項通過，九職業 180 格、創角與地圖循環一致、村口往返及手機直／橫向觸控 |
| 原有四項回歸 | README 所列四個 `tmp/test-*.js` | 區域系統、進度、存檔遷移、戰鬥 runtime 全部通過 |
| 8322 HTTP | `tmp/remaining-walk-qa/http-results.json` | 主頁、服務身分、預覽頁及九套正式圖集共 12 個 URL 全部 HTTP 200 |
| 七職業預覽頁 | `node tmp/remaining-walk-qa/verify.cjs` | 桌機、390×844 直向及 844×390 橫向；七職業可切換，播放／暫停／逐格可操作，沒有水平溢出 |
| 打包重現性 | 完整打包器前後 SHA-256 | 九套正式行走圖及九張立繪全部不變；護法、狂戰行走圖與九張立繪也和本批修改前一致 |

遊戲操作與 JSON：`tmp/approved-walk-qa/`、`tmp/phase1-qa/`。使用隔離 Chromium context，不讀取使用者存檔；手機為實際觸控事件的裝置模擬，未驗證實體手機。專項選單檢查在放開按鍵／觸控後執行，未測持續按住移動時開選單。

七職業四向預覽、逐格截圖及慢速 5fps GIF：`tmp/remaining-walk-qa/`；遊戲仍為 10fps。預覽頁只驗證 viewport 與 click，不等同遊戲觸控證據。自動檢查驗證圖格來源、循環及操作，不能保證動作美術自然；七角色新外觀仍待使用者觀看。本批未進入階段 2，其他待接入功能維持功能對照表狀態。

## 階段 1 既有驗證紀錄（歷史）

以下為隔離測試資料，非玩家存檔：

| 類型 | 指令／證據 | 結果 |
|---|---|---|
| 地圖邏輯 | `node tests/test-pixel-world.js` | 118 地圖配置＋額外塔樓層；3,757 檢查通過 |
| 新階段瀏覽器操作 | `node tests/test-pixel-phase1.cjs` | 行走修正後 350 檢查通過：九職業創角、144 格圖像、預覽同步、方向／步行／停步、往返村口、資源不變、手機直橫向觸控 |
| 既有地圖瀏覽器回歸 | `node tests/test-pixel-world-browser.cjs` | 57 項通過，無執行錯誤或本機 HTTP 失敗 |
| 創角／讀檔回歸 | `node tests/test-pixel-onboarding.cjs` | 42 項通過，包含離線結算延後進圖與不重複發獎 |
| 全地圖渲染 | `node tests/render-pixel-world-gallery.cjs` | 120 項通過，包含青禾村及額外塔樓層 |
| 既有四項回歸 | README 的區域系統、區域進度、存檔遷移、戰鬥 runtime | 全數通過 |
| 啟動器 | `python tests/test-serve.py` | 6 項通過 |

素材逐格檢查包含非空、透明邊界、腳底位置及每方向四格不重複。四向及造型另由素材／瀏覽器畫面檢查；像素差異測試不能代替視覺判斷。

截圖與 JSON 位於 `tmp/phase1-qa/`；既有回歸輸出在 `tmp/world-map-qa/`。手機證據為 Chromium 390×844／844×390 模擬及實際觸控事件，不是實體手機驗收。

## 修改界線與待驗收

本次修改新地圖資料、渲染、控制、開場樣式、載入順序、相關測試及文件；沒有修改原 `game.js` 的戰鬥、職業數值、交易、掉落或存檔結構。地圖新出生點不重置玩家角色。

階段 1 的村內建築只有場景和地標，沒有 NPC 對話、商店操作、新任務、地圖戰鬥、九欄角色存檔或位置保存。99 章目前是故事架構，不是 99 章已可玩。

原功能仍從返回原介面使用，並明確標成待接入。沒有修改 Idle-RPG，沒有 commit、push 或部署。完成本階段後停下，等待使用者驗收，下一階段才處理九欄存檔與基本生活。
