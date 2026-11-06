# 文字與道具閱讀驗證

2026-10-01。僅 Pixel-RPG；未 commit、push 或部署，瀏覽器使用獨立測試角色。

## 已接入的顯示

- 一般 NPC、原篇故事、既有支線、職業續作：保留原文字，增加說話者與敘事／證物／抉擇標籤，中文引用和明確標記的線索以高對比底色呈現。未標記的普通敘事保持簡潔。
- 背包與穿戴詳情：攻擊赭色、防禦灰藍、氣血梅紅、功能數值琥珀色；比較的增減值保留正負號，品階保留名稱與邊框。原生主要屬性分行，元素與詞綴段落完整保留。
- 出生禮包收據、裝備工坊與完整效果、煉製配方及收據、奇物鑑寶收據、套裝收藏的已持有數值與未持有基準、套裝效果、法寶與器方屬性同樣使用語意顏色。
- 共用 `pixel-readability.js` 在渲染時建立安全文字節點；不更改數值運算、物品、任務選擇、經濟或獎勵，不執行描述中的 HTML。

## 本次實跑

| 指令 | 範圍 | 結果 |
| --- | --- | --- |
| `node tests/test-pixel-readability.cjs` | 原文字、符號、完整效果、HTML 字面值、屬性分類、詞綴不誤拆行 | 39 checks PASS |
| `node tests/test-pixel-readability-browser.cjs` | 桌機1440×900、手機直式390×844、橫式844×390；上述物品介面、原篇與一般NPC／支線對話、鍵盤及面板溢出 | 最終2779 checks PASS，無 pageerror |
| `node tests/test-pixel-journey.cjs` | 原生背包、穿戴、出生禮包、交易與行走 | 46 checks PASS |
| `node tests/test-pixel-curios.cjs` | 三尺寸抽取、取消、失敗保存還原、重複點擊、套裝與兌換、讀檔 | 96 checks PASS，10項HTTP/disk檢查 |
| `node tests/test-pixel-artifacts.cjs` | 三尺寸法寶配方、成功／失敗、替換、材料與體力、讀檔 | 73 checks PASS，10項HTTP/disk檢查 |
| `node tests/test-pixel-journey-safety.cjs` | 原背包交易與失敗保存等邊界 | 28 checks PASS |
| `node tests/test-pixel-curios-safety.cjs` | 九角色隔離、舊檔、原NPC服務與歷史收藏不重複發獎 | 46 checks PASS |
| `node tests/test-pixel-artifacts-safety.cjs` | 九角色材料與法寶隔離、舊檔、NPC服務與保存邊界 | 38 checks PASS |

本次 UI 實作者另跑既有支線75、工坊100、鍛造83 checks PASS（鍛造另11項HTTP/disk檢查），詳見工作報告 `.project/longform-expansion/readability-report.md`。原篇99章的文字和任務ID沒有重寫；原篇核心418、99章連續流程2487與既有支線核心834 checks於整合後重跑PASS。

瀏覽器以 prepared fixtures 提供裝備、已完成原篇狀態或製作資源；操作仍走正式互動及保存程式。樣本抽取的裝備屬性會影響逐詞檢查數量，因此每次 checks 數可能不同；檢查最低對比度、原數值與完整文字的條件固定。這不是全角色自然成長流程或九線人工閱讀計時。

## 對比度及畫面證據

最終 `tmp/readability-qa/results.json` 保存逐節點前景／背景／對比度與瀏覽器錯誤。已抽查的正常文字、語意數值、品階、標記及可用操作文字均至少4.5:1，最低4.67:1，出現在鍛造較深的石色背景。顏色以外仍有屬性名稱、正負號、品階名稱、說話者與類型標籤。

畫面位於 `tmp/readability-qa/`：`desktop/portrait/landscape-stat-rows.png`、`*-signed-comparison.png`、`*-story-decision.png`、`*-workshop.png`、`*-forging-receipt.png`、`*-curio-result.png`、`*-set-owned.png`、`*-artifact-equipped.png` 等。已人工查看桌機屬性分行與手機抉擇、工坊、法寶畫面；沒有將截圖當作全介面對比度證明。

## 邊界

本紀錄涵蓋明列的對話及道具顯示；其他收藏、圖鑑、成長系統的全部說明未逐段改色。Pixel 模式未呼叫的舊版背包 tooltip／比較 HTML 保持原樣。職業續作新增對話、舊檔只讀補充篇幅與角色進度的功能驗證另見 `LONGFORM_VALIDATION.md`。每職業168小時的內容與完整人工計時仍未驗收。
