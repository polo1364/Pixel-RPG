# 階段 2：角色存檔與基本生活

> 本文的舊生活視窗託管與舊 UI 測試為歷史紀錄。2026-09-28 起基本生活改採原生操作頁；現況及本次證據以 [NATIVE_JOURNEY_ACCEPTANCE.md](NATIVE_JOURNEY_ACCEPTANCE.md) 為準。
## 可操作範圍

- 主選單「角色名冊／匯入匯出」或行旅選單「九職業角色名冊」：九職業各一個角色欄，建立、切換、備份匯出／匯入、恢復備份。
- 新角色從青禾村出生；讀檔或再次進圖恢復位置及朝向。無效位置、碰撞位置、未解鎖／已過時辰的地圖回青禾村。副本試走保存原返回入口。
- 六位村民可走近交談，客舍保存、藥師商店、鐵匠整理裝備、教頭詳細屬性。
- 行旅選單直接開角色、詳細屬性、背包、一般商店；可開出生禮包、使用藥品、穿脫裝備及買賣。視窗承載原操作控制與結算函式，維持價格、隨機獎勵、藥效、容量及雙手武器規則。
- 常駐地圖、角色素材與既有十區／副本配置保留。新對話不提供章節任務或地圖戰鬥。

## 存檔契約與恢復

本批主要檔案：

- 新增 `js/pixel-save-slots.js`、`js/pixel-slots-ui.js`、`js/pixel-life.js`、`css/pixel-life.css`。
- 更新 `index.html` 載入順序；`js/game.js` 創角／存讀檔接點；`js/bag-enhance.js` 物品參照與點選詳情；`js/pixel-world-view.js`、`pixel-world-bridge.js`、`pixel-world-renderer.js` 的位置、服務入口與村民顯示。
- 新增 `tests/test-pixel-save-slots.cjs`、`test-pixel-phase2.cjs`、`test-pixel-phase2-layout.cjs`、`test-pixel-phase2-recovery.cjs`；更新 `tests/test-pixel-onboarding.cjs` 的九欄存檔測試資料。
- 更新 README、AGENTS、功能對照表、入口索引及其產生工具；新增本驗收文件與村民完整台詞文件，世界地圖舊紀錄加註歷史範圍。

`pixel_rpg_game_save` 保持同一隔離命名空間，容器格式為 `format: pixel-rpg-slots`、`schemaVersion: 2`、`activeId`、`slots`。欄位 ID 為 guardian、berserker、shadow、dao、iron、sword、chain、spirit、cloud。各欄保存完整既有 payload，包括未知欄位；角色內新增 `pixelWorld` 和 `pixelStory`。

- 舊單角色檔先解析出職業；第一次成功寫入前，先保存原字串至 `_legacy_backup_v1` 並讀回驗證，之後不覆蓋此遷移備份。
- 每次寫入前將現存根檔放入 `_backup`；匯入前另存 `_before_import`，不受後續自動存檔覆蓋。名冊提供「恢復上次備份」與「恢復匯入前備份」。恢復前另存 `_before_recovery`。
- 損壞或不支援版本的根檔禁止普通存檔／創角覆蓋；匯出可取回原字串。匯入／恢復先保存 `_damaged_backup`，備份失敗即停止。
- 主鍵只使用 localStorage，寫入並讀回一致才算成功；不把 sessionStorage／記憶體暫存當永久存檔成功。存檔失敗阻擋角色切換與新建角色開始，仍可匯出。
- 切換先保存出場角色，提交 activeId 後重載頁面清除全域狀態；卸載鉤子停寫，避免將舊角色寫入新欄。sessionStorage 切換旗標也必須能寫入。
- 單角色匯入只取代相同職業、保留其他欄；九欄匯入替換整包，操作前確認並備份。JSON、欄位職業、收藏集合及物品元素格式不合法時拒絕寫入。
- 戰鬥、探索待結算、無盡挑戰及離線／禮包獎勵視窗期間阻擋切換。離線收益仍走原讀檔流程，地圖進入等待結算完成。
- 同一存檔若被另一分頁更新，舊分頁寫入會拒絕並提示先匯出／重新整理；沒有自動合併兩個分頁的資料。

## 驗證紀錄

本批驗證使用獨立 Chromium context，未讀取、修改使用者既有瀏覽器存檔；未操作 Idle-RPG。

