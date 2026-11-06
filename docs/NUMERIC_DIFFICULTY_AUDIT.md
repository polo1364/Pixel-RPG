# 數值檢查與遊戲難度

日期：2026-10-04。範圍僅 Pixel-RPG；未修改 Idle-RPG，也未操作使用者的真實存檔。

## 開局根因與修正

怪物基準模型原先在 1 級就假設角色已有完整養成、靈獸傷害、吸血及減傷；基準角色約 ATK 35／DEF 23／HP 240，而實際九職業裸裝約 ATK 15–22／HP 115–199。原生戰鬥重現時，九職業都在約 6.9–11.1 秒被山賊斥候擊敗，敵人仍有 230–252／263 HP。

`combat-balance.js` 的 1–15 級基準改用新手成長：基礎 ATK 15、DEF 5、HP 115；不假設靈獸輸出、吸血、減傷與格擋，生存壓力由 2.50 降為 0.80，怪物暴傷由 400% 降為 150%。16 級以上基準保持既有規則。保留角色成長、技能、裝備與養成公式。

## 難度規則

| 難度 | 敵人 HP | 敵人 ATK | 戰鬥數量獎勵 |
|---|---:|---:|---:|
| 簡單 | ×0.75 | ×0.70 | ×1.00 |
| 普通 | ×1.00 | ×1.00 | ×1.00 |
| 困難 | ×1.30 | ×1.25 | ×1.25 |
| 地獄 | ×1.65 | ×1.50 | ×1.50 |

- 主選單設定提供下一個新角色的預設難度，創角可調整；角色建立並保存後永久鎖定。每職業角色獨立，讀檔、重設一般設定與迭代不解鎖。匯入／恢復相同職業欄位的不同難度會拒絕；舊備份缺少難度時保留目前欄位的鎖定值。新職業欄位保留備份本身的難度。
- 舊角色首次載入須選一次。保存失敗時保留選擇視窗，尚未啟動探索或戰鬥，可重試。
- 敵人只在新戰鬥套用一次，記入敵人快照與戰鬥紀錄。讀檔續戰保留剩餘 HP；舊未完戰鬥沒有難度欄位時沿用原數值與普通獎勵。
- 增加戰鬥金幣、歷練、戰鬥修為、碎片與材料數量，向下取整。裝備掉率、品階、件數、固定任務、寶箱及首通追加物品不加倍。一般副本先放大基礎獎勵再加首通獎勵；保留既有詞綴／元素獎勵加成。
- 這是角色全域難度；原本副本五階及區域境界設定照舊，與角色難度疊加。

## 數值驗證

測試使用實際 production 資料、角色重算與戰鬥迴圈，未以假傷害公式取代。產物位於 `tmp/numeric-audit/`。

| 檢查 | 結果與界線 |
|---|---|
| 75 組資料／6,252 個目錄數值 | 無非有限數值及負價格／費用／數量；涵蓋職業、成長、怪物技能、裝備、套裝、旅伴、卡牌、靈獸、修行、製作、商店費用及副本資料。這不是所有程式常數的形式化證明。 |
| 九職業 × 首區八怪 × 100 種隨機種子 | 普通難度 7,200 場全部獲勝；各組勝利時間中位數最高 25.15 秒。使用實際出生技能方案生成器，無裝備、旅伴或卡牌加成。 |
| 48 個共用技能 | 抽樣出生方案覆蓋全部技能；8 個等級點檢查縮放數值。17,296 種三技能組合只計數，未逐組實戰。 |
| 裸裝且無技能 | 九職業各一場首區普通怪，全部在 12.5–24.25 秒勝利。 |
| 出生禮包 | 90 組實際生成及交付的裝備／旅伴／卡牌，合法穿戴後主屬性不低於裸裝，首區戰鬥全部勝利；坐騎交付沿用原實作。 |
| 裝備 | 十區 × 十品階 × 30 次，共 3,000 件；核心屬性均有限且非負。 |
| 重算 | 九職業於 1、15、16、30、45、46、75、100、101、135、150 級重算不重複疊加。 |

十區各職業與四難度另做 360 場診斷：區域基準等級、完整合法生成的 Fine 最低品階配裝、固定三技能、未培養旅伴與靈獸，每格一個種子。

