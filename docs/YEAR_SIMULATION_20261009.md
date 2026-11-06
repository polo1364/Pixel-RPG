# 九職業 400 日模擬與修復驗證

驗證日期：2026-10-08～2026-10-09。工作區僅限 Pixel-RPG，使用本機 8322 與隔離的新測試角色，未操作使用者存檔、Idle-RPG、commit、push 或部署。

## 結果

九職業分別完成四條 400 日持續狀態測試：戰鬥、日曆配額、每日委託交易、離線收益。各條流程保留自己的角色狀態；不是把四種流程合稱同一個角色完整自然遊玩一年。

角色：護法、狂戰、影殺、道法、鐵壁、劍仙、鏈甲、靈智、雲霄真君。

| 流程 | 實際執行量 | 通過證據 |
| --- | --- | --- |
| 戰鬥 | 9 × 400 天 × 3 場 = 10,800 場；每職業 742 勝、58 敗、400 取消 | `tmp/year-simulation/combat/results.json`；4,554,432 項不變量檢查 |
| 日曆與額度 | 3,600 角色日、14,400 個六小時節點、1,206 次正式免費抽裝 | `tmp/year-simulation/calendar/results.json`；1,032,615 項檢查 |
| 每日委託與交易 | 3,600 角色日、18,000 次委託領獎、3,600 次強化石袋購買、126 次瀏覽器重新載入 | `tmp/year-simulation/lifecycle/results.json`；144,156 項檢查 |
| 離線收益 | 3,600 次每日離線／領取、90 次保存失敗後重試、72 次瀏覽器重新載入 | `tmp/year-simulation/offline/results.json`；47,161 組檢查 |

前三條以台灣日期 2027-02-01～2028-03-06 共 400 日，涵蓋跨年與 2028-02-29。離線流程的初始離線時間為 2027-02-01，第一次領取為 02-02，第 400 次領取為 2028-03-07。

## 發現與修復

### 1. 時鐘回撥會重新發放每日額度

原先以「日期不相同」判斷重置。因此先消耗額度、回撥一天，就會重置一般副本、時辰副本、無盡塔、每日委託及商店限購。每日委託里程碑與限購也可能再次取得。

修正為只在日曆日期向前超過已記錄日期時重置；無效日期可恢復，舊版缺少日期與只有塔 `lastEntryDate` 的存檔另有相容處理。回到原日期仍保留已消耗額度，真正下一日才刷新。商店倒數以已記錄日期計算。

UI 同步保留未領委託的確認狀態、一般商店剩餘額度、碎片商店售罄狀態與副本入口限制，避免畫面顯示可買／可進但正式判斷拒絕。

證據：

- 修復前：`calendar/rollback-before.json`、`calendar/expanded-rollback-before.json`（後者 72 個失敗）。
- 修復過程中的損壞日期回歸：`calendar/invalid-date-before.json`、`calendar/invalid-date-before-expanded.json`。
- 最終年度日曆全量通過；另外 `--boundaries-only` 549 項日期邊界通過。
- `lifecycle/ui-rollback-before.json` → `ui-rollback-after.json` 保留三個 UI 案例與截圖。
- `lifecycle/calendar-ui/results.json`：桌機 1440×900、手機 390×844，共 27 項原生 UI 操作通過，包含回撥後未領可領、已領不可重領、真正下一日重新開放。

### 2. 回撥再恢復時間會重複產生離線收益待領

領取長期離線收益後，回撥時間並執行 `recordOfflineTime()`，原本會把離線起算時間向後改寫；恢復時間時便可再次產生已計算過的時間區間收益。

修正為離線時間基準只向前移動，保留既有待領收益及原有八小時收益上限。

證據：`offline-boundaries/before.json` 九職業共 18 個失敗；修復後 `offline-boundaries/results.json` 46 項通過。測試實際產生 400 日離線、經正式 NPC 畫面領取，再回撥／恢復，確認不再重複建立待領收益，正常翌日仍可取得八小時封頂收益。

## 修改範圍

正式程式共五個檔案：

- `js/game.js`：每日重置、舊存檔日期相容、限購倒數、離線時間基準。
- `js/pixel-world-data.js`：地圖／副本入口額度與正式判斷一致。
- `js/pixel-daily.js`：回撥期間維持有效委託及領取確認。
- `js/pixel-journey.js`：一般商店剩餘額度顯示。
- `js/pixel-shard-market.js`：碎片商品已購數與售罄狀態。

新增可重跑測試：

- `tests/test-pixel-year-combat.cjs`
- `tests/test-pixel-year-calendar.cjs`
- `tests/test-pixel-year-lifecycle.cjs`
- `tests/test-pixel-year-calendar-ui.cjs`
- `tests/test-pixel-year-offline.cjs`
- `tests/test-pixel-year-offline-boundaries.cjs`

原始正式檔備份在 `.project/backups/*.bak.year-calendar-*`。

