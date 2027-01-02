# 修行境界與突破驗收

> 2027-01-02 調整了天劫與心魔試煉的敵人強度算法，下方為 2026-09-29 當時的紀錄；現行行為以文末「2027-01-02 後續調整」為準。

日期：2026-09-29。Pixel-RPG 修行成長第一批。

## 操作成果

行旅選單 → 修行成長 → 修行境界；或青禾村秦朔交談 → 查看修行境界。既有詳細屬性入口保留。

- 十八境道途可選擇查看原層數、基礎修為、成長倍率與基礎加成。目前修為、層數、功法點數與道藏獨立呈現。
- 原修為足夠時可整理升層；不足明示差額。不新增領取修為、價格或成長門檻。
- 滿層提供心魔前置試煉或渡劫，先顯示本次時辰、難度、戰勝後突破率、突破丹加成及風險，再確認開始。
- 試煉使用現有正面自動戰鬥頁、狀態、行動條、訊息與放棄確認。手機直／橫向可操作並捲動；維持翡翠／紙本設計。
- 完成後有專屬結果回執，保存成功才能返回修行頁。試煉失敗保留原氣血結果，不套用野外戰敗的回村、回血或進度重置；氣血為零需先休息或補給。

## 原規則保留

原資料：`CULTIVATION_REALMS`、`TRIBULATION_CONFIG`、`calculateTribulationSuccessRate`、`HeartDemonSystem`；九個仙階延伸境界來自 `PostImmortalRealms`。

- 修為足夠升一般層次，沿用 `tryBreakthroughLayer` 與原每層 10 功法點數、吉時屬性加成。最高神王境多餘修為按原 `overflow = exp - requirement + 1` 入道藏。
- 渡劫先完成原自動戰鬥，再按原成功率判定。原基礎率為 `max(30, 90 - difficulty × 10)`，加入時辰、突破丹及心魔懲罰後由原函式限制在 5%～100%。沒有把戰勝等同突破成功。
- 原天劫難度保留吉時 ×0.9、凶時 ×1.1 調整；仍呼叫 `buildFixedChallengeEnemyStats`。沒有為了續戰替原普通攻擊試煉怪增加怪物技能。
- 開始渡劫時消耗現有突破丹加成；每次結束消耗一層原心魔突破懲罰。成功進下一境第一層、修為歸零、回滿氣血、取得原 100 功法點數。戰敗或戰勝後突破失敗，都扣當前修為一半（向下取整）。
- 心魔值達 50 須先試煉。勝利主心魔減 35、其他減 10；失敗損失境界所需修為 5%，懲罰層數上限 2，保留原 30 分鐘 activePenalty。心魔試煉不消耗突破丹、不額外給突破點數。
- 心魔通過後的原流程直接銜接渡劫視窗，即使殘餘值仍達 50。新介面以 `player.cultivation.heartTrialClearance` 保存同境一次資格，避免返回頁面或重載後重新要求心魔試煉；開始渡劫時消耗，入場保存失敗會還原。修行資料隨原迭代重置。
- 舊渡劫及心魔回呼改為呼叫共用 `settleTribulation`／`settleHeartDemonTrial`；新頁面使用同一結算，沒有另寫第二套獎勵。

## 互斥、存檔與恢復

1. 地圖模式取得修為可自動升層，但需試煉的境界門檻保留修為，待修行頁明確確認；避免製作或野外結算中途啟動另一場戰鬥。非地圖舊介面的自動流程保持。
2. 確認前後檢查修為、心魔、角色、時辰與突破丹；條件變更須重新確認。戰鬥／結果回執期間不能切圖、切角色或開其他操作頁。
3. 原 `pixelBattle` 回執增加 challenge 類別、前後境界、入場時成功率與屬性倍率；使用原 `activeEncounter` 保存敵人與 ATB。普通攻擊試煉快照以 skillless 區分，不為存檔加技能。
4. 開始前保存敵人、已消耗的突破丹與資格，保存失敗還原整筆、不開始戰鬥。重載 combat 恢復同一敵人及入場條件，不重扣突破丹或額外體力。
5. 結算期間抑制中途保存；一次保存結果與獎勵。保存失敗留在結果頁重試，不重新抽成功率或再次領點數。重載已保存 result 只顯示回執。
6. 試煉走原試煉回呼，不走野外 `victory`／`defeat`，不額外給掉落、野外擊殺獎勵或重置區域進度。
7. 匯入缺少合法試煉回執的 skillless 快照會清除，不能誤當普通野外戰鬥恢復。合法試煉資料仍沿 `pixel_rpg_game_save` 的九角色欄位隔離。

