# 2026-10-08 遊玩稽核與修復

本次只操作 Pixel-RPG；使用 8322 本機伺服器與全新 Chromium context，沒有讀寫使用者瀏覽器存檔，沒有 commit、push 或部署。

## 已重現並修復

| 問題 | 重現與根因 | 修復 |
| --- | --- | --- |
| 材料按「使用」後憑空消失 | 行囊使用煉器護符、詞條鎖靈符，數量 2 → 1 卻無效果；未命中使用分支仍落入共同扣除邏輯 | 未支援直接使用的物品停止扣除；兩種工坊材料提示正確用途 |
| 儲存失敗仍顯示交易成功 | 對隔離角色注入 storage.setItem 失敗，出售／喝藥／購買／穿脫裝備／技能重置仍改變記憶體資料 | 原生操作延後內部 saveGame，統一保存一次；失敗還原角色、物品、資源與冷卻；確認頁可重試，成功才釋放操作音效 |
| 限購次數重複累加 | 擴充券一次扣 500、增加 5 格，但限購記錄 +2；每日重置石亦有相同分支重複計數 | 保留共用的單次計數，刪除兩個商品分支的第二次累加；價格／原上限不變 |
| 生命結晶永久 HP 消失 | 購買後重新執行屬性計算，+50 HP 消失 | 以 shopHpBonus 保存固定加成，在百分比計算完成後加入；精確 +50 HP、重複重算、讀檔與失敗還原均驗證 |
| 法陣提示人物姓名錯誤 | portal.guardName 保留舊名，實際守門人已套用人物名冊名稱 | 法陣提示使用相同的註冊人物姓名，保留原入口 ID 與啟用紀錄 |
| 操作提示顯示上一筆紀錄 | 舊日誌每 500ms 才更新，技能重置後仍顯示先前卸裝訊息 | 同步擷取本次操作產生的訊息，保留原日誌排程；驗證材料用途與技能重置結果即時正確 |

不推測或改寫舊檔歷史消耗。先前已遺失的道具／生命結晶加成沒有可信購買流水可供補發；舊限購計數也未擅自除以二。

## 修改範圍

- `js/game.js`：未支援物品使用保護、兩項商品限購重複計數、生命結晶永久屬性。
- `js/pixel-journey.js`：原生行囊／商店／技能重置的保存交易、失敗重試與即時操作提示。禮包、輪迴寶箱及離線收益保留各自既有交易流程。
- `js/pixel-gatekeepers.js`：法陣提示姓名。
- 新增 `tests/test-pixel-inventory-audit.cjs`、`tests/test-pixel-playthrough-audit.cjs`、`tests/test-pixel-travel-audit.cjs`。
- 更新背包、一般副本、道路資料及道路 browser 測試：使用目前 NPC 服務入口、保留隨身背包權限、依現有房間目錄驗證全部可達性、法陣開啟現行目的地選單。
- 修改前備份：`.project/backups/audit-20261008-210339-392/`。工作區原有檔案多為未追蹤，差異以本輪備份比對。

## 實際驗證與範圍

| 驗證 | 結果 | 證據 |
| --- | --- | --- |
| NPC 服務頁普查 | 42 頁 × 桌機／手機直向／橫向 = 126 組；無 pageerror、對話框超出畫面或根頁橫向溢出 | `tmp/audit-20261008/services.json` |
| 新增交易與道具回歸 | 11 情境 × 3 尺寸 = 33 情境通過；涵蓋保存失敗、還原、重試、雙擊防重複、限購與 HP 讀檔 | `tmp/audit-20261008/inventory-results.json` |
| 主線序章 | 桌機／手機建立角色、禮包、接任務、兩次線索對話、行走遇敵、戰鬥、回報、讀檔與下一章；15 項通過 | `tmp/audit-20261008/playthrough-results.json` |
| 道路與守門人操作 | 三尺寸出生村步行至野外、未啟用法陣阻擋、正確姓名提示、已啟用法陣五個目的地；13 項通過 | `tmp/audit-20261008/travel-results.json` |
| 背包完整操作 | 桌機 1440×900、手機 390×844、小螢幕 320×568、橫向 844×390；441 項通過 | `tmp/bag-browsing-qa/results.json` |
| 戰鬥／續戰／結果收據 | 三尺寸 36 項通過，包含斷線續戰、敗北、勝利、防重複結算及保存重試 | `tmp/battle-qa/results.json` |
| 一般副本 | 55 項通過；入場限制、勝敗結算、重試與返回介面 | `tmp/dungeons-qa/results.json` |
| NPC 權限與離線收益 | browser 45 項、core 28 項；挑戰續接 core 96 項通過 | `tmp/service-access-qa/results.json`；對應測試輸出 |
| 存檔／創角 | 技能舊檔相容 20 項、同職業覆蓋與其他欄保留 66 項通過 | `test-pixel-skill-save-compatibility.cjs`、`tmp/overwrite-qa/results.json` |
| 地圖／故事／數值模型 | 道路 605 項（99 普通地圖、17 道路）、守門人 2,221 項、NPC 身分與可達性 24,862 項、99 章順序 2,487 項；75 資料表、7,200 新手戰鬥、360 成長情境 | 本輪 `tmp/audit-20261008/test-*.log` |
| HTTP | 8322 正式檔可讀；一般副本測試比對 15 個 HTTP 檔案與本機內容一致 | `tmp/dungeons-qa/results.json` |
| JavaScript 語法 | 三個正式修改檔 `node --check` 通過 | 本輪指令輸出 |

