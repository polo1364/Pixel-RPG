# 碎片商集驗收

日期：2026-09-28。裝備與商業第三批；接入碎片商店、帳冊、卡牌及輪迴兌換，不代表階段 4 或高階挑戰全部完成。

## 入口與介面

- 行旅選單 → 隨身整備 → 碎片商集。
- 青雲城碎片商人 → 繼續交談 → 查看碎片貨單。沿用原 NPC 與位置調整規則。
- 八個分類：碎片帳冊、裝備貨架、回復補給、增益靈丹、歷練書、珍品貨單、卡牌兌換、輪迴兌換。
- 專屬貨架、收支帳冊、交易確認與收據，沒有右側常駐說明欄或舊視窗內容。維持翡翠／紙本風格。
- 桌機雙欄貨架、手機單欄；分類可橫向捲動，焦點移動後確保目前分類可見。方向鍵選擇分類／貨品，Enter 操作，Esc 返回地圖，支援觸控。

## 原規則與資料

| 項目 | 保留行為 |
| --- | --- |
| 裝備貨架 | 六個品階：10／20／40／80／150／300 裝備碎片；沿用 generateItem 與角色區域／境界生成條件 |
| 立即補給 | 回復 7、增益 8、歷練書 3 種；購買立即生效，不入袋；滿氣血仍可購買，增益副作用與疊加不變 |
| 珍品 | 套裝寶箱 280，每日 1 次；傳說寶箱 140，每日 3 次；背包擴充卷 150，原行囊使用流程增加 1 格，上限 100 |
| 卡牌 | 54 張模板 × 原十品階；花費 getShardAmount(grade) × 5，同名同品階只能持有後拒絕再次兌換，不阻止其他品階 |
| 輪迴裝備 | 每件 100 輪迴碎片；依 setPiece／catalogKey 收藏記錄防重；沿用等級、品階、詞條生成及入袋處理 |
| 輪迴收藏 | 兌換頁展開名錄：各部位收集／穿戴狀態、穿戴計數、原套裝效果；收藏不代表裝備仍在背包 |
| 全套成就 | 沿用原單次 100,000 靈石＋50 迭代點數；儲存失敗連同收藏／獎勵回復，重試只發一次 |
| 自動整備 | 裝備取得沿用 addToInventory；可自動裝備／分解，不強制把全部交易裝備留在行囊 |

原消耗品商品資料與六個裝備貨架資料抽為 `getShardShopCatalog()`，新舊呈現共同使用。珍品實際價格也取同一份資料。原扣款與機率未改。

舊珍品牌價把傳說寶箱及擴充卷都寫成 100，與實際 140／150 扣款不同。本批只修正牌價，保留既有扣款價格。沒有把碎片商店即時補給改為一般商店的入袋藥品。

碎片帳冊沿用 `getShardOverviewData()`，分開列出裝備、材料回收、旅伴、十品階卡牌（含舊額外品階）、三族靈獸、輪迴、五行精華及八種無盡庫。無盡庫數量為零也顯示；沒有跨庫合併、換算或扣除。材料碎片 `materials.fragment` 與裝備碎片 `player.shards` 分開。

五行精華只顯示持有量，商人玩法仍待階段 7；沒有透過返回舊介面宣稱完成。帳冊可前往商集內的卡牌兌換，以及旅伴與靈獸原生頁面。

## 圖片素材

- 原 `assets/shops/shop-consumables-a.webp`、`shop-consumables-b.webp`、`shop-collectibles.webp` 以 4×4 圖集裁格呈現；完全回血丹沿用極品回血丹格。
- 裝備碎片、材料、靈獸／卡牌／旅伴／輪迴碎片沿用 `assets/items/` 圖片。
- 五行精華沿用五張 `assets/five-elements/*-atlas.png` 的原精華格。
- 54 張卡面、輪迴裝備依現有 PixelUIArt／ItemCardUI 素材表取得；不以存檔提供的任意圖片網址作來源。
- 選單與標題使用既有 `assets/ui-icons/exchange.png`。

## 存檔與錯誤處理

確認時列出商品、數量、幣別、價格、餘額與即時生效／入袋行為。執行前重查角色、背包、容量、自動整備、卡牌、輪迴資料與區域；改變後要求重新確認。再次檢查當日限購及持有資格，戰鬥／結算期間禁止操作。

