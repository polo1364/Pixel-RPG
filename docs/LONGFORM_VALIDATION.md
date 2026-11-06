# 續作本輪驗證紀錄

2026-10-01。只修改Pixel-RPG；本專案8322伺服器及隔離瀏覽器存檔。未修改Idle-RPG，未commit、push或部署。

## 完成量與行為

九職業十二卷972件案件全部接入並補充調查：540主線、432支線。保留6,048原事件，新增3,366，合計9,414穩定事件ID、2,961場景，另新增1,017記事證物、972具名案件人物。1,062個回訪事件各有兩種選擇回應，只顯示所選路線。第一卷主線18／支線8事件，後十一卷12／6事件。場景共用既有六種室內配置，床鋪圖像沒有新增休息服務。

原篇99章、結局、原任務及事件ID保留；支線可補解，不阻擋主線。村／區／青雲城入口仍需守門人交談，保存回程位置。新游標對回舊待辦事件，未做新訪談不偽列已完成；實際造訪旗標才加入人物記事。舊已結案保持結案，可唯讀閱讀補充篇幅，不重開或補發獎勵。

指定劇情交鋒沿用原生自動戰鬥與戰利品、一次結算收據，戰敗保留調查，失敗保存可重試，不推進野外或星宮。迭代保留續作進度，法陣旗標依原規則清除。對話與道具語意顏色保留原文字及運算，見[文字與道具閱讀驗證](READABILITY_VALIDATION.md)。

## 本輪實跑

| 指令／範圍 | 結果 |
|---|---|
| `node tests/test-pixel-longform-core.cjs`：972案兩分支、引用／可達／存讀檔 | 166,698 checks PASS |
| `node tests/test-pixel-longform-content.cjs`：逐卷5／4、前置、原ID | 43,472 checks PASS |
| `node tests/test-pixel-longform-richness.cjs`：972作者案件、新增事件與選擇回應 | 16,615 checks PASS |
| `node tests/test-pixel-longform-expansion.cjs`：舊待辦、完成附錄、未知游標、保存還原、人物旗標 | 21,550 checks PASS |
| `node tests/test-pixel-longform-safety.cjs`：指定事件、上下文、勝敗、重複收據 | 144 checks PASS |
| `node tests/test-pixel-longform-room-types.cjs`：六種配置、白名單、路徑、無補血服務 | 64 checks PASS |
| `node tests/test-pixel-longform-investigations-browser.cjs`九職業分三組：81第一卷桌機案、護法18手機直橫流程、9舊選擇續接 | 2,352 checks PASS，無pageerror |
| `node tests/test-pixel-longform-browser.cjs`：九職業首案／第二卷首案／終卷主線及末支線，護法額外案例、手機直橫版 | 797 checks PASS，無pageerror |
| `node tests/test-pixel-longform-slots.cjs`：九角色切換、迭代、低等續解及認輸 | 最終32 checks PASS |
| `node tests/test-pixel-longform-input.cjs`：桌機鍵盤、手機直橫觸控行走互動 | 13 checks PASS |
| `node tests/test-pixel-longform-station-browser.cjs`：重疊既有桌面的當前站點提示、三尺寸 | 13 checks PASS |
| `node tests/test-pixel-longform-challenge.cjs`：跨區難度、開始／結算保存失敗、重試及重載 | 最終11 checks PASS；原生套裝缺省零欄位重現與修正後連續兩次通過 |

結算重載診斷：原生套裝生成偶爾省略 `hpRegen`／`expBonus`，`js/game.js:6875` 載入時會補為零；舊測試只正規化元素欄位，因此誤判完整JSON不同。用原生生成器seed35產生「生命頭冠」後已穩定重現原斷言失敗；原始差異只有兩欄 absent→0，金錢、經驗、擊殺、物品數量與其他全部屬性相同。測試保留此原生套裝fixture，重試保存仍比對完整raw獎勵；重載對兩側副本補相同兩個缺省零欄位後做deep strict比對，保留所有欄位、數值及陣列順序。不修改正式計算、戰利品或載入器。修正後兩次11 checks及syntax PASS。原始失敗前後、逐欄差異、最新原始／正規化快照分別在 `tmp/longform-qa/challenge-reload-before-fix.json`、`challenge-reload-field-diff.json`、`challenge-reload-diagnostic.json`。

瀏覽器使用獨立context及prepared原篇完成狀態。事件、原生戰鬥、存讀檔、角色切換及迭代走正式程式；新事件fixture指定站點位置，實際輸入測試另從入口行走。兩者不代表自然完成原篇、逐案人工閱讀或九線完整計時。

三組報告在`tmp/longform-expansion-qa/subset-guardian-berserker-shadow/`、`subset-dao-iron-sword/`、`subset-chain-spirit-cloud/`；整合`tmp/longform-expansion-qa/results.json`核對九職業不重複、81桌機案、18護法手機流程、9舊選擇及零錯誤。既有續作瀏覽器報告在`tmp/longform-qa/results.json`。

原篇及既有功能本輪回歸：story core418、99章連續流程2,487、既有支線core834、角色欄38、世界4,695、守門人資料2,272 checks PASS；原篇瀏覽器45（另HTTP10）、既有支線75、工坊100、鍛造83（另HTTP11）、背包46、奇物96（另HTTP10）、法寶73（另HTTP10）及背包／奇物／法寶安全28／46／38 checks PASS。守門人131及村莊傳送174 checks於最終資料發布後重跑PASS，涵蓋桌機及手機直橫版。

## 獨立覆核與檔案讀回

- 程式／資料：972案、1,944分支路線、18,828事件逐步JSON存還；2,961正式地圖、17,863目標經原生移動及NPC碰撞／互動距離檢查。另972組舊完成唯讀、未知游標阻擋與實際回訪人物記事保護通過。DOM harness與瀏覽器分列於`.project/longform-expansion/final-code-review.md`。
- 敘事：九職業跨十二卷108案及各職業一支線，共117案；證據來源／推論及錯字修正後定點再讀，C組另39案確認補足的完整句。全量結構確認各案獨立資料與選擇回應；抽樣敘事通過，不是逐句讀完972案。報告`.project/longform-expansion/final-story-review.md`。
- 閱讀冗餘：A組後卷297案回訪開場重複前置調查；C組部分補充句重述同義，人物語氣仍近似。後卷多為緊湊短案，不能把重複文字或字數當作深度。
- 最後19個變更資源快取版本`story-richness-20261001d`；本專案服務身份確認，20檔HTTP與磁碟bytes／SHA256相同，紀錄`tmp/longform-expansion-qa/http-final-results.json`，另有獨立逐檔覆核。19資源及index共20檔；HTTP讀回不代替玩法測試。

## 未通過的原計畫驗收

**每職業168小時內容量與九線全流程人工計時尚未完成。**972案及9,414事件是完成量，不是時數。仍須擴充有發展的場景、人物與事件，正常閱讀探索單一路線需達151.2–184.8小時且接近主線120／支線48小時。排除練等、閒置、重試及重玩分支；不用等待、降移速或刷怪配額補足。本輪完成972案調查擴充與明列的功能／閱讀驗證，尚未完成整份168小時計畫。