## 圖片接入

- `assets/cultivation/cultivation-hero.webp`：修行橫幅。
- `assets/cultivation/realm-atlas.webp`：原四乘四圖集中的前九境。
- `assets/cultivation/realms/realm-*.webp`：九張仙階延伸境界圖。
- `assets/monsters/tribulation-{lightning,heart-demon,wind-fire}.webp`：天雷、心魔、風火的預覽與戰鬥。
- `assets/ui-icons/cultivation.png`：行旅選單。

所有素材沿用現有檔案，未生成或更換畫風。新頁面不引用舊修行 modal。

## 驗證證據

僅 Playwright 隔離 context 與測試角色，未讀寫使用者實際瀏覽器儲存。

### 原生介面與實際戰鬥

- `node tests/test-pixel-cultivation.cjs`：55 檢查，桌機 1440×900、手機直向 390×844、橫向 844×390。創角、選單、十八境、方向鍵、不足條件、取消、升層／入場存檔失敗還原、連點、成功渡劫、結算重載防重發、返回新頁面及舊 modal 未開啟。
- `node tests/test-pixel-cultivation-safety.cjs`：34 檢查。戰鬥重載不重扣、普通攻擊快照、結算保存失敗／重試不重抽、戰勝但突破失敗、認輸、心魔勝敗、心魔資格保存與消耗、高階神君→神王實際交戰、最高境道藏、九角色保存／匯入匯出、秦朔實際交談入口、14 個境界／試煉素材來源解碼、孤立快照拒絕恢復。
- 本批合計 89 項，兩份報告 errors 為空。安全測試為縮短戰鬥，於隔離角色注入高攻防／氣血及固定 RNG；仍由原自動戰鬥執行攻擊與結算，未宣稱一般角色能輕易通關或平衡已驗證。
- 手機為 viewport／touch 模擬，未宣稱手機實機。
- 截圖：`tmp/cultivation-qa/{desktop,portrait,landscape}-{realm,trial,result}.png`；結果：同目錄 `results.json`、`safety-results.json`。

### HTTP

主測試另計 11 項 8322 HTTP 200 與本地 SHA256 相等：HTML、game、新修行 JS/CSS、戰鬥、行旅、地圖選單、生活模組、修行橫幅、境界圖集與天雷素材。HTTP 數不混入瀏覽器互動檢查數。

### 回歸與靜態

- `tests/test-pixel-battle-compatibility.cjs`：九職業普通野外戰鬥相容性 31 檢查通過，與本批 89 項分開記錄。
- 四項既有回歸 region-world-system、region-expedition-progress、region-world-save-migration、combat-turn-runtime 通過。
- special-encounter-balance、battle-surrender、unload-cancels-battle-hp-loss、load-cancels-active-battle、cultivation-system-integrity 通過。
- 九欄資料層 `tests/test-pixel-save-slots.cjs` 38 檢查通過。
- 本批 JavaScript 語法與入口盤點 JSON 檢查通過。
- 獨立唯讀程式審查比對本批前備份，未定位重大結算問題；審查者沒有重跑瀏覽器，不作第二份實玩證據。

## 修改範圍與未完成

新增 `js/pixel-cultivation.js`、`css/pixel-cultivation.css`、兩份 cultivation 測試及本文件。調整 game、pixel-battle、pixel-journey、pixel-world-view、pixel-life、pixel-ui-art、pixel-crafting 的入口提示、index、README 與兩份功能盤點。既有檔案修改前已備份（主要標記 `20260929-002625-225608`）。

本批完成境界與突破相關試煉。心魔淨心／事件操作、靈根、命格、功法、悟道、法寶、故事等仍未全接入；丹器既有缺項保持待辦。下一批為靈根與天時命格，等待使用者驗收。

