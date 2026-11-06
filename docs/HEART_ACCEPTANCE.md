# 心境臺驗收

日期：2026-09-29。修行成長第六批；僅修改 Pixel-RPG。

## 本批可操作內容

- 行旅選單 → 修行成長 → 心境臺；青禾村蘇青蘅 → 觀心與淨心。原補給商店及百草丹房入口保留。
- 五心卡片：貪慾、嗔怒、愚痴、傲慢、猜忌。數值、主心魔、增長抗性、五階門檻、最近五筆該類來源及實際增減；十五張原心魔圖分三階展示，清明／微擾採滋生示意圖並明示。
- 打坐淨心：10 體力，最高兩種心魔各降低最多 8 點。相同數值沿用原類型順序；這與清心丹採用的主心魔判定不同。清心丹：丹房珍草 ×1、材料靈石 ×2，主心魔降低最多 15 點。沿用原即時耗材，不消耗行囊丹藥；滿包不阻擋淨心。
- 操作前確認實際減值及成本，清明狀態禁用操作；自然體力回復允許原確認繼續，確認時重查餘額。心魔／材料／角色變更須重新確認，戰鬥／結算期間禁止操作。連點僅結算一次。
- 已生效影響列攻擊、防禦、命中及閃避，來自原 `HeartDemonSystem.getEffects` 及 `recalculateStats`。失敗層數及餘悸另外顯示，淨心不增加抗性、不清除失敗層數或餘悸。試煉入口前往既有修行頁，遵守原突破條件。
- 心境臺開啟期間每秒更新餘悸倒數、資源餘額與淨心操作狀態；體力恢復足夠時按鈕會自動啟用，確認期間保持鎖定；餘悸到期重算屬性；重繪不重複建立計時器，關閉／切頁停止計時器。再次開啟時重算，涵蓋離開期間已到期的餘悸。本批沒有新增全域懲罰計時器。
- 翡翠／紙本風格、五心專屬圖、打坐與清心丹圖；方向鍵可巡覽分頁、五心及確認按鈕。手機直／橫向可捲動操作。

## 原流程缺陷修正及資料安全

- 原打坐／清心丹只改心魔值，沒有立即重算屬性。本批由原 `HeartDemonUI` 操作完成後重算，跨階段時立即反映角色能力；不另造心魔計算式。
- 原清心丹只扣 `player.alchemy.materials`，丹房會與 `cultivationSystem.alchemy.materials` 取最大值，可能恢復已花材料。本批操作前合併既有資料、操作後同步實際剩餘材料，保留原成本。
- 原函式新增原生選項與結果回傳；未改變原減值、打坐排序、主心魔決定方式。新介面在原函式執行時暫停中途保存，成功後保存一次；儲存失敗回復整份操作前 gameState 並重算屬性。證據限於測試注入的保存錯誤，不宣稱涵蓋所有儲存媒介損毀。
- 維持原心魔資料、來源上限、抗性、試煉規則及 `pixel_rpg_game_save` 九角色欄位。沒有新增事件獎勵、免費材料或新存檔命名空間。

## 驗證證據

以下均為本批執行。使用 Playwright 新建隔離 context 和人工設定的測試角色／資源；未操作玩家瀏覽器存檔。手機證據是 Chromium viewport／touch 模擬，未測實體手機。

- `node tests/test-pixel-heart.cjs`：58 項瀏覽器斷言通過。桌機 1440×900、直向 390×844、橫向 844×390；入口、五心、方向鍵、清明禁用、同值排序、確認／取消、雙擊、兩種操作保存失敗回復、即時屬性更新、滿包清心丹、實際歷史、材料同步、失效確認、幻境只讀、重載及無舊視窗。
- 同支測試另有 10 項 8322 HTTP 200 與本機來源 SHA-256 一致性檢查；HTTP 與操作結果分開記錄。
- `node tests/test-pixel-heart-safety.cjs`：42 項瀏覽器斷言通過。資源不足、不足體力自然回復後按鈕啟用、確認後體力下降／自然回復、抗性與失敗層數保留、材料變更拒絕、丹房不回補、戰鬥阻擋、減值下限、計時器單例／停止、餘悸到期／確認鎖、重算不累加、試煉入口、五事件只讀、前置悟道節點、九角色淨心與材料隔離、匯入匯出、缺少心魔資料的舊檔顯示、蘇青蘅實際對話及 17 張圖片解碼。
- `node tests/test-pixel-crafting.cjs`：既有丹房／鍛爐 83 項瀏覽器回歸及 11 項 HTTP 比對通過。
- 四項核心回歸通過：`tmp/test-region-world-system.js`、`tmp/test-region-expedition-progress.js`、`tmp/test-region-world-save-migration.js`、`tmp/test-combat-turn-runtime.js`。
- 相關回歸通過：`tmp/test-heart-demon-system.js`、`tmp/test-heart-demon-ui.js`、`tmp/test-heart-demon-save-migration.js`、`tmp/test-heart-demon-game-wiring.js`、`tmp/test-heart-demon-assets.js`、`tmp/test-cultivation-system-integrity.js`、`tests/test-pixel-save-slots.cjs`（38 項）。JS 語法、盤點 JSON 及矩陣一致性另作靜態檢查。

獨立 fresh-context read-back 已核對程式、文件及最新 JSON，修正體力回復後按鈕未更新的問題後，未發現尚存 P1／P2。審查者未另行重跑瀏覽器；AP 回復檢查以測試餘額 9→10 加時鐘推進驗證畫面同步，未等待實際兩分鐘自然回復。

結果：`tmp/heart-qa/results.json`、`safety.json`；截圖：`desktop/portrait/landscape-mind.png`、`-cleanse.png`、`-events.png`。丹器回歸證據在 `tmp/crafting-qa/results.json`。

## 已知限制與未完成

1. 五個幻境只有原選項與相對獎勵資料，沒有觸發頻率、獎勵基數、清明效果實作或執行結算。本批提供只讀預覽，沒有可點選的領獎選項，不宣稱心魔事件已可玩。貪慾事件另有原悟道節點前置，會讀取實際領悟狀態。
2. 正式增長來源目前只有原戰敗流程的嗔怒。貪慾額外獎勵、未準備突破、低血冒進、頻繁換裝等只有來源資料，未加入新的觸發或增長規則。
3. 原心魔的治療、製作成功率、悟道收益、魔尊承傷、隨從效果、流派共鳴、階段突破率與爆發暫停自然修為等欄位沒有正式消費端；頁面明示尚未生效。它們與已接入的試煉失敗層數懲罰不同，不可合稱完整心魔效果已完成。
4. 未測長時間戰鬥平衡，未新增完整故事／NPC 任務。相關缺項保留待辦，不因增加介面而視為整個修行階段完成。
5. 下一批為天賦與流派共鳴，等使用者驗收後繼續。

## 修改範圍與隔離

新增 `js/pixel-heart.js`、`css/pixel-heart.css`、`tests/test-pixel-heart.cjs`、`tests/test-pixel-heart-safety.cjs` 及本文件。

更新 `js/heart-demon-ui.js` 的原生操作結果／即時重算／丹房餘額同步；`js/pixel-journey.js`、`js/pixel-world-view.js`、`js/pixel-life.js`、`js/pixel-ui-art.js`、`index.html` 的入口與快取版本；README、功能矩陣與入口盤點。

原檔備份後綴：`.bak.20260929-194217-506092`。僅使用 Pixel-RPG 的 8322 服務，未修改 Idle-RPG，未 commit、push 或部署。
