# Pixel-RPG 全內容模擬與修復 — 2026-10-08

本報告接續 `PLAYTEST_AUDIT_20261008.md`，回應「所有內容都要模擬」。範圍為現行可執行內容的有限目錄、正式引擎流程與桌機／觸控模擬 UI。這不是所有隨機狀態組合、自然養成速度或實體手機驗收。

瀏覽器測試使用 Pixel-RPG 的 8322 本機 HTTP 服務與拋棄式 Chromium context；核心與部分技能矩陣另在隔離 Node／正式程式 VM 執行。角色、金錢、位置、時間、RNG fixture 只存在測試 context；未接觸玩家瀏覽器存檔、Idle-RPG，未 commit、push 或部署。

## 本輪新增修復

| 問題 | 根因與修正 | 驗證 |
| --- | --- | --- |
| 無盡塔第 50 層等特殊獎勵機率錯誤 | `game2.js` 原本四種獎品均分，忽略已有的 40/30/20/10 權重；改用一次 RNG 累加權重。 | 8 個區間邊界、滿包補償、保存失敗／重試、3 次重載；獨立 core 另測 16 個機率與容量組合。 |
| 靈智真君減錯技能冷卻 | `game.js` 的主動技能結果缺少 `skillId`，職業機制無法排除剛施放的技能；補上選中技能 ID。 | 隔離 red/green：舊版誤減開山斬 5→4；修正版保留其 5，將另一技破軍 1→0。9 職業正式 ATB 排程及全技能矩陣通過。 |
| 新手坐騎收據指向已移除選單 | `game.js` 與 `pixel-journey.js` 改為前往「靈獸苑」選擇、戶外點「上坐騎」。 | 桌機／直式／橫式真 NPC 選擇與戶外騎乘；新手坐騎 412 checks。 |
| 不屈詞綴重複減傷與繞過冷卻 | `game.js` 將不屈與守護分支分開，讓 50% 減傷使用原有 30 秒冷卻。 | 舊版入傷 1,000 卻減傷 1,499，同刻第二次仍減 500；修正版首次 500、同刻第二次 0。正負 RNG、同刻、29,999／30,000ms 與非致死邊界通過。 |
| 14 個未接入詞綴與星辰部分生效 | 破甲、劇毒、暗影、虛空、末日、再生、迅捷、永恆、鋼鐵、祝福、聚財、悟道、幸運、煉丹接回既有狀態／ATB／回血／收益流程；星辰接重算、保存與上限，明列攻擊／防禦／最大生命。 | 48 詞綴逐效果／邊界＋48 正式生成／畫面描述通過；22 組獨立 ATB／保存／收益整合通過。 |
| 聖光每場限制變成終身一次 | 僅在新戰鬥清理每場旗標，保留計時冷卻；續戰不清。 | 第二場再次觸發，保存讀回續戰仍保留已用旗標與冷卻。 |
| 詞綴描述與現行機制不符 | 永恆移除遊戲不存在的 MP 宣告，保留 3% HP；狂暴／潮汐改述現有傷害效果；元素詞綴移除已被正式元素系統取代的舊機率說明。 | 真裝備生成與原生詳細資料渲染逐項核對。 |

原始檔備份位於 `.project/backups/`。本輪只有上述三份正式程式修改；測試入口更新與新增模擬腳本另外列出。前一輪六項修復及其證據見前份報告，沒有把它們重新計成本輪新發現。

## 全量目錄與正式引擎

以下保留「內容案例」「斷言」「UI 操作」不同單位，不相加成一個誤導性的總數。

