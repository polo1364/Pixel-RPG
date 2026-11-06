# 奇物商人與套裝收藏驗收

日期：2026-09-28。裝備與商業第四批，接入原賭博商人及輪迴套裝收藏入口；不代表煉丹、鍛造、故事或整個階段 4 完成。

2026-10-06 介面修正：依原設計只提供武器、防具、飾品三個抽取入口。以下介面說明已同步；本文原驗收數字仍為當時紀錄。

2026-10-06 雲遊更新：每日駐留、重登公告、獨立外觀及三句 ElevenLabs 語音，見 [雲遊商人驗收](CURIOS_ROAMING_ACCEPTANCE.md)。固定青雲城商店已改為每日一般地圖駐留，抽取須親自靠近商人。

## 可操作入口與介面

- 行旅選單 → 隨身整備 → 奇物商人／套裝收藏。
- 當日駐留地圖的奇物商人 → 繼續交談 → 鑑看奇物；青雲城套裝收藏商 → 繼續交談 → 翻閱套裝收藏冊。奇物商人使用獨立外觀及可抵達的安全座標。
- 奇物台：武器、防具、飾品三類選器、免費時間／碎片餘額、核對抽取、結果收據、機率說明、歷史統計。結果提供裝備數值、入袋／穿戴／自動處理狀態及回收材料。
- 收藏冊：十一部位圖像陳列、全部／已收集／未收集／穿戴中篩選、目前持有數量、實際裝備資料、未持有時的等級基準、套裝效果啟用狀態。
- 未收集部位可前往已完成的原生輪迴兌換頁完成交易；收藏商不另外扣款或結算。已收集但不再持有的部位仍遵守原防重兌換規則。
- 維持翡翠／紙本 UI，沒有嵌入舊視窗。桌機三欄選器／四欄收藏、手機三欄選器／雙欄收藏；內容可捲動，方向鍵／Enter、Esc 與觸控可操作。

## 保留的原規則

| 項目 | 本批行為 |
| --- | --- |
| 類型 | 入口為武器、防具、飾品三類；沿用原類別範圍：武器含單／雙手，防具為頭／身／手／腿／足，飾品含戒指／項鍊／耳飾。盾牌不另設抽取入口，底層舊類型支援保留。 |
| 花費 | 初次免費；使用後 72 小時恢復一次免費機會，不累積；其他每次 200 裝備碎片 |
| 容量 | 原先行囊滿格就拒絕抽取，即使自動分解啟用也相同；成功生成後仍走 addToInventory |
| 最低品階 | Fine／Rare／Epic／Legendary／Mythic 原權重 50／30／15／4／1；不是成品最終品階分布 |
| 額外詞綴 | 原觸發機率 5／10／20／40／70%；依原 generateGamblerEquipment 再次生成詞綴，未觸發不代表成品完全無詞綴 |
| 成品 | 沿用角色區域／境界、最低品階、50 次類型搜尋及原保底類型生成，不另寫掉落表 |
| 統計 | 原 totalRolls、totalFragmentsSpent、qualityCount、affixCount、lastRoll、bestRoll；最高紀錄只依原 mythic 以上門檻 |
| 套裝 | 收藏歷史、現在持有與穿戴分開；效果依 countEquippedReincarnationSet 的原加權計數，雙手武器規則不變 |
| 全套獎勵 | 仍由原取得／兌換流程處理單次獎勵，收藏冊只查閱，沒有新的領獎按鈕 |

新舊頁面共用 `performGamble` 的同一個 settle 路徑。新頁使用選用 `type`／`immediate` 參數立即完成原結算後顯示收據；舊無參數入口仍由原轉輪動畫 callback 結算。抽取開始時固定類型，動畫途中切換選項不會改變該次成品類型。未更動戰鬥、價格、品階權重或存檔 schema。

`getGamblerState()` 與 `getGamblerQuote()` 只提供原預設與報價；開頁／取消不建立或消耗角色抽取記錄。執行時重新檢查免費時間，不要求關掉視窗重開才恢復免費。若核對後免費資格改變，要求再次核對，不按舊報價扣款。

## 素材

- 原 `assets/gambler/gambler-hero.webp` 橫幅及 `gambler-symbols-atlas.webp` 4×4 圖集。
- 單手、盾、耳飾採既有部位圖；雙手類型使用既有 `mountain-cleaving-greatsword.webp`。
- 結果與收藏依 PixelUIArt／ItemCardUI 素材表取裝備圖。輪迴新增部位沿用原素材表的共用圖或部位替代圖，沒有宣稱十一部位皆新繪獨立圖片。
- 收據只有短淡入動態，尊重 prefers-reduced-motion；新頁沒有舊轉輪等待，也沒有追加結算。

## 保存與保護

確認前列類型、數量、免費／200 碎片。執行前重新核對抽取記錄、碎片、物品、裝備、角色職業／等級／境界、區域、容量及自動整備；變更時重新確認。戰鬥期間不能開啟兩頁，抽取執行時再檢查戰鬥／結算。

