# 原功能接入對照表

本表針對 Pixel-RPG 現有本機程式盤點，不讀取或修改 Idle-RPG。階段 1 完成新手村、人物美術與開場入口；階段 2 增加角色存檔與基本生活。2026-09-28 依使用者指示改為地圖操作流程，移除返回原介面的導航。尚未重做的功能保留程式與資料，不能標為新介面已接入。

## 驗收規則

狀態按階段標為「已接入」或「待接入」，每階段的實際證據見對應驗收文件。待接入列沒有本次端到端玩法證據；其原入口／來源是程式盤點證據。解鎖條件一律繼續呼叫原條件判斷，不能複製一套可能漂移的數字，也不新增主線門檻。具體金額、機率與材料以對應來源常數為準。

`pixel_rpg_game_save` 現為 schemaVersion 2 九欄容器，各欄保存完整原 payload；舊單角色檔先備份再遷移。不依本表白名單刪除未知欄位。

| 功能 | 原入口／來源 | 規劃新入口 | 原條件／判定來源 | 存檔資料域 | 階段／狀態 |
|---|---|---|---|---|---|
| 主選單、創角、出生技能 | new-game-btn、generateClassSelection、confirmSkill | 像素開場／創角 | 名称、職業必選；最多三組技能選一組 | player.name/class/skills | 1 已接入，原規則保留 |
| 職業專屬立繪與行走 | class-art.js；原地圖共用圖 | 創角、四向預覽、地圖角色 | 現行九個 class 名稱 | 讀 player.class，不新增欄位 | 1 已接入 |
| 新手村及出生點 | 原開場預設 town | 青禾村／山麓村口 | 已建立角色即可 | pixelWorld：位置、朝向、安全出生點 | 1 已接入 |
| 十區與世界總覽 | region-world-system、pixel-world-view | 世界總覽及實體入口 | getRegionUnlockLevel、checkAccess | region/regionDifficultyById | 場景 1 已接入；3 野外單場交戰已接入；一般副本／時辰／五行秘境 7 已接入（時辰原排程限制保留）；無盡塔已接入；九線 ch00／ch01／ch02／ch03／ch04／ch05／ch06／ch07／ch08／ch09／ch10 及九個結局已接入；便利功能與全功能收尾待辦 |
| 角色與詳細屬性 | openCharacterModal/openStatsModal（game2.js） | 行旅選單／角色 | 已有角色 | player、各計算後屬性 | 2 原生操作已接入，見 NATIVE_JOURNEY_ACCEPTANCE |
| 角色檔、匯入匯出 | loadGame/saveGame/exportSave/handleImportFile | 開場九欄／系統 | 原遷移／寫入驗證；覆蓋確認 | 完整 payload | 2 已接入：九欄／備份／匯入匯出 |
| 地圖位置、朝向、返回入口 | pixel-world-view | 自動存檔／客舍／行旅保存 | 原地圖入場條件、碰撞檢查；無效回村 | pixelWorld | 2 已接入 |
| 村民對話與生活服務 | 新增 pixel-life | 靠近六村民按 E／交談 | 青禾村、58px 距離；不鎖主線 | pixelStory.dialogue | 2 已接入；職業 ch00／ch01／ch02／ch03／ch04／ch05／ch06／ch07／ch08／ch09／ch10 任務及九個結局已接入；便利功能與全功能收尾待辦 |
| 背包、容量、道具使用 | openBagModal、inventory-utils、bag-enhance | 行旅選單／背包 | 物品類型、數量、容量、使用判斷 | inventory/maxInventory | 2 原生操作已接入，見 NATIVE_JOURNEY_ACCEPTANCE |
| 出生禮包 | starter-pack-system | 背包／序章引導 | 既有一次性使用規則 | inventory、發放後各資料域 | 2 原生操作已接入，見 NATIVE_JOURNEY_ACCEPTANCE |
| 穿脫、主副手／雙手 | equipment-hand-system、裝備視窗 | 角色／裝備 | 原槽位／雙手互斥規則 | player.equipment、inventory | 2 原生操作已接入，見 NATIVE_JOURNEY_ACCEPTANCE |
| 自動喝藥／指定藥品 | initAutoPotionConfig、喝藥設定 | 行旅選單／補給設定 | 原最大回復生命藥、閾值、兩秒冷卻；指定藥品原已停用 | autoPotionConfig/autoPotionThreshold；保留 selectedPotionId | 8 補給設定已接入；指定藥品停用現況見 SUPPLIES_ACCEPTANCE |
| 生命、體力自然恢復 | checkAndRecoverResources | 狀態欄 | 原時間戳與上限 | player.hp/ap、hpRegenTime/apRegenTime | 2 角色／詳細屬性可見；原計算保留 |
| 自動戰鬥、職業機制／絕招 | battle、combat-turn-runtime、skill-system | 正面敵人戰鬥場景 | 原攻擊節奏、蓄力、觸發條件 | player、activeEncounter、stats | 3 野外單場交戰已接入；九職業入口／恢復驗收見 PIXEL_BATTLE_ACCEPTANCE |
| 放置探索／事件／區域進度 | startAutoExplore/startExplore、region-expedition-system | 駐地修行入口 | 體力、事件冷卻、戰鬥互斥 | autoExplore、battleProgress、exploreEventCooldown | 3 待接入；不得與地圖同跑 |
| 地圖敵人、死亡與重生 | 本作新增，沿用 battle 計算 | 野外移動隨機遭遇／青禾村出生點 | 原區域資格、每場 AP 1、戰鬥互斥、原死亡規則 | pixelBattle、activeEncounter、pixelWorld | 3 野外勝敗／原地返回／回村已接入；步行隨機遇敵已接入，見 RANDOM_ENCOUNTER_ACCEPTANCE |
| 離線收益／待領清單 | checkOfflineRewards、offline-reward-model | 載入結算視窗 | 時長、戰力快照、待領、容量 | offline | 2 原生離線紀錄、滿包整理與重試已接入；計算沿用原流程 |
| 一般商店／恢復品 | openShopModal、general-shop-items | 百草藥鋪／城鎮商人 | 原商品資格、價格、數量 | player.gold、inventory | 2 原生補給交易已接入；4 製作及專門商店待接入 |
| 自動裝備／自動分解 | openAutoEquipSettings | 裝備／自動處理 | 品質、套裝保護、原設定 | autoEquipment | 4 自動整備已接入；原換裝／分解規則與隔離驗收見 AUTO_GEAR_ACCEPTANCE |
| 裝備強化 | enhanceEquipment、bag-enhance | 鐵匠／裝備详情 | 原等級上限、材料、靈石、成功率 | equipment/inventory/materials/gold | 4 工坊已接入；原規則／存檔失敗還原見 WORKSHOP_ACCEPTANCE |
| 重鑄／詞條鎖定 | reforge-lock-modal、重鑄流程 | 鐵匠／詞條重鑄 | 原消耗與保留詞條規則 | 裝備詞條、materials、inventory | 4 工坊已接入；原規則／存檔失敗還原見 WORKSHOP_ACCEPTANCE |
| 裝備分解 | openSalvageModal | 鐵匠／分解 | 原選取與保護規則 | inventory、shards/materials | 4 工坊已接入；原規則／存檔失敗還原見 WORKSHOP_ACCEPTANCE |
| 裝備品質／元素／套裝 | equipment-rarity-system、equipment-element-system | 裝備資訊、效果摘要 | 原組合與效果計算 | 裝備實例／player.equipment | 4 待接入 |
| 碎片商店 | openShardShopModal | 碎片商人 | 原兌換成本 | shards/inventory | 4 已接入碎片商集；原價格／限購／即時補給及存檔還原見 SHARD_MARKET_ACCEPTANCE |
| 碎片總覽／兌換 | openShardOverview/openShardExchangeModal | 材料帳冊／兌換商人 | 原品類、比率、持有量 | 各類 shards | 4 已接入帳冊、卡牌及輪迴兌換；五行商人已依 7 接入，見 ELEMENTS_ACCEPTANCE，見 SHARD_MARKET_ACCEPTANCE |
| 賭博商人 | openGamblerModal/performGamble | 青雲城奇物商人 | 原碎片價格、免費抽取冷卻、機率與容量 | player.shards、inventory、gambler | 4 已接入奇物商人；原七類／免費冷卻／機率及保存失敗還原見 CURIOS_ACCEPTANCE |
| 套裝收藏 | openReincarnationSetModal | 收藏冊／套裝商人 | 原收藏及兌換條件 | iteration、inventory、收藏資料 | 4 已接入收藏冊與收藏商；十一部位／穿戴效果／原生兌換見 CURIOS_ACCEPTANCE |
| 煉丹／配方 | cultivation-expanded-ui/content/system | 百草藥鋪／丹爐 | 原配方、境界、材料、製作品質與失敗規則 | player.cultivationSystem.alchemy、cultivation；保留舊 player.alchemy | 4 製作介面已接入；50 丹方／確認／回滾；原效果缺項另列 CRAFTING_ACCEPTANCE |
| 鍛造／器道 | cultivation-expanded-ui/content/system | 鐵匠鋪／鍛爐 | 原配方、境界、材料、製作品質與失敗規則 | player.cultivationSystem.forging/artifacts；保留舊 player.forging | 4 製作介面已接入；50 器方／成品記錄／回滾；穿戴與加成尚缺，見 CRAFTING_ACCEPTANCE |
| 修煉境界／道行 | openCultivationModal、cultivation-system | 修行選單／靜室 | 原境界、層次、道行規則 | player.cultivation | 5 已接入十八境道途／升層／道藏；見 CULTIVATION_ACCEPTANCE |
| 突破／渡劫／高階境界 | cultivation-system、post-immortal-realms、tribulation-modal | 修行／突破 | 原修為、材料、條件與成功率 | cultivation、既有突破資料 | 5 已接入原生試煉／續戰／單次結算；原高階境界保留 |
| 靈根／品質 | detectSpiritRoot、修行頁 | 角色／靈根 | 原生成與養成條件 | player.spiritRoot/spiritRootQuality | 5 介面與原升品已接入；靈根丹來源仍缺，見 DESTINY_ACCEPTANCE |
| 天干地支、時辰加成、命格取得及升級 | switchCultivationTab('tiangan')、getTimeCycleBonus、obtainMingge/upgradeMingge | 修行／天時命格 | 原時辰、MINGGE_DATA 及升級消耗 | player.mingge/minggeLevel | 5 時辰／初悟／升級已接入；原 special 效果仍缺，見 DESTINY_ACCEPTANCE |
| 功法 | cultivation-expanded-ui | 藏經閣／功法 | 原境界、點數、功法資格、主修選擇與篩選 | player.cultivationSystem.techniqueLevels/primaryTechniques/cultivationPoints；保留舊 techniques/cultivationPoints | 5 四十門研習／主修已接入；原效果與材料來源缺項見 TECHNIQUES_ACCEPTANCE |
| 悟道／道途 | cultivation-expanded-ui/content | 悟道臺 | 原點數、節點前置與道途規則 | player.cultivationSystem.enlightenment.points/learned；保留舊 player.enlightenment | 5 節點／道途操作已接入；原效果缺項見 ENLIGHTENMENT_ACCEPTANCE |
| 法寶 | craftTreasure／cultivation-expanded-ui/content | 法寶閣／陸鍛 | 原七式煉製、自動替換、材料與機率；原無獨立強化／卸下 | player.cultivationSystem.artifacts/forging、player.treasures/forging | 5 三欄／七式煉製已接入；擴充器物只讀；見 ARTIFACTS_ACCEPTANCE |
| 心魔及其事件 | heart-demon-ui/system/events | 心境臺／蘇青蘅 | 原打坐體力、清心丹材料、抗性與試煉懲罰 | player.heartDemon/ap/alchemy、player.cultivationSystem.alchemy | 5 試煉／淨心已接入；事件只讀、原效果缺項另列；見 HEART_ACCEPTANCE |
| 天賦 | openTalentsModal | 天賦命盤／秦朔 | 原迭代點、逐階成本及等級上限；無額外前置 | iteration.talents/availableIP | 5 十四天賦逐階升級已接入；見 BUILDS_ACCEPTANCE |
| 技能管理、重置卷軸 | skill-reset-modal、skill-reset-system | 角色／技能 | 原技能保留、重置物品與次數 | player.skills、inventory | 2 提前接入出生技能查看／靈籙重置；其餘技能成長依 5 驗收 |
| 主流派／共鳴 | build-ui/archetypes/runtime/resonance | 流派共鳴／秦朔 | 原來源與3／6／9點門檻、單一主修及戰鬥限制 | primaryArchetype/fiveElementStart | 5 四道主修／五行起手已接入；見 BUILDS_ACCEPTANCE |
| 隨從招募、上陣、養成 | openCompanionModal、pixel-companions | 行旅選單／旅伴 | 原取得、成長與分解要求；原資料未提供靈石招募價格 | companions | 6 提前接入同行／休息、名冊、戰鬥與離線成長、分解及九角色隔離；靈石招募待定價，見 COMPANIONS_ACCEPTANCE.md |
| 隨從裝備／五行裝備 | companion-modal、game2 隨從展示、pixel-companions | 旅伴／行裝庫 | 原槽位、套裝與強化規則 | companions.equipment/zodiacEquipment/ownedEquipment | 6 十二生肖 36 件隨從行裝已接入裝卸、升級、分解與三件效果；五行秘境玩家套裝及商人已依 7 接入，見 ELEMENTS_ACCEPTANCE |
| 靈獸、蛋、養成、進化 | openPetModal、hatchPetEgg、addPetExp、evolvePet、awakenPet、salvagePet、pixel-pets | 行旅選單／靈獸：獸苑、孵化巢、蛻變圖譜 | 原材料、等級、出戰、進化／覺醒與分解規則 | pets、materials、codex.pets | 6 提前接入三族十二形態、出戰／休息、孵化、進化／覺醒、分解、戰鬥與離線經驗；無既有手動餵食指令，見 PETS_ACCEPTANCE.md |
| 卡牌裝備、升級、融合、分解 | openCardModal、luxury-collections | 行旅選單／卡牌冊 | 原八槽、十品階、卡片與碎片要求 | cards | 6 提前接入；消耗確認、保存失敗回復及九角色隔離已驗證，見 CARDS_ACCEPTANCE.md |
| 修仙卡牌編隊、選卡、槽位與效果 | ensureCultivationCardState、handleCultivationDeckSlot、selectCultivationCardForSlot | 卡牌冊／修仙編隊 | isCultivationCardEligibleForSlot、原編隊限制 | cards.equipped/collection/shards/combat/stats | 6 提前接入八格編隊與六流派共鳴，保留舊 slot1/slot2 相容欄位；實際野外交戰已驗證主動卡冷卻 |
| 圖鑑及收集獎勵 | openCodexModal、claimMonsterReward、pixel-codex | 行旅選單／圖鑑 | 原發現、取得、擊殺里程碑與領取記錄 | codex、player、companions.shards、inventory | 6 一般圖鑑已接入五類收錄、十境 130 妖獸與 4 奇遇魔尊、里程碑領獎及九欄隔離；五行秘境專用圖鑑已依 7 接入，見 ELEMENTS_ACCEPTANCE，見 CODEX_ACCEPTANCE.md |
| 裝備／隨從／靈獸／卡牌展示 | game2 四個 DisplayModal | 對應分類／展示 | 原唯讀展示／當前裝備 | 讀取各對應資料域 | 角色裝備、卡牌編隊、旅伴及其行裝、靈獸出戰與持有形態已在對應新介面展示 |
| 每日任務及刷新 | openDailyQuestsModal/getQuestEligibility、pixel-daily | 行旅選單／每日委託 | 原每日重置、資格、刷新與領獎 | dailyQuests、player、titles | 6 已接入告示板、接取／更新／領獎、三件與五件加賞、跨日與九欄隔離；一般副本進度已接入；塔內進度待 7，見 DAILY_ACCEPTANCE.md |
| 成就 | achievements／既有進度觸發、pixel-honors | 行旅選單／成就紀錄 | 原累計條件 | achievements/stats/titles | 6 已接入 156 稱號目標、進度與領取，以及無盡征途自動成就歷史；兌換來源玩法仍待接入，見 HONORS_ACCEPTANCE.md |
| 稱號、欄位、系列套裝 | openTitlesModal/getUnlockedTitleSlotCount、pixel-honors | 行旅選單／稱號整備 | 原稱號資格、迭代次數及欄位 | titles/titleBonuses/player | 6 已接入領取、三欄指定／替換／卸下／主欄交換、十套系列與持有篩選、存檔失敗回復及九角色隔離，見 HONORS_ACCEPTANCE.md |
| 一般副本五種五難度 | challengeDungeon/startDungeonBattle/settleDungeonBattle、pixel-dungeons | 行旅選單／城內及野外入口／副本試煉臺 | 原等級、AP、dailyLimit；氣血需大於零 | dungeons.records、pixelBattle、activeEncounter、player.pendingEquipmentReturns | 7 已接入五處五階、原戰鬥／獎勵／首通、失敗退體力、滿包保留、讀檔續戰及收據，見 DUNGEONS_ACCEPTANCE.md |
| 時辰秘境 | challengeTimeCycleDungeon/settleTimeCycleDungeon、pixel-time-dungeons | 行旅選單／城內時辰入口／秘境試煉臺 | 原干支、AP、每日次數；氣血需大於零 | timeCycleDungeons、pixelBattle、activeEncounter、player.pendingEquipmentReturns | 7 已接入五種原挑戰、跨時辰續戰、結算收據與滿包保留；原排程僅甲子／戊辰自然開放，見 TIME_DUNGEONS_ACCEPTANCE.md |
| 五行七十五層 | challengeZodiacFloor/victory/defeat、pixel-elements | 行旅選單／五行入口／試煉臺 | 原星宿／樓層等級、AP；氣血需大於零 | zodiac.progress/shards、pixelBattle、activeEncounter | 7 已接入七十五層原挑戰、精華／圖鑑、續戰與收據；原獎勵欄位及提早返回缺項見 ELEMENTS_ACCEPTANCE.md |
| 五行商人、圖鑑、怪物詳情 | exchangeZodiacSet、ZODIAC_SETS、zodiacCodex、pixel-elements | 五行煉器師／秘境行商／妖獸圖鑑 | 原精華價格、每件限一次、通關收錄 | zodiac.shards/obtainedSets、zodiacCodex、inventory/equipment | 7 已接入五十件原兌換與七十五筆圖鑑／詳情、自動整備原子保存；見 ELEMENTS_ACCEPTANCE.md |
| 無盡塔／檢查點／結算 | startEndlessMode/showEndlessRewardWindow、pixel-tower | 行旅選單／塔門／塔內試煉臺 | 原 30 級、10 AP、每日一次、檢查點；氣血需大於零 | endlessMode、pixelBattle、activeEncounter、player.shardsByType | 7 已接入逐層挑戰、檢查點、原寶箱、20 層增益、50 層特殊獎勵及續戰收據，見 TOWER_ACCEPTANCE.md |
| 迭代與保留項目 | openIterationModal/confirmIteration | 修行／迭代 | getIterationRequirementStatus | iteration、pixelIteration、原保留及重置欄位 | 7 已接入原資格、重置預覽、原點數與保留、單次保存、回村及原生寶箱；見 ITERATION_ACCEPTANCE.md |
| 九職業故事／任務冊 | 新增；見故事架構 | 青禾村／青雲城 NPC、故事見聞錄 | 原區域資格；無額外系統鎖 | pixelStory.chapters/completed/claimed/mementos/dialogue | 3–8 已接入任務引擎、ch00／ch01／ch02／ch03／ch04／ch05／ch06／ch07／ch08／ch09／ch10 共 99 篇完整章節、跨圖調查、章節回看、單次紀念物及保存；99 章均已接入，便利功能與全功能收尾待辦，見 STORY_ACCEPTANCE.md、FOOTHILLS_ACCEPTANCE.md、CAVERN_ACCEPTANCE.md、FOREST_ACCEPTANCE.md、ABYSS_ACCEPTANCE.md、CELESTIAL_ACCEPTANCE.md、RUINS_ACCEPTANCE.md、STELLAR_ACCEPTANCE.md、COURT_ACCEPTANCE.md、HEAVENS_ACCEPTANCE.md 與 CHAOS_ACCEPTANCE.md |
| 日誌與篩選、清除 | filterLogs/clearBattleLog | 行旅日誌 | 原日誌分類 | 執行時日誌 | 8 標準日誌篩選／清除已接入；無盡塔獨立紀錄不在本頁，見 JOURNAL_ACCEPTANCE |
| 音效／視覺回饋 | audio-enhance、combat-vfx-*、ui-motion | 系統設定、互動回饋 | 原音效／狀態規則 | 沿用原設定來源 | 8 待整合，舊介面保留 |
| 操作說明／快捷鍵 | openHowToPlay、game3 keydown | 系統／說明 | 地圖攔截 A/S/E；選單／失焦停走 | 無新增資料 | 地圖控制 1 已接入；全功能說明 8 |
| HTTP 啟動與重複開啟 | tools/serve.py、start_server.bat | 原啟動器 8322 | 本專案 workspace 身分檢查 | 不涉及玩家存檔 | 既有保留，階段 1 回歸 |

