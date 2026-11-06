# 村鎮與 NPC 服務驗收

更新日期：2026-10-09。本文件記錄已實作及已有證據；全部圖片已合併並通過全名冊瀏覽器驗收，首批 72 位服務人物的 216 段問候已接入，每人完全不同聲線仍未完成。

## 範圍與目前行為

- 青禾村、青雲城、礦溪村、赤楓村、渡燈村、聽雲村、星津村、歸潮村，共七村一城。每座聚落三個生活區、九棟可進入的專用服務館舍，共 72 間分別配置房形、隔間、工作區與家具的室內。既有九間民居／故事房屋保留，現行 catalog 共 81 間房屋室內。
- 保留原野外景觀主題、18 張室外地圖與 17 條雙向道路。房門、落腳格與建築碰撞分別定義；舊室內 ID、故事人物查找及任務／存檔 ID 保留。舊位置落入改建障礙物時，調整到同圖可達安全格；原道路及低空御劍碰撞規則沿用。
- 八座聚落各九位主要服務人物，共 72 位，全部住在對應館舍內。須走進房屋、靠近人物交談；關閉對話、遠離人物、切圖或換角色後，原服務會話失效。服務頁只列出該人物可辦理的頁籤。
- 依後續要求，背包、角色裝備、詳細屬性恢復為隨身功能，不需 NPC；地圖「背包／人物」、B／C 快捷鍵與行旅選單可開啟。行旅選單也保留補給設定、自動整備設定、遊戲設定、九職業角色名冊、保存與地標顯示。任務／全圖直開按鈕仍移除，Q／M 不遠端開服務；任務追蹤保留，手機預設收合，Enter 可展開／收合。後續變更證據見 [對話與隨身功能](DIALOGUE_PERSONAL_ACCEPTANCE.md)。
- 自動整備設定只保存後續自動換裝／分解規則；立即換裝及批次分解須找工坊人物。交易、材料、價格、突破、任務獎勵與成長公式沿用。
- 離線收益先保存為待領收據，載入後可進地圖，到客舍主人處領取。關閉收據不自動領取；滿包保留待領，保存失敗還原資源與物品，重試成功只結算一次。未完戰鬥恢復流程仍沿用原規則。
- 奇物抽取仍須找到當日雲遊商人本人，藏珍閣提供行蹤。現場寶箱收據及既有挑戰的合法續戰／結算頁有各自的延續入口；延續資格不開放其他服務頁。特殊地圖原入口、守門啟用、等級、體力、時辰與次數限制保留。

## 九類服務對照

各地招牌使用當地名稱；下表是穩定服務分組。

| key | 館舍用途 | 功能頁 |
| --- | --- | --- |
| `inn` | 客舍 | 角色裝備、行囊、屬性、離線收益 |
| `forge` | 工坊 | 裝備工坊、鍛造、法寶、自動整備立即處理 |
| `herbs` | 藥鋪 | 補給交易、煉丹、心境 |
| `cultivation` | 修行院 | 技能、功法、天賦、流派、悟道、境界、靈根、命格、迭代 |
| `commissions` | 委託所 | 任務、故事、支線、續作、每日委託、日誌 |
| `collection` | 藏珍閣 | 碎片、卡牌、套裝、雲遊商人行蹤 |
| `sanctuary` | 靈獸苑 | 旅伴、靈獸、坐騎 |
| `archive` | 山海書院 | 圖鑑、成就、稱號、尋寶紀錄 |
| `travel` | 行旅驛站 | 世界總覽、一般副本、時辰、五行、無盡塔 |

青禾村客舍床鋪仍可免費補氣血，不恢復體力。其他客舍住宿尚未開放，未新增費用。

## 人物身份與圖片狀態

[固定名冊](../art-source/npc-overhaul/people.json)目前為 **1,386 位人形人物**。其中 64 位為使用者核准的反覆登場守門／接應人物；各地啟用存檔仍使用原本地 gatekeeper ID，以固定人物身份對應，沒有因重複樓層產生無限新身份。動物叫聲與人形名冊分開。

來源、年齡／性別依據、alias 與三句短問候均在名冊中記錄；未知性別保留中性，不由姓名猜測。地圖與對話立繪支援每人獨立圖片來源及實際量測的 `source rect`／可見輪廓 bounds；一般人物使用 48px 可見高度與固定腳底，環境孩童／採藥人的既有 27–35px 特定身高保留。