| 範圍 | 本次實際覆蓋 | 證據 |
| --- | --- | --- |
| 主線／結局／續作／支線 | 99 章、9 個結局、972 續作案件、1 獨立支線；兩分支共 2,160 次內容流程、19,512 個事件；18 次整職業重載。 | `tmp/full-simulation/story/results.json`、`run-summary.json` |
| 野外敵人與挑戰 | 124 個野外敵人、25 副本配置、75 五行層、5 時辰秘境；正式戰鬥排程、勝敗與保存。 | `tmp/full-simulation/challenges/final.json` |
| 無盡塔 | 1–100 層、10 增益、4 特殊獎品／8 RNG 邊界、32 合法寶箱組合、滿包與重載。 | 同上；`tests/test-pixel-tower-core.cjs` |
| 修煉／渡劫／心魔 | 18 境界共 170 層、17 次渡劫、5 主心魔；桌機與手機各 192 案例、282 checks，含升層與結算失敗回復。 | `challenges/cultivation.json`、`cultivation-portrait.json` |
| 技能 | 24 主動技能各 4 等級、24 被動各 2 等級、9 職業機制／絕招、351 怪技 ID；529 正式 resolver／executor／scheduler 案例；另 3 尺寸 UI 抽樣。 | `tmp/full-simulation/skills/results.json`、`browser-results.json` |
| 製作／養成／交易 | 1,177 ID／結果案例：100 配方成功與失敗、40 功法各 10 層、60 悟道節點與 5 路共 100 階、54 卡牌×10 品階各升至 10 級、12 隨從／36 行裝、14 天賦、156 稱號、3 靈寵族／12 形態、41 每日任務、6 靈根／10 命格、7 法寶配方、28 商店品項。 | `tmp/full-simulation/catalog/results.json` |
| 裝備／配置 | 88 套裝模板、10 品階、8 元素的正交裝備／強化／重鑄／分解；27 碎片商品逐購買、4 流派、5 五行起手、10 稱號套裝的 2／3 件門檻。162 案例。 | `tmp/full-simulation/equipment/results.json` |
| 普通／兌換裝備追加 | 368 普通裝備列項、11 輪迴套裝、50 五行裝備，合計 429 案例；逐項正式產生／兌換與保存，重載保留資料。 | `tmp/full-simulation/equipment/supplement-results.json` |
| 坐騎 | 3 種永久／新手坐騎、17 任務階段×3 尺寸；御劍碰撞、門、道路、戰鬥、過期與重載。 | `tmp/full-simulation/mounts/coverage.json`；任務 323、騎乘 743、新手 412 checks。 |
| 地圖／NPC 圖像 | 18 室外地圖×3 尺寸，102 次方向性道路行走；90 個實走碰撞案例。1,386 人類 NPC 逐一真圖片解碼、正式繪製與肖像裁切；72 服務人物桌機／手機圖集對話。 | `tmp/roads-qa/results.json`、`tmp/prop-collision-qa/results.json`、`tmp/all-npc-media-qa/results.json`、NPC atlas runner log |
| 聲音／開場 | 正式事件音效、交易失敗不播成功聲、音訊 HTTP／解碼；現行 Wan 開場在桌機／手機完整播放與控制。 | `tmp/full-simulation/audio-opening/results.json` |
| NPC 聲音可達性 | 1,386 身分逐路由、4,158 個 pending 路徑逐檢查；73 個現存去重音訊全部 HTTP 200、解碼與非零波形。桌機／手機 10 組 NPC、60 次真互動，驗證靜音／續聊／關閉／場景載入。12,720 checks，狀態為 verified-with-content-gaps。 | `tmp/full-simulation/npc-audio/results.json` |
| 九欄跨系統保存 | 桌機／手機 18 次真 UI 創角、36 次切換重載、162 次跨欄比較；每角色 33 組正式資料與完整背包／裝備，實際下載匯出／匯入。保存失敗及 4 類非法匯入保留原資料。79 checks。 | `tmp/full-simulation/saves/results.json` |
| 具名裝備詞綴 | 全部 48 種逐觸發／邊界，48 種正式隨機生成與原生畫面說明；22 組獨立正式 ATB／傷害／收益／保存續戰整合。 | `tmp/full-simulation/equipment/affixes/`、`tmp/full-simulation/affix-integration-review/results.json` |

詞綴修補經獨立覆核再抓到虛空破防被通用重算覆蓋、起手清盾順序影響職業盾等整合問題，均已修復並加入回歸。毒／破防的到期、暗影追加行動、末日一次消耗、聖光跨場、雲霄／護法與靈盾疊用、保存讀回續戰皆有具體斷言；不是只查欄位或日誌文字。

## 真實 UI 與故障分支

逐系統瀏覽器驗證涵蓋角色／背包／補給、NPC 商店、工坊、自動整備、丹藥／鍛造／法寶、修煉／悟道／功法／命格、流派／天賦、卡牌／隨從／靈寵、圖鑑／每日任務／成就／稱號、碎片／奇物／套裝、故事／續作／任務日誌、尋寶／旅程日誌、設定／音效／創角／難度。桌機與手機尺寸分開執行；部分另驗橫式及 320px 窄螢幕。

故障分支包括背包已滿、存檔拋錯、重試、雙擊、重載不重領、取消、戰鬥續接與認輸、九欄隔離。各 suite 保留自己的具體分支；沒有宣稱每個服務都跑過所有可能故障排列。

不少舊 UI 測試仍透過已移除的遠端選單開服務，或假定舊 NPC／樹木座標、低解析度畫布與啟動自動領取離線收益。本輪只更新測試到目前真 NPC 權限入口、實際座標與客舍待領流程，沒有關閉正式存取檢查來讓測試通過。`tests/pixel-service-test-helpers.cjs` 的定位 fixture 之後仍走正式對話及 service 按鈕。