所有修改、伺服器與證據只在 Pixel-RPG，沿用既有 8322 服務；未操作 Idle-RPG，未 commit、push 或部署。

## 2027-01-02 後續調整

| 項目 | 現行行為 |
|---|---|
| 強度依據 | 天劫與心魔試煉的敵人強度改看「曾解鎖過的最高區域＋自己目前的境界」，不再看人站在哪一區或該區選的境界難度。原本同樣是真仙打天劫，站在青雲山麓與站在混沌界海的敵人攻擊相差一百多倍。時辰秘境維持依目前所在區域的難度 |
| 天劫倍率 | 設定值 1–10 倍原本在戰鬥數值被鎖在 3 倍，化神劫之後 12 個天劫倍率相同。改為換算成 1–3 倍：`1 + (設定值 − 1) × 2 ÷ 9`，每一劫都比前一劫強（築基劫 1.11、金丹劫 1.22、化神劫 1.44、神王劫 3.00）。突破成功率算法不變 |
| 修行頁文字 | 「原難度 N 倍」改為實際生效的「敵人強度 N 倍」；區域境界難度說明改寫成新規則 |
| 突破保底 | 打贏天劫但突破失敗時，下次突破率 +15%，可一直累加，突破成功後歸零；打輸天劫不累加。基礎 30% 且沒有凶時、心魔懲罰時，第 6 次打贏必成（30／45／60／75／90／100），平均約 2.3 次（原約 3.3 次）。損失一半修為的規則不變。累加次數記在 `cultivation.breakthroughPity`，隨存檔保存 |
| 天劫名稱 | 一律以目前境界命名。前 7 個（煉氣劫至大乘劫）不變；渡劫期的「渡劫劫」改為「飛昇劫」；真仙之後原本用下一境界命名，改為真仙劫、地仙劫、天仙劫、金仙劫、玄仙劫、太乙金仙劫、大羅金仙劫、九天玄仙劫、神君劫。只改顯示名稱，數值不變；怪物美術資料的標籤同步，`art-source/` 的來源清單未改 |
| 手機橫式版面 | 主按鈕排到境界與修為進度右邊，第一屏就看得到；時辰收成一行；天劫與心魔預覽圖示縮小；修行區塊撐滿第一屏。修為進度條已填滿的部分改為金色（桌機與手機皆生效） |
| 戰鬥畫面關閉 | 戰鬥畫面關閉後原本仍以全螢幕留在頁面底層（被地圖蓋住，看不到也點不到），殘留的「返回修行頁」按鈕使 `test-pixel-cultivation-safety` 失敗。補上關閉後隱藏的樣式 |

參考數字（Node 直接呼叫數值函式，不是戰鬥模擬）：天劫敵人相對同區域、同境界的一般魔尊，氣血／攻擊約為煉氣劫 1.39／1.13 倍、化神劫 1.99／1.54 倍、真仙在混沌界海 2.79／2.14 倍、神王劫 4.18／3.21 倍。

調整後的驗證（無頭 Chromium 與 Node 腳本，沒有實機遊玩）：

- `tests/test-tribulation-strength.cjs`（新增）：18 項通過（含迭代後不變弱、存檔重讀後紀錄仍在）。
- `tests/test-pixel-cultivation.cjs` 55 項、`tests/test-pixel-cultivation-safety.cjs` 34 項通過。
- `tests/test-pixel-heart.cjs` 58 項、`tests/test-pixel-heart-safety.cjs` 42 項通過。
- `tests/test-tribulation-pity.cjs`（新增）：8 項通過。
- `tests/test-pixel-monster-art.cjs`：5,695 項通過（改名後）。
- 未驗：各境界角色實際打不打得過新強度的天劫沒有做戰鬥模擬。
- 迭代後：曾解鎖過的最高區域記在修行資料（`cultivation.trialRegion`，迭代保留、隨存檔保存），等級回 1 也不退回；舊存檔以目前已解鎖的最高區域為起點。迭代後要先把等級練回來才打得過天劫，這段需要多久沒有量測。
