# 主線教學、章節報酬與 NPC 標記驗收

日期：2026-10-04。只修改 Pixel-RPG，保留既有九職業故事與步驟索引。

## 玩家可見成果

- 金黃色 `!` 主線可接取、`?` 主線待回報；天藍色同義圖示表示支線。進行中、未開放或已回報不顯示。同 NPC 主／支線並排、主線在左，同類任務先顯示可回報狀態。
- 標記依原篇、客舍支線及職業續作的既有狀態查詢；沿用 NPC 實際室內外位置及腳底／48px 高度。圖示在清晰標籤層繪製，避開自身姓名、標題、角色資訊、任務框與小地圖；極端遮擋無可用空間時保留原位置。
- 地圖「遊玩提示」直接捲到見聞錄教學；每次一則，可查看相關功能、稍後再看、確認已了解及重看。稍後再看也保存本次提示已看過，內容仍在重看列表。教學不推進故事、不強制消耗或變更設定。
- 序章介紹移動、交談、標記、行囊、裝備、出生技能、生命與體力、補給、免費休息、隨機遇敵與步行回村；山麓介紹道路、工坊、每日委託及圖鑑；後續各章提供既有養成與挑戰節點，終章介紹迭代及續作。桌機／手機有對應操作文案，未改原資格與玩法。

## 報酬與保存

| 章節 | 每角色一次報酬 |
|---|---|
| ch00 | 靈石 100、小回血丹 5、小回氣丹 2 |
| ch01 | 靈石 200、小回血丹 5、小回氣丹 2、強化石 2 |
| ch02～ch10 | 靈石 `100 ×（章號＋1）`、小回氣丹 2、強化石 `2 × 章號` |

原紀念物保留，無額外歷練或隨機裝備。新章回報在一筆保存中提交故事完成、紀念物與整筆報酬；舊章在見聞錄補領，不重開故事或恢復 NPC 問號。

`pixelStory.rewardClaims[chapterId]` 與 `tutorialRead[chapterId:topicId]` 為新增獨立紀錄；原 completed／claimed 仍表示故事完成，不視為新報酬已領。保留未知欄位、九欄角色隔離及原匯入匯出、迭代保存流程。

藥品使用既有 `createStarterPackConsumable` 與 `InventoryUtils.addStackableItem`，先在行囊複本預備所有堆疊，全部可容納才修改資源。滿包但可堆疊時可以領；第二種藥品容不下時第一種也不增加。保存失敗還原全部狀態，NPC 問號保留供回報重試，音效只在保存成功後播放。

## 本次驗證

- `test-pixel-quest-guidance-core.cjs`：1,238 checks；九職業十一章獎勵、舊章補領、序列化防重發、全筆容量、教學獨立紀錄、室內外定位、同 NPC 雙類標記與九職業續作主／支線。
- `test-pixel-story-core.cjs`：418 checks；`test-pixel-story-complete.cjs`：2,487 checks。原故事引擎保持純進度操作，完整回報介面另調用新報酬交易。
- `test-pixel-sidequests-core.cjs`：834 checks；`test-pixel-longform-core.cjs`：166,698 checks；`test-pixel-save-slots.cjs`：38 checks。
- `test-pixel-quest-guidance-browser.cjs`：74 checks、10 HTTP/hash read-back。1440×900、390×844、844×390 隔離角色實際操作 UI，驗證教學、已讀、滿包、保存失敗、成功音效、連點、讀檔、舊章補領與堆疊；確認兩色標記實際像素在 HUD 外可見，無 pageerror。
- `test-pixel-story.cjs`：46 checks、10 HTTP/hash read-back。真正鍵盤移動觸發野外遭遇、原戰鬥引擎獲勝、NPC 回報及重新載入；核對原 victory 只呼叫一次，新章報酬不增加歷練。
- `test-pixel-story-safety.cjs`：35 checks；九角色真實遭遇、原戰鬥保存重試、角色切換、匯出匯入及實際迭代保留。
- `test-pixel-sidequests.cjs`：75 checks；桌機／手機直橫向完整走訪、線索、對質、回報與保存回復，新增教學 HUD 不攔住支線入口。
- `test-pixel-longform-browser.cjs`：797 checks；九職業、三種畫面、主／支線、原篇結局門檻、NPC／守門人接取、事件、原戰鬥、讀檔及當地場景入口。core／browser 分開記錄。
- 修改的八份 JS 模組、兩份新增測試與五份調整的測試通過 `node --check`。
- 本次新增瀏覽器截圖及 JSON：`tmp/quest-guidance-qa/`。已人工查看桌機、手機直向與橫向的教學、報酬及標記截圖。

## 修正與限制

首輪 UI 測試抓到教學按鈕繼承 HUD 的 pointer-events:none；已啟用按鈕事件。人工截圖發現手機任務框與橫向標題遮住圖示，已縮短 HUD 文案並讓標記避開介面，新增實際可見像素檢查。既有測試的選單分類與開場影片處理另需適配現行介面，沒有改動遊戲選單或影片行為。

手機證據為 Chromium 觸控模擬，未驗證實體手機。高階任務與報酬使用隔離 fixture／核心序列測試，不宣稱以初始數值實玩十一章或通過長期經濟平衡。報酬數量仍待新角色長期實玩驗收。

修改前備份在 `.project/backups/quest-guidance-20261004-203010-835/`，其餘測試適配另有當次備份。未操作 Idle-RPG、未讀寫使用者正常瀏覽器存檔、未 commit／push／部署。

## 修改檔案

- 主線：`js/pixel-story-data.js`、`js/pixel-story-system.js`、`js/pixel-story.js`。
- 地圖與對話：新增 `js/pixel-quest-markers.js`；修改 `js/pixel-world-renderer.js`、`js/pixel-world-view.js`、`js/pixel-sidequests.js`、`js/pixel-longform.js`。
- 載入／樣式／說明：`index.html`、`css/pixel-story.css`、`README.md`、本驗收文件。
- 新測試：`tests/test-pixel-quest-guidance-core.cjs`、`tests/test-pixel-quest-guidance-browser.cjs`。
- 既有測試適配：`tests/test-pixel-story.cjs`、`tests/test-pixel-story-safety.cjs`、`tests/test-pixel-sidequests.cjs`、`tests/test-pixel-longform-browser.cjs`、`tests/test-pixel-longform-investigations-browser.cjs`。故事測試更新章節報酬預期；其餘保留原測項，只適配對話標籤、選單分類或開場略過。
