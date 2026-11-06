# 裝備工坊驗收

日期：2026-09-28。裝備與商業第一批，只接入強化、重鑄／詞條鎖定及手動分解。沿用像素地圖與翡翠／紙本介面，使用既有裝備、材料與鍛造圖示。不代表整個階段 4、配方製作、故事或全遊戲完成。

## 可操作成果

- 行旅選單「隨身整備 → 裝備工坊」與青禾村鐵匠「陸鍛 → 使用裝備工坊」進入同一原生功能。舊視窗不是新入口。頂層隨行頁籤保留原長度；工坊從完整行旅選單／NPC 開啟。
- 淬鍊強化：可選穿戴中及行囊裝備，顯示目前／成功後屬性、強化級數、原成功率與靈石／強化石需求；+15 禁止繼續。成功提升及高階失敗降級均依原函式。
- 強化 +11 以上失敗時，有煉器護符會自動消耗一張保級；沒有則降一級。成功／失敗皆扣原費用，不能因原函式回傳 false 就退款。回執顯示護符實際消耗。
- 重鑄詞條：依原等級、區域及品質重抽屬性；保留強化級數。可不鎖、鎖前綴或鎖後綴，鎖定消耗一張詞條鎖靈符；元素詞條依原規則不能鎖。無靈符、未知品質與材料不足均顯示原因。
- 拆解回收：只允許行囊裝備，穿戴中須先卸下。先展示完整裝備效果、原碎片數及永久移除提示，再確認分解；回執列出所得碎片。沿用手動 salvageItem，沒有混用自動分解素材規則，也不另加套裝保護限制。
- 三種操作皆先核對、可取消，完成後有單次回執及前後比較；完整效果可展開，保留原裝備詳情文字。桌機為裝備架與操作區，手機裝備架橫向捲動、操作區單欄；方向鍵／Enter 及觸控可用。

## 實作與保留邊界

- 新增 js/pixel-workshop.js、css/pixel-workshop.css，採既有原生行旅模組模式。
- 修改 js/pixel-journey.js、pixel-world-view.js、pixel-life.js、pixel-ui-art.js 與 index.html，接入路由、鍵盤、鐵匠服務、既有圖示及 workshop-20260928a 快取版本。
- 原核心 js/game.js 未修改；直接沿用 enhanceEquipment、reforgeEquipment、salvageItem、ENHANCE_COST、ENHANCE_SUCCESS_RATE、getReforgeCosts、GeneralShopItems.getLockableAffixes、getSalvageShardAmount。
- 同步 README.md、PHASE1_FEATURE_MATRIX.md 與 PHASE1_ENTRY_INVENTORY.json；只將上述三列標示工坊已接入。
- 新增 tests/test-pixel-workshop.cjs、tests/test-pixel-workshop-safety.cjs。原檔修改前已備份。

## 交易與存檔

確認時重新檢查目標裝備、角色等級／區域、編號唯一性、資源與戰鬥狀態；狀態變更需重選。原交易內的 saveGame 暫停，完成後統一呼叫 persistGameSnapshot 一次。失敗還原整份記憶體狀態並重算能力，沒有成功回執；成功回執只顯示已保存結果，不再結算。

分解、護符移除造成行囊位置改變時，重新按原裝備物件定位，避免選中下一件。重複點擊同一確認不會重扣。原日誌可能保留嘗試紀錄，存檔失敗時以工坊「已還原」提示與實際資源為準。

不更動 pixel_rpg_game_save schema、舊檔遷移及玩家存檔。九角色匯入／切換／匯出／再匯入均在隔離瀏覽器 context 驗證，沒有改寫玩家瀏覽器資料。

## 本次驗證

### 靜態／核心

- 五個修改／新增的 JavaScript 語法檢查通過；對照表 JSON 可解析。
- tests/test-pixel-save-slots.cjs：38 項通過。
- tmp/test-reforge-affix-lock.js、tmp/test-general-shop-items-domain.js 通過。
- 既有四項：test-region-world-system、test-region-expedition-progress、test-region-world-save-migration、test-combat-turn-runtime 全部通過。

### HTTP 8322

test-pixel-workshop.cjs 內的七項 HTTP 檢查：index、工坊 JS/CSS、行旅、生活、世界介面、素材助手均回應 200，內容 SHA-256 與本機檔案一致。重用原 8322 服務，未啟停 Idle-RPG。

### 實際瀏覽器操作

桌機 1440×900、手機直向 390×844、橫向 844×390，使用 Playwright 隔離 context／模擬觸控；沒有實體手機證據。

| 測試 | 本次結果 |
| --- | --- |
| test-pixel-workshop.cjs | 100 項：93 項瀏覽器檢查＋7 項 HTTP |
| test-pixel-workshop-safety.cjs | 30 項瀏覽器檢查 |
| test-pixel-journey.cjs | 46 項瀏覽器回歸 |
| test-pixel-journey-safety.cjs | 28 項瀏覽器回歸 |
| test-pixel-daily.cjs | 87 項瀏覽器回歸 |

工坊涵蓋：缺靈石／材料、取消、連點、三種操作存檔失敗還原與重試、+6 失敗不降級、+11 失敗降級／護符保級、+15 上限、前綴鎖定、保留強化、實際裝備能力改變、滿包分解、重讀不重領、九角色隔離、匯出入、編號重複、元素詞條限制、鐵匠對話與真實地圖遭遇中的開啟限制。所有報告執行期錯誤為 0。

測試初期的讀檔數量斷言曾失敗：原讀檔會合併同類藥品堆疊。已改比較總持有數及裝備／貨幣，不以堆疊格數不變作為判準；未更動原存檔正規化。

## 證據

- tmp/workshop-qa/results.json：工坊三尺寸及 HTTP 結果。
- tmp/workshop-qa/safety-results.json：九角色、匯出入、NPC 與遭遇互斥。
- tmp/workshop-qa/{desktop,portrait,landscape}-{enhance,reforge,reforge-result,salvage}.png：十二張實際操作畫面。
- tmp/native-journey-qa/results.json、safety-results.json：行旅／存檔回歸。
- tmp/daily-qa/results.json：委託操作與結算回歸。

下一批：自動裝備／自動分解設定，等待使用者驗收。碎片商店、賭博商人、套裝兌換、煉丹／鍛造配方及新故事仍待後續階段。本批未 commit、push 或部署。
