# 戰鬥特效時機修復 — 2026-10-05

已修正 2026-10-05 稽核確認的開場亂播、怪物目標、持續狀態與復活動畫問題。只調整視覺通知與動畫管理，保留技能原本的傷害、冷卻、護盾、治療、觸發條件及勝敗獎勵。本批未重新生成素材。

## 最終行為

- 開場不再將已選被動、職業機制與全部旅伴能力當作施放。新護法在零行動、滿血時沒有護體真訣或不屈意志動畫。
- 雲霄真正存在的開戰護盾仍顯示；重建舞台依實際職業狀態恢復，不另製造狀態。先發制人的初始行動條，由實際套用流程通知一次。
- 被動透過結算流程的可選 `onTrigger` 回呼發出通知，回呼不寫入存檔。護體真訣完成第 4 次行動才顯示、不屈意志首次致命傷才顯示、鐵壁缺血治療才顯示、劍意命中才顯示，失手／受控歸零時清除。
- 道法自然及純屬性被動繼續提供原有數值，不在開場假裝施法。旅伴收益加成不播放戰鬥命中；戰後治療與效果結束文字不再觸發戰鬥施法。蛇的毒素／暴擊加倍與馬的首回能力改用實際效果分支通知，其他既有具名旅伴通知保留。
- 怪物的 `defense`、`healing` 別名與標準模板一致：23 招護盾、8 招治療都在怪物身上播放。四招蓄力的準備與等待在怪物身上，正式釋放的命中在玩家身上。
- 一次動畫一般依原時間結束；同鍵再次觸發會重啟，達顯示上限時非持續動畫可能提前被替換。持續狀態循環至實際退出，同鍵更新不重新疊加或重啟，退出也能取消尚未載入的圖集。
- 多招共用怪物護盾池耗盡時，所有來源動畫一起退出；多個減益／增益先後到期時，依對應狀態清除。視覺來源索引用 `WeakMap` 保存於渲染橋接，不寫入戰鬥或存檔資料。
- 復活先移除準備狀態，再播放完成動畫，避免 `main` 被緊接的 `exit` 取消。
- 新版 JS 與原生特效目錄更新載入版本，重新整理主頁可載入修復版本。原透明圖集、角色／怪物外觀、地區背景未修改。

## 驗證

| 檢查 | 結果 | 證據 |
| --- | --- | --- |
| 特效時機單元、怪物目錄與生成器一致性、24 個被動修改前後結果／runtime／冷卻／RNG 比較 | 404 項通過 | `tests/test-pixel-battle-vfx-timing.cjs`；`tmp/vfx-timing-fix-20261005/unit.json` |
| 開場／觸發／持續／退出時機、351 招怪物修改前後橋接比對、三種螢幕尺寸與旅伴 ATB | 823 項通過；無 JS 錯誤或 HTTP 失敗 | `tests/test-pixel-battle-vfx-timing-browser.cjs`；`tmp/vfx-timing-fix-20261005/browser.json`、`monster-routing.json` |
| 全量 1109 個效果對應、離場與過期載入取消、載入失敗 | 1124 項通過 | `tests/test-pixel-battle-vfx-core.cjs`；`tmp/skill-vfx-integration-qa/core.json` |
| 原特效事件接入、九職業普攻／絕招、載入失敗與結算清理、桌機／手機 | 47 項通過 | `tests/test-pixel-battle-vfx-browser.cjs`；`tmp/skill-vfx-integration-qa/browser.json` |
| 九職業／24 個共用主動技各八次結果與冷卻、技能正規化與修改前比較 | 911 項通過 | `node tests/test-pixel-skill-cleanup.cjs js/game.js.bak.20261005-004231-537` |
| 新舊單技能存檔讀取、保存、重置及進度保留 | 20 項通過 | `tests/test-pixel-skill-save-compatibility.cjs` |
| 九職業戰鬥 runtime、勝敗返回、滿包、保存重試 | 31 項通過 | `tests/test-pixel-battle-compatibility.cjs`；`tmp/battle-qa/compatibility.json` |
| 野外移動遇敵、勝敗／刷新恢復、保存失敗、獎勵不重複 | 36 項通過 | `tests/test-pixel-battle.cjs`；`tmp/battle-qa/results.json` |
| 圖集完整性與 1109 款動畫唯一性 | 5199 項通過 | `tests/test-skill-vfx-assets.cjs` |
| 桌機／手機獨立特效預覽 | 53 項通過 | `tests/test-skill-vfx-preview.cjs` |

本次新增瀏覽器時機回歸涵蓋：桌機 1440×900、手機直向 390×844、橫向 844×390；九職業、24 個被動、12 位旅伴開場；351 招怪物命令與視覺事件；31 招錯對象、4 招蓄力；護盾破裂、致命傷、劍意疊層／歸零、舞台重建、復活、兩個護盾來源及減益先後到期。結果與證據見 `tmp/vfx-timing-fix-20261005/browser.json`、`monster-routing.json`。

351 招怪物以強制選技的準備資料經正式橋接執行；與修改前橋接逐招比較，結算、狀態、回傳結果與 RNG 次數一致。這不是自然 AI／冷卻可用性逐招實戰。

新增旅伴出招回歸使用正常地圖移動遇敵及正式 ATB 引擎，但準備了高血量敵人、測試裝備、初始行動條、固定 RNG 與暫停主動技，以覆蓋既有普攻／暴擊／首回條件；不宣稱這是未干預的自然戰鬥。測試只操作可丟棄的 Playwright context，沒有讀寫使用者正式存檔。

## 修改檔案

- `js/pixel-battle.js`：移除無條件開場清單，舞台建立後恢復真實職業狀態。
- `js/pixel-battle-vfx.js`：一次／持續動畫、同鍵清除、蓄力對象、旅伴過期文字、目錄載入版本。
- `js/game.js`：實際被動／劍意／旅伴通知、怪物模板視覺正規化、狀態來源清除、復活先退場再完成。
- `js/skill-system.js`：可選視覺通知回呼，保留原回傳值、數值與 RNG。
- `tools/build-skill-vfx-catalog.cjs`、`assets/battles/skill-preview/catalog.json`：怪物目標及持續狀態 metadata；沒有重繪動畫。
- `index.html`：四支修改腳本的快取版本。
- `tests/test-pixel-battle-vfx-timing.cjs`、`tests/test-pixel-battle-vfx-timing-browser.cjs`：可重跑回歸。
- `docs/SKILL_VFX_BATTLE_ACCEPTANCE.md`、本文件：更新現行行為並保留舊驗證的日期與歷史定位。

## 重跑與復原

在專案根目錄執行 `node tests/test-pixel-battle-vfx-timing.cjs`。瀏覽器測試需既有 Playwright 依賴，及 `python tools/serve.py --no-browser` 的本專案 8322 服務，再執行 `node tests/test-pixel-battle-vfx-timing-browser.cjs`。

若需修改前後比較，設定 `VFX_TIMING_BASELINE=tmp/vfx-timing-fix-20261005/baseline.json` 再執行兩支時機測試；一般重跑不依賴備份。六個核心修改前檔案的備份及 SHA-256 位於該 baseline；HTML 與既有文件也各有同目錄時間戳備份。完整修復前稽核保留於 `tmp/vfx-timing-audit-20261005/REPORT.md`。

## 邊界

手機為瀏覽器模擬，實體手機與長時間記憶體壓力未驗證。正式戰鬥引擎仍為單敵人；一至三站位只驗證繪製／目標索引。未逐一自然施放全部 473 招，未逐張驗收怪物素材內建發光造型。未修改 Idle-RPG，未 commit、push 或部署。
