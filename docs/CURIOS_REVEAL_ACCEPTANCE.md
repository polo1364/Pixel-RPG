# 奇物商人抽取演出驗收

日期：2026-10-03。範圍限 Pixel-RPG 地圖版奇物商人。本頁記錄本輪升級，取代前版 2.5 秒／304 項的驗收數字。

## 呈現與操作

- 確認抽取後播放約 3.2 秒的全幅演出：五張封箋交錯輪轉 → 中央定箋短停 → 破封與墨暈 → 器物浮現 → 品階落印 → 回到收據。
- 配色沿用暖紙、煙紫墨色與陶土印章；器物使用既有裝備圖，品階名稱與顏色來自最終成品。
- 普通層保留基本紋框，中層增加八道刻紋，高層另展開六葉紋扇；粒子數分別為 8／12／16。裝飾計算不呼叫隨機數。
- 破封與落印接上既有 `chest_open`、`reward` 音效，各最多一次；沿用音效設定與背景頁面防護。提前跳過或離開不補播後續音效。
- 演出期間品名、數值與收據操作隱藏，舞台佔滿內容寬度。「跳過演出」及外側「返回地圖」仍可操作。結束後恢復收據、捲動位置與必要焦點。
- 尊重遊戲的完整動畫／減少動畫及系統偏好；減少動畫直接顯示結果，中途切換也能還原收據。第一個繪製幀前取消仍可正確收尾。
- 桌機、直向手機及短橫向均有相應尺寸；跳過按鈕至少 44px 高。完整屬性較長時可垂直捲動。

## 結算邊界

原 `performGamble` 與保存流程先完成，成功後才播放演出。動畫不扣款、不發獎、不保存、不新增結算計時器；生成或存檔失敗沿用回復流程，沒有成功演出。

`revealPending` 只觸發一次；刷新同一收據不重播。自然完成、取消、跳過共用可重入防護的收尾；原生 CSS 完成／取消事件與 `Animation.finished` Promise 都能觸發收尾，避免第一幀前取消漏接事件。舊舞台斷線後不會改動新頁面的焦點或捲動。價格、免費冷卻、機率、背包、自動整備與九角色存檔規則未改。

## 修改檔案

- `js/pixel-curios.js`：五封箋、分級裝飾、音效時機、演出收尾與焦點。
- `css/pixel-curios.css`：全幅演出、有限動畫、收據還原與手機適配。
- `index.html`：上述 JS/CSS 的快取版本為 `appraisal-cinematic-20261003a`。
- `tests/test-pixel-curios-reveal.cjs`：擴充四尺寸、分級、自然完成、取消及音效測試；失敗注入前保存穩定基準。
- `tests/test-pixel-curios.cjs`：本輪回歸的測試資料修正詳見下方。
- `tests/test-pixel-curios-safety.cjs`：自動回收收據文字斷言改在演出完成、明細可見後執行。

## 本輪驗證

使用獨立 Chromium context 的新角色，沒有操作使用者既有瀏覽器存檔。

| 檢查 | 結果 |
| --- | --- |
| 新演出測試 | 349 項通過、18 張截圖；1440×900、390×844、844×390、667×375 |
| 原商人／收藏回歸 | 96 項通過、10 次 HTTP／SHA-256 核對；1440×900、390×844、844×390 |
| 原安全／九角色回歸 | 46 項通過 |
| 語法與差異空白 | 主程式及三支測試語法通過；JS/CSS/index 差異無空白錯誤 |
| HTTP read-back | 最終 index、JS/CSS 均 200，SHA-256 與磁碟相同 |
| 自然播放 | 四尺寸均由原生 CSS 完成訊號還原收據；另有未 seek 的實際錄影 |
| 獨立審查 | 交易邊界、舊節點／焦點收尾及第一幀取消補丁未發現阻擋問題；桌機與新版手機截圖目測通過 |

合計 491 項瀏覽器檢查。新演出的 349 項涵蓋免費／付費雙擊僅一次結算、先保存後演出、失敗完整回復、十品階映射、三層裝飾、途中退出、觸控／鍵盤跳過、初始與中途減少動畫、自然完成、刷新不重播、隱藏按鈕焦點循環、圖片解碼、水平溢出，以及音效觸發各一次和跳過後不延遲播放。

```powershell
$env:PLAYWRIGHT_MODULE='C:/Users/User/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright'
node tests/test-pixel-curios-reveal.cjs
node tests/test-pixel-curios.cjs
node tests/test-pixel-curios-safety.cjs
```

證據：

- `tmp/curios-reveal-qa/results.json`、18 張截圖：本輪 349 項及各演出階段。
- `tmp/curios-cinematic-qa/curios-upgrade-preview.mp4`：由 `tmp/capture-curios-cinematic.cjs` 的 Playwright `recordVideo` 錄影裁切，非截圖合成；使用隔離測試角色、固定太初品階作展示，無聲音軌。
- `tmp/curios-cinematic-qa/preview.json`：自然播放後器物可見、收據還原、兩種音效各觸發一次、無瀏覽器例外。
- `tmp/curios-cinematic-qa/readback.json`：語法、差異空白、HTTP／SHA-256 紀錄。
- `tmp/curios-qa/results.json`、`safety-results.json`：原功能與安全回歸報告，以本輪末次成功產物為準。

## 發現、修復與限制

- 首幀前取消 CSS 動畫可能沒有 `animationcancel`；以原生完成 Promise 補上，四尺寸的提早取消與播放途中取消均通過。
- 短橫向封箋小標曾換行，已禁止換行；新版手機截圖未發現重疊或裁切。
- 新演出測試曾在生成失敗快照捕捉到自然恢復時間戳增加 2000ms，經濟資料相同。已在注入失敗前恢復資源並保存明確基準，保留完整磁碟快照相等斷言；診斷檔為 `tmp/curios-reveal-qa/landscape-generation-failure-diagnostic.json`。
- 安全測試曾在收據明細尚隱藏時讀取 `innerText` 而失敗；改為等待明細可見，未更動自動回收業務斷言。
- 原商人測試直接裝上輪迴劍後未同步派生能力，且硬寫 `player.hpRegen=1`。自然恢復本身沒有改變交易簽名，但後續 `updateUI()` 會重算生命上限、攻防、套裝與回復率，正確觸發交易拒絕。測試改由裝備提供回復屬性並在安裝後更新 UI，不再硬寫派生回復率；保留交易防護與原經濟斷言。診斷見 `tmp/curios-qa/portrait-exchange-regen-diagnostic.json`；修正後兩尺寸的簽名與實際兌換驗證見 `tmp/curios-qa/exchange-fixture-verification.json`，完整 96 項已重跑通過。
- 手機為瀏覽器觸控模擬，未測實體手機、Safari、Firefox 或喇叭聽感；音效證據為程式觸發紀錄。未改 Idle-RPG，未 commit、push 或部署。
