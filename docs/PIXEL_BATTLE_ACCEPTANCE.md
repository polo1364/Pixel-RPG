# 野外交戰與介面驗收（2026-09-28）

## 本批範圍

階段 3 的第一個可玩批次：野外移動隨機遭遇→單場自動戰鬥→原勝敗結算→返回原地或青禾村。不是階段 3 全部完成。

- 村莊／城鎮是安全區；十個野外區域按原解鎖條件行走遇敵。已移除「搜尋敵蹤」按鈕與迎戰確認。
- 每場沿用原 1 AP 成本。切換戰鬥區域仍呼叫 `changeRegion`，依原規則重置該次進度。
- `generateEnemy`、`battle`、職業機制、技能、`victory`／`defeat` 及掉落原流程保留；新模組只負責入口、呈現、保存邊界及返回位置。移動遭遇細節見 [追加驗收](RANDOM_ENCOUNTER_ACCEPTANCE.md)。
- 勝利回原地；敗北／認輸按原規則恢復 10% 最大氣血、重置區域戰鬥進度並回青禾村。
- 新介面使用獨立原生 dialog，不搬入舊戰鬥 HUD 或舊戰利品視窗。中央接入既有怪物圖片；這些圖並非本批新製的像素怪物素材。角色仍使用已核准的九職業像素圖。
- 地圖新增角色／氣血／體力摘要；手機兩列標頭。戰鬥有敵我行動條、氣血、職業絕招蓄力、出生技能與即時紀錄；文字為 DOM 原生解析度。

## 修改清單

- 新增 `js/pixel-battle.js`、`css/pixel-battle.css`：原生交戰、結果收據、地圖 HUD 及響應式樣式。
- `js/game.js`：原戰鬥事件、保存／讀取／卸載及獎勵顯示的局部接線；`js/game3.js`：戰鬥期間舊快捷鍵互斥。
- `js/pixel-world-view.js`、`js/pixel-world-bridge.js`：移動遇敵入口、狀態列、回村與切圖互斥。
- `js/pixel-slots-ui.js`、`js/pixel-journey.js`、`js/pixel-life.js`：交戰／結算期間的操作互斥。
- `index.html`：載入新模組／樣式。
- 新增 `tests/test-pixel-battle.cjs`、`tests/test-pixel-battle-compatibility.cjs`。
- 更新 README、AGENTS、功能對照表與入口盤點 JSON；新增本驗收文件。

## 保存與互斥

`pixel_rpg_game_save` 九欄保存格式不變，各角色新增 `pixelBattle`：版本、階段、區域、敵人識別、原位置、結果及收據。戰鬥快照仍使用原 `activeEncounter`。

- 開戰先扣 AP 並寫入敵人快照；保存失敗回復記憶體狀態，未開戰也未扣 AP。
- 原勝敗流程的中途存檔暫緩，最後一次保存同時寫入獎勵狀態及結果收據。
- 保存失敗停在收據頁；「重試保存」只重寫資料，不再執行勝敗／發獎。
- 重新整理後按「載入遊戲」，恢復原交戰或收據。新地圖戰鬥不走原卸載時取消敵人的流程，不重新收費。
- 未完交戰／待確認收據不另計同時段的離線收益。一般角色載入仍沿用原離線流程。
- 戰鬥與結果頁禁止移動、切圖、角色切換、行旅操作及另開放置探索。關閉結果頁後恢復地圖控制。
- 自然恢復沿用原規則，因此長時間離線後 HP／AP 可因自然恢復增加。

## 本次驗證

### 靜態、資料與 HTTP

- `node --check`：本批新增／變更 JavaScript 語法檢查。
- 四項基底回歸：`test-region-world-system.js`、`test-region-expedition-progress.js`、`test-region-world-save-migration.js`、`test-combat-turn-runtime.js` 通過。
- `tests/test-pixel-save-slots.cjs`：38 項通過。
- `tests/test-pixel-world.js`：118 個地圖／難度定義加無盡變體，3757 項通過。
- `python tests/test-serve.py`：6 項通過；8322 身分端點與首頁 HTTP 200。`python tools/serve.py --no-browser` 識別並沿用已啟動的 Pixel-RPG，未新增重複服務。
- `tools/inventory-pixel-features.py`：重新盤點 66 sources、45 modals、474 event entries；盤點不代表所有入口已整合。

### 真實瀏覽器操作（隔離 Chromium context）

- `tests/test-pixel-battle.cjs`：36 項通過。桌機 1440×900、手機直向 390×844、橫向 844×390；入口、實際步行遇敵、圖片載入、版面與觸控尺寸、鍵盤互斥、認輸回村、交戰刷新、結果刷新、AP 不足、開始／結算保存失敗重試、原勝利結算及獎勵不重複。
- `tests/test-pixel-battle-compatibility.cjs`：31 項通過。九職業各自創角並真正開戰，原職業 runtime 初始化、專屬呈現與恢復；移動遭遇只扣一次；滿背包容量、勝利保存失敗和連點重試不重發。
- 回歸瀏覽器：原生行旅 46、交易安全 28、清晰文字／載入入口 61、NPC 路徑／手機版面 43、存檔恢復 10 項通過。
- 戰鬥測試以隔離角色定位至山麓可走通道，再用鍵盤移動遇敵；勝利／滿包情境用測試用裝備與容量，不代表新手平衡驗收。NPC 路徑測試另以真實鍵盤走訪村莊、進出山麓。沒有修改使用者瀏覽器存檔。
- 證據：`tmp/battle-qa/results.json`、`compatibility.json`，及 `desktop/portrait/landscape-{map,combat,defeat}.png`、`desktop-victory.png`。其他回歸證據在各測試既有目錄。較早的 `*-failure.json` 是修正前診斷，最新通過結果以上述 results 為準。

## 未完成與限制

- 九線序章、任務引擎／NPC 任務、劇情獎勵尚未接入；副本、時辰秘境、五行、無盡塔仍為場景勘察。
- 目前已改為步行隨機遇敵的一場野外交戰，不包含放置探索的非戰鬥事件；放置修行的新介面留後续批次。
- 九職業入口相容性已測；全部高階成長、裝備組合與十區難度平衡未做窮舉驗收。舊版未標記 `pixelBattle` 的戰鬥存檔仍走原恢復流程。
- 真正儲存空間故障期間，未成功寫入的最新進度無法保證跨關頁保存；畫面會保留並要求重試。已保存收據不會再次發獎。
- 不修改 Idle-RPG、不 commit／push／部署。下一批可接任務引擎與九職業序章，等待使用者驗收本批後再進行。
