# 天賦命盤與流派共鳴驗收

日期：2026-09-29。修行成長第七批；僅修改 Pixel-RPG。

## 本批可操作內容

- 行旅選單 → 修行成長 → 天賦命盤／流派共鳴；青禾村秦朔亦提供兩個對話入口，既有修行／功法入口保留。
- 天賦頁以三系升級卡展示 14 項天賦：戰鬥 5、防禦 4、資源 5。顯示可用／累積迭代點、迭代次數、目前等階、下一階有效加成、所需點數、滿階與不足狀態。
- 流派頁以四道選擇、三階門檻與來源帳頁配置主修；五行起手另設木、火、土、金、水按鈕。顯示預選、啟用、距門檻差額與每筆實際來源，可展開原可用來源資料。
- 既有 `talents-hero.webp`、`talent-atlas.webp` 的 14 個天賦格及第 15 格共鳴徽記已接入；四道使用現有功法／靈獸插圖。數值和說明均為 HTML 文字。
- 方向鍵可選三系頁籤、四道主修、五行及確認按鈕；確認／取消、桌機與手機捲動操作沿用新行旅介面，不開舊視窗。

## 保留的原規則

### 天賦

- 升級仍呼叫 `upgradeTalent`，價格、最大等級、當前等級索引及加成來自 `ITERATION_TALENTS`，沒有新增前置樹、角色／境界門檻、免費點數或退點流程。
- 原戰鬥屬性倍率 `PLAYER_PROGRESSION_BALANCE.talentCombatScale` 為 1.55；頁面將攻、防、生命、暴擊、暴傷、魔尊傷害、減傷、吸血換算後顯示。最大體力及資源類不乘此倍率，最終角色屬性仍沿用上限與整數取整。
- 原「靈石大師」實際是碎片加成；2027-01-01 改名為「碎片大師」，並讓碎片加成真的套用在野外戰鬥掉落與探索事件的裝備碎片（先前只顯示、沒有作用）。起始靈石只在下次原迭代重置生效，不立即發錢。2027-01-02 起每階由 +500 調為 +5,000（點滿 15,000），價格與階數不變。滿體力時提高上限亦保持原補至新上限行為。
- 本頁不執行迭代。已有迭代點可直接投入，沒有因新版教學或未接入的副本而再次鎖住舊角色。

### 流派

- 共鳴由原 `BuildResonanceSystem.createSnapshot` 計算，主修／起手使用原 `BuildArchetypeUI` 設定函式；原戰鬥橋接在每場開始建立配置快照，未改 `build-runtime`、來源表或戰鬥倍率。
- 暴擊劍修、五行術修、御獸召喚、反傷體修的 3／6 點可同時啟用；9 點還必須是目前主修。主修切換免費，未滿 9 點可預選，沒有新資格限制。
- 沿用原已學舊功法、技能、穿戴詞綴、出戰靈獸、同行旅伴及裝備稱號來源。相同來源去重；同件裝備只計第一個有流派標記的詞綴。來源不因新介面而增加。
- 原存檔最多保留三個出生技能；測試使用符合上限的資料。新版四十門功法不會自動變成舊流派表的四個功法來源，沒有加入新映射或獲取途徑。
- 新地圖介面依專案規則在戰鬥／結算期間禁止調整；原介面既有操作行為保留。

## 交易與存檔

原升級／設定函式新增 `{native:true}` 選項，略過舊介面重繪及原天賦日誌，回傳操作結果。價格及原計算不變。新介面暫停中途保存，操作完成保存一次；執行或保存失敗回復整份操作前 gameState 並重算。確認前後核對職業、迭代資料與共鳴來源，變更後拒絕過期操作，連點不重複扣點。

沒有新存檔結構，維持 `pixel_rpg_game_save` 及九角色欄位。測試皆為 Playwright 新建隔離 context，未修改玩家存檔。

## 本批驗證證據