另修復五支舊測試的現行入口／fixture 相容性，保留原安全斷言目的：`test-pixel-daily-safety.cjs`、`test-pixel-shard-market-safety.cjs`、`test-pixel-journey.cjs`、`test-pixel-journey-safety.cjs`、`test-pixel-world-browser.cjs`。主要變更為開場略過、正式 NPC 服務入口、原生離線領取流程與現行自動道路；每日卡牌以取得前後嚴格增加 1 驗證，避免先前真實戰鬥隨機掉卡造成假失敗。舊地圖測試的觸控仍使用真實 CDP touch，沒有取消移動門檻。

## 最終來源與回歸

- 最終 `game.js` SHA-256：`01fbdca7c9aae7d09f19a5d05e18c7ebb5ded40caf55d036a21d9c4ff57aaa42`。完整戰鬥與完整日曆測試的來源指紋符合此版本。
- 每日委託與離線的 400 日主跑跨越修復版本，不能宣稱所有循環都在同一份最終來源上執行。
- 每日委託最終來源另跑九職業各 3 日與五個跨年／閏日日期，1,328 項通過：`lifecycle/post-ui-fix-smoke/results.json`。
- 每日委託最初主跑的第一天創角未固定 RNG；當時執行檔保留為 `lifecycle/initial-run-script.cjs`。永久測試已在創角前固定 seed，並完成上述最終來源 smoke。
- 五個正式檔皆通過 `node --check`。HTTP 8322 回讀五個 script 的 SHA-256 與本機一致，見 `lifecycle/verification.json`；HTTP 回讀本身不當作遊玩證據。
- 獨立審查探針 `review/probe.cjs`／`review/results.json`：418 項通過。涵蓋九職業代表性一般／時辰／塔入口，past、same、future、invalid、missing、null、zero 日期與舊版塔紀錄，並比對正式重置函式。此入口矩陣不聲稱涵蓋每一個副本入口。
- 相關歷史回歸以每支最新結果合併後 **10／10 通過**。初次 `year-final-regression/results.json` 為五支通過、五支因過時測試入口而失敗；修正後四支在 `year-final-compat-regression/results.json` 通過，最後地圖測試在 `year-world-browser-fix-2/results.json` 通過（57 項，桌機／手機直向／手機橫向，零瀏覽器例外及已監測的 HTTP 錯誤）。不是同一次執行十支全數通過。
- `tmp/year-simulation/verification.json` 為統一結果索引，記錄五個正式檔、目前測試與原始回條 SHA-256；可用 `python tmp/year-simulation/verify-results.py` 重新讀回核對。

## 重跑方式

使用專案既有 `python tools/serve.py` 的 8322 服務。瀏覽器測試需要已安裝的 Playwright；本機執行時以 `PLAYWRIGHT_MODULE` 指向既有 runtime 的 playwright 套件。

```powershell
node tests/test-pixel-year-calendar.cjs
node tests/test-pixel-year-calendar.cjs --boundaries-only
node tests/test-pixel-year-combat.cjs
node tests/test-pixel-year-lifecycle.cjs
node tests/test-pixel-year-calendar-ui.cjs
node tests/test-pixel-year-offline.cjs
node tests/test-pixel-year-offline-boundaries.cjs
```

測試只使用隔離 VM、新建 Chromium context 與測試存檔；重跑會更新相應 `tmp/year-simulation/` 證據。需要保留舊結果時先複製該測試輸出目錄。

## 驗證邊界

- 這是加速 400 日測試，沒有連續運行一年，也沒有逐小時執行 400 天的全部計時器。不可據此宣稱長期效能 soak、完整自然養成平衡或所有劇情玩法全部無 BUG。
- 戰鬥使用正式 ATB、技能與勝敗／取消流程，但有等級、裝備、回血和遭遇 fixture。模擬戰鬥排程時間累計 41,127.7 秒，約 11.4 小時；不是實際持續執行 11.4 小時。
- 戰鬥測試依正式欄位規則輪替選入每職業全部 24 主動與 24 被動技能；實際觸發主動技每職業 20～21 種、敵技 348～349／351 種。選入不等於觸發。
- 日曆測試的副本額度消耗是 fixture，並非實際打完那些副本；1,000 格測試背包用於保留每角色 134 件抽裝結果，不代表正常遊戲可升到此容量。
- 每日委託目標經正式 `updateQuestProgress` 注入，驗證正式接取、領取、金流與保存；沒有聲稱自然完成全部目標行為。年度共抽到 28 種符合條件的任務。
- 離線每日跳過 24 小時並依正式八小時／升級上限計算，透過正式出售整理多餘裝備；期末九職業達到普通迭代等級上限 150，不構成戰鬥或修行平衡結論。
- 離線 400 日循環在真實瀏覽器中執行，先經正式 NPC 取得服務權限，逐日直接呼叫正式領取／出售函式；並非逐日滑鼠點擊領獎。另有長期離線日期邊界與滿包／重試回歸實際點擊原生領取按鈕。
- 手機證據來自 Chromium 手機尺寸／觸控模擬，尚非實體手機實測。
