# 靈根養成與天時命格驗收

日期：2026-09-29。修行成長第二批；只修改 Pixel-RPG。

## 操作成果

- 行旅選單 → 修行成長 → 靈根養成／天時命格。青禾村阿榆提供「觀照本命靈根」，沈長青提供「觀天悟命」；原對話及服務保留。
- 靈根頁使用獨立養成台、五階進度與六種名錄；選擇名錄只看說明，不能換靈根。缺材料、天品及無效品質會阻擋升品。
- 命格頁分成天時觀測與本命星籙；免費取得、等級、當前加成、持有功法點數與升級費用直接顯示，最高十級。甲子圖譜另行展開，不常駐占位。
- 沿用翡翠／紙本畫風。接入 cultivation-systems-atlas 的六種靈根，四張 cycle-atlas 的六十甲子；命格沿用相應甲子圖。
- 方向鍵可在名錄、頁籤、確認按鈕間移動，Enter 執行；手機可捲動操作，返回地圖會停止本頁計時器。

## 沿用規則與保存

- 原 `detectSpiritRoot`：五行均勻選擇，另有 5% 變異判定；一般下品、變異極品。原創角行為保留；缺靈根的舊角色可從新頁確認檢測。
- 原升品每次消耗一顆名稱包含「靈根丹」的物品，從行囊尾端開始扣除，保留堆疊規則；不改類型，最多天品。
- 品質倍率 `1 + quality × 0.2`；顯示的當前靈根加成包含原 `spiritRootScale=1.35`。最終屬性仍遵守原上限。
- 原 `MINGGE_DATA` 十種均勻隨機初悟；首次免費。升級費用為目前等級 × 100 功法點數，加成倍率 `1 + (level−1) × 0.1`，最高十級。點數以原 canonical cultivationSystem 為準。
- 先確認，再重新核對材料／點數／等級。沿用原養成函式及 `recalculateStats`，最後保存一次；存檔失敗還原整份 gameState。連點不重複扣料，戰鬥／結算期間不可養成。
- 修正原升品在完整重算前又套一次靈根屬性的重複取整；新頁缺靈根檢測也延後至完整重算。舊缺品質角色按原顯示預設的下品升級，避免 undefined 自增成 NaN。
- 開頁與開頁期間時辰跨界均重算；天時文字、加成、突破時機自動更新。關頁停止計時器；不改原戰鬥時鐘架構。
- 不新增存檔欄位，沿用九角色存檔與匯入匯出；沒有修改正式玩家存檔。

## 驗證

所有瀏覽器測試使用 Playwright 新建隔離 context，測試材料與點數由 fixture 注入；不代表正式角色已取得這些資源。手機為 Chromium 視窗／觸控模擬，未做實體手機觸控測試。

- `node tests/test-pixel-destiny.cjs`：64 項瀏覽器斷言；桌機 1440×900、直向 390×844、橫向 844×390。涵蓋選單、方向鍵、取消、連點、扣料、氣血比例、資源過期、存檔失敗回復、時辰跨界、重載、六十甲子與無舊修行視窗。另有 12 項 8322 HTTP 200＋來源內容 hash 比對。
- `node tests/test-pixel-destiny-safety.cjs`：51 項瀏覽器斷言，見 `tmp/destiny-qa/safety.json`。涵蓋六種檢測分支、十種命格結果、最高品質／等級、分堆扣藥、初次存檔失敗、canonical 點數、缺品質舊檔、戰鬥阻擋、九角色操作與匯入匯出、兩位村民實際對話、五張圖集解碼、換頁僅保留一個計時器及關頁後停止回呼。另在瀏覽器中遍歷 30 組靈根品質、30 組命格等級，各重算六次，確認數值不累積。
- 既有四項核心回歸：`tmp/test-region-world-system.js`、`tmp/test-region-expedition-progress.js`、`tmp/test-region-world-save-migration.js`、`tmp/test-combat-turn-runtime.js`。
- 相關檢查：`tmp/test-player-stat-calculator.js`、`tmp/test-cultivation-system-integrity.js`、`tests/test-pixel-save-slots.cjs`（38 項），以及修改後 JavaScript 語法及入口表 JSON。
- 額外嘗試的 `tmp/test-game-recalculate-parity.js` **無法執行**：既有 `./fixtures/combat-balance-recalculate-golden.json` 不存在，Node 回報 `MODULE_NOT_FOUND`。不重建金樣本掩蓋缺檔，也不把它列為通過。

畫面及報告：`tmp/destiny-qa/` 的 `desktop`、`portrait`、`landscape` 各有 roots、destiny、fate、cycle 畫面；`results.json` 記錄主流程與 HTTP，`safety.json` 記錄隔離與邊界。較早的 failure 檔保留診斷歷史，最終狀態以成功報告為準。

## 既有缺口與後續

1. 靈根丹：可沿用持有物升品，但目前找不到正式取得來源。原擴充洗髓丹也尚未接效果，不能宣稱能產出靈根丹；本批不擅增掉落、價格或製作物。
2. 命格 `special`：原資料有突破、折扣、反擊等描述，未接入運算。新介面只把 `bonuses` 列為生效加成，不宣稱這些特殊效果完成；留待獨立修復。
3. 時鐘：原規則使用本地 `hours / 2`，每日循環前十二甲子。六十甲子圖譜保留完整美術，但不代表六十段都會輪到；本批不更改既有時間規則。
4. 功法、悟道、法寶、淨心事件、天賦、副本挑戰與故事仍按既定順序後續接入；本批不代表階段五完整完成。下一批為功法研習與主修管理，等使用者驗收。

未 commit、push 或部署；不修改 Idle-RPG。
