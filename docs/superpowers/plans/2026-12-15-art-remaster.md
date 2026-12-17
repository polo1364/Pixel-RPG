# 仙途行旅｜全專案美術重製實作計畫

> 執行時採用 executing-plans 逐項核對。方框代表未來製作工作。2026-12-15 已完成盤點與規劃，尚未替換遊戲素材。

**目標**　以[已認可的美術對照頁](../../../previews/art-review-v1/index.html)為方向，統一玩家看得到的角色、環境、物件、動態和介面。讓玩家從開場、創角、探索、戰鬥到領取戰利品，都能認出同一個角色和世界。

**架構**　沿用現有 ID、素材路徑、圖集格位、Canvas 繪製器及播放時序。先做一段可玩的青禾村流程，再按共用資產與地區分批替換。候選圖與正式檔分開，原畫確認後才產出各尺寸及動畫。

**技術**　原專案 JavaScript、Canvas、CSS、Tiled、Python 打包工具、Node.js、Sharp、Playwright、Electron。透過內建 imagegen 製作原畫，保留提示詞及參考圖，沿用既有工具處理圖集。

## 範圍與基線

[逐檔清冊](2026-12-15-art-remaster.csv)記錄 8,904 個檔案的分批、路徑、位元組及 SHA-256。掃描 assets 與 maps 內 PNG、WebP、JPG、MP4，依 tools/build-windows.cjs 的目錄與開場規則分類。

- candidate 共 8,449 檔，1,696,431,388 bytes。這是符合打包篩選的候選集，仍需核對實際載入。圖集可含多件設計，同一設計也可能有多個輸出。
- excluded 共 438 檔，包含歷代開場、角色來源、怪物原畫及介面提案。保留供追溯。若網站仍使用或是生成來源，連同相應批次重製。
- editor 共 17 檔，供 maps/tiled 的 18 張 TMJ 編輯使用。與正式地形同步核對，保留地圖資料。
- 另查 js/pixel-world-art.js、js/pixel-world-renderer.js、js/pixel-ui-art.js、CSS、首頁和戰鬥繪製器中的程式繪圖、符號與特效。來源目錄 art-source、測試截圖、預覽與 dist 成品不重複計入。沿用音樂、配音、字型、劇情、數值及操作。
- 僅限 Pixel-RPG。測試隔離使用 pixel_rpg_game_save，不接觸原遊戲。維持 README 功能順序。未另行授權不提交、推送或部署。

## 美術標準

| 面向 | 共用規則 | 驗收重點 |
|---|---|---|
| 色彩與光影 | 深靛輪廓、青玉亮部、暖金焦點，主光偏左上。白袍用冷紫色陰影。保留五行、陣營、稀有度的既有色義 | 灰階看得出輪廓，任務標記和危險區不靠色相區別。金邊集中在焦點，普通物品少裝飾 |
| 人物 | 同一 ID 共用髮型、服色、飾物、武器與朝向設定。地圖約 2.5 頭身，立繪保留成熟比例 | 創角、對話、騎乘、戰鬥與縮圖並排。長老看得出年齡，職業遮住名字仍可區分 |
| 地圖 | 青禾村用竹青與日光，玄石洞窟用石藍與冷晶光，赤霞古林用朱紅與暗綠。遠景降對比，道路留白 | 角色、落點、出口、門及寶箱清楚。相鄰圖塊無縫，畫面不烘入 NPC、文字、操作鍵或假通路 |
| 道具與 UI | 同類共用視角與留白，靠外形、數量及材質區分。墨青底、細金框、玉色選中態 | 以實際背包格檢查，堆疊數字與冷卻遮罩不蓋主體。繁中長字串、停用及按壓狀態清楚 |
| 動態 | 硬邊像素群、節制光暈。技能分蓄勢、命中、收尾，保留招式與職業特色 | 慢放無跳腳、跨格、殘影或裁邊。正常速度看得見目標、血條及傷害數字 |

以 [劍仙樣張](../../../previews/sword-art-study-v1.png) 和[系列提示詞](../../../previews/art-review-v1/prompts.txt)作視覺參考。深色底、合成場景及不等分九宮格只供構圖參考。正式精靈重出透明底，逐格校正。UI 的文字與數值由程式繪製。

## 製作順序與交付

以下數字按清冊 candidate 分配，每檔只算一次。A 試點的檔案歸入後續所屬批次，通過後直接沿用。所有命令從專案根目錄執行。瀏覽器測試前用 `python tools/serve.py --no-browser` 在 8322 啟動，確認測試指定的 Chromium 可用。每批先跑舊版記錄基線，再以相同指令驗收新版。

### A　第一個可玩樣板｜青禾村到青雲山麓

