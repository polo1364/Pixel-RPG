# 自動整備驗收

日期：2026-09-28。裝備與商業第二批，接入原自動裝備／自動分解設定及一次性批量分解。不代表階段 4 故事、商業與製作全部完成。

## 入口與操作

行旅選單 → 隨身整備 → 自動整備。維持翡翠／紙本介面，使用現有 auto-equip、salvage、equipment、attributes 圖示。以開關規則、品階勾選、候選清單與統計構成設定頁，沒有套用背包或工坊操作台。

- 自動裝備：確認開啟後，立即沿用原配置評分與 autoEquipInventoryUpgrades；若自動分解已開啟，再處理剩餘行囊。主副手／雙手與套裝評分不另寫一套。
- 自動分解：確認開啟後，立即處理符合已存品階且未受保護的行囊裝備；之後保留既有掉落／取得流程。
- 保護套裝與生肖、評分考慮套裝：更改只保存設定，不立即分解或換裝。已穿戴的裝備始終受保護。
- 分解品階：原十一條件保留；勾選可先編輯，按套用再保存。全不選為空陣列，不自動改回普通品階。舊檔額外品階也顯示並保留，可自行取消。若自動分解已開啟，套用品階立即依原流程分解。
- 依已存品階分解一次：不開啟自動分解，沿用 manualSalvageSelected。尚有未套用品階時禁止執行，避免草稿與已存條件混淆。
- 候選清單使用原品質聯集與保護規則。同部位最佳裝備沒有額外豁免，套裝條件是「任何品階的套裝」聯集；不改原玩法。
- 開啟自動裝備可能先換裝、再改變分解候選清單；確認頁明示此差異，不將目前清單宣稱為換裝後的精確預測。
- 結果回執顯示此次換裝、分解、強化石、材料碎片增量；設定頁顯示原累計統計。材料碎片是 materials.fragment，與工坊手動分解的 player.shards 分開，沒有混合發放。
- 方向鍵／Enter、checkbox 空白鍵、手機觸控均沿用原生控制項。手機單欄與兩欄品階，勾選框不受原 100px 輸入框樣式干擾。

## 修改範圍

- 新增 js/pixel-auto-gear.js、css/pixel-auto-gear.css、tests/test-pixel-auto-gear.cjs、tests/test-pixel-auto-gear-safety.cjs。
- js/game.js：四個設定 callback 支援傳入 boolean；updateSalvageQuality 支援傳入陣列；manualSalvageSelected 支援陣列及原生頁已確認參數。未傳參數時仍使用原 checkbox／confirm。原評分、換裝、分解、材料計算及掉落函式不變。
- js/pixel-journey.js、pixel-world-view.js、pixel-ui-art.js、index.html：加入入口、原生頁面路由、圖示及 auto-gear-20260928a 快取版本，不使用舊 modal 的內容或返回舊介面按鈕。
- README、PHASE1_FEATURE_MATRIX 與 PHASE1_ENTRY_INVENTORY 對應列同步。

## 存檔與正確性

確認前顯示目標開關狀態、品階與分解候選。執行時重查行囊、裝備、配置、角色、等級、區域及容量指紋；變更時要求重新核對。戰鬥中不能開啟頁面，執行時也再檢查。

原操作內 saveGame 暫停，交易完成後一次 persistGameSnapshot；存檔失敗時還原設定、裝備、材料、統計與其他角色內資料，重算屬性並顯示還原提示。連點同一確認只處理一次。嘗試過程的舊日誌可能仍有紀錄，以原生頁還原提示及實際數據為準。

既有自動分解與手動單件分解的統計／每日任務事件不同，沿用原函式，不為這批額外改變任務事件或回收數量。沒有修改存檔 schema、價格、評分權重、材料獎勵或解鎖門檻。

## 本次驗證

### 靜態與核心

- 五份修改／新增 JS 語法檢查通過；功能盤點 JSON 可解析。
- tmp/test-auto-salvage-rarity-union.js、tmp/test-auto-salvage-integrity.js 通過。
- tests/test-pixel-save-slots.cjs：38 項通過。
- 四項既有回歸：test-region-world-system、test-region-expedition-progress、test-region-world-save-migration、test-combat-turn-runtime 全通過。

### HTTP 8322

自動整備測試另記 9 項：index、game、新 JS/CSS、行旅、世界介面、素材助手及兩張主圖示；皆 HTTP 200，SHA-256 與本機一致。工坊回歸另外包含 7 項 HTTP。重用現有 8322，未啟停其他服務。

### 瀏覽器操作

Playwright 獨立 context，新建及匯入隔離測試角色；不讀寫使用者瀏覽器存檔。桌機 1440×900、手機直向 390×844、橫向 844×390；手機為模擬觸控，非實體裝置驗證。

| 測試 | 本次通過 |
| --- | --- |
| test-pixel-auto-gear.cjs | 75 項瀏覽器，另 9 項 HTTP |
| test-pixel-auto-gear-safety.cjs | 31 項瀏覽器 |
| test-pixel-workshop.cjs | 93 項瀏覽器＋7 項 HTTP |
| test-pixel-journey-safety.cjs | 28 項瀏覽器 |

新功能共 106 項瀏覽器驗證，零執行期錯誤；涵蓋取消、連點、設定與批量分解存檔失敗、品階變更失敗還原與重試、套裝／生肖保護、空品階、舊檔額外品階、原 callback 無參數相容、後續物品取得自動處理、重新讀檔不重發、九角色切換／匯出入、主副手換裝容量及真實地圖遭遇期間禁止開啟。

測試初期把背包容量設為 2，原能力重算恢復最低 50 格，造成測試預期錯誤。已改用真正填滿 50 格及 51 格的角色：空間不足不換裝，有空間時換雙手武器且保留卸下的主副手。沒有更改容量規則。

## 證據與下一批

- tmp/auto-gear-qa/results.json、safety-results.json。
- tmp/auto-gear-qa/{desktop,portrait,landscape}-{settings,grades,receipt}.png：九張實際畫面。
- tmp/workshop-qa/results.json、tmp/native-journey-qa/safety-results.json：本次既有介面回歸。

下一批：碎片商店／碎片總覽及兌換，等待使用者驗收。賭博、配方製作、新故事及高階挑戰仍待後續。未修改 Idle-RPG，未 commit、push 或部署。
