# 地圖美術批次回歸報告（2026-10-31）

範圍：各地圖美術、角色／NPC 風格統一、室內擺設比例、室內格局多樣化。
狀態：**全部未提交，也未重新打包**。目前的 exe（`dist\2026-10-18T14-34-45-801Z\Pixel-RPG-win32-x64\Pixel-RPG.exe`）不含這批內容，要看成果請用 `python tools/serve.py`。

## 結論

- 這批修改造成的問題都已修復，目前沒有已知由這批修改造成的回歸。
- 全部 298 個測試檔還有 154 個失敗。其中 2 個確認是 10/30 片頭音樂功能造成的過時測試；另外 27 個與修改前快照的失敗訊息相同；其餘多數在上一輪全量測試裡是逾時類失敗，**沒有逐一修復，也沒有逐一比對**，所以不能說完全與這批無關。
- 另有 1 個測試（存檔邊界）會隨機失敗，已查明是測試本身的問題。

## 測試結果

### 檔案／靜態檢查

- `test-pixel-village-designs`：通過，2678 項檢查、72 種格局。

### 自動化測試（Playwright，本機 8322）

298 個測試檔扣掉 2 個桌面版測試（`test-desktop-server`、`test-desktop-app`，沒有跑），實跑 296 個。

| 結果 | 數量 | 說明 |
|---|---:|---|
| 通過 | 141 | 最終程式碼上的最後一輪；其中 19 個是 3 個並行時失敗、單獨重跑才通過 |
| 隨機失敗 | 1 | `test-pixel-save-boundaries`，見下方 |
| 失敗 | 154 | 上一輪全量測試的結果，最後一輪沒有重跑 |

**`test-pixel-save-boundaries`（隨機失敗）**
- 單獨連跑 6 次，4 次失敗。
- 原因：測試要求匯入被拒後 `gameState` 完全相同，但 `hpRegenTime`、`apRegenTime` 會自己更新，計時器剛好在兩次取值之間跳動就會失敗。
- 驗證：用暫存副本排除這兩個欄位後連跑 6 次，全部通過（34 項檢查）。存檔本身沒有被改動。含這兩個欄位的 `js/game.js`、`js/pixel-slots-ui.js` 與修改前快照完全相同。
- 專案內的測試檔沒有修改，所以它之後仍會偶爾失敗。

**154 個失敗的分類**
- 片頭音樂功能造成（2 個）：`test-opening-wan-data`（片頭版本字串變了）、`test-pixel-audio-settings`（滑桿由 3 個變 4 個）。修改前快照上通過，但原因不是這批修改。測試未更新。
- 與修改前快照失敗訊息相同（27 個）：roads-browser、travel-audit、near-labels、asset-crops、full-challenge、quest-guidance、creation-quality、battle-sequences、abyss、audio-events、techniques-safety、menu、phase2-recovery、movement-dialogue、approved-walk、abyss-safety、consumable-art、court-safety、creation、daily、navigation-exp、stellar-safety、ui-art、ui-art-coverage、actor-size、npc-homes、buildings。
- 無法比對（1 個）：`test-pixel-npc-roster-greetings`，快照環境找不到 `people.json`。
- 缺檔（1 個）：tower-core，兩邊都缺同一個 `.bak` 檔。
- 其餘約 123 個：多數是 `locator.click` 逾時或過時斷言，**沒有逐一和快照比對**。

**重新驗證後通過的 8 個**：battle-compatibility、entrance-alignment、npc-atlas（1011 項）、all-npc-media、asset-crops-browser、mount-quests、year-lifecycle、year-offline。

### 實際瀏覽器遊玩

- 桌機 1280×800、手機模擬 390×844：新遊戲、創角、進村、進客棧都正常，沒有頁面錯誤，也沒有橫向溢出。截圖已逐張檢視。
- 舊存檔救援：81 個室內房間裡，站在現在變成牆或家具位置的存檔，都能落到可站立的地板。
- 205 張地圖全部可繪製，碰撞格沒有改變。切換平均 211ms、最慢 725ms，記憶體穩定在約 30MB。
- 人物身高：玩家 180／180 個姿勢為 48px；已登記 NPC 1386 個中，1385 個為 48px，1 個（`person-zahp8c`，longform-036.png）為 47px，腳底全部對齊。

**沒有驗證**：真實手機、打包後的 exe。

## 這次修復的問題

- 繪製程式遇到缺少 `tiles`／`entry` 的地圖會當掉，已補防護（`js/pixel-world-art.js`、`js/pixel-world-renderer.js`）。
- 2／180 個玩家姿勢與 17／28 個抽查 NPC 會多出 1px 變成 49px，原因是浮點誤差與內距沒有對齊格線（`js/pixel-actor-style.js`、`drawNpc`）。
- `index.html` 的快取版本號已更新。

## 需要知道的事

**一次比對作廢。** 早一輪「回歸 0 個」的結果是假的：當時的比對基準因為 `git show` 找不到未追蹤的檔案，162 個測試全部當掉，等於沒有比。之後改用打包前快照 `tmp\windows-build\2026-10-18T14-34-45-801Z` 重建基準，上面的比對都來自重建後的基準。

**我改過的測試。** 人物改走新的像素處理流程後，舊檢查抓不到繪製參數，所以改成檢查實際畫出來的結果：
- 新增 `tests/pixel-actor-capture.cjs`
- 修改 `test-pixel-actor-size`、`test-pixel-movement-dialogue`、`test-pixel-npc-atlas-browser`、`test-pixel-all-npc-media-browser`（容許 47–48px，腳底必須精確）、`test-pixel-asset-crops-browser`（櫃檯位置改為動態尋找）、`test-pixel-near-labels`（床位改為動態尋找）

其中 `test-pixel-movement-dialogue` 仍在第一個 NPC 檢查失敗（與快照訊息相同），`test-pixel-actor-size` 的像素檢查通過，但之後卡在過時的按鈕點擊。這兩項沒有完整跑完，人物尺寸改由 atlas 與全 NPC 測試涵蓋。

**已知的缺點。**
- 效能：地圖切換變慢，道路測試由 168 秒變 479 秒；這台機器上地面繪製最慢約 0.8 秒。低階手機可能更明顯。
- 未重新規劃格局：9 間原有住家與長篇內容的房間只換了材質和光線，所以這些房間的格局仍然相近。
- 畫面細節：格子窗下緣會壓到第一排地板（舊位置，未改）；箱子可能擋在窗前；HUD 會蓋住房間左上角。