| 層級 | 指令／結果 |
|---|---|
| 純資料測試 | `node tests/test-pixel-save-slots.cjs`：38 項通過，含九欄隔離、原字串備份、寫入失敗、分頁衝突、損壞檔與匯入恢復 |
| 既有四項回歸 | `tmp/test-region-world-system.js`、`tmp/test-region-expedition-progress.js`、`tmp/test-region-world-save-migration.js`、`tmp/test-combat-turn-runtime.js`：均通過 |
| 地圖邏輯 | `node tests/test-pixel-world.js`：118 項地圖／難度定義與無盡變化，3757 項通過 |
| 桌機與九角色流程 | `node tests/test-pixel-phase2.cjs`：45 項通過，實際 UI 開禮包、使用、穿脫、買賣、九角色建立／切換、舊檔遷移、位置恢復、匯入匯出與失敗阻擋 |
| NPC／響應式操作 | `node tests/test-pixel-phase2-layout.cjs`：45 項通過；六 NPC 實際鍵盤路徑與交談、村／山麓往返、1440×900 桌機、390×844 直向、844×390 橫向、觸控方向鍵及道具操作 |
| HTTP 8322 | 已確認正確 workspace 身分；index.html、三支新 JS 及新 CSS 共 5 個 URL 均為 HTTP 200；`python tests/test-serve.py` 6 項通過 |

瀏覽器完整紀錄及圖片：`tmp/phase2-qa/results.json`、`layout-results.json`、`recovery-results.json`、`http-results.json`、`*-desktop.png`、`*-portrait.png`、`*-landscape.png`。測試存檔及圖片在忽略的 tmp；不得拿來覆蓋玩家存檔。

補充驗證：`node tests/test-pixel-phase2-recovery.cjs` 10 項通過，包含創角連點防重、首次寫入失敗／可見提示／重試、null 卡片匯入拒絕、匯入前名冊恢復、sessionStorage 失敗阻擋、單角色匯出、損壞 root 恢復。`node tests/test-pixel-onboarding.cjs` 42 項通過，涵蓋桌機／手機創角、讀檔、離線收益不重領與戰鬥延後進圖。出生技能鎖定、畫面顯示、主副手、出生禮包與重置卷軸的 5 支相關既有檢查也通過。8 支變更 JS 通過 `node --check`。

獨立審查：存檔第二意見提出的「匯入前備份無恢復入口」與「null 卡片通過格式檢查」已修復並有瀏覽器重現驗證。fresh-context 文件 read-back 核對六村民全部台詞、存檔契約、分階段邊界及證據；其發現的世界總覽過期生活提示已更新。

## 已修復與邊界

- 背包詳情原本依賴物件參照，自動存檔正規化堆疊後會失效；改用穩定 ID 取得當下物品，仍檢查物品存在與種類。瀏覽器刻意在詳情開啟期間保存，再按使用驗證。
- 手機道具詳情改為點選後保持開啟，避免移出／失焦事件提前關閉；使用、成功裝備或明確關閉後收起。
- 原樣式會讓關閉的新 dialog 保持顯示；已修正關閉選擇器優先度。移動在名冊與生活視窗開啟期間停止。
- 手機證據為 Chromium 觸控模擬，非實體 Android／iOS 裝置驗收。
- 村民目前共用現有 NPC 圖塊；九玩家職業保留各自專屬素材。本批沒有新增村民專屬立繪。
- 背包仍保留原強化／重鑄等按鈕；完整製作、技能成長、隨從養成等後續階段流程尚未逐項驗收，不提前標為完成。
- 存檔不能抵抗瀏覽器清除網站資料或磁碟損壞，名冊提供下載備份。保留既有戰鬥恢復資料與原結算，沒有新寫第二套戰鬥或獎勵流程。
- 99 章職業故事本批未實作；完整村民台詞、觸發條件與退出流程見 [PHASE2_VILLAGE_DIALOGUE.md](PHASE2_VILLAGE_DIALOGUE.md)。

下一階段是戰鬥／地圖橋接、任務引擎，以及九職業序章與青雲山麓篇。階段 2 交付後等使用者確認，不自動進入階段 3。無 commit、push 或部署。

2026-09-28 操作修正補充：移動卡頓、NPC 比例與底部對話介面的根因、變更及本次獨立驗證見 [MOVEMENT_DIALOGUE_FIX.md](MOVEMENT_DIALOGUE_FIX.md)。上方階段 2 原交付紀錄仍屬該批證據，不代表本次重跑全部流程。

同日追加 NPC 正面、不同身分外觀、其他地圖配置及方向鍵選項，最新範圍與證據見 [NPC_WORLD_ACCEPTANCE.md](NPC_WORLD_ACCEPTANCE.md)。本次已取代先前的「村民共用背面圖塊」，舊批數字及邊界保留作歷史紀錄。
