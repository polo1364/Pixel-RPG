(function(root){
'use strict';
const cues=[
 ["normal/class/guardian", "jadehammerjab", 0.56, 111],
 ["normal/class/berserker", "cinderhew", 0.56, 141],
 ["normal/class/shadow", "silkfangcross", 0.56, 154],
 ["normal/class/dao", "inkdartjab", 0.56, 19],
 ["normal/class/iron", "brassknucklejab", 0.56, 111],
 ["normal/class/sword", "starpointthrust", 0.56, 124],
 ["normal/class/chain", "rivetspear", 0.56, 51],
 ["normal/class/spirit", "irispearl", 0.56, 13],
 ["normal/class/cloud", "cirrusedge", 0.56, 49],
 ["normal/monster/azure-herb-hare", "herbhindkick", 0.56, 174],
 ["normal/monster/azure-moss-ape", "mossknock", 0.56, 137],
 ["normal/monster/azure-treasure-rat", "coinfangnip", 0.56, 181],
 ["normal/monster/azure-vine-sprite", "budvinewhip", 0.56, 12],
 ["normal/monster/azure-bandit-scout", "scoutbackcut", 0.56, 143],
 ["normal/monster/azure-bandit-archer", "reedshaft", 0.56, 6],
 ["normal/monster/azure-iron-wolf", "maneclamp", 0.56, 146, 0, -50],
 ["normal/monster/azure-spirit-borer", "veinroll", 0.56, 169, 8, -36],
 ["normal/monster/azure-cliff-guard", "cliffdrop", 0.56, 124, 4, -36],
 ["normal/monster/azure-blackwind-swordsman", "galeslice", 0.56, 131, 7, -58],
 ["normal/monster/azure-ancient-pine-spirit", "pineneedles", 0.56, 9, 8, -59],
 ["normal/monster/azure-blackwind-chief", "chiefchop", 0.56, 133, 1, -46],
 ["normal/monster/azure-greenhorn-king", "hornlift", 0.56, 124, 8, -49],
 ["normal/monster/blackstone-iron-beetle", "carapacepinch", 0.56, 173, 5, -41],
 ["normal/monster/blackstone-crystal-spider", "geodesilk", 0.56, 12, 2, -55],
 ["normal/monster/blackstone-shell-scorpion", "shellsting", 0.56, 115, 3, -59],
 ["normal/monster/blackstone-stone-wolf", "shaleclaw", 0.56, 152, 8, -47],
 ["normal/monster/blackstone-ore-golem", "orepunch", 0.56, 126, 6, -52],
 ["normal/monster/blackstone-echo-bat", "echowing", 0.56, 13, 7, -64],
 ["normal/monster/blackstone-obsidian-slime", "tarfling", 0.56, 65, 6, -28],
 ["normal/monster/blackstone-rune-construct", "runepalm", 0.56, 105, 0, -55],
 ["normal/monster/blackstone-fault-lizard", "shalespad", 0.56, 123, 4, -36],
 ["normal/monster/blackstone-magnet-golem", "lodestonepull", 0.56, 108, 5, -58],
 ["normal/monster/blackstone-cavern-warden", "wardenspear", 0.56, 103, 8, -56],
 ["normal/monster/blackstone-shell-king", "kingram", 0.56, 126, 6, -41],
 ["normal/monster/blackstone-vein-dragon", "veinridge", 0.56, 13, 0, -28],
 ["normal/monster/scarlet-flame-fox", "foxbrush", 0.56, 141, 1, -56],
 ["normal/monster/scarlet-vine-serpent", "thornfang", 0.56, 115, 8, -52],
 ["normal/monster/scarlet-forest-fire-spirit", "dawnwick", 0.56, 18, 3, -37],
 ["normal/monster/scarlet-striped-spider", "stripevenom", 0.56, 8, 2, -57],
 ["normal/monster/scarlet-ember-bird", "emberpinion", 0.56, 122, 6, -57],
 ["normal/monster/scarlet-tree-parasite", "rootmaw", 0.56, 29, 4, -32],
 ["normal/monster/scarlet-fireleaf-sprite", "petalwheel", 0.56, 13, 1, -61],
 ["normal/monster/scarlet-lava-lizard", "lavascute", 0.56, 110, 1, -45],
 ["normal/monster/scarlet-burning-python", "pyrelash", 0.56, 44, 6, -54],
 ["normal/monster/scarlet-redmist-treant", "mapleknock", 0.56, 61, 3, -61],
 ["normal/monster/scarlet-venomfire-priest", "venomcenser", 0.56, 104, 3, -36],
 ["normal/monster/scarlet-crimson-feather-marquis", "marquisquill", 0.56, 134, 1, -55],
 ["normal/monster/scarlet-burning-sky-vermilion", "sunbirdtalon", 0.56, 72, 6, -59],
 ["normal/monster/nether-ghostflame-wisp", "wispfingers", 0.56, 135, 8, -59],
 ["normal/monster/nether-rotted-skeleton", "ossifiedjab", 0.56, 159, 0, -53],
 ["normal/monster/nether-river-crow", "styxfan", 0.56, 115, 5, -36],
 ["normal/monster/nether-soul-eater-flame", "hungrymaw", 0.56, 52, 7, -61],
 ["normal/monster/nether-chain-bone-hound", "houndshackle", 0.56, 92, 2, -49],
 ["normal/monster/nether-yinsha-yaksha", "yakshaspur", 0.56, 137, 7, -50],
 ["normal/monster/nether-tomb-beetle", "tombburrow", 0.56, 136, 0, -35],
 ["normal/monster/nether-earth-corpse-general", "corpsepauldron", 0.56, 151, 2, -55],
 ["normal/monster/nether-soul-reaper", "ferrymanlamp", 0.56, 82, 7, -50],
 ["normal/monster/nether-bone-mage", "bonegrasp", 0.56, 9, 0, -38],
 ["normal/monster/nether-underworld-judge", "inkverdict", 0.56, 81, 8, -56],
 ["normal/monster/nether-soul-stealing-general", "warghostguard", 0.56, 111, 2, -53],
 ["normal/monster/nether-emperor-wraith", "wraithbrazier", 0.56, 32, 8, -46],
 ["normal/monster/celestial-cloud-wind-spirit", "cloudwhorl", 0.56, 56, 5, -56],
 ["normal/monster/celestial-thunder-falcon", "voltstoop", 0.56, 126, 5, -61],
 ["normal/monster/celestial-cloud-deer", "miststep", 0.56, 132, 0, -38],
 ["normal/monster/celestial-windblade-eagle", "galesickle", 0.56, 20, 8, -56],
 ["normal/monster/celestial-thunderhorn-beast", "thunderbridge", 0.56, 121, 7, -55],
 ["normal/monster/celestial-cloudstep-guard", "cloudbuckler", 0.56, 136, 0, -57],
 ["normal/monster/celestial-skywhale", "whalespout", 0.56, 12, 5, -32],
 ["normal/monster/celestial-starwind-skiff", "astralspindle", 0.56, 95, 6, -62],
 ["normal/monster/celestial-wind-elder", "elderpleats", 0.56, 43, 8, -52],
 ["normal/monster/celestial-storm-warbird", "stormperch", 0.56, 72, 7, -54],
 ["normal/monster/celestial-golden-patrol", "patrolhalberd", 0.56, 110, 6, -51],
 ["normal/monster/celestial-thunder-patrol-general", "forkedvolley", 0.56, 103, 5, -58],
 ["normal/monster/celestial-sky-kunpeng", "skyplumes", 0.56, 50, 5, -57],
 ["normal/monster/tribulation-ember", "cinderheart", 0.56, 126, 1, -50],
 ["normal/monster/tribulation-sand-puppet", "sandknuckles", 0.56, 123, 6, -55],
 ["normal/monster/tribulation-stela-wisp", "brokenstele", 0.56, 38, 8, -50],
 ["normal/monster/tribulation-lightning-shard", "shardrelay", 0.56, 21, 2, -57],
 ["normal/monster/tribulation-broken-immortal-arm", "sunderedjade", 0.56, 58, 8, -58],
 ["normal/monster/tribulation-ash-golem", "ashstomp", 0.56, 121, 4, -28],
 ["normal/monster/tribulation-fallen-immortal-wisp", "palesleeve", 0.56, 99, 7, -60],
 ["normal/monster/tribulation-lightning-stone-beast", "voltmace", 0.56, 112, 2, -47],
 ["normal/monster/tribulation-eternal-flame", "kalpabraid", 0.56, 21, 1, -56],
 ["normal/monster/tribulation-ruin-foreman", "ruinstamp", 0.56, 116, 6, -38],
 ["normal/monster/tribulation-fallen-immortal", "exileflash", 0.56, 102, 1, -56],
 ["normal/monster/tribulation-fire-war-puppet", "moltenbroad", 0.56, 119, 1, -41],
 ["normal/monster/tribulation-ancient-venerable", "venerablesun", 0.56, 47, 0, -33],
 ["normal/monster/stellar-sand-beast", "stardustbrush", 0.56, 124, 7, -57],
 ["normal/monster/stellar-void-worm", "voidmolting", 0.56, 17, 5, -41],
 ["normal/monster/stellar-orbit-guard", "orbitlance", 0.56, 92, 5, -55],
 ["normal/monster/stellar-galaxy-whale", "milkyfluke", 0.56, 22, 7, -56],
 ["normal/monster/stellar-meteor-hound", "comethound", 0.56, 144, 6, -46],
 ["normal/monster/stellar-rift-walker", "riftseam", 0.56, 27, 2, -56],
 ["normal/monster/stellar-stardust-puppet", "cosmicpiston", 0.56, 70, 5, -55],
 ["normal/monster/stellar-void-raven", "raveneclipse", 0.56, 59, 7, -62],
 ["normal/monster/stellar-gate-general", "gatepike", 0.56, 91, 0, -60],
 ["normal/monster/stellar-void-raider", "raiderhooks", 0.56, 119, 2, -57],
 ["normal/monster/stellar-xuanji-beast", "dipperantler", 0.56, 83, 6, -58],
 ["normal/monster/stellar-ferryman", "ferryoar", 0.56, 81, 5, -40],
 ["normal/monster/stellar-star-devourer", "sunmaw", 0.56, 98, 6, -56],
 ["normal/monster/void-court-remnant-soldier", "frayedlunge", 0.56, 113, 0, -58],
 ["normal/monster/void-court-runaway-sword", "waywardsword", 0.56, 62, 8, -61],
 ["normal/monster/void-court-jade-puppet", "jadestairs", 0.56, 80, 8, -28],
 ["normal/monster/void-court-heaven-patrol", "cloudpavise", 0.56, 124, 0, -56],
 ["normal/monster/void-court-treasure-fragment", "treasurebi", 0.56, 21, 8, -56],
 ["normal/monster/void-court-cloud-sword-attendant", "cloudcourtfoil", 0.56, 115, 8, -57],
 ["normal/monster/void-court-law-guard", "lawstaffseal", 0.56, 24, 0, -55],
 ["normal/monster/void-court-relic-attendant", "relicsalver", 0.56, 26, 8, -56],
 ["normal/monster/void-court-sky-general", "vaultbreaker", 0.56, 122, 6, -40],
 ["normal/monster/void-court-chaotic-furnace", "pillmisfire", 0.56, 17, 1, -50],
 ["normal/monster/void-court-law-enforcer", "edictredline", 0.56, 86, 1, -62],
 ["normal/monster/void-court-boundary-general", "boundarybars", 0.56, 88, 6, -45],
 ["normal/monster/void-court-relic-emperor", "imperialtassel", 0.56, 48, 0, -56],
 ["normal/monster/nine-heavens-divine-soldier", "nimbusjab", 0.56, 113, 5, -49],
 ["normal/monster/nine-heavens-thunder-drake", "drakespark", 0.56, 56, 5, -59],
 ["normal/monster/nine-heavens-law-light", "axiomprism", 0.56, 22, 0, -62],
 ["normal/monster/nine-heavens-divine-tortoise", "tortoiseridge", 0.56, 76, 8, -33],
 ["normal/monster/nine-heavens-punishment-spear", "verdictbolt", 0.56, 14, 5, -42],
 ["normal/monster/nine-heavens-feather-guard", "pinionguard", 0.56, 104, 6, -56],
 ["normal/monster/nine-heavens-cloud-dragon-envoy", "mistwyrm", 0.56, 26, 8, -56],
 ["normal/monster/nine-heavens-rune-puppet", "runemallet", 0.56, 120, 0, -51],
 ["normal/monster/nine-heavens-law-executor", "lawbalance", 0.56, 42, 8, -58],
 ["normal/monster/nine-heavens-golden-dragon-general", "gildedsabre", 0.56, 108, 6, -57],
 ["normal/monster/nine-heavens-punishment-avatar", "punishbrand", 0.56, 99, 6, -53],
 ["normal/monster/nine-heavens-divine-guard", "guardianquoit", 0.56, 63, 0, -56],
 ["normal/monster/nine-heavens-responsive-dragon", "yingrain", 0.56, 29, 5, -61],
 ["normal/monster/chaos-young-beast", "cubpounce", 0.56, 152, 2, -43],
 ["normal/monster/chaos-outer-spirit", "outergaze", 0.56, 41, 2, -59],
 ["normal/monster/chaos-ancient-shadow", "godshards", 0.56, 32, 7, -59],
 ["normal/monster/chaos-seaeye-squid", "abysscurl", 0.56, 47, 7, -37],
 ["normal/monster/chaos-faceless-traveler", "blankveil", 0.56, 93, 7, -51],
 ["normal/monster/chaos-mist-demon", "miasmaspiral", 0.56, 57, 8, -56],
 ["normal/monster/chaos-rift-parasite", "riftbarb", 0.56, 108, 2, -57],
 ["normal/monster/chaos-ancient-remains", "fossilcage", 0.56, 84, 4, -44],
 ["normal/monster/chaos-evil-god-scion", "scioncrown", 0.56, 33, 2, -60],
 ["normal/monster/chaos-tide-lord", "tidefork", 0.56, 86, 8, -51],
 ["normal/monster/chaos-ancient-warframe", "relicauger", 0.56, 110, 6, -54],
 ["normal/monster/chaos-sea-tombkeeper", "tombwick", 0.56, 38, 2, -52],
 ["normal/monster/chaos-progenitor-dragon", "chaoswing", 0.56, 56, 7, -63],
 ["normal/monster/小靈蟲", "silkfilament", 0.56, 98, 8, -36],
 ["normal/monster/尋寶鼠", "jadesling", 0.56, 45, 0, -35],
 ["normal/monster/洞中蝙蝠", "cavefold", 0.56, 128, 8, -59],
 ["normal/monster/山野小妖", "wildwisp", 0.56, 48, 8, -56],
 ["normal/monster/山賊嘍囉", "banditpommel", 0.56, 142, 6, -55],
 ["normal/monster/流寇箭手", "loftarrows", 0.56, 17, 0, -46],
 ["normal/monster/野狼", "wolfsnap", 0.56, 151, 4, -46],
 ["normal/monster/鐵甲蟲", "ironstilts", 0.56, 130, 6, -38],
 ["normal/monster/玄鐵甲蟲", "obsidianscutum", 0.56, 77, 5, -56],
 ["normal/monster/妖狼", "phantompelt", 0.56, 58, 8, -43],
 ["normal/monster/影殺刺客", "umbraflip", 0.56, 63, 2, -58],
 ["normal/monster/火靈學徒", "wickflick", 0.56, 31, 1, -54],
 ["normal/monster/石傀儡", "cairnram", 0.56, 121, 4, -54],
 ["normal/monster/骷髏兵", "ribshiv", 0.56, 137, 0, -54],
 ["normal/monster/重甲妖兵", "pauldrush", 0.56, 139, 6, -59],
 ["normal/monster/迷霧箭手", "fogfletch", 0.56, 20, 8, -56],
 ["normal/monster/黑風妖狼", "galepaw", 0.56, 97, 7, -37],
 ["normal/monster/暗影殺手", "gloamshear", 0.56, 121, 2, -54],
 ["normal/monster/骨靈法師", "ossuaryspark", 0.56, 29, 2, -61],
 ["normal/monster/深淵巨蝠", "abyssshriek", 0.56, 50, 7, -56],
 ["normal/monster/岩甲魔蟹", "cragclamp", 0.56, 119, 4, -42],
 ["normal/monster/強弩盜匪", "rackbolt", 0.56, 19, 6, -55],
 ["normal/monster/土石巨人", "clodheave", 0.56, 89, 4, -33],
 ["normal/monster/亡靈射手", "spectralbow", 0.56, 21, 8, -52],
 ["normal/monster/地獄魔犬", "hellbrand", 0.56, 136, 1, -33],
 ["normal/monster/鬼影刺客", "wraithstiletto", 0.56, 77, 2, -58],
 ["normal/monster/幽冥骷髏", "gravegrasp", 0.56, 64, 0, -45],
 ["normal/monster/熔岩巨魔", "calderafall", 0.56, 106, 1, -46],
 ["normal/monster/雷電魔蜥", "voltlick", 0.56, 64, 5, -42],
 ["normal/monster/幻影弓手", "miragefletch", 0.56, 21, 7, -55],
 ["normal/monster/暗黑法師", "eclipsemote", 0.56, 22, 2, -57],
 ["normal/monster/寒冰魔靈", "rimebloom", 0.56, 42, 8, -51],
 ["normal/monster/雷電追蹤者", "seekarc", 0.56, 34, 6, -50],
 ["normal/monster/靈石守護者", "jadeward", 0.56, 39, 8, -56],
 ["normal/monster/烈焰狂徒", "cinderfalchion", 0.56, 131, 1, -52],
 ["normal/monster/星光劍客", "asterfoil", 0.56, 111, 5, -55],
 ["normal/monster/風暴行者", "galepleat", 0.56, 29, 0, -40],
 ["normal/monster/火靈君主", "regalspear", 0.56, 32, 1, -40],
 ["normal/monster/暗影劍仙", "inkretinue", 0.56, 48, 2, -54],
 ["normal/monster/石靈守衛", "bastionslab", 0.56, 105, 6, -46],
 ["normal/monster/虛空行刑者", "riftcleaver", 0.56, 84, 2, -53],
 ["normal/monster/雷霆執法者", "verdictscale", 0.56, 32, 5, -49],
 ["normal/monster/星界法師", "orbitrune", 0.56, 24, 2, -55],
 ["normal/monster/暗夜妖王", "duskprong", 0.56, 112, 7, -57],
 ["normal/monster/煉獄魔君", "brimring", 0.56, 48, 1, -50],
 ["normal/monster/雷電魔王", "stormauger", 0.56, 97, 6, -53],
 ["normal/monster/死神使者", "palesickle", 0.56, 122, 0, -53],
 ["normal/monster/寒冰魔君", "frosttrine", 0.56, 51, 8, -38],
 ["normal/monster/守山靈獸", "peakantler", 0.56, 126, 0, -47],
 ["normal/monster/洞府守護者", "cavernkey", 0.56, 35, 6, -51],
 ["normal/monster/秘境之主", "pearlpass", 0.56, 26, 6, -55],
 ["normal/monster/深淵魔尊", "trenchmaw", 0.56, 48, 2, -42],
 ["normal/monster/狂暴魔尊", "wrathrake", 0.56, 137, 1, -53],
 ["normal/monster/虛空魔靈", "phasepounce", 0.56, 38, 2, -41],
 ["normal/monster/永恆石靈", "aeonshard", 0.56, 31, 5, -53],
 ["normal/monster/不滅魔尊", "deathlesspair", 0.56, 77, 6, -54],
 ["normal/monster/靈魂殘影", "lanternsoul", 0.56, 42, 8, -62],
 ["normal/monster/怨念殘影", "grudgefetter", 0.56, 68, 0, -51],
 ["normal/monster/憤怒殘影", "ireknuckle", 0.56, 130, 8, -52],
 ["normal/monster/恐懼殘影", "dreadveil", 0.56, 49, 7, -69],
 ["normal/monster/絕望殘影", "mournpetal", 0.56, 25, 2, -51],
 ["normal/monster/貪婪的寶箱怪", "mimiclick", 0.56, 68, 4, -39],
 ["normal/monster/黃金寶箱怪王", "regalmint", 0.56, 40, 6, -53],
 ["normal/monster/白金寶箱巨獸", "platinumtusk", 0.56, 144, 5, -43],
 ["normal/monster/鑽石寶箱主宰", "prismvault", 0.56, 24, 8, -50],
 ["normal/monster/神話寶箱神", "seraphplume", 0.56, 44, 6, -52],
 ["normal/monster/遠古魔像", "mossroll", 0.56, 47, 0, -33],
 ["normal/monster/符文魔像", "runespindle", 0.56, 81, 8, -51],
 ["normal/monster/泰坦魔像", "titanmaul", 0.56, 101, 4, -37],
 ["normal/monster/聖殿守護神", "sanctlance", 0.56, 110, 6, -56],
 ["normal/monster/創世泰坦", "genesisdawn", 0.56, 30, 6, -49],
 ["normal/monster/烈焰精靈", "hearthlotus", 0.56, 46, 1, -40],
 ["normal/monster/洪流精靈", "torrentkoi", 0.56, 36, 5, -44],
 ["normal/monster/颶風精靈", "cycloneeye", 0.56, 42, 8, -54],
 ["normal/monster/大地精靈王", "thronepeak", 0.56, 66, 4, -41],
 ["normal/monster/乙太元素神", "aetherbraid", 0.56, 22, 2, -57],
 ["normal/monster/暗影魔尊", "shadefeint", 0.56, 122, 2, -57],
 ["normal/monster/死亡魔尊", "knellsweep", 0.56, 112, 7, -52],
 ["normal/monster/墮天魔尊", "fallenpinion", 0.56, 66, 4, -54],
 ["normal/monster/毀滅魔尊", "ruinmorning", 0.56, 104, 1, -39],
 ["normal/monster/終焉魔尊", "lastmeridian", 0.56, 40, 2, -56],
 ["normal/monster/金行妖獸", "quillplate", 0.56, 59, 6, -49],
 ["normal/monster/金行妖王", "tigerlash", 0.56, 112, 0, -51],
 ["normal/monster/金行魔尊", "gildedhew", 0.56, 101, 6, -55],
 ["normal/monster/金行守護者", "wardriposte", 0.56, 121, 6, -51],
 ["normal/monster/木行妖獸", "briarhart", 0.56, 87, 0, -47],
 ["normal/monster/木行妖王", "rootbraid", 0.56, 72, 0, -42],
 ["normal/monster/木行魔尊", "orchidwand", 0.56, 39, 0, -55],
 ["normal/monster/木行守護者", "cedargrain", 0.56, 130, 0, -52],
 ["normal/monster/水行妖獸", "foamkit", 0.56, 27, 8, -52],
 ["normal/monster/水行妖王", "tidalwhisker", 0.56, 66, 5, -49],
 ["normal/monster/水行魔尊", "tridentlift", 0.56, 106, 5, -51],
 ["normal/monster/水行守護者", "ebbaxe", 0.56, 92, 8, -58],
 ["normal/monster/火行妖獸", "cinderfangs", 0.56, 142, 1, -42],
 ["normal/monster/火行妖王", "roarcrest", 0.56, 52, 1, -57],
 ["normal/monster/火行魔尊", "slagcrescent", 0.56, 119, 1, -53],
 ["normal/monster/火行守護者", "sunspark", 0.56, 66, 6, -53],
 ["normal/monster/土行妖獸", "furrowtusk", 0.56, 139, 4, -35],
 ["normal/monster/土行妖王", "bearstrike", 0.56, 122, 4, -37],
 ["normal/monster/土行魔尊", "stratamallet", 0.56, 103, 4, -48],
 ["normal/monster/土行守護者", "megalithgate", 0.56, 61, 4, -43],
 ["normal/pet/drake_hatchling", "drakelingpuff", 0.56, 0, 1, -51],
 ["normal/pet/wyvern", "wyvernscull", 0.56, 0, 4, -51],
 ["normal/pet/elder_dragon", "azurecoiling", 0.56, 0, 5, -51],
 ["normal/pet/dragon_god", "regentorb", 0.56, 0, 6, -51],
 ["normal/pet/scout_drone", "sentryiris", 0.56, 0, 0, -51],
 ["normal/pet/assault_mech", "jadebracer", 0.56, 0, 6, -51],
 ["normal/pet/fortress_golem", "keepbell", 0.56, 0, 0, -51],
 ["normal/pet/genesis_core", "cosmicloom", 0.56, 0, 8, -51],
 ["normal/pet/void_gazer", "voidpupil", 0.56, 0, 2, -51],
 ["normal/pet/shadow_stalker", "stalkerstep", 0.56, 0, 7, -51],
 ["normal/pet/abyss_lord", "abyssretinue", 0.56, 0, 2, -51],
 ["normal/pet/chaos_singularity", "eventfold", 0.56, 0, 2, -51]
];
const routes=new Map(cues.map(([key,name,impact,reach],index)=>[key,{
 index,reach,hit:key.startsWith('normal/pet/')?impact:.18,sound:'dungeon_'+name,trim:1,segment:[key.startsWith('normal/pet/')?0:impact-.18,1],paint
}]));
const palette=[
 ['#fffada','#fade79','#21454c'],['#fff3ac','#ff703b','#a82926'],['#fff3ff','#b183f9','#422455'],
 ['#fffccf','#ff9964','#155657'],['#fff4bf','#ffa360','#573b3b'],['#f2ffff','#86f3ff','#23417e'],
 ['#fff4c4','#ffbf57','#5e3747'],['#fff8e4','#a7a1ff','#442875'],['#f3fffe','#82e9ff','#236665']
];
function paint(c,id,elapsed,front,arena){
 if(root.PixelForge?.petNormal?.(c,id,elapsed,front,arena))return; // 像素版寵物普攻
 const pet=cues[id][0].startsWith('normal/pet/');
 const a=elapsed-(pet?cues[id][2]:.18),t=a+cues[id][2],S=root.PixelSpiritArt.smoothStep;
 if(!front||a<-.4||a>.46)return;
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI;
 const alpha=S((a+.4)/.13)*(1-S((a-.14)/.32)),flash=exp(-abs(a)*14);
 const [light,ink,deep]=palette[cues[id][4]??(id<9?id:[8,4,6,3,1,5][id-9])];
 const white='#fff9db';
 function at(x,y,r,s,fn){
  c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore();
 }
 function fade(k,fn){
  if(k<=0)return;
  c.save();c.globalAlpha*=min(1,k);fn();c.restore();
 }
 function pair(fn){
  for(const side of [-1,1]){c.save();c.scale(side,1);fn(side);c.restore()}
 }
 function path(d,fill,col,w=1){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(col){c.strokeStyle=col;c.lineWidth=w;c.stroke(p)}
 }
 function oval(x,y,w,h,fill,col,l=1,r=0){
  c.beginPath();c.ellipse(x,y,w,h,r,0,T);
  if(fill){c.fillStyle=fill;c.fill()}
  if(col){c.lineWidth=l;c.strokeStyle=col;c.stroke()}
 }
 function mist(x,y,r,color){
  if(r<.1)return;
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 function wash(y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
 }
 // Trace the outer edge twice in opposite directions with a tapered width.
 function brush(curve,w,color,from=0,to=1,n=23){
  if(to-from<.001||w<.03)return;
  c.beginPath();
  for(const sign of [-1,1])for(let i=0;i<=n;i++){
   const u=sign<0?i/n:1-i/n,v=from+(to-from)*u;
   const [x,y]=curve(v),[X,H]=curve(v+.001);
   const k=sign*w*sin(PI*u)**.8/(Math.hypot(X-x,H-y)||1);
   c.lineTo(x-(H-y)*k,y+(X-x)*k);
  }
  c.fillStyle=color;c.fill();
 }
 function silk(curve,w,from=0,to=1,col=ink){
  brush(curve,w*1.8,col+'46',from,to);
  brush(curve,w,col,from,to);
  brush(curve,w*.42,light,from,to);
  brush(curve,w*.16,white,from,to);
 }
 function spark(x,y,r,s,color=white){
  at(x,y,r,s,()=>path('M0 -10L1 -1L5 0L1 1L0 10L-1 1L-5 0L-1 -1Z',color));
 }
 function spray(x,y,r,n,clock=a+.15,col=light){
  const v=S(clock/.65);
  if(v<=0||v>=1)return;
  fade(1-v,()=>{
   for(let j=0;j<n;j++){
    const b=j*2.4,L=r*(.5+.48*sin(7.51*j))*v;
    spark(x+L*cos(b),y+L*sin(b)*.76+26*v*v,b+1.57,.23+j%4*.19,j%3?col:white);
   }
  });
 }
 function ripple(x,y,r,w=1,col=light){
  oval(x,y,r,r*.21,null,col,w);
  brush(u=>[x+r*cos(PI*u),y+r*.21*sin(PI*u)],w*1.45,white);
 }
 c.save();c.lineJoin='round';c.lineCap='round';c.globalAlpha=alpha;
 const gold='#ffda87',steel='#192438',ruby='#ff5b38';
 // Work in the attacker's facing direction, with the origin at the contact point.
 c.translate(arena.tx+(pet?-10:id<9?-16:16),arena.ty+(cues[id][5]??(id===9||id===11?-34:-52)));if(!pet&&id>=9)c.scale(-1,1);
 const p=S((a+.29)/.3),drift=S(a/.21),x=-143*(1-p)+drift*11;
 const fadeHit=1-S((a-.045)/.2);
 function nick(x,y,r,size,col=light){
  at(x,y,r,size,()=>path('M-19 0L-3 -3L0 -17L3 -3L22 0L3 3L0 15L-4 3Z',white,col,1));
 }
 function steelEdge(d){path(d, wash(-33,62,white,ink,deep,steel),light,1.4)}
 function slash(f,w,progress,col=ink){
  silk(f,w,max(0,progress-.8),progress,col);
 }
 if(a>=0){
  mist(0,0,36*flash,ink+'bb');
  spray(0,0,44,6,a+.045,light);
 }
 if(id>=240){paintPet(id-240);c.restore();return;}
 function paintPet(id){
 fade(fadeHit,()=>{
  const jade='#5bffca',q=S((a+.16)/.19);
  const blue='#24477b',violet='#523682',cyan='#64edff',night='#14233c';
  const jadeBlue='#45dfcf',coal='#311b29';
  const bone='#ffe4bb',plum='#421b55',sea='#317c9c';
  const flight=S((a+.198)/.198),tip=-168*(1-flight)+drift*18;
  if(id===0){
   const arc=u=>[-189+189*u,-11-25*sin(PI*u)];
   silk(arc,5,max(0,p-.56),p);
   at(...arc(p),.35*p,1,()=>{
    mist(0,0,36,'#ff6318bb');
    path('M-65 -23Q-46 -6 -36 -11L-43 -25Q-18 -6 -9 -15Q17 -14 16 2Q13 28 -26 13L-50 16L-32 6Q-53 3 -65 -23Z',wash(-19,41,ruby,gold,ruby),gold);
    path('M-28 -6Q12 -8 9 2Q7 13 -28 6L-13 3Z',light);
    for(let j=-1;j<2;j++)nick(8+26*drift,j*(9+19*drift),a,.35+drift*.22,gold);
   });
  }else if(id===1){
   for(const k of [-1,1]){
    const r=S((a+.282-.036*k)/.25);
    at(-174+176*r,k*12*sin(PI*r),-k*.64*(1-r),1,()=>{
     c.scale(1,k);
     path('M-86 0Q-52 -11 -37 -47L-4 -59Q-19 -37 -7 -27Q-27 -19 0 1Q-30 -9 -40 -26Q-49 -5 -86 0Z',wash(-60,60,coal,ruby,'#ffb54966'),gold,1.5);
     path('M-4 -59Q-27 -42 -40 -26L-7 -27M-40 -26Q-41 -3 0 1',null,light,1.3);
     silk(u=>[-117+125*u,-22*sin(PI*u)],2.5,0,1,gold);
    });
   }
  }else if(id===2){
   const spine=u=>[-179+177*u,5-34*sin(u*PI*2.6-.43)*sin(PI*u)-21*u];
   for(let j=0;j<18;j++){
    const u=j/18*p;
    at(...spine(u),.37*sin(6*u),.25+.7*u,()=>{
     oval(0,0,15,14,sea,gold,1.5);
     path('M-8 -8L-18 -25L2 -13L10 -8L0 1Z',blue,cyan);
    });
   }
   at(...spine(p),-.3+.55*p,1,()=>{
    path('M-41 -22L-16 -19L-33 -39L-6 -26L3 -42L9 -21L24 -8L34 -6L26 3L8 0L18 13L-22 7L-37 21L-29 -3Z',deep,light,1.6);
    path('M-14 -17L5 -8L-8 -7M-27 -13L-42 -32L-23 -20L-27 -37L-8 -17',gold,light);
    silk(u=>[20-71*u,5+11*sin(8*u)],1.7,0,1,gold);
    fade(q,()=>path('M5 -37L19 -18L8 -21L24 8L15 7L12 44L3 0L14 1L0 -22Z',cyan,white,1.5));
   });
   for(let j=0;j<8;j++)nick(...spine(j*p/8),a,.33);
  }else if(id===3){
   at(-161+156*p,-61*sin(PI*p),0,1,()=>{
    pair(()=>at(16,0,.18-.33*p,1,()=>{
     path('M0 27Q25 7 17 -29L32 -48L30 -30L47 -41L25 -12L39 -16L24 -3Q19 23 0 27Z',wash(-48,72,white,gold,deep),gold);
     path('M4 21Q24 21 42 14Q25 -1 34 -7Q49 -25 55 1L44 0',null,light,2);
    }));
    mist(0,0,42,'#ffeb6aaa');
    oval(0,0,22,22,wash(-22,42,white,gold,'#9c491c'),light,2);
    path('M-17 4Q-3 -17 10 -5Q18 7 0 9Q-9 1 0 -2',null,white,2);
    nick(8,-13,0,.62);
   });
   fade(q,()=>ripple(0,22,73*(.5+drift),2,gold));
  }else if(id===4){
   for(let j=0;j<3;j++)at(-149+j*56,(j%2?1:-1)*34*(1-p),0,1,()=>{
    c.scale(.47,1);
    oval(0,0,29-j*4,29-j*4,'#083e4355',gold,2.5);
    if(!j)for(let k=0;k<7;k++)at(0,0,k*T/7+2*p,1,()=>path('M0 -28L19 -19L7 -7L-11 -13Z',deep,gold));
    else pair(()=>path('M-32 0H-16',null,jade,3));
   });
   const fire=S((a+.126)/.124);
   silk(u=>[-178+181*u,0],4.5,0,fire,jade);
   nick(-178+181*fire,0,0,.87,jade);
  }else if(id===5){
   for(const k of [-1,1]){
    const r=S((a+.32-.119*(k+1)/2)/.197);
    const back=k===-1?S((a+.125)/.15):0;
    at(-200+85*r-56*back,k*20,k*(.28-.45*r)-(k===1?.65*drift:0),1,()=>{
     path('M-22 -10L23 -16L42 -9V9L23 16L-22 10Z',wash(-16,32,gold,night,deep),gold,1.6);
     for(let j=0;j<3;j++)path('M'+(j*11)+' -12l6 24',null,gold,2.5);
     at(63*(r-1),0,0,1,()=>path('M37 -7L82 -9L129 0L82 9L37 6L46 0Z',wash(-10,21,white,jade,deep),gold,1.8));
     nick(32,0,.7,.53,jade);
    });
   }
  }else if(id===6){
   at(-86,-8,.14*sin(25*a)*q,.6+.4*p,()=>{
    path('M-10 -38Q-30 -66 0 -56Q30 -66 10 -38Z',night,gold,2);
    path('M-38 -18L0 -47L38 -18L15 -17L23 -14Q21 13 39 29Q0 39 -39 29Q-21 13 -23 -14L-17 -17Z',wash(-32,66,deep,'#92713c',deep),gold,2);
    path('M-30 -18H30M-30 21H30M-22 -10H22M0 -10L12 4L0 17L-12 4Z',null,gold,1.7);
    oval(0,31,7,7,gold);
    at(-94+57*p,1,0,1,()=>path('M-24 -6H0V-10H15V10H0V6H-24Z',coal,gold));
   });
   for(let j=0;j<3;j++){
    const r=S((a+.17-j*.047)/.196);
    if(r)oval(-59+69*r,0,5+7*r,12+32*r,null,j===1?jade:gold,2);
   }
  }else if(id===7){
   at(-143+136*p,0,a*3,.48+.52*p,()=>{
    for(let j=0;j<8;j++)at(0,0,j*PI/4,1,()=>{
     for(let k=0;k<3;k++)at(0,-31-5*k,0,1,()=>{
      path(j&(1<<k)?'M-10 0H10':'M-10 0H-2M2 0H10',null,k===0?jade:gold,2.8);
     });
    });
    oval(0,0,24,24,night,gold,1.6);
    path('M0 -24A24 24 0 0 1 0 24A12 12 0 0 1 0 0A12 12 0 0 0 0 -24',light);
    oval(0,-12,4,4,jade);oval(0,12,4,4,night);
   });
  }else if(id===8){
   const open=S((a+.36)/.17);
   at(-4,-55,0,open+.01,()=>{
    c.save();c.scale(1,.2+.8*open);
    path('M-52 0Q-3 -48 52 0Q-3 46 -52 0Z',wash(-21,42,night,violet,night),gold,2);
    oval(0,0,19,21,plum,ink,2);
    oval(0,0,13-11*q,19,white,ink,2);
    for(const k of [-1,1])at(k*35,-5,k*.6,1,()=>path('M-8 -7L0 -30L8 -7Z',plum,gold));
    c.restore();
   });
   fade(q,()=>{silk(u=>[-4,82*u-35],7,0,q);nick(-4,82*q-35,0,.78)});
  }else if(id===9){
   at(-179+165*p,18-38*sin(PI*p),.21*p,1,()=>{
    path('M-105 -9Q-62 -33 -49 -16L-25 -10L-18 -29L-7 -15L5 -29L9 -10L22 -5L14 3L0 2L-9 9L19 18L-17 19L-43 6L-79 15L-55 -2Q-71 -19 -105 -9Z',night,ink,1.5);
    path('M-3 -9L11 -5L3 -3ZM-55 -11L-22 -5L-36 0Z',ink,white);
    path('M-49 -13L-28 -7L-37 -3L-15 3L-29 8L-44 -3Z',violet,ink);
    for(let j=0;j<3;j++)path('M'+(j*6)+' 14l6 10l1 -7Z',white);
    silk(u=>[-53-58*u,-7-12*sin(6*u)],3);
   });
   for(let j=0;j<3;j++)silk(u=>[-24+j*13+32*u-25*u*u,37-84*u],3,0,q);
  }else if(id===10){
   for(let j=0;j<4;j++){
    const r=S((a+.413-j*.087)/.154);
    const soul=u=>[-208+j*8+(208-j*8)*u,11-j*13-(29+j*4)*sin(u*PI)+u*(j*12-17)];
    fade(1-S((a+.23-j*.087)/.16),()=>{
     silk(soul,5,max(0,r-.53),r);
     at(...soul(r),.45,1,()=>{
      mist(0,0,24,'#c37dffa9');
      path('M-24 -16Q-3 -9 4 -13Q24 -6 8 10Q-9 16 -24 -16Z',plum,ink,1.8);
      oval(2,-2,3,4,white);oval(10,-2,2,4,white);
     });
    });
   }
  }else if(id===11){
   const pinch=1-.94*S((a+.134)/.092);
   at(-76+74*p,0,-.42,pinch,()=>{
    mist(0,0,73,'#9424ddac');
    for(let j=0;j<3;j++){
     const disc=u=>[(81-56*u)*cos(T*u+12*a+j*2.1),(30-18*u)*sin(T*u+12*a+j*2.1)];
     silk(disc,4,0,1,j?ink:gold);
     for(let k=0;k<6;k++)nick(...disc(k/6),.5,.28);
    }
    oval(0,0,24,24,'#070313',ink,2);
    path('M-65 -9Q28 39 71 -12Q41 28 -65 -9Z',light,gold);
   });
   fade(S(a/.034),()=>{mist(0,0,47*flash,'#efe4ffbb');nick(0,0,a*3,2.3);nick(0,0,-a*4+.77,1.32,gold)});
  }
 });
 }
 if(id>=225){paintFourPhases(id-225);c.restore();return;}
 function paintFourPhases(id){
  const rock='#3a3541';
 fade(fadeHit,()=>{
  const jade='#5bffca',q=S((a+.16)/.19);
  const blue='#24477b',violet='#523682',cyan='#64edff',night='#14233c';
  const jadeBlue='#45dfcf',coal='#311b29';
  const bone='#ffe4bb',plum='#421b55',sea='#317c9c';
  const flight=S((a+.198)/.198),tip=-168*(1-flight)+drift*18;
  const bark='#63402a',leaf='#92e461',slate='#705043';
  if(id===0){
   const rise=S((a+.221)/.239);
   for(let j=0;j<3;j++){
    const root=u=>[-115+118*u,22+6*j-7*sin(11*u+j)];
    brush(root,7,bark,0,p);brush(root,2,gold,0,p);
   }
   at(-11,39-19*rise,-.21,rise+.01,()=>{
    path('M-23 19Q-4 6 -25 -18L-4 -36L18 -21L10 1L27 15Z',wash(-23,43,deep,bark),gold);
    for(let j=-2;j<=2;j++)at(j*9,-8,j*.21+.2*(1-rise),1-.11*abs(j),()=>{
     path('M-6 12Q-13 -11 -6 -37L3 -59L3 -38Q-2 -26 7 -8L5 8Z',bark,gold,1.3);
     path('M1 4Q-9 -19 0 -40',null,'#c29351',2);
     if(j%2===0)path('M-6 -24Q-21 -23 -22 -40Q-8 -39 -6 -24Z',leaf,light);
    });
   });
  }else if(id===1){
   at(-134,-29,.23,1,()=>{
    path('M-6 63L-1 5L-15 -10L0 -5L12 -24L9 -3L1 7L-1 63Z',bark,gold);
    for(let j=0;j<5;j++)at(0,0,j*T/5+p,1,()=>{
     path('M0 0Q-19 -12 0 -26Q19 -12 0 0Z',wash(-25,25,white,leaf),deep);
    });
    oval(0,0,6,6,gold,white);
   });
   for(let j=-2;j<=2;j++){
    const r=S((a+.29-.024*(j+2))/.217);
    const wind=u=>[-128+139*u,-27+26*u+24*j*sin(u*PI)];
    silk(wind,1.7,max(0,r-.39),r,leaf);
    at(...wind(r),j*.37+r*5,1,()=>path('M-13 0Q-2 -14 13 -3L9 0L13 3Q-2 11 -13 0Z',white,leaf,1.4));
   }
  }else if(id===2){
   at(-79+48*flight,0,.14,1,()=>{
    oval(-5,0,26,39,bark,gold,2);
    oval(0,0,25,38,'#bc864c',deep,3);
    for(let j=1;j<5;j++)oval(1,1,5.4*j,8*j,null,bark,1.5,-.06*j);
    for(let j=0;j<3;j++)at(-16,-16,j*.66-1.41,1,()=>path('M0 1Q-12 -19 4 -29Q13 -8 0 1Z',leaf,deep));
    nick(0,0,.32,.65,jade);
    for(let j=0;j<3;j++){
     const r=S((a+.145-j*.067)/.217);
     fade(1-r*.77,()=>oval(45*r,0,25+12*r,37+21*r,null,j?gold:jade,3.3));
    }
   });
  }else if(id===3){
   for(let j=0;j<3;j++){
    const r=S((a+.395-.085*j)/.234);
    const X=-155+161*r,Y=-11-27*sin(PI*r)+15*(j-1);
    at(X,Y,0,1,()=>{
     const size=10+5*j,burst=S((r-.92)/.08);
     fade(1-burst,()=>{
      oval(0,0,size,size,wash(-size,2*size,'#faffff9c','#2784e34d','#86fbffda'),cyan,2);
      oval(4,-size*.54,size*.4,2,white,null,1,.38);
      oval(size*.56,2,2,2,white);
     });
     if(burst)fade(1-S((a+.16-.085*j)/.123),()=>{
      for(let k=0;k<7;k++)at(0,0,T*k/7,1,()=>oval(0,-size-12*burst,2.5,5,cyan,white));
     });
    });
   }
  }else if(id===4){
   at(x,-8-11*sin(PI*p),.09,1,()=>{
    mist(-22,0,43,'#61dfffaa');
    for(const k of [-1,1]){
     const wave=u=>[-16-109*u,k*(14+13*sin(10*u+a*15))+8*u];
     silk(wave,6);
    }
    path('M-46 -19L-78 -41L-38 -33L-50 -55L-17 -29L6 -30L16 -16L32 -12L26 0L8 0L14 9L25 7L17 19L-17 13L-47 32L-35 8L-65 11Z',wash(-42,69,ink,blue,sea),light,1.6);
    path('M-23 -21L-7 -41L-9 -30L13 -37L-1 -22M-28 -6L-8 -4L-20 -12Z',gold,light);
    path('M-14 -20L8 -13L-3 -10Z',white,gold);
    path('M-47 -20Q-20 -33 1 -24L-12 -13L-29 -17L-22 -7L-41 -10M-9 4Q-13 12 -24 17L-22 4L-35 7',sea,cyan);
    path('M10 -3L15 6L18 -2M-16 13L-31 23L-32 15',bone,light);
    oval(21,-9,2,2,night);
    for(const k of [-1,1])silk(u=>[24-78*u,k*(9+27*sin(PI*u))+6*sin(10*u)],2,0,1,gold);
   });
  }else if(id===5){
   at(-85,9,.41-1.02*flight,1,()=>{
    path('M21 2Q89 22 80 -18Q99 -7 88 11L98 6Q91 26 76 31L84 33Q66 51 31 59Q62 38 21 2Z',wash(-10,71,light,cyan,blue,'#264c8d00'),cyan);
    path('M42 15Q90 40 80 -18Q94 0 81 18L88 17Q73 38 42 40Q70 34 72 26Z',light);
    path('M71 36Q66 46 44 52M84 28L76 31',null,white,2);
    path('M-52 -3H43L39 -23L50 -17L73 -20L82 -27L77 -10L51 -6L94 0L51 6L77 10L82 27L73 20L50 17L39 23L43 3H-52Z',blue,gold,1.8);
    path('M25 0L50 -5L94 0L50 5Z',cyan,white);
   });
   for(let j=0;j<8;j++)oval(-24+6*j,16-54*q-15*sin(4*j+p*3),2,4,cyan,white);
  }else if(id===6){
   const angle=-1.41+1.94*p-1.8*drift;
   at(-85,0,angle,1,()=>{
    path('M-39 -3H69V3H-39Z',sea,gold,2);
    path('M44 -10Q75 -19 61 -49Q120 -5 62 45Q79 13 44 10Z',wash(-37,77,cyan,blue,ink),light,1.8);
    path('M61 -49Q120 -5 62 45Q103 -7 61 -49Z',white,cyan);
    oval(61,0,9,9,blue,gold,2);nick(61,0,0,.47);
   });
   for(let j=0;j<3;j++){
    const trail=u=>[-85+(93+j*6)*cos(-1.38+u*2), (93+j*6)*sin(-1.38+u*2)];
    silk(trail,3-j*.66,0,p*(1-drift),j?cyan:sea);
   }
  }else if(id===7){
   at(-31-71*(1-p),-8,0,1,()=>{
    for(const k of [-1,1])at(-8,0,k*.73*(1-flight),1,()=>{
     c.scale(1,k);
     path('M-26 -8L-46 27L-23 18L-27 35L-4 23Q28 31 61 9L47 2Q12 15 -26 -8Z',wash(0,32,coal,ruby,gold),ink);
     for(let j=0;j<5;j++)at(2+11*j,11,0,j===4?1:.66,()=>path('M-6 3L6 2L3 -19Z',gold,light));
    });
   });
  }else if(id===8){
   at(-119,-5,0,.48+.52*p,()=>{
    for(let j=0;j<14;j++)at(0,0,j*T/14,1,()=>{
     path('M-10 -18Q-20 -37 3 -51L1 -40L11 -47Q16 -29 7 -18Z',wash(-51,30,ruby,gold,coal),ink);
    });
    path('M-24 -19L-10 -28L0 -17L10 -28L24 -19L17 8L0 29L-18 7Z',coal,gold,1.6);
    pair(()=>path('M3 -5L19 -13L10 -3Z',gold,white));
    oval(0,10,9,11,night,ink,2);
    path('M-8 3L-5 11L-2 4H2L6 11L8 3Z',white);
   });
   for(let j=0;j<4;j++){
    const r=S((a+.31-j*.06)/.24);
    const crest=u=>[-101+118*r-17*(2*u-1)**2,(u-.5)*(19+72*r)];
    silk(crest,5-j,0,1,j%2?ruby:gold);
   }
  }else if(id===9){
   at(-79,-6,-.56+.79*flight,1,()=>{
    for(let j=0;j<7;j++)at(7+12*j,11-.003*j**5,.16*sin(j*2+19*a),1,()=>{
     path('M-7 0Q-16 -26 1 -37L-1 -22L9 -27L6 0Z',wash(-36,35,'#f8290900',ruby,gold));
    });
    path('M-31 -3H-5L-9 -15L2 -6Q69 8 98 -27Q78 35 3 7L-3 18L-8 6H-31Z',coal,gold,1.7);
    path('M1 4Q69 18 96 -24Q71 30 1 4Z',ruby,light);
    path('M14 1L32 9L42 2L51 10L69 3',null,ink,2);
   });
   fade(q,()=>silk(u=>[-127+156*u,5+3*sin(u*7)],2.7));
  }else if(id===10){
   at(-118,-12,a*3,1,()=>{
    for(let j=0;j<12;j++)at(0,0,j*PI/6,1,()=>path('M-5 -17L0 -35L6 -19Z',ruby,gold));
    oval(0,0,23,23,coal,gold,2);oval(0,0,15,15,ruby,light,2);nick(0,0,-3*a,.89);
   });
   at(-112,15,-.26,1,()=>path('M-24 -3H-3L1 -14L9 -5L61 0L9 5L1 14L-3 3H-24Z',coal,gold,1.7));
   at(-61+65*flight,0,.07,1,()=>{
    mist(0,0,26,'#ff6d1088');
    path('M-55 -16L-20 -8L-27 -19Q16 -15 10 1Q8 20 -41 9L-26 4Z',ruby,gold);
    oval(1,0,8,8,light,gold);
   });
  }else if(id===11){
   for(const k of [-1,1]){
    at(-65-92*(1-p),16+k*9,.39-.78*flight,.93,()=>{
     path('M-8 -13Q38 16 70 -32Q53 26 -6 8Z',wash(-22,38,gold,slate,bone),bone,2);
     path('M2 -7L-1 9M10 -5L8 11',null,deep,3);
    });
    for(let j=0;j<6;j++){
     const r=S((a+.298-j*.035)/.193);
     if(r)at(-90+j*17+15*r,25-45*r*(1-r)*3+k*13,r*(j+1),.36+.47*r,()=>{
      path('M-7 -7L6 -9L13 2L4 9L-10 2Z',slate,gold);
     });
    }
   }
  }else if(id===12){
   ripple(-17,29,59*q,1.7,gold);
   at(-21,-66+72*flight,-.33+.41*p,1.1,()=>{
    path('M-34 1Q-37 -25 -15 -22L4 -14Q25 -10 18 9Q4 26 -25 22Z',wash(-23,44,slate,rock),ink,2);
    for(let j=-2;j<=2;j++)at(20-3*j*j,j*12,j*.35,1-.09*abs(j),()=>{
     oval(0,0,11,7,slate,gold,1.5);
     path('M4 -4L19 -2L10 5H5Z',bone,deep);
    });
    path('M-25 -3L-10 -13L3 0L-10 13Z',deep,gold);
   });
   fade(drift,()=>{for(let j=-2;j<=2;j++)oval(-8+11*j,16+2*j*j,4,7,coal,ink)});
  }else if(id===13){
   const punch=S((a+.22)/.22);
   at(-73-74*(1-punch),0,0,1,()=>{
    path('M-72 -5H21V5H-72Z',bark,gold);
    for(let j=0;j<3;j++)at(8+j*(21+6*sin(PI*punch)),0,.07*j*(1-punch),1,()=>{
     path('M-12 -22L-5 -31L10 -27L13 23L4 31L-12 25Z',wash(-30,60,'#b99368',slate,rock),gold,1.5);
     path('M-9 -19L10 -14M-8 18L9 14',null,deep,3);
     if(j===2)path('M10 -27L23 -18V15L13 23Z',bone,ink);
    });
    for(let j=0;j<3;j++)path('M-41 '+(j*14-15)+'h34',null,gold,1.5);
   });
  }else if(id===14){
   at(-98,-32+42*p,.17,1,()=>{
    path('M-23 -22L0 -42L24 -22L17 11L0 32L-17 11Z',rock,gold,2);
    path('M-16 -14L0 -30L15 -14L0 17ZM0 -21L8 -13L0 4L-8 -13Z',slate,ink);
    ripple(-1,29,32*p);
   });
   pair(()=>at(66-49*flight,32,-.42+.72*flight,1,()=>{
    path('M-17 2L-13 -64L0 -77L21 -54L16 -22L31 3Z',wash(-77,80,'#c3925d',slate,rock),gold,1.8);
    path('M-13 -64L5 -54L-3 -41L10 -32L-5 -8L-17 2Z',deep,ink);
    path('M2 -66L11 -55L6 -41M13 -26L2 -8',null,bone,1.5);
   }));
  }
 });
 }
 if(id>=210){paintElementLords(id-210);c.restore();return;}
 function paintElementLords(id){
  const rock='#3a3541';
 fade(fadeHit,()=>{
  const jade='#5bffca',q=S((a+.16)/.19);
  const blue='#24477b',violet='#523682',cyan='#64edff',night='#14233c';
  const jadeBlue='#45dfcf',coal='#311b29';
  const bone='#ffe4bb',plum='#421b55',sea='#317c9c';
  const flight=S((a+.198)/.198),tip=-168*(1-flight)+drift*18;
  if(id===0){
   const bloom=S((a+.134)/.157);
   silk(u=>[-151+150*u,18-31*(1-u)+6*sin(11*u)],4,0,p);
   at(-150+150*p,17-28*(1-p),0,.16+.84*bloom,()=>{
    mist(0,-18,54,'#ff6c1d99');
    for(let j=0;j<3;j++)for(const k of [-1,1]){
     at(0,0,k*(1.39-j*.5)*bloom,1-.065*j,()=>{
      path('M0 3Q-24 -12 -10 -32L-8 -21L2 -55Q27 -15 0 3Z',wash(-53,55,ruby,'#ff9e20',light),gold);
      path('M0 1Q-7 -15 1 -29Q10 -15 0 1Z',light);
     });
    }
    path('M0 0Q-21 -28 0 -68Q21 -23 0 0Z',wash(-60,60,ruby,gold,white),light);
    nick(0,-18,0,.91);
   });
  }else if(id===1){
   const leap=u=>[-159+164*u,17-61*sin(PI*u)];
   for(let j=0;j<3;j++){
    const wave=u=>[-164+173*u,13+j*6+8*sin(11*u+j+a*15)];
    silk(wave,5-j,max(0,p-.8),p);
   }
   at(...leap(p),.88*(2*p-1),1,()=>{
    at(-17,0,.34*sin(20*a),1,()=>{
     path('M10 -4Q-13 -7 -30 -18L-23 0L-30 18Q-9 4 10 4Z',sea,white);
     path('M0 0L-24 -10M0 0L-24 10',null,cyan);
    });
    path('M-23 1L-10 -9L-15 -18L6 -12Q24 -15 32 0Q13 22 -23 1Z',wash(-20,36,cyan,blue,white),light,1.5);
    path('M10 3Q1 20 -17 17L-4 3M15 -10Q7 0 16 10',sea,cyan);
    oval(21,-4,3,3,night,gold);
   });
   for(let j=0;j<7;j++)oval(-17-13*j,12-abs(sin(10*a+j))*23,2+j%3,3,white,ink);
  }else if(id===2){
   at(-47-99*(1-p),-5,-.17,1,()=>{
    for(let j=0;j<5;j++){
     const spin=u=>{
      const t=(u+j)/5,r=44-37*t;
      return [-64+119*t+r*.47*cos(t*24+17*a),r*sin(t*24+17*a)];
     };
     brush(spin,7-j,'#14888188');silk(spin,4.8-j*.64,0,1,jade);
    }
    for(const k of [-1,1])silk(u=>[-103+152*u,k*(49-43*u)+sin(u*13+13*a)*5],2);
   });
  }else if(id===3){
   for(const j of [-1,1,0]){
    const r=S((a+.34-(j+1)*.085-(j===0?.137:0))/.135);
    if(!r)continue;
    at(-24+j*36,34,0,j===0?1:.62,()=>{
     c.scale(1,r);
     path('M-32 0L-24 -42L-11 -49L0 -76L23 -51L29 -14L38 0Z',wash(-70,70,'#ccac72',rock,steel),gold);
     path('M-9 -48L2 -67L14 -47L9 -38L16 -9L-4 -29Z','#96623d',bone);
     path('M-26 -41L-8 -52L1 -71L20 -50L7 -53L0 -43L-7 -44L-16 -34Z','#679436','#d1ef82');
     if(!j)path('M-23 -73L-10 -65L0 -83L10 -65L23 -73L14 -55H-14Z',deep,gold,2);
    });
   }
  }else if(id===4){
   const threads=[ruby,cyan,jade,gold];
   for(let j=0;j<4;j++){
    const strand=u=>[-170+175*u,(1-u)*43*sin(j*PI/2+u*9-12*a)];
    silk(strand,4,0,p,threads[j]);mist(...strand(p),14,threads[j]+'88');
    at(...strand(p),.785,1,()=>path('M-5 -5H5V5H-5Z',threads[j],light));
   }
   at(-170+175*p,0,PI*p,.1+q,()=>{
    mist(0,0,34,'#fffbefcc');
    nick(0,0,.785,.97,ink);nick(0,0,0,1.51);
   });
  }else if(id===5){
   for(const k of [-1,1]){
    const cut=S((a+.245-k*.064)/.205);
    at(k*(94-95*cut),-7*k,k*(.77-1.29*cut),1,()=>{
     c.scale(k,1);
     path('M-11 -31L1 -46L23 -24L12 -7L30 29L4 20L-14 40L-11 7L-32 15L-18 -13Z','#1c0e2fc7',violet);
     path('M-10 -26L1 -21L-3 -18L-10 -26M3 -21L14 -27L7 -18Z',ruby);
     path('M40 7Q-2 -24 -51 -23Q-14 -16 -5 -2L18 7L12 13Z',k>0?coal:night,k>0?ruby:ink,2);
     path('M-51 -23Q-8 -22 13 -3',null,light);
    });
   }
  }else if(id===6){
   at(-89,10,1.15-1.43*p,1,()=>{
    path('M-37 -3H73V4H-37Z',night,bone,1.5);
    path('M45 0Q96 18 108 -49Q128 16 84 30Q54 38 45 0Z',wash(-40,77,steel,coal,ruby),gold,1.5);
    path('M57 3Q96 12 108 -49Q103 19 57 3Z',white);
    path('M44 2Q36 -24 57 -23Q76 -22 68 1L64 4V11H49V4Z',bone,night);
    for(const j of [-1,1])oval(56+j*6,-6,5,6,night,ruby);
    path('M54 5V12M60 5V12',null,night);
   });
   at(11,-8-51*drift,.43,1,()=>{
    path('M0 -29Q3 -8 10 -11Q18 8 1 12Q-21 7 0 -29Z','#d4deffd9',white);
    oval(0,1,4,6,steel);
   });
  }else if(id===7){
   at(-67,-39+28*p,.16,1,()=>{
    for(const k of [-1,1])at(0,-5,k*.17*p,1,()=>{
     c.scale(k,1);
     for(let j=0;j<5;j++)at(4,0,j*.26-.68-.42*(1-p),1-j*.109,()=>{
      path('M0 0Q25 -16 67 -7L45 1L53 4L16 10Z',wash(-11,10,coal,'#b42534'),ruby);
      path('M9 2L54 -5',null,gold);
     });
     at(4+13*drift,-37,-.35*drift,1,()=>path('M4 -5Q46 -3 21 6L10 7L15 4Q36 0 2 -2Z',gold,light));
    });
   });
   at(-76+78*flight,-75+80*flight,.81,1,()=>{
    path('M-113 -3H-42L-52 -12L-29 -7L5 0L-29 7L-52 12L-42 3H-113Z',coal,gold,1.6);
    path('M-44 0L-32 -5L5 0Z',ruby,white);
   });
  }else if(id===8){
   at(-93,-12,-1.68+1.86*flight,1,()=>{
    for(let j=0;j<9;j++)oval(j*9,7*sin(j*.38),7,j%2?2:4,null,gold,2.5);
    at(90,0,5*p,1,()=>{
     for(let j=0;j<9;j++)at(0,0,j*T/9,1,()=>path('M-7 -20L0 -40L6 -20Z',coal,gold,1.5));
     oval(0,0,24,24,wash(-23,40,'#c95a3b',coal,night),gold,2);
     path('M-21 4L-8 0L-1 -21L5 -7L22 3L7 7L-3 22L-8 9Z',ruby,light);
     nick(0,0,.36,.54);
    });
   });
   fade(q,()=>at(0,28,0,1,()=>{
    c.scale(1,.29);
    for(let j=0;j<8;j++)at(0,0,j*PI/4,1,()=>path('M0 0L24 -5L38 -1L71 -10L44 4L21 2Z',ruby,gold));
   }));
  }else if(id===9){
   at(-10,-52+56*p,0,1-.8*drift,()=>{
    mist(0,0,53,'#ed224366');
    oval(0,0,35,35,'#100b1c',ruby,2);
    path('M-34 1Q-24 39 32 10Q0 60 -34 1Z',ruby,gold);
    for(let j=0;j<11;j++)at(0,0,j*T/11+a*.74,1,()=>path('M-2 -38L1 -46L3 -37Z',plum,ruby));
   });
   fade(p,()=>{
    silk(u=>[-120+214*u,6],5*q,0,1,'#e93048');
    path('M-86 8L-53 11L-47 16L-19 9L5 12L19 18L31 11L61 8Z',night,ruby);
   });
  }else if(id===10){
   for(let j=0;j<5;j++){
    const r=S((a+.332-j*.036)/.207);
    at(-149+159*r,(j-2)*17*(1-.59*r)-18*sin(PI*r),.42*(2*r-1)-.13*(j-2),1,()=>{
     silk(u=>[-27-46*u,4*u*u],2);
     path('M12 0L-23 -9L-32 0L-23 9Z',wash(-8,16,white,gold,deep),gold,1.4);
     path('M11 0H-31L-21 5Z',steel,light);
    });
   }
  }else if(id===11){
   const theta=1.93-2.05*p+.24*drift;
   const tail=u=>[-153+155*u*cos(theta*(.8+.2*u)),-18-47*sin(u*PI)-108*u*sin(theta)*.43+18*u];
   brush(tail,13,steel);brush(tail,11,gold);
   for(let j=1;j<9;j++){
    const t=j*.1,[X,Y]=tail(t),[U,V]=tail(t+.01);
    at(X,Y,Math.atan2(V-Y,U-X),sin(t*PI),()=>path('M-5 -11L5 -10L1 0L6 11H-4L-2 0Z',night));
   }
   at(...tail(1),.54-theta,1,()=>{
    path('M-23 -6L-10 -18L-7 -9L16 -13L12 -7L32 0L7 12L-11 13L-21 5Z',gold,light);
    path('M-14 -2L18 0L-9 6Z',ruby);
   });
   silk(u=>[-117+142*cos(1.31*u),13-95*sin(1.31*u)],3,1-p,1);
  }else if(id===12){
   at(-87,1,-1.57+1.77*flight,1,()=>{
    path('M-33 -5H-10L-13 -24L3 -15L69 -16L99 0L69 16L3 15L-13 24L-10 5H-33Z',steel,gold,2);
    path('M3 -14L69 -15L99 0L62 -5L17 -3Z',flight>.8?gold:light);
    path('M3 14L69 15L99 0L65 7L25 6Z',flight>.8?white:deep);
    path('M-6 0L13 -8L68 0L13 8Z',deep,gold);
    nick(14,0,0,.51);
   });
   silk(u=>[-88+119*sin(1.84*u),1-97*cos(1.84*u)],4,0,flight);
  }else if(id===13){
   at(-66+29*p-25*q,-5+13*q,.39-.65*p,.95,()=>{
    path('M-26 -26L0 -39L26 -26L21 10L0 36L-21 10Z',wash(-40,69,'#676778',steel,deep),gold,2.4);
    path('M-18 -21L0 -31L18 -21L13 9L0 24L-13 9Z',night,bone);
    path('M0 -27L8 -8L16 -6L5 2L0 21L-5 2L-16 -6L-8 -8Z',gold,light);
    nick(0,-4,.8,.43);
   });
   at(-81+17*flight,15,1.32-1.68*flight,.34+.66*flight,()=>{
    path('M-14 -3H2L6 -16L13 -6L51 -7L76 0L51 7L13 6L6 16L2 3H-14Z',deep,gold);
    path('M8 0L51 -6L76 0Z',white);
   });
  }else if(id===14){
   for(const k of [-1,1])at(-107,-9,0,1,()=>{
    c.scale(1,k);
    const branch=u=>[112*u,5+24*sin(PI*u)+3*sin(12*u)];
    brush(branch,7,'#653c1f',0,p);brush(branch,4,gold,0,p);
    for(let j=1;j<5;j++){
     const t=j*.19,[X,Y]=branch(t),r=S((p-t)*4);
     if(!r)continue;
     at(X,Y,.53-.2*j,r,()=>{
      path('M-3 0L9 15L17 21L11 11L6 2Z',deep,gold);
      path('M10 14Q11 30 36 18Q26 7 10 14Z','#72be53',light);
      path('M11 14L31 18',null,deep);
      if(j%2)oval(7,22,4,9,jade,deep,1,.32);
     });
    }
    at(...branch(p),-.42,1,()=>path('M-16 -5L14 0L-14 6Z',jade,gold));
   });
  }
 });
 }
 if(id>=195){paintVault(id-195);c.restore();return;}
 function paintVault(id){
  const rock='#3a3541';
 fade(fadeHit,()=>{
  const jade='#5bffca',q=S((a+.16)/.19);
  const blue='#24477b',violet='#523682',cyan='#64edff',night='#14233c';
  const jadeBlue='#45dfcf',coal='#311b29';
  const bone='#ffe4bb',plum='#421b55',sea='#317c9c';
  const flight=S((a+.198)/.198),tip=-168*(1-flight)+drift*18;
  if(id===0){
   at(x,-24*sin(PI*p),.28*p,1,()=>{
    for(let j=-1;j<=1;j++){
     const veil=u=>[-99*u,j*14+u*12*sin(9*u+j+14*a)];
     brush(veil,13,'#68fbca55');silk(veil,3,0,1,jade);
    }
    mist(0,0,39,'#8bffedaa');
    path('M-43 -23Q9 -47 20 -4L13 19L-8 28L-39 13L-21 9L-49 -5L-20 -11Z',wash(-27,52,white,ink,deep),white,1.5);
    path('M-12 12Q-16 -12 3 -20Q22 -5 10 13L-1 19Z',night,light);
    oval(-4,0,2.6,5,jade);oval(8,-1,2.4,4,jade);
   });
  }else if(id===1){
   const end=-107+109*p-49*drift;
   const chain=u=>[-115+(115+end)*u,-6*(1-u)+sin(PI*u)*(28-37*p)+6*sin(u*T+9*a)];
   for(let j=0;j<11;j++){
    const t=j/11,[X,Y]=chain(t),[U,V]=chain(t+.08);
    at(X,Y,Math.atan2(V-Y,U-X),1,()=>{
     oval(0,0,7,j%2?2:4,null,steel,5);oval(0,0,7,j%2?2:4,null,j%2?gold:'#cb9354',2.6);
    });
   }
   at(end,0,-.47+.51*p,1,()=>{
    for(const k of [-1,1])at(-15,0,k*.72*(1-q),1,()=>{
     c.scale(1,k);
     path('M-4 -3C-3 29 35 27 36 0H28Q15 23 3 0Z',deep,gold,2);
     path('M30 4L36 5L33 -4Z',gold);
    });
    oval(-15,0,6,6,steel,gold);nick(-15,0,0,.29,jade);
   });
  }else if(id===2){
   at(-88+78*q,0,.28-.43*q,1,()=>{
    for(let j=-2;j<=2;j++){
     const fire=u=>[-20-66*u,8*j+u*8*sin(7*u+j+a*25)];
     brush(fire,11,deep);silk(fire,6,0,1,jade);
    }
    path('M-47 -14L-28 -26L3 -20L9 19L-27 23L-46 12Z',night,jade,2);
    for(let j=0;j<4;j++)at(-6+(j%3)*2,-17+j*11,.03*j,1,()=>{
     path('M-15 -6H11L17 -2V5H-12Z',wash(-6,12,jade,deep),white);
    });
    path('M-32 11Q-24 -5 -10 0L-6 13L-19 22Z',deep,light);
    path('M-41 -15L-35 15M-35 -16L-29 14',null,gold,3);
   });
  }else if(id===3){
   pair(k=>at(67-40*p,3+7*k,-.09*k+.04*sin(72*a),.84,()=>{
    mist(2,0,36,'#453599aa');
    path('M44 -17Q24 -13 8 -21L-9 -12L-14 13L20 17L46 14L35 6L46 2L31 -3Z',night,violet,1.5);
    for(let j=0;j<4;j++)at(0,j*10-15,(1.5-j)*.11,1-.08*abs(j-1),()=>{
     path('M7 -5L-18 -5L-35 -2L-47 6L-30 3L-14 3L6 4',night,ink,1.3);
    });
    path('M18 9L5 26L-17 34L-5 22L-3 9',night,ink);
   }));
  }else if(id===4){
   at(0,-59+11*p,0,.5+.5*p,()=>{
    for(let j=-3;j<=3;j++)at(0,0,j*.46,1-.08*abs(j),()=>{
     path('M0 0Q-26 17 0 38Q25 14 0 0Z',wash(0,38,plum,violet,ink),light);
     path('M0 1V33',null,ink);
    });
   });
   for(let j=0;j<5;j++){
    const r=S((a+.29-.043*abs(j-2))/.29);
    at((j-2)*18*(.55+.45*r),-27+67*r*r,(2-j)*.29,1,()=>{
     path('M0 -22Q17 6 0 7Q-15 6 0 -22Z','#160e29',ink,1.4);
     oval(2,1,1.4,3,light);
    });
   }
  }else if(id===5){
   const length=p*(1-drift);
   const line=u=>[-113+111*u*length,4+14*sin(u*5.6)*sin(u*PI)];
   brush(line,13,coal);brush(line,10,'#d73e48');brush(line,3,'#ff9d72');
   at(-111+111*length,2,p*PI,1,()=>{
    oval(0,0,17,17,'#b26c27',gold,2);oval(0,0,13,13,gold,deep);
    path('M-5 -5H5V5H-5Z',coal,light);
    silk(u=>[21*cos(4*u),19*sin(4*u)],6,0,1,'#ff6074');
   });
  }else if(id===6){
   at(-148+149*p,-41*sin(p*PI),T*(p-1)+.34,1,()=>{
    mist(0,0,45,'#ffcd4277');
    path('M-32 -23L-14 -6L0 -36L15 -6L33 -23L24 19Q0 26 -25 19Z',wash(-33,54,white,gold,deep),gold,2);
    path('M-24 10Q0 17 25 10M-23 15Q0 22 24 15',null,light,2);
    path('M0 -17L9 -4L0 9L-9 -4Z',deep,light,1.5);
    path('M0 -12L5 -4L0 5L-4 -4Z',jade);
    for(const j of [-1,1])oval(17*j,2,4,4,ruby,gold);
    nick(0,-32,0,.52);
   });
  }else if(id===7){
   at(-64-76*(1-p),13,.53-.69*q,1,()=>{
    for(const j of [-1,1])at(0,14*j,.06*j,1,()=>{
     path('M-9 -13Q31 6 68 -33Q53 9 -5 12Z',wash(-23,35,light,blue,white),white,1.7);
     path('M-8 -14L1 -12L3 12L-7 14Z',steel,gold,2);
     path('M3 5Q39 6 63 -26',null,cyan,2);
    });
   });
  }else if(id===8){
   silk(u=>[-180+83*u,0],4,0,p);
   at(-100,0,-.14+.25*p,.45+.55*p,()=>{
    path('M-31 -7L-17 -24H17L31 -7L0 26Z',wash(-24,50,white,cyan,blue),light,2);
    path('M-30 -7H31M-16 -23L-11 -7L0 26L12 -7L16 -23L0 -7L-16 -23',blue,white,1.3);
    nick(16,-22,.15,.54);
   });
   for(let j=-1;j<=1;j++){
    const col=['#c596ff',cyan,'#ffa6ba'][j+1];
    silk(u=>[-80+87*u,j*(6+24*u)],4.7,0,flight,col);
    if(flight>.9)nick(7,j*30,0,.46,col);
   }
  }else if(id===9){
   at(-148,-8,.29-.71*p,1,()=>{
    for(let j=0;j<7;j++)at(0,0,j*.19,1-j*.065,()=>{
     path('M0 0Q-4 -42 41 -58Q31 -19 0 0Z',wash(-58,58,gold,deep),light);
     path('M0 0L34 -52',null,gold);
    });
   });
   for(let j=-2;j<=2;j++){
    const r=S((a+.306-(j+2)*.038)/.186);
    at(-130+139*r,j*(9+9*r),j*.185,.97-.12*abs(j),()=>{
     path('M-45 0Q-34 -15 -9 -9L-17 -5L12 0Q-7 11 -29 7L-24 4Z',wash(-10,20,light,gold,deep),light);
     path('M-55 0H9',null,gold,1.6);
    });
   }
  }else if(id===10){
   at(-136+137*p,4-6*abs(sin(10*p)),p*7,1,()=>{
    path('M-30 -9L-18 -30L11 -33L29 -16L34 8L14 30L-10 32L-31 15Z',wash(-31,60,'#9f9c70',rock,steel),bone,1.5);
    path('M-29 -9L-6 -17L9 -5L4 14L-10 31M8 -5L28 -16M4 14L27 16',null,'#cec29a',2);
    path('M-30 -8L-17 -31L11 -33L25 -20L9 -24L1 -14L-12 -19L-18 -6Z','#729633','#c0de66');
    for(let j=0;j<6;j++)oval(26+j*5,j*10-25,6,2,'#90c04a','#e3f69d',1,j+9*a);
   });
   for(let j=0;j<5;j++)oval(x-26-j*9,26-14*abs(sin(a*17+j)),5-j*.7,3,rock,bone,1,j);
  }else if(id===11){
   at(-91+89*q,-12*sin(p*PI),PI*(p-1)+.07,.66+.34*p,()=>{
    path('M-28 -28H28V28H-28Z',wash(-28,56,sea,night),gold,2);
    path('M-23 -23H23V23H-23Z',null,jade);
    const runes=[[0,-19],[18,-19],[18,17],[-16,17],[-16,-11],[10,-11],[10,9],[-7,9],[-7,-3],[2,-3]];
    for(let j=1;j<runes.length;j++){
     const [X,Y]=runes[j-1],[U,V]=runes[j];
     const r=S(p*11-j+1);
     if(r)path('M'+X+' '+Y+'L'+(X+(U-X)*r)+' '+(Y+(V-Y)*r),null,jade,2.9);
    }
    pair(()=>path('M30 -15L40 -5V6L30 15L34 1Z',gold,light));
   });
  }else if(id===12){
   at(-106,-5,-1.32+1.44*flight,1,()=>{
    path('M-45 -5H99V6H-45Z',rock,gold,1.6);
    for(let j=0;j<4;j++)path('M'+(23+j*9)+' -6l4 12',null,bone,2);
    path('M71 -32L80 -40H116L127 -26V23L116 34H78L71 26Z',wash(-39,73,'#bfa479',rock,steel),gold,1.7);
    path('M78 -27H117V18H78ZM71 24H126M71 -31H121',null,bone,2);
    path('M98 -21L112 -3L98 13L84 -3Z',deep,gold,2);
    nick(98,-4,0,.76);
   });
   fade(q,()=>pair(()=>path('M0 25L21 21L30 28L58 20L41 31L24 32Z',coal,ink)));
  }else if(id===13){
   at(-80,-1,0,1,()=>{
    for(const k of [-1,1])at(0,k*15*p,0,1,()=>{
     c.scale(1,k);
     path('M-17 1L-23 23L0 36L22 24L18 1Z',deep,gold,2);
     path('M-13 3L-15 18L0 27L14 19L12 3Z',sea,gold);
     path('M0 0L6 12L0 20L-6 12Z',jade,white);
    });
    at(-91+94*flight,0,0,1,()=>{
     path('M-50 -3H32L25 -14L48 -8L85 0L48 8L25 14L32 3H-50Z',steel,gold,2);
     path('M30 0L50 -7L85 0Z',white);
     silk(u=>[31+54*u,0],3);
     nick(46,0,.02,.5);
    });
   });
  }else if(id===14){
   at(-96+77*p,-1,0,.37+.49*p,()=>{
    mist(0,0,65,'#ffc45499');
    for(const k of [-1,1])at(0,k*14*q,0,1,()=>{
     c.scale(1,k);
     path('M-58 0Q0 80 58 0Q0 59 -58 0Z',gold,light);
     path('M-48 0Q0 49 48 0',null,ink,1.5);
    });
    for(let j=0;j<12;j++)at(0,0,j*PI/6,1,()=>path('M-2 -18L0 -32L2 -18Z',light));
    oval(0,0,17,17,wash(-16,33,white,gold,ruby),white,2);
    path('M-54 17L-35 -6L-28 5L-19 -3L2 18L26 -9L31 0L38 -4L55 18Z',deep,gold,1.6);
    for(let j=0;j<3;j++)silk(u=>[-47+94*u,18+5*j+2*sin(12*u+11*a)],2,0,1,jade);
   });
  }
 });
 }
 if(id>=180){paintOldLords(id-180);c.restore();return;}
 function paintOldLords(id){
  const rock='#3a3541';
 fade(fadeHit,()=>{
  const jade='#5bffca',q=S((a+.16)/.19);
  const blue='#24477b',violet='#523682',cyan='#64edff',night='#14233c';
  const jadeBlue='#45dfcf',coal='#311b29';
  const bone='#ffe4bb',plum='#421b55',sea='#317c9c';
  const flight=S((a+.198)/.198),tip=-168*(1-flight)+drift*18;
  if(id===0){
   const tilt=.45*q-.23;
   at(-38,-74,tilt,1,()=>{
    path('M-47 -6Q0 3 47 -6L40 0Q0 7 -40 0Z',gold,light);
    nick(0,0,0,.8,gold);
    for(const k of [-1,1])at(40*k,-3,-tilt,1,()=>{
     path('M-16 23L0 0L16 23',null,gold,1.5);
     path('M-18 22H18Q0 43 -18 22Z',blue,gold,2);
    });
   });
   fade(S((a+.1)/.07),()=>{
    mist(0,-22,34,'#4cafff99');
    path('M3 -40L-20 -13L-5 -14L-9 11L17 -23L2 -21L11 -40Z',cyan,white,2);
    path('M-6 -24L-23 -27L-20 -18L-32 -9M4 -8L21 -15L18 -9L26 -5',null,ink,2);
   });
  }else if(id===1){
   at(tip,-27*sin(flight*PI),a*2,1,()=>{
    mist(0,0,52,'#ac7dff99');
    for(const k of [-1,1])at(0,0,k*.65,1,()=>{
     oval(0,0,46,14,null,k>0?gold:ink,1.7);
     nick(46*cos(12*a+k),14*sin(12*a+k),a,.54);
    });
    oval(0,0,15,15,wash(-15,30,ink,plum),gold,1.7);
    nick(0,0,-a*5,.89,gold);
   });
   for(let j=0;j<6;j++)nick(tip-j*18,-20*sin(flight*PI)+11*sin(j*5+11*a),a,.32-.04*j);
  }else if(id===2){
   at(-51-70*(1-p),1,0,1,()=>{
    path('M8 -48A48 48 0 1 0 8 48Q-49 4 8 -48Z',night,ink,1.6);
    for(let j=0;j<4;j++)nick(-31+7*j,-31+j*16,.5*j,.35,gold);
    at(-69*(1-q),0,0,1,()=>{
     path('M-88 -3H-7L-24 -34L-3 -21L34 -24L42 -31L36 -15L5 -11L12 -5L60 0L12 5L5 11L36 15L42 31L34 24L-3 21L-24 34L-7 3H-88Z',steel,gold,1.7);
     path('M-47 0L4 -4L59 0L4 4Z',ink,light);
    });
   });
  }else if(id===3){
   at(-144+144*p,11-32*sin(PI*p),a*17,1,()=>{
    mist(0,0,49,'#ff501baa');
    for(let j=0;j<7;j++)at(0,0,j*T/7,1,()=>{
     path('M19 -5Q39 -15 43 -36Q49 -9 30 7L22 14Z',wash(-33,45,gold,ruby,coal),light);
     path('M27 6Q42 -12 43 -26',null,gold,2);
    });
    oval(0,0,24,24,null,coal,7);
    oval(0,0,24,24,null,gold,3);
    oval(0,0,18,18,null,light,1.4);
   });
  }else if(id===4){
   at(-98+98*flight,0,-.2,1,()=>{
    path('M-140 -3H-117L-109 -20L-98 -7L-46 -10L9 0L-46 10L-98 7L-109 20L-117 3H-140Z',steel,gold,2);
    path('M-104 0L-59 -5L9 0L-59 5Z',white);
    for(const k of [-1,1]){
     const arc=u=>[-115+120*u,k*(19-14*u)*sin(14*u-a*22)];
     silk(arc,2.7,0,1,gold);
    }
    path('M-98 -13L-72 -31L-76 -16L-43 -19L-61 -7L-51 -18L-83 -10Z',gold,white);
   });
  }else if(id===5){
   at(-80,9,-1.29+1.49*p-.86*drift,1,()=>{
    path('M-56 -4L66 -6V1L-56 4Z',deep,bone);
    for(let j=0;j<5;j++)oval(22+8*j,-2,5,7,bone,steel);
    path('M43 -8Q80 -53 109 -24Q129 3 74 51Q98 10 84 -8Q72 -20 51 2Z',wash(-30,75,night,deep,jade),bone,2);
    path('M109 -24Q126 7 74 51Q112 17 109 -24Z',white,jade);
    oval(67,-11,11,12,bone,night);oval(72,-10,4,4,deep);
   });
   fade(S((a+.056)/.09),()=>{
    silk(u=>[-103*u*drift,8*sin(u*9)-41*u],5,0,1,jade);
    mist(-103*drift,-38,18,'#82ffdaa9');
   });
  }else if(id===6){
   at(-127,-37+33*p,-.19,1,()=>{
    path('M-3 -67H3V-20L14 -40L19 -29L12 1L0 14L-12 1L-19 -29L-14 -40L-3 -20Z',blue,cyan,2);
    path('M0 -45V10',null,white,2);
   });
   for(let j=0;j<5;j++){
    const r=S((a+.31-j*.052)/.109);
    if(r)at(-111+27*j,26,.21+.06*j,r,()=>{
     const h=25+j*11;
     path('M-13 0L-8 -25L0 -'+h+'L11 -19L13 0Z',wash(-h,h,white,ink,blue),white);
     path('M0 -'+h+'L4 -16L-6 0Z',cyan,white);
    });
   }
  }else if(id===7){
   at(-62-90*(1-p),-3,-.17,1,()=>{
    for(const k of [-1,1])at(0,0,k*.19,1,()=>{
     c.scale(1,k);
     path('M-8 0Q24 -3 45 -28Q48 -38 60 -42L54 -29L75 -34Q66 -23 47 -20L34 -10L60 -13Q47 -2 18 -1L0 6Z',gold,light);
     path('M13 -3L20 -28L25 -22L22 -6M40 -19L36 -39L42 -33L45 -21',gold,light);
    });
    nick(1,0,0,.71);
   });
   fade(p,()=>path('M-103 37L-75 14L-60 25L-34 1L-14 23L-4 16L24 37Z','#23554f99',gold,1.6));
  }else if(id===8){
   pair(()=>at(52*(1-flight)+34*drift,4,0,.88,()=>{
    path('M1 -46L35 -40L39 35L2 42Z',wash(-45,88,rock,deep,steel),gold,1.6);
    path('M6 -37L29 -32L32 29L6 33ZM6 -23H17V-31M7 22H17V29',null,ink,1.4);
    oval(14,-5,6,6,gold,rock);
    oval(14,4,8,10,null,gold,2.8);
    path('M-1 -47L46 -38L39 -30L0 -38Z',night,gold);
   }));
   fade(flight,()=>at(0,-1,.785,1,()=>{
    path('M-12 -12H12V12H-12Z',deep,gold,1.6);
    path('M-8 6V-7H6V6H-2V-1H2',null,white,2);
   }));
  }else if(id===9){
   at(-92,-17,a*.43,1,()=>{
    oval(0,0,24,39,'#ffdb6728',gold,2);
    oval(0,0,19,35,null,white);
    for(let j=0;j<8;j++)nick(24*cos(j*PI/4),39*sin(j*PI/4),.78,.31,gold);
   });
   const orbit=u=>[-163+166*u,-32*sin(PI*u)+17*sin(T*u)];
   silk(orbit,5,0,p,gold);
   at(...orbit(p),a*4,1,()=>{
    mist(0,0,29,'#ffce4bc9');
    oval(0,0,13,13,wash(-12,24,white,gold,'#af4321'),white,1.5);
    path('M-11 -5Q13 12 8 -3Q5 -7 2 -4',null,white,2);
   });
   at(-126,4,-.34-.26*q,1,()=>path('M-48 0L-25 -2L-23 -10L-17 -4L31 0L-17 4L-23 10L-25 2Z',bone,gold));
  }else if(id===10){
   at(-9,19-16*p,.13,.62+.38*p,()=>{
    oval(0,0,58,33,'#110e26',violet,3);
    for(const k of [-1,1])at(0,0,0,1,()=>{
     c.scale(1,k);
     path('M-59 0Q-37 63 53 16L68 -8Q39 17 14 11L28 5Q-21 19 -59 0Z',plum,ink);
     for(let j=-2;j<=2;j++)at(19*j+5*k,38-3*j*j-22*q,j*.19,.97-abs(j)*.13,()=>{
      path('M-9 0L-2 -24L8 0Z',wash(-24,24,white,ink,violet),light);
     });
    });
   });
  }else if(id===11){
   for(let j=0;j<4;j++){
    const r=S((a+.228-j*.032)/.138);
    const slash=u=>[-57+j*14+64*u-13*u*u,-52+6*j+80*u];
    brush(slash,8,coal,0,r);
    silk(slash,4.5,0,r,ruby);
    at(...slash(r),-.46,1,()=>{
     path('M-8 -29L-3 -35L5 -28L1 5Q-1 -16 -8 -29Z',wash(-40,45,coal,ruby,gold),light);
    });
   }
  }else if(id===12){
   for(const [X,Y,k] of [[-154,-6,1],[-56,-9,-1]])at(X,Y,-.17*k,.4+.6*sin(PI*(a+.4)/.87),()=>{
    oval(0,0,14,48,night,ink,2);
    oval(0,0,9,40,null,violet,2);
    for(let j=0;j<5;j++)nick(17*cos(T*j/5+a*9),49*sin(T*j/5+a*9),.7,.29);
   });
   const emerge=S((a+.158)/.163);
   const leap=a<-.16?-190+55*S((a+.35)/.19):-58+61*emerge;
   at(leap,-14*sin(PI*emerge),.16,.38+.62*abs(2*S((a+.36)/.36)-1),()=>{
    path('M-62 -15L-23 -12L-37 -32L-9 -19L-1 -42L6 -22L23 -8L11 -4L21 1L5 8L-6 5L11 20L-10 19L-39 5L-55 16L-48 0L-75 -8L-36 -4Z',plum,ink,1.7);
    path('M-6 -16L12 -10L0 -8ZM-42 -5L-11 2L-29 2Z',white);
    for(let j=0;j<3;j++)path('M'+(j*7-7)+' 16l6 9l1 -8Z',light);
   });
  }else if(id===13){
   const back=1-S(a/.174),r=flight*back;
   at(-125,0,a*3,1,()=>{
    for(let j=0;j<8;j++)at(0,0,j*PI/4,1,()=>{
     path('M-12 -36L12 -36L7 -23L-7 -23Z',rock,gold,1.3);
     path('M-6 -31H6',null,cyan,2);
    });
    mist(0,0,32,'#699cffbb');nick(0,0,-a*3,1.3,cyan);
   });
   for(let j=-1;j<=1;j++){
    const y=j*27*sin(PI*r);
    at(-125+r*(128-j*j*14),y,.25*j*cos(PI*r),1-.24*abs(j),()=>{
     silk(u=>[-61*u,-j*8*u],3);
     path('M-24 0L-6 -11L24 0L-6 11Z',wash(-11,22,white,cyan,blue),light);
     path('M-24 0H24L-6 6Z',blue,ink);
    });
   }
  }else if(id===14){
   const spin=PI*(p+drift);
   for(const k of [-1,1]){
    const curve=u=>[-70-72*cos(PI*u),k*30*sin(T*u)];
    silk(curve,2.5,0,(p+drift),gold);
    at(-70-72*cos(spin),k*30*sin(2*spin),k*(spin*1.5+.38),1,()=>{
     path('M-32 6Q0 -37 31 7Q4 -8 -3 7L-3 18L-10 18L-9 5Q-17 -2 -32 6Z',night,gold,2);
     path('M-32 6Q0 -37 31 7Q0 -24 -32 6Z',white);
     nick(-5,-3,0,.53,cyan);
    });
   }
  }
 });
 }
 if(id>=165){paintOldRealm(id-165);c.restore();return;}
 function paintOldRealm(id){
  const rock='#3a3541';
 fade(fadeHit,()=>{
  const jade='#5bffca',q=S((a+.16)/.19);
  const blue='#24477b',violet='#523682',cyan='#64edff',night='#14233c';
  const jadeBlue='#45dfcf',coal='#311b29';
  const bone='#ffe4bb',plum='#421b55',sea='#317c9c';
  const flight=S((a+.198)/.198),tip=-168*(1-flight)+drift*18;
  if(id===0){
   ripple(-12,42,46*p,1.6,jade);
   at(-6,43-34*p,.12,.45+.55*p,()=>{
    mist(0,0,41,'#47faaa99');
    for(let j=-2;j<=2;j++){
     at(5*j,20,j*.27+.1,1-abs(j)*.13,()=>{
      path('M-3 0L-5 -24L0 -27L5 -24L3 0Z',bone,night);
      oval(0,-26,5,5,jade,night);
      at(0,-27,(-.37*j+.33)*q,1,()=>{
       path('M-4 0L-5 -18L0 -22L5 -17L4 0Z',bone,night);
       at(0,-19,q*.82,1,()=>path('M-4 0L-3 -16L0 -24L4 -2Z',white,deep));
      });
     });
    }
   });
  }else if(id===1){
   at(-94+85*q,-70+61*q,.54,1,()=>{
    for(let j=-1;j<=1;j++)silk(u=>[-u*74,j*(15+5*u)+sin(u*8+a*19)*5],9-3*abs(j));
    path('M-56 -17L-27 -24L-17 -34L10 -30L22 -9L16 19L-13 30L-51 16Z',wash(-30,60,coal,ruby,coal),gold,2);
    for(let j=-1;j<=1;j++)at(2,j*16,-j*.14,1,()=>path('M-15 -7L6 -9L19 -3L15 6L-9 8Z',rock,ink,2.2));
    path('M-49 -6L-29 1L-23 -16L-17 -4L-4 -10L-13 4L-25 10Z',light,gold);
   });
   for(let j=0;j<7;j++)silk(u=>[(j-3)*16*u,15-110*u*(1-u)*(1+sin(j)*.46)],3,0,S((a+.06)/.13));
  }else if(id===2){
   const fork=-132+100*flight;
   const tongue=u=>[-133+(fork+133)*u,7*sin(6*u)*sin(PI*u)];
   brush(tongue,8,blue);silk(tongue,4,0,1,cyan);
   for(const k of [-1,1])at(fork,0,0,1,()=>{
    c.scale(1,k);
    path('M-5 0L15 17L18 10L41 19L22 2L16 8Z',cyan,white);
    path('M-58 0L-44 14L-31 9L-17 23L4 8L18 26L34 21',null,ink,1.6);
   });
   nick(fork,0,0,.68);
  }else if(id===3){
   for(const j of [-1,1,0]){
    const r=S((a+.27-.026*(j+1))/(.27-.026*(j+1)));
    fade(j?.74:.98,()=>at(-159+160*r+drift*21,j*46*sin(PI*r),-j*.6*r,1,()=>{
     silk(u=>[-109*u,j*6*u*u],4,0,1,j?ink:cyan);
     path('M6 0L-18 -8L-12 0L-18 8ZM-47 0L-62 -8L-80 -8L-69 0L-80 8L-62 8Z',j?violet:blue,light,1.4);
     path('M-69 0H0',null,white,2);
    }));
   }
  }else if(id===4){
   at(-87+73*p,-30+30*p,a*2,1-.69*drift,()=>{
    mist(0,0,65,'#8d39ffc9');
    for(let j=0;j<8;j++)at(0,0,j*PI/4,1,()=>{
     silk(u=>[(27+31*u)*cos(u),(27+31*u)*sin(u)],2,0,1,gold);
     at(52-26*q,0,.785,1,()=>path('M-4 -4H4V4H-4ZM-8 0H0V7',plum,gold));
    });
    oval(0,0,29,29,'#09051a',gold,2);
    path('M-17 -21Q22 -22 23 14Q37 -24 -17 -21',ink,light);
   });
  }else if(id===5){
   at(-32*(1-p),0,.53+.45*p,.18+.82*p,()=>{
    mist(0,0,58,'#afefffaa');
    for(let j=0;j<6;j++)at(0,0,j*PI/3,1,()=>{
     at(0,-drift*30,0,1,()=>{
      path('M0 -5L-8 -22L0 -54L8 -22Z',wash(-54,49,light,ink,blue),white);
      path('M0 -7V-52M0 -18L-14 -32M0 -18L14 -32',null,white,2);
      path('M0 -25L0 -45L5 -23Z',sea);
     });
    });
    nick(0,0,-.53,1.1);
   });
  }else if(id===6){
   const marks=[[-163,-6],[-102,-43],[-61,6],[0,-5]];
   for(let j=1;j<4;j++){
    const [X,Y]=marks[j],[U,V]=marks[j-1],r=S((a+.32-(j-1)*.102)/.107);
    if(!r)continue;
    at(X,Y,PI/4,r,()=>{
     path('M-10 -10H10V10H-10Z',blue,gold,2);
     path('M-8 0H8M0 -8V8',null,white,2);
    });
    at(U,V,Math.atan2(Y-V,X-U),1,()=>{
     c.scale(Math.hypot(Y-V,X-U)*r/60,1);
     path('M0 0L29 -9L26 0L60 0L19 10L23 1Z',gold,white,2);
    });
   }
  }else if(id===7){
   const gem=(X,Y,s)=>at(X,Y,0,s,()=>{
    path('M0 -18L11 -4L7 9L0 17L-10 4L-9 -8Z',wash(-17,34,white,jade,deep),gold,1.5);
    path('M0 -17L4 0L0 17L-5 -1Z',sea,white);
   });
   at(-121,-4,0,.6+.4*p,()=>{
    path('M0 -36L-36 21H36Z','#15695255',gold);
    gem(0,-36,1);gem(-36,21,.8);gem(36,21,.8);
    mist(0,0,30,'#69ffdd99');nick(0,0,a,1,jade);
    silk(u=>[127*u,4*u],9,0,flight,jade);
   });
  }else if(id===8){
   at(-72,17,1.18-1.65*q,1,()=>{
    for(let j=0;j<6;j++)at(15+j*12,3-j*2,.24*sin(11*a+j),.55+.36*sin(j*1.9+14*a)**2,()=>{
     path('M-7 0Q-15 14 -3 28L-6 48Q7 36 3 19L9 27L7 0Z',wash(0,48,gold,ruby,'#ce211100'));
    });
    path('M-31 -4H-3V-14L4 -11L5 -5Q67 -3 96 -39Q86 16 5 6L1 17L-6 14L-4 4H-31Z',wash(-26,38,ruby,steel,light),gold,2);
    path('M6 4Q66 12 91 -30',null,white,2);
   });
  }else if(id===9){
   const stars=[[-117,-26],[-98,-14],[-76,-18],[-56,-8],[-34,-24],[-13,-14],[-36,0]];
   for(let j=0;j<7;j++)if(p>j*.12){
    const [X,Y]=stars[j];
    if(j)brush(u=>[X+(stars[j-1][0]-X)*u,Y+(stars[j-1][1]-Y)*u],1,cyan);
    nick(X,Y,a*.75,.24+.13*sin(j+12*a));
   }
   at(-81-78*(1-q),1,0,1,()=>{
    path('M-32 -3H-5L0 -16L6 -5L73 -3L90 0L73 4L6 6L0 16L-5 3H-32Z',blue,gold);
    path('M0 0L12 -4L90 0Z',white,cyan);
    nick(83,0,0,.45+flash);
   });
  }else if(id===10){
   at(-142,14,-.43,1,()=>{
    for(let j=0;j<9;j++)at(0,0,(j-4)*.21*p,1,()=>{
     path('M0 0L40 -6L47 -4L47 6L40 7Z',j%2?deep:'#307977',gold);
     path('M25 -4L26 4M40 -5V6',null,light);
    });
    oval(0,0,5,5,steel,gold);
   });
   for(let j=0;j<3;j++){
    const r=S((a+.31-.048*j)/.24);
    const line=u=>[-125+131*r*u+9*cos(u*8),-26+j*19+11*sin(7*u+j*.6)];
    silk(line,4.8-j*.8,0,1,'#8fe7da');
    const [X,Y]=line(1);
    silk(u=>[X+12*u*sin(u*7),Y+12*u*cos(u*7)],2);
   }
  }else if(id===11){
   at(-118+122*flight,-82+88*flight,.62,1,()=>{
    path('M-123 -4H-33V4H-123Z',ruby,gold,2);
    path('M8 0L-32 -12L-26 -4L-65 -21L-53 -5L-72 0L-53 5L-65 21L-26 4L-32 12Z',wash(-19,38,gold,ruby,gold),light,1.6);
    path('M-53 0L-28 -5L6 0L-28 5Z',light);
    for(let j=-1;j<=1;j++)silk(u=>[-50-59*u,j*9+4*sin(8*u+13*a)],4);
   });
   fade(q,()=>{ripple(1,23,41*q,2,gold);ripple(1,23,25*q,1,ruby)});
  }else if(id===12){
   for(let j=0;j<3;j++){
    const r=S((a+.32-j*.065)/.194);
    at(-145+159*r+drift*30,-54+j*24+(53-j*24)*r,.44-.15*j,1,()=>{
     brush(u=>[-141*u,8*u*sin(4*u+j)],5,plum);
     path('M-98 -3H-81L-72 -12L-68 -5L-15 -5L5 0L-15 5L-68 5L-72 12L-81 3H-98Z',night,ink,1.5);
     path('M-71 0H4M-60 -4L-50 0L-60 4',null,light);
     nick(-73,0,.4,.35);
    });
   }
  }else if(id===13){
   at(-95+71*q,85*(1-p),.04,1,()=>{
    path('M-23 -28L-5 -46L19 -34L26 28L3 43L-21 29Z',wash(-36,75,'#848580',rock,steel),gold,2);
    path('M-6 -46L-5 41M18 -33L-6 -18L-22 -27M-19 25L-5 36L24 19',null,ink,2);
    path('M-1 -8L17 -19V12L2 21V1L11 -5V8L7 10',null,jade,2.6);
    for(let j=0;j<6;j++)oval(-37-10*j*q,34+7*sin(j*4)-18*sin(q*PI),6-j*.6,4,rock,gold,1,j);
   });
  }else if(id===14){
   at(-37,-19,0,p+.02,()=>{
    path('M0 -76L-9 -44L-7 -34L-21 -2L-13 8L-17 35L0 69L4 25L19 -1L11 -17L15 -39Z','#09071b',ink,2);
    path('M0 -58L-3 -24L5 -17L-7 15L1 51',null,violet,3);
   });
   at(-94,0,-1.04+1.22*q,1,()=>{
    path('M-25 -3H75V3H-25Z',violet,gold);
    path('M55 0L37 -20Q77 -12 83 -53Q129 -8 91 44Q85 15 49 18Z',wash(-48,85,plum,steel,violet),ink,2);
    path('M83 -53Q129 -8 91 44Q112 -4 83 -53Z',ink,white,1.6);
    nick(65,0,0,.74);
   });
  }
 });
 }
 if(id>=150){paintOldGuard(id-150);c.restore();return;}
 function paintOldGuard(id){
  const rock='#3a3541';
 fade(fadeHit,()=>{
  const jade='#5bffca',q=S((a+.16)/.19);
  const blue='#24477b',violet='#523682',cyan='#64edff',night='#14233c';
  const jadeBlue='#45dfcf',coal='#311b29';
  const bone='#ffe4bb',plum='#421b55',sea='#317c9c';
  const flight=S((a+.198)/.198),tip=-168*(1-flight)+drift*18;
  if(id===0){
   const y=-37*(1-p)-25*sin(p*PI);
   for(let j=0;j<3;j++)silk(u=>[x-92+92*u,y+(1-u)*(15*sin(u*6+12*a+j)+j*7)],6-j*2);
   at(x,y,.55*p,.55+.45*p,()=>{
    mist(0,0,36,'#ff6200bb');
    path('M14 0L5 -6Q-3 -32 -39 -30L-22 -20L-36 -21L-14 -6L-44 4L-17 6Q-30 13 -31 29Q-9 23 1 6Z',wash(-24,52,ruby,gold,ruby),light);
    path('M-29 -26L-4 -5L-18 -13M-22 20L-6 5L-18 10M-28 2Q-4 -7 10 0Q2 8 -28 2',white);
    oval(2,-2,2,2,deep);
   });
  }else if(id===1){
   for(let j=2;j>=0;j--)at(-16-j*28-(1-q)*(105-j*18),0,(1-q)*.42,1-j*.12,()=>{
    path('M-16 -19L8 -23L17 -11V15L7 22L-16 18L-21 -3Z',wash(-21,43,'#b97e55',rock,steel),gold,1.5);
    path('M-15 -18L3 -10L15 -13M3 -10L4 15L-13 19M-16 3L-7 -5L-2 4L-9 10Z',null,ink,2);
    if(!j)for(let k=-1;k<2;k++)path('M5 '+k*10+'l12 -2',null,light,2);
   });
  }else if(id===2){
   at(-70*(1-q),0,-.83*(1-p),1,()=>{
    path('M-104 -7L-67 -4L-57 -20L-54 -8L-17 -5L8 0L-39 7L-55 6L-62 17L-68 5L-104 7Z',wash(-9,18,bone,white,'#836954'),steel,2);
    path('M-56 1L5 0M-39 -6L-33 0L-36 5M-25 4L-21 0',null,rock);
    for(let j=0;j<4;j++)oval(-70-j*8,-3,4,9,bone,rock,1,-.2);
    nick(-56,0,.32,.56,jade);
   });
  }else if(id===3){
   at(-33-99*(1-p),0,-.36+.55*p,1,()=>{
    for(let j=2;j>=0;j--)at(-13*j,6*j,0,1,()=>{
     path('M-30 -21Q2 -45 24 -24L35 1L25 23L-32 31L-17 13Z',wash(-32,61,'#97a8b9',steel,'#48536b'),gold,2);
     path('M-25 -20Q10 -34 19 -18L27 2L18 15L-18 22',null,gold);
     for(let k=-1;k<=1;k++)oval(21-abs(k)*9,k*15,3,3,gold,steel);
    });
   });
   for(let j=0;j<6;j++)silk(u=>[-u*54*q,(j-2.6)*(6+u*10)],1.6);
  }else if(id===4){
   for(let j=0;j<12;j++)mist(-164+j*11,(-1)**j*(7+23*p)+7*sin(j+9*a),32,'#d2fffd77');
   at(tip,0,0,1,()=>{
    silk(u=>[-151*u,6*u*sin(u*9+a*14)],3);
    path('M-95 0H0',null,deep,4);
    path('M-95 0H0',null,light,1.6);
    path('M7 0L-16 -6L-11 0L-16 6ZM-62 0L-79 -9L-98 -8L-90 0L-98 8L-79 9Z',white,ink);
   });
  }else if(id===5){
   for(let j=0;j<6;j++){
    const r=56-7*j;
    const curve=u=>[x-33+r*cos(u*4+j+17*a)+(3-j)*7,-45+j*11+sin(u*4+j+17*a)*9];
    brush(curve,10,night);silk(curve,2,0,1,'#7984d7');
   }
   at(x-27,-13,.86,.8,()=>{
    oval(0,3,16,10,night,ink);
    for(let j=-1;j<=1;j++)at(j*12,abs(j)*4,.26*j,1,()=>path('M-5 -7L0 -26L5 -7Z',steel,white));
   });
  }else if(id===6){
   for(const k of [-1,1])at(-64-58*(1-p),0,k*(.92-1.11*q*q),1,()=>{
    c.scale(1,k);
    path('M-34 -4H-9L-5 -15L0 -6Q40 -15 90 7Q52 2 1 6L-7 13L-10 4H-34Z',night,ink,2);
    path('M4 2Q37 -8 90 7Q61 -4 4 -4Z',violet,light);
    oval(-5,0,4,4,white,plum);
   });
   fade(q,()=>silk(u=>[-73+98*u,0],3));
  }else if(id===7){
   const y=-38+10*p;
   at(-137,y,.23,1,()=>{
    path('M0 2V74',null,plum,8);path('M0 2V74',null,gold,2);
    mist(0,-10,38,'#cb70ffbb');
    path('M-9 -9Q-24 -20 -12 -40Q-14 -25 -5 -24L1 -49Q20 -25 10 -8Z',violet,ink);
    path('M-12 8Q-25 -18 0 -19Q23 -17 13 6L8 10L6 17H-7L-8 10Z',bone,plum,2);
    pair(()=>oval(7,-2,5,6,plum,ink));
   });
   for(const k of [-1,1]){
    const line=u=>[-137+137*u,y*(1-u)+k*(8+13*sin(9*u-a*15))*sin(u*PI)];
    silk(line,5,0,p);mist(...line(p),13,'#ddabffcc');
   }
  }else if(id===8){
   at(-145,-22,PI,1,()=>{
    pair(()=>{
     path('M0 0Q24 -48 60 -28Q39 -23 40 -5Q23 -14 17 11L0 19',night,ink);
     path('M0 0Q23 -37 40 -5M0 0L17 11',null,violet,3);
    });
    path('M-15 4L-18 -23L-5 -13H6L18 -23L14 7L0 18Z',plum,light);
    oval(0,7,5,7,night,ink);
   });
   for(let j=0;j<5;j++){
    const u=S((a+.32-.047*j)/.32);
    if(u>0)at(-146+146*u,-12*(1-u),-.08,.26+.74*u,()=>{
     oval(0,0,13,40,'#846bdf22',ink,2);
     silk(t=>[13*cos(PI*(t-.5)),40*sin(PI*(t-.5))],3);
    });
   }
  }else if(id===9){
   at(-63-61*(1-p),0,0,1,()=>{
    oval(-8,0,32,25,rock,gold,2);
    for(const k of [-1,1])at(0,0,k*(.61-.6*q),1,()=>{
     c.scale(1,k);
     path('M-10 0L-17 21L7 32L41 28Q74 21 80 0L57 9L48 1L39 11L26 4L17 11Z',wash(0,31,steel,rock,'#bc5027'),gold,2);
     path('M-7 17L16 24L45 19L65 10M12 23L20 12',null,ink,2);
    });
    oval(-8,0,9,9,deep,gold);nick(-8,0,0,.4);
   });
  }else if(id===10){
   at(-152,0,0,1,()=>{
    path('M-52 -7L23 -5V5L-52 7Z',deep,gold,2);
    for(const k of [-1,1]){
     c.save();c.scale(1,k);
     path('M0 0L5 22L-25 45L-10 20L-10 0Z',steel,gold,2);
     brush(u=>[-25+u*(6-30*(1-flight)),45*(1-u)],2,bone);c.restore();
    }
    at(-34,0,p*2,1,()=>{
     oval(0,0,11,11,rock,gold);
     for(let j=0;j<8;j++)at(0,0,j*PI/4,1,()=>path('M8 0H14',null,gold,3));
    });
   });
   at(tip,0,0,1,()=>{
    path('M-74 -4H-23V-9L4 -4V4L-23 9V4H-74Z',steel,gold,2);
    path('M-122 0H0L-20 6V0Z',white,ink,2);
   });
  }else if(id===11){
   at(-82,15,.8*q,1,()=>{
    path('M-37 0L-34 -23L9 -27L31 -11L17 17H-25Z',rock,ink);
    for(let j=0;j<4;j++)oval(j*13-20,-26,7,17,deep,gold,1,.4);
   });
   for(let j=0;j<5;j++)at(-105+j*24,27-(15+j*8)*S((a+.31-j*.05)/.14),-.13-j*.13*q,1,()=>{
    path('M-15 -11L11 -15L17 3L6 19L-11 11Z',wash(-15,31,'#bc8546',deep,rock),ink);
    path('M-15 -11L10 -15L3 -8L-9 -5Z',gold);
    oval(9,-20-10*p,4,3,rock,ink);
   });
  }else if(id===12){
   at(-147,0,0,1,()=>{
    for(const k of [-1,1]){
     c.save();c.scale(1,k);
     path('M0 0Q22 15 6 35L-18 48L-8 34L-16 33Q6 25 -5 0Z',bone,jade,1.6);
     for(let j=0;j<4;j++)oval(4,j*7,5,3,deep,light);
     brush(u=>[-18+u*(17-36*(1-flight)),48*(1-u)],1.6,jade);c.restore();
    }
   });
   at(tip,0,0,1,()=>{
    for(const k of [-1,1])silk(u=>[-19-124*u,k*(7+9*sin(10*u+11*a))*u],5,0,1,jade);
    path('M10 0L-23 -13L-14 -3L-67 -2L-74 -8L-81 0L-74 8L-67 2L-14 3L-23 13Z',deep,jade,2);
    path('M-72 0H4L-17 -4L-11 0Z',bone,white);
   });
  }else if(id===13){
   for(let j=0;j<3;j++){
    const r=S((a+.31-j*.121)/.076);
    if(r)at(-117+j*58,j===1?-22:5,PI/2-.15,r*(.72+j*.15),()=>{
     mist(0,0,31,'#ff3900aa');
     path('M-11 5Q0 -16 11 5L16 19L6 16L0 28L-5 17L-15 19Z',coal,ink,2);
     for(let k=-1;k<=1;k++)at(12*k,4*abs(k),.36*k,1,()=>path('M-5 -8L0 -23L5 -8L0 -4Z',ruby,light,1.5));
     oval(0,9,7,6,ruby,gold,1.8);
    });
   }
  }else if(id===14){
   for(let j=0;j<2;j++)fade(S((a+.4-j*.16)/.08),()=>at(j?48:-91,j?-24:6,j?-.45:.49,1,()=>{
    mist(0,0,38,'#ae58ff99');
    path('M0 -16L10 -12L23 -28L18 5L0 23L-18 5L-23 -28L-10 -12Z',night,ink,1.5);
    pair(()=>path('M2 3L15 -5L9 4L6 11Z',light,ink));
    path('M0 -14L3 -7L0 -3L-3 -7Z',ink);
   }));
   at(55+29*(1-q),-29,-.9+.4*q,1,()=>{
    path('M-76 0L-6 -6L-2 -13L2 -4L22 -3V3L2 4L-2 13L-6 6Z',plum,light);
    silk(u=>[-76+72*u,0],3);
   });
  }
 });
 }
 if(id>=135){paintLegacy(id-135);c.restore();return;}
 function paintLegacy(id){
  const rock='#3a3541';
 fade(fadeHit,()=>{
  const jade='#5bffca',q=S((a+.16)/.19);
  const blue='#24477b',violet='#523682',cyan='#64edff',night='#14233c';
  const jadeBlue='#45dfcf',coal='#311b29';
  const bone='#ffe4bb',plum='#421b55',sea='#317c9c';
  function foldedWing(X,Y,r,size,col){
   at(X,Y,r,size,()=>{
    path('M0 0Q-9 -48 53 -61L77 -53Q53 -37 64 -14Q43 -23 37 0Q17 -12 0 13Z',wash(-59,70,col,deep,night),light,1.7);
    path('M0 1L53 -60L37 -33L64 -14M37 -33V0M37 -33L77 -53',null,gold,1.3);
   });
  }
  if(id===0){
   at(-66+74*q,0,.06,1,()=>{
    path('M-152 0H-27',null,plum,7);path('M-142 -2H-34',null,gold,2);
    path('M-60 0L-26 -6L9 0L-26 6Z',gold,white);
    for(const k of [-1,1]){
     c.save();c.scale(1,k);
     path('M-54 0Q-42 17 -25 17L-5 13L-16 23L-17 20Q-47 34 -61 0Z',ink,gold,2);
     c.restore();
    }
   });
   fade(p,()=>pair(()=>at(14+26*drift,27,0,.79*q,()=>{
    path('M0 9Q14 7 17 -13C27 -72 78 -38 56 -19Q62 -43 37 -23L43 -13L27 2L52 -3Q37 18 0 9',wash(-41,55,white,ink,deep),light,1.6);
    silk(u=>[7+49*u,8-37*u+12*sin(6*u)],2,0,1,cyan);
   })));
  }else if(id===1){
   at(x,0,.1,1,()=>{
    for(let j=0;j<3;j++)at(-94+j*14,-3*sin(9*p+j),0,1-j*.1,()=>{
     path('M-13 -28L14 -24L17 16L-8 27L-14 14Z',wash(-27,56,gold,deep,night),gold,2);
     oval(3,0,6,6,deep,light);
    });
    path('M-66 -24L17 0L-66 24Z',wash(-24,48,bone,ink,deep,bone),light,2);
    for(let j=0;j<5;j++)at(-58+j*14,0,0,1-j*.17,()=>{
     const d=sin(27*p)*8;
     path('M-4 -20Q'+(26+d)+' 0 7 17L1 18Q'+(12+d)+' 0 -11 -21Z',coal,gold);
    });
   });
  }else if(id===2){
   at(-126,-9-27*p,0,.96,()=>{
    path('M-23 -16L0 -33L23 -16L16 14H-16Z',wash(-25,40,deep,ink,plum),gold,2);
    path('M-25 -16H25M-20 14H20M-9 -15V14M9 -15V14M0 14V34',null,gold,3);
    nick(0,0,.07,.76);oval(0,-35,6,8,null,gold,2);
   });
   for(let j=-1;j<=1;j++){
    const m=S((a+.35-.045*j)/.355);
    const f=u=>[-125+132*u,-36+36*u+j*42*sin(PI*u)+9*sin(7*u)];
    silk(f,3,max(0,m-.73),m,j===0?cyan:ink);
    at(...f(m),.39*j,1,()=>{
     mist(0,0,21,'#a3ddffab');path('M-32 -12Q-24 5 -12 -6Q3 -14 7 1Q-8 19 -32 -12',ink,white);
    });
   }
  }else if(id===3){
   at(x-11,-27,0,.82,()=>pair(()=>foldedWing(0,0,-.8+1.28*q,.94,ink)));
   const tear=u=>[-51+91*u,-65+120*u];
   brush(tear,11,night,0,q);
   for(let j=-1;j<=1;j++)silk(u=>[tear(u)[0]+j*(18+8*sin(PI*u)),tear(u)[1]-j*10],2.8,0,q);
   at(...tear(q),.92,.87,()=>{
    for(let j=-1;j<=1;j++)at(-19,j*19,.13*j,1,()=>path('M-35 -9L-8 -12Q11 -9 26 8L-7 1L-29 10Z',bone,gold));
   });
  }else if(id===4){
   for(let j=-1;j<=1;j++){
    const f=u=>[-97+105*u,4+j*6-23*sin(PI*u)+9*sin(12*u+6*p)];
    silk(f,1.8,drift,p,jade);
   }
   at(-100+109*p-99*drift,0,.31,1,()=>{
    for(let j=0;j<3;j++)oval(0,0,30-6*j,16+j*3,null,j?light:jade,1.6,j*1.9+3*p);
    nick(0,0,p,.54,jade);
   });
  }else if(id===5){
   const bounce=u=>[-175+191*u,17-abs(sin(2*PI*u))*48-12*u];
   const m=S((a+.384)/.413);
   silk(bounce,2.1,max(0,m-.84),m,jade);
   for(let j=0;j<2;j++)fade(S((m-.5*j)/.14),()=>ripple(-175+95*j,19-6*j,25,1,gold));
   at(...bounce(m),m*7,1,()=>{
    oval(0,0,17,17,wash(-15,32,white,jade,deep),gold,2);
    oval(0,0,13,7,null,gold,1.8,.45);nick(6,-6,.5,.58);
   });
  }else if(id===6){
   at(x-15,-15,-.09,1,()=>{
    pair(()=>foldedWing(0,-18,1.12+.58*q,.74,jadeBlue));
    path('M-12 -20L-8 4L0 -3L9 6L13 -20Z',night,gold);
    for(let k of [-1,1])silk(u=>[k*(71-133*u),-27+57*u*u],2.4,0,q,cyan);
   });
  }else if(id===7){
   at(-111,-17,0,.93,()=>{
    mist(0,0,51,'#60ffd499');
    path('M-31 -27L-13 -19L-22 -39L3 -24L28 -32L21 -8L26 8L8 22L-17 20L-35 -3Z',wash(-31,52,jade,deep,night),light);
    path('M-19 -12L-2 -5L-13 -2ZM17 -12L4 -5L15 -2Z',gold,white);
    oval(0,10,7,6,night,jade);
   });
   for(let j=0;j<6;j++){
    const m=S((a+.348-j*.043)/.246);
    at(-111+126*m,-8+sin(j*5)*m*29,-.24+.14*j,.68+.22*cos(j),()=>{
     path('M-32 0L-11 -4L-18 -13Q6 -5 6 0Q-3 14 -32 0',jade,light);oval(0,0,4,4,white);
    });
   }
  }else if(id===8){
   at(-82+78*q,24-24*p,-1.35+1.21*q,1,()=>{
    path('M-54 -8L-82 -11L-118 1L-81 7L-54 6Z',wash(-10,18,white,steel,deep),gold);
    path('M-63 -20L-52 -6V8L-66 19L-58 0Z',gold,white);
    path('M-54 0H-10',null,coal,13);
    for(let j=0;j<5;j++)path('M'+(-51+j*8)+' -6l5 12',null,ink,2);
    oval(0,0,15,15,null,gold,6);oval(0,0,11,11,null,light,1.5);
    nick(16,0,.15,.72*flash);
   });
  }else if(id===9){
   for(let j=0;j<2;j++){
    const m=S((a+.357-j*.119)/.294);
    const arc=u=>[-192+(186+22*j)*u,-39+39*u-(83-j*27)*sin(PI*u)];
    silk(arc,1.7,max(0,m-.68),m);
    at(...arc(m),Math.atan2(39-(83-j*27)*PI*cos(m*PI),186+22*j),.88,()=>{
     path('M-71 0H0',null,'#805025',4);path('M-71 -1H0',null,gold,1.4);
     path('M-10 -7L10 0L-10 7L-5 0Z',deep,light);
     path('M-51 0L-73 -8L-69 0L-73 8Z',white,ink);
    });
   }
  }else if(id===10){
   at(x,0,-.24+.27*q,1,()=>{
    path('M-94 17L-74 -7L-98 -13L-64 -23L-74 -49L-41 -32L-20 -11L13 -5L6 6L-23 10L-42 31L-48 17L-74 32L-66 10Z',wash(-41,69,ink,rock,night),gold,1.5);
    path('M-65 -38L-47 -30L-57 -20ZM-47 -19L-21 -9L-37 -8Z',gold);
    path('M-43 -15L-27 -10L-37 -9Z',white);oval(8,-4,6,5,coal,light);
    at(-30,3,.87*(1-q)+.14,1,()=>{
     path('M-10 -2L39 3L28 10L-13 11Z',rock,ink);
     path('M8 1L14 -11L18 1L26 -5L29 3Z',bone);
    });
    path('M-20 1L-13 13L-8 2L-3 9L2 0Z',bone,white);
   });
  }else if(id===11){
   for(let j=0;j<3;j++){
    const m=S((a+.348-.103*j)/.146);
    at(-56+j*8,-39+24*j,.04,.92*m,()=>{
     pair(()=>{
      path('M0 0L34 -24L48 -10L46 9L36 0L31 -12L7 8Z',wash(-22,32,gold,rock,deep),gold,1.6);
      path('M43 -1L46 22L53 6L48 -9Z',white,ink);
      oval(31,-14,5,6,deep,gold);
      nick(46,20,.25,.66*exp(-abs(a+.211-.103*j)*20));
     });
    });
   }
  }else if(id===12){
   at(-103,1,0,1,()=>pair(()=>at(0,0,q*.69,1,()=>{
    path('M0 -35L28 -21L34 11L0 28Z',wash(-35,64,jadeBlue,deep,night),gold,1.6);
    path('M8 -14L21 -5L8 6Z',jade,light);
   })));
   for(let j=-1;j<=1;j++){
    const m=S((a+.208-.08*j)/.205);
    at(-99+111*m,j*(9+23*m),j*.25,.92,()=>{
     path('M-33 0L-18 -14L6 -7L17 0L4 9L-17 14Z',wash(-15,28,ink,night,deep),gold,1.5);
     path('M-20 0L-9 -6L9 0L-9 5Z',jade,light);
    });
   }
  }else if(id===13){
   for(let j=0;j<3;j++)silk(u=>[-162+166*u,12-9*j+7*sin(u*12+j)],2,0,p,jade);
   at(-164+171*p,-36*sin(PI*p),-.09+.15*p,.96,()=>{
    path('M-149 4L-169 -16Q-126 0 -108 -12L-70 -17L-47 -15L-26 -36L-29 -17L-12 -6L9 -3L0 7L-31 10L-13 18L18 16L24 22L-21 27L-53 10L-93 7L-116 22L-138 18L-111 0Z',wash(-31,58,jade,deep,night),ink,1.8);
    path('M-58 -15L-79 -29L-43 -24L-46 -35L-24 -14M-98 -4L-120 7L-139 4L-126 0',jade,light);
    path('M-27 -10L-15 -6L-25 -4Z',white);
    silk(u=>[-151+109*u,-3-15*sin(u*PI)],2,0,1,cyan);
   });
  }else{
   const t=S((a+.328)/.341);
   silk(u=>[-163+186*u,-27*sin(PI*u)-22+37*u],3,0,t,ink);
   at(-154+152*t,-23+25*t-32*sin(PI*t),T*1.5*(t-1)+.47,.98,()=>{
    for(let j=0;j<2;j++)silk(u=>[-59-48*u,15*sin(6*u+6*t)+u*17*j],4,0,1,j?violet:night);
    path('M-68 0H-28',null,night,8);
    path('M-29 -15L-18 -9L22 0L-19 10L-29 16L-34 0Z',wash(-11,22,white,ink,deep,night),gold,1.4);
    path('M-25 0L12 0',null,white);oval(-61,0,7,7,null,gold,2);
   });
  }
 });
 }
 if(id>=120){paintChaos(id-120);c.restore();return;}
 function paintChaos(id){
  const rock='#3a3541';
 fade(fadeHit,()=>{
  const jade='#5bffca',q=S((a+.16)/.19);
  const blue='#24477b',violet='#523682',cyan='#64edff',night='#14233c';
  const jadeBlue='#45dfcf',coal='#311b29';
  const bone='#ffe4bb',plum='#421b55',sea='#317c9c';
  function crescent(X,Y,r,s,col=gold){
   at(X,Y,r,s,()=>path('M-8 -35Q49 -2 -9 37Q20 0 -8 -35',wash(-35,72,white,col,deep),light,1.4));
  }
  if(id===0){
   at(-91,-24,-1.16+1.43*q,1,()=>{
    path('M-16 0H77',null,night,10);path('M-16 -3H75',null,gold,3);
    at(77,0,4*p,1,()=>{
     for(let k=0;k<8;k++)at(0,0,k*T/8,1,()=>path('M-9 -22L0 -38L9 -22Z',gold,white));
     oval(0,0,27,27,wash(-24,51,ink,deep,night),gold,3);
     oval(0,0,21,21,null,light);
     silk(u=>[18*u*cos(11*u),18*u*sin(11*u)],2.7,0,1,jade);
    });
   });
  }else if(id===1){
   const tilt=.41*cos(p*PI*1.3)+.61*q;
   at(-30,-39,tilt,1,()=>{
    path('M-54 0Q0 -12 54 0L39 5H-39Z',deep,gold,1.7);
    oval(0,-4,9,9,jade,gold,2);
    for(const k of [-1,1])at(k*46,0,-tilt,1,()=>{
     path('M-20 45L0 0L20 45M0 1V44',null,gold,1.7);
     path('M-23 43Q0 68 23 43Z',wash(43,17,light,ink,deep),gold,2);
     if(k>0)at(0,-24+65*q,0,1,()=>{
      path('M-12 0L-7 -14H7L12 0Z',gold,light);
      oval(0,-17,5,5,deep,gold,2);
     });
    });
   });
   nick(12,21,0,flash,gold);
  }else if(id===2){
   at(-83,18,1.05-1.52*q,1,()=>{
    path('M-33 0H32',null,deep,7);path('M-33 -2H29',null,gold,2);
    path('M23 -15Q65 -6 116 -39Q100 21 21 11L36 -1Z',wash(-29,44,light,ink,deep,white),gold,1.7);
    path('M23 -13L33 18L16 5Z',jadeBlue,gold);
    for(let j=0;j<6;j++)at(40+10*j,-7-j*j*.47,-.46,S((a+.31-.04*j)/.12),()=>path('M-7 0L0 -13L7 0Q1 9 -7 0',gold,light));
   });
   silk(u=>[-79+114*u,35-99*u*u],2.8,0,q);
  }else if(id===3){
   at(-80,-68,-.7+1.51*q,1,()=>{
    path('M-23 0H15',null,gold,7);
    path('M-5 -27L25 0L-5 27L6 0Z',deep,gold,2);
    path('M14 -15H83L121 0L85 15H14Z',wash(-15,32,white,deep,night,gold),light,2);
    path('M11 0L61 -8L55 3L103 0L41 10L45 0Z',gold,white);
   });
   fade(q,()=>pair(()=>path('M0 5L37 -9L30 6L64 1L28 15L32 -2Z',gold,white)));
  }else if(id===4){
   const t=S((a+.32)/.34)-S((a-.019)/.209);
   silk(u=>[-147+147*u,-19*sin(PI*u)],2,0,t);
   at(-151+153*t,-28*sin(PI*t)+26*drift,-.37,1,()=>{
    c.scale(1,.35+.48*t);
    at(0,0,10*(p+drift),1,()=>{
     oval(0,0,39,39,wash(-39,78,light,gold,deep),white,2);oval(0,0,31,31,deep,night);
     path('M-17 -21Q12 -38 25 -8Q30 23 0 26Q-26 28 -20 4Q-16 -12 0 -5L6 -16L9 -7L18 -4L8 4L0 1Q-13 2 -8 11Q14 25 17 -3Q12 -21 -17 -21',gold,light);
     for(let j=0;j<10;j++)spark(35*cos(j*T/10),35*sin(j*T/10),j,.54,white);
    });
   });
  }else if(id===5){
   at(-19,-49,0,1,()=>pair(()=>{
    for(let j=0;j<5;j++)at(0,0,-1.3+.78*p+.19*j,1,()=>{
     path('M0 0Q31 -20 89 -15L65 -3L74 -2Q30 13 0 0',wash(-15,25,white,gold,blue),light);
     path('M4 0L70 -10',null,gold);
    });
   }));
   for(let j=0;j<13;j++){
    const m=(p*.78+drift*.5+j*.31)%1;
    at(-102+j*11+24*m,-42+90*m,.32,1,()=>path('M0 -30L3 0L0 5L-2 0Z',wash(-30,34,'#65dcff11',cyan,white),null));
   }
   fade(q,()=>ripple(0,43,48+19*drift,2,cyan));
  }else if(id===6){
   for(const k of [-1,1]){
    const m=S((a+.164-k*.064)/.136);
    at(-7+k*21,-62+67*m+k*13,.37*k,m,()=>{
     mist(0,0,32,'#b088fc9a');
     path('M-17 10Q-17 2 0 -7Q17 0 17 10Q16 17 1 13Q-15 18 -17 10',deep,ink,2);
     for(let j=-1;j<=1;j++)at(12*j,-15+5*abs(j),.31*j,1,()=>{
      oval(0,0,5,8,ink,light);path('M-3 -6L0 -17L3 -6Z',white);
     });
    });
   }
  }else if(id===7){
   at(-26,0,0,1,()=>{
    pair(()=>crescent(64-32*q,0,0,.99,bone));
    path('M-33 0Q0 -47 33 0Q0 47 -33 0',night,ink,2);
    oval(0,0,18,22,wash(-18,39,white,ink,deep),gold);
    oval(0,0,10-8*q,19,night);oval(-6,-8,3,3,white);
    silk(u=>[-138+191*u,4*sin(8*u)*(1-q)],2.8,0,p);
   });
  }else if(id===8){
   at(x,0,-.14+.17*p,.47+.53*p,()=>{
    mist(0,0,72,'#6e46b3c9');
    pair(()=>at(37*drift,0,.57*drift,1,()=>{
     path('M1 -26L19 -31L41 -54L33 -15L25 20L3 39L9 13L1 5L10 -11Z',wash(-36,76,bone,ink,night),light,1.5);
     path('M7 -8L29 -18L19 0L7 3Z',night);
     path('M9 -4L24 -12L16 -3Z',jade);
     path('M31 -6L22 6L27 9L14 22',null,night,2);
     for(let j=0;j<3;j++)at(31+j*9,4+j*14-46*drift,j,1,()=>path('M-6 2L4 -13L3 7Z',deep,ink));
    }));
    path('M0 -45L9 -25L0 -12L-9 -25Z',deep,gold);nick(0,-26,.1,.53,jade);
   });
  }else if(id===9){
   for(let j=0;j<3;j++)oval(-43,18,68-j*14,17-j*3,j===2?night:null,ink,2,-.07);
   const arm=u=>{
    const b=4.65-5.2*u,r=66-46*u;
    return [-21+r*cos(b),-27-r*sin(b)*.83];
   };
   for(let j=0;j<29*p;j++){
    const t=j/29,[X,Y]=arm(t),[U,V]=arm(t+.04);
    path('M'+X+' '+Y+'L'+U+' '+V,null,deep,26-16*t);
   }
   silk(u=>[arm(u)[0]+3,arm(u)[1]-3],3,0,p,ink);
   for(let j=0;j<16*p;j++){
    const [X,Y]=arm(j/16);
    oval(X,Y,4.6-.17*j,3.4-.09*j,plum,bone,1.5);
   }
   at(...arm(p),-.5,.7,()=>path('M-8 -10Q24 11 -7 19Q7 11 -8 5Z',ink,gold));
  }else if(id===10){
   for(let j=2;j>=0;j--)fade(1-j*.29,()=>at(x-52*j,3-j*6,.06,.97-.1*j,()=>{
    path('M-70 37Q-31 4 -29 -22Q-23 -54 5 -42L28 -19L13 9L41 31L2 20L-32 42L-25 22Z',wash(-40,77,violet,night,deep),ink);
    path('M-23 -15Q-2 -52 21 -17L4 10Z',night,gold,1.6);
    path('M-13 -17Q2 -29 15 -16L4 3Z',wash(-28,31,white,ink,deep));
    path('M-45 33L-7 9L29 23',null,gold,1.5);
   }));
   silk(u=>[-162+208*u,29+9*sin(7*u)],2,0,p);
  }else if(id===11){
   at(x-8,0,-.13,1,()=>{
    for(let j=0;j<20;j++){
     const b=j*2.4+p*2,r=22+12*cos(j*6.7)+28*drift;
     mist(cos(b)*r,sin(b)*r,34,j%2?'#412765cd':'#42c6bead');
    }
    for(const k of [-1,1]){
     c.save();c.scale(k,1);
     const color=k>0?jade:'#cd9eff';
     silk(u=>[19+47*u+14*cos(7*u),7+21*sin(8*u+p)],3.6,0,p,color);
     path('M0 29L15 14Q36 17 28 -5L43 -40L11 -20L0 -28',wash(-35,60,color,night,violet),color,1.2);
     path('M4 0L26 -11Q18 10 4 0Z',color,white);
     oval(14,-2,1.6,4,night);c.restore();
    }
    path('M-7 12H7L0 19Z',night,jade);
   });
  }else if(id===12){
   const tail=u=>[-97+108*u,-81*sin(PI*u)+36-42*u];
   const len=p-.41*drift;
   for(let j=0;j<12*len;j++){
    const [X,Y]=tail(j/12),[U,V]=tail((j+1)/12);
    at(X,Y,Math.atan2(V-Y,U-X),1-j*.025,()=>{
     path('M-11 -13L-2 -21L11 -10V13L-10 10Z',wash(-18,32,jade,night,plum),gold);
     path('M-7 -11L7 -5L6 9',null,ink,2);
    });
   }
   at(...tail(len),1.13,1,()=>{
    path('M-12 -9Q17 -17 39 5L13 0L20 11L-13 8Z',wash(-9,18,white,ink,deep),bone,1.5);
   });
  }else if(id===13){
   at(-3,53-63*p,.13,1,()=>{
    for(let j=0;j<6;j++)at(0,30-j*12,0,1,()=>path('M-9 -5L0 -10L9 -5L5 6H-5Z',wash(-9,15,light,bone,deep),coal));
    pair(()=>{for(let j=0;j<4;j++)at(3,31-j*17,.74*(1-q),1.15-.09*j,()=>{
     path('M0 0C40 13 53 2 25 -19Q46 2 0 -7Z',wash(-35,36,white,bone,'#a57853'),coal,1.5);
    })});
   });
  }else{
   at(x,0,0,.43+.57*p,()=>{
    mist(0,0,62,'#b15ef674');
    pair(()=>at(10*drift,0,.28*drift,1,()=>{
     path('M7 25Q54 11 32 -18L47 -13L42 -53Q78 -9 42 25L21 38Z',wash(-38,69,ink,plum,night),gold,1.8);
     path('M37 19L52 7M43 8L56 -5M49 -8L54 -18',null,gold,2);
    }));
    oval(0,0,27,27,wash(-25,51,violet,night,plum),ink,2);
    for(let j=0;j<5;j++)at(0,0,j*T/5+p,1,()=>path('M0 0L10 -6L9 -17L20 -23',null,gold,1.7));
    nick(0,0,p,.36+.65*flash);
   });
  }
 });
 }
 if(id>=105){paintHeavens(id-105);c.restore();return;}
 function paintHeavens(id){
  const rock='#3a3541';
 fade(fadeHit,()=>{
  const jade='#5bffca',q=S((a+.16)/.19);
  const blue='#24477b',violet='#523682',cyan='#64edff',night='#14233c';
  const jadeBlue='#45dfcf',coal='#311b29';
  function cloud(X,Y,r,s){
   at(X,Y,r,s,()=>{
    path('M-40 9Q-18 9 -16 -5Q-11 -17 0 -13C12 -33 31 -13 23 0Q43 0 33 13H-25Z',wash(-18,36,white,ink,deep),light,1.4);
    path('M-22 5Q-13 9 -5 -3C3 -18 18 -12 15 -4Q13 3 6 -1',null,white,2);
   });
  }
  function bolt(X,Y,r,s){
   at(X,Y,r,s,()=>{
    path('M0 0L25 -9L20 1L45 -6L39 2L70 0L31 11L35 2L12 10L16 0Z',cyan,light,1.4);
   });
  }
  if(id===0){
   const twirl=u=>[-76+83*u+25*cos(T*1.65*u),-9+30*sin(T*1.65*u)];
   silk(twirl,3.7,0,p,jade);
   cloud(-59,15,-.15,.47);cloud(-21,-26,.08,.35);
   at(-85+99*q,18*(1-q),-1.09+1.22*p,1,()=>{
    path('M-119 0H-85',null,deep,6);
    path('M-85 -16Q-67 0 -85 16L-90 0Z',gold,light);
    path('M-81 -6L-15 -4L7 0L-15 4L-81 6Z',wash(-6,12,white,ink,deep),light);
    path('M-78 0H2',null,white);oval(-83,0,4,4,jade,gold);
   });
  }else if(id===1){
   at(0,-53+12*q,0,1,()=>{
    oval(0,0,56,16,deep+'99',gold,2);oval(0,0,44,11,null,light);
    for(let j=0;j<8;j++)at(50*cos(j*T/8+p),14*sin(j*T/8+p),.2,1,()=>path('M0 -9L4 0L0 9L-4 0Z',gold,white));
   });
   for(let j=-1;j<=1;j++){
    const m=S((a+.23-.07*j)/.17);
    at(j*27,-38+38*m,0,m,()=>{
     path('M-9 -30H9V25L0 38L-9 25Z',wash(-30,68,deep,ink,white),light);
     path('M-5 -21H4V-12H-4V-5H4V4H-4V13H5M0 14V21',null,deep,2);
    });
   }
  }else if(id===2){
   at(-131,-11,.06,.91,()=>{
    path('M-36 -5H36L20 9H7L16 15H-16L-7 9H-20Z',wash(-6,22,white,gold,deep),gold);
    oval(0,-6,36,7,deep,gold,2);oval(0,-7,23,4,jade);
   });
   const smoke=u=>[-131+142*u+sin(13*u)*17*(1-u),-15-49*sin(PI*u)+16*u];
   silk(smoke,5,0,p,jade);
   for(let j=0;j<4;j++){
    const t=max(0,p-.08*j),[X,Y]=smoke(t);
    oval(X,Y,13-j*3,13-j*3,wash(Y-12,24,white,jade,deep),gold,1.5);
    if(!j)nick(X-3,Y-4,.21,.34);
   }
  }else if(id===3){
   at(-57,-57,-.97+1.91*q,1,()=>{
    path('M-34 0H9',null,night,8);
    path('M-2 -25L15 0L-2 25L1 0Z',deep,gold,2);
    path('M9 -13L74 -10L100 0L74 10L9 13Z',wash(-14,28,light,ink,steel,gold),white,1.5);
    path('M10 0H92L32 -5Z',gold);oval(8,0,7,7,jadeBlue,gold);
   });
   fade(q,()=>pair(()=>{for(let j=0;j<3;j++)at(0,8,-.19-j*.28,.8+j*.09,()=>path('M0 0L68 -9L24 6Z',gold,white))}));
  }else if(id===4){
   at(-136,6,0,.87,()=>{
    path('M-35 -19Q-48 20 -16 25L-21 34L-8 27H9L20 34L16 25Q48 20 35 -19Z',wash(-20,52,gold,coal,deep),gold,2);
    oval(0,-19,34,9,ruby,gold,3);oval(0,4,11,11,deep,gold);nick(0,4,p,.49);
    at(-19*q,-22-36*q,-.68*q,1,()=>path('M-35 0Q0 -25 35 0ZM-4 -12V-20H4V-12Z',deep,gold,2));
   });
   for(let j=-1;j<=1;j++){
    const m=S((a+.26-j*.081)/.26);
    const arc=u=>[-136+(142+j*16)*u,-13-(47+j*19)*sin(PI*u)+u*(12-j*20)];
    silk(arc,2.7,max(0,m-.53),m);
    at(...arc(m),.8,1,()=>{mist(0,0,21,'#ff813399');oval(0,0,9,9,wash(-9,18,light,ink,deep),gold);spark(-3,-3,0,.53)});
   }
  }else if(id===5){
   silk(u=>[-127+184*u,-6+6*sin(PI*u)],3.2,0,p,ruby);
   at(-7,-75+74*q,-1.18+1.36*q,1,()=>{
    path('M-19 -33L0 -44L19 -33V34L0 43L-19 34Z',wash(-41,83,ink,'#9f2324',coal),gold,2);
    path('M-13 -28L0 -35L13 -28V30L0 36L-13 30Z',null,gold);
    c.save();c.scale(-1,1);
    path('M-10 -6L0 -17L10 -6M-4 -5L1 -2M-10 3H9L1 13M-5 11L4 20',null,light,3);c.restore();
    oval(0,-27,3,3,gold);
   });
  }else if(id===6){
   ripple(0,25,56,2,gold);
   for(let j=-1;j<=1;j++)at(j*(71-45*q),j?0:47-56*p,j*.05,1,()=>{
    path('M-11 -38L0 -53L11 -38V25H-11Z',wash(-47,72,gold,deep,steel),light,1.5);
    path('M-13 -27H13V-20H-13ZM-12 10H12V17H-12Z',gold,deep);
    path('M0 -17L6 -5L0 7L-6 -5Z',ink,light);
   });
   for(let j=0;j<2;j++)path('M-40 '+(-17+j*22)+'h80',null,gold,2);
  }else if(id===7){
   at(0,-64+20*p,.04,1,()=>{
    path('M-55 -6L-39 -13H40L55 -6L44 3H-44Z',deep,gold,2);
    for(let j=-3;j<=3;j++){
     const m=S((a+.37-(j+3)*.046)/.169);
     at(j*13,0,.14*sin(j+p*6),m,()=>{
      const d=42-4*abs(j);
      path('M0 0V'+d,null,gold);
      for(let k=1;k<=5;k++)oval(0,d*k/5,2.5,3.3,k%2?light:jade,gold);
      silk(u=>[u*-13*j,d+(61-d)*u],1.4,0,q);
     });
    }
   });
   at(-102+103*q,16,0,1,()=>{
    path('M-127 0H-83',null,gold,5);path('M-104 -16L-87 0L-104 16L-98 0Z',gold,light);
    path('M-90 -7L7 0L-90 7Z',wash(-7,14,white,ink,deep),gold);nick(4,0,.12,flash,gold);
   });
  }else if(id===8){
   at(-86,2,p*1.1,1,()=>{
    oval(0,0,30,30,deep,gold,3);oval(0,0,23,23,null,light);
    for(let j=0;j<3;j++)at(0,0,T*j/3,1,()=>path('M-16 -9Q9 -29 10 -8Q3 0 -2 -7',null,gold,3));
    oval(0,0,6,6,cyan,gold);
   });
   at(-87+97*q,22-34*q,1.58-2*q,1,()=>{
    path('M-110 0H-24',null,night,6);path('M-110 -1H-24',null,gold,2);
    path('M-47 0L-25 -10L10 0L-25 10Z',wash(-10,20,white,ink,blue),gold);
    path('M-35 0H7',null,white);
   });
   silk(u=>[-92+112*u,18+19*sin(PI*u)-49*u*u],3,0,q);
   cloud(-12,19-16*drift,0,.71);
  }else if(id===9){
   const jaw=-109+19*q;
   for(const k of [-1,1])at(jaw,-8+k*16,-.12*k,.89,()=>{
    path('M-56 -20L-19 -12L-22 -26L-8 -10L14 0L-13 4Z',wash(-15,25,gold,blue,night),gold);
    bolt(0,0,-.25*k,.69);
   });
   path('M-119 -22L-93 -15L-72 -9L-90 0L-119 2L-107 -7Z',blue,gold,1.5);
   path('M-105 -15L-88 -11L-99 -8Z',white);
   for(let j=-1;j<=1;j++)at(-82,-7,.33*j,q,()=>{c.scale(1,.48);bolt(0,0,0,1.48)});
   mist(-37,-11,39,'#52dfff80');nick(-36,-10,.36,.67);
  }else if(id===10){
   for(let j=0;j<3;j++){
    const m=S((a+.35-j*.079)/.167);
    at(-83,(j-1)*42,p*.55,.84*m,()=>{
     path('M-19 0L0 -22L19 0L0 22Z',wash(-20,40,white,jadeBlue,deep),gold,2);
     path('M-18 0H18M0 -21V21',null,light);
    });
    silk(u=>[-184+101*u,(j-1)*(9+33*u)],2,0,m,cyan);
    silk(u=>[-83+88*u,(j-1)*42*(1-u)],2.8,0,q);
   }
   at(4,0,p,1,()=>{mist(0,0,47*flash,'#fffbacb8');nick(0,0,0,1.26*flash,gold)});
  }else if(id===11){
   for(let j=0;j<4;j++){
    const m=S((a+.38-.086*j)/.152);
    at(-127+43*j,16-10*m,-.16,m,()=>{
     path('M-23 8L-17 -16L0 -28L17 -16L23 8Z',wash(-28,36,gold,deep,night),gold,1.7);
     path('M-15 -5L-8 -17H8L15 -5L8 5H-8Z',deep,ink,2);
     path('M-21 -3L-15 -5M15 -5L21 -3M0 -27V-17',null,light,1.5);
     nick(0,-5,0,.45*m,jade);
    });
   }
   silk(u=>[-167+191*u,14+9*sin(PI*u)],3,0,p);
  }else if(id===12){
   at(0,-137+139*q,0,1,()=>{
    path('M0 -132V-36',null,night,7);path('M-1 -132V-36',null,gold,3);
    path('M-19 -57L0 -44L19 -57L11 -23L0 10L-11 -23Z',wash(-57,66,deep,ink,white),gold,2);
    path('M0 -48V4M-12 -33L0 -21L12 -33',null,white,1.5);
    for(let k of [-1,1])silk(u=>[k*(3+12*sin(8*u)+21*u),-55-65*u],4,0,1,jadeBlue);
    bolt(0,-112,1.29,.89);bolt(8,-62,1.86,.89);
   });
   fade(q,()=>{bolt(0,3,.16,.84);bolt(0,3,3,.84);ripple(0,8,44+34*drift)});
  }else if(id===13){
   for(let j=0;j<4;j++){
    const m=S((a+.345-.055*j)/.194);
    at(-115+(121-5*j)*m,-74+42*m+21*j,.21+j*.17,.77-j*.035,()=>{
     path('M-62 0Q-48 -14 -28 -11L-36 -5L-14 -9L12 0Q-25 18 -62 0Z',wash(-10,22,white,ink,deep),gold,1.4);
     path('M-76 0H8M-22 0L-36 9M-39 0L-47 6',null,light,1.4);
    });
   }
   at(-134+137*q,-64+69*q,.46,1,()=>{
    path('M-92 0H-53',null,night,5);path('M-60 -6L9 0L-60 6Z',wash(-6,12,white,ink,deep),light);
    path('M-61 -11V11',null,gold,3);
   });
  }else{
   const spine=u=>[-186+195*u,-14+26*sin(u*T*1.39)-14*sin(u*PI)];
   for(let j=0;j<4;j++)cloud(-153+43*j,6+cos(j*3)*16,.18,.62);
   brush(spine,13,deep,0,p);silk(spine,6,0,p,jade);
   for(let j=1;j<15*p;j++)at(...spine(j/15),.49*cos(j*.59),1,()=>path('M-6 -6L-10 -16L6 -6Q3 6 -7 8',null,gold,1.7));
   at(...spine(p),.21,1.16,()=>{
    path('M-43 -8L-48 -22L-24 -17L-4 -10L19 -3L21 6L-8 9L-27 24L-21 9L-46 14Z',wash(-19,42,jade,deep,night),light,1.5);
    for(let k=0;k<2;k++)at(-14-16*k,-11,-.21*k,1,()=>path('M0 0L-10 -16L-12 -31L-5 -24L-2 -39L3 -17L9 -5Z',gold,light));
    path('M-22 -13L0 -6L-10 -2Z',light,gold);oval(-8,-6,2,2,night);
    path('M-8 4L19 3M5 3L8 10L11 3',null,white,2);
    silk(u=>[13+33*sin(u*4),1+32*u],1.6,0,1,gold);
    silk(u=>[11+29*sin(u*5),1-21*u],1.4,0,1,light);
   });
  }
 });
 }
 if(id>=90){paintStellar(id-90);c.restore();return;}
 function paintStellar(id){
  const rock='#3a3541';
 fade(fadeHit,()=>{
  const jade='#5bffca',q=S((a+.16)/.19);
  const blue='#24477b',violet='#523682',cyan='#64edff',night='#14233c';
  const jadeBlue='#45dfcf',coal='#311b29';
  function stars(curve,n,spread){
   for(let j=0;j<n;j++){
    const u=(j+.4)/n,[X,Y]=curve(u);
    spark(X,Y+spread*sin(17*j),u+p,.22+.52*abs(sin(28*j)),j%2?gold:light);
   }
  }
  function hilt(){
   path('M-93 0H-65',null,deep,7);path('M-93 -2H-65',null,gold,2);
   path('M-72 -16L-60 0L-72 16L-68 0Z',gold,light);oval(-66,0,4,4,jadeBlue,night);
  }
  if(id===0){
   // A rolling tail leads the leap. The nose reaches the target on the downbeat.
   const leap=S((a+.375)/.398),fall=S(a/.23),wave=sin(PI*leap);
   const size=.26+.74*leap,head=-173+182*leap+21*fall;
   const height=-14-60*wave+19*leap+13*fall,tilt=-.51+.73*leap+.22*fall;
   const track=u=>[-207+245*u,11-31*sin(PI*u)+13*sin(T*u+leap*3)];
   fade(.83,()=>{
    silk(track,3.1,0,leap,cyan);
    stars(u=>track(leap*u),27,9+20*fall);
   });
   at(head,height,tilt,size,()=>{
    const beat=sin(7.5*leap+fall*2),tailY=-21+beat*17;
    const skin=wash(-38,65,'#a4f9ff','#465bc9','#201755','#7660d9','#cef9ff');
    const fin=wash(-22,53,'#8cecff','#524dba','#201548','#a481fa');
    mist(-77,-3,90,'#766dff69');
    at(-137,tailY,.4*beat-.22,1,()=>{
     path('M3 4C-8 -20 -16 -36 -49 -35Q-31 -19 -31 -9L-34 -5Q-23 -8 -8 1Q-26 5 -41 25Q-10 21 3 4Z',fin,cyan,1.6);
     path('M-3 1Q-18 -19 -39 -30M-5 3L-31 20',null,'#e0d1ff',1.1);
    });
    path('M-110 -9Q-116 -29 -133 -31Q-121 -12 -129 -5Z',fin,cyan);
    const body='M0 -5C-2 -33 -41 -40 -78 -24C-108 -11 -126 -9 -141 '+(tailY-5)+
     'L-146 '+(tailY+4)+'C-125 0 -111 9 -86 14C-58 30 -6 28 0 1Z';
    path(body,skin,'#b2faff',1.8);
    c.save();c.clip(new Path2D(body));
    const milky=u=>[-150+160*u,-16+10*sin(8*u+leap)];
    brush(milky,8,'#b895ff53');brush(milky,2,'#92dfff80');
    for(let j=0;j<53;j++){
     const [X,Y]=milky((j*.618)%1);
     oval(X,Y+10*sin(j*13),.46+j%4*.2,.8,j%3?white:cyan);
    }
    path('M-96 -5L-77 -14L-57 -7L-45 -20L-27 -17L-15 -24',null,'#f3dc94aa',.8);
    for(const [X,Y] of [[-96,-5],[-77,-14],[-57,-7],[-45,-20],[-27,-17],[-15,-24]])spark(X,Y,.1,.56,gold);
    c.restore();
    path('M0 1Q-28 12 -55 7L-86 14C-50 33 -10 24 0 1Z',wash(3,22,'#fffade','#bbdcff','#958bea'),light,1.1);
    for(let j=0;j<4;j++)path('M'+(-11-8*j)+' 8q-8 12 -22 14',null,'#625ab6',.95);
    at(-65,8,.36*beat,1,()=>{
     path('M6 -2Q-17 -7 -34 11L-57 25Q-19 32 6 -2Z',fin,cyan,1.6);
     path('M0 -1Q-19 15 -47 24',null,gold);
    });
    oval(-36,1,5,4,night,gold,1.3);oval(-35,.5,1.8,1.8,white);
    path('M-29 0Q-18 -4 -10 -2',null,gold);
    nick(-58,-7,0,.39,gold);
   });
   if(a>=0){
    ripple(0,21,19+69*fall,2,cyan);
    for(let j=0;j<22;j++){
     const b=j*2.4,r=(35+54*abs(sin(5*j)))*fall;
     spark(-j*3+r*cos(b),11-r*abs(sin(b))+13*fall*fall,b,.27+j%4*.2,j%3?light:gold);
    }
   }
  }else if(id===1){
   const track=u=>[-157+169*u,-31-53*sin(PI*u)+42*u];
   brush(track,11,deep,0,p);silk(track,6,0,p,gold);stars(track,14,10);
   at(...track(p),.78,1,()=>{
    path('M-54 -11L-67 -19L-51 -20L-31 -10L-18 -15L-4 8L-32 16L-79 13L-58 2Z',wash(-22,42,light,deep,night),gold);
    path('M-41 -16L-17 -21L5 -12L7 12L-19 18L-34 7Z',night,gold,2);
    for(let j=-1;j<=1;j++)at(1,j*10,.14*j,1,()=>path('M-7 -5L5 -7L20 3L3 1L-5 6Z',gold,light));
    for(let k=-1;k<=1;k++)oval(-11,k*10,7,4,ink,gold);
   });
  }else if(id===2){
   const gap=sin(PI*S((a+.236)/.324));
   silk(u=>[-162+159*u,-37+34*u+10*sin(u*10)],2,0,p);
   at(0,0,.19,1,()=>{
    pair(k=>at(k*4,gap*12*k,0,1,()=>{
     c.scale(.1+gap,1);
     path('M0 -64L14 -33L9 -26L27 3L16 20L21 25L0 60Z',wash(-73,144,deep,night,deep),ink,2);
     path('M0 -59L8 -32L4 -26L15 3L9 19L0 57',null,light,2);
    }));
    nick(0,-67+124*q,0,.75);
   });
  }else if(id===3){
   at(-99,-6,p*4,1,()=>{
    for(let j=0;j<8;j++)at(0,0,T*j/8,1,()=>path('M-7 -18L-5 -30H5L7 -18Z',blue,gold));
    oval(0,0,21,21,night,gold,2);nick(0,0,.13,.88);
   });
   for(let j=0;j<4;j++)at(-77+j*16*q,-6,.02,.98-.1*j,()=>{
    path('M-7 -16H8L14 0L8 16H-7L-1 0Z',wash(-16,32,gold,blue,night),light);
   });
   at(-85+96*q,-6,2*p,1,()=>{
    mist(0,0,33,'#6abfff99');oval(0,0,16,16,blue,cyan,2);
    nick(0,0,0,.95,gold);
   });
  }else if(id===4){
   at(x,0,-.38,1,()=>{
    path('M9 -52C-71 -45 -63 43 9 40C-38 15 -23 -31 9 -52',gold,white,2);
    for(let j=-2;j<=2;j++)at(-8+j*drift*27,32-42*drift,.33*j+(1-q)*1.8+drift*j,.95,()=>{
     path('M0 3L-15 -17L-8 -17L-18 -34L-9 -30Q-17 -60 2 -81Q24 -48 11 -22L16 -25Q9 -7 0 3',wash(-79,81,deep,night,violet),ink,1.3);
     path('M0 12L2 -66',null,ink);
    });
   });
  }else if(id===5){
   at(-49,0,0,1,()=>{
    pair(()=>at(6+47*(1-q),0,0,1,()=>{
     path('M0 -46L29 -35V37L0 43Z',wash(-45,89,blue,night,deep),gold,2);
     path('M6 -34L22 -28V29L6 35Z',null,ink);
     nick(14,-19,0,.42);nick(14,18,0,.42);
    }));
    path('M-51 -39L0 -57L51 -39L0 -45Z',deep,gold);
   });
   at(-52+62*S((a+.105)/.14),0,0,1,()=>{
    path('M-89 0H-21',null,gold,4);path('M-46 -11L10 0L-46 11L-31 0Z',wash(-10,20,light,ink,blue),white);
   });
  }else if(id===6){
   for(const k of [-1,1]){
    const m=S((a+.215-.074*k)/.207);
    c.save();c.scale(1,k);
    at(-67+89*m-49*drift,38-15*m,.91-1.52*m,1,()=>{
     path('M-77 0H-35',null,gold,5);
     path('M-42 -13Q28 8 -13 -42Q32 -25 11 4Q-7 19 -47 3Z',wash(-39,53,white,ink,deep),light,1.8);
     path('M-39 -17V10',null,gold,4);
    });
    silk(u=>[-85+113*u,47-47*u*u],2,0,m);c.restore();
   }
  }else if(id===7){
   const dipper=[[-127,10],[-103,-26],[-70,-24],[-60,6],[-24,11],[4,-2],[27,-29]];
   at(-6,-17,(1-p)*.75-.3*drift,.94,()=>{
    for(let j=0;j<7;j++){
     const [X,Y]=dipper[j],m=S((a+.35-j*.052)/.081);
     if(j>0){const [U,V]=dipper[j-1];silk(u=>[U+(X-U)*u,V+(Y-V)*u],2,0,m,gold)}
     if(j===3)path('M-127 10L-60 6',null,gold,1.7);
     nick(X,Y,.16,m*(j===6?.98:.63),ink);
    }
    path('M-118 32Q-92 27 -83 14L-80 21L-62 13L-67 21L-50 17Q-71 36 -118 32',gold,light);
   });
  }else if(id===8){
   const wake=u=>[-122+161*u,-21+42*sin(PI*u*.84)-45*drift*u];
   silk(wake,7,0,p);stars(wake,21,11);
   at(-103,-62,1.64-1.11*q+.33*drift,1,()=>{
    path('M-9 0H81',null,deep,7);path('M-9 -2H81',null,gold,2);
    path('M65 0L82 -12L132 -9L143 0L132 9L82 12Z',wash(-12,24,gold,'#905432',night),gold,2);
    path('M75 0H135M90 -7L112 0L90 7',null,gold,1.6);
   });
   fade(q,()=>ripple(0,7,42+34*drift,2,cyan));
  }else if(id===9){
   at(x,0,0,1,()=>{
    const size=1-.9*drift;
    mist(0,0,43*size,'#ffe563bb');oval(0,0,21*size,21*size,gold,white);nick(0,0,p,size);
    for(const k of [-1,1]){
     c.save();c.scale(1,k);c.translate(-6,60-41*q);
     path('M-54 -9Q-21 3 39 -9L52 3L12 14L-14 11L-33 18Z',wash(-12,28,night,violet,deep),gold,1.8);
     for(let j=-1;j<=1;j++)at(26*j,-4,j*.14,j?.98:.58,()=>path('M-10 7L-7 -3L6 -26L8 4Z',white,gold));
     c.restore();
    }
    for(let j=0;j<8;j++)at(0,0,T*j/8+p,1,()=>spark(65-44*q,0,0,.6,gold));
   });
  }else if(id===10){
   const cut=u=>[-83+102*u,37-96*u*u];
   silk(cut,3,0,q,gold);
   at(4-62*(1-q),-18,.45+.39*q,1,()=>{
    hilt();
    path('M-62 -6L-38 -6L-34 -2L-28 -6L-8 -5L13 0L-25 6L-32 2L-36 6L-62 6Z',wash(-7,14,white,'#c5c49e',deep),gold);
    path('M-63 0H6',null,white);
    for(let j=0;j<3;j++)silk(u=>[-90-24*u,15*u+4*sin(7*u+j)],2.2,0,1,jade);
   });
   for(let j=0;j<6;j++)at(-32+j*12,25-49*drift*abs(sin(j*9)),j+p,1,()=>path('M0 0L-4 12L2 8Z',jade));
  }else if(id===11){
   const pts=[[-157,-22],[-86,29],[-59,-65],[14,8]];
   const n=3*S((a+.372)/.392);
   for(let j=0;j<3&&j<=n;j++){
    const [X,Y]=pts[j],[U,V]=pts[j+1],m=min(1,n-j);
    silk(u=>[X+(U-X)*u,Y+(V-Y)*u],2.5,0,m,jade);
    if(j===min(2,Math.floor(n)))at(X+(U-X)*m,Y+(V-Y)*m,Math.atan2(V-Y,U-X),.9,()=>{
     hilt();
     path('M-61 -9L-13 -6L12 0L-13 6L-61 9Z',wash(-9,18,jade,white,deep),gold);
     path('M-59 0H3',null,deep,1.2);
     for(let k=-1;k<=1;k++)silk(u=>[-92-24*u,10*sin(6*u+q)+9*k*u],2.6,0,1,ruby);
    });
   }
  }else if(id===12){
   for(let j=0;j<3;j++){
    const m=S((a+.302-.103*j)/.13);
    at(-97+j*46,19-21*j*m,0,m,()=>{
     path('M-23 -8L5 -19L40 -10L12 2Z',wash(-19,22,white,jade,ink),light,1.6);
     path('M-23 -8L12 2V22L-23 13ZM12 2L40 -10V10L12 22Z',wash(-10,35,ink,deep,night),gold);
     path('M-15 1L4 7V13L-15 8Z',null,jade,1.5);
     nick(10,2,0,.43);
    });
   }
  }else if(id===13){
   at(-43+28*q,7,-.72+.99*q,1,()=>{
    path('M-35 -47H19L31 -32V41L16 51H-35Z',wash(-50,102,white,deep,night),gold,3);
    path('M-26 -39H15L22 -28V35L13 42H-26Z',null,light,1.6);
    path('M-20 22Q-10 10 4 11C26 10 20 -14 5 -10C-8 -8 4 6 9 -2M-19 16Q-30 -12 -8 -16Q4 -31 17 -18',null,gold,3.5);
    for(let k of [-1,1])at(20,k*34,0,1,()=>path('M-7 0L0 -10L16 0L0 10Z',gold,white));
    nick(29,-32,.23,.86*flash);
   });
  }else{
   at(x,0,-4*p-drift,1,()=>{
    for(let j=0;j<6;j++)at(0,0,j*T/6,1,()=>{
     at(31*(1-q)+14*drift,0,.6*(1-q),1,()=>{
      path('M15 -8L32 -17Q47 0 32 17L15 8Z',wash(-18,36,light,jadeBlue,deep),gold,1.8);
      path('M21 -6L30 -9L34 2L25 6L24 -1L29 -2',null,white,1.3);
      if(j%2)path('M37 -4L49 0L37 4Z',gold,light);
     });
    });
    mist(0,0,39*flash,'#a9ffcfbb');nick(0,0,p,flash,jade);
   });
  }
 });
 }
 if(id>=75){paintTribulation(id-75);c.restore();return;}
 function paintTribulation(id){
  const rock='#3a3541';
 fade(fadeHit,()=>{
  const jade='#5bffca',q=S((a+.16)/.19);
  const blue='#24477b',violet='#523682',cyan='#64edff',night='#14233c';
  const jadeBlue='#45dfcf',coal='#311b29';
  function grit(n,r,m,tint){
   for(let j=0;j<n;j++){
    const b=2.4*j+m*2,d=r*(.4+.6*abs(sin(j*23)));
    at(cos(b)*d,sin(b)*d*.7+18*drift,b,.32+j%4*.19,()=>path('M-3 -5L5 0L2 4L-5 1Z',j%2?tint:deep,light));
   }
  }
  function crystal(X,Y,r,s){
   at(X,Y,r,s,()=>{
    path('M-10 0L-4 -17L8 -31L11 1L-3 20Z',wash(-31,51,white,ink,deep),gold,1.6);
    path('M-3 20L-2 -8L8 -31L11 1Z',deep,light);
    path('M-10 0L-2 -8L11 1',null,light);
   });
  }
  if(id===0){
   at(x-23,-8*sin(p*PI),-.38+.32*p,1,()=>{
    path('M-68 -11L-42 -23L4 -26L15 20L-42 22L-74 8Z',wash(-26,49,ink,'#9f6739',deep),gold,2);
    for(let j=-1;j<=2;j++)at(14-abs(j)*3,j*12-6+(1-p)*j*23,0,1,()=>{
     path('M-14 -5L6 -7L13 -2L11 5L-12 6Z',wash(-6,12,light,ink,deep),coal,1.4);
    });
    path('M-30 -13L-10 -29L9 -24L-4 -10L-18 -4Z',ink,gold,2);
    grit(26,38+56*(1-p+drift),p,gold);
   });
  }else if(id===1){
   at(-8,-55+61*q,-.87+.68*q,1,()=>{
    path('M-25 28V-58L-13 -68L-4 -57L13 -63L24 -54V30L6 24L-5 34Z',wash(-65,99,'#746959',steel,deep),gold,2);
    path('M-17 23V-46H16V20M-25 -14L-9 -9L-21 1M24 7L14 0',null,gold,1.4);
    at(0,-12-drift*15,0,1,()=>{
     mist(0,0,33,'#48ffbd77');
     path('M-11 -23H10V-15H-9V-6H9V3H-10V17H-3V9H11V24M0 -31V-23',null,jade,3);
    });
    for(const k of [-1,1])silk(u=>[k*(31+7*sin(9*u+p*4)),26-75*u],2,0,p,jade);
   });
  }else if(id===2){
   const pts=[[-118,-29],[-74,19],[-34,-32],[6,3]];
   for(let j=0;j<3;j++){
    const [X,Y]=pts[j],[U,V]=pts[j+1],m=S((a+.34-.11*j)/.13);
    at(X,Y,Math.atan2(V-Y,U-X),m,()=>{
     path('M0 0L26 -10L21 1L44 -7L38 2L65 0L26 12L31 1L9 10L15 0Z',ink,light,1.5);
    });
    crystal(X,Y,-.57+j*.55,.52+.35*m);
   }
   nick(5,3,p,flash,gold);
  }else if(id===3){
   at(x-4,-36*(1-p),-.38+.55*p,1,()=>{
    path('M-126 0H-92',null,deep,7);
    path('M-95 -23L-82 0L-95 23L-99 4L-107 0L-99 -4Z',gold,light,1.5);
    oval(-95,0,6,6,jade,steel,2);
    for(let j=0;j<4;j++){
     const m=1-S((a+.34-.053*j)/.17);
     at(-88+j*23,(j%2?1:-1)*(3+34*m+16*drift),.8*m,1,()=>{
      path(j===3?'M0 -10L35 0L-3 9L5 0Z':'M0 -10L22 -9L17 -1L22 9L-3 10L3 0Z',wash(-10,20,white,ink,deep),light);
      path('M4 0H17',null,gold,1.4);
     });
    }
   });
  }else if(id===4){
   at(0,-96+95*q,.44*(1-q),1,()=>{
    path('M-34 -73L5 -69L12 -28L36 -9L35 6H-32Z',wash(-71,77,'#5f4a40',rock,coal),ink,2);
    for(let j=0;j<3;j++)at(-15,-62+14*j,0,1,()=>path('M-21 -7L20 -4L26 4L2 9L-24 3Z',rock,gold));
    path('M-33 -7L-13 -19L-2 -7L11 -17L20 -6L31 -8M-33 3H34',null,ruby,3);
   });
   fade(q,()=>{
    for(const k of [-1,1])at(0,0,0,1,()=>path('M0 7l'+k*41+' -3l'+k*-5+' 6l'+k*39+' 2',null,ink,3));
    grit(23,43+31*drift,drift,ruby);
   });
  }else if(id===5){
   at(x-6,6,-.81+q*.94,1,()=>{
    path('M-116 -3Q-61 -57 -23 -30L6 -46L-9 -18L23 -27L6 1L16 23L-8 14L-17 40L-37 12Q-76 6 -116 19Z',wash(-40,80,light,'#cec0eeaa','#52376d9c'),light,1.6);
    path('M-31 -26Q-51 -8 -28 23M-24 -31Q-44 -10 -21 25',null,gold,2);
    for(let j=0;j<5;j++)silk(u=>[-99+146*u,j*11-26+13*sin(7*u+p*3+j*.4)],1.6,drift,1);
   });
  }else if(id===6){
   const tail=u=>[-105+108*u,6+25*sin(PI*u)-16*q*u];
   for(let j=0;j<9*p;j++)at(...tail(j/9),1-j*.24,1,()=>path('M-9 -8L8 -6L11 6L-5 9Z',steel,gold));
   at(...tail(p),-1.5+2*p,1,()=>{
    for(let j=0;j<5;j++)at(0,0,j*T/5,1,()=>crystal(0,-14,0,.61));
    oval(0,0,17,17,deep,gold,2);nick(0,0,p,.86);
    fade(q,()=>path('M-47 -21L-14 -10L-24 0L24 -9L13 3L44 11',null,white,2));
   });
  }else if(id===7){
   for(const k of [-1,1]){
    const f=u=>[-178+187*u,(18-7*u)*k*sin(10*u+q*1.5)+19*(1-u)];
    brush(f,10,k>0?deep:ruby,0,p);
    silk(f,4,0,p,k>0?ink:gold);
    for(let j=1;j<=5;j++){
     const u=j*.16;
     if(u<p)at(...f(u),k*.32*cos(10*u+q*1.5),.7+.21*sin(j*5+p*12),()=>{
      path('M5 0Q-4 -17 -30 -14Q-11 -10 -20 -4Q-29 1 -36 -6Q-28 10 -7 4Z',wash(-15,21,ruby,ink,gold),gold);
     });
    }
   }
   at(-174+182*p,0,-.07,1,()=>{
    path('M-59 -5L-36 -13L-49 -25Q-20 -20 16 0Q-10 18 -55 22L-27 6Z',wash(-20,43,ruby,gold,deep),light);
    path('M-35 -6L13 0L-29 6L-15 0Z',white);
   });
  }else if(id===8){
   at(-85,-38,-1.14+1.28*q,1,()=>{
    path('M-21 0H92',null,coal,11);path('M0 -2H86',null,gold,3);
    for(let j=0;j<10;j++)at(0,0,j*T/10+4*p,1,()=>path('M-4 -14V-23H4V-14Z',deep,gold));
    oval(0,0,16,16,rock,gold,2);oval(0,0,7,7,ink,light);
    at(79,2,0,1,()=>{
     path('M-24 -24L-17 -30H17L24 -23V25L17 30H-17L-24 25Z',wash(-29,60,light,ink,deep),gold,2);
     path('M-27 -18H27V-9H-27ZM-27 14H27V22H-27Z',rock,gold);
     path('M-14 2L0 -8L14 2L0 13Z',ruby,light,2);
     path('M-25 29H25',null,white,3);
    });
   });
  }else if(id===9){
   const edge=u=>[-76+128*u,46-119*u+14*sin(u*PI)];
   brush(edge,12,coal,0,q);silk(u=>[edge(u)[0],edge(u)[1]+6],3,0,q,ruby);
   at(...edge(q),-.8,1,()=>{
    path('M-125 0H-86',null,gold,6);
    path('M-96 -19L-84 0L-96 19L-91 0Z',ruby,light);
    path('M-87 -6L-11 -5L8 0L-10 6L-87 5Z',night,gold,1.4);
    path('M-83 0H-9',null,ruby,2);
   });
  }else if(id===10){
   at(-92+108*q,8,-.78+.74*q,1,()=>{
    path('M-136 0H-88',null,deep,7);
    path('M-91 -22L-78 0L-88 23L-99 0Z',ink,gold);
    path('M-86 -18L6 -24L26 -14L10 17L-84 14Z',wash(-24,42,rock,coal,deep,ink),gold,2);
    path('M-80 -7L-56 0L-42 -11L-25 -3L-2 -10L12 -5M-42 -11L-38 -18M-25 -3L-13 11',null,ink,3);
    path('M-76 10L9 13L20 -9',null,white,2);
   });
   fade(q,()=>grit(15,47+37*drift,p,ink));
  }else if(id===11){
   at(0,-31+38*q,.08,1,()=>{
    path('M0 -66V0',null,deep,8);path('M-2 -65V0',null,gold,3);
    at(0,-72,p*2,1,()=>{
     oval(0,0,30,30,null,gold,3);oval(0,0,23,23,null,light,1.5);
     for(let j=0;j<6;j++)at(0,0,j*T/6,1,()=>path('M0 -33L6 -25L0 -17L-5 -25Z',deep,gold));
     mist(0,0,28,'#ffca6277');oval(0,0,11,11,gold,light,2);nick(0,0,0,.76);
    });
    path('M-8 -10H8L0 0Z',ink,light);
   });
   fade(q,()=>{for(let j=1;j<=3;j++)ripple(0,8,(j*19+32*drift)*q,1.6,gold)});
  }else if(id===12){
   at(x-19,1,-1.5+1.55*q,1,()=>{
    path('M-81 17Q-52 23 -22 -19Q7 -54 41 -29L26 -28L44 -18L28 -16Q44 20 5 41Q20 17 2 5Q-17 40 -81 17',wash(-33,77,white,ink,deep),gold,1.6);
    path('M-75 17Q-16 16 2 -27L-6 -8L17 -21Q16 -1 -4 6Z',white);
    for(let j=0;j<19;j++){
     const b=-1.5+2.76*j/18,r=42+drift*26;
     spark(r*cos(b),r*sin(b),b,.5+j%5*.24,gold);
    }
   });
  }else if(id===13){
   for(const X of [-158,-39])at(X,0,-.18,1,()=>{
    oval(0,0,15,45,night,ink,2);
    oval(0,0,21,53,null,gold,1);nick(0,-43,p,.4);
   });
   for(let j=4;j>=0;j--){
    const m=S((a+.26-j*.039)/.211);
    at(-48+m*(59-11*j),-12*sin(m*PI+j*.32),0,.92*m,()=>{
     oval(0,0,13,21,blue,gold,2);
     crystal(0,-15,.24,.52);
     if(!j){path('M1 -12L35 -16L11 0L31 10L0 11Z',ink,light);oval(5,-4,5,5,night,gold);oval(6,-4,2,2,white)}
    });
   }
  }else{
   at(-86,0,.23,1,()=>{
    oval(0,0,34,34,night,gold,3);oval(0,0,26,26,null,ink,1.5);
    nick(0,0,p,.92,gold);
    for(let j=0;j<2;j++)at(36,0,j*.77-.62,1,()=>{
     oval(0,0,72,17,null,j?light:ink,1.5);nick(72*cos(6*p+j),17*sin(6*p+j),0,.49);
    });
   });
   at(-91+110*q,-8,0,1,()=>{
    path('M-96 0H-22',null,gold,4);
    path('M-58 -13L-18 -8L11 0L-18 8L-58 13L-42 0Z',wash(-13,26,white,ink,blue,night),gold);
    path('M-36 0H9',null,white,2);
   });
  }
 });
 }
 if(id>=60){paintCelestial(id-60);c.restore();return;}
 function paintCelestial(id){
  const rock='#3a3541';
 fade(fadeHit,()=>{
  const jade='#5bffca',q=S((a+.16)/.19);
  const blue='#24477b',violet='#523682',cyan='#64edff',night='#14233c';
  function cloud(x,y,r,s,col=ink){
   at(x,y,r,s,()=>{
    path('M-56 12Q-30 12 -24 -3Q-16 -19 -5 -15C7 -40 37 -18 25 1Q43 -5 42 10Q39 20 20 17H-32Z',wash(-24,45,white,col,deep),light,1.4);
    path('M-37 10Q-15 11 -12 -1C-7 -20 20 -21 18 -6C17 5 0 7 1 -3Q3 -9 9 -5',null,light,2.4);
   });
  }
  function bolt(x,y,r,s){
   at(x,y,r,s,()=>{
    const d='M0 0L23 -8L19 1L44 -4L34 6L67 1L24 14L29 4L9 10L15 1Z';
    path(d,ink,deep,2);path('M1 0L20 -4L15 5L37 0L29 10L61 2',null,white,2);
   });
  }
  if(id===0){
   at(-142,-36,.2+1.2*p,.79,()=>{
    path('M-32 -8Q0 34 32 -8L21 -2L15 -13L0 2L-13 -14L-20 -3Z',wash(-15,29,gold,violet,night),gold,2);
    oval(0,9,6,6,jade,gold);
   });
   const arc=u=>[-139+148*u,-42-46*sin(PI*u)+53*u];
   silk(arc,4,max(0,p-.74),p,jade);
   at(...arc(p),-.66,1,()=>{
    mist(0,0,42,'#63ffcf9b');
    path('M0 11C-39 -4 -2 -38 -10 -60Q9 -48 4 -26L17 -40Q11 -26 19 -9Q23 8 0 11',wash(-53,67,night,deep,jade),light);
    path('M0 8Q-13 1 2 -22Q0 -8 9 -7Q14 2 0 8',white);
   });
  }else if(id===1){
   at(x,0,-.12,1,()=>{
    for(let j=0;j<3;j++){
     const r=20+13*j,b=4*p+j*1.7+drift*3;
     silk(u=>[r*cos(b+u*5),22-j*23+r*.32*sin(b+u*5)],3);
     cloud(r*cos(b+5),22-j*23+r*.32*sin(b+5),.07,.33+j*.14);
    }
   });
  }else if(id===2){
   const dive=u=>[-148+163*u,-89+111*u-18*u*u];
   silk(dive,3,0,p);
   at(...dive(p),.65,1,()=>{
    path('M-99 -9L-59 -16L-77 -24L-37 -21L-19 -9L-26 7L-90 19L-68 4Z',wash(-22,40,white,blue,deep),cyan);
    path('M-41 -12Q-6 -23 4 6Q-6 -4 -41 8Z',wash(-10,17,gold,'#b77727',night),light,1.6);
    path('M-57 -13L-38 -7L-50 -5Z',gold,white);
    bolt(-49,8,.07,.95);
   });
  }else if(id===3){
   for(const k of [-1,1]){
    const m=S((a+.225-k*.055)/.192);
    at(k*21,-72+78*m+k*7,k*.19,m,()=>{
     path('M-13 -62Q-9 -35 -17 -13L0 3L16 -13L10 -62Z',wash(-62,62,'#e7ffff10','#f4f8ee',deep),light);
     pair(()=>path('M2 -14Q17 -17 18 11L3 14Z',wash(-14,26,gold,'#bb752a',deep),light,1.6));
     cloud(-1,-24,0,.43,'#84d6ca');ripple(0,15,29+13*drift,1.5,gold);
    });
   }
  }else if(id===4){
   for(const k of [-1,1]){
    const m=S((a+.295-k*.062)/.303);
    at(-189+198*m,k*(47-29*m),k*-.52,1,()=>{
     path('M-62 -24Q14 -22 26 26Q2 0 -62 -24',wash(-26,50,deep,ink,white),light,1.6);
     silk(u=>[-99+124*u,-16-25*sin(PI*u)+34*u],2.1);
    });
   }
  }else if(id===5){
   at(x-16,0,0,1,()=>{
    for(const k of [-1,1]){
     c.save();c.scale(1,k);
     path('M-52 4Q-42 57 41 34Q-14 33 -26 6Z',wash(4,43,deep,gold,white),gold,2);
     for(let j=0;j<3;j++)at(-35+j*12,23+6*j,-.7+j*.17,1,()=>path('M0 -8V9',null,night,2));
     c.restore();
    }
    bolt(32,-35,1.58,1.08);bolt(-13,0,-.33,.74);mist(28,0,29,'#ccccff99');
   });
  }else if(id===6){
   at(x-6,0,.22*(1-q),1,()=>{
    c.scale(.57+.37*q,1);
    oval(0,0,45,45,wash(-45,90,light,gold,'#884323'),light,2);
    oval(0,0,37,37,deep,night,2);
    for(let j=0;j<4;j++)at(0,0,j*PI/2+drift,.76,()=>path('M-12 -36C20 -52 42 -15 19 -14C3 -13 7 -30 18 -24',null,gold,4));
    oval(0,0,14,14,gold,light,2);nick(0,0,0,.57,jade);
    fade(drift,()=>oval(0,0,45+19*drift,45+19*drift,null,light,2));
   });
  }else if(id===7){
   for(let j=-1;j<=1;j++){
    silk(u=>[-191+(191+17*j)*u,-54+63*u-(66+14*j)*sin(PI*u)],j?3:7,0,p,cyan);
   }
   fade(q,()=>{
    ripple(0,12,56,2,cyan);
    pair(()=>{path('M-5 9Q30 7 25 -26L34 -14Q58 -38 62 -14Q47 -25 34 0L46 -2Q27 16 -5 9',wash(-25,40,white,ink,deep),light);
     for(let j=0;j<4;j++)oval(11+j*13,-9-abs(sin(j*5))*37*drift,2,5,cyan,white,1,.57);
    });
   });
  }else if(id===8){
   const pts=[[-171,-8],[-125,-43],[-69,9],[-10,-15]],n=3*p;
   for(let j=0;j<3;j++){
    if(n<j)break;
    const [X,Y]=pts[j],[U,V]=pts[j+1],m=min(1,n-j);
    path('M'+X+' '+Y+'L'+(X+m*(U-X))+' '+(Y+m*(V-Y)),null,gold,2);
    nick(X,Y,p,.62);
    if(n<=j+1)at(X+m*(U-X),Y+m*(V-Y),Math.atan2(V-Y,U-X),1,()=>{
     path('M-37 0L-48 -21L-16 -11L25 0L-16 11L-48 21Z',wash(-19,38,cyan,blue,gold),light,1.7);
     oval(-14,0,14,7,night,gold,2);nick(-14,0,.2,.5,cyan);
    });
   }
  }else if(id===9){
   at(x-70,-6,-.08,.89,()=>{
    for(let j=0;j<10;j++)at(0,0,(j-4.5)*(.02+.209*p),1,()=>{
     path('M21 0L73 -9L86 0L73 9Z',wash(-9,18,white,'#91e6db',deep),gold);
     path('M0 0H78',null,gold,2);
     path('M56 -6L63 0L56 6',null,deep,1.5);
    });
    oval(0,0,7,7,deep,gold,2);
    silk(u=>[88+18*sin(PI*u)+drift*18,-56+116*u],3,0,p);
   });
  }else if(id===10){
   at(-5,-89+55*q,0,1,()=>{
    cloud(0,0,0,1.27,'#897ada');
    for(const k of [-1,1])at(k*18,-17,k*.24,1,()=>{
     for(let j=-1;j<=1;j++)at(j*10,0,j*.34,1,()=>path('M-5 -12L5 -13Q10 7 -2 19L-1 2Z',gold,night,1.35));
    });
    fade(q,()=>{bolt(0,9,1.5,1.02);bolt(0,10,2.25,.68);bolt(13,9,.88,.66)});
   });
  }else if(id===11){
   at(-34+x,4,-1.68+1.76*q+drift*.68,.98,()=>{
    path('M-114 0H17',null,night,7);path('M-114 -2H17',null,gold,2);
    path('M-18 -18L19 -7L51 0L19 7L-18 18L-9 0Z',wash(-18,32,light,ink,deep),gold);
    path('M-23 9Q17 63 46 -28Q13 27 -23 9',wash(-18,52,white,gold,'#d07818'),light,2);
    path('M-22 -18V18M-29 -14V14',null,gold,4);
    oval(4,0,7,7,deep,light);
   });
   silk(u=>[-54+79*sin(2.26*u),-64+115*u],3,0,q);
  }else if(id===12){
   at(x-27,0,-.07,1,()=>{
    path('M-103 0H-14',null,night,7);path('M-103 -2H-14',null,gold,2);
    path('M-43 -23L-12 -16L-25 0L-12 16L-43 23L-30 0Z',blue,gold);
    for(let j=-1;j<=1;j++)at(-20-abs(j)*10,j*18,j*.13,1,()=>{
     path('M-7 0L9 -8L42 0L9 8Z',wash(-8,16,white,ink,deep),light);
     path('M1 0H36',null,gold,2);
     fade(exp(-abs(a-.063*j)*12),()=>bolt(15,0,.04,.79));
    });
   });
  }else if(id===13){
   at(x,0,0,1,()=>{
    pair(()=>{
     at(0,12,-.89+.91*q,.86,()=>{
      for(let j=0;j<7;j++)at(j*3,0,-1.42+.164*j,.78+j*.053,()=>{
       path('M0 0Q22 -17 97 -4L63 2L77 5Q22 17 0 0',wash(-13,26,white,ink,blue),light);
       path('M5 0L78 -3',null,blue,1.2);
       path('M71 -6L94 -4L72 -1Z',gold);
      });
     });
     cloud(27+31*drift,19-14*drift,-.19,.81);
    });
    nick(0,0,0,1.08);
   });
  }else{
   at(x,0,p*1.9,1,()=>{
    mist(0,0,62,'#ff671477');oval(0,0,24,24,gold,white);
    for(let j=0;j<7;j++)at(0,0,T*j/7,1,()=>{
     at(5+37*drift,0,drift*.8,1,()=>{
      path('M0 0L21 -11L32 1L20 11Z',wash(-8,18,night,deep,rock),ruby,2);
      path('M21 -9Q39 -25 53 -8L40 -10L58 3Q42 -4 32 4Z',wash(-14,17,ruby,gold,ink),light);
     });
    });
    nick(0,0,0,flash);
   });
  }
 });
 }
 if(id>=45){paintNether(id-45);c.restore();return;}
 function paintNether(id){
  const rock='#3a3541';
 fade(fadeHit,()=>{
  const jade='#5bffca',q=S((a+.16)/.19);
  const ivory='#ffe8b7',shade='#201833',aqua='#6dffed';
  function bone(x,y,r,len,w){
   at(x,y,r,1,()=>{
    path('M0 0H'+len,null,shade,w+3);path('M0 0H'+len,null,ivory,w);
    for(const z of [0,len])oval(z,0,w*.55,w*.73,ivory,'#90674b');
   });
  }
  function skull(x,y,r,size,eye){
   at(x,y,r,size,()=>{
    path('M-14 7C-34 -33 34 -33 14 7L8 10V16H-8V10Z',wash(-20,36,white,ivory,'#957767'),gold,1.4);
    for(const k of [-1,1]){
     oval(k*8,-2,6,4,shade,null,1,-k*.42);oval(k*8,-2,3,1.6,eye);
     path('M'+k*4+' 12v4',null,shade,1.6);
    }
    path('M0 1L-3 7H3Z',shade);
   });
  }
  if(id===0){
   at(-6,-93+82*q,.46,.9,()=>{
    path('M-95 -9L0 0',null,'#572524',8);path('M-95 -11L0 -2',null,gold,2);
    for(const k of [-1,1])at(0,0,k*.64,1,()=>path('M0 0L-29 -9L-49 0L-27 -2Z',ruby,gold));
    skull(0,-4,-.44,1,jade);
   });
   fade(q,()=>{for(let j=-2;j<=2;j++)at(j*19,17,.27*j,(.5+.45*abs(j))*q,()=>{
    path('M0 0Q-16 -11 -6 -31L-3 -17Q9 -32 4 -49Q22 -18 0 0',wash(-47,47,'#73e54e','#bcff69','#ff671d'),light);
   })});
  }else if(id===1){
   at(-60+x,0,-2.9+3.14*p,.96,()=>{
    path('M-37 0H11',null,'#8d3922',8);path('M0 -16L9 0L0 16L-5 0Z',gold,light);
    path('M6 0L29 -12L83 0L29 12Z',wash(-11,24,white,gold,'#9e391c',shade),gold,2);
    path('M10 0L30 -5L71 0L30 3Z',ruby,light);
    for(let j=0;j<3;j++)at(-28,0,-1.2+j*.41,1,()=>path('M0 0Q-20 -11 -54 1L-39 2L-44 6Q-18 11 0 0',ruby,gold));
   });
  }else if(id===2){
   at(0,0,0,.3+.7*p,()=>{
    mist(0,0,49,'#ff903178');oval(0,0,24,24,'#ff541876',gold,2);oval(0,0,14,14,ruby,white);
    for(let j=0;j<12;j++)at(0,0,T*j/12+p,1,()=>path('M22 0L37 -3L25 4Z',ruby,gold));
   });
   at(-14,-87+58*q,.21,1,()=>{
    path('M-48 -48L7 -17L-9 1L-63 -13L-37 -16Z',ruby,gold,2);
    for(let j=-1;j<=1;j++)at(23*j,-4+abs(j)*4,j*(.7-.45*q),1,()=>{
     path('M-12 -11L8 -6L13 12L1 31L-8 16Z',wash(-10,38,gold,'#d65117',gold),light);
     path('M-6 14Q-15 43 12 51Q1 35 8 17Z',white,'#903214',2);
    });
   });
  }else if(id===3){
   at(x-26,0,-.42+.56*q,1,()=>{
    for(let j=-1;j<=1;j++)silk(u=>[-86+75*u,j*15+10*sin(7*u+4*p+j)],4,0,1,jade);
    path('M-33 -14L-6 -24L17 -19L19 14L-2 20L-32 12Z',wash(-23,43,ink,deep,steel),aqua,2);
    for(let j=0;j<4;j++)at(11,-17+10*j,.2*j-.36,1,()=>{
     const l=45-abs(j-1)*6;
     path('M0 -5Q29 -10 '+l+' 6Q23 1 0 5Z',ink,white);
    });
    path('M-8 12Q20 41 31 26L8 12Z',jade,light);
   });
  }else if(id===4){
   at(x,0,.43-.69*q,1,()=>{
    bone(-59,-37,.61,66,12);bone(-64,30,-.48,69,10);bone(-57,38,-.49,61,6);
    oval(-4,0,12,12,ivory,gold,2);
    path('M-4 -9L16 0L-3 10Z',white,gold);
   });
  }else if(id===5){
   at(x-61,-67+53*q,.91-.76*q,1,()=>{
    for(let j=0;j<6;j++)at(0,0,-.43+j*.177,1-.053*j,()=>{
     path('M0 0Q31 -27 101 -1L78 1L87 5Q31 19 0 0',wash(-20,32,'#765aa0',shade,steel),ink,1.4);
     path('M17 0L83 -1',null,'#a38abb');
    });
   });
   fade(q,()=>{
    ripple(0,13,49+23*drift,2,aqua);
    for(const k of [-1,1])silk(u=>[k*(14+53*u),12-46*u+15*u*u],4,0,q,aqua);
    for(let j=0;j<8;j++)oval(58*cos(j*2.4)*(1+drift),-17-28*abs(sin(j*2.4))*drift,2,4,ink,white);
   });
  }else if(id===6){
   at(x-25,0,-.12,1,()=>{
    for(let j=-1;j<=1;j++)silk(u=>[-108+92*u,j*20+12*sin(8*u+5*p+j)],6,0,1,aqua);
    mist(0,0,60,ink+"88");skull(0,-13,-.08,1.45,ink);
    oval(0,16,17,17-13*drift,shade,ink,1.6);
    at(0,-12*drift,0,1,()=>{
     path('M-19 9Q-15 34 0 28Q15 34 19 9L17 32L9 38H-9L-17 32Z',ivory,gold);
     for(const k of [-1,1])path('M'+k*13+' 29l'+k*3+' -15l'+(-k*8)+' 13Z',ivory,light);
    });
    for(let j=-1;j<=1;j++)path('M'+(j*7-3)+' 5l3 8l3 -8Z',ivory);
    for(let j=0;j<5;j++){
     const r=(1-q)*59+(1-drift)*11;
     oval(cos(j*2.5+q)*r,16+sin(j*2.5+q)*r,3,4,aqua,white);
    }
   });
  }else if(id===7){
   const chain=u=>[-118+122*u*p,20*(1-u)-sin(PI*u)*(63-52*q)+24*drift*u];
   for(let j=0;j<9;j++){
    const [x,y]=chain(j/9),[X,Y]=chain((j+1)/9);
    at(x,y,Math.atan2(Y-y,X-x),1,()=>oval(0,0,10,j%2?3:7,shade,gold,2.4));
   }
   at(...chain(1),q*3,1,()=>{
    oval(0,0,19,19,shade,ink,5);oval(0,0,13,13,null,light,1.5);
    path('M-6 -18L0 -32L7 -18Z',gold,white);
    nick(0,0,0,.6);
   });
  }else if(id===8){
   silk(u=>[-89+126*u,38-83*u*u],7,0,q);
   at(x-22,58-60*q,-.87*q+.36,1,()=>{
    path('M-49 -38L-11 -43L-5 -9L24 -6L46 -19L33 10H-28Z',wash(-40,50,ink,steel,deep),gold,2);
    for(let j=0;j<3;j++)at(-31+j*4,-35+11*j,0,1,()=>path('M-24 -6L3 0L19 -8L4 9Z',deep,gold));
    path('M0 -5L18 -21L14 -5L36 -14L24 -1Z',gold,white);
   });
  }else if(id===9){
   at(-5,57-64*q,.2,1,()=>{
    for(let k of [-1,1])for(let j=0;j<3;j++){
     const b=k*(19+j*5);
     path('M'+b+' '+(j*14-12)+'l'+k*21+' -10l'+k*9+' 20l'+(-k*12)+' -12Z',steel,gold,1.6);
    }
    oval(0,2,29,34,wash(-32,66,ivory,gold,deep),light,2);
    path('M0 -33V29M-28 -5Q0 12 28 -5M-23 17Q0 30 23 17',null,steel,3);
    for(let j of [-1,1])oval(j*12,-15,6,5,jade,deep,2);
   });
   for(let j=0;j<9;j++)at((j-4)*14,24-sin(q*2.2+drift)*abs(sin(j*4))*47,j+q*5,q,()=>path('M-7 3L-2 -8L8 4Z',rock,gold));
  }else if(id===10){
   at(x-19,0,-.39+.55*q,1,()=>{
    for(let j=0;j<4;j++)silk(u=>[-88+77*u,14*sin(5*u+j*.4+4*q)-24+j*7],4);
    path('M-49 13L-34 -30L0 -38L32 -15L36 11L10 33L-18 24L-48 29Z',wash(-40,69,ink,steel,deep),gold,2);
    path('M-32 -12L0 -34L26 -13L0 -21Z',deep,gold);nick(0,-18,0,.36);
    for(const k of [-1,1]){
     c.save();c.scale(k,1);
     path('M5 -21Q28 -18 32 -39L30 -11L15 -4Z',gold,light);
     path('M3 1L22 -7L13 6Z',ink,white);path('M8 12L11 25L19 9Z',ivory,gold);
     c.restore();
    }
   });
  }else if(id===11){
   const r=-.87+1.61*p-.49*drift;
   path('M-120 -28Q-88 -39 -53 -62',null,gold,2);
   at(-53,-62,-r,1,()=>{
    path('M0 0V64',null,gold,2);
    for(let j=1;j<6;j++)oval(0,j*10,3,6,shade,gold);
    at(0,79,r*.72,1,()=>{
     mist(0,0,57,'#8666ff99');
     path('M-20 -15L0 -28L20 -15L16 13L0 22L-16 13Z',wash(-22,44,deep,ink,deep),light,2);
     path('M-25 -14H25M-20 15H20M-11 -14L-8 15M11 -14L8 15',null,gold,2);
     path('M0 17Q-14 4 2 -10Q-1 0 5 -3Q12 6 0 17',white);
     for(let j=-1;j<=1;j++)silk(u=>[j*5+16*u*(1-drift),20+28*u],2);
    });
   });
  }else if(id===12){
   ripple(0,27,53,2,ink);
   at(-5,66-54*q,0,1,()=>{
    for(let j=-2;j<=2;j++){
     const dx=j*12,angle=-1.57+j*(.44-.28*q);
     bone(0,18,-1.57+j*.41,27,6);
     const y=-7+2*abs(j),len=31-5*abs(j);
     bone(dx,y,angle,len,6);
     bone(dx+len*cos(angle),y+len*sin(angle),angle-j*.76*q,17,5);
    }
    oval(0,15,11,7,steel,gold);nick(0,14,0,.44,jade);
   });
  }else if(id===13){
   const stroke=u=>[-24+74*u-27*u*u,-45+98*u];
   brush(stroke,12,shade,0,q);
   for(let j=-2;j<=2;j++)brush(u=>[stroke(u)[0]+j*6,stroke(u)[1]+4*j],1.4,j===0?jade:steel,0,q);
   at(...stroke(q),.45+.42*q,1,()=>{
    path('M-123 -4H-33V4H-123Z',steel,gold,1.7);
    path('M-33 -7Q-21 -13 4 0Q-14 12 -33 7Z',wash(-9,17,white,ivory,steel),jade);
    path('M-37 -7V7M-43 -6V6',null,gold,3);
   });
   for(let j=0;j<8;j++)oval(8+cos(j*4)*36*q,14+sin(j*4)*31*q,1+j%3,2+j%4,steel);
  }else{
   at(-6+x,0,-2.31*(1-p)+.13,1,()=>{
    path('M-128 -5H-25V5H-128Z',shade,gold,2);
    for(let j=0;j<5;j++)path('M'+(-112+13*j)+' -5l6 10',null,ink,3);
    path('M-35 -12L-9 -9L9 0L-9 9L-35 12L-26 0Z',wash(-12,25,white,gold,'#894425',gold),light,1.6);
    oval(-14,0,6,6,deep,light,1.5);
    for(let j of [-1,1])path('M-23 '+j*9+'l-21 '+j*13+'l9 '+(-j*15)+'Z',ink,gold);
   });
   for(let j=0;j<2;j++)silk(u=>[-18-j*11+32*sin(u*PI),(-44+88*u)*(1+j*.23)],2.2,0,q);
  }
 });
 if(a>=0&&id===4)for(let j=0;j<8;j++)at(cos(j*4)*49*drift,48*sin(j*4)*drift+27*drift**2,j+drift*6,1-drift,()=>path('M-3 -7L4 1L-3 6Z',light,gold));
 }
 if(id>=30){paintScarlet(id-30);c.restore();return;}
 function paintScarlet(id){
  const rock='#3a3541';
 function leaf(clr){
  path('M0 0L-13 -7L-8 -8L-15 -21L-5 -16L0 -31L5 -16L15 -21L8 -8L13 -7Z',clr,gold);
  path('M0 4V-22',null,light,1.1);
 }
 fade(fadeHit,()=>{
  const jade='#5bffca',q=S((a+.16)/.19);
  const flame='#ff5824',plum='#a34cce';
  if(id===0){
   at(-13,-67+69*q,.09,1,()=>{
    path('M-74 -21L-26 -37L11 -29L29 -5L17 8L-39 3Z',wash(-35,48,ink,rock,deep),gold,2);
    for(let j=-1;j<=1;j++)at(5+j*20,-6-abs(j)*8,-.39+j*.19,1,()=>{
     path('M-11 -5L0 -15L10 -5L8 4H-9Z',rock,ink);
     path('M-8 3Q-4 18 8 25L7 2Z',wash(2,24,gold,white),light);
    });
   });
   fade(q,()=>{for(let j=-1;j<=1;j++)at(33*j,22+abs(j)*6,j*.23,1,()=>path('M-16 0L-6 -6L16 -3L11 7L-11 9Z',rock,ink))});
  }else if(id===1){
   for(const k of [-1,1]){
    c.save();c.translate(x+9,k*(68-43*q));c.scale(1,-k);
    path('M-58 -14H-12L4 -4V15H-10V0H-35V15H-49V-3Z',wash(-14,32,gold,steel,deep),light,1.6);
    for(const z of [-49,-10]){c.fillStyle=k===1?ruby:ink;c.fillRect(z,6,14,10)}
    c.restore();
   }
   for(let j=0;j<3;j++)at(x-35+j*22,0,0,1,()=>path('M0 -25L4 -11L-5 -2L4 8L0 25',null,j===1?white:ink,2));
   for(let j=0;j<11;j++)at(x-14+cos(j*4)*(69-43*q),sin(j*4)*(51-37*q),j+p*6,1,()=>path('M-4 0L0 -3L5 1L0 4Z',steel,gold));
  }else if(id===2){
   at(-125+143*q,-15+16*q,.14,1,()=>{
    path('M-130 0H-35',null,gold,6);
    path('M-119 0H-42',null,deep,2);
    path('M-42 0L-54 -15L-29 -9L5 0L-29 9L-54 15Z',wash(-14,28,ink,deep,steel),gold,2);
    path('M-36 0L-28 -7L4 0Z',white);path('M-36 0L-28 7L4 0Z',jade);
    silk(u=>[-106+94*u,-11*sin(PI*u)],1.7);
   });
  }else if(id===3){
   at(-50+x,56-38*q,.68-.94*q,1,()=>{
    path('M-37 -13L-11 -28L13 -11L12 13L-15 21L-48 12Z',rock,gold,2);
    path('M-4 -20Q39 -13 70 -48Q57 4 0 11L-9 -3Z',wash(-38,52,white,gold,'#d4651b',rock),light,2);
    path('M0 -13Q32 -8 61 -39L27 -7Z',white);
    for(let j=0;j<3;j++)at(14*j,-1-3*j,-.25,1-j*.16,()=>path('M-5 -17L4 9',null,gold,2));
   });
   silk(u=>[-53+87*u,32-80*u*u],3,0,q);
  }else if(id===4){
   silk(u=>[-205+228*u,17+7*sin(19*u)],3,0,p,'#63ffdc');
   for(let j=0;j<6;j++){
    const h=S((a+.37-j*.061)/.106)*(1-S((a+.18-j*.05)/.22));
    at(-169+j*35,16,-.32,h*(.7+.08*j),()=>{
     path('M-21 0L-11 -24L9 -64L13 -26L19 -6Z',wash(-64,64,gold,'#179a90',steel),light,1.5);
     path('M9 -63L1 -18L-16 -5Z',jade);
    });
   }
  }else if(id===5){
   at(x-44,9,-.84+.96*q,.98,()=>{
    path('M-33 15Q-6 20 5 -8Q27 -47 90 -30L74 -24L99 -19L71 -14L84 -6Q54 -16 36 8Q3 48 -33 15',wash(-29,62,white,gold,flame,deep),gold,1.6);
    for(let j=0;j<4;j++)silk(u=>[-22+110*u,16+sin(6*u)*10+(-38+j*6)*u],2,0,1,j===0?white:flame);
   });
  }else if(id===6){
   at(x,-48+32*q,0,1,()=>{
    for(const k of [-1,1]){
     c.save();c.scale(k,1);
     path('M0 2Q15 -49 52 -42L33 -20L49 -20Q37 -1 13 5',wash(-40,48,'#bf244a','#437427',deep),gold,1.5);
     path('M5 0Q21 19 9 44Q34 19 22 -3Z',wash(0,40,white,jade,'#72c937'),light,2);
     oval(10,43+drift*33,3,6,jade,white);
     c.restore();
    }
    path('M-22 -3L0 -25L22 -3L0 8Z','#405335',gold);oval(0,-8,4,7,ruby,gold);
   });
  }else if(id===7){
   at(0,22,0,.14+.86*q,()=>{
    ripple(0,0,46);
    for(let j=-1;j<=1;j++)at(j*19,0,j*.28,j?.7:1,()=>{
     path('M0 0Q-34 -14 -16 -56L-10 -35Q9 -63 -1 -89Q26 -68 16 -36L25 -50Q32 -8 0 0',wash(-86,88,'#f54463',flame,gold),gold);
     path('M0 0Q-17 -17 6 -54Q1 -29 14 -27Q15 -7 0 0',white);
    });
   });
  }else if(id===8){
   at(-185*(1-p),-64*sin(PI*p),p*8,1-.57*drift,()=>{
    oval(0,0,22,22,wash(-20,40,ink,plum,deep),light,2);
    for(let j=0;j<3;j++)oval(0,0,27,9,null,'#ff4561',2,j*PI/3);
    oval(-6,-8,6,4,white);
   });
   if(a>=0)for(let j=0;j<9;j++)at(58*cos(j*2.4)*drift,48*sin(j*2.4)*drift+20*drift**2,j*2.4,1,()=>oval(0,0,7,3,plum,light));
  }else if(id===9){
   at(x-72,-17,-1.25+1.46*q,1,()=>{
    for(let j=6;j>=0;j--)at(0,0,-.47+.175*j,1-j*.055,()=>{
     path('M0 0Q30 -21 114 1L84 7L88 10Q37 17 0 0',wash(-10,26,steel,'#982a22',flame,gold),gold);
     path('M14 0H100',null,light,1.2);
    });
   });
  }else if(id===10){
   for(const k of [-1,1]){
    c.save();c.scale(k,1);
    at(9,26,.91-.79*q,1,()=>{
     path('M0 0Q58 -24 15 -73L23 -48L0 -55L16 -31L-4 -38L9 -16L-9 -16Z',wash(-71,78,gold,'#773922',rock),ink,2);
     for(let j=0;j<3;j++)silk(u=>[10+j*7+11*sin(5*u),10-56*u],1.25);
    });
    c.restore();
   }
   oval(0,23,10,7,'#e34223',gold);
  }else if(id===11){
   at(x,0,p*4+drift,1,()=>{
    for(let j=0;j<6;j++)at(0,0,j*T/6,.3+.7*q,()=>{
     path('M0 0Q-23 -24 1 -53L5 -33L13 -39Q24 -15 0 0',wash(-51,52,gold,flame,deep),light);
     silk(u=>[6*sin(4*u),-43*u],1.7);
    });
    oval(0,0,12,12,gold,white);nick(0,0,.6,flash);
   });
  }else if(id===12){
   for(let j=0;j<7;j++){
    const b=S((a+.19-j*.009)/.172);
    at(-95+93*b+cos(j*2.4)*36*b,sin(j*2.4)*(18+24*b),j*2.4+2*b,.76,()=>{
     path('M-21 -4L-9 -19L13 -13L21 3L4 20L-15 13Z',wash(-18,36,rock,steel,deep),flame,3);
     path('M-15 -11L1 -2L-3 12M1 -2L16 -6',null,gold,2);
    });
   }
  }else if(id===13){
   const tail=u=>[-176+204*u,32*sin(7*u+q*3)+23-35*u];
   brush(tail,10,'#96271f',0,p);
   for(let j=1;j<18*p;j++)at(...tail(j/18),j*.44,.84*sin(PI*j/18),()=>path('M-9 0L1 -10L9 0L-1 10Z',deep,gold));
   silk(u=>[tail(u)[0],tail(u)[1]-7],3,0,p,flame);
   at(...tail(p),-.42,1,()=>path('M-30 2Q-5 -12 23 -4L4 0L16 5Q1 11 -30 2',gold,white));
  }else{
   for(let j=-2;j<=2;j++)at(x-51,8,j*(.1+.29*q),1,()=>{
    path('M0 0Q29 -8 51 0',null,gold,2);
    at(50+drift*25,0,1.57+drift*3,1,()=>leaf(j%2?ruby:'#bd263d'));
   });
  }
 });
 if(a>=0&&[0,3,5,9,14].includes(id))for(let j=0;j<7;j++)at((j-3)*23*drift,18-(21+j%3*19)*sin(PI*drift),j+drift*6,(1-drift)*.55,()=>{
  if(id===14)leaf(ruby);else path('M0 -12L6 1L-4 6Z',id<4?rock:ruby,gold);
 });
 }
 if(id>=15){paintMountain(id-15);c.restore();return;}
 function paintMountain(id){
 fade(fadeHit,()=>{
  const jade='#5bffca',q=S((a+.16)/.19);
  if(id===0){
   for(const side of [-1,1]){
    c.save();c.translate(x-45,0);c.scale(1,side);c.rotate(.66*(1-q)+.078);
    steelEdge('M-14 1L-31 24L-9 16L-17 30L6 17L1 25Q21 14 68 13Q44 3 -14 1');
    for(let j=0;j<4;j++)at(j*13,7,0,j===3?1:.57,()=>path('M0 0L12 1Q13 -10 5 -22L6 -9Z',white,gold));
    c.restore();
   }
  }else if(id===1){
   at(x-15,0,10*p+4*drift,1,()=>{
    oval(0,0,28,28,deep,gold,2);
    for(let k=0;k<3;k++)at(0,0,k*T/3,1,()=>{
     path('M-6 -5Q-21 -21 6 -33Q30 -29 28 5Q17 -16 -6 -5',wash(-32,32,gold,deep,ink),gold);
     silk(u=>[cos(3*u)*(8+31*u),sin(3*u)*(8+31*u)],2);
    });
    oval(0,0,6,6,jade,white);
   });
  }else if(id===2){
   at(-12,-105+109*q,.09,1,()=>{
    for(let j=-2;j<=2;j++){
     const y=12-abs(j)*5;
     at(j*15,y,0,1,()=>{
      path('M-7 -34L4 -43L8 -24L7 -4L3 0H-5L-8 -9Z',wash(-40,40,steel,'#786352',ink),light);
      path('M-6 -16L0 -14L6 -17',null,gold,2);
     });
    }
    silk(u=>[-58+116*u,7+7*sin(PI*u)],3);
   });
  }else if(id===3){
   const edge=u=>[-83+102*sin(u*2),59-131*u];
   brush(edge,16,'#100d26e8',0,q);
   silk(u=>[edge(u)[0]+10,edge(u)[1]],4,0,q);
   at(...edge(q),-1.56*q,.9,()=>steelEdge('M-74 5L-49 -7Q-24 0 13 -9Q6 11 -74 5'));
  }else if(id===4){
   for(let k=-1;k<=1;k++){
    const b=S((a+.38-.084*k)/.36);
    at(-194*(1-b),k*(13+46*(1-b)),k*-.29,1,()=>{
     for(let j=-1;j<=1;j++)at(0,j*3,j*.12,1,()=>{
      path('M-71 0L-48 -3L13 0L-47 2Z','#338760',jade);
      path('M-39 0L12 0',null,light);
     });
    });
   }
  }else if(id===5){
   silk(u=>[-107+136*u,-67+89*u*u],8,0,q);
   at(-68,-31,-1.34+2.04*q,1,()=>{
    path('M-35 0H10',null,gold,6);
    path('M0 -18L9 20L14 -19Z',ink,gold,2);
    path('M10 -9Q55 -8 103 -31Q97 15 10 10Z',wash(-19,30,ruby,steel,ink,white),gold,2);
    for(let j=0;j<3;j++)oval(26+17*j,-14-j*3,5,7,null,gold,2);
   });
  }else if(id===6){
   for(const k of [-1,1])at(x-37+k*9,63-49*q+k*6,.69-.68*q-k*.12,k===1?1:.78,()=>{
    path('M-31 0Q-10 24 18 3Q49 -17 43 -63Q26 -14 -21 -21Z',wash(-55,74,white,jade,deep,steel),light,2);
    for(let j=0;j<4;j++)path('M'+(-19+j*11)+' -15l8 22',null,gold,2);
    silk(u=>[43-27*(1-u)**2,16-91*u],2);
   });
  }else if(id===7){
   for(const k of [-1,1]){
    c.save();c.translate(x-47,0);c.scale(1,k);c.rotate(.96-.99*q);
    steelEdge('M0 0Q28 46 78 -11L49 3L44 -3L36 5L27 -4L21 2L13 -10Z');
    oval(1,0,9,9,deep,gold,2);oval(1,0,4,4,ink);
    c.restore();
   }
  }else if(id===8){
   at(x,0,.45*p,max(.03,p-.45*drift),()=>{
    for(let j=0;j<7;j++)at(0,0,T*j/7,1,()=>{
     path('M0 0H51',null,light,1.2);
     for(const r of [14,27,41])at(0,0,0,r/41,()=>path('M41 0Q23 10 25.56 32',null,ink,2));
     path('M30 0L42 -5L56 0L43 4Z',deep,light);path('M30 0L42 -5L54 0Z',ink);
    });
   });
  }else if(id===9){
   const tail=u=>[-99+112*sin(u*1.74),43-98*sin(u*2.65)+q*69*u**4];
   for(let j=0;j<11;j++)at(...tail(j/11),j*.29,.98-j*.034,()=>oval(0,0,10,16,wash(-16,32,ink,steel,deep),gold,1.6));
   at(...tail(.81),.19*q,1,()=>path('M-12 -7Q26 -3 0 38L-4 9L-17 4Z',jade,light,2));
  }else if(id===10){
   for(let j=-1;j<=1;j++){
    const cut=u=>[-76+130*u+17*j,-58+102*u-9*j],r=S((a+.213-.072*j)/.215);
    brush(cut,9,steel,0,r);silk(cut,3,0,r,jade);
    at(...cut(r),.64,1,()=>path('M-39 -4L-8 -9L14 0L-17 4Z',deep,white));
   }
  }else if(id===11){
   at(x-14,0,-.12,1,()=>{
    path('M-79 -14L-21 -25L-15 24L-77 14Z',steel,gold);
    for(let j=-2;j<=2;j++)at(-30,j*12,j*.24,1,()=>{
     path('M-14 0L15 -11L48 0L15 8Z',wash(-10,19,white,ink,deep),light);
     path('M-10 0H48L17 7Z','#bd5c20',gold);
    });
    oval(-40,0,10,14,deep,light);nick(-40,0,0,.6);
   });
  }else if(id===12){
   for(let j=0;j<4;j++){
    const r=185*S((a+.36-.053*j)/.38)+14;
    silk(u=>[-183+r*cos((u-.5)*.77),r*sin((u-.5)*.77)],3.4-j*.52);
   }
   silk(u=>[-185+194*u,14*sin(u*T*6)*sin(PI*u)],1.4,0,p);
  }else if(id===13){
   at(x,0,0,1,()=>{
    path('M-127 21Q-52 19 -32 -15Q9 -58 25 -9Q3 -25 10 4L25 19Z',wash(-32,53,gold,'#342343','#100e24'),ink,2);
    silk(u=>[-96+113*u,19-42*u*u],3);
    for(let j=0;j<7;j++)oval(-43+j*12+drift*j*5,-(sin(j*2.2+1)**2)*25-11-drift*39,3+j%4,5,steel,gold);
   });
  }else{
   at(x,0,(1-p)*PI/2,.4+.6*p,()=>{
    path('M-31 -31H31V31H-31Z','#174438b3',gold,3);
    for(let k=0;k<4;k++)at(0,0,k*PI/2,1,()=>path('M-25 2V-25H-4V-17H-17V-9H-9',null,jade,3));
    path('M0 -13L10 0L0 13L-10 0Z',ink,white,2);
   });
  }
 });
 if(drift>Number.EPSILON&&[2,10,11].includes(id))for(let j=0;j<8;j++)at((j-4)*17*drift,18-(25+j%3*13)*sin(PI*drift),j+drift*6,1-drift,()=>path('M0 -9L5 1L-4 5Z',deep,ink));
 }
 fade(fadeHit,()=>{
  if(id===0){
   at(-72+p*54,12-19*p,.91*p-.32,.83,()=>{
    path('M0 4V64',null,gold,6);
    steelEdge('M-29 -18H29L34 -8V10L26 18H-27L-33 8V-10Z');
    path('M-21 -16V17M21 -16V17',null,gold,4);
    path('M0 -12L11 -6V6L0 12L-11 6V-6Z',deep,gold,2);
   });
   if(p>.8)at(7,2,t,1+drift,()=>path('M-23 0L-11 -18H11L23 0L11 18H-11Z',null,light,2));
  }else if(id===1){
   const arc=u=>[-106+115*u,-84+99*u*u];
   slash(arc,9,p,ruby);
   at(...arc(p),-1.23+1.9*p,.82,()=>{
    path('M-74 13L9 0',null,gold,6);
    steelEdge('M-17 -10Q12 -11 26 -38Q47 -3 16 30L-10 8Z');
    path('M26 -34Q43 -3 16 30',null,gold,4);
   });
   for(let j=0;j<7;j++)spark(19*cos(j*2),34+sin(j*5)*9,.6,.58,ink);
  }else if(id===2){
   for(let j=0;j<2;j++){
    const q=S((a+.26-j*.115)/.225),cut=u=>[-105+143*u,(j?1:-1)*(72*u-43)];
    slash(cut,4,q);
    at(...cut(q),j?.48:-.48,1,()=>{
     steelEdge('M-42 -6L9 0L-32 7L-42 3Z');
     path('M-40 -10V10M-56 0H-36',null,gold,3);
    });
   }
  }else if(id===3){
   const dart=u=>[-171+177*u,-18-26*sin(PI*u)+19*u];
   slash(dart,3,p,'#66ffd3');
   at(...dart(p),1.03*p,1,()=>{
    path('M-11 -22H11V22H-11Z',gold,white,1.6);
    path('M-6 -14H6M0 -17V-6L-6 0L6 -3L-5 12H6',null,'#b52519',2.5);
   });
   if(a>=0)at(0,0,.4,1+drift,()=>path('M-19 -19H19V19H-19Z',null,gold,2));
  }else if(id===4){
   for(let j=-1;j<=1;j++)silk(u=>[-92+89*u,11*j+4],3,0,p);
   at(-69+71*p,0,-.12,1,()=>{
    steelEdge('M-42 -16L-16 -20L0 -13V15L-33 20Z');
    for(let j=0;j<4;j++)at(1,-14+9*j,-.1,1,()=>path('M-14 -4H8L11 4H-11Z',gold,deep,1.5));
    path('M-33 -16V17',null,light,4);
   });
   if(p>.92)path('M18 -24L31 -24V23H18M30 -14H42V12H30',null,light,2);
  }else if(id===5){
   at(x+11,-4+21*(1-p),-.19,1,()=>{
    silk(u=>[-149+147*u,2+4*sin(4*u)],4);
    steelEdge('M-84 -6L-17 -4L5 0L-17 4L-84 6Z');
    path('M-83 -16L-78 0L-83 16M-109 0H-79',null,gold,4);
    nick(4,0,.22,1.24);
   });
  }else if(id===6){
   for(let j=0;j<12;j++){
    const u=j/12;
    oval(-129+(x+101)*u,13*sin(u*PI)*(1-p),6.8,j%2?2.4:4,steel,j%2?light:gold,2);
   }
   at(x,0,0,1,()=>steelEdge('M-42 0L-53 -12L12 0L-53 12Z'));
  }else if(id===7){
   const flight=u=>[-180+184*u,-77*sin(PI*u)-11+11*u];
   slash(flight,3,p);
   at(-178,-13,0,1,()=>{
    path('M-24 0Q0 -24 24 0Q0 24 -24 0Z',deep,gold,1.5);
    oval(0,0,6,10,light);
   });
   at(...flight(p),t*7,1,()=>{
    mist(0,0,33,ink);oval(0,0,12,12,deep,light,2);oval(0,0,19,7,null,gold,2);spark(0,0,0,1);
   });
  }else if(id===8){
   for(let j=0;j<3;j++){
    const curve=u=>[-148+172*u,18*j-24+17*sin(6*u+j*.7)-20*u*u];
    slash(curve,6-j,p);
   }
   at(x,-12,0,1,()=>path('M-46 10H15C50 8 19 -15 10 -4C7 -37 -33 -17 -19 -5C-14 1 -7 -6 -12 -9',null,light,3));
  }else if(id===9){
   at(-51+53*p,-17+24*p,.63,1,()=>{
    oval(-13,0,24,11,white,gold,1.3);
    oval(0,0,8,6,'#ffaf9c');
    for(let j=-1;j<=1;j++)oval(10,6*j,3,2.8,'#e97882');
   });
   for(let j=0;j<5;j++)at(-43+j*16,-30*sin(j*4+2*p),j*2+t*9,1,()=>path('M-10 0Q-5 -9 13 0Q-5 10 -10 0','#81cf48',light,1));
  }else if(id===10){
   at(-17,-76+108*p,.21,1,()=>{
    path('M-28 -41L12 -29L26 9L-21 13L-32 2Z','#695248','#d7cc93',2);
    for(let j=0;j<4;j++)oval(-19+j*12,6,7,10,'#9b8064','#493732',1.5);
    path('M-26 -29L-15 -17L-10 -26L6 -16L16 -21',null,'#90bb51',6);
   });
   if(p>.9)for(let j=0;j<9;j++)at(59*cos(j*2),44-34*sin(j*7)**2*(1+drift),j+t*5,.61,()=>path('M-8 -8L6 -10L12 5L-6 8Z','#896345',gold,1));
  }else if(id===11){
   for(const sign of [-1,1]){
    at(0,sign*(34-27*p),sign*.14,1,()=>{
     c.scale(1,sign);
     path('M-26 12Q0 26 28 10',null,ink,4);
     path('M-13 13L-3 -5L0 13L8 -3L14 13Z',white,gold,1);
    });
   }
   at(27,-21-24*p,t*9,1,()=>{oval(0,0,11,11,gold,white,2);path('M-4 -4H4V4H-4Z',deep)});
  }else if(id===12){
   const vine=u=>[-164+173*u,31*sin(9*u-4*p)-9];
   silk(vine,4,0,p,'#65d948');
   for(let j=1;j<=5;j++)at(...vine(p*j/5),j,1,()=>path('M0 0Q11 -14 24 0Q10 9 0 0','#86cf64',light,1));
   at(...vine(p),t*6,1,()=>{for(let j=0;j<5;j++)oval(10*cos(j*T/5),10*sin(j*T/5),6,6,'#ff93bc',white,1);oval(0,0,5,5,gold)});
  }else if(id===13){
   at(-51+65*p,9-15*p,-.36,1,()=>{
    steelEdge('M-65 -6L-15 -5L18 -17Q6 12 -65 8Z');
    path('M-65 -12V13M-65 0H-84',null,'#dca45c',4);
    silk(u=>[-106+140*u,29-38*u*u],3,0,p,gold);
   });
  }else{
   const q=S((a+.31)/.32);
   at(-175+184*q,-24+23*q,.14+.08*sin(58*a)*drift,1,()=>{
    path('M-68 0H0',null,gold,3);path('M-8 -7L13 0L-8 7L-4 0Z',white,deep,1);
    path('M-55 0L-73 -7L-65 0L-73 7Z','#99faff',light,1.5);
    silk(u=>[-125+59*u,0],1.7,0,1);
   });
  }
 });
 if(a>=0)nick(0,0,id*.78,.23+.66*flash);
 c.restore();
}

function drawPlayer(ctx,art,age,x,y,height,width){
 const unit=Math.min(height/102,width/350,y/140);
 if(!(unit>0))return;
 ctx.save();ctx.scale(unit,unit);
 paint(ctx,art.index,.18+age/1000,true,{tx:x/unit,ty:y/unit});
 ctx.restore();
}
root.PixelNormalArt={route:key=>routes.get(key),drawPlayer};
})(window);
