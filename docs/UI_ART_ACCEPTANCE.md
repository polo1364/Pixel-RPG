# 現有圖片素材接入驗收

日期：2026-09-28。本批補齊目前已開放新介面中的現有圖片，維持翡翠／紙本版型及像素地圖。沒有新增素材、改動數值、獎勵、存檔格式或開啟下一批玩法。

## 素材與入口對照

| 入口 | 本批圖片 | 使用方式與限制 |
| --- | --- | --- |
| 行旅選單 | assets/ui-icons/*.png、progression 圖集 | 16 個既有入口改用對應圖示；地標顯示切換仍為文字符號 |
| 成就紀錄／稱號整備 | title-atlas.webp、titles-hero.webp | 類別徽章、空欄皇冠、鎖定圖示、詳情、確認與成就通知；156 目標共用類別圖，非 156 張專屬立繪 |
| 無盡征途成就明細 | assets/equipment/ 對應素材 | 11 件套裝名稱附裝備圖；沒有接入兌換或再次發獎 |
| 每日委託 | daily-quest-atlas.webp、daily-quests-hero.webp | 依任務 type 配圖；報酬及三／五件加賞顯示靈石、碎片與歷練圖示，數量沿用原規則 |
| 卡牌圖鑑 | assets/cards/ 原系列卡面 | 舊式卡牌補上原系列共用卡面；未發現項目仍隱藏身分與圖片。修仙卡牌原有卡面保留 |
| 卡牌碎片匣 | card-shard.webp | 十品階共用碎片圖，品階名稱、顏色及數量保留 |
| 靈獸孵化巢／蛻變材料 | daily-quest 圖集索引 14（第 15 格）、eternal-source／三族 shard | 三族共用蛋圖，家族名稱仍不同；永恆之源與家族碎片補圖。進化石無專屬對應圖，保留文字 |
| 出生技能 | easy-skill-reset-scroll／blessed-skill-reset-scroll | 重置按鈕附靈籙圖，成功率、消耗及可用狀態不變 |
| 出生禮包收據 | equipment、companions、cards、reset-scroll | 實際獲得的裝備、隨從、卡牌與靈籙附圖；一般補給摘要保留原文字 |
| 離線收益收據 | 對應物品／卡牌／碎片圖 | 掉落明細附圖，原確認、背包容量及單次結算流程不變 |

已有圖片的背包／商店／十裝備欄／NPC 對話、九職業角色、地圖、戰鬥、旅伴、靈獸與修仙卡牌原圖保留。本次沒有重畫像素地圖，也沒有套回舊式黑金視窗。

修仙、天賦、迭代、賭博、製作及高階挑戰的素材依原分階段計畫，在對應玩法接入時使用。本批不宣稱這些功能完成。原始大圖、動畫來源幀、重複版本與舊視窗皮膚不是獨立功能，不全部堆進畫面。出生技能目前沒有逐技能專屬圖，保留技能名稱與說明。

## 實作檔案

- js/pixel-ui-art.js：受限本機路徑、資源及卡牌對照、4×4 圖集裁切、分類徽章及選單圖示。
- css/pixel-ui-art.css：圖集、資源圖示與桌機／手機尺寸；載入於各原版型之後。
- js/pixel-honors.js、pixel-daily.js、pixel-world-view.js、pixel-codex.js、pixel-journey.js、pixel-pets.js、pixel-cards.js：各自介面接入，不共用整頁模板。
- index.html：樣式載入與 art-20260928a 快取版本。
- tests/test-pixel-ui-art-coverage.cjs：新增圖片映射、裁切、失敗回退與 HTTP 檢查。
- README.md：現況及驗收入口。

## 本次驗證

所有瀏覽器測試使用獨立 Playwright context，新建測試角色；不讀寫玩家瀏覽器存檔。手機為模擬 viewport／觸控，未在實體手機驗證。

### 靜態與核心檢查

- 修改的 JavaScript 語法檢查通過。
- test-pixel-honors-core.cjs：8 項通過。
- 既有四項回歸：test-region-world-system、test-region-expedition-progress、test-region-world-save-migration、test-combat-turn-runtime 全部通過。

### 8322 HTTP

test-pixel-ui-art-coverage.cjs：122 個請求均為 HTTP 200，回應內容 SHA-256 與本機檔案一致。涵蓋新圖集／主圖、資源圖、全部新舊卡牌映射、成就套裝圖、index 及 Pixel JS/CSS。未重啟既有服務。

### 瀏覽器操作

桌機 1440×900、手機直向 390×844、手機橫向 844×390：

| 測試 | 通過項目 |
| --- | ---: |
| test-pixel-ui-art-coverage.cjs | 38 |
| test-pixel-ui-art.cjs | 121 |
| test-pixel-honors.cjs | 105 |
| test-pixel-daily.cjs | 87 |
| test-pixel-journey-safety.cjs | 28 |
| test-pixel-codex.cjs | 121 |
| test-pixel-pets.cjs | 112 |
| test-pixel-cards.cjs | 103 |
| 合計 | 715 |

圖片檢查包含：單格圖集裁切、所有本機映射存在、出生禮包實際操作後顯示圖片、缺圖保留文字、失敗裝飾圖不留空塊、未知路徑拒絕、頁面寬度不溢出。其餘回歸覆蓋原交易、養成、領取、存檔失敗還原及重試。沒有瀏覽器執行期錯誤。

測試開發時曾修正測試自身陣列括號錯誤，以及把缺圖測試放在地圖模式隱藏的 body 子層；改用可見地圖容器後通過。不是遊戲執行失敗。

## 畫面與結果

- tmp/ui-art-coverage/results.json：38 項圖片驗證及 122 項 HTTP 清單。
- tmp/ui-art-coverage/{desktop,portrait,landscape}-{menu,achievements,titles,daily,eggs,receipt}.png。
- tmp/ui-art-qa/results.json：既有背包／裝備／商店／NPC 圖片回歸。
- tmp/{honors,daily,codex,pets,cards}-qa/results.json：各功能本次操作結果。
- tmp/native-journey-qa/safety-results.json：存檔與交易安全回歸。

下一批仍依原計畫為裝備工坊，等待使用者驗收。本批未修改 Idle-RPG，未 commit、push 或部署。
