# 功法研習與主修管理驗收

日期：2026-09-29。修行成長第三批；只修改 Pixel-RPG。

## 可操作內容

- 行旅選單 → 修行成長 → 功法研習；青禾村秦朔 → 研習功法。保留原詳細屬性與修行境界服務。
- 40 門、8 流派、5 品階的書架。支援流派／品階／開放／已學／主修篩選與名稱搜尋、方向鍵巡覽；查無結果有空狀態。
- 書卷顯示目前及下一層數值、十層進度、境界與區域資格、點數、突破材料、阻擋原因。上方三門主修可選卷查看、設定及取消。
- 手機在書架／書卷間切換；桌機並排查看書架與研習內容。沿用翡翠、紙本與書卷視覺，使用原 40 張功法圖及 3 張突破材料圖。
- 原已學、主修、點數、材料與舊功法遷移資料沿用，沒有新增存檔命名空間。

## 原規則與局部修復

運算沿用 `CultivationSystem.upgradeTechnique`、`setPrimaryTechnique` 與 `CultivationExpandedUI` 的提交流程；不重寫成長引擎。

- 每卷十層；目前層數 L 的升層費用為 `50 × tier × 2^L`，即資料中的 `costs[L]`。境界及區域限制直接取原 `getUnlockStatus`，未新增殘頁、故事或主修門檻。
- 原引擎在目前層數 3、6、9 時要求對應催化材料一份，即升至 4、7、10 層時消耗。原包裝函式只提交新點數／層數，漏掉 `result.consumed.catalysts`；本批將此回傳消耗套用一次，舊／新介面共用修正。
- 新介面先確認，再核對職業、層數、主修、canonical 點數、境界、區域與材料；戰鬥／結算中禁止操作。呼叫原包裝函式時停用中途保存及舊視窗，最後保存一次。
- 測試中的存檔寫入拋錯會回復操作前整份 gameState、重算屬性，不留下新層數、主修或扣料。此證據涵蓋注入的寫入失敗，不宣稱所有儲存媒介異常均可恢復。
- 已學功法的數值加成常駐；設為主修不另外扣點、不再加一次。最多三門，取消後可替換；未學不能主修。
- 原介面入口保留。新原生介面不開 `cultivation-modal`，主修設定／取消與升層均在新頁完成。

## 驗證與證據

全部瀏覽器測試使用 Playwright 新建隔離 context；高階境界、功法點數及突破材料為測試 fixture，不讀取或修改玩家正式角色。

- `node tests/test-pixel-techniques.cjs`：64 項瀏覽器斷言。桌機 1440×900、手機直向 390×844、橫向 844×390；驗證入口、篩選、搜尋、方向鍵、取消、缺點數、缺材料、連點、原扣點、屬性變化、主修、過期報價、存檔失敗回復及重載。
- 同支測試另執行 8 項 8322 HTTP 200 與來源 SHA-256 比對。HTTP 僅證明來源載入，與上列操作證據分開。
- `node tests/test-pixel-techniques-safety.cjs`：38 項瀏覽器斷言。包括境界／區域門檻、真仙五階研習、三個材料門檻、滿十層、三主修上限與替換、主修保存失敗、未生效提示、舊功法遷移、九角色切換與匯入匯出、實際教頭對話、43 張圖片解碼。
- 安全測試也在瀏覽器中對原引擎跑完 40 × 10＝400 組報價，核對各層點數、材料與純輸入；此項是引擎迴圈，不冒稱人工操作 400 次。另測七種已接入流派數值確實改變角色屬性，連續重算六次不累積。
- 既有四項核心回歸：`tmp/test-region-world-system.js`、`tmp/test-region-expedition-progress.js`、`tmp/test-region-world-save-migration.js`、`tmp/test-combat-turn-runtime.js`。
- 相關回歸：`tmp/test-cultivation-content-catalog.js`、`tmp/test-cultivation-system-engine.js`、`tmp/test-cultivation-system-integrity.js`、`tmp/test-cultivation-expanded-ui.js`、`tmp/test-cultivation-save-migration.js`、`tests/test-pixel-save-slots.cjs`（38 項）；修改的 JavaScript 語法與入口 JSON 檢查。

成功報告：`tmp/techniques-qa/results.json`、`safety.json`。各尺寸畫面為 `desktop/portrait/landscape-library.png`、`-study.png`。手機為 Chromium 視窗／觸控模擬，未做實體裝置操作；本批屬性測試不代替長時間戰鬥平衡驗證。

## 原有缺口，沒有擅改玩法

1. 主修里程碑 `special` 是 `displayOnly` 的文字記錄，沒有可執行額外戰鬥效果。本批完成設定及保存，不宣稱額外技能已完成。
2. 原數值橋接未納入 `speed`、`blockChance`、`petDamage`、`petCooldown`。身法的閃避、守禦的防禦仍生效；御獸兩項均未接入。新書卷在研習前明示，原點數價格保持不變。
3. 原引擎讀取 `player.cultivationCatalysts`，但正式取得流程未接妥；鍛造催化物目前僅保存器物記錄。既有持有量可消耗，未新增免費領取、材料掉落或鍛造轉換規則。
4. 資料中的殘頁來源目前只有描述；原研習引擎不要求殘頁，本批沒有擅增門檻。也未建立新的碎片兌換。
5. 下一批為悟道節點與道途。法寶、淨心事件、天賦、副本及故事仍待後續；本批不代表階段五全部完成。

## 修改範圍

新增 `js/pixel-techniques.js`、`css/pixel-techniques.css`、兩支 `tests/test-pixel-techniques*.cjs` 與本文件。

更新 `js/cultivation-expanded-ui.js` 的共用材料扣除與原生呼叫選項；`js/pixel-journey.js`、`js/pixel-world-view.js`、`js/pixel-life.js`、`js/pixel-ui-art.js`、`index.html` 的入口；README、功能對照表及入口清單。

既有檔案修改前備份後綴：`.bak.20260929-184035-548946`。未 commit、push 或部署，未修改 Idle-RPG。

## 2027-01-02 後續調整

- 效果表顯示實際生效的數字（已乘修行成長倍率 1.55）；五行的技能傷害標為尚未生效。
- 每層費用由每層加倍改成 50 × 品階 × 層數（一階修滿 2,750 點，五階 13,750 點）。已用舊費用研習的存檔不退點。
- 擊敗區域魔尊每次給 30 功法點數與 1 份突破材料：第 1–3 區玄鐵引、第 4–6 區蘊魂玉、第 7 區起渡劫印。上面第 3 點「未新增材料掉落」已不適用。
- 區域資格改看到過的最遠區域（`gameState.stats.maxRegion`），回前面區域或迭代後不會又鎖起來。
- 有命中率的功法在書卷上說明戰鬥中最多只算 35%，達上限後改成警告。數值未改。
- 手機橫式：頁首與主修併成一行，書架三欄、每屏三列整列顯示；書卷頁左右兩欄一屏看完。
- 驗收：`node tests/test-technique-progress.cjs`（19 項）、`node tests/test-technique-shown-values.cjs`（13 項）。