- [ ] 在 previews/art-remaster-v2/ 記錄舊版創角、村口、室內、對話、野外、戰鬥、背包七個畫面，固定鏡頭、角色位置與裝置尺寸。從實際記錄確認長老及鐵狼的所在位置，測試遭遇可用獨立測試資料。
- [ ] 在 art-source/art-remaster-v2/ 建立劍仙三視設定、四向站走、戰鬥姿勢、長老、鐵狼。做一套村屋、草路交界、河橋、室內書架、青雲草地戰場與對話框。用回復丹、強化石、白金劍測試背包，挑一招劍仙技能及一次狼普攻測試特效。
- [ ] 使用既有繪製器在獨立測試環境套圖，走完創角、移動、進屋、對話、出村、戰鬥、查看物品、重讀存檔。核對九欄存檔隔離、戰利品只結算一次，走路和對話沒有改變觸發距離。
- [ ] 跑 `node tests/test-pixel-actor-size.cjs`、`node tests/test-pixel-npc-collision.cjs`、`node tests/test-pixel-battle.cjs`。交付同場景桌機與手機前後對照、正常速動作錄影、素材大小及載入耗時。若 48px 看不清，先簡化花紋與輪廓再擴量。

### B　人物與騎乘｜450 檔

- [ ] 依 js/pixel-character-art.js 補齊護法、狂戰、影殺、道法、鐵壁、鏈甲、靈智、雲霄。同步 assets/classes、pixel-characters、battles/characters 下正式立繪、頭像及戰鬥姿勢。保留 64×64 格、下左右上、每向站立加四步，共 180 格。腳錨點 (32,56)，整幀等比，玩家與 NPC 共用可見高 48px，依 [尺寸規格](../../ACTOR_SIZE_ACCEPTANCE.md) 驗收。
- [ ] 按 assets/pixel-npcs 個別素材、圖集和名冊核對命名角色、服務 NPC、村民及動物。按 assets/pixel-mounts/manifest.json 製作馬、靈獸、飛劍與九職騎乘，逐向看騎點、遮擋和劍尖。檢查 tools/pack-actor-remake.py、pack-npc-remake.py、pack-mounts.py 的輸入輸出後再使用。
- [ ] 跑 `node tests/test-approved-walk.cjs`、`node tests/test-pixel-actor-size.cjs`、`node tests/test-pixel-all-npc-media-browser.cjs`、`node tests/test-pixel-mounts-browser.cjs`、`node tests/test-pixel-battle-character-art.cjs`。核准來源若綁定舊像素，保存差異並同步更新新來源與對照基準，保留原檢查強度。

### C　地圖、環境與戰場｜111 檔及 17 個編輯器圖檔

- [ ] 先重製 assets/pixel-world 共用地形、室內外物件、生活動物、寶箱、村屋、邊框。青禾村與青雲城先驗，再做其餘六村及室內。核對 32px 邏輯格、圖集索引、門口、橋岸、樹冠遮擋與腳底排序。
- [ ] 依十區章節順序逐區交付野外、assets/regions、scenes、maps、battles/backgrounds 與縮圖，補渡劫、特殊戰場、世界總覽、副本、五行、時辰秘境及無盡塔。逐區保存日夜與戰場截圖。資料生成的樓層逐種主題驗證，另查首末層。
- [ ] 跑 `node tests/test-pixel-roads.cjs`、`node tests/test-pixel-village-designs-browser.cjs`、`node tests/test-pixel-world-life-browser.cjs`、`node tests/test-pixel-battle-backgrounds-browser.cjs`。舊版可通行路徑、碰撞、出口座標、傳送及讀檔位置保持相同。

### D　怪物、首領及同行生物｜595 檔

- [ ] 依 js/pixel-monster-art-data.js 的 421 個記錄逐 ID 管理 assets/battles/monsters-v1，十區普通怪、精英、首領先按區交付，再核對副本、時辰、五行、塔、心魔、渡劫、任務和特殊敵人。用 js/pixel-monster-art.js 查實際綁定，保留足點及攻擊位置。
- [ ] 同步 assets/monsters、dungeons、five-elements、affixes、companions、pets 內仍在用的圖鑑、圖集、詞綴、十二夥伴和十二寵物。試作引用的 generated-v2 原畫需經 tools/import-pixel-monsters.cjs 流程核對，不能只替換原畫。
- [ ] 跑 `node tests/test-pixel-monster-art.cjs`、`node tests/test-pixel-monster-art-browser.cjs`、`node tests/test-pixel-battle-affixes-browser.cjs`，確認所有 ID 可解、同名異種無誤配，一到三敵無重疊遮擋。

### E　道具、裝備與成長系統｜632 檔

- [ ] 在 assets 下依 items、equipment、companion-equipment、shops 製作消耗品、素材、裝備套系、夥伴裝備及商貨。先做低中高階各一件看辨識度，再補全同系列。
- [ ] 接續 cards、birth-skills、cultivation、progression、events、gambler。對照技能、煉丹、鍛造、境界、天賦、稱號、迭代、事件與博弈畫面，共用 ID 只維護一份主設計。圖集按舊索引打包。
- [ ] 跑 `node tests/test-pixel-consumable-art-browser.cjs`、`node tests/test-pixel-item-art-cache.cjs`、`node tests/test-pixel-birth-art.cjs`、`node tests/test-pixel-cards.cjs`。核對背包、商店、圖鑑、掉落及裝備欄同物同圖，數量與品質可讀。

