# 卡牌冊驗收

日期：2026-09-28。本批為收藏功能中的卡牌整合，並非階段 6 全部完成。

## 操作成果

入口：行旅選單 → 收藏與養成 → 卡牌冊；背包等隨行功能的導覽亦可進入。

- 出戰卡組：八格順序、同名卡限一張、裝備與卸下、六流派 2／4／6 張共鳴說明。
- 卡牌收藏：既有卡面、流派分類、品階、等級、觸發時機、效果與詞綴；方向鍵選卡、Enter 查看。
- 培養：原升級碎片成本與 10 級上限、原分解產量；出戰卡不可分解。
- 融合爐：三張同流派、同品階的 10 級卡及原靈石成本；可選材料，第一張決定成品卡名。消耗出戰卡前提示，融合後按原規則卸下；詞綴仍由原隨機／繼承流程產生。
- 十品階碎片匣與 54 張唯讀卡牌圖錄。圖錄不是原圖鑑領獎介面，不新增獎勵。
- 操作沿用 equipCard／unequipCard／upgradeCard／salvageCard／fuseCards。新介面同步操作期間暫緩其內部 saveGame，最後保存一次；失敗還原操作前角色快照。消耗完成後先確認結果，避免繼續操作舊費用的按鈕。
- 沿用既有卡面素材、地圖翡翠／紙本介面；不開啟或搬入舊卡牌視窗。未修改原卡牌計算、價格、機率或戰鬥架構。

## 修改檔案

- 新增 `js/pixel-cards.js`、`css/pixel-cards.css`：卡牌專用編隊、卡冊、詳情、融合與碎片操作。
- `js/pixel-journey.js`：卡牌頁及方向鍵交接。
- `js/pixel-world-view.js`：行旅選單收藏入口。
- `index.html`：載入新模組／樣式，Pixel 資源統一版本 `cards-20260928e`，避免混用舊快取。
- 新增 `tests/test-pixel-cards.cjs`、`tests/test-pixel-cards-safety.cjs`。
- `README.md`、`docs/PHASE1_FEATURE_MATRIX.md`：同步本批範圍與未完成項目。

## 本輪瀏覽器驗證

全部使用 Playwright Chromium 的隔離 context，不讀寫實際玩家存檔。

| 測試 | 通過 | 結果檔 |
|---|---:|---|
| 卡牌完整操作／桌機與手機版面 | 103 | tmp/cards-qa/results.json |
| 九角色、匯入匯出與地圖戰鬥 | 26 | tmp/cards-qa/safety-results.json |
| 既有生活／離線結算安全回歸 | 28 | tmp/native-journey-qa/safety-results.json |
| 既有翡翠 UI／背包與商店回歸 | 82 | tmp/jade-ui-qa/results.json |
| 舊快取／地圖載入回歸 | 19 | tmp/map-load-qa/results.json |

新卡牌檢查合計 **129 項**；加上相關既有瀏覽器回歸，本輪共 **258 項**。以上錯誤清單皆空。

涵蓋空收藏、出生禮包取得卡牌、同名限制、槽位相容欄位、共鳴、升級上限、碎片／靈石不足、取消分解、連點只扣一次、升級與融合存檔失敗回復、背包滿仍可操作獨立卡牌收藏、重載不重扣／重發。

九角色測試由隔離九欄備份經原匯入 UI 載入，逐一實際切換各職業、在卡牌冊裝備第八格並保存，最後核對所有九欄、匯出再匯入。測試資料不是自然遊玩取得。另在隔離角色進行實際地圖移動遇敵，驗證原主動卡已施放並進入冷卻、戰鬥期間阻止開啟卡冊、返回地圖保留編隊。

測試初版修正：卡槽查詢需限定新卡組容器；凡符的下一品階為靈符（Uncommon）；重新載入會由既有遷移補上 schemaVersion=2。初版失敗檔 `tmp/cards-qa/failure.json` 保留供追溯，最終結果以上表為準。

## 資料／靜態及 HTTP

- 原卡牌五組回歸通過：`tmp/test-companion-pet-card-rarity.js`、`tmp/test-cultivation-card-migration.js`、`tmp/test-cultivation-card-runtime.js`、`tmp/test-cultivation-card-economy.js`、`tmp/test-cultivation-card-assets.js`（54／54 卡面）。
- 既有四項回歸通過：region-world-system、region-expedition-progress、region-world-save-migration、combat-turn-runtime（tmp 下對應 test 腳本）。
- `tests/test-pixel-save-slots.cjs`：38 項通過。
- 三份本批變更的 JavaScript 均通過 `node --check`。
- 8322 HTTP：入口、22 個 Pixel JS／CSS 與 54 張卡面共 **77 個資源**回應 200、與磁碟內容一致。證據：`tmp/cards-qa/http-results.json`。

## 畫面與邊界

- 桌機 1440×900、手機直向 390×844、橫向 844×390；皆檢查容器不超出畫面、不橫向溢位。手機測試包含觸控選取圖錄，其他操作使用瀏覽器點擊／鍵盤。未驗證實體手機。
- 畫面：`tmp/cards-qa/desktop-deck.png`、`portrait-collection.png`、`landscape-fusion.png`，同目錄另有三版卡組、收藏、融合截圖。
- 模擬存檔失敗為寫入前拋出例外；不宣稱涵蓋所有磁碟／瀏覽器儲存損壞情境。
- 沒有修改 Idle-RPG，沒有 commit、push、部署或修改玩家正式存檔。
- 隨從／靈獸、原圖鑑收集獎勵、其他成長與劇情仍待後續。本批交付後等待驗收，再進下一批。