## 防止遺漏動態子功能

下列子操作與上表同列驗收，不得只接上開窗按鈕：商店的 1／5／10／最大購買量與總價、背包快速出售／使用／裝備、靈獸孵蛋／覺醒／分解、隨從與五行裝備分解／強化／組合效果、稱號替換槽／主稱號／系列與持有篩選、卡牌融合選材、圖鑑擊殺里程碑領獎、副本再挑戰、無盡塔新開／檢查點續行／增益選擇／放棄／失敗與獎勵視窗。這些操作的原函式和行號保存在入口來源清單，各階段須驗證確認、取消及失敗處理。

`PHASE1_ENTRY_INVENTORY.json` 列出 index.html 的全部 modal、HTML/JS 內的內嵌事件處理器、addEventListener 與 onclick 指派位置，並附來源行號。45 個靜態視窗各自連結本表功能列；新增的名冊與生活 dialog 由 JS 動態建立，來源事件同列索引。功能資料由本表生成，不另維護第二份規則。事件擷取是來源索引，動態字串可能僅保留片段，應回到所記行號閱讀完整程式。它不代表每一事件都是獨立玩法，亦不代表已完成瀏覽器操作驗收。

盤點特別納入動態產生內容的 `game.js`、`game2.js`、`cultivation-expanded-ui.js`、`heart-demon-ui.js`、`build-ui.js`、`bag-enhance.js`、`luxury-collections.js` 與 `shard-overview.js`；各階段須再開啟所屬視窗核對其分頁、確認、取消、失敗及領獎子流程。