交易暫停原 saveGame，成功後一次 persistGameSnapshot。生成失敗、生成函式拋出例外或保存失敗時，回復角色資料，包括免費機會與使用時間、碎片、裝備、統計、圖鑑及自動回收材料。所有終止路徑釋放抽取鎖。連點不重複扣款；九角色獨立，匯出入與讀檔不重發物品。

舊日誌可能留下嘗試紀錄；以原生頁面回復提示與實際角色資料為準，不將通知當作第二次結算。

另修復本批收藏→兌換測試重現的問題：`pixel-shard-market.js` 原交易指紋含目前氣血／體力，自然恢復會誤取消確認。現只排除不影響價格／購買資格的這兩項；碎片、裝備、角色、容量及其他交易資料仍核對。測試實際呼叫原自然恢復流程後，兌換仍成功且不重扣。

## 修改檔案

- 新增 `js/pixel-curios.js`、`css/pixel-curios.css`、`tests/test-pixel-curios.cjs`、`tests/test-pixel-curios-safety.cjs`。
- `js/game.js`：原狀態／報價助手；抽取結算增加選用同步入口及結果回傳；固定該次類型。
- `js/pixel-journey.js`、`pixel-world-view.js`、`pixel-ui-art.js`、`pixel-npc-data.js`、`pixel-life.js`、`index.html`：路由、選單、NPC 對話、素材及快取版本。
- `js/pixel-shard-market.js`：修正自然恢復使報價失效。
- README、功能對照表與入口 JSON 同步。既有檔修改前均有時間戳備份。

## 本次驗證

### 靜態／核心

- 八份相關 JS 語法檢查、入口 JSON 解析通過。
- `test-pixel-save-slots.cjs`：38 項通過。
- 四項既有回歸：`test-region-world-system`、`test-region-expedition-progress`、`test-region-world-save-migration`、`test-combat-turn-runtime` 全通過。
- `tmp/test-gambler-reveal-ui.js`、`tmp/test-realm-equipment-source-wiring.js` 通過。
- **既有失敗**：`tmp/test-expanded-equipment-ui.js` 在 VM 內報 `ReferenceError: ELEMENTS is not defined`，位置為 getEquipmentDisplayName → getEquipmentDisplayNameHtml → openEquipmentModal，測試第 89 行。以本批修改前 `game.js.bak.20260928-234209-381` 重跑同一測試，得到同一錯誤；屬舊測試未配置依賴，不列為通過。本批沒有擴大修改該測試或裝備渲染器。

### HTTP 8322

新功能另記 10 項 HTTP：index、game、新 JS/CSS、journey、world-view、npc-data、life 及兩張奇物素材。全部 200 且 SHA-256 與本機一致。碎片商集回歸另含 12 項 HTTP。重用現有 8322，不啟停其他服務。

### 瀏覽器操作

Playwright 新 context／隔離角色，桌機 1440×900、手機直向 390×844、橫向 844×390；手機為模擬觸控，非實體手機。沒有讀寫使用者瀏覽器存檔。

| 測試 | 本次結果 |
| --- | --- |
| test-pixel-curios.cjs | 96 項瀏覽器，另 10 項 HTTP |
| test-pixel-curios-safety.cjs | 46 項瀏覽器 |
| test-pixel-shard-market.cjs | 87 項瀏覽器回歸，另 12 項 HTTP |
| test-pixel-journey-safety.cjs | 28 項瀏覽器回歸 |

新功能共 142 項瀏覽器檢查，零執行期錯誤。涵蓋免費／付費、取消、連點、餘額不足、滿包、生成失敗／例外、存檔失敗還原、72 小時邊界、原品階／詞綴機率邊界、七種成品類型、自動分解、最高紀錄、九角色切換／匯出入、舊無參數 callback 相容、十一部位篩選、歷史與持有區別、加權套裝效果、收藏不重發獎勵、實際兌換、自然恢復不中斷交易、兩位 NPC 對話及實際遇敵時禁止開頁。

初期測試中，免費時間與 Date.now 嚴格相等受瀏覽器事件經過的毫秒影響，已改為檢查合理經過時間；測試手工收藏記錄缺少遷移會補的名稱／類型，已補成正式資料形狀。另有自然恢復造成交易取消的實際問題已修復並重新通過，不混同為測試錯誤。

證據：`tmp/curios-qa/results.json`、`safety-results.json`，九張 `{desktop,portrait,landscape}-{merchant,result,collection}.png`。碎片商集及行旅回歸分別記在原 QA 目錄。初期失敗報告保留為診斷紀錄，最新成功報告才是通過證據。

## 下一批與邊界

下一批：煉丹與鍛造配方操作，等待使用者驗收。五行商人、高階挑戰及故事仍待後續；本批沒有補發舊歷史獎勵，也沒有新抽獎貨幣、付費充值或批量抽取。

所有修改與測試限 Pixel-RPG，未修改 Idle-RPG、未 commit、push 或部署。
