# 法寶閣驗收

日期：2026-09-29。修行成長第五批；僅修改 Pixel-RPG。

## 本批可操作內容

- 行旅選單 → 修行成長 → 法寶閣；青禾村陸鍛 → 查看法寶與煉製。原裝備工坊、百煉鍛爐入口保留。
- 隨身法寶以御劍、護體、輔器三座器臺展示目前名稱、品質與保存的數值，沒有法寶時顯示空位。可直接查看此欄配方。
- 七式煉製：飛劍、靈劍、仙劍、護體甲、靈甲、儲物袋、聚靈器。顯示基礎數值、即時成功率、材料持有量／消耗、體力、成功／失敗經驗及同欄替換警告。
- 確認後呼叫原 `craftTreasure`。成功立即替換同類法寶並生效；舊法寶不保留、不退料。失敗消耗原材料／體力，保留原法寶。成品不放入行囊，滿行囊仍可煉製。
- 器物收藏列出既有 50 張鍛造配方，支援五類篩選、只看已有記錄，顯示最新品質／製作時間／保存數值。未知或舊檔遷移副本另外列示，不當作目前生效法寶。
- 沿用翡翠與紙本風格，原法寶圖集七格及 50 張鍛造圖全部接入。方向鍵可巡覽分頁、法寶欄位、配方及確認操作；手機直／橫向可捲動完成煉製。

## 保留的原規則與修正

- 七式材料、體力、配方最低品質、成品品質抽取與數值倍率沿用原 `FORGING_RECIPES`、`createForgedTreasure`，沒有另立配方或品質表。
- 成功率：原配方成功率 +（器道等級 − 1）×1% + 原器道道途成功率加成，上限 95%。未新增境界、區域、故事或配方解鎖門檻。
- 成功經驗 +15，達原等級 ×75 後升一級、經驗歸零；失敗只增加 5 經驗，不在失敗時升級。數值、成功判定 `<` 及歸零規則保持原樣。
- 法寶與百煉鍛爐共用器道材料／經驗。原 `craftTreasure` 只改 `player.forging`，擴充介面卻取它與 canonical 資料的最大值，導致材料消耗或升級歸零被舊值覆蓋。本批煉製前合併舊存檔資料，完成後在擴充顯示前同步 `cultivationSystem.forging` 和體力。
- 原生呼叫選項只略過舊視窗及中途日誌，並回傳本次結果；抽取與獎勵仍走同一原函式。介面暫停中途存檔，結算完成後保存一次。
- 確認時核對角色、材料、經驗、目前法寶、境界、區域及道途。自然體力回復不使報價失效，但實作時重查體力；戰鬥／結算中禁止煉製。
- 失敗保存或執行例外會回復整份操作前 gameState 並重算屬性。證據限於注入的存檔／抽取例外，不宣稱所有儲存媒介異常都可恢復。

## 驗證證據

所有操作使用 Playwright 隔離 context、隔離測試角色及人工設定的材料／器道條件，未修改玩家瀏覽器存檔。手機證據為 Chromium viewport／touch 模擬，並非實體手機。

- `node tests/test-pixel-artifacts.cjs`：73 項瀏覽器斷言。桌機 1440×900、直向 390×844、橫向 844×390；涵蓋入口、三欄／七式、方向鍵、材料不足、取消、連點、滿包、成功替換、失敗保留、存檔失敗回復、材料變更拒絕、攻擊生效、收藏篩選／空狀態、讀檔及版面。
- 同支測試另有 10 項 8322 HTTP 200 與來源 SHA-256 比對；HTTP 載入證據與操作斷言分開。
- `node tests/test-pixel-artifacts-safety.cjs`：38 項瀏覽器斷言。包含升級經驗歸零、不足體力／自然回復、成功及失敗結算保存異常、抽取例外、成功率上限、原法寶數值進入角色計算、反覆重算無累加、更換儲物袋不刪除溢出物品、未知記錄文字安全顯示、戰鬥阻擋、與擴充鍛爐交替扣料、九角色隔離、匯入匯出、舊存檔、陸鍛對話、51 圖檔解碼。
- 安全測試在瀏覽器內對七張配方各跑成功／失敗邊界，核對 `<`、材料、體力、經驗。此為 14 次原函式呼叫的程式檢查，並非人工操作 14 次。
- `node tests/test-pixel-crafting.cjs`：既有新丹房／鍛爐 83 項瀏覽器回歸、11 項 HTTP 比對通過。
- 四項核心回歸通過：`tmp/test-region-world-system.js`、`tmp/test-region-expedition-progress.js`、`tmp/test-region-world-save-migration.js`、`tmp/test-combat-turn-runtime.js`。
- 相關回歸通過：`tmp/test-cultivation-content-catalog.js`、`tmp/test-cultivation-system-engine.js`、`tmp/test-cultivation-system-integrity.js`、`tmp/test-cultivation-expanded-ui.js`、`tmp/test-cultivation-save-migration.js`、`tests/test-pixel-save-slots.cjs`（38 項）。修改的 JS 語法、盤點 JSON 及矩陣一致性另作靜態檢查。

結果：`tmp/artifacts-qa/results.json`、`safety.json`。截圖：`desktop/portrait/landscape-equipped.png`、`-forge.png`、`-collection.png`，以及三欄持有的 `desktop-full-altar.png`。既有鍛爐證據在 `tmp/crafting-qa/results.json`。

## 已知限制與未完成

1. 原法寶沒有手動卸下、保留被替換品、強化、回收或轉換流程；本批不憑空加入費用與玩法。原矩陣的泛稱「原解鎖、強化、裝備規則」已依實際七式流程更正。
2. 擴充鍛爐的 50 種器物仍只保存最新配方記錄，沒有穿戴及能力橋接；其中十種法寶也不例外。收藏頁明示，沒有把它們放入三個生效欄位。
3. 原法寶可帶 `equipmentAffix`，但現有詞綴戰鬥流程讀取一般裝備，不讀 `player.treasures`。附帶詞綴在法寶詳情及成品結果明示尚未生效；基礎數值、行囊容量與修煉效率仍沿用原運算。
4. 材料不足可使用既有戰鬥掉落與百煉材料箱流程，未新增免費材料。未測長時間戰鬥平衡，也未聲稱整個修行階段完成。
5. 下一批為心魔與淨心事件，等待使用者驗收後繼續。

## 修改範圍與隔離

新增 `js/pixel-artifacts.js`、`css/pixel-artifacts.css`、兩份 `tests/test-pixel-artifacts*.cjs` 與本文件。

更新 `js/game.js` 的原法寶煉製結果回傳／原生模式及材料同步；`js/pixel-journey.js`、`js/pixel-world-view.js`、`js/pixel-life.js`、`js/pixel-ui-art.js`、`index.html` 的入口與快取版本；README、功能矩陣及入口清單。

原檔備份後綴：`.bak.20260929-192019-308921`。維持 `pixel_rpg_game_save` 九角色隔離及 8322。未改 Idle-RPG，未 commit、push 或部署。
