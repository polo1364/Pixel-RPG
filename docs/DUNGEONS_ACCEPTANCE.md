# 一般副本挑戰驗收

日期：2026-09-29。依使用者「下一步」，本批只接一般副本；時辰秘境、五行秘境、無盡塔、迭代及九線故事不在本批完成範圍。

## 可操作成果

- 行旅選單新增「一般副本」。走進青雲城或野外的一般副本入口會開啟同一原生出征頁；副本場景內的試煉臺也可互動開啟。保留「進入場景勘察」，試走不收費、不增加通關。
- 修煉之地、靈石洞府、古仙遺跡、靈材秘境、魔尊仙府，各有簡單／普通／困難／地獄／深淵，共 25 格。頁面直接讀原 `DUNGEONS_DATA` 與條件判定，顯示等級、AP、每日可通關次數、今日詞綴／元素、基礎敵人數值、獎勵、首通與最快紀錄。
- 五張既有 3×2 圖集的前五格，對應 25 張敵人圖片；選擇頁與正式戰鬥均使用正確裁切。翡翠／紙本配色與原地圖風格延續；文字是程式文字。方向鍵可選副本、難度及確認選項。
- 正式戰鬥沿用原 `battle`、敵人技能、原每日詞綴與元素。原兩份 `challengeDungeon` 皆支援 native 參數，原回呼與新介面共用 `settleDungeonBattle`，未另寫傷害或掉落計算。
- 入場先保存，成功後才啟動戰鬥；勝利增加每日與累計通關，首通只發一次。原每日副本／高難度／不同類型委託沿原更新函式處理。戰敗或認輸退還原入場 AP，氣血歸零，不重置野外進度、不另跑野外勝敗獎勵。氣血需大於零才能再次開始。
- 原自動裝備／分解仍生效。原流程放不入背包的裝備會丟失，本批 native 路徑改存既有 `player.pendingEquipmentReturns`；整理行囊後可在副本頁收取，保留實際裝備身分，不重抽、不重加取得統計。
- `pixelBattle.challenge` 保存副本、難度、入場費及當日敵人配置；未完戰鬥讀檔續戰不再扣費，同時段不另領離線收益。獎勵與結算收據一次保存；寫入回報失敗時停在收據重試，不重跑結算。關閉已保存收據後回到所選副本頁。
- 確認後條件改變會重查。跨日重設每日通關次數，總次數與首通保留；跨日戰鬥的勝利計入結算日，敵人與加成仍用入場時配置。

## 本次驗證

所有瀏覽器測試使用新建 Chromium context 與隔離角色；沒有載入或覆寫使用者瀏覽器的存檔。高階及九欄驗證用測試 fixture 提供等級、資源與戰鬥能力，不代表自然養成或數值平衡測試。

### 實際瀏覽器操作

- `node tests/test-pixel-dungeons.cjs`：55 項通過。1440×900 桌機、390×844 手機直向、844×390 手機橫向；每種皆檢查原生入口、五處五階、方向鍵、等級／AP／每日限制、取消、入場保存失敗回復、雙擊只扣一次、實際勝利／首通／讀檔收據／認輸退款、氣血不足及舊副本視窗不彈出。含 atlas 尺寸與可讀取圖片、水平溢位檢查。
- `node tests/test-pixel-dungeons-safety.cjs`：79 項通過。25 格皆以正式戰鬥引擎完成勝利，核對 AP、首通、每日次數、歷練／靈石／碎片／材料／裝備與統計；另含重打無首通、確認後條件改變、未完戰鬥重新載入、結算保存失敗／重試、50 格滿包保留、裝備身分讀檔、收取保存失敗與連點、跨日、實際方向鍵走入城內傳送點、勘察與試煉臺、九職業各自首通及匯出／匯入。
- 相鄰戰鬥回歸：`tests/test-pixel-cultivation.cjs` 55 項通過；`tests/test-pixel-battle.cjs` 36 項通過，皆涵蓋桌機、手機直／橫向。未將這些回歸計入本批 134 項。

