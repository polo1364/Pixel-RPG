# 圖鑑與收集獎勵驗收

日期：2026-09-28。本批為收藏與養成第四批，一般圖鑑及討伐獎勵已接入；不代表階段 6 或五行秘境圖鑑全部完成。

## 操作成果

入口：行旅選單 → 收藏與養成 → 圖鑑。

- 妖獸志：十境 130 種，依區域、類型、發現／討伐／可領獎篩選，搜尋已發現名稱。未知不顯示名稱及圖片，遇見後顯示剪影，擊敗後開啟原技能、詞綴、掉落、累計擊殺及最高討伐境界。
- 4 種奇遇魔尊由區域篩選另行查看；保留獨立進度與里程碑，不計入 130 種十境進度。
- 器物錄：原目前目錄 88 件，分類、收錄狀態、套裝及取得次數。
- 旅伴錄：12 位隨從的歷史收錄、技能與三槽專屬行裝。隨從收錄保留歷史；行裝依原持有／快取記錄顯示，不額外創造永久行裝圖鑑資料。
- 術式錄：54 張現行修仙卡牌加 21 張舊式卡牌；依流派、舊式分類及收錄狀態查看。舊式卡牌使用文字記錄，不編造缺少的專屬圖像。
- 靈獸錄：三族十二形態的收錄與技能；沿用原 codex.pets 歷史，不因分解目前靈獸而清除收錄。
- 採索引、情報頁及收藏標本式布局，沿用現有圖片及翡翠／紙本配色。桌機及手機有各自排版，方向鍵／Enter 可選分類、索引、收藏及確認。一般選單與輸入欄使用原生鍵盤操作。

## 領獎及原規則

- 原一般圖鑑的手動獎勵為 10／50／100／500／1000 次妖獸擊殺里程碑；裝備、隨從、卡牌、靈獸收藏不新增一套手動獎勵。
- 每筆顯示原靈石、歷練、隨從碎片、裝備與稱號檢查資訊，確認後呼叫原 `claimMonsterReward`。獎勵數值仍由 `getMonsterReward` 提供，奇遇魔尊沿用 boss 表，副將沿用原預設 normal 表。
- 經驗仍按原領獎函式加入 player.exp，不另寫升級或結算流程。原稱號判斷仍照常執行，稱號配戴及完整操作頁不在本批。
- 裝備獎勵沿用原生成、背包及自動裝備／分解規則。若原入袋函式失敗，整筆不增加貨幣、不記已領，保留重試；不新增保底裝備或改掉落機率。
- 新介面在原同步指令執行期間暫緩內部 saveGame，最後保存一次。寫入失敗還原完整角色快照，含裝備、貨幣、收藏與領取記錄。
- 收據停用舊操作控制項；已領里程碑停用，重載與匯入仍依原已領記錄判斷。戰鬥／結算中不能開啟或領獎。

## 本批修復

1. 原流程在背包滿、裝備未入袋時仍發貨幣並標為已領。本批先重現失敗，再改為裝備成功入袋後才發其餘獎勵；失敗還原該次入袋附帶的狀態。
2. 原領獎未驗證里程碑是否屬於五個合法值，新增白名單驗證。
3. 旅伴同步只讀字串 ID，漏掉現在的 `{id, level, ...}` 持有格式；兩者均可同步，歷史取得時間保留。
4. 原卡牌圖鑑初始化只有 21 張舊式卡牌。改為保留舊目錄並加入現行模板；補錄目前持有的卡牌，往後取得時建立收錄，再走原記錄與稱號檢查。歷史已收錄不清除，原數字門檻不修改。

目前持有卡牌若缺少歷史取得時間，補錄使用現有 obtainedAt，否則記本次補錄時間，無法推回原始取得日期。已在這次修復前取得又分解、且原本沒有任何收錄的修仙卡牌，無法從現存存檔還原歷史，不自行猜測或補發獎勵。

## 修改檔案

- 新增 `js/pixel-codex.js`、`css/pixel-codex.css`。
- `js/game.js`：上述領獎、旅伴與卡牌收錄修復。
- `js/pixel-journey.js`、`js/pixel-world-view.js`：分類、按鍵與選單入口。
- `index.html`：載入新模組／樣式，Pixel 資源及 game.js 版本 `codex-20260928a`。
- 新增 `tests/test-pixel-codex-core.cjs`、`tests/test-pixel-codex.cjs`、`tests/test-pixel-codex-safety.cjs`。
- `README.md`、`docs/PHASE1_FEATURE_MATRIX.md` 同步已接入及待辦。

## 本輪瀏覽器驗證

所有測試使用 Playwright Chromium 隔離 context，不讀寫正式玩家的瀏覽器存檔。

