# 原生行旅操作介面驗收

日期：2026-09-28。範圍僅 Pixel-RPG；未修改 Idle-RPG，未 commit、push 或部署。

## 本批交付

依使用者「適合地圖遊戲的操作介面」要求，撤回單純套色的試作。本批重做階段 2 已接入的生活流程，等待驗收後再做後續階段，沒有宣稱全部舊功能均已改完。

- 地圖頂列直接開行囊；行旅選單分為隨身整備、行程與記錄。移除「返回原介面」導航。
- 新的 `#pj-panel` 使用原生清單、詳情、操作確認與結果，沒有搬入、複製或重新套色舊 modal。NPC 對話、名冊及世界總覽仍沿用本作既有地圖介面。
- 行囊可篩選裝備／道具、查看效果、比較、穿戴、使用及出售；穩定 ID 在操作時重新查找物品。
- 角色頁展示專屬像素立繪與十個裝備部位；保留主副手及雙手兵器規則，能卸下及換裝。
- 屬性頁分類展示原計算數值、上限提示與職業／套裝／特殊效果。
- 補給交易提供三類商品、數量、1／5／10／最大、合計、限購資訊及確認。確認後保留結果位置，按「完成」才重排，避免連點穿透到其他操作。
- 出生技能可查看並用原靈籙重置流程；保留成功率、消耗及三個不重複技能規則。
- 出生禮包與離線收益使用新紀錄頁。離線背包滿時可進行囊出售騰出空間，返回紀錄重試，收益仍由原結算函式處理。
- 桌機清單與詳情並列；手機直向分成清單／詳情，返回清單保留選取；橫向保留可捲動內容。開頁停止行走，關閉回到原位置。

## 程式及資料邊界

新增 `js/pixel-journey.js`、`js/pixel-journey-data.js`、`css/pixel-journey.css`。修改 `index.html`、`js/game.js`、`js/game3.js`、`js/pixel-life.js`、`js/pixel-world-view.js`、`js/pixel-world-bridge.js`、`css/pixel-world.css`。

商品靜態目錄抽至共享資料源，原商店 renderer 也使用相同目錄。交易、穿脫、道具效果、技能重置、離線計算及發獎沿用原函式；存檔 schema、價格、機率、解鎖及玩家資料沒有另建替代規則。舊函式部分仍更新隱藏 DOM，該 DOM 不構成新介面。

## 本次驗證

所有瀏覽器測試皆使用隔離 context，不讀寫使用者瀏覽器存檔。桌機為 1440×900、手機模擬為 390×844 與 844×390；文字另測 DPR 1、1.25、2、3。不是實體手機驗證。

| 類型 | 指令／證據 | 結果 |
|---|---|---|
| 新介面實際操作 | `node tests/test-pixel-journey.cjs` | 46 checks 通過：禮包、穿脫、購買連點、資源不足、屬性／技能、關閉及行走 |
| 失敗與重試實際操作 | `node tests/test-pixel-journey-safety.cjs` | 28 checks 通過：滿包禮包、技能重置連點、滿包離線、出售、重試及再次讀檔 |
| 讀檔／文字實際瀏覽器 | `node tests/test-pixel-text-entry.cjs` | 61 checks 通過：高解析文字、普通讀檔零舊 HUD 畫格、位置、旋轉、原生離線及不重發 |
| NPC／移動／版面 | `node tests/test-pixel-phase2-layout.cjs` | 43 checks 通過：鍵盤走至六村民、藥師開新商店、村莊山麓往返、生活頁、名冊、手機觸控 |
| 存檔恢復實際操作 | `node tests/test-pixel-phase2-recovery.cjs` | 10 checks 通過：初次寫入失敗、重試、匯入、備份恢復與匯出 |
| 存檔資料層 | `node tests/test-pixel-save-slots.cjs` | 38 checks 通過 |
| 地圖資料層 | `node tests/test-pixel-world.js` | 118 map/difficulty definitions + endless variants；3757 checks 通過 |
| 原四項回歸 | `tmp/test-region-world-system.js`、`tmp/test-region-expedition-progress.js`、`tmp/test-region-world-save-migration.js`、`tmp/test-combat-turn-runtime.js` | 四項通過 |
| 商品資料比對 | `tmp/native-journey-qa/catalogue-results.json` | 三類原有 23 件商品逐欄與修改前備份相同；新增商品仍讀原 GeneralShopItems 目錄 |
| 啟動器測試 | `python tests/test-serve.py` | 6 tests 通過 |
| 8322 HTTP | `tmp/native-journey-qa/http-results.json` | 10 個本批入口／JS／CSS 回應 200 並逐檔吻合磁碟 bytes |

截圖及逐項結果在 `tmp/native-journey-qa/`，NPC／恢復在 `tmp/phase2-qa/`，文字／一般離線在 `tmp/text-entry-qa/`。這些是本次產生、被 Git 忽略的本機證據。`tmp/rejected-interface-skin/` 與 `tmp/interface-qa/` 為撤回試作，不作驗收證據。

測試途中曾發現連點穿透並修正。上表列出的測試，其 `#pw-leave` 和舊商店選擇器已按新操作更新；滿包 fixture 改為填滿原規則的 50 格，避免讀檔重新計算容量造成假案例。修正後上表列出的測試均通過。

## 未完成與已知限制

- 戰鬥、任務、修行成長、強化重鑄、專門商店、隨從靈獸、收藏、完整系統設定與副本挑戰頁仍待各階段重新設計。底層程式與存檔資料保留，不以隱藏舊頁宣稱已接入。
- 保存中的未完戰鬥仍遵守原恢復流程，尚無新戰鬥頁。不能宣稱任意戰鬥存檔也已完全脫離舊戰鬥呈現。
- 原購買函式對背包擴充、每日重置存在重複增加限購計數的既有缺陷，本批未改結算；後續需單獨修復驗收。
- `test-pixel-phase2.cjs` 等較早腳本仍有舊生活視窗選擇器，本批未將其列為通過證據。已更新的實際操作腳本見上表。
- 初次資源載入仍含上游 CDN 相依；未做離線安裝或實體手機驗證。

下一批仍按既定階段 3：正面敵人戰鬥、返回／死亡／重生、任務單次結算與九職業序章／山麓篇。需先驗收本批操作方向。
