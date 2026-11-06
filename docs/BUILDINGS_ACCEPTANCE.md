# 房屋進出、自動切圖與列表擴寬（2026-09-28）

> 後續更新（2026-09-28）：青禾村客舍兩張床已接入免費補滿氣血，按 E／休息，成功後保存；體力、靈石與物品不變。滿血不重複保存，存檔失敗還原氣血。青雲城客棧費用另定，暫不回血或收費。下文「未增加住宿回血」與測試數字為房屋初版的歷史範圍。新功能瀏覽器驗證 `tests/test-pixel-inn-rest.cjs` 共 51 項通過（桌機鍵盤、手機直／橫向 CDP 觸控模擬；非實體手機），結果在 `tmp/inn-rest-qa/results.json`；現行地圖可達性檢查為 4,029 項、NPC 碰撞 460 項，四項既有回歸與 8322 首頁／修改腳本 HTTP 200 通過。

## 成果與範圍

青禾村 4 棟、青雲城 8 棟既有房屋新增可行走室內。房門、村口、野外與副本入口在實際移動接觸門檻時自動處理，不需再按「進入」。有多個難度／目的地的入口先自動開啟選擇；仍需選擇目的地。NPC 與家具仍以 E／互動鍵操作。

| 地圖 | 房屋 | 室內操作 |
|---|---|---|
| 青禾村 | 青禾客舍、村長家、百草藥鋪、爐火鐵匠鋪 | 保存、屬性、一般補給、裝備整理 |
| 青雲城 | 青雲補給所、聽風藏書閣、問玉齋、百器堂 | 一般補給、出生技能、屬性、裝備整理 |
| 青雲城 | 雲來客棧、青石居、鑄雲工坊、修習堂 | 保存、保存、裝備整理、出生技能 |

每間房屋有自己的地圖 ID、家具與碰撞，出口返回同一房屋門外。進出停止按住的移動；接觸門檻鎖定直到離開範圍，避免原地重進、關閉選擇後立即重開、讀檔在門檻上立即傳送。室內沿用位置保存，安全區不隨機遇敵。世界總覽在室內標示所屬城村。

背包、商店清單改全寬，移除常駐右側說明；選取後進入詳情／操作，返回可繼續瀏覽。維持原翠綠米紙風格。手機商品卡加高，價格不溢出卡片。

## 畫風與素材

室內初始色塊雛形已替換為圖集素材，參照現有 `assets/pixel-world/props.png`、`terrain.png` 的細緻像素、正面略俯視鏡頭與木石配色。原戶外圖集沒有替換。新增 `interior-tiles.png`（2×2 地表／牆材質）及 `interior-props.png`（4×4 透明家具圖集）；家具保持原圖寬高比例，沿腳底排序，文字另由程式繪製。各房型共用材質與家具，布局依客舍、藥鋪、書房、鐵匠等用途配置，未宣稱每間都有獨立手繪全景。

素材使用內建 imagegen，未使用 CLI。生成用的完整提示詞與引用記錄見 [室內素材記錄](INTERIOR_ART_PROMPTS.md)。原始圖集完整保存，僅 Canvas 繪製時取格，不修改既有圖片。

## 本次驗證

### 程式／資料檢查

- `node --check`：`pixel-journey.js`、`pixel-world-data.js`、`pixel-world-view.js`、`pixel-world-renderer.js`。
- `node tests/test-pixel-world.js`：130 個地圖／難度配置與額外無盡樓層，4,021 項通過。全部出生點、出口與操作地標的 BFS 可達、碰撞、進入規則與固定布局檢查通過。
- 四項既有回歸（區域世界、遠征進度、舊區域存檔遷移、戰鬥回合）均通過。
- `python tests/test-serve.py`：6 項通過。
- 靜態功能盤點：66 個來源、45 個原視窗、474 個事件入口；此數字不代表全部功能已接入。

### HTTP

`python tools/serve.py --no-browser` 重用本專案 8322 服務；首頁、主題 CSS、行旅 JS、世界資料／視圖／繪製 JS、兩張新室內 PNG 均回傳 200。沒有關閉其他服務。彙整在 `tmp/buildings-qa/verification-summary.json`。

### 真實瀏覽器輸入（隔離角色）

| 測試 | 通過 | 證據 |
|---|---:|---|
| `test-pixel-buildings.cjs` | 100 | `tmp/buildings-qa/results.json`，室內截圖 |
| `test-pixel-jade-ui.cjs` | 82 | `tmp/jade-ui-qa/results.json`，列表與詳情截圖 |
| `test-pixel-journey.cjs` | 46 | `tmp/native-journey-qa/results.json` |
| `test-pixel-phase2-layout.cjs` | 43 | `tmp/phase2-qa/layout-results.json` |
| `test-pixel-battle.cjs` | 36 | `tmp/battle-qa/results.json` |
| `test-pixel-random-encounters.cjs` | 35 | `tmp/random-encounter-qa/results.json` |

尺寸：桌機 1440×900、手機直向 390×844、橫向 844×390。手機為 Chromium 觸控模擬，未測實體手機。共 342 項瀏覽器斷言，與 4,021 項資料檢查分開計算。

房屋測試先在隔離角色中放置到門口附近，再用實際鍵盤或方向按鈕跨門檻；沒有宣稱走完整座城往返所有房屋。桌機逐棟驗證 12 間，手機兩尺寸驗證客舍、藥鋪、村口雙向切換、室內商店互動。桌機另驗證讀檔保留室內、門口重載不重進、等級不足無法自動越界、多目的地選擇關閉後不重開。NPC 路徑、基本交易、戰鬥與隨機遭遇各用既有測試回歸；皆未出現 pageerror。

畫面預覽：`http://127.0.0.1:8322/tmp/jade-ui-qa/preview.html`，可選室內、背包、商店與尺寸。每張新室內截圖等待材質／家具解碼，再繪製保存。

## 檔案與邊界

修改 `js/pixel-world-data.js`、`js/pixel-world-renderer.js`、`js/pixel-world-view.js`、`js/pixel-journey.js`、`css/pixel-theme.css`；新增兩張室內素材、`tests/test-pixel-buildings.cjs`，更新 `tests/test-pixel-jade-ui.cjs`、README、本驗收／素材記錄、原生 UI 驗收、世界歷史說明與功能盤點。

房屋服務接上目前已完成的原生操作，不增加鍛造、住宿回血、任務或新獎勵。副本仍只有場景試走，進入限制保留，不扣費、不通關、不發獎。一般補給沿用現有商店招牌／商品，不宣稱城內各店已有獨立商品系統。室內 NPC 劇情未新增，原村民／城民仍在戶外。保存仍使用 `pixel_rpg_game_save`，未改玩家存檔、未修改 Idle-RPG，沒有 commit、push 或部署。
