# 隨機寶箱驗收 — 2026-09-30

本批只修改 Pixel-RPG。未修改或啟停 Idle-RPG，未 commit、push 或部署；瀏覽器測試使用新建的隔離 context。

## 已接入的玩法

- 台灣時間 00:00／06:00／12:00／18:00 刷新；每角色獨立隨機種子。每輪從出生點可抵達的地圖格子抽選，避開 NPC、出生點、入口、設施及物件；候選充足時排除上輪位置，沒有預設座標清單。
- 每張地圖 0–3 箱（各副本主題共用 0–3 箱），含零箱；屋內不出現寶箱（2026-12-27 調整，原為野外 0–4、屋內 0–2）。舊存檔中屋內或第四個箱子不再顯示，下次刷新即清除；同輪切圖及讀檔保持位置與數量。位置不足會減量，箱子可穿行，不會堵路。
- 一般副本各難度、每種五行秘境各層及整座無盡塔共用各自主題額度。開過的箱子在原地顯示空箱，在同主題其他樓層不再出現。
- 地圖靠近後 E／互動，桌機 hover、點選資訊卡及手機觸控；不自動開箱。方向鍵選擇開箱操作；行旅選單新增「尋寶紀錄」。
- 獎勵／空箱／陷阱為 50%／25%／25%。獎勵抽 1–3 項，每項等機率裝備／補給／材料，允許重複與混合。裝備呼叫原 generateItem 並提供開箱當下等級、境界及本輪最高等級解鎖區域，沿用原品質與套裝機率。
- 補給與材料級距為 1–25／26–50／51–75／76+。藥品 1–2 個；小中大極品回血丹、小中大大回氣丹。材料數量 1 至級距編號，前兩級靈草／玄鐵，後兩級加入珍草／精金，分別進煉丹／鍛造欄位。
- 陷阱等機率扣最大氣血 10% 向上取整（存活角色至少 1）、體力 5、現有靈石 2% 向下取整且最多 200。資源不足扣到下限，不毀損裝備。

## 保存與錯誤處理

`gameState.pixelTreasure` version 1 保存 seed、epoch、maps、previous、opened、pending、held、history。地形本身不改，地圖碰撞也不增加寶箱障礙。

先固定結果與實際物品並保存 prepared receipt，再以原 addToInventory（含自動整備）／材料欄位／資源扣除結算，最後一次保存已開記錄。結算中禁止內部自動整備提早存檔；失敗還原整份遊戲狀態至 prepared receipt，重試及重載不重抽。

滿包物品進 held，從紀錄逐項領取，失敗仍保留；不因刷新或迭代過期。最近 40 次結果供查看，當輪 opened 全量保留至刷新。pending 存在時停止移動、其他行旅功能導回結算、禁止切換角色。

刷新遇對話／戰鬥／待結算先延後；離線只補到目前輪次，時間倒退不倒退 epoch。舊角色首次進圖補入欄位；仍使用既有九欄保存、舊檔備份、匯入匯出及衝突檢查。迭代沿用原重置程序，保留新增尋寶狀態。

## 本次驗證證據

### 自動與靜態檢查

- `node tests/test-pixel-treasure-core.cjs`：27,674 assertions 通過。全 catalog 加高塔樣本地圖的候選位置／重載／刷新、數量、固定台灣時區邊界、延後刷新、倒退時鐘、共用 group，以及 12,000 次結果抽樣（5,968 獎勵／2,977 空箱／3,055 陷阱）。抽樣用於分布檢查，並非保證少量開箱比例。
- `node --check`：本批新增及修改 JavaScript 語法檢查。
- 四項既有回歸通過：`tmp/test-region-world-system.js`、`tmp/test-region-expedition-progress.js`、`tmp/test-region-world-save-migration.js`、`tmp/test-combat-turn-runtime.js`。

### 8322 HTTP

- 沿用已在 127.0.0.1:8322 監聽的服務，未另開服務或關閉程序。
- 瀏覽器測試對 index、核心／新模組／掛接腳本、CSS 及寶箱 PNG 共 11 個檔案取得 HTTP 200，SHA-256 與磁碟相同。這是服務內容證據，不代替下列操作證據。

### 實際瀏覽器操作

使用 Playwright Chromium 新 context；桌機 1440×900、手機直向 390×844、橫向 844×390，手機為觸控模擬，未在實體手機執行。