交易暫停原函式內的 saveGame，成功後透過 persistGameSnapshot 保存一次。原函式回傳失敗、背包無法容納、存檔錯誤時，還原整個角色 gameState 並重算數值。消耗、物品、限購、收藏、任務／成就進度與獎勵一起回復。確認連點只執行一次。保留 `pixel_rpg_game_save` 九角色隔離，不更動 schema。

嘗試期間的日誌或成就通知可能已顯示，資料回復以原生頁面的失敗提示及實際持有量為準；這些通知不再次發放獎勵。

本批驗證另發現：`bag-enhance.js` 覆蓋 game.js 的 openBagModal 時遺漏原生行旅判斷，使用擴充卷會開出舊背包，接著擋住地圖進入。已補回原生頁開啟時只刷新行旅的判斷；舊介面獨立使用行為不變。擴充卷使用／讀檔及 NPC 對話已重新驗證。

## 修改範圍

- 新增：`js/pixel-shard-market.js`、`css/pixel-shard-market.css`、兩份 `tests/test-pixel-shard-market*.cjs`。
- `js/game.js`：共用商品資料；購買回傳結果；卡牌與輪迴兌換新增選用參數，允許新頁保持開啟，無參數保留舊畫面流程；修正舊牌價。
- `js/bag-enhance.js`：補原生背包刷新判斷。
- `js/pixel-journey.js`、`pixel-world-view.js`、`pixel-ui-art.js`、`pixel-npc-data.js`、`pixel-life.js`、`index.html`：路由、選單、素材、NPC 對話與快取版本。
- README、功能對照表及入口 JSON 同步。既有檔修改前均有帶時間戳備份。

## 本次驗證

### 靜態與核心

- 八份相關 JS 語法檢查通過，入口盤點 JSON 可解析。
- `tests/test-pixel-save-slots.cjs`：38 項通過。
- 四項既有回歸：`test-region-world-system`、`test-region-expedition-progress`、`test-region-world-save-migration`、`test-combat-turn-runtime` 全通過。

### HTTP 8322

`test-pixel-shard-market.cjs` 另記 12 項 HTTP：index、game、bag-enhance、新 JS/CSS、journey、world-view、npc-data、exchange 圖示及三張商店圖集。全部 HTTP 200、SHA-256 與本機檔案相同。重用現有 8322，沒有啟停其他服務。

### 實際瀏覽器操作

使用 Playwright 新 context 與隔離測試角色，不讀寫使用者瀏覽器存檔。桌機 1440×900、手機直向 390×844、橫向 844×390；手機是模擬觸控，非實體手機驗證。

| 測試 | 本次結果 |
| --- | --- |
| test-pixel-shard-market.cjs | 87 項瀏覽器＋另列 12 項 HTTP |
| test-pixel-shard-market-safety.cjs | 48 項瀏覽器 |
| test-pixel-journey-safety.cjs | 28 項瀏覽器回歸 |
| test-pixel-auto-gear.cjs | 75 項瀏覽器回歸＋另列 9 項 HTTP |

新功能合計 135 項瀏覽器檢查，零執行期錯誤。涵蓋取消、連點、餘額不足、滿包退款、自動分解入袋路徑、每日上限／跨日、十品階卡牌成本、不同品階可換、卡牌／輪迴防重、四類交易存檔失敗回復、全套成就單次發放、讀檔不重複結算、九角色切換／匯出入、擴充卷使用、NPC 對話、實際地圖遭遇中禁止開店。

初期安全測試給錯小寫卡牌品階測試資源，已改用現行資料表 ID；NPC 測試改用實際配置座標。後續確認原生使用道具會打開舊背包為實際缺陷，已修復並重跑成功。舊失敗報告留作診斷歷史，不當成成功證據。

證據：`tmp/shard-market-qa/results.json`、`safety-results.json`；十二張 `{desktop,portrait,landscape}-{ledger,cards,receipt,shop}.png`。原生行旅及自動整備回歸報告在各自 tmp QA 目錄。

## 待辦與邊界

下一批：賭博商人及套裝收藏入口整理，等待使用者驗收。五行商人、配方製作、高階挑戰與九線故事仍待後續；套裝收藏商 NPC 尚未接服務，不把輪迴兌換頁的只讀名錄等同所有收藏入口完成。

未修改 Idle-RPG，未使用玩家存檔，未 commit、push 或部署。