- `node tests/test-pixel-builds.cjs`：64 項瀏覽器斷言通過。桌機 1440×900、手機直向 390×844、橫向 844×390；兩入口、14 天賦、方向鍵、有效倍率、無點數、取消、保存失敗回復、連點、實際攻擊增加、失效確認、四道來源、9 點主修、免費預選、五行、重載、無舊視窗及無橫向溢出。
- 同支測試另有 11 項 8322 HTTP 200 與來源 SHA-256 比對，與瀏覽器操作分開記錄。
- `node tests/test-pixel-builds-safety.cjs`：46 項瀏覽器斷言通過。14 天賦各自首階價格、最大體力、起始靈石未立即發放、反覆重算不累加、滿階、點數不足／確認後減少、戰鬥阻擋、起手存檔失敗、共鳴來源變動、來源名稱安全／旅伴中文名稱、重複裝備與首詞綴計點、不同低階並存、9 點限制、九角色實際切換／匯入匯出、秦朔兩對話入口及 6 張圖檔解碼。
- 同支安全測試從原地圖移動產生隨機遭遇，觀測原 `applyBuildCommands` 收到正數 `five_elements_bonus` 且 `element=fire`，證明新介面保存的起手進入正式戰鬥計算。未替換傷害計算或另發獎勵；此實玩證據僅涵蓋五行 3 點火行，四道其他情境由下列既有引擎測試覆蓋。
- 四項核心回歸通過：`tmp/test-region-world-system.js`、`tmp/test-region-expedition-progress.js`、`tmp/test-region-world-save-migration.js`、`tmp/test-combat-turn-runtime.js`。
- 六項共鳴回歸通過：`tmp/test-build-archetypes.js`、`tmp/test-build-resonance.js`、`tmp/test-build-runtime.js`、`tmp/test-build-save-migration.js`、`tmp/test-build-game-wiring.js`、`tmp/test-build-ui.js`。
- 相關回歸通過：`tmp/test-dynamic-iteration-requirements.js`、`tmp/test-player-stat-calculator.js`、`tmp/test-player-progression-terminology.js`、`tests/test-pixel-save-slots.cjs`（38 項）。修改 JS 語法、盤點 JSON／矩陣一致性另做靜態檢查。
- `tmp/test-iteration-system-integrity.js` **未通過**：其字串擷取器將 `exchangeShardForEquipment(equipmentIdentity,options = {})` 的預設物件誤認函式本體，於第 90 行 `vm.runInContext` 得到 `SyntaxError: Unexpected end of input`。對本批修改前 `game.js.bak.20260929-195917-179617` 執行同支測試亦得到相同錯誤；是既有測試擷取限制，未改與本批無關的碎片兌換程式，也未把此項算通過。

獨立 fresh-context read-back 已核對程式、原始備份、文件與測試產物，並以隔離瀏覽器發現旅伴來源顯示代碼的問題；修正及補測後增量審查通過。審查者未重跑全套測試。

結果：`tmp/builds-qa/results.json`、`safety.json`；最後旅伴名稱修正後的 11 項 HTTP 再比對見 `final-http.json`。桌機／直向／橫向截圖：`desktop/portrait/landscape-talents.png`、`-talent-upgrade.png`、`-builds.png`；實際遇敵：`desktop-combat.png`。早期失敗檔若留在同目錄，以最新 results／safety 為本批最終結果。

## 限制及下一批

- 手機是 Chromium viewport／touch 模擬，未驗證實體手機與長時間平衡；保存失敗證據為注入儲存例外，不宣稱所有媒介損毀可恢復。
- 本批完成既有天賦與流派配置操作，不新增四道來源、不改掉落或重做技能／戰鬥架構。
- 一般副本、時辰秘境、五行秘境、無盡塔、迭代的新介面及故事任務仍按矩陣待辦。修行各批已列出的原效果缺項亦保留，未宣稱整個階段 5 已完整完成。
- 下一批先接一般副本挑戰，等使用者驗收後繼續。

## 修改範圍

新增 `js/pixel-builds.js`、`css/pixel-builds.css`、`tests/test-pixel-builds.cjs`、`tests/test-pixel-builds-safety.cjs` 及本文件。

更新 `js/game.js` 的原天賦升級原生選項、`js/build-ui.js` 的原生設定選項，`js/pixel-journey.js`、`js/pixel-world-view.js`、`js/pixel-life.js`、`js/pixel-ui-art.js`、`index.html` 的入口、素材及快取版本；README、功能矩陣與入口盤點。

原檔備份後綴：`.bak.20260929-195917-179617`。所有產物與服務限 Pixel-RPG／8322；未修改 Idle-RPG，未 commit、push 或部署。
