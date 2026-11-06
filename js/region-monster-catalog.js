(function initRegionMonsterCatalog(global) {
    'use strict';

    if (!global.RegionWorldSystem) {
        throw new Error('RegionMonsterCatalog requires RegionWorldSystem');
    }

    const typeProfiles = {
        normal: { role: 'skirmisher', selection: 'fixed' },
        elite: { role: 'elite', selection: 'fixed' },
        lieutenant: { role: 'lieutenant', selection: 'fixed' },
        boss: { role: 'boss', selection: 'fixed' },
    };
    const typeDrops = {
        normal: { tier: 'common', bonus: 1 },
        elite: { tier: 'uncommon', bonus: 1.25 },
        lieutenant: { tier: 'rare', bonus: 1.5 },
        boss: { tier: 'epic', bonus: 2 },
    };

    const regionDefinitions = [
        {
            regionId: 'azure_foothills',
            normal: [
                ['azure-herb-hare', '靈草山兔', '🐇', '吸食靈草的山中小獸。'],
                ['azure-moss-ape', '苔背山猿', '🐒', '披著青苔、守著山徑的靈猿。'],
                ['azure-treasure-rat', '尋寶鼠', '🐀', '嗅覺靈敏，常在礦脈旁出沒。'],
                ['azure-vine-sprite', '青藤花妖', '🌿', '以藤蔓纏繞闖入山麓的修士。'],
                ['azure-bandit-scout', '山賊斥候', '🏹', '黑風寨外圍巡邏的探子。', ['山賊嘍囉']],
                ['azure-bandit-archer', '流寇箭手', '🎯', '熟悉山勢的流寇遠射手。'],
                ['azure-iron-wolf', '鐵鬃野狼', '🐺', '鬃毛如鐵，擅長伏擊落單旅人。', ['野狼']],
                ['azure-spirit-borer', '靈脈甲蟲', '🪲', '鑽行靈脈、吞食靈土的甲蟲。', ['小靈蟲', '鐵甲蟲']],
            ],
            elite: [
                ['azure-cliff-guard', '斷崖石衛', '🗿', '受山靈驅使的斷崖守衛。'],
                ['azure-blackwind-swordsman', '黑風刀客', '⚔️', '黑風寨中以快刀聞名的頭目。'],
                ['azure-ancient-pine-spirit', '古松樹靈', '🌲', '千年古松孕育的草木精怪。'],
            ],
            lieutenant: [['azure-blackwind-chief', '黑風寨主', '🗡️', '統率山賊、盤據險道的寨主。']],
            boss: [['azure-greenhorn-king', '青角山君', '🐯', '青雲山麓的霸主，受山脈靈氣庇護。']],
        },
        {
            regionId: 'blackstone_cavern',
            normal: [
                ['blackstone-iron-beetle', '玄鐵甲蟲', '🪲', '甲殼混有玄鐵礦砂的洞窟甲蟲。'],
                ['blackstone-crystal-spider', '晶洞岩蛛', '🕷️', '在晶簇間編織礦絲的岩蛛。'],
                ['blackstone-shell-scorpion', '石殼蠍', '🦂', '尾針帶著地火餘毒的石殼蠍。'],
                ['blackstone-stone-wolf', '玄石妖狼', '🐺', '以碎石凝成爪牙的洞窟妖狼。', ['妖狼']],
                ['blackstone-ore-golem', '礦脈傀儡', '🗿', '守護礦脈的古老岩石傀儡。', ['石傀儡']],
                ['blackstone-echo-bat', '回聲岩蝠', '🦇', '依靠回聲鎖定獵物的岩洞蝙蝠。', ['洞中蝙蝠']],
                ['blackstone-obsidian-slime', '黑曜泥靈', '🫧', '吸附黑曜碎片的黏稠土靈。'],
                ['blackstone-rune-construct', '符紋石偶', '🪨', '刻滿失傳符紋的巡邏石偶。'],
            ],
            elite: [
                ['blackstone-fault-lizard', '斷層巨蜥', '🦎', '潛伏在斷層裂縫中的巨型岩蜥。'],
                ['blackstone-magnet-golem', '磁岩戰傀', '🧲', '可牽引兵器的磁性戰傀。'],
                ['blackstone-cavern-warden', '洞府巡守', '🛡️', '遠古洞府留下的守衛構裝。', ['洞府守護者']],
            ],
            lieutenant: [['blackstone-shell-king', '玄甲岩王', '🦏', '統御岩甲異獸的玄石洞王。']],
            boss: [['blackstone-vein-dragon', '地脈龍獸', '🐉', '與地脈共鳴的古老龍形巨獸。']],
        },
        {
            regionId: 'scarlet_forest',
            normal: [
                ['scarlet-flame-fox', '赤焰狐', '🦊', '毛色如焰，出沒於赤霞林間。'],
                ['scarlet-vine-serpent', '毒藤蛇', '🐍', '潛伏毒藤間、伺機突襲的蛇妖。'],
                ['scarlet-forest-fire-spirit', '霞林火靈', '🔥', '赤霞古林的游離火靈。'],
                ['scarlet-striped-spider', '赤紋毒蛛', '🕷️', '蛛絲帶有灼燒毒性的林中妖蛛。'],
                ['scarlet-ember-bird', '燼羽妖禽', '🦅', '翅羽飄落火星的兇猛妖禽。'],
                ['scarlet-tree-parasite', '古樹寄生妖', '🌳', '寄生千年古木的陰毒妖物。'],
                ['scarlet-fireleaf-sprite', '火葉花妖', '🌺', '以烈焰花粉迷惑旅人的花妖。'],
                ['scarlet-lava-lizard', '炎甲蜥', '🦎', '背甲滾燙、能噴吐火息的巨蜥。'],
            ],
            elite: [
                ['scarlet-burning-python', '焚林蟒妖', '🐍', '盤踞焦木間的巨型火蟒。'],
                ['scarlet-redmist-treant', '赤霞樹妖', '🌲', '吸收赤霞靈氣而覺醒的樹妖。'],
                ['scarlet-venomfire-priest', '毒火祭司', '🔮', '操縱毒焰儀式的古林邪修。'],
            ],
            lieutenant: [['scarlet-crimson-feather-marquis', '赤羽妖侯', '🦅', '統領赤霞妖禽的羽族妖侯。']],
            boss: [['scarlet-burning-sky-vermilion', '焚天朱雀', '🦜', '浴火重生的古林神禽。']],
        },
        {
            regionId: 'nether_abyss',
            normal: [
                ['nether-ghostflame-wisp', '幽火遊魂', '👻', '漂浮在深淵邊緣的幽火魂影。'],
                ['nether-rotted-skeleton', '腐骨骷髏', '💀', '由陰煞之氣驅使的殘骨。', ['骷髏兵', '幽冥骷髏']],
                ['nether-river-crow', '冥河屍鴉', '🐦', '以冥河殘魂為食的屍鴉。'],
                ['nether-soul-eater-flame', '噬魂鬼火', '🔥', '會吞噬神識的幽冥火焰。'],
                ['nether-chain-bone-hound', '鎖魂骨犬', '🐕', '頸掛鎖鏈、追逐生魂的骨犬。'],
                ['nether-yinsha-yaksha', '陰煞夜叉', '👹', '持叉巡行於亡者墓穴的夜叉。'],
                ['nether-tomb-beetle', '墓穴冥蟲', '🐛', '在古墓石棺中繁衍的冥蟲。'],
                ['nether-earth-corpse-general', '冥土屍將', '🧟', '穿著殘甲、守住深淵入口的屍將。'],
            ],
            elite: [
                ['nether-soul-reaper', '斷魂無常', '☠️', '專斬遊魂與迷失修士的冥界差役。'],
                ['nether-bone-mage', '亡骨巫師', '🧙', '以骨粉施展詛咒的亡靈巫師。'],
                ['nether-underworld-judge', '幽冥判官', '⚖️', '記錄生死、審判闖入者的冥官。'],
            ],
            lieutenant: [['nether-soul-stealing-general', '奪魂鬼將', '👺', '掌握鎖魂戰陣的深淵鬼將。']],
            boss: [['nether-emperor-wraith', '幽冥帝魄', '👑', '凝聚冥界帝意的古老殘魄。']],
        },
        {
            regionId: 'celestial_expanse',
            normal: [
                ['celestial-cloud-wind-spirit', '流雲風靈', '💨', '乘風穿行於雲海的風靈。'],
                ['celestial-thunder-falcon', '雷翼天隼', '🦅', '雙翼攜雷的高空獵手。'],
                ['celestial-cloud-deer', '天域雲鹿', '🦌', '踏雲而行、角帶靈光的天鹿。'],
                ['celestial-windblade-eagle', '風刃巡鷹', '🦅', '以風刃守望天域邊界的巡鷹。'],
                ['celestial-thunderhorn-beast', '霆角雷獸', '🦬', '雷雲中誕生的重角異獸。'],
                ['celestial-cloudstep-guard', '雲階守衛', '🛡️', '看守通天雲階的天域守衛。'],
                ['celestial-skywhale', '浮空靈鯨', '🐋', '於雲海緩游的龐大靈獸。'],
                ['celestial-starwind-skiff', '星風飛梭', '🛸', '自動巡弋的古老天域法器。'],
            ],
            elite: [
                ['celestial-wind-elder', '天罡風伯', '🌪️', '統御罡風的天域靈官。'],
                ['celestial-storm-warbird', '雷雲戰禽', '🦜', '披覆雷雲的巨型戰禽。'],
                ['celestial-golden-patrol', '巡天金甲', '🪖', '鎮守天門的金甲巡天者。'],
            ],
            lieutenant: [['celestial-thunder-patrol-general', '巡天雷將', '⚡', '奉雷部法旨巡弋蒼穹的天將。']],
            boss: [['celestial-sky-kunpeng', '蒼穹鯤鵬', '🦅', '展翼可覆雲海的太古巨獸。']],
        },
        {
            regionId: 'tribulation_ruins',
            normal: [
                ['tribulation-ember', '劫火殘焰', '🔥', '萬劫餘火化成的危險火靈。'],
                ['tribulation-sand-puppet', '仙墟砂傀', '🏜️', '由仙墟流砂拼成的殘破傀儡。'],
                ['tribulation-stela-wisp', '斷碑殘靈', '🪨', '寄居在斷碑銘文中的殘靈。'],
                ['tribulation-lightning-shard', '雷劫碎片', '⚡', '未散雷劫凝成的危險碎片。'],
                ['tribulation-broken-immortal-arm', '破碎仙兵', '⚔️', '失去主人後仍在戰鬥的仙兵殘件。'],
                ['tribulation-ash-golem', '燼土戰偶', '🗿', '以灰燼與殘土打造的戰偶。'],
                ['tribulation-fallen-immortal-wisp', '墜仙殘魂', '👻', '渡劫失敗後滯留仙墟的殘魂。'],
                ['tribulation-lightning-stone-beast', '劫雷石獸', '🦁', '吞納劫雷的石質異獸。'],
            ],
            elite: [
                ['tribulation-eternal-flame', '萬劫焰靈', '🔥', '歷經多次天劫仍未熄滅的火靈。'],
                ['tribulation-ruin-foreman', '仙墟監工傀', '🤖', '執行失控建造指令的巨型傀儡。'],
                ['tribulation-fallen-immortal', '墮落真仙', '🧙', '被劫火侵蝕、失去理智的殘仙。'],
            ],
            lieutenant: [['tribulation-fire-war-puppet', '劫火戰傀', '🤖', '以劫火為心核的仙墟戰傀。']],
            boss: [['tribulation-ancient-venerable', '萬劫古尊', '🧘', '沉眠於萬劫仙墟深處的古老尊者。']],
        },
        {
            regionId: 'stellar_road',
            normal: [
                ['stellar-sand-beast', '星砂靈獸', '🦊', '以星砂為食、皮毛閃爍的靈獸。'],
                ['stellar-void-worm', '虛空旅蟲', '🐛', '沿著空間裂縫遷徙的異蟲。'],
                ['stellar-orbit-guard', '星軌巡衛', '🛡️', '維持古道星軌穩定的守衛。'],
                ['stellar-galaxy-whale', '銀河鯨影', '🐋', '在星河幻潮中游弋的巨影。'],
                ['stellar-meteor-hound', '流星獵犬', '🐕', '踏著流星碎光追獵的星犬。'],
                ['stellar-rift-walker', '斷界行者', '🚶', '穿行斷界裂隙的神秘旅者。'],
                ['stellar-stardust-puppet', '星塵傀儡', '🤖', '由星塵與古代機括組成的傀儡。'],
                ['stellar-void-raven', '幽空渡鴉', '🐦', '為迷途者引路或引向虛空的渡鴉。'],
            ],
            elite: [
                ['stellar-gate-general', '星門守將', '🪖', '鎮守星門、阻絕界外來客的將領。'],
                ['stellar-void-raider', '虛空掠奪者', '👤', '專門襲擊星河商旅的界外賊徒。'],
                ['stellar-xuanji-beast', '璇璣星獸', '🦁', '依北斗星位變化行動的星界異獸。'],
            ],
            lieutenant: [['stellar-ferryman', '星河擺渡使', '⛵', '執掌星河古道渡口的神秘使者。']],
            boss: [['stellar-star-devourer', '吞星天獸', '🐲', '可吞噬星光、撼動古道的巨獸。']],
        },
        {
            regionId: 'grand_void_court',
            normal: [
                ['void-court-remnant-soldier', '仙庭殘兵', '🪖', '仙庭覆滅後仍守舊令的殘兵。'],
                ['void-court-runaway-sword', '失控飛劍', '🗡️', '失去劍主約束的狂暴飛劍。'],
                ['void-court-jade-puppet', '玉階仙傀', '🗿', '守衛玉階的精巧仙家傀儡。'],
                ['void-court-heaven-patrol', '天庭巡卒', '🛡️', '沿著殘破天庭巡邏的仙卒。'],
                ['void-court-treasure-fragment', '靈寶殘片', '💠', '殘存靈性的破碎仙家法寶。'],
                ['void-court-cloud-sword-attendant', '雲闕劍侍', '⚔️', '持劍守候雲闕的仙庭侍從。'],
                ['void-court-law-guard', '太虛法衛', '🛡️', '以仙庭律令驅動的法衛。'],
                ['void-court-relic-attendant', '仙庭遺侍', '👤', '仍在侍奉空座的仙庭遺侍。'],
            ],
            elite: [
                ['void-court-sky-general', '玄穹天將', '👑', '奉行舊日天條的強大天將。'],
                ['void-court-chaotic-furnace', '失序丹爐', '⚗️', '煉丹禁制錯亂後覺醒的古爐。'],
                ['void-court-law-enforcer', '仙庭執法使', '⚖️', '以法則之力鎮壓闖入者的使者。'],
            ],
            lieutenant: [['void-court-boundary-general', '太虛鎮界將', '🗡️', '鎮守太虛界門的仙庭大將。']],
            boss: [['void-court-relic-emperor', '仙庭遺皇', '👑', '仙庭末代皇者留下的意志化身。']],
        },
        {
            regionId: 'nine_heavens_domain',
            normal: [
                ['nine-heavens-divine-soldier', '九霄神卒', '🪖', '神域外圍的制式神兵。'],
                ['nine-heavens-thunder-drake', '雷部龍裔', '🐉', '繼承雷部血脈的幼年龍裔。'],
                ['nine-heavens-law-light', '法則光靈', '✨', '法則碎光聚合而成的靈體。'],
                ['nine-heavens-divine-tortoise', '神域玄龜', '🐢', '背負神紋、鎮守天池的玄龜。'],
                ['nine-heavens-punishment-spear', '天罰靈槍', '🔱', '自行巡弋、蘊含天罰雷意的靈槍。'],
                ['nine-heavens-feather-guard', '九霄羽衛', '🪽', '展翼巡天的神域衛士。'],
                ['nine-heavens-cloud-dragon-envoy', '雲龍使徒', '🐲', '侍奉神龍一脈的雲中使徒。'],
                ['nine-heavens-rune-puppet', '神紋戰偶', '🤖', '刻有神域古紋的戰鬥傀儡。'],
            ],
            elite: [
                ['nine-heavens-law-executor', '神律執行者', '⚖️', '奉神律裁決一切違逆者的使者。'],
                ['nine-heavens-golden-dragon-general', '金鱗龍將', '🐉', '披覆金鱗、統御龍裔的神將。'],
                ['nine-heavens-punishment-avatar', '天罰化身', '⚡', '天罰意志臨時凝聚的化身。'],
            ],
            lieutenant: [['nine-heavens-divine-guard', '九霄神衛', '🛡️', '九霄神域的核心近衛。']],
            boss: [['nine-heavens-responsive-dragon', '九霄應龍', '🐲', '奉天而應、掌御風雷的神龍。']],
        },
        {
            regionId: 'chaos_sea',
            normal: [
                ['chaos-young-beast', '混沌幼獸', '🦁', '剛從混沌霧潮中誕生的巨獸幼體。'],
                ['chaos-outer-spirit', '界外邪靈', '👁️', '跨越界海而來、形貌詭異的邪靈。'],
                ['chaos-ancient-shadow', '古神碎影', '🌑', '古神殘念在霧潮中的投影。'],
                ['chaos-seaeye-squid', '海眼巨魷', '🦑', '盤踞界海海眼的觸手巨獸。'],
                ['chaos-faceless-traveler', '無面旅者', '👤', '來歷不明、沒有面目的界外旅者。'],
                ['chaos-mist-demon', '混沌霧妖', '🌫️', '由混沌霧氣凝聚的妖靈。'],
                ['chaos-rift-parasite', '斷界寄生體', '🪱', '附著世界裂縫、汲取靈力的異體。'],
                ['chaos-ancient-remains', '太古殘骨', '🦴', '自界海底部浮出的太古骨骸。'],
            ],
            elite: [
                ['chaos-evil-god-scion', '邪神眷屬', '👹', '侍奉界外邪神的強大眷屬。'],
                ['chaos-tide-lord', '混沌潮主', '🌊', '操弄混沌潮汐的界海霸主。'],
                ['chaos-ancient-warframe', '古神戰骸', '🦾', '古神遺留、仍可戰鬥的殘骸。'],
            ],
            lieutenant: [['chaos-sea-tombkeeper', '界海守墓人', '⚰️', '守護古神墓群、拒絕來客的神秘人。']],
            boss: [['chaos-progenitor-dragon', '混沌祖龍', '🐉', '沉眠於混沌界海最深處的祖龍。']],
        },
    ];

    function freezeDeep(value) {
        if (!value || typeof value !== 'object' || Object.isFrozen(value)) return value;
        Object.values(value).forEach(freezeDeep);
        return Object.freeze(value);
    }

    freezeDeep(typeProfiles);
    freezeDeep(typeDrops);

    const validRegionIds = new Set(global.RegionWorldSystem.regions.map(region => region.id));
    const monsters = [];

    function addMonster(regionId, type, definition) {
        const [id, name, icon, description, legacyNames = []] = definition;
        monsters.push(freezeDeep({
            id,
            name,
            regionId,
            type,
            icon,
            image: `assets/battles/monsters-v1/${id}.png`,
            description,
            skillProfile: typeProfiles[type],
            dropProfile: typeDrops[type],
            legacyNames: [...legacyNames],
        }));
    }

    regionDefinitions.forEach(({ regionId, normal, elite, lieutenant, boss }) => {
        if (!validRegionIds.has(regionId)) {
            throw new Error(`Unknown region id: ${regionId}`);
        }
        normal.forEach(definition => addMonster(regionId, 'normal', definition));
        elite.forEach(definition => addMonster(regionId, 'elite', definition));
        lieutenant.forEach(definition => addMonster(regionId, 'lieutenant', definition));
        boss.forEach(definition => addMonster(regionId, 'boss', definition));
    });

    const frozenMonsters = Object.freeze(monsters);
    const monstersById = new Map(frozenMonsters.map(monster => [monster.id, monster]));
    const monstersByRegion = new Map(global.RegionWorldSystem.regions.map(region => [
        region.id,
        Object.freeze(frozenMonsters.filter(monster => monster.regionId === region.id)),
    ]));
    const legacyNameMap = {};
    frozenMonsters.forEach(monster => {
        monster.legacyNames.forEach(legacyName => {
            if (legacyNameMap[legacyName]) {
                throw new Error(`Duplicate legacy monster name: ${legacyName}`);
            }
            legacyNameMap[legacyName] = monster.id;
        });
    });
    const frozenLegacyNameMap = Object.freeze(legacyNameMap);

    function getByRegion(regionId, type) {
        const regionMonsters = monstersByRegion.get(regionId);
        if (!regionMonsters) return Object.freeze([]);
        if (type === undefined) return regionMonsters;
        return Object.freeze(regionMonsters.filter(monster => monster.type === type));
    }

    function getById(monsterId) {
        return monstersById.get(monsterId) || null;
    }

    function getBoss(regionId) {
        return getByRegion(regionId, 'boss')[0] || null;
    }

    function getLieutenant(regionId) {
        return getByRegion(regionId, 'lieutenant')[0] || null;
    }

    const catalog = Object.freeze({
        monsters: frozenMonsters,
        getByRegion,
        getById,
        getBoss,
        getLieutenant,
        getLegacyNameMap: () => frozenLegacyNameMap,
    });

    Object.defineProperty(global, 'RegionMonsterCatalog', {
        value: catalog,
        writable: false,
        configurable: false,
        enumerable: true,
    });
})(typeof window !== 'undefined' ? window : globalThis);