| 難度 | 診斷勝場／90 |
|---|---:|
| 簡單 | 90 |
| 普通 | 72 |
| 困難 | 38 |
| 地獄 | 19 |

這組是缺少完整養成的邊界探測，不代表全流程通關率。普通以上中後期仍依賴配裝、境界與養成；本次沒有據此調高全部裝備或削弱所有後期怪物。後期完整養成及各首領的長時間平衡仍需遊玩量測。

## 自動與瀏覽器驗證

核心命令：

```powershell
node tests/test-pixel-numeric-audit.cjs
node tests/test-pixel-starter-gift-balance.cjs
node tests/test-pixel-new-player-balance.cjs
node tests/test-pixel-game-difficulty.cjs
node tests/test-pixel-difficulty-rewards.cjs
node tests/test-pixel-combat-runtime-parity.cjs
node tests/test-pixel-tower-core.cjs
node tmp/test-combat-balance-model.js
node tmp/test-special-encounter-balance.js
node tmp/test-affix-balance.js
```

上述通過。無盡塔核心包含 100 層原獎勵對照、8 個特殊結果／容量情境與 5 個公式檢查。歷史 production golden matrix 檔不在工作區，`tmp/test-combat-production-parity.js` 改用自足的原生排程／resolver／傷害核心檢查；不能當作完整歷史矩陣已通過。

本專案 `python tools/serve.py --no-browser`，8322：

- 難度瀏覽器 69 項通過：1440×900、390×844、844×390；四選項、44px 觸控目標、無橫向溢出、角色鎖定、設定重設、讀檔、舊存檔保存失敗重試及兩角色隔離。
- 實際創角、地圖行走觸發首區戰鬥，普通角色獲勝；停留結算頁不重複發獎。四難度都確認寫入新戰鬥快照。
- 設定回歸 354 項、隨機遭遇回歸 35 項通過；迭代回歸 66 項及 10 檔 HTTP 內容對照通過，包含難度保留。
- HTTP：11 個本次修改的網頁／JS／CSS 檔案皆回應 200，SHA-256 與本機一致。
- 截圖：`tmp/difficulty-qa/{desktop,portrait,landscape}-{creation,locked,legacy}.png`、`normal-first-victory.png`。

一般副本安全測試 79 項、時辰副本 35 項通過。已更新改版後的序章影片、選單分類與守門人法陣 fixture 前置條件；使用提高戰鬥屬性的 fixture 測結算與存檔，不作為勝率證據。九欄存檔核心 38 項通過，額外檢查匯入／恢復不更改既有難度。

存檔相容性追加回歸：出生技能 20 項、坐騎九欄 52 項、續作九欄及即時迭代 32 項通過。測試依賴使用既有 bundled Playwright，不新增專案套件。獨立 fresh-context read-back 發現並確認修正匯入／恢復鎖定缺口，數值報告與實作、結果檔核對一致。

## 修改位置

- `js/combat-balance.js`：新手怪物基準。
- `js/pixel-game-difficulty.js`、`js/game.js`、`js/game2.js`、`js/pixel-battle.js`：倍率、戰鬥快照、續戰及結算。
- `js/pixel-save-slots.js`、`js/pixel-slots-ui.js`：角色難度保存與鎖定。
- `js/pixel-difficulty-ui.js`、`js/pixel-settings.js`、`css/pixel-difficulty.css`、`index.html`：設定、創角、舊角色一次性選擇及資源版本。
- `tests/test-pixel-{numeric-audit,new-player-balance,starter-gift-balance,game-difficulty,difficulty-rewards,difficulty-browser,combat-runtime-parity}.cjs` 及 `tests/pixel-combat-audit-helpers.cjs`：新增驗證。既有設定、無盡塔及存檔／副本／迭代回歸調整預設欄位或目前 UI 前置流程；`tmp` 舊檢查修正過期文字、函式抽取及缺少 golden fixture 的明示替代檢查。
- `README.md`、本文件：規則與驗證邊界。

## 保留的限制

目前 README 已列出的尚未生效之煉丹／鍛造效果及部分養成效果，未因本次数值檢查而宣稱完成。本次修正新手模型與接入難度，沒有重寫養成架構。未使用實體手機、未完成人工長時間通關；模擬手機 viewport 不等於真機驗收。未 commit、push 或部署。
