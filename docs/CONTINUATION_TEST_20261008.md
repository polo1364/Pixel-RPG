# Pixel-RPG 操作順序與故障分支續測 — 2026-10-08

接續九支歷史測試修復後的「繼續測試」。本輪補測操作順序、錯誤匯入、多分頁保存、交易失敗／重試與跨戰鬥狀態，沒有重新宣稱全內容或所有狀態組合皆通過。

## 結果與修復

| 問題 | 修正 | 修復前證據 |
| --- | --- | --- |
| 不合法靈獸收藏可覆寫現有存檔 | `js/pixel-save-slots.js` 的既有物件陣列驗證補入正式 `pets.collection`、`pets.eggs`；舊 `pets.owned` 檢查保留。錯誤檔案在寫入前拒絕，合法未知蛋族別及缺少選填欄位保持相容。 | `tmp/full-simulation/continuation-saves/before.json`：匯入 `collection:[null]` 後原存檔已被覆寫。 |
| 每日委託存檔失敗仍播放成功音效 | `js/pixel-daily.js` 以既有 `PixelAudio.capture` 包住領獎與最終保存；成功後 release，例外由 capture 丟棄聲音，原有資源／進度回滾保留。 | `continuation-transactions/before-diagnostic.json`：桌機、手機寫入失敗時，reward 播放計數仍各由 0 增至 1。 |
| 無盡塔取消退出後按鈕變成「放棄試煉」 | `js/pixel-battle.js` 取消認輸的按鈕類型列表補入 `tower`，與進場列表一致，維持「退出挑戰」。 | `continuation-battles/before.json`：三尺寸各取消三次，共九個文案斷言失敗。 |

上表後兩列證據路徑同樣位於 `tmp/full-simulation/`。修復前 log／截圖保留；production 備份位於 `.project/backups/`，未 commit、push 或部署。

## 本次實跑

新增三支測試，共 **171 個檢查通過**，三份 browser receipt 均無 pageerror：

| 測試檔案 | 新增覆蓋 | 結果與證據 |
| --- | --- | --- |
| `tests/test-pixel-save-boundaries.cjs` | 真 file-input 匯入 collection／eggs 的 null 項目、非陣列及字串項目；錯誤時原存檔與記憶體不變、原靈獸仍可開啟；合法匯入與重載；同 context 雙分頁阻止舊分頁覆寫；舊格式與未知蛋族別相容。 | 桌機 1440×900、手機 390×844；34 checks。`continuation-saves/results.json` |
| `tests/test-pixel-transaction-sequences.cjs` | 購買取消→保存失敗→切換 NPC 權限→重載→雙擊重試；堆疊出售取消／失敗／重試／重載；每日第三件與里程碑失敗零成功音效、重試一次音效、獎勵不重領。 | 桌機／手機；6 個流程、49 checks。`continuation-transactions/results.json` |
| `tests/test-pixel-battle-sequences.cjs` | 多次取消認輸、重複／過期確認不重結算、認輸後清理戰鬥狀態、第二場續戰重載不重加護盾／扣 AP、勝利重載不重發獎、換角色、無盡塔退出與返回野外。 | 桌機 1440×900、直式 390×844、橫式 844×390；12 個流程、88 checks。`continuation-battles/after.json` |

以上 receipt 相對於 `tmp/full-simulation/`。既有回歸另實跑：九欄 core、九角色完整跨系統保存（79 checks）、每日委託三尺寸（87 checks）、音效核心（1,035 checks）。批次證據為 `continuation-save-regression/results.json` 與 `continuation-daily-regression/results.json`；前者也包含本輪新增 save-boundaries，不重複加進 171。

## 修改範圍與驗證邊界

- 正式修改只有上述三份 JavaScript，各為既有流程的局部補正；新增三份測試與本報告。
- 測試使用 Pixel-RPG 8322 本機服務、拋棄式 Chromium context。資源、任務進度、時間與保存失敗僅在測試內注入；沒有接觸使用者瀏覽器存檔或 Idle-RPG。
- 手機為 Chromium 觸控模擬，未使用實體手機。戰鬥截圖在測試暫停時鐘下拍攝，只證明操作按鈕與文案，不能作完整動畫／人物排版驗收。
- 音效以正式播放計數驗證成功／失敗時序，不代表主觀聽感驗收。
- 新增檢查僅保護所列集合形狀與操作分支，不是完整存檔 schema 驗證，也未窮舉所有並行、隨機或養成狀態。
- 購買後重載會由既有 loader 補入 `baseName`、`catalogKey`、`elementValue`、`element`，測試明確比對此預期，未把正常正規化當遊戲缺陷。

## 重跑

在專案根目錄，重用現有 8322 服務；需要啟動時使用 `python tools/serve.py --no-browser`。

```powershell
$env:NODE_PATH='C:/Users/User/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules'
$env:PLAYWRIGHT_MODULE=Join-Path $env:NODE_PATH 'playwright'
node tests/test-pixel-save-boundaries.cjs
node tests/test-pixel-transaction-sequences.cjs
node tests/test-pixel-battle-sequences.cjs
```

重跑會更新各自結果檔；如需保留本輪結果，先複製對應 receipt 與截圖。
