# 坐騎系統與驗收 — 2026-10-04

## 已接入玩法

行旅選單 → 收藏養成 → 坐騎。角色 Lv.10／50／100 分別解鎖行旅馬「失途的驛馬」、青角妖獸「青角之約」、行旅飛劍「風痕試劍」。任務依序完成調查、選擇與野外試煉，親自向人物回報後，到坐騎頁收錄。境界不是取得條件，等級達標也不能直接領取。九職業皆可解任務；已取得的永久坐騎保留，無須重解。移動加速仍為 +40%（175 世界像素／秒）、+70%（212.5）、+100%（250）；領獎不自動選擇或騎乘。

選擇坐騎後，使用坐騎頁或地圖右側「上坐騎／下坐騎」。已騎乘時選另一隻，會換乘；步行時選擇另一隻，仍維持步行。下坐騎保留選擇。進入室內自動解除騎乘，隱藏地圖坐騎按鈕及坐騎頁的上下坐騎操作，返回戶外後維持步行。副本／試煉暫停騎乘時仍可取消騎乘意願。

村落、青雲城與野外區域可騎乘；室內下坐騎，所有副本／挑戰場景暫時步行，返回允許場景後僅恢復副本／挑戰前的騎乘意願。御劍為低空視覺，不跨牆、水面、NPC、寶箱或解鎖限制。坐騎不改戰鬥速度、攻防、收益、掉落與原戰鬥體力消耗；騎乘沒有額外費用或體力消耗。

坐騎委託在此頁接取；調查階段的戰鬥、戰敗、認輸、非本階段區域與副本／試煉不計入。野外勝利只推進目前的試煉階段，由原戰鬥結算流程與獎勵一起保存，重試保存不重複累計。人物對話須在正確地圖、58 像素內進行；讀文字與選擇回應不先寫入進度，點「確認並保存任務進度」才提交，失敗還原階段與選擇。接取、領獎與換乘同樣可重試。已接任務出現在行旅選單 → 任務記事 → 任務；坐騎頁列出下一步與階段記事，選擇及完成記事在領獎後仍可回看。NPC 的天藍色 `?` 指向目前可交談推進的調查人物；標記快取會隨坐騎進度更新。迭代保留已接任務與進度，不因重置等級而取消。

## 三條支線與分支

| 坐騎 | 階段 | 實際流程與選擇 |
|---|---:|---|
| 行旅馬 | 5 | 阿篷核對運單 → 山麓阿照目擊說法 → 選查橋路（村中守溪）或查卸貨記錄（客舍禾小春）→ 山麓野外勝利 3 場 → 阿篷回報 |
| 青角妖獸 | 5 | 洞窟岳烈辨鱗痕 → 補給所青蕪查傷因 → 古樹守人阿榆選約 → 選安定棲地（洞窟勝利 3 場）或守路立約（古林勝利 3 場）→ 阿榆回報 |
| 行旅飛劍 | 7 | 藏書閣知卷舊卷 → 城中白霜選試法 → 穩身（山麓 2 場）或守路（洞窟 2 場）→ 古林聞墨抄記 → 古林回風之試 3 場 → 鍛造坊陸錘整劍 → 白霜選護路或求索的持劍目的 |

三種選擇均能完成，不鎖死任務；提交後固定該任務的路線。飛劍最後的持劍目的保存在記事，兩種回答的速度與獎勵相同。調查與整劍是專屬對話及記事，不另扣道具、靈石或材料；故事提到的接馬與同行之約為回報敘事，沒有新增同屏跟隨、護送 AI 或具名新敵人。

舊版只有勝場的未完成任務讀取為新版第 0 階段，已打勝場保存在 `credit`，抵扣遇到的原區域試煉；若選擇其他區域，該分支須另行完成，舊記錄仍保留。舊版已達原 3／5／8 場門檻者直接維持可領獎，不追加故事門檻。讀取不寫檔，下一次成功操作才保存新版欄位。

遇敵依碰撞後實際移動距離累積，沿用 8～16 格抽樣；換乘／上下坐騎不重抽距離。戰鬥與結果未完成時禁止操作坐騎，勝利返回後恢復，野外戰敗或認輸回村後步行並保留選擇。挑戰戰敗亦取消騎乘意願，但仍沿用原挑戰的返回流程，不另改成回村。

## 程式與存檔