本輪已完成的圖片證據：

- 八張聚落建築 atlas，九類建築各有來源矩形，原生成 PNG 未經切圖改寫；量測資料見 [建築 frame manifest](../js/pixel-building-frames.js)。
- 72 位室內服務人物圖片已接入；正式 renderer／portrait 的桌機、手機瀏覽器驗證為 1,011 項、144 次實際地圖／對話視圖。
- 其餘具名 61 人與環境人形 46 人，共 107 人的獨立註冊資料已合併：[other-sprite-ready.json](../art-source/npc-overhaul/other-sprite-ready.json)。其中 105 個新 frame 經透明間隔及邊界量測，兩位保留原本獨占圖像；107 人的同源瀏覽器預覽已驗證解碼、實際 crop API 與 48px 高度。
- 全 1,386 人圖片已由各批來源紀錄與註冊檔合併，`spritesPending` 為 0。檔案驗證 **7,040 項通過：55 張圖片檔、1,386 個不同 source frame、1,386 個不同可見像素 hash**，透明背景與 bounds 已核對；hash 不取代視覺或瀏覽器驗收。
- **全名冊瀏覽器驗收 11,124 項通過**：1,386 人 HTTP 解碼、正式 renderer／portrait、唯一來源、實際 alpha 輪廓；統一以 48px 測試 fixture 檢查縮放與腳底，並非宣稱環境孩童的正式身高全部改成 48px。55 張來源全部載入。桌機／手機另各抽首、中、末續作人物及同一守門人的兩個場景，共十次真實場景與對話視圖，零頁面錯誤。這不等於逐一重玩全部任務。

## 個別語音：首批 72 位已接入

核准範圍 **72 位室內服務人物、每人三句，共 216 段／2,528 字** 已於 2026-10-09 生成、處理並註冊。216 份來源與成品雜湊各自不同，音訊均可解碼。採用 **Kevin Tu、Julia、Hilde 三種基礎聲線**，不是 72 種獨立聲線；逐句發音與主觀聽感尚未驗收。詳見 [本批來源及驗收](NPC_SERVICE_VOICES_20261009.md)。

2026-10-07 曾因供應商 UI `Failed to fetch` 阻塞；當時餘額 8,330 與未提交／未扣款記錄僅屬歷史狀態。本次已使用頁面顯示的 Eleven v4 免費額度生成，沒有加購；頁面四捨五入顯示不足以證明精確扣點。[village-voice-queue.json](../art-source/npc-overhaul/village-voice-queue.json) 已更新為 `ready`。

全名冊目前 72 人 `ready`、1,314 人 `pending`；其餘人物語音仍按既定範圍延後，播放非語言 NPC 開場音。既有奇物商人專屬短句與生靈聲音保留。舊 [NPC 問候驗收](NPC_GREETINGS_ACCEPTANCE.md) 記錄先前共用素材，不能作為本批個別短句或聽感驗收。

本次六支回歸測試全部通過；新增服務語音測試涵蓋桌機與手機尺寸各 72 人 × 3 次交談，共 432 次互動、1,806 項檢查，核對音檔身份、不連續重播、關閉停止及快取上限。此為隔離角色與定位 fixture 的瀏覽器操作，不等於逐一人工走訪或實體手機試聽。

## 驗證與證據邊界

下列是本輪已執行／回報的結果；此文件修改未重新執行整個遊戲測試套件。

