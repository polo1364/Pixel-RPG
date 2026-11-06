# 全地圖 NPC 外觀與對話操作（2026-09-28）

依使用者追加需求，本批完成 NPC 正面外觀、不同身分的獨立造型、其他地圖的 NPC 配置與基礎交談，以及方向鍵選項。屬階段 2 補充；沒有提前宣稱 99 章任務、製作或副本玩法完成。

## 可操作內容

- 27 種正面素材：6 位村民、19 位具名故事人物、1 種行腳商人、1 種引路修士。具名人物不共用圖片；只有同類型商人、引路人共用。所有圖片均是內建 image_gen 個別生成，沒有用共用角色換色。
- 正式素材在 `assets/pixel-npcs/`，原始 PNG 保持透明。依 alpha 可見範圍裁切繪製，維持 48 地圖像素高與腳底定位，圖片及邊界只快取一次。`assets/pixel-world/npc-front.png` 是教頭素材的風格參考副本，不是額外 NPC。
- 靠近 NPC（腳底距離 <58px）按 E 或「交談」。若多位在範圍內，選擇最近的一位。
- 交談時 ↑／← 選前一個選項，↓／→ 選下一個，首尾循環，Enter 確認、Esc 退出；Tab、滑鼠與觸控仍可用。選取項目有金色框與底色。方向鍵只切換對話選項，不移動角色或啟動舊快捷鍵。
- 每位 NPC 有兩段完整環境台詞；第二段記錄既有 `pixelStory.dialogue[npcId]`。不改 `completed`、`claimed`，不扣費、不發道具或獎勵。
- 村民原有保存／商店／裝備／屬性服務保留。青雲城補給商人可開啟既有一般商店；碎片、奇物、套裝與五行交易仍待原定階段，僅提供環境對話，不放假交易按鈕。

## 配置

| 地圖 | NPC |
|---|---|
| 青禾村 | 禾嫂、沈長青、蘇青蘅、陸鍛、秦朔、阿榆；既有位置與台詞不變 |
| 青雲城九職業預留點 | 方嵐、赤蘅、夜七、清問、周垣、白霜、晏工、祁算、凌羽；原九個座標不變 |
| 青雲城街區 | 補給商人、碎片商人、奇物商人、套裝收藏商；均屬行腳商人類型 |
| 青雲山麓 | 阿照 |
| 玄石洞窟 | 岳烈 |
| 赤霞古林 | 聞墨 |
| 幽冥深淵 | 陸生 |
| 蒼穹天域 | 杜歸 |
| 萬劫仙墟 | 洛玄 |
| 星河古道 | 小滿 |
| 太虛仙庭 | 孟簡 |
| 九霄神域 | 阿星 |
| 混沌界海 | 玄衡 |
| 五種一般副本、各難度 | 試煉引路人 |
| 五種時辰秘境 | 候時引路人 |
| 五行七十五層 | 五行行商；同類型共用外觀 |
| 無盡塔 | 守塔引路人；樓層模板重用同一類型 |

除村莊既有配置外，NPC 站位從出生點可達格中挑選，距離出入口至少 3 格，不改地形與碰撞。城內九個預留點保持原座標；其餘新站位依固定偏好位置選最近可達格。全表精確座標見 `tmp/npc-world-qa/placement-results.json`。新增人物基礎台詞及流程來源為 `js/pixel-npc-data.js`；村民台詞仍在 `js/pixel-life.js`。這些是環境交談，不是正式章節劇本。

## 檔案與素材追溯