- `js/pixel-mounts.js`：固定坐騎資料、等級門檻與任務進度、純狀態轉換、室內下坐騎、保存失敗回復，以及坐騎頁。
- `js/pixel-mount-quest-data.js`：三條支線、穩定階段 ID、NPC／地圖、分支回應與試煉資料。
- `js/pixel-mount-quest-ui.js`：沿用 NPC 對話框，逐句對話、選擇、附近人物驗證、保存後提交與失敗重試；不改 NPC 原環境對話。
- `js/pixel-mount-art.js`：懶載入素材表、四方向坐騎動畫、九職業坐姿／御劍站姿、鞍座與劍面錨點及正面頸部遮擋。
- `PixelWorldData.move` 末尾新增可選 `speedMultiplier=1`，有效倍率最高 2；保留最多 0.1 秒與每步最多 3 像素的碰撞檢查。
- `PixelWorldData.portalCrossing` 檢查完整移動線段，避免高速擦過圓形入口時兩端均在範圍外而漏判。沿用入口 latch、道路朝向與入場條件。
- `PixelWorld.getSnapshot()` 增加唯讀 `mapKind`、`mountId`、`moveSpeed`、`encounterRemaining`，供畫面與回歸驗證使用。

坐騎存在每個角色的 `pixelMounts`，不另設共用收藏或存檔 key：

```json
{"version":4,"owned":[],"selectedId":null,"riding":false,"quests":{"horse":{"version":2,"accepted":true,"step":2,"progress":0,"choices":{"trace":1},"credit":0}}}
```

缺少資料的舊檔預設步行、未取得；讀取快照不寫檔。未知 ID 與重複 ID 排除，沒有有效選擇則不騎乘。任務只接受三個已知 ID；`step` 為完成階段數，`progress` 為當前試煉勝場，`choices` 只接受既定階段與有效選項。進度限在該階段上限，未接取不保留進度。速度取自固定資料，不信任存檔中的自訂速度。接取、對話提交、領獎、選擇與上下坐騎先更新暫存狀態，保存失敗還原坐騎欄並提示，其他角色欄不受影響。既有九欄匯入匯出完整保存此欄；迭代保留收藏、任務、選擇及騎乘意願。出生禮包限時坐騎與到期紀錄維持原規則。

## 素材與畫面

新增 3 套四方向坐騎圖集，每方向待機加兩個運動幀，共 36 格；9 套職業騎乘圖集，每套四方向坐姿與四方向御劍站姿，共 72 格。坐姿與站姿均為 imagegen 依各職業既有外觀產生的專用全身姿勢，沒有拼接步行人物。奔跑時坐姿隨坐騎小幅起伏；飛劍移動使用不同懸浮幀。騎乘人物本身維持 48 像素可見高度，整組按地面腳點排序。

原圖與完整提示詞位於 `art-source/mounts/source/`、`art-source/mounts/generation.json`；正式素材及逐格錨點／hash 位於 `assets/pixel-mounts/`。`python tools/pack-mounts.py` 沿透明間隔切格，等比例近鄰縮放，保留原始透明圖。素材表或 PNG 載入失敗時，世界繪製器繼續畫原步行人物，移動加速仍生效。

坐騎選單新增 256×256 像素圖示 `assets/ui-icons/mounts.png`，以栗色馬頭、青玉飾件與飛劍呈現三種坐騎，沿用深紫底與古銅配色。使用 built-in imagegen 生成，再以 Pillow 等比例近鄰縮至正式尺寸；原稿與完整提示詞、來源、hash 位於 `art-source/menu-icons/mounts-source.png`、`mounts-generation.json`。

實際瀏覽器畫面與同一正式繪製器的九職業對照圖：

- [桌機坐騎頁](../tmp/mounts-qa/desktop-stable.png)
- [手機直向騎馬](../tmp/mounts-qa/portrait-horse.png)
- [手機橫向御劍](../tmp/mounts-qa/landscape-sword.png)
- [九職業四方向騎乘對照](../tmp/mounts-qa/nine-classes-mounted.png)
- [新坐騎選單圖示（手機）](../tmp/mount-quests-qa/portrait-menu.png)
- [坐騎任務頁](../tmp/mount-quests-qa/desktop-quests.png)
- [室內步行與隱藏坐騎按鈕](../tmp/mount-quests-qa/desktop-interior.png)
- [手機飛劍分支對話](../tmp/mount-quests-qa/portrait-sword-method-choice.png)
- [橫向青角選擇對話](../tmp/mount-quests-qa/landscape-beast-bond-choice.png)
- [飛劍任務記事](../tmp/mount-quests-qa/desktop-sword-journal.png)