人工讀圖抽查包含桌機續作結算、390px 尋寶收據；可見主要資訊與操作按鈕，長內容在面板內捲動。這是抽查，並非 19,512 個事件的逐畫面美術審核。

## 未完成內容與驗證邊界

- **NPC 獨立語音未製作**：1,386 人的 4,158 條個別語音路徑仍為 pending，正式執行以非語言提示聲替代；不算全部 NPC 專屬語音已完成。
- 功法明列未生效的 `blockChance`、`speed`、`petDamage`、`petCooldown`；悟道 60 節點目前保存進度、效果未接入；心魔另有 7 個明列未實作效果欄。這些測試只驗現有記錄／扣款／提示，不冒稱效果已生效。
- 擴充鍛造的 `baseStats` 未接入戰鬥加成；主修配置不代表所有額外戰鬥效果已完成。
- 五種時辰秘境中只有甲子／戊辰能由原每日排程自然開放；其餘三種用明示時辰 fixture 測試，未擅自改開放設計。
- 無盡塔、迭代次數、隨機裝備及戰鬥狀態無法窮舉。48 出生技能共 17,296 種三技組合未全排列；測到每個 ID 不等於全部搭配皆平衡。
- 全量劇情是正式狀態機／結算／保存模擬；真實滑鼠／觸控只抽樣走關鍵流程。位置、資源與時間 fixture 不能證明自然遊玩耗時或數值平衡。
- 未使用實體手機；音訊解碼／播放事件不能證明主觀聽感、音色性別或喇叭品質。

## 歷史測試狀態（後續修復前）

原有核心批次 66 支重跑；本輪權重修正對應的塔 core 已更新為明確機率斷言並通過。其餘 8 個歷史失敗仍為前份報告列出的來源指紋、過期 DOM／存取替身與舊 NPC 數量假設。另舊 `test-pixel-opening.cjs` 使用過去影片入口，現行 `test-opening-wan-browser.cjs` 已通過；兩者沒有混為同一份成功證據。

`tmp/full-simulation/verification-index.json` 彙整 121 支 runner／UI suite：112 支通過，9 支為上述歷史失敗。部分全量矩陣也經 runner 重跑，逐 ID 案例與斷言數另外列 receipt，不加進 suite 支數。舊失敗 log、fixture 調整前的診斷也保留；不能據此宣稱全部歷史測試綠燈或遊戲已無 BUG。

詞綴接線後，另跑製作全目錄、裝備全目錄、九欄保存、背包／補給／工坊、實際遊玩、戰鬥詞綴／VFX 與 runtime parity，共 10／10 suites 通過（`tmp/full-simulation/affix-regression/results.json`）。起手盾初始化順序最後修正後，另跑桌機／手機挑戰保存／續戰 99 checks／8 案例，以及 529 技能與 3 尺寸技能 UI 抽樣，皆通過。**最終完整挑戰重跑 806 案例、2,431 checks 通過，零瀏覽器例外**：`tmp/full-simulation/challenges/after-affix-final.json`。

`challenges/after-affix.json` 保留一次測試串接失敗：迭代案例先改變境界，後接修煉案例卻假設仍是出生境界。已將修煉段放進獨立新角色 context 後重跑；此為測試隔離修正，沒有更改正式迭代／修煉規則。

## 歷史測試後續修復

針對追加要求「9 支歷史測試仍有舊指紋／替身相容性問題 修復」，只修改下列九支測試及報告／索引文字；沒有修改正式遊戲、素材或玩家存檔。上節保留修復前 112／121 的實際記錄。

**本次九支修復後重跑全部通過（9／9）**，另服務權限 core 28 checks 通過。更新索引後，既有 121 支套件的最新紀錄為 **121 通過、0 未解失敗**；這是包含前輪結果的彙整，不是本次重新跑完 121 支。開場 browser 本次實跑 91 checks：120 秒正常速度播放、13 場景跳過、1440×900／390×844／844×390／320×568、存檔隔離與真實媒體載入錯誤，沒有 pageerror。