| 檢查 | 通過 | 結果檔 |
|---|---:|---|
| 圖鑑操作及桌機／手機布局 | 121 | tmp/codex-qa/results.json |
| 九角色、匯入匯出、實際遇敵與收錄 | 29 | tmp/codex-qa/safety-results.json |
| 卡牌操作回歸 | 103 | tmp/cards-qa/results.json |
| 卡牌安全回歸 | 26 | tmp/cards-qa/safety-results.json |
| 生活與離線安全回歸 | 28 | tmp/native-journey-qa/safety-results.json |
| 翡翠介面回歸 | 82 | tmp/jade-ui-qa/results.json |
| 地圖載入與快取回歸 | 19 | tmp/map-load-qa/results.json |

圖鑑新增瀏覽器檢查 **150 項**；含本輪相關回歸共 **408 項**，錯誤清單皆空。

操作測試涵蓋未知／遇見／擊敗三狀態、篩選、搜尋空結果、所有五檔獎勵、取消、連點、滿包保留、騰出空間後重試、寫入前失敗回復、已領停用、奇遇獨立進度、各收藏分類及舊式卡牌、方向鍵與觸控分類、重載不重發。

安全測試由隔離九欄備份經原匯入介面載入，逐職業領取一筆獎勵再保存，核對九欄獨立的擊殺、已領與貨幣，再匯出／匯入。另以隔離角色實際走路隨機遇敵，觀察戰前記錄發現、勝利後只增加一筆擊殺、重載不重算；新取得修仙卡牌於開圖鑑前即有收錄，移除目前持有後重載仍保留歷史。既有未收錄持有卡也可補錄且不覆蓋舊式紀錄。

執行指令（本專案 8322 已啟動，Playwright 可由 PLAYWRIGHT_MODULE 指向既有安裝）：

```powershell
node tests/test-pixel-codex.cjs
node tests/test-pixel-codex-safety.cjs
node tests/test-pixel-cards.cjs
node tests/test-pixel-cards-safety.cjs
node tests/test-pixel-journey-safety.cjs
node tests/test-pixel-jade-ui.cjs
node tests/test-pixel-map-cache.cjs
```

## 資料／靜態與 HTTP

- `node tests/test-pixel-codex-core.cjs`：**83 項通過**，含五類型／五里程碑原獎勵、防重領、滿包完整回復、無效值、擊殺不足、奇遇紀錄、字串／物件旅伴相容。
- `node tests/test-pixel-save-slots.cjs`：**38 項通過**。
- 圖鑑／怪物目錄回歸：`tmp/test-expanded-monster-codex.js`、`tmp/test-region-monster-catalog.js` 通過。
- 卡牌資料回歸：`tmp/test-cultivation-card-migration.js`、`tmp/test-cultivation-card-economy.js`、`tmp/test-cultivation-card-runtime.js` 通過。
- 既有四項回歸：`tmp/test-region-world-system.js`、`tmp/test-region-expedition-progress.js`、`tmp/test-region-world-save-migration.js`、`tmp/test-combat-turn-runtime.js` 通過。
- 四份變更 JS 的 `node --check` 通過：game、pixel-codex、pixel-journey、pixel-world-view。
- 8322 HTTP：入口、28 份 Pixel JS／CSS、game.js、310 張不重複的既有圖片，共 **340 個資源**皆 200 且與磁碟位元組一致。證據：`tmp/codex-qa/http-results.json`；圖像清單由目前目錄取得，存於 `assets.json`。
- 修改前備份基準：`.bak.20260928-212203-821`。未以歷史報告代替本次驗證。

## 畫面及限制

- 桌機 1440×900、手機直向 390×844、橫向 844×390；面板不超出視窗、內容無意外水平溢位，手機索引列可橫向捲動。手機包含 tap 切分類，其餘以瀏覽器點擊／鍵盤操作，未驗證實體手機。
- 畫面：`tmp/codex-qa/desktop-bestiary.png`、`portrait-bestiary.png`、`landscape-collection.png`；同目錄有三版妖獸、旅伴明細及收藏共九張截圖。
- 高擊殺與獎勵測試使用隔離資料設定，不是自然遊玩刷滿 1000 次。存檔失敗注入為寫入前拋例外，不代表所有儲存損壞情境。
- 一般圖鑑已接入；五行秘境專用圖鑑／商人、每日任務、成就與稱號操作介面、其他成長、故事及副本仍待後續。旅伴靈石招募原價格缺失仍待處理。
- 沿用九欄與 `pixel_rpg_game_save`；未修改 Idle-RPG、正式玩家存檔，未 commit、push 或部署。
- 本批等待驗收，下一批為每日委託。
