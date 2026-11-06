# 目前設定模擬驗收

日期：2026-09-28。範圍：Pixel-RPG 目前已接入的地圖、生活與戰鬥操作。

結論：本輪覆蓋範圍通過，未發現阻擋下一批開發的問題。修正 5 份過期測試，本輪未修改遊戲程式、畫風、數值或玩家存檔。此結論不代表所有原有系統已接入新介面。

## 瀏覽器模擬

以下均為本輪執行或修正測試後重跑的結果；共 **16 組、961 項檢查**，各組記錄的瀏覽器錯誤清單為空。

| 測試 | 通過數 | 結果檔（專案相對路徑） |
|---|---:|---|
| 地圖快取與載入 | 19 | tmp/map-load-qa/results.json |
| 新介面基本操作 | 46 | tmp/native-journey-qa/results.json |
| 操作與存檔安全 | 28 | tmp/native-journey-qa/safety-results.json |
| 生活介面與版面 | 43 | tmp/phase2-qa/layout-results.json |
| 讀檔恢復 | 10 | tmp/phase2-qa/recovery-results.json |
| 房屋及自動切圖 | 100 | tmp/buildings-qa/results.json |
| 客舍床鋪回血 | 51 | tmp/inn-rest-qa/results.json |
| NPC 碰撞 | 49 | tmp/npc-collision-qa/results.json |
| 地圖戰鬥 | 36 | tmp/battle-qa/results.json |
| 移動隨機遇敵 | 35 | tmp/random-encounter-qa/results.json |
| 九職業戰鬥相容性 | 31 | tmp/battle-qa/compatibility.json |
| 翡翠介面與背包／商店 | 82 | tmp/jade-ui-qa/results.json |
| 文字清晰度與輸入 | 61 | tmp/text-entry-qa/results.json |
| 介面素材及 NPC 立繪 | 121 | tmp/ui-art-qa/results.json |
| 移動及方向鍵對話 | 66 | tmp/movement-dialogue-qa/results.json |
| 世界 NPC 互動 | 183 | tmp/npc-world-qa/browser-results.json |

涵蓋創角、角色名冊與切換失敗處理、讀檔、背包／商店操作、存檔失敗處理、NPC 碰撞與對話、房屋進出及自動傳送、隨機遇敵、戰鬥勝敗與恢復。新手村客舍免費回滿氣血；其他旅館維持費用未定、不回血不扣費。

主要版面尺寸為桌機 1440×900、手機直向 390×844、橫向 844×390；另有文字高 DPI 與九職業戰鬥測試。使用隔離 Chromium context；部分測試透過 CDP 觸控，部分用滑鼠操作手機方向鍵，不等同實體手機測試。NPC 世界互動涵蓋 45 個互動樣本。

人工檢視本輪畫面：`tmp/jade-ui-qa/desktop-bag.png`、`tmp/inn-rest-qa/portrait.png`、`tmp/battle-qa/landscape-combat.png`。

## 資料、語法與 HTTP（與瀏覽器操作分列）

- 地圖資料 4,029 項、NPC 碰撞 460 項、九欄存檔 38 項、NPC 配置 799 項，共 **5,326 項通過**。九欄切換與資料隔離由資料層測試驗證，不宣稱本輪在瀏覽器逐一切換九角色。
- 原有四項回歸：`test-region-world-system.js`、`test-region-expedition-progress.js`、`test-region-world-save-migration.js`、`test-combat-turn-runtime.js` 均通過（位於 tmp）。
- `tests/test-serve.py`：6 項通過；14 份 `js/pixel-*.js` 語法檢查通過。
- 8322 HTTP：26 個網址均回傳 200，包含入口頁、20 個帶版本的 Pixel JS/CSS、5 張素材；內容與磁碟一致。沿用已確認的 Pixel-RPG 服務，未停用其他服務。
- 彙總：`tmp/current-simulation-qa/final-results.json`；HTTP／語法證據：同目錄 `static-http.json`。

## 首跑問題及最小修正

| 修改檔案 | 根因與修正 | 重跑 |
|---|---|---|
| tests/test-pixel-npcs.cjs | 舊預期要求室內必有 NPC；12 間房屋實際採家具互動，調整室內預期為 0，保留可達性等檢查。 | 799 通過 |
| tests/test-pixel-random-encounters.cjs | 舊安全區路徑穿越 NPC／傳送點，正確碰撞使行走距離不足；改為旁側可行走路線，仍檢查走超過 512 像素、無遇敵且不切圖。 | 35 通過 |
| tests/test-pixel-ui-art.cjs | 未限定範圍的立繪選擇器同時選到隱藏商人與對話人物；限定目前對話容器。 | 121 通過 |
| tests/test-pixel-movement-dialogue.cjs | 仍引用舊背包容器、舊返回按鈕及已移除離開入口；改驗證實際新背包與返回地圖，舊日誌檢查以隔離測試 API 離開地圖。 | 66 通過 |
| tests/test-pixel-npc-browser.cjs | 執行前同步舊創角 helper 與舊商店選擇器，改驗目前職業按鈕及新商店。 | 183 通過 |

首跑失敗記錄保留於 `tmp/current-simulation-qa/data.json`、`combat.json` 及對應 log，未覆寫成成功。最後結果以上表結果檔及 `test-pixel-npcs.cjs.rerun.log` 為準；移動／對話另有 `test-pixel-movement-dialogue.cjs.rerun.log`。測試流程本身有完成輸出不代表所有子測試成功，本報告逐項核對最終結果。

## 邊界與下一批

- 未讀寫實際玩家存檔；高階與時辰狀態使用隔離測試資料。未修改 Idle-RPG，未 commit、push 或部署。
- 測試會將角色放在有效的門口、床鋪或 NPC 附近後操作；資料層另驗證路徑可達，不宣稱全世界連續徒步實玩完成。
- 未驗證實體手機及所有瀏覽器。卡牌、隨從／寵物、靈獸的新操作介面及完整職業故事仍待整合，這次不算已完成。
- 下一批建議先接卡牌冊，完成獨立介面、裝卸／融合及存檔驗證，再交付驗收；本輪未開始該批。