## 本次驗證

| 類型 | 指令 | 結果 |
|---|---|---|
| 任務核心 | `node tests/test-pixel-mount-quests-core.cjs` | 664 項通過：三條支線所有選擇組合、逐階段限制、人物／地圖／過期事件拒絕、指定勝利、記事與標記、舊版抵扣／已達標保留、等級、唯一領獎與圖示 hash |
| 任務瀏覽器 | `node tests/test-pixel-mount-quests-browser.cjs` | 323 項通過：三種 viewport 的所有 NPC 對話、不同選擇路線、33 場實際野外勝利及三種獎勵、接取／分支／領獎保存失敗還原、戰後保存重試不重複累計、中途讀檔、領獎後記事回看、室內下坐騎；runtime／HTTP 錯誤皆 0 |
| 核心／碰撞／入口 | `node tests/test-pixel-mounts-core.cjs` | 103 項通過：速度、長幀、牆、NPC、寶箱、擦邊入口、任務獎勵、永久收藏、舊檔、九欄資料 |
| 素材 | `python tests/test-pixel-mounts-assets.py` | 1 組含逐格 subtests 通過：12 圖集、108 格、hash、透明度、48px 坐姿／站姿與動畫差異 |
| 真實瀏覽器流程 | `node tests/test-pixel-mounts-browser.cjs` | 737 項通過：1440×900、390×844、844×390；鍵盤／觸控、實際進出室內下坐騎與高速道路入口、暫停／恢復、遇敵、認輸、真實勝利與迭代、保存失敗、重新整理、324 組繪製及素材失敗 |
| 真實九角色操作 | `node tests/test-pixel-mounts-slots.cjs` | 53 項通過：九角色匯入、逐欄切換／保存、獨立狀態、實際匯出／重新匯入、不重領、限時期限不變及九組獨立任務進度保留 |
| 限時坐騎回歸 | `node tests/test-pixel-starter-mounts-core.cjs`、`node tests/test-pixel-starter-mounts-browser.cjs` | 75／406 項通過，出生禮包、權重、到期、永久坐騎並存、九職業與保存失敗 |
| 任務頁回歸 | `node tests/test-pixel-quest-log-core.cjs` | 646 項通過 |
| 標記／教學回歸 | `node tests/test-pixel-quest-guidance-core.cjs`、`node tests/test-pixel-quest-guidance-browser.cjs` | 1,238／74 項通過，10 件 HTTP 檢查通過 |
| 地圖回歸 | `node tests/test-pixel-world.js` | 4,671 項通過，154 地圖／難度配置及無盡變體 |
| 九欄存檔回歸 | `node tests/test-pixel-save-slots.cjs` | 38 項通過 |

瀏覽器指令使用 `PLAYWRIGHT_MODULE=C:/Users/User/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright`，連接 `http://127.0.0.1:8322`。服務已由 `python tools/serve.py --no-browser` 確認為本專案既有服務並重用，沒有啟停其他專案。測試皆用獨立瀏覽器 context 的測試角色，沒有讀寫使用者正常瀏覽器的存檔。

遇敵回歸 fixture 補上跳過既有開場影片，以及避開隨機寶箱的清楚測試走道，避免碰撞或影片遮罩混入遇敵距離驗證。

前次坐騎接入已通過道路 452 項、NPC／物件碰撞 1,179／2,951 項、世界生活資料 31,652 項及原步行遇敵 35 項；本次未改移動／碰撞資料，這四組未重跑，本次更新以上表列出的檢查為準。

結果資料位於 `tmp/mount-quests-qa/results.json`、`tmp/mounts-qa/results.json`、`slots-results.json`、`art-measurements.json` 及其他對應回歸 QA 目錄。`tmp/` 為忽略的本次驗證產物，不是正式素材。

## 邊界

手機證據為 Playwright 的行動 viewport／觸控模擬，未做實體手機驗收。未宣稱整個遊戲全部功能驗收；本批也沒有新增騎乘專屬音效、升級、地形飛越或戰鬥能力。只修改 Pixel-RPG，未修改或啟停 Idle-RPG，未 commit、push 或部署。