- `tests/test-pixel-treasure-browser.cjs`：49 checks（含上述 11 項 HTTP）通過；hover／手機點選、方向鍵、開箱、連點、讀檔不重抽、三種實際扣除、空箱、故障注入回滾與待領取、全 catalog 真實 NPC 避讓、排版，pageerror 為 0。
- `tests/test-pixel-treasure-safety.cjs`：29 checks 通過；原背包實際滿容量、live 時鐘邊界／倒退／離線跳輪、對話跨刷新、prepared 存檔後重载單次扣款、角色切換禁止、共用樓層 ID、實際迭代、九欄保存與匯入匯出、舊檔備份、分頁版本衝突；四級距實際生成器參數與補給、零資源陷阱、穿過寶箱不自動開啟及對話停止移動，pageerror 為 0。
- `tests/test-pixel-npc-homes.cjs`：95 checks 通過，涵蓋既有 NPC 入屋／互動三種版面回歸。
- 高階狀態、初始站位與隨機種子由測試 context 設定；開箱、觸控與鍵盤操作透過 UI 執行。九欄隔離／匯入匯出與樓層共用檢查呼叫真實資料模組，未宣稱從頭玩完九角色與所有副本。

結果位於 `tmp/treasure-qa/results.json`、`safety.json`；三尺寸各有 `*-map.png`、`*-discovery.png`、`*-result.png`。已檢视畫面並修正紙色背景的文字對比。

重跑瀏覽器測試前設定：

```powershell
$env:PLAYWRIGHT_MODULE='C:/Users/User/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
node tests/test-pixel-treasure-browser.cjs
node tests/test-pixel-treasure-safety.cjs
```

## 開箱特效（2026-12-27）

- 順序固定：蓄光 → 開蓋 → 特效演完一次 → 標題與獎勵出場。一箱多樣時只演最大獎（裝備看品階，其次珍稀材料、丹藥、普通材料），獎勵仍全數發放。
- 武器、護具、飾品、氣血丹、回氣丹、靈草、珍草、玄鐵、精金、三種陷阱與空箱共 13 段；裝備依品階分五級，逐級加上光環、光柱與法陣、祥雲與盤旋靈光、五行靈珠與金龍。套裝至少第三級。
- 獎勵在演出前已結算存檔；點任意處可跳過，減少動態時不播放。主體圖 `assets/pixel-world/chest-fx*.webp` 由 Codex CLI 以寶箱圖為筆觸參考生成，光效以高解析度繪製，與寶箱精細度一致。程式在 `js/pixel-chest-fx.js`，測試為 `tests/test-pixel-chest-fx.cjs`。

## 素材與已知邊界

2026-12-27 起改用四款寶箱：青石玉璧匣、古銅饕餮鼎箱、烏木祥雲箱、行腳藤編箱（`assets/pixel-world/treasure-chest-*.webp`），由 Codex CLI 內建生圖產生，原圖與紀錄在 `art-source/treasure-chests-20261227/`。樣式由寶箱編號決定，讀檔不變，同一張地圖不重複；地圖上每格繪製 34×34。以下為原版素材紀錄，`treasure-chests.png` 保留但遊戲不再載入。

`assets/pixel-world/treasure-chests.png` 由內建 imagegen 生成，透明底、左閉箱右空箱；接入地圖深度排序，地圖每格繪製 44×44，實體可見箱身約 32px。沒有另改人物、NPC 或地形畫風。

生成 prompt：

> Create a single transparent PNG sprite sheet for a Chinese xianxia top-down pixel-art RPG. Two equal square cells SIDE BY SIDE, closed wooden treasure chest on LEFT, exact same chest opened and EMPTY on RIGHT. No other objects, NO text, no borders, no glow or contents. Each chest centered horizontally in its half, same ground baseline at 80% of image height. Full sheet 2:1 aspect. Orthographic three-quarter overhead view, front facing viewer (not isometric diamond). Chest weathered dark warm wood, dull antique brass bands, small jade clasp; moss flecks. Rich detailed pixel art with crisp pixel clusters and limited earthy palette matching classic forest village RPG sprites. Visible top and front, no blurry painting, no photorealism, no UI, no background, real transparent alpha. Chest width 65% of each cell. Open lid rises above body while body matches closed cell exactly. Intended displayed width32px per chest, legible silhouette.

採本機時間及本機存檔，沒有伺服器權威時鐘；不防手動改檔或匯入較舊備份。瀏覽器關閉後不執行背景計時，重開時更新到當前輪次。本批沒有接入尚未完成的其他便利功能。