## 現存差異與已知問題

- 歷史 `tmp/test-shared-skill-save-migration.js` 仍要求原專案 darui_game_save，與本專案隔離鍵衝突；不為通過它而改回舊鍵。
- 九欄存檔、位置保存、六村民對話與基本生活為階段 2；階段 3 首批已接入野外單場交戰；一般副本、時辰、五行秘境、無盡塔及迭代已另批接入；九職業 ch00–ch10 與九個結局已接入，便利功能／全流程收尾及已知缺陷仍待辦。
- 階段 2 修復背包詳情持有舊物件、存檔整理後使用失效的問題；改依穩定 ID 取得目前物品，不改價格或藥效。
- 原生行囊接入使用、穿脫、比較與出售；強化、重鑄／鎖詞條及手動分解另已接入裝備工坊，沿用原函式與資料，見 WORKSHOP_ACCEPTANCE。
- 每日任務的兩項無盡塔樓層目標（endless_floors）原缺進度事件；無盡塔批次已修復，以本次實際通過樓層更新，領獎仍沿用每日委託頁。
- 原商店的背包擴充／每日重置在既有購買函式中有重複增加限購計數的缺陷；本批保留原結算，不默改限購規則，另待修復驗收。
- 未接入項目的本次證據限於程式入口盤點；尚未宣稱其所有舊流程沒有 bug。後續驗收發現缺陷應另列修復，不擅自調整價格／機率／解鎖數值。
- 使用者後續調整批次順序：卡牌冊、旅伴、靈獸、一般圖鑑及討伐獎勵、每日委託、成就與稱號已提前接入，裝備工坊（強化、重鑄、鎖詞條及分解）亦已接入，自動整備亦已接入，碎片商集亦已接入，奇物商人及套裝收藏亦已接入，煉丹與鍛造配方介面亦已接入（原效果缺項見 CRAFTING_ACCEPTANCE），修行境界與突破試煉亦已接入（CULTIVATION_ACCEPTANCE），靈根養成與天時命格亦已接入（DESTINY_ACCEPTANCE，原丹藥來源及 special 效果缺項另列），功法研習與主修管理亦已接入（TECHNIQUES_ACCEPTANCE，原效果與材料來源缺項另列），悟道節點與道途亦已接入（ENLIGHTENMENT_ACCEPTANCE，原效果缺項另列），法寶閣亦已接入（ARTIFACTS_ACCEPTANCE，擴充器物效果缺項另列），心境臺亦已接入（HEART_ACCEPTANCE，幻境只讀及原效果缺項另列），天賦命盤與流派共鳴亦已接入（BUILDS_ACCEPTANCE），一般副本亦已接入（DUNGEONS_ACCEPTANCE），時辰秘境亦已接入（TIME_DUNGEONS_ACCEPTANCE，原時序缺口另列），五行秘境／商人／圖鑑亦已接入（ELEMENTS_ACCEPTANCE，原獎勵欄位及升級缺口另列），無盡塔亦已接入（TOWER_ACCEPTANCE），迭代亦已接入（ITERATION_ACCEPTANCE），任務引擎與九線序章亦已接入（STORY_ACCEPTANCE），九線山麓篇亦已接入（FOOTHILLS_ACCEPTANCE），九線玄石洞窟篇亦已接入（CAVERN_ACCEPTANCE），九線赤霞古林篇亦已接入（FOREST_ACCEPTANCE），九線幽冥深淵篇亦已接入（ABYSS_ACCEPTANCE），九線蒼穹天域篇亦已接入（CELESTIAL_ACCEPTANCE），九線萬劫仙墟篇亦已接入（RUINS_ACCEPTANCE），九線星河古道篇亦已接入（STELLAR_ACCEPTANCE），九線太虛仙庭篇亦已接入（COURT_ACCEPTANCE），九線九霄神域篇亦已接入（HEAVENS_ACCEPTANCE），九線混沌界海與個人結局亦已接入（CHAOS_ACCEPTANCE）；99 章均已接入，補給設定已接入（SUPPLIES_ACCEPTANCE）；原生日誌篩選／清除已接入（JOURNAL_ACCEPTANCE）；下一批為完整操作說明，等待本批驗收；既有缺陷仍依各驗收文件列管。
- 旅伴批次修復休息清空所有行裝、羊行裝缺少三部位對應、未持有隨從仍能直接上陣的既有缺陷。舊檔羊行裝錯位可手動卸下再裝配，不自動搬移存檔。
- 靈獸批次修復原進化／覺醒函式在下一形態不存在時先扣材料的缺陷：改為先檢查目標，再按原數量扣除。原餵養任務計數由 addPetExp 推進，沒有獨立食物或手動餵養操作；本批不發明額外消耗。
- 圖鑑批次修復滿背包時裝備漏發卻標示領取、無效擊殺里程碑未驗證、物件格式旅伴同步失效、現行修仙卡牌未建立收錄的問題。稱號條件與獎勵數值未另改。
- 十二生肖原資料皆未提供 price，舊招募函式可能以 undefined 扣款；新介面不呼叫此路徑、不自行定價。靈石招募另列待修復，既有禮包及掉落保持。

- 成就與稱號批次修復妖獸稱號以名稱查新版圖鑑 ID 造成進度為零的問題；沿用既有名稱相容轉換，原擊殺門檻與加成不變。