結果：`tmp/dungeons-qa/results.json`、`safety.json`。桌機／直向／橫向截圖各有 `-page.png`、`-prepare.png`、`-combat.png`、`-result.png`；九欄測試匯出為 `nine-export.json`。早期失敗檔保留作診斷，以最新 results／safety 為最終結果。滿包測試曾設成 1 格，因原法寶屬性回算會把容量至少恢復成 50 格，已修正 fixture 為填滿 50 格後重跑。

### HTTP 與檔案檢查

- 8322 HTTP：15 個頁面／JS／CSS／原素材回傳 200，回傳 SHA-256 與目前本機檔案相符；這項與上列瀏覽器操作證據分開記錄在 `results.json` 的 `http`。包含五張副本圖集。
- 修改 JS 的 `node --check` 通過；功能矩陣與本批三列入口盤點已核對。原副本數值表及 `calculateDungeonRewards` 對修改前備份核對未變。
- 四項核心回歸通過：`tmp/test-region-world-system.js`、`tmp/test-region-expedition-progress.js`、`tmp/test-region-world-save-migration.js`、`tmp/test-combat-turn-runtime.js`。
- 相關回歸通過：`tmp/test-dungeon-battle-ui-wiring.js`、`tests/test-pixel-daily-core.cjs`（26 項）、`tests/test-pixel-save-slots.cjs`（38 項）、`tests/test-pixel-world.js`（130 個地圖／難度定義與無盡變體，共 4029 項）。

獨立 fresh-context read-back 已唯讀核對程式與修改前備份、文件、三列矩陣／入口盤點及測試產物，未發現本批阻擋性回歸或文件超稱。審查者未自行重跑測試；產出者自行執行結果如上。

## 保存相容性與已知限制

- 仍為 `pixel_rpg_game_save` 九欄容器，未升級或移除既有欄位。沒有副本進度的舊角色沿原初始化建立紀錄；已通關角色的首通標記繼續生效。九欄存檔與副本獎勵互不共用。
- 保存失敗證據為注入 `storage.setItem` 例外，測試原 `persistGameSnapshot` 回報失敗後的回復與重試。既有 storage wrapper 可能降級為 session 或記憶體儲存；記憶體 read-back 成功不保證重新整理後保留，這是原有機制，本批未重寫儲存架構，也未宣稱涵蓋所有瀏覽器儲存故障。
- 手機為 Chromium viewport／touch 模擬，未測實體手機或長時間平衡。25 格勝利使用隔離高能力角色；完整戰鬥仍由原引擎執行。
- 原資料 `mythicChance` 沒有被 `calculateDungeonRewards` 使用；原部分詞綴描述與實際套用欄位也有差異（例如低血防禦／狂怒未在原副本建敵時複製）。本批維持原執行行為與配置，不私自啟用新機率或強化敵人，列為原功能修復待辦。
- 角色保存位置若不再符合原場景進入條件，原位置恢復機制仍可能送回青禾村；收據與已保存獎勵不因此消失。
- 下一批：時辰秘境。等使用者驗收本批後再繼續，不宣稱階段 7 或九線故事全部完成。

## 修改範圍

新增 `js/pixel-dungeons.js`、`css/pixel-dungeons.css`、`tests/test-pixel-dungeons.cjs`、`tests/test-pixel-dungeons-safety.cjs` 及本文件。

更新 `js/game.js`、`js/pixel-battle.js`、`js/pixel-journey.js`、`js/pixel-world-view.js`、`js/pixel-world-data.js`、`js/pixel-daily.js`、`js/pixel-ui-art.js`、`index.html`；同步 AGENTS、README、功能矩陣與入口盤點。本批既有檔案備份後綴 `.bak.20260929-201925-837045`。

所有程式、服務、測試與產物限 Pixel-RPG／8322。未修改 Idle-RPG，未 commit、push 或部署。