| 修改檔案（位於 `tests/`） | 修復方式與保留的驗證 |
| --- | --- |
| `test-pixel-battle-vfx-core.cjs` | host／figure 補上真 DOM 具有的 dataset，selector 僅回傳對應 figure；保留延遲載入取消、停止後不回寫、圖片失敗仍保留戰場。 |
| `test-pixel-battle-vfx-timing.cjs` | arena 補上 dataset；保留被動效果／RNG 一致性、持續特效與充能／釋放時序。 |
| `test-pixel-longform-expansion.cjs` | 載入正式服務存取模組；保留擴充事件存檔回滾，補驗距離、授權範圍及換圖失效。 |
| `test-pixel-npcs.cjs` | 舊總人數改為獨立的村鎮／室內 ID 名冊，明列空房及服務人物；固定巡遊日期，保留可達性、間距、對話、素材與九職業位置。 |
| `test-pixel-monster-art.cjs` | 過期的 gameplay 整檔 hash 改為 492 個正式 resolve／apply 的凍結輸入與狀態隔離檢查；421 素材核准 hash、來源、透明度、尺寸、腳底及背景 catalog hash 均保留。 |
| `test-pixel-battle-backgrounds.cjs` | 不再依賴暫存 rollout 的 game.js hash；實跑背景 select／apply，驗證路由、凍結輸入、狀態與亂數／保存隔離；保留 26 背景來源與尺寸。 |
| `test-pixel-opening.cjs` | 改驗正式 Wan 入口與解碼尺寸；媒體失敗攔截也指向現行 Wan，保留完整播放、逐場景跳過、存檔隔離與四尺寸控制。 |
| `test-opening-wan-data.cjs` | 可變整合檔改驗正式啟用 receipt、delivery／plan／影片 hash 鏈、時間軸與入口；保留不可變素材、原文及字幕檢查。 |
| `test-pixel-opening-data.cjs` | 故事／NPC 整檔 hash 改為逐段原文、說話者及現行身分／位置契約；保留來源美術 hash，補核對每份正規化素材 provenance。 |

素材測試新增的隔離斷言證明美術模組不改動所測輸入與狀態，不宣稱整份遊戲機制與歷史版本等價。NPC 三個錯誤名冊負例及素材六個寫狀態／消耗 RNG／保存負例皆遭拒絕；探針只在記憶體執行。證據分別為 `tmp/full-simulation/historical-npcs-fixed/negative-probes.json` 與 `tmp/historical-tests/art-mutation-probes.json`。

開場另有九個隔離探針：七個改動原文、NPC 身分、不可變素材或正式入口的負例遭拒絕；兩個僅追加無關註解的正向對照通過（`historical-opening-fixed/mutation-probes.json`）。獨立覆核另確認續作越權、跨圖授權殘留、保存回滾錯誤三個負例均遭拒絕（`historical-review/longform-negative-probes.json`）；上述相對路徑位於 `tmp/full-simulation/`。

本次各組重跑 log 位於 `tmp/full-simulation/historical-{stubs,art,npcs,opening}-fixed/`；服務權限 core 另重跑於 `historical-related/`。修復前 log 分別保留於 `historical-{stubs,art,opening}-before/`。備份位於 `.project/backups/`。最新 suite 狀態由 `verification-index.json` 依各 suite 最後實跑紀錄彙整，不代表本次重新跑完所有全量模擬。

## 檔案與重跑

正式修改：`js/game.js`、`js/game2.js`、`js/pixel-journey.js`。新增 `tests/test-pixel-full-*-simulation.cjs` 為全目錄模擬；既有服務、坐騎、道路、碰撞、任務、音效與尋寶測試更新至現行入口。`tools/run-full-simulation.py` 保存批次 log，`tools/summarize-full-simulation.py` 建立證據索引。

```powershell
$env:NODE_PATH='C:/Users/User/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules'
$env:PLAYWRIGHT_MODULE=Join-Path $env:NODE_PATH 'playwright'
$env:PYTHONIOENCODING='utf-8'
python tools/serve.py --no-browser
# 另一個終端在相同環境設定後：
node tests/test-pixel-full-story-simulation.cjs
node tests/test-pixel-full-catalog-simulation.cjs
node tests/test-pixel-full-equipment-simulation.cjs
node tests/test-pixel-full-equipment-simulation.cjs --supplement
node tests/test-pixel-full-skill-simulation.cjs --browser
node tests/test-pixel-full-npc-audio-simulation.cjs
node tests/test-pixel-full-save-simulation.cjs
node tests/test-pixel-full-affix-simulation.cjs --acquisition
node tests/test-pixel-affix-integration-review.cjs
$env:SIM_REPORT='rerun'
node tests/test-pixel-full-challenge-simulation.cjs
python tools/summarize-full-simulation.py
```

完整既有批次清單與個別 log 路徑由 `verification-index.json` 提供；程式版本 hash 與 receipt hash 一併記錄。`tmp` 是測試產物，不提交快取或備份。

重跑條件是目前完整工作區：核心 VM 測試沿用既有 `tmp/game-recalculate-harness.js` 與 `tmp/combat-production-parity-harness.js`，不代表僅複製新測試檔到乾淨目錄即可執行。清理 `tmp` 前須保留這些既有測試依賴與需要留存的 receipts。
