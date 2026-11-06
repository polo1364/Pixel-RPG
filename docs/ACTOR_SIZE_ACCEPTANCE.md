# 角色／NPC 尺寸與行走身高修復 — 2026-09-30

## 根因與修改

原 NPC 會先去掉透明留白，再以可見輪廓繪製為 48 像素高；玩家卻將整個 64×64 格子原尺寸畫出。九職業素材的站立輪廓高度介於 42–52 像素，行走輪廓介於 47–52 像素，並不是每格人物一樣高。護法背面與劍仙正面都是從站立 42 變成行走 52，約增高 24%。量測來源見 `tmp/actor-size-qa/before.json`。

- `pixel-character-art.js` 在素材首次繪製時，量測全部方向／幀的 alpha ≥128 輪廓，快取於該圖片；後續繪製不逐幀掃描像素。
- 站立與行走完整姿勢共用 `figureHeight=48`，長寬按同一比例縮放，固定可見腳底基線；保留原圖的水平腳底錨點。沒有拆接肢體、單獨拉長身體或重畫角色。
- NPC 沿用原輪廓裁切，但高度改讀同一常數，寬度亦使用精確等比例倍率。
- 創角四方向預覽由 CSS 原圖格切換改用同一 Canvas 繪製器，避免創角頁繼續出現相同身高變化。只有創角頁顯示時執行預覽迴圈；保留 reduced-motion 偏好，以站立格取代動態。
- 實際 PNG、角色立繪、正面／左右／背面動作內容、原四幀循環 `[1,2,3,4]`、移動／碰撞／互動距離與玩家資料均未修改。

可見輪廓包含原圖的服裝、髮飾與武器；統一身高基準，不把不同身材與裝備強制拉成同寬。近鄰採樣後實際不透明像素高度為 47–48 像素（最多一像素量化差），不再有原先十像素的站立／行走跳變。

## 本次驗證

| 檢查 | 本次結果 |
|---|---|
| `tests/test-pixel-actor-size.cjs` | 782 項，HTTP 14 檔，零 pageerror |
| 九職業全部 180 格 | 每格目標高 48、長寬倍率一致、腳底基線固定；不透明像素高 47–48 |
| 全部 27 種 NPC | 經實際世界繪製器繪製；共同高度與長寬倍率通過 |
| `tests/test-approved-walk.cjs` | 1892 項通過；原圖格逐像素比對仍符合既有核准素材 |
| `tests/test-pixel-phase1.cjs` | 391 項通過；創角預覽、九職業、出生／地圖往返與桌機／手機 |
| `tests/test-pixel-npcs.cjs` | 799 項通過，131 張地圖的 NPC 配置 |
| `tests/test-pixel-npc-collision.cjs` | 460 項通過 |
| `tests/test-pixel-npc-collision-browser.cjs` | 49 項通過，桌機及手機直橫向實際輸入、阻擋與交談距離 |
| 原四項回歸 | world-system、expedition-progress、world-save-migration、combat-turn-runtime 均通過 |

### 實際操作與 HTTP 邊界

- 隔離 Chromium context：1440×900 桌機、390×844 手機直向、844×390 手機橫向。九職業四方向行走測試使用真實鍵盤／CDP 觸控事件，並檢查停止後方向不變、回到站立格、不因行走結算資源。
- 三種尺寸均驗證九職業創角預覽呼叫共享繪製器；reduced-motion 顯示站立；離開創角後停止預覽迴圈。未宣稱實體手機測試。
- 8322 既有服務經 `tools/serve.py --no-browser` 確認為本專案後重用。index、四份 JS／CSS 及九張行走圖，共 14 檔 HTTP 200，SHA-256 與磁碟相同。
- 本批沒有戰鬥／獎勵修改；驗證沒有使用玩家現有存檔。沒有修改 Idle-RPG，沒有 commit／push／部署。

### 測試修正紀錄

- 創角新 Canvas 起初使用 `data-direction`，與地圖方向鍵選擇器衝突；已改為獨立 `data-preview-direction`，重新通過九職業觸控步態驗證。
- 舊 phase1 測試直接暫停 CSS animation；改用 Canvas 後 `getAnimations()[0]` 不存在。測試已更新為觀察實際預覽經共享繪製器播放完整四幀，未略過原驗證目的。
- 新比較頁初次缺根目錄 base，造成圖片路徑錯誤、等待逾時；已修正測試產物路徑。NPC 測試圖改採覆蓋 Canvas，保留底層遊戲 DOM，避免測試移除介面引起背景更新錯誤。最終結果零 pageerror。

## 產物與修改範圍

- 新增：`tests/test-pixel-actor-size.cjs`、本文件。
- 修改：`js/pixel-character-art.js`、`js/pixel-world-renderer.js`、`js/pixel-onboarding.js`、`css/pixel-onboarding.css`、`index.html`、`tests/test-pixel-phase1.cjs`、README、AGENTS。
- 首批備份時間：`tmp/actor-size-backup.txt`；後續修改檔依各自 timestamp 備份。差異：`tmp/actor-size-qa/batch-diff.txt`。
- 數據：`measurements.json`（180 格）、`npc-measurements.json`（27 NPC）、`results.json`；均在 `tmp/actor-size-qa/`。
- 視覺：`nine-idle.png`、`nine-walk.png`（上排舊尺寸／下排新尺寸）、`npc-all.png`、三尺寸 `creation-*.png`／`map-*.png`。
- 動態比較頁：`http://127.0.0.1:8322/tmp/actor-size-qa/preview.html`，可切換站立／行走。

這次為使用者追加的比例修復。原分批整合的下一項仍是完整操作說明。