- 新增 `js/pixel-npc-data.js`：城鎮、十區、各副本名單、完整環境台詞、可達站位。
- 修改 `js/pixel-life.js`：村民素材、跨地圖 NPC 快取、最近對象、方向鍵選項；保留既有服務與存檔流程。
- 修改 `js/pixel-world-renderer.js`：依 NPC 的素材路徑快取圖片及透明邊界，不再使用背面圖塊。
- 修改 `js/pixel-world-view.js`、`css/pixel-life.css`：地圖捕捉鍵盤後轉交對話、選項高亮與快捷鍵提示。
- 修改 `index.html`：載入 NPC 名單與更新資源版本。
- 新增 `assets/pixel-npcs/*.png` 27 張；`art-source/npcs/village-generation.json`、`world-generation.json` 保存完整 prompt、參考圖及輸出來源；`assets.json` 保存實際 PNG 尺寸、可見邊界及 SHA256。
- 新增 `docs/npc-preview.html`：以遊戲顯示比例放大 2 倍的 27 種外觀總覽，名稱由程式文字顯示。
- 新增 `tests/test-pixel-npcs.cjs`、`tests/test-pixel-npc-browser.cjs`；更新 `tests/test-pixel-movement-dialogue.cjs` 的新素材與四方向選項驗證。
- 更新 README、階段 2 驗收索引、世界故事歷史註記與來源盤點 `docs/PHASE1_ENTRY_INVENTORY.json`（62 來源／45 靜態視窗／468 事件入口）。

## 本次驗證

| 層級 | 結果 |
|---|---|
| 語法 | 四支變更／新增 JS 均通過 `node --check` |
| NPC 資料與路徑 | `node tests/test-pixel-npcs.cjs`：775 項通過。119 張非村莊配置（含無盡塔 30／9999 兩個追加樓層）共 131 個站位可達、避開入口、原地形不變；九個預留座標不變；27 張素材路徑有效且 SHA256 不重複 |
| 對話與手機 | `node tests/test-pixel-movement-dialogue.cjs`：66 項通過。1440×900、390×844、844×390，實際鍵盤／觸控事件、四方向循環選取、Enter／Esc、NPC 繪製尺寸、交談停止移動、背包版型恢復 |
| 跨地圖實際交談 | `node tests/test-pixel-npc-browser.cjs`：183 項、45 次交談通過。使用隔離高等角色與時辰 fixture 恢復到合法附近座標，實際 E／方向鍵／Enter 操作；城內補給商人開啟一般商店，金錢／體力／背包／已完成章節／已領獎章節不變 |
| 六村民及生活回歸 | `node tests/test-pixel-phase2-layout.cjs`：45 項通過；保留六村民實際鍵盤路線、村／山麓往返與桌機／手機生活操作 |
| 地圖／存檔 | `tests/test-pixel-world.js` 3757 項、`tests/test-pixel-save-slots.cjs` 38 項通過；既有區域、進度、遷移與戰鬥四項回歸均通過 |
| HTTP 8322 | 正確專案身分；入口、5 個程式／樣式資源與 27 張 PNG 共 33 個 HTTP 200，內容 bytes 與磁碟相同；`python tests/test-serve.py` 6 項通過 |
| 持續移動量測 | 同前批真實計時腳本：`tmp/movement-npc-front.json`。本機單次 P95 16.8ms，超過 34ms 畫格 1 次，未觀察到 >50ms 長任務；非所有硬體保證 |

瀏覽器產物：`tmp/npc-world-qa/browser-results.json`、`http-results.json`、`npc-overview.png` 及代表地圖圖片；響應式畫面與結果在 `tmp/movement-dialogue-qa/`，生活回歸在 `tmp/phase2-qa/layout-results.json`。高階地圖的 NPC 交談採隔離恢復位置；不將此宣稱為高階全程步行或副本通關。

測試首次使用超過最大值的體力 fixture，原自然恢復會將 10000 校正為 100，造成「交談不扣費」比較失敗；已改用合法 `maxAp`（各地圖最大門檻 40），重跑 183 項通過。未因此修改正式自然恢復或副本規則。

## 邊界

手機為 Chromium 觸控模擬，尚非實體 Android／iOS 驗收。本批沒有改變 NPC 戰鬥、章節結算、原價格、原開放條件或玩家存檔契約。全部測試在拋棄式 context；不操作 Idle-RPG，不 commit、push 或部署。