| 類型 | 命令／證據 | 已驗證內容 |
| --- | --- | --- |
| 靜態地圖與資料 | `node tests/test-pixel-village-designs.cjs`：2,678 項 | 72 間覆蓋、不同 floor／隔間設計、門口／人物／服務格可達、舊 ID、安全落腳、來源 metadata |
| 全圖人物路徑 | `node tests/test-pixel-npc-identities.cjs`：24,862 項 | 3,168 張地圖、6,565 次人物放置；排除人物占位後仍有可達的相鄰交談格，72 位主要服務人物在室內 |
| 權限／離線核心 | `node tests/test-pixel-service-access-core.cjs`：28 項 | 實際 access API 與擷取的正式離線函式，VM 位置／收益／存檔 fixture |
| 挑戰延續核心 | `node tests/test-pixel-service-continuations-core.cjs`：96 項 | 正式 `battle.complete`／access，六類挑戰勝敗收據 fixture；不是六類傷害戰鬥實玩 |
| 服務瀏覽器 | `node tests/test-pixel-service-access-browser.cjs`：42 項 | 1440×900／390×844，UI 創角、設定入口、NPC 限定服務、離線載入／滿包／寫入失敗／只領一次，零頁面錯誤 |
| 村鎮實際移動 | `node tests/test-pixel-village-designs-browser.cjs`：16 次入門 | 八聚落桌機鍵盤及手機方向按鈕進客舍，八張建築 atlas 載入，零頁面錯誤 |
| 服務人物圖片 | `node tests/test-pixel-npc-atlas-browser.cjs`：1,011 項 | 144 個桌機／手機 map／dialogue 視圖，正式 renderer 單格來源、48px 輪廓、腳底及 portrait |
| 全名冊圖片檔 | `python tests/test-pixel-npc-media-files.py`：7,040 項 | 1,386 人／55 張圖片；source frame 與忽略透明 RGB 後的可見像素 hash 全部獨立；尚不等於全名冊瀏覽器通過 |
| 全名冊瀏覽器 | `node tests/test-pixel-all-npc-media-browser.cjs`：11,124 項 | 1,386 人正式繪製／立繪；桌機／手機十個實際故事及守門人場景樣本，零 runtime error；證據在 `tmp/all-npc-media-qa/` |
| 其他 107 人圖片 | `python art-source/npc-overhaul/measure-other-sprites.py`、`node tests/test-pixel-other-sprites-browser.cjs` | 原生成檔與工作區 PNG 逐 byte 相同，105 格透明邊界無 opaque 像素，107 個 crop 在瀏覽器解碼／預覽 |
| 真一般副本操作 | `node tests/test-pixel-dungeons.cjs`：55 項，另有 HTTP 15 項 | 桌機／手機直橫向真自動戰鬥首通、認輸、體力退款、結果 reload 不重發與寫入失敗；保留原 55 項斷言 |

服務瀏覽器的附近人物位置、離線收益、滿包與寫入失敗是隔離測試 profile 的 fixture；UI 與存檔 transaction 仍執行正式流程。一般副本測試亦用 fixture 強化角色、放置到驛站人物附近，但首通戰鬥、認輸與結算是實際遊戲操作。手機為 Chromium 觸控／viewport 模擬，沒有實體手機證據。

結果與截圖保存在忽略的 `tmp/service-access-qa/`、`tmp/dungeons-qa/`、`tmp/village-designs-qa/`、`tmp/npc-atlas-qa/`、`tmp/npc-overhaul-qa/`；室內圖紙有四組實際 renderer sheet，涵蓋全部 72 間。未進行完整 99 章人工重玩、1,386 人全圖人工逐一交談或長期數值驗收。

## 主要實作來源

- 地圖與建築：[pixel-village-designs.js](../js/pixel-village-designs.js)、[pixel-world-data.js](../js/pixel-world-data.js)、[pixel-building-frames.js](../js/pixel-building-frames.js)、[pixel-world-renderer.js](../js/pixel-world-renderer.js)。
- 人物與資料：[pixel-npc-data.js](../js/pixel-npc-data.js)、[pixel-npc-identities.js](../js/pixel-npc-identities.js)、[pixel-npc-roster.js](../js/pixel-npc-roster.js)、[pixel-gatekeepers.js](../js/pixel-gatekeepers.js)、[pixel-settlements.js](../js/pixel-settlements.js)、[人物名冊與批次](../art-source/npc-overhaul/media-manifest.json)。
- 入口與會話：[pixel-service-access.js](../js/pixel-service-access.js)、[pixel-world-view.js](../js/pixel-world-view.js)、[pixel-life.js](../js/pixel-life.js)、[pixel-journey.js](../js/pixel-journey.js)。
- 個別立繪與問候：[pixel-ui-art.js](../js/pixel-ui-art.js)、[pixel-npc-greetings.js](../js/pixel-npc-greetings.js)、[audio-enhance.js](../js/audio-enhance.js)。

本輪只操作 Pixel-RPG；未修改 Idle-RPG，未 commit、push 或部署。既有功能分批驗收文件保留為歷史紀錄；目前入口以 README 與本文件為準。
