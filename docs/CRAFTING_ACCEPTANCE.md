# 百草丹房與百煉鍛爐驗收

日期：2026-09-29。範圍：Pixel-RPG 裝備與商業第五批，原擴充配方的地圖操作入口。

## 可操作成果

- 行旅選單新增「丹器製作」分類：百草丹房、百煉鍛爐。
- 青禾村藥師蘇青蘅可開丹房，鐵匠陸鍛可開鍛爐；既有補給商店與裝備工坊按鈕保留。
- 丹方 50、器方 50；使用 `CultivationContent` 的全部現有圖片，沒有新增素材或更換畫風。
- 種類、品階、可製作／未解鎖、名稱搜尋；方向鍵移動配方焦點、Enter 選擇。
- 桌機為配方目錄與製作台；手機直向切換目錄／製作台，橫向保留雙欄並可捲動。材料列為持有／需要，扣料前列出費用、成功率、失敗風險與實際效果。
- 製作完成顯示結果、品質、支出與經驗。鍛爐顯示該器方最新成品品質、時間與原基礎數值。

## 原規則與結算

資料：`js/cultivation-content.js`；核心：`js/cultivation-system.js`；既有生產入口：`js/cultivation-expanded-ui.js`。新 UI 不呼叫已被擴充目錄取代的舊版 `craftAlchemyPill`／`craftTreasure`，也不混用兩套價格或機率。

- 沿用配方的境界、區域、專業等級及配方資格。符合原條件的配方由原 `ensureState` 自動收錄。
- 每次製作扣除一份原材料與體力；失敗也全扣。擴充引擎成功經驗 `10 × tier`，失敗 `3 × tier`。
- 成功率採原配方並受原 5%～95% 限制；沒有加上舊版函式的等級或悟道增幅。品質極品 5%、上品 15%、良品 35%、普通 45%。
- 丹房與鍛爐各有材料帳；材料 `spirit_stone` 並非購物貨幣 `player.gold`。
- 修為丹呼叫原 `addCultivationExp`，套用修煉效率並可升層；突破丹原式為 amount 直接累加、上限 0.5，本批保留，UI 明示直接到達上限。
- 成功器方只寫 `player.cultivationSystem.artifacts[recipeId]`，再次成功覆寫同配方記錄；失敗保留原記錄。不是行囊裝備，滿行囊仍可製作，原規則沒有容量消耗。
- 確認時核對材料、配方、境界／區域與角色；自然 HP/AP 恢復不使確認失效，執行時再檢查最新體力及材料。連點只製作一次。
- 複製本角色遊戲狀態、暫停內部中途 save、沿用原 craftItem 結算，再保存一次。保存失敗或效果執行拋錯，還原材料、體力、經驗、效果及器物記錄；不修改其他角色。
- 戰鬥期間禁止開製作頁，確認時亦再檢查戰鬥。

## 本批修正與流程邊界

1. 原擴充製作先執行修為丹升層，再 commit 製作前的功法點數，會覆蓋升層獎勵。隔離實測從第 1 層升至第 5 層，修正前點數 0，修正後 40。現在把原升層後的點數帶回製作快照；未改點數獎勵。
2. 新丹房可能在同步製作途中觸發舊渡劫視窗或心魔戰鬥。新增可選 `deferTrials`，僅新丹房啟用：修為保留、一般升層照常，遇需要渡劫／心魔的境界門檻停留，等待修行介面接入。舊 addCultivationExp 呼叫不帶選項，行為保留。這不是已接入渡劫／心魔玩法。

## 已存在但尚未修復的缺項

以下來自現行擴充引擎，扣料前及規則區都有說明；本批未擅自補入新數值。

| 缺項 | 本批行為 | 待辦 |
|---|---|---|
| 30 張戰鬥／洗髓／輔助丹缺效果接收器 | 原本僅扣料、加經驗；沒有藥品入袋或生效 | 定義並接入各丹效果；部分資料甚至缺 stat／具體效用，不可猜值 |
| 50 器方缺穿戴／角色加成，飾品等也缺有效數值 | 僅保存各配方最新成品記錄 | 後續補齊器物用途與數值規格 |
| 擴充專業經驗未自動升級 | 累積經驗，保留舊檔已有專業等級 | 核對並補齊專業升級規則；不擅套已停用舊函式門檻 |
| 品質未改變效果倍率 | 顯示原抽出品質，效果沿原資料 | 後續定義品質倍率 |
| 突破丹資料 amount=5 起，但結算上限 .5 | 保留原直接到達 50% 上限 | 後續核對資料單位，不自行降獎勵 |

因此「配方介面接入」不代表所有丹器玩法或階段 4 完成。九線故事、五行商人及專門挑戰仍未接入。本批後停等驗收；下一批為修行境界與突破介面。

## 驗證證據

所有瀏覽器操作在 Playwright 新建隔離 context，未讀寫使用者實際瀏覽器存檔。

### 實際瀏覽器

- `node tests/test-pixel-crafting.cjs`：83 檢查。桌機 1440×900、手機直向 390×844、橫向 844×390。創角進圖、選單、配方篩選與搜尋、鍵盤／觸控、成功與失敗、連點、取消、存檔失敗回滾、資源變更、自然資源回復後確認、滿行囊、成品覆寫／失敗保留、讀檔與版面。
- `node tests/test-pixel-crafting-safety.cjs`：42 檢查。九角色切換及材料／經驗／器物隔離、匯入匯出、舊專業資料遷移、升層點數、渡劫門檻、突破加成、未接效果明示、材料不足、效果拋錯及重試、高階隔離角色、機率邊界、100 張圖片瀏覽器解碼、實際靠近兩位 NPC 交談與原隨機遭遇後禁入。
- 共 125 個瀏覽器檢查；兩份報告 errors 均為空。手機是瀏覽器 viewport/touch 模擬，未宣稱實機測試。
- 截圖：`tmp/crafting-qa/{desktop,portrait,landscape}-{alchemy,alchemy-result,forging}.png`。報告：同目錄 `results.json`、`safety-results.json`。

### HTTP

主測試另記 11 項 8322 HTTP 200 與本地 SHA256 相等：HTML、game.js、新 JS/CSS、擴充製作、行旅、地圖選單、生活、圖示模組、兩張代表配方圖。HTTP 與上述互動數分開記錄；100 張圖解碼屬瀏覽器資源檢查。

### 靜態與資料回歸

- 新增／修改 JavaScript 語法與入口盤點 JSON 解析。
- 原 cultivation-system-engine、save-migration、expanded-ui、content-catalog、system-integrity 五項通過。
- 原四項 region-world-system、region-expedition-progress、region-world-save-migration、combat-turn-runtime 通過。
- 九欄資料層：`tests/test-pixel-save-slots.cjs` 38 檢查通過。
- 完整性測試初次因舊函式擷取器把參數預設 `{}` 當函式起點而失敗；改用 `options=null` 與可選存取後通過，未修改測試斷言。

## 修改與隔離

新增 `js/pixel-crafting.js`、`css/pixel-crafting.css`、兩份 crafting 測試與本文件。修改 game、cultivation-expanded-ui、pixel-journey、pixel-world-view、pixel-life、pixel-ui-art、index、README 與兩份功能盤點。舊檔修改前已 timestamp 備份。

全部產物在 Pixel-RPG。沿用 8322 現有服務、`pixel_rpg_game_save`。沒有操作 Idle-RPG、commit、push 或部署。