### F　介面與應用程式識別｜58 檔

- [ ] 依 js/pixel-ui-art.js、assets/ui/ink-jade、pixel-ui、ui-icons、pwa、bg-xianyun.png 與 CSS 用途製作面板、按鈕各狀態、游標、選單、主背景、戰鬥資訊與啟動圖示。核對程式繪製的裝飾及實際介面。舊 ui-previews 只供構圖參考。
- [ ] 跑 `node tests/test-pixel-menu-icons.cjs`、`node tests/test-pixel-ui-art-coverage.cjs`、`node tests/test-pixel-battle-status-browser.cjs`。檢查鍵鼠、觸控、窄螢幕、長字串、焦點、熱區、游標尖端、彈窗與九欄選單。

### G　技能與戰鬥動態｜6,593 檔

- [ ] 先按 assets/battles/skill-preview/catalog.json 核對 473 筆技能與 252 筆普攻。分職業共用變體、怪物、夥伴、寵物製作。保留 1,109 個效果 key、目標、命中與收尾時點。每種動作先看四招並列、去色及慢放。
- [ ] 核對 tools/skill-vfx-designs.cjs、render-skill-vfx.cjs、build-skill-vfx-thumbnails.cjs 的產出。動畫與縮圖各 1,109 檔，另有 12 個來源圖及總覽 1 檔。另追蹤 assets/battles/vfx 的 4,362 個角色、怪物與共用影格，查路由是否仍在用，按動作序列重製。
- [ ] 跑 `node tests/test-skill-vfx-assets.cjs`、`node tests/test-skill-vfx-distinctness.cjs`、`node tests/test-pixel-battle-vfx-timing-browser.cjs`。用 tools/skill-vfx-preview.html 和 tools/skill-vfx-compare.html 驗證透明邊界、連招與一至三目標。戰鬥傷害、冷卻、隨機序列及勝敗結算不變。

### H　正式開場與整體交付｜10 檔

- [ ] 沿用 js/pixel-opening.js 與 assets/opening/timeline.json 指向的《古樹失光》v5。待人物、場景和九件舊物定稿，從 art-source/opening-story-v5/index.html 核對八鏡、84 秒、字幕、音軌及轉場。同步 story-v5/stills 八張、cinematic.mp4、reduced.mp4。對照頁中的 v4 道路只作色調參考。
- [ ] 跑 `node tests/test-opening-story-v5-data.cjs`、`node tests/test-opening-story-v5-browser.cjs`。驗證跳過、重播、減少動態及音畫同步。最後用 `npm run test:desktop`，在隔離的打包輸出驗證離線啟動及缺檔。保留既有 dist 交付物。

## 每批結案與回復

1. **盤點**　先記錄清冊路徑、來源、使用畫面、ID 或格號、實際載入證據。逐檔歸為重繪、由母圖產出、確認停用或保留並附理由。程式拼接路徑要核對實際請求，搜尋不到字串不足以判定停用。每批記錄已驗收設計數／應交設計數、輸出檔數及未解決問題。
2. **製作**　保存來源、提示詞、色票、使用條件及匯出設定，對照 [素材來源紀錄](../../ASSET_PROVENANCE.md)。按同一 ID 管理母圖、縮圖、序列、座標和圖集。先核對輸出路徑，避免舊打包腳本直接覆蓋已定稿素材。
3. **靜態與 HTTP**　核對尺寸、格式、透明邊界、格數、錨點及 ID。確認全部改動資源可解碼、無 404，檢查 sw.js 及版本參數，舊快取升級與全新載入均使用同版素材。
4. **實際遊玩**　至少以 1440×900、390×844、844×390 驗證，記錄裝置、截圖、頁面錯誤與結果。用相同存檔副本及鏡頭比較載入、幀時間和記憶體。建議同機各跑三次，冷啟動中位數或戰鬥 P95 幀時間退步超過 10% 就先查原因。這是建議門檻，尚未量測。
5. **切換與回復**　批次切換前，在專案內 tmp/art-remaster-rollback/ 依批次另存本批原檔、圖集資料、快取版本與路徑表，對照雜湊並先演練還原。遇到缺圖、跨格、錯位、玩法差異就整批回復，復核雜湊並重跑該批測試。清冊只用於比對，不能代替原檔。若原檔已被其他工作更新，先保留新版本再評估差異。
6. **估算**　A 完成時記錄各類每件設計、每套動作、每組地形的實際工時與重做率。按「剩餘獨立設計數 × 同類實測工時」加上批次匯出、返工及驗收時間，每批更新。最終要求清冊無未分類、所有在用設計有驗收證據、無新增缺圖及玩法回歸。