NPC 服務普查與主線测试有使用隔離角色位置／進度 fixture；戰鬥通關 fixture 提高攻防以測流程，不能當成自然成長或平衡驗收。新手 7,200 場屬 production scheduler 的模型模擬，不是 7,200 次手動瀏覽器遊玩。手機為 Chromium 觸控／視窗模擬，未在實體手機或 Safari 驗收。沒有逐一自然通關全部 99 章、全部高階樓層與所有裝備組合。

一次舊道路全程測試在古林到深淵未抵達；補診斷重跑後，桌機 18 張室外地圖往返、等級阻擋及位置保存均通過，隨後停在已過時的「法陣直接開挑戰頁」斷言。已更新該斷言並以三尺寸入口 smoke 驗證；未宣稱舊長程路徑測試三尺寸全部完成。

## 舊測試基準的剩餘失敗

後續狀態：以下保留本輪當時的失敗記錄；使用者追加要求的歷史測試修復與最新重跑證據，見 `FULL_SIMULATION_20261008.md` 的「歷史測試後續修復」。請勿將本表當作最新未解清單。

本輪執行 66 個不直接啟動 browser 的測試套件；接入本機已存在的 bundled dependencies 後，58 通過、8 失敗。這 8 項在修復前即已失敗，沒有改正式功能迎合舊快照，也沒有移除失敗測試：

| 測試 | 失敗原因 |
| --- | --- |
| `test-opening-wan-data.cjs` | `Prepared source preserved assets/opening/timeline.json` 舊素材指紋不符 |
| `test-pixel-opening-data.cjs` | 舊來源雜湊不符 |
| `test-pixel-monster-art.cjs` | `unchanged rules/data js/game.js` 歷史原始碼指紋不符 |
| `test-pixel-battle-backgrounds.cjs` | `game mechanics source unchanged` 歷史原始碼指紋不符 |
| `test-pixel-battle-vfx-core.cjs` | 測試 host 替身缺少 dataset，讀取 `statusHud` 失敗 |
| `test-pixel-battle-vfx-timing.cjs` | 測試 arena 替身缺少 dataset，讀取 `statusHud` 失敗 |
| `test-pixel-longform-expansion.cjs` | VM 替身未提供 `PixelServiceAccess.withContinuation` |
| `test-pixel-npcs.cjs` | `town NPC count` 仍使用舊 NPC 數量假設 |

完整結果見 `tmp/audit-20261008/baseline.json`；初始結果保留於 `baseline-before.json`。不能把本輪標示為「全部既有測試通過」或「遊戲已無 BUG」。

## 重跑

PowerShell 在專案根目錄：

```powershell
$env:NODE_PATH='C:/Users/User/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules'
$env:PLAYWRIGHT_MODULE=Join-Path $env:NODE_PATH 'playwright'
python tools/serve.py --no-browser
```

保持伺服器執行，另一個終端設定相同兩個套件變數後：

```powershell
node tests/test-pixel-inventory-audit.cjs
node tests/test-pixel-playthrough-audit.cjs
node tests/test-pixel-travel-audit.cjs
node tests/test-pixel-bag-browsing.cjs
node tests/test-pixel-dungeons.cjs
node tests/test-pixel-gatekeepers-data.cjs
node tests/test-pixel-roads.cjs
```

完整基準批次：`python tmp/audit-20261008-run.py`。`tmp` 為本輪忽略追蹤的測試產物，正式可重跑回歸放在 `tests`。
