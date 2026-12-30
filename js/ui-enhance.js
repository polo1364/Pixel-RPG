/* ==========================================================================
   ui-enhance.js — 新介面增強層（不修改 game*.js 任何邏輯）
   1. SVG 圖示產生器：幾何徽章 + 類型光環
   2. 中欄怪物卡：監聽 #enemy-name-display / #enemy-hp-*
   3. 漂浮傷害數字（VFX）
   4. 自動戰鬥按鈕狀態同步
   5. 血條受擊/回復閃光
   ========================================================================== */
(function () {
    'use strict';

    var SVG_NS = 'http://www.w3.org/2000/svg';
    var uidSeq = 0;

    function rafThrottle(fn) {
        var scheduled = false;
        return function () {
            if (scheduled) return;
            scheduled = true;
            requestAnimationFrame(function () {
                scheduled = false;
                fn();
            });
        };
    }

    var RING_COLORS = {
        normal: ['#6b5a42', '#a89878', '#4a4030'],
        elite: ['#3d8b6e', '#6ecfa8', '#2a5c48'],
        boss: ['#8b2020', '#e86a5a', '#c94030'],
        specialBoss: ['#5c1010', '#ff5544', '#a82018']
    };

    var INITIATE_PATH_MONSTER_ART = {
        '小靈蟲': [0, 0],
        '尋寶鼠': [1, 0],
        '洞中蝙蝠': [2, 0],
        '山野小妖': [3, 0],
        '山賊嘍囉': [0, 1],
        '流寇箭手': [1, 1],
        '野狼': [2, 1],
        '鐵甲蟲': [3, 1],
        '雷電追蹤者': [0, 2],
        '烈焰狂徒': [0, 2],
        '星光劍客': [1, 2],
        '靈石守護者': [2, 2],
        '狂暴魔尊': [0, 2],
        '守山靈獸': [3, 2]
    };

    var FOUNDATION_CAVE_MONSTER_ART = {
        '玄鐵甲蟲': [0, 0],
        '妖狼': [1, 0],
        '影殺刺客': [2, 0],
        '火靈學徒': [3, 0],
        '石傀儡': [0, 1],
        '骷髏兵': [1, 1],
        '重甲妖兵': [2, 1],
        '迷霧箭手': [3, 1],
        '風暴行者': [0, 2],
        '火靈君主': [1, 2],
        '暗影劍仙': [2, 2],
        '石靈守衛': [3, 2],
        '洞府守護者': [0, 3],
        '虛空魔靈': [1, 3]
    };

    var GOLDEN_CORE_MONSTER_ART = {
        '黑風妖狼': [0, 0],
        '暗影殺手': [1, 0],
        '骨靈法師': [2, 0],
        '深淵巨蝠': [3, 0],
        '岩甲魔蟹': [0, 1],
        '強弩盜匪': [1, 1],
        '土石巨人': [2, 1],
        '亡靈射手': [3, 1],
        '虛空行刑者': [0, 2],
        '雷霆執法者': [1, 2],
        '星界法師': [2, 2],
        '暗夜妖王': [3, 2],
        '秘境之主': [0, 3],
        '永恆石靈': [1, 3]
    };

    var NASCENT_SOUL_ABYSS_MONSTER_ART = {
        '地獄魔犬': [0, 0],
        '鬼影刺客': [1, 0],
        '幽冥骷髏': [2, 0],
        '熔岩巨魔': [3, 0],
        '雷電魔蜥': [0, 1],
        '幻影弓手': [1, 1],
        '暗黑法師': [2, 1],
        '寒冰魔靈': [3, 1],
        '煉獄魔君': [0, 2],
        '雷電魔王': [1, 2],
        '死神使者': [2, 2],
        '寒冰魔君': [3, 2],
        '深淵魔尊': [0, 3],
        '不滅魔尊': [1, 3]
    };

    var TRIBULATION_MONSTER_ART = [
        { match: '天雷', variant: 'lightning', src: 'assets/monsters/tribulation-lightning.webp' },
        { match: '心魔', variant: 'heart-demon', src: 'assets/monsters/tribulation-heart-demon.webp' },
        { match: '風火', variant: 'wind-fire', src: 'assets/monsters/tribulation-wind-fire.webp' }
    ];

    function getTribulationMonsterArt(name) {
        for (var i = 0; i < TRIBULATION_MONSTER_ART.length; i += 1) {
            if (name.indexOf(TRIBULATION_MONSTER_ART[i].match) !== -1) {
                return TRIBULATION_MONSTER_ART[i];
            }
        }
        return null;
    }

    function buildTribulationMonsterArt(config) {
        var image = document.createElement('img');
        image.className = 'tribulation-monster-art tribulation-monster-art-' + config.variant;
        image.src = config.src;
        image.alt = config.match;
        return image;
    }

    function getRegionMonsterArt(enemy) {
        if (!enemy || !enemy.catalogId || !window.RegionMonsterCatalog) return null;
        return window.RegionMonsterCatalog.getById(enemy.catalogId);
    }

    function buildRegionMonsterArt(config, type) {
        var image = document.createElement('img');
        image.className = 'region-monster-art region-monster-art-' + type;
        image.src = config.image;
        image.alt = config.name || '';
        image.decoding = 'async';
        return image;
    }

    function getMonsterArt(name) {
        var fiveElementArt = window.getFiveElementMonsterArt && window.getFiveElementMonsterArt(name);
        if (fiveElementArt) return fiveElementArt;
        var dungeonFamilies = {
            exp:['靈魂殘影','怨念殘影','憤怒殘影','恐懼殘影','絕望殘影'],
            gold:['貪婪的寶箱怪','黃金寶箱怪王','白金寶箱巨獸','鑽石寶箱主宰','神話寶箱神'],
            equipment:['遠古魔像','符文魔像','泰坦魔像','聖殿守護神','創世泰坦'],
            material:['烈焰精靈','洪流精靈','颶風精靈','大地精靈王','乙太元素神'],
            boss:['暗影魔尊','死亡魔尊','墮天魔尊','毀滅魔尊','終焉魔尊']
        };
        var dungeonIds = Object.keys(dungeonFamilies);
        for (var d = 0; d < dungeonIds.length; d++) {
            var family = dungeonFamilies[dungeonIds[d]];
            for (var m = 0; m < family.length; m++) {
                if (name.indexOf(family[m]) !== -1) return { cell:[m % 3, Math.floor(m / 3)], src:'assets/dungeons/' + dungeonIds[d] + '-atlas.png', cols:3, rows:2 };
            }
        }
        var regionName = document.getElementById('current-region');
        if (!regionName) return null;
        var region = regionName.textContent.trim();
        var atlas = region === '初入仙途' ? {
            map: INITIATE_PATH_MONSTER_ART,
            src: 'assets/monsters/region-0-initiate-path-atlas.png'
        } : region === '築基洞府' ? {
            map: FOUNDATION_CAVE_MONSTER_ART,
            src: 'assets/monsters/region-1-foundation-cave-atlas.png'
        } : region === '金丹秘境' ? {
            map: GOLDEN_CORE_MONSTER_ART,
            src: 'assets/monsters/region-2-golden-core-realm-atlas.png'
        } : region === '元嬰深淵' ? {
            map: NASCENT_SOUL_ABYSS_MONSTER_ART,
            src: 'assets/monsters/region-3-nascent-soul-abyss-atlas.png'
        } : null;
        if (!atlas) return null;
        var names = Object.keys(atlas.map);
        for (var i = 0; i < names.length; i++) {
            if (name.indexOf(names[i]) !== -1) {
                return { cell: atlas.map[names[i]], src: atlas.src };
            }
        }
        return null;
    }

    function buildMonsterArt(config, type) {
        var art = document.createElement('div');
        var cell = config.cell;
        var x = cell[0] * 100 / ((config.cols || 4) - 1);
        var y = cell[1] * 100 / ((config.rows || 4) - 1);
        art.className = 'monster-atlas-art monster-atlas-art-' + type;
        art.style.backgroundImage = 'url("' + config.src + '")';
        art.style.backgroundPosition = x + '% ' + y + '%';
        art.style.backgroundSize = ((config.cols || 4) * 100) + '% ' + ((config.rows || 4) * 100) + '%';
        return art;
    }

    function buildMobSVG(emoji, type) {
        var colors = RING_COLORS[type] || RING_COLORS.normal;
        var gid = 'mobg' + (++uidSeq);
        var gid2 = 'mobg2' + uidSeq;
        var svg = document.createElementNS(SVG_NS, 'svg');
        svg.setAttribute('viewBox', '0 0 120 120');
        svg.setAttribute('width', '110');
        svg.setAttribute('height', '110');
        svg.innerHTML =
            '<defs>' +
            '<radialGradient id="' + gid + '" cx="50%" cy="38%" r="70%">' +
            '<stop offset="0%" stop-color="#2a2218"/>' +
            '<stop offset="100%" stop-color="#14100c"/>' +
            '</radialGradient>' +
            '<radialGradient id="' + gid2 + '" cx="50%" cy="50%" r="50%">' +
            '<stop offset="0%" stop-color="' + colors[2] + '" stop-opacity="0.35"/>' +
            '<stop offset="100%" stop-color="' + colors[0] + '" stop-opacity="0"/>' +
            '</radialGradient>' +
            '</defs>' +
            '<circle cx="60" cy="60" r="58" fill="url(#' + gid2 + ')"/>' +
            '<circle cx="60" cy="60" r="54" fill="url(#' + gid + ')" stroke="' + colors[1] + '" stroke-width="3"/>' +
            '<circle cx="60" cy="60" r="48" fill="none" stroke="' + colors[0] + '" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.9"/>' +
            '<circle cx="60" cy="60" r="42" fill="none" stroke="' + colors[1] + '" stroke-width="0.75" opacity="0.5"/>' +
            '<circle cx="60" cy="60" r="36" fill="none" stroke="' + colors[0] + '" stroke-width="0.5" stroke-dasharray="2 8" opacity="0.35"/>' +
            '<text x="60" y="66" text-anchor="middle" dominant-baseline="middle" font-size="52">' + emoji + '</text>';
        return svg;
    }

    var EMOJI_RE = /\p{Extended_Pictographic}(?:\uFE0F)?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F)?)*/u;
    function firstEmoji(text) {
        var m = (text || '').match(EMOJI_RE);
        return m ? m[0] : null;
    }

    var mobCard, mobIconBox, mobNameBox, mobAffixTags;
    var duelStage, playerActor, enemyActor, treasureScene, treasureRewardText;
    var treasureTimer = null;
    var lastExplicitCombatCueAt = 0;
    var lastIconKey = '';

    function detectEnemyType(nameHTML) {
        if (nameHTML.indexOf('特殊魔尊') !== -1) return 'specialBoss';
        if (nameHTML.indexOf('魔尊') !== -1) return 'boss';
        if (nameHTML.indexOf('妖王') !== -1) return 'elite';
        return 'normal';
    }

    function setMobIconType(type) {
        if (!mobIconBox) return;
        mobIconBox.classList.remove('type-normal', 'type-elite', 'type-boss', 'type-specialBoss');
        mobIconBox.classList.add('type-' + type);
    }

    var AFFIX_ART = {
        furious:['a',0,'ember'], swift:['a',1,'ember'], deadly:['a',2,'gold'], vampiric:['a',3,'ember'],
        enraged:['a',4,'ember'], accurate:['a',5,'jade'], resilient:['a',6,'jade'], ironclad:['a',7,'frost'],
        thorny:['a',8,'frost'], regenerative:['a',9,'jade'], evasive:['a',10,'jade'], tidal:['a',11,'frost'],
        elite:['a',12,'void'], legendary:['a',13,'gold'], elemental:['a',14,'prismatic'], astral:['a',15,'void'],
        chaotic:['b',0,'void'], immortal:['b',1,'gold'], immortal_suffix:['b',1,'gold'], shielded:['b',2,'jade'], armored:['b',3,'ember'],
        fortified:['b',4,'jade'], shadowy:['b',5,'void'], reflective:['b',6,'void'], regenerating:['b',7,'jade'],
        titan:['b',8,'frost'], ethereal:['b',9,'frost'], king:['b',10,'ember'], god:['b',11,'gold'], divine:['b',11,'gold'],
        tower:['b',12,'jade'], spirit:['b',13,'frost'], plated:['b',14,'frost'], eternal:['b',15,'gold'],
        magical:['c',0,'void'], shadow:['c',1,'void'], frenzy:['c',2,'ember'], colossus:['c',3,'jade'],
        void:['c',4,'void'], temporal:['c',5,'frost'], apocalypse:['c',7,'ember'], cursed:['c',8,'void'],
        berserk:['a',0,'ember'], tough:['a',6,'jade'], regenerative_dungeon:['a',9,'jade'],
        // 區域專屬詞綴：圖案挑最接近的，色調沿用所屬區域。
        mountain_guard:['b',4,'jade'], sword_trace:['c',13,'jade'], azure_cloud:['a',10,'jade'],
        earth_vein:['a',6,'frost'], black_rock:['c',3,'frost'], mountain_seal:['b',12,'frost'],
        pill_flame:['c',15,'ember'], golden_aegis:['c',14,'ember'], scarlet_glow:['a',13,'ember'],
        nether_blood:['c',12,'void'], void_erosion:['c',4,'void'], nether_return:['c',8,'void'],
        wind_patrol:['c',10,'prismatic'], thunder_judgment:['b',3,'prismatic'], heavenly_might:['b',11,'prismatic'],
        tribulation_flame:['a',0,'ember'], fallen_immortal:['c',9,'ember'], ten_thousand_tribulations:['a',4,'ember'],
        stellar_radiance:['a',2,'frost'], stellar_stride:['a',15,'frost'], falling_star:['c',7,'frost'],
        immortal_armor:['a',7,'jade'], immortal_law:['c',6,'jade'], grand_void:['b',13,'jade'],
        dragon_blood:['c',11,'gold'], divine_law:['b',10,'gold'], nine_heavens:['b',1,'gold'],
        chaos_current:['a',14,'void'], world_devourer:['b',15,'void'], primordial_chaos:['b',0,'void']
    };
    // 戰鬥畫面的詞綴標籤與說明框共用同一套圓章。網址要給完整的：寫進樣式變數的相對路徑會改以樣式檔位置為準。
    window.getMonsterAffixArt = function (id, name) {
        var art = AFFIX_ART[id] || AFFIX_ART[name];
        return art ? { image:'url("' + new URL('assets/affixes/monster-affix-atlas-' + art[0] + '.png', document.baseURI).href + '")', position:((art[1] % 4) * 100 / 3) + '% ' + (Math.floor(art[1] / 4) * 100 / 3) + '%' } : null;
    };

    function describeAffixEffect(effect) {
        if (!effect) return '';
        var parts = [];
        if (effect.allStatsMultiplier) parts.push('全屬性 +' + Math.round((effect.allStatsMultiplier - 1) * 100) + '%');
        if (effect.atkMultiplier) parts.push('攻擊 +' + Math.round((effect.atkMultiplier - 1) * 100) + '%');
        if (effect.defMultiplier) parts.push('防禦 +' + Math.round((effect.defMultiplier - 1) * 100) + '%');
        if (effect.hpMultiplier) parts.push('生命 +' + Math.round((effect.hpMultiplier - 1) * 100) + '%');
        if (effect.critRate) parts.push('暴擊率 +' + Math.round(effect.critRate * 100) + '%');
        if (effect.critDamage) parts.push('暴擊傷害 +' + Math.round(effect.critDamage * 100) + '%');
        if (effect.lifeSteal) parts.push('吸血 ' + Math.round(effect.lifeSteal * 100) + '%');
        if (effect.damageReduction) parts.push('減傷 ' + Math.round(effect.damageReduction * 100) + '%');
        if (effect.reflect) parts.push('反傷 ' + Math.round(effect.reflect * 100) + '%');
        if (effect.regen) parts.push('每回合回血 ' + Math.round(effect.regen * 100) + '%');
        if (effect.dodgeChance) parts.push('閃避 ' + Math.round(effect.dodgeChance * 100) + '%');
        if (effect.armorPen) parts.push('破甲 ' + Math.round(effect.armorPen * 100) + '%');
        if (effect.doubleAttackChance) parts.push('連擊 ' + Math.round(effect.doubleAttackChance * 100) + '%');
        if (effect.revive) parts.push('復活並回復 ' + Math.round((effect.revivePercent || 0) * 100) + '% 生命');
        if (effect.resetChance) parts.push('出手後再動 ' + Math.round(effect.resetChance * 100) + '%');
        if (effect.elementalAttack) parts.push('攻擊附帶元素效果');
        if (effect.stackingAtk) parts.push('每次攻擊增加 ' + (Math.round(effect.stackingAtk * 1000) / 10) + '% 攻擊，最多 ' + Math.max(0, Math.floor(effect.maxStacks || 0)) + ' 層');
        if (effect.damageVariance) parts.push('傷害波動 ±' + Math.round(effect.damageVariance * 100) + '%');
        return parts.join('、');
    }

    function resolveAffixData(affix) {
        if (typeof affix !== 'string') return affix || null;
        if (typeof affixEffects !== 'undefined' && affixEffects[affix]) return affixEffects[affix];
        return { id:affix, name:affix };
    }

    var MONSTER_AFFIX_RARITY_LABELS = {
        common:{ label:'凡階', color:'#b0bec5' },
        uncommon:{ label:'良階', color:'#66bb6a' },
        rare:{ label:'珍階', color:'#42a5f5' },
        legendary:{ label:'仙階', color:'#ffd54f' }
    };
    var REGIONAL_AFFIX_TONES = ['jade', 'frost', 'ember', 'void', 'prismatic', 'ember', 'frost', 'jade', 'gold', 'void'];

    function normalizeEnemyAffixes(enemy) {
        if (!enemy) return [];
        var positioned = [
            { position:'prefix', value:enemy.prefix },
            { position:'infix', value:enemy.infix },
            { position:'suffix', value:enemy.suffix }
        ].filter(function (entry) { return !!entry.value; });
        var source = Array.isArray(enemy.affixes) && enemy.affixes.length ? enemy.affixes.slice(0, 5).map(function (value, index) {
            return { position:['prefix', 'infix', 'suffix'][index], value:value };
        }) : positioned;
        return source.map(function (entry) {
            var data = resolveAffixData(entry.value);
            if (!data) return null;
            var id = data.id || '';
            if (id === 'regenerative' && typeof entry.value === 'string') id = 'regenerative_dungeon';
            var regionIndex = Array.isArray(data.regions) ? Number(data.regions[0]) : -1;
            var regionalTone = regionIndex >= 0 ? REGIONAL_AFFIX_TONES[regionIndex % REGIONAL_AFFIX_TONES.length] : '';
            var art = AFFIX_ART[id] || AFFIX_ART[data.name] || ['c', 0, regionalTone || 'gold'];
            return {
                position:entry.position,
                id:id,
                name:data.name || id,
                description:data.description || data.desc || describeAffixEffect(data.effect),
                rarity:data.rarity || 'common',
                art:art,
                isRegional:Array.isArray(data.regions) && data.regions.length > 0
            };
        }).filter(Boolean);
    }

    function renderMonsterAffixes(enemy) {
        if (!mobIconBox || !mobAffixTags) return;
        mobIconBox.querySelectorAll('.monster-affix-seal').forEach(function (node) { node.remove(); });
        mobCard.classList.remove('affix-aura-ember', 'affix-aura-jade', 'affix-aura-frost', 'affix-aura-void', 'affix-aura-gold', 'affix-aura-prismatic');
        mobAffixTags.innerHTML = '';
        var affixes = normalizeEnemyAffixes(enemy);
        affixes.slice(0, 3).forEach(function (affix) {
            var atlas = affix.art[0];
            var cell = affix.art[1];
            var seal = document.createElement('span');
            seal.className = 'monster-affix-seal is-' + affix.position;
            seal.tabIndex = 0;
            seal.style.backgroundImage = 'url("assets/affixes/monster-affix-atlas-' + atlas + '.png")';
            seal.style.backgroundPosition = ((cell % 4) * 100 / 3) + '% ' + (Math.floor(cell / 4) * 100 / 3) + '%';
            var rarity = MONSTER_AFFIX_RARITY_LABELS[affix.rarity] || MONSTER_AFFIX_RARITY_LABELS.common;
            seal.innerHTML = '<span class="monster-affix-tooltip"><strong>' + affix.name + '</strong><em class="monster-affix-rarity" style="color:' + rarity.color + '">' + rarity.label + '</em><span>' + (affix.description || '特殊戰鬥詞條') + '</span></span>';
            mobIconBox.appendChild(seal);
        });
        affixes.forEach(function (affix) {
            var rarity = MONSTER_AFFIX_RARITY_LABELS[affix.rarity] || MONSTER_AFFIX_RARITY_LABELS.common;
            var tag = document.createElement('span');
            tag.className = 'monster-affix-tag tone-' + affix.art[2] + (affix.isRegional ? ' is-regional' : '');
            tag.textContent = affix.name + ' · ' + rarity.label;
            tag.setAttribute('aria-label', affix.name + '：' + (affix.description || '特殊戰鬥詞條'));
            tag.title = affix.description || '特殊戰鬥詞條';
            mobAffixTags.appendChild(tag);
        });
        var auraPriority = { gold:6, prismatic:5, void:4, ember:3, frost:2, jade:1 };
        var strongest = affixes.slice().sort(function (a, b) {
            return (auraPriority[b.art[2]] || 0) - (auraPriority[a.art[2]] || 0);
        })[0];
        if (strongest) mobCard.classList.add('affix-aura-' + strongest.art[2]);
        mobAffixTags.hidden = affixes.length === 0;
    }

    function setupBattlePresentation() {
        if (!mobCard) return;
        duelStage = mobCard.closest('.arena-mob-wrap');
        if (!duelStage || duelStage.dataset.duelReady === '1') return;
        duelStage.dataset.duelReady = '1';
        duelStage.classList.add('battle-duel-stage');
        enemyActor = mobCard;
        enemyActor.classList.add('battle-actor', 'battle-enemy-actor');
        mobAffixTags = document.createElement('div');
        mobAffixTags.className = 'monster-affix-tags';
        mobAffixTags.hidden = true;
        mobCard.appendChild(mobAffixTags);

        playerActor = document.createElement('div');
        playerActor.id = 'battle-player-actor';
        playerActor.className = 'battle-actor battle-player-actor';
        playerActor.innerHTML =
            '<div class="battle-player-aura"></div>' +
            '<img class="battle-player-art" src="assets/ui/body-paperdoll.webp" alt="玩家角色">' +
            '<div class="battle-player-name"></div>';
        duelStage.insertBefore(playerActor, enemyActor);

        treasureScene = document.createElement('div');
        treasureScene.className = 'battle-treasure-scene';
        treasureScene.hidden = true;
        treasureScene.innerHTML =
            '<div class="treasure-light"></div>' +
            '<div class="treasure-chest" aria-hidden="true">' +
                '<div class="treasure-chest-lid"></div>' +
                '<div class="treasure-chest-body"></div>' +
                '<div class="treasure-chest-lock"></div>' +
            '</div>' +
            '<div class="treasure-title">發現寶箱</div>' +
            '<div class="treasure-reward"></div>';
        duelStage.appendChild(treasureScene);
        treasureRewardText = treasureScene.querySelector('.treasure-reward');
        syncBattlePlayer();
    }

    function getVillageTimePeriod(date) {
        var hour = (date || new Date()).getHours();
        if (hour >= 5 && hour < 9) return 'dawn';
        if (hour >= 9 && hour < 17) return 'day';
        if (hour >= 17 && hour < 20) return 'dusk';
        return 'night';
    }

    function syncVillageTimeScene() {
        var stage = document.querySelector('.arena-stage');
        if (stage) stage.dataset.villagePeriod = getVillageTimePeriod(new Date());
    }

    function syncBattlePlayer() {
        if (!playerActor) return;
        var source = document.getElementById('player-name');
        var classSource = document.getElementById('player-class');
        var name = source ? source.textContent.trim() : '';
        var className = classSource ? classSource.textContent.trim() : '';
        var label = playerActor.querySelector('.battle-player-name');
        var art = playerActor.querySelector('.battle-player-art');
        if (label) label.textContent = name || '修真者';
        if (art && typeof window.getClassArt === 'function') {
            var nextSrc = window.getClassArt(className);
            if (art.getAttribute('src') !== nextSrc) art.setAttribute('src', nextSrc);
            art.alt = className || '玩家角色';
        }
    }

    function restartActorAnimation(actor, className, duration) {
        if (!actor) return;
        actor.classList.remove('is-attacking', 'is-hit', 'is-dodging', 'is-guarding', 'is-healing');
        void actor.offsetWidth;
        actor.classList.add(className);
        setTimeout(function () { actor.classList.remove(className); }, duration || 520);
    }

    function animateCombatTurn(side, kind) {
        if (!playerActor || !enemyActor || !kind) return;
        var target = side === 'player' ? playerActor : enemyActor;
        var attacker = side === 'player' ? enemyActor : playerActor;
        if (kind === 'counter') {
            attacker = side === 'player' ? playerActor : enemyActor;
        }
        if (['hit', 'crit', 'combo', 'dodge'].includes(kind)) {
            restartActorAnimation(attacker, 'is-attacking', kind === 'combo' ? 640 : 520);
        }
        if (kind === 'dodge') restartActorAnimation(target, 'is-dodging', 560);
        else if (kind === 'guard' || kind === 'shield') restartActorAnimation(target, 'is-guarding', 560);
        else if (kind === 'heal') restartActorAnimation(target, 'is-healing', 620);
        else if (kind !== 'counter') restartActorAnimation(target, 'is-hit', 440);
    }

    function hideTreasureEncounter() {
        if (!duelStage || !treasureScene) return;
        duelStage.classList.remove('is-treasure');
        treasureScene.classList.remove('is-arriving', 'is-opening', 'is-open');
        treasureScene.hidden = true;
    }

    function playTreasureEncounter(payload) {
        setupBattlePresentation();
        syncVillageTimeScene();
        if (!duelStage || !treasureScene) return;
        if (treasureTimer) clearTimeout(treasureTimer);
        treasureScene.hidden = false;
        treasureScene.classList.remove('is-arriving', 'is-opening', 'is-open');
        if (treasureRewardText) treasureRewardText.textContent = payload && payload.rewardText ? payload.rewardText : '獲得寶箱獎勵';
        duelStage.classList.add('is-treasure');
        void treasureScene.offsetWidth;
        treasureScene.classList.add('is-arriving');
        setTimeout(function () { treasureScene.classList.add('is-opening'); }, 380);
        setTimeout(function () { treasureScene.classList.add('is-open'); }, 820);
        treasureTimer = setTimeout(hideTreasureEncounter, 2600);
    }

    window.playTreasureEncounter = playTreasureEncounter;

    function renderMobFromDisplay() {
        var nameDisplay = document.getElementById('enemy-name-display');
        var container = document.getElementById('enemy-hp-container');
        if (!nameDisplay || !mobCard) return;

        var visible = container && container.style.visibility !== 'hidden' && nameDisplay.textContent.trim() !== '';
        if (visible && window.PixelBattle?.phase === 'combat') return;
        var arenaStage = duelStage ? duelStage.closest('.arena-stage') : null;
        var statsDisplay = document.getElementById('enemy-stats-display');
        if (!visible) {
            if (window.CombatVfxPlayer) window.CombatVfxPlayer.clear();
            if (arenaStage) arenaStage.classList.add('is-village-idle');
            if (duelStage) duelStage.classList.add('is-idle');
            if (statsDisplay) { statsDisplay.hidden = true; statsDisplay.innerHTML = ''; }
            mobCard.classList.remove('active');
            mobIconBox.innerHTML = '';
            mobIconBox.appendChild(buildMobSVG('\uD83C\uDF00', 'normal'));
            setMobIconType('normal');
            mobNameBox.textContent = '\u7B49\u5F85\u906D\u9047\u2026';
            mobNameBox.className = 'mob-name mt-2';
            mobNameBox.style.color = 'var(--text-muted)';
            lastIconKey = '';
            renderMonsterAffixes(null);
            return;
        }

        if (arenaStage) arenaStage.classList.remove('is-village-idle');
        if (duelStage) duelStage.classList.remove('is-idle');
        if (statsDisplay) statsDisplay.hidden = false;
        hideTreasureEncounter();
        syncBattlePlayer();

        var html = nameDisplay.innerHTML;
        var type = detectEnemyType(html);
        var emoji = firstEmoji(nameDisplay.textContent) || '\uD83D\uDC7E';
        var nameSpan = nameDisplay.querySelector('div:nth-child(2) span[style*="font-weight:bold"]') ||
            nameDisplay.querySelector('span[style*="font-weight:bold"]');
        var enemy = window.__activeBattleEnemy || null;
        var name = enemy && (enemy.cleanDisplayName || enemy.baseName || enemy.name) ? (enemy.cleanDisplayName || enemy.baseName || enemy.name) : (nameSpan ? nameSpan.textContent : nameDisplay.textContent.trim());

        var regionMonsterArt = getRegionMonsterArt(enemy);
        var tribulationArt = getTribulationMonsterArt(name);
        var monsterArt = getMonsterArt(name);
        var key = emoji + '|' + type + '|' + name + '|' + (regionMonsterArt ? regionMonsterArt.image : '');
        if (key !== lastIconKey) {
            if (lastIconKey && window.CombatVfxPlayer) window.CombatVfxPlayer.clear();
            lastIconKey = key;
            mobIconBox.innerHTML = '';
            mobIconBox.appendChild(regionMonsterArt ? buildRegionMonsterArt(regionMonsterArt, type) : (tribulationArt ? buildTribulationMonsterArt(tribulationArt) : (monsterArt ? buildMonsterArt(monsterArt, type) : buildMobSVG(emoji, type))));
            setMobIconType(type);
            mobNameBox.textContent = name;
            mobNameBox.className = 'mob-name mt-2' + (type === 'boss' || type === 'specialBoss' ? ' mob-name-boss' : '');
        }
        renderMonsterAffixes(enemy);
        mobCard.classList.add('active');
    }

    var vfxLayer;
    var lastEnemyHP = null;

    function ensureVfxLayer() {
        vfxLayer = vfxLayer || document.getElementById('vfx-layer');
        if (!vfxLayer && document.body) {
            vfxLayer = document.createElement('div');
            vfxLayer.id = 'vfx-layer';
            // Share the arena stacking context: actors (2) < VFX (3) < HUD (4).
            // A body-level overlay escapes that order and can obscure battle HUD.
            (document.getElementById('game-main') || document.body).appendChild(vfxLayer);
        }
        return vfxLayer;
    }

    function isVisibleElement(el) {
        if (!el) return false;
        var style = window.getComputedStyle ? window.getComputedStyle(el) : null;
        if (style && (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity || '1') === 0)) return false;
        var rect = el.getBoundingClientRect();
        return rect.width > 0 && rect.height > 0;
    }

    function getBattleEffectAnchor(side) {
        if (side === 'player') {
            var battleHp = document.getElementById('auto-battle-hp-display');
            if (isVisibleElement(battleHp)) return battleHp;
            var battleHpBar = document.getElementById('auto-battle-hp-bar');
            if (battleHpBar && battleHpBar.parentElement && isVisibleElement(battleHpBar.parentElement)) return battleHpBar.parentElement;
            var playerHpBar = document.getElementById('player-hp-bar');
            if (playerHpBar && playerHpBar.parentElement) return playerHpBar.parentElement;
        }
        return mobCard || document.getElementById('mob-display') || document.getElementById('enemy-hp-container');
    }

    function spawnDamageText(text, opts) {
        opts = opts || {};
        if (!ensureVfxLayer() || !mobCard) return;
        var rect = mobCard.getBoundingClientRect();
        if (rect.width === 0) return;
        var el = document.createElement('div');
        el.className = 'vfx-dmg vfx-damage' + (opts.crit ? ' vfx-crit' : '');
        el.textContent = text;
        el.style.left = (rect.left + rect.width / 2 + (Math.random() * 60 - 30)) + 'px';
        el.style.top = (rect.top + rect.height * 0.42) + 'px';
        el.style.color = opts.color || '#fff';
        el.style.fontSize = (opts.crit ? 30 : 22) + 'px';
        vfxLayer.appendChild(el);
        if (vfxLayer.childElementCount > 12) {
            vfxLayer.removeChild(vfxLayer.firstElementChild);
        }
        setTimeout(function () { el.remove(); }, 1100);
    }

    function spawnCombatText(side, text, opts) {
        opts = opts || {};
        if (!text || !ensureVfxLayer()) return;
        var anchor = getBattleEffectAnchor(side);
        if (!anchor) return;
        var rect = anchor.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        var kind = opts.kind || 'hit';
        var el = document.createElement('div');
        el.className = 'vfx-dmg vfx-combat vfx-' + kind + ' vfx-side-' + side;
        el.textContent = text;
        el.style.left = (rect.left + rect.width * 0.5 + (Math.random() * 34 - 17)) + 'px';
        el.style.top = (side === 'player' ? rect.top - 10 : rect.top + rect.height * 0.42) + 'px';
        if (opts.color) el.style.color = opts.color;
        vfxLayer.appendChild(el);
        if (vfxLayer.childElementCount > 18) {
            vfxLayer.removeChild(vfxLayer.firstElementChild);
        }
        setTimeout(function () { el.remove(); }, 980);
    }

    function spawnCombatBurst(side, kind) {
        if (!ensureVfxLayer()) return;
        var anchor = getBattleEffectAnchor(side);
        if (!anchor) return;
        var rect = anchor.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        var burst = document.createElement('div');
        burst.className = 'vfx-burst vfx-burst-' + kind + ' vfx-burst-' + side;
        burst.style.left = (rect.left + rect.width * 0.5) + 'px';
        burst.style.top = (side === 'player' ? rect.top + rect.height * 0.5 : rect.top + rect.height * 0.46) + 'px';
        vfxLayer.appendChild(burst);
        setTimeout(function () { burst.remove(); }, 680);
    }

    function playElementalVfx(side, element, text) {
        if (!ensureVfxLayer() || !element) return;
        var anchor = getBattleEffectAnchor(side || 'enemy');
        if (!anchor) return;
        var rect = anchor.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var effect = document.createElement('div');
        effect.className = 'element-vfx element-vfx-' + element + ' element-vfx-' + (side || 'enemy');
        effect.style.left = (rect.left + rect.width * 0.5) + 'px';
        effect.style.top = (rect.top + rect.height * 0.46) + 'px';
        for (var i = 0; i < 7; i++) {
            var particle = document.createElement('i');
            particle.style.setProperty('--particle-index', i);
            particle.style.setProperty('--particle-angle', (i * 51) + 'deg');
            effect.appendChild(particle);
        }
        if (text) {
            var label = document.createElement('strong');
            label.textContent = text;
            effect.appendChild(label);
        }
        vfxLayer.appendChild(effect);
        setTimeout(function () { effect.remove(); }, 920);
    }

    window.playElementalVfx = playElementalVfx;

    function pulseCombatAnchor(side, kind) {
        var anchor = getBattleEffectAnchor(side);
        if (!anchor) return;
        var cls = 'combat-vfx-anchor-' + kind;
        anchor.classList.remove('combat-vfx-anchor-hit', 'combat-vfx-anchor-crit', 'combat-vfx-anchor-dodge', 'combat-vfx-anchor-combo', 'combat-vfx-anchor-guard', 'combat-vfx-anchor-shield', 'combat-vfx-anchor-counter', 'combat-vfx-anchor-heal');
        void anchor.offsetWidth;
        anchor.classList.add(cls);
        setTimeout(function () { anchor.classList.remove(cls); }, 560);
    }

    function playCombatVfx(payload) {
        payload = payload || {};
        if(window.PixelBattleVfx?.active){if(['dodge','combo','guard','shield','counter','heal'].includes(payload.kind)&&typeof playSound==='function')playSound(payload.kind);return;}
        var side = payload.side || payload.target || 'enemy';
        var kind = payload.kind || payload.type || 'hit';
        var textMap = {
            hit: payload.amount ? '-' + payload.amount : '',
            crit: '暴擊',
            dodge: '閃避',
            combo: '連擊',
            guard: '格擋',
            shield: '護盾',
            counter: '反擊',
            heal: '回復'
        };
        var text = payload.text !== undefined ? payload.text : textMap[kind];
        if (['hit', 'crit', 'combo', 'dodge'].includes(kind)) {
            lastExplicitCombatCueAt = Date.now();
        }
        animateCombatTurn(side, kind);
        if (['dodge', 'combo', 'guard', 'shield', 'counter', 'heal'].includes(kind) && typeof playSound === 'function') {
            playSound(kind);
        }
        spawnCombatText(side, text, { kind: kind, color: payload.color });
        var anchor = getBattleEffectAnchor(side);
        var rect = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : null;
        var playbackPayload = {
            side: side,
            kind: kind,
            characterId: payload.characterId,
            effectId: payload.effectId,
            skillId: payload.skillId,
            phase: payload.phase,
            persistent: payload.persistent === true,
            stableKey: payload.stableKey,
            left: rect ? rect.left + rect.width * 0.5 : undefined,
            top: rect ? rect.top + rect.height * 0.5 : undefined
        };
        if (payload.persistent && side === 'player') {
            var arena = document.querySelector('.arena-stage');
            if (isVisibleElement(arena)) {
                var arenaRect = arena.getBoundingClientRect();
                playbackPayload.left = arenaRect.left + arenaRect.width * 0.28;
                playbackPayload.top = arenaRect.top + arenaRect.height * 0.42;
            }
        }
        var route = window.CombatVfxRouter && (payload.characterId || payload.skillId)
            ? window.CombatVfxRouter.resolve(playbackPayload)
            : null;
        function resolveLifecyclePhase(phase) {
            if (!window.CombatVfxRouter || !(payload.characterId || payload.skillId)) return null;
            return window.CombatVfxRouter.resolve(Object.assign({}, playbackPayload, { phase: phase }));
        }
        if (route && route.fallbackKind) playbackPayload.fallbackKind = route.fallbackKind;
        var imagePlayback = !window.CombatVfxPlayer ? Promise.resolve(false)
            : payload.lifecycle
                ? window.CombatVfxPlayer.startPersistentLifecycle(Object.assign({}, playbackPayload, {
                    enter: resolveLifecyclePhase('enter'),
                    loop: resolveLifecyclePhase('loop'),
                    exit: resolveLifecyclePhase('exit')
                }))
            : payload.persistent && payload.phase === 'exit'
                ? window.CombatVfxPlayer.stopPersistentLifecycle(payload.stableKey, {
                    playExit: true,
                    exitManifestKey: route && route.manifestKey,
                    side: side,
                    left: playbackPayload.left,
                    top: playbackPayload.top
                })
                : payload.persistent
                    ? window.CombatVfxPlayer.startPersistent(playbackPayload)
                    : window.CombatVfxPlayer.play(playbackPayload);
        imagePlayback.then(function (started) {
            var lifecycleStillCurrent = !payload.lifecycle
                || !window.CombatVfxPlayer
                || typeof window.CombatVfxPlayer.isLifecycleCurrent !== 'function'
                || window.CombatVfxPlayer.isLifecycleCurrent(payload.stableKey, imagePlayback);
            var oneShotStillCurrent = payload.lifecycle
                || payload.persistent
                || !window.CombatVfxPlayer
                || typeof window.CombatVfxPlayer.isOneShotCurrent !== 'function'
                || window.CombatVfxPlayer.isOneShotCurrent(imagePlayback);
            if (!started && payload.phase !== 'exit' && lifecycleStillCurrent && oneShotStillCurrent) spawnCombatBurst(side, kind);
        });
        pulseCombatAnchor(side, kind);
    }

    function playMonsterCombatVfx(payload) {
        payload = payload || {};
        if(window.PixelBattleVfx?.active)return Promise.resolve(window.PixelBattleVfx.monster(payload));
        if (!window.MonsterCombatVfxRouter || !window.CombatVfxPlayer) return Promise.resolve(false);
        var phase = payload.phase || 'main';
        var route = window.MonsterCombatVfxRouter.resolve(payload);
        var side = 'enemy';
        if (!payload.lifecycle && phase === 'main') side = 'player';
        var anchor = getBattleEffectAnchor(side);
        var rect = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : null;
        var playbackPayload = Object.assign({}, payload, route, {
            side: side,
            kind: payload.kind || payload.fallbackKind || route.fallbackKind,
            stableKey: payload.stableKey || window.MonsterCombatVfxRouter.stableKey(payload),
            left: rect ? rect.left + rect.width * 0.5 : undefined,
            top: rect ? rect.top + rect.height * 0.5 : undefined
        });
        function phaseRoute(nextPhase) {
            return window.MonsterCombatVfxRouter.resolve(Object.assign({}, payload, { phase: nextPhase }));
        }
        if (payload.lifecycle && (phase === 'enter' || phase === 'loop')) {
            return window.CombatVfxPlayer.startPersistentLifecycle(Object.assign({}, playbackPayload, {
                enter: phaseRoute('enter'),
                loop: phaseRoute('loop'),
                exit: phaseRoute('exit')
            }));
        }
        if (payload.lifecycle && phase === 'exit') {
            return window.CombatVfxPlayer.stopPersistentLifecycle(playbackPayload.stableKey, {
                playExit: true,
                exitManifestKey: route.manifestKey,
                side: side,
                left: playbackPayload.left,
                top: playbackPayload.top
            });
        }
        if (payload.lifecycle && phase === 'main') {
            var clearGeneration = window.CombatVfxPlayer.captureClearGeneration();
            var lifecycleGeneration = window.CombatVfxPlayer.captureLifecycleGeneration(playbackPayload.stableKey);
            return window.CombatVfxPlayer.stopPersistentLifecycle(playbackPayload.stableKey, {
                playExit: true,
                exitManifestKey: phaseRoute('exit').manifestKey,
                side: 'enemy',
                left: playbackPayload.left,
                top: playbackPayload.top
            }).then(function (stopped) {
                if (!stopped || !window.CombatVfxPlayer.isClearGenerationCurrent(clearGeneration)
                    || !window.CombatVfxPlayer.isLifecycleGenerationCurrent(playbackPayload.stableKey, lifecycleGeneration)) return false;
                return window.CombatVfxPlayer.play(Object.assign({}, playbackPayload, { side: 'player', persistent: false }));
            });
        }
        return window.CombatVfxPlayer.play(playbackPayload);
    }

    window.playCombatVfx = playCombatVfx;
    window.playMonsterCombatVfx = playMonsterCombatVfx;
    window.showCombatEffect = function (side, kind, text, opts) {
        opts = opts || {};
        opts.side = side;
        opts.kind = kind;
        opts.text = text;
        playCombatVfx(opts);
    };

    function flashBar(fillEl, cls) {
        if (!fillEl) return;
        fillEl.classList.remove('bar-damage-flash', 'bar-heal-flash');
        void fillEl.offsetWidth;
        fillEl.classList.add(cls);
        setTimeout(function () { fillEl.classList.remove(cls); }, 450);
    }

    function watchBarFill(fillId, textId, onChange) {
        var fill = document.getElementById(fillId);
        var text = textId ? document.getElementById(textId) : null;
        if (!fill) return;
        var lastPct = null;
        function check() {
            var pct = parseFloat(fill.style.width) || 0;
            if (lastPct !== null && pct !== lastPct) {
                onChange(pct, lastPct, fill);
            }
            lastPct = pct;
        }
        new MutationObserver(check).observe(fill, { attributes: true, attributeFilter: ['style'] });
        if (text) {
            new MutationObserver(function () {
                if (onChange.length >= 3) onChange(null, null, fill, text.textContent);
            }).observe(text, { childList: true, characterData: true, subtree: true });
        }
        check();
    }

    function watchEnemyHP() {
        var hpText = document.getElementById('enemy-hp-text');
        var hpFill = document.getElementById('enemy-hp-fill');
        if (!hpText) return;
        new MutationObserver(function () {
            var m = (hpText.textContent || '').match(/^(\d+)\s*\//);
            if (!m) { lastEnemyHP = null; return; }
            var cur = parseInt(m[1], 10);
            if (lastEnemyHP !== null && cur < lastEnemyHP) {
                var dmg = lastEnemyHP - cur;
                var big = dmg > 0 && lastEnemyHP > 0 && dmg / lastEnemyHP > 0.3;
                if (Date.now() - lastExplicitCombatCueAt > 180) {
                    animateCombatTurn('enemy', 'hit');
                }
                spawnDamageText('-' + dmg, { color: big ? '#ff6655' : '#f5d078', crit: big });
                flashBar(hpFill, 'bar-damage-flash');
            } else if (lastEnemyHP !== null && cur > lastEnemyHP) {
                flashBar(hpFill, 'bar-heal-flash');
            }
            lastEnemyHP = isNaN(cur) ? null : cur;
        }).observe(hpText, { childList: true, characterData: true, subtree: true });

        watchBarFill('auto-battle-hp-bar', 'auto-battle-hp-text', function (pct, prev, fill, text) {
            if (text) {
                var tm = (text || '').match(/^(\d+)/);
                if (tm && fill._lastHp && parseInt(tm[1], 10) < fill._lastHp) flashBar(fill, 'bar-damage-flash');
                if (tm) fill._lastHp = parseInt(tm[1], 10);
            }
        });
    }

    function watchAutoExploreBtn() {
        var btn = document.getElementById('auto-explore-btn');
        if (!btn) return;
        new MutationObserver(function () {
            btn.classList.toggle('running', btn.textContent.indexOf('\u505C\u6B62') !== -1);
        }).observe(btn, { childList: true, characterData: true, subtree: true });
    }

    function buildTimeCycleBonusHtml(bonus) {
        var items = [];
        function add(val, label, cls) {
            if (val > 0) items.push('<span class="' + cls + '">' + label + ' +' + val + '%</span>');
        }
        add(bonus.atk, '\u653B\u64CA', 'tc-bonus-atk');
        add(bonus.def, '\u9632\u79A6', 'tc-bonus-def');
        add(bonus.hp, '\u751F\u547D', 'tc-bonus-other');
        add(bonus.crit, '\u66B4\u64CA', 'tc-bonus-other');
        add(bonus.critDmg, '\u66B4\u64CA\u50B7', 'tc-bonus-other');
        add(bonus.all, '\u5168\u5C6C\u6027', 'tc-bonus-other');
        add(bonus.luck, '\u5E78\u904B', 'tc-bonus-other');
        add(bonus.dodge, '\u9583\u907F', 'tc-bonus-other');
        add(bonus.expBonus, '\u7D93\u9A57', 'tc-bonus-other');
        add(bonus.goldBonus, '\u91D1\u5E63', 'tc-bonus-other');
        add(bonus.armorPen, '\u7A7F\u7532', 'tc-bonus-other');
        add(bonus.hpRegen, '\u56DE\u8840', 'tc-bonus-other');
        if (!items.length) return '<span class="tc-bonus-empty">\u672C\u6642\u6668\u7121\u6230\u9B25\u52A0\u6210</span>';
        return items.join('<span class="tc-bonus-sep">\u00B7</span>');
    }

    function syncTimeCycleDisplay() {
        if (typeof getCurrentTimeCycle !== 'function' || typeof getTimeCycleBonus !== 'function') return;
        var cycle = getCurrentTimeCycle();
        var bonus = getTimeCycleBonus();
        var nameEl = document.getElementById('time-cycle-name');
        var bonusEl = document.getElementById('time-cycle-bonus');
        if (nameEl) nameEl.textContent = cycle.name + '\u6642';
        if (bonusEl) bonusEl.innerHTML = buildTimeCycleBonusHtml(bonus);
    }

    function formatPlayTime(totalMinutes) {
        var total = Math.max(0, Math.floor(totalMinutes || 0));
        var days = Math.floor(total / 1440);
        var minutesOfDay = total % 1440;
        var hours = Math.floor(minutesOfDay / 60);
        var mins = minutesOfDay % 60;
        var clock = String(hours).padStart(2, '0') + ':' + String(mins).padStart(2, '0');
        return days > 0 ? days + '\u5929' + clock : clock;
    }

    function syncStatPlayTime() {
        if (!gameState || !gameState.stats || !gameState.stats.startTime) return;
        var el = document.getElementById('stat-time');
        if (!el) return;
        var minutes = Math.floor((Date.now() - gameState.stats.startTime) / 60000);
        var formatted = formatPlayTime(minutes);
        if (el.textContent !== formatted) el.textContent = formatted;
    }

    function hookUpdateGameTime() {
        if (typeof updateGameTime !== 'function' || updateGameTime._playTimeFmtHooked) return;
        updateGameTime = function () {
            syncStatPlayTime();
        };
        updateGameTime._playTimeFmtHooked = true;
        if (typeof window !== 'undefined') window.updateGameTime = updateGameTime;
        syncStatPlayTime();
        setInterval(syncStatPlayTime, 60000);
    }

    function hookUpdateUIForPlayTime() {
        if (typeof updateUI !== 'function' || updateUI._playTimeHooked) return;
        var orig = updateUI;
        updateUI = function () {
            orig.apply(this, arguments);
            syncStatPlayTime();
        };
        updateUI._playTimeHooked = true;
    }

    function hookUpdateUIForTimeCycle() {
        if (typeof updateUI !== 'function' || updateUI._timeCycleHooked) return;
        var orig = updateUI;
        updateUI = function () {
            orig.apply(this, arguments);
            syncTimeCycleDisplay();
        };
        updateUI._timeCycleHooked = true;
    }

    function decorateCultivationMaterials() {
        var materials = [
            ['material-herb', '靈草', '0 0'],
            ['material-spirit-stone', '靈石', '33.333% 0'],
            ['material-monster-core', '妖丹', '66.667% 0'],
            ['material-rare-herb', '珍草', '100% 0'],
            ['material-iron', '玄鐵', '0 100%'],
            ['material-forging-spirit-stone', '靈石', '33.333% 0'],
            ['material-forging-monster-core', '妖丹', '66.667% 0'],
            ['material-rare-metal', '精金', '33.333% 100%']
        ];
        materials.forEach(function (config) {
            var value = document.getElementById(config[0]);
            var label = value && value.previousElementSibling;
            if (!label || label.querySelector('.cultivation-material-art')) return;
            label.textContent = config[1];
            var art = document.createElement('span');
            art.className = 'cultivation-material-art';
            art.style.backgroundPosition = config[2];
            label.insertBefore(art, label.firstChild);
        });
    }

    function cultivationDetailArt(atlas, index, className) {
        var art = document.createElement('span');
        art.className = 'cultivation-detail-art ' + (className || '');
        art.style.backgroundImage = 'url("assets/cultivation/' + atlas + '")';
        art.style.backgroundPosition = ((index % 4) * 100 / 3) + '% ' + (Math.floor(index / 4) * 100 / 3) + '%';
        return art;
    }

    function prependCultivationArt(target, atlas, index, className) {
        if (!target || target.querySelector('.cultivation-detail-art')) return;
        target.insertBefore(cultivationDetailArt(atlas, index, className), target.firstChild);
    }

    function decorateCultivationDetails() {
        var modal = document.getElementById('cultivation-modal');
        if (!modal) return;

        var realmCards = modal.querySelectorAll('#realm-list > div');
        realmCards.forEach(function (card, index) {
            if (index < 9) {
                prependCultivationArt(card, 'realm-atlas.webp', index, 'cultivation-realm-art');
                return;
            }
            var realm = window.PostImmortalRealms && PostImmortalRealms.realms[index - 9];
            if (!realm || card.querySelector('.cultivation-detail-art')) return;
            var art = cultivationDetailArt('realm-atlas.webp', 0, 'cultivation-realm-art');
            art.style.backgroundImage = 'url("' + realm.image + '")';
            art.style.backgroundPosition = 'center';
            art.style.backgroundSize = 'cover';
            card.insertBefore(art, card.firstChild);
        });
        var currentRealm = document.getElementById('current-realm-display');
        var currentRealmName = currentRealm ? currentRealm.textContent : '';
        var realmNames = ['煉氣期','築基期','金丹期','元嬰期','化神期','合體期','大乘期','渡劫期','真仙'];
        var currentRealmIndex = realmNames.findIndex(function (name) { return currentRealmName.indexOf(name) !== -1; });
        if (currentRealmIndex >= 0) prependCultivationArt(currentRealm, 'realm-atlas.webp', currentRealmIndex, 'cultivation-current-realm-art');

        var techniqueNames = ['九陽真經','劍意心法','烈焰訣','鐵布衫','金剛不壞','疾風步','生命真訣','神識訣'];
        modal.querySelectorAll('#technique-categories > div > div').forEach(function (card) {
            var nameIndex = techniqueNames.findIndex(function (name) { return card.textContent.indexOf(name) !== -1; });
            if (nameIndex >= 0) prependCultivationArt(card, 'technique-enlightenment-atlas.webp', nameIndex, 'cultivation-technique-art');
        });

        modal.querySelectorAll('#enlightenment-paths-list > div').forEach(function (card, index) {
            prependCultivationArt(card, 'technique-enlightenment-atlas.webp', index + 8, 'cultivation-path-art');
        });

        var rootNames = ['金靈根','木靈根','水靈根','火靈根','土靈根','變異靈根'];
        modal.querySelectorAll('#spirit-root-types > div').forEach(function (card, index) {
            prependCultivationArt(card, 'cultivation-systems-atlas.webp', index + 8, 'cultivation-root-art');
        });
        var rootName = document.getElementById('spirit-root-name');
        var rootIcon = document.getElementById('spirit-root-icon');
        var rootIndex = rootName ? rootNames.indexOf(rootName.textContent.trim()) : -1;
        if (rootIndex >= 0 && rootIcon) {
            rootIcon.textContent = '';
            prependCultivationArt(rootIcon, 'cultivation-systems-atlas.webp', rootIndex + 8, 'cultivation-current-root-art');
        }

        var stems = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
        var branches = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];
        var cycleDisplay = document.getElementById('current-cycle-display');
        var cycleName = document.getElementById('current-cycle-name');
        var activeName = cycleName ? cycleName.textContent.replace('時','').trim() : '';
        var cycles = Array.from({ length: 60 }, function (_, index) { return stems[index % 10] + branches[index % 12]; });
        var activeIndex = cycles.indexOf(activeName);
        if (activeIndex >= 0 && cycleDisplay) {
            cycleDisplay.textContent = '';
            prependCultivationArt(cycleDisplay, 'cycle-atlas-' + (Math.floor(activeIndex / 15) + 1) + '.webp', activeIndex % 15, 'cultivation-current-cycle-art');
        }
        var gallery = document.getElementById('sexagenary-cycle-gallery');
        if (!gallery) {
            gallery = document.createElement('div');
            gallery.id = 'sexagenary-cycle-gallery';
            gallery.className = 'sexagenary-cycle-gallery';
            var timing = document.getElementById('breakthrough-timing-display');
            if (timing && timing.parentNode) timing.parentNode.insertBefore(gallery, timing);
        }
        gallery.innerHTML = '';
        cycles.forEach(function (name, index) {
            var card = document.createElement('div');
            card.className = 'sexagenary-cycle-card' + (index === activeIndex ? ' is-current' : '');
            card.appendChild(cultivationDetailArt('cycle-atlas-' + (Math.floor(index / 15) + 1) + '.webp', index % 15, 'sexagenary-cycle-art'));
            var label = document.createElement('span');
            label.textContent = name;
            card.appendChild(label);
            gallery.appendChild(card);
        });
    }

    function shopItemArt(atlas, index) {
        var art = document.createElement('span');
        art.className = 'shop-item-art';
        art.style.backgroundImage = 'url("assets/shops/' + atlas + '")';
        art.style.backgroundPosition = ((index % 4) * 100 / 3) + '% ' + (Math.floor(index / 4) * 100 / 3) + '%';
        return art;
    }

    function shopItemImage(path) {
        var art = document.createElement('span');
        art.className = 'shop-item-art shop-item-art-single';
        art.style.backgroundImage = 'url("' + path + '")';
        art.style.backgroundPosition = 'center';
        art.style.backgroundSize = 'contain';
        art.style.backgroundRepeat = 'no-repeat';
        return art;
    }

    function decorateShopWindows() {
        var modalIds = ['shop-modal','shard-shop-modal','shard-exchange-modal','reincarnation-set-modal'];
        modalIds.forEach(function (id, index) {
            var modal = document.getElementById(id);
            var header = modal && modal.querySelector('.modal-header');
            if (!header || modal.querySelector('.shop-modal-hero')) return;
            var hero = document.createElement('div');
            hero.className = 'shop-modal-hero shop-modal-hero-' + index;
            header.insertAdjacentElement('afterend', hero);
        });

        var newShopItemImages = {'強化石袋':'assets/shops/items/enhance-stone-bag.webp','重鑄石匣':'assets/shops/items/reforge-stone-box.webp','煉器護符':'assets/shops/items/forge-guard-charm.webp','詞條鎖靈符':'assets/shops/items/affix-lock-talisman.webp','百煉材料箱':'assets/shops/items/forging-material-chest.webp'};
        var atlasA = ['小回血丹','中回血丹','大回血丹','極品回血丹','小回氣丹','中回氣丹','大回氣丹','戰鬥補給包','完全補給包','再生藥劑','活力藥劑','煙霧彈','強化藥水','偵查卷軸','經驗藥水','幸運藥水'];
        var atlasB = ['狂戰藥劑','背包擴充券','回氣丹','重置石','生命結晶','護身符','祝福靈丹','力量靈丹','防禦靈丹','敏捷靈丹','狂暴靈丹','堅韌靈丹','幸運靈丹','悟道靈丹','全能靈丹','靈根丹'];
        var atlasC = ['小型經驗書','中型經驗書','大型經驗書','良品裝備','精品裝備','珍品裝備','靈品裝備','仙品裝備','神品裝備','套裝寶箱','傳說寶箱','技能重置卷'];
        document.querySelectorAll('#shop-items > div, #shop-content > div').forEach(function (card) {
            if (card.querySelector('.shop-item-art') || card.querySelector('button') && card.children.length === 1) return;
            var text = card.textContent;
            var imageName = Object.keys(newShopItemImages).find(function (name) { return text.indexOf(name) !== -1; });
            if (imageName) {
                card.classList.add('shop-visual-card');
                card.insertBefore(shopItemImage(newShopItemImages[imageName]), card.firstChild);
                return;
            }
            var atlas = '';
            var index = atlasA.findIndex(function (name) { return text.indexOf(name) !== -1; });
            if (index >= 0) atlas = 'shop-consumables-a.webp';
            if (!atlas) {
                index = atlasB.findIndex(function (name) { return text.indexOf(name) !== -1; });
                if (index >= 0) atlas = 'shop-consumables-b.webp';
            }
            if (!atlas) {
                index = atlasC.findIndex(function (name) { return text.indexOf(name) !== -1; });
                if (index >= 0) atlas = 'shop-collectibles.webp';
            }
            if (!atlas) return;
            card.classList.add('shop-visual-card');
            card.insertBefore(shopItemArt(atlas, index), card.firstChild);
        });

        var setTypes = ['weapon','head','chest','gloves','legs','feet','ring','necklace'];
        ['shard-exchange-list','reincarnation-set-list'].forEach(function (listId) {
            var list = document.getElementById(listId);
            if (!list) return;
            Array.prototype.forEach.call(list.children, function (card, index) {
                if (index >= setTypes.length || card.querySelector('.reincarnation-item-art')) return;
                var image = document.createElement('img');
                image.className = 'reincarnation-item-art';
                image.src = 'assets/equipment/reincarnation-path-' + setTypes[index] + '.webp';
                image.alt = '';
                if (card.textContent.indexOf('尚未收集') !== -1) image.classList.add('is-locked');
                card.classList.add('shop-visual-card','reincarnation-visual-card');
                card.insertBefore(image, card.firstChild);
            });
        });
    }

    function gamblerSymbolArt(index, className) {
        var art = document.createElement('span');
        art.className = 'gambler-symbol-art ' + (className || '');
        art.style.backgroundPosition = ((index % 4) * 100 / 3) + '% ' + (Math.floor(index / 4) * 100 / 3) + '%';
        return art;
    }

    function decorateGamblerSymbols(root) {
        var symbolIndex = {'⚔️':0,'🛡️':1,'💍':2,'🔵':3,'🟣':4,'🟪':4,'🟠':5,'🔴':6,'🌟':7,'⚪':8,'✨':9};
        (root || document).querySelectorAll('#reel-1 > div, #reel-2 > div, #reel-3 > div').forEach(function (cell) {
            if (cell.querySelector('.gambler-symbol-art')) return;
            var symbol = cell.textContent.trim();
            if (symbolIndex[symbol] === undefined) return;
            cell.textContent = '';
            cell.appendChild(gamblerSymbolArt(symbolIndex[symbol], 'gambler-reel-symbol'));
        });
        var result = document.getElementById('result-content');
        if (result) {
            var first = result.firstElementChild && result.firstElementChild.firstElementChild;
            var resultSymbol = first ? first.textContent.trim() : '';
            if (first && symbolIndex[resultSymbol] !== undefined && !first.querySelector('.gambler-symbol-art')) {
                first.textContent = '';
                first.appendChild(gamblerSymbolArt(symbolIndex[resultSymbol], 'gambler-result-symbol'));
            }
        }
    }

    function setupGamblerArtwork() {
        var modal = document.getElementById('gambler-modal');
        if (!modal || modal.dataset.gamblerArtReady) return;
        modal.dataset.gamblerArtReady = 'true';
        var header = modal.querySelector('.modal-header');
        if (header) {
            var hero = document.createElement('div');
            hero.className = 'gambler-hero';
            header.insertAdjacentElement('afterend', hero);
        }
        [['gambler-type-weapon',0],['gambler-type-armor',1],['gambler-type-accessory',2]].forEach(function (config) {
            var button = document.getElementById(config[0]);
            if (!button) return;
            button.textContent = button.textContent.replace(/^[^\u4e00-\u9fa5]+/, '').trim();
            button.insertBefore(gamblerSymbolArt(config[1], 'gambler-type-symbol'), button.firstChild);
        });
        ['reel-1','reel-2','reel-3','result-content'].forEach(function (id) {
            var target = document.getElementById(id);
            if (target) new MutationObserver(function () { decorateGamblerSymbols(modal); }).observe(target, { childList: true, subtree: true });
        });
        decorateGamblerSymbols(modal);
    }

    function codexImage(src, className, locked) {
        var image = document.createElement('img');
        image.className = 'codex-art ' + (className || '') + (locked ? ' is-locked' : '');
        image.src = src;
        image.alt = '';
        image.loading = 'lazy';
        return image;
    }

    function codexAtlasArt(src, index, locked) {
        var art = document.createElement('span');
        art.className = 'codex-art codex-monster-art' + (locked ? ' is-locked' : '');
        art.style.backgroundImage = 'url("' + src + '")';
        art.style.backgroundPosition = ((index % 4) * 100 / 3) + '% ' + (Math.floor(index / 4) * 100 / 3) + '%';
        return art;
    }

    function decorateCodexArtwork() {
        var content = document.getElementById('codex-content');
        if (!content) return;
        var active = document.querySelector('#codex-modal .modal-tab.active');
        if (!active) return;
        var tab = active.id.replace('codex-tab-', '');
        content.dataset.codexView = tab;

        if (tab === 'monsters') {
            var atlases = ['region-0-initiate-path-atlas.png','region-1-foundation-cave-atlas.png','region-2-golden-core-realm-atlas.png','region-3-nascent-soul-abyss-atlas.png'];
            Array.prototype.forEach.call(content.children, function (region, regionIndex) {
                region.classList.add('codex-monster-group');
                if (region.firstElementChild) region.firstElementChild.classList.add('codex-group-header');
                Array.prototype.slice.call(region.children, 1).forEach(function (card, monsterIndex) {
                    if (card.querySelector('.codex-art') || !atlases[regionIndex]) return;
                    card.classList.add('codex-visual-card');
                    card.insertBefore(codexAtlasArt('assets/monsters/' + atlases[regionIndex], monsterIndex, card.textContent.indexOf('???') !== -1), card.firstChild);
                });
            });
        } else if (tab === 'equipment') {
            var setSlugs = ['initiate-path','dawn-swordmaster','foundation-cultivator','life-drain','golden-core-adept','ironwall-guardian','nascent-true-lord','void-annihilation'];
            var slots = ['weapon','head','chest','gloves','legs','feet','ring','necklace'];
            var grids = content.querySelectorAll('div[style*="minmax(140px"]');
            grids.forEach(function (grid, gridIndex) {
                Array.prototype.forEach.call(grid.children, function (card, slotIndex) {
                    if (card.querySelector('.codex-art') || !setSlugs[gridIndex] || !slots[slotIndex]) return;
                    card.classList.add('codex-equipment-card');
                    card.insertBefore(codexImage('assets/equipment/' + setSlugs[gridIndex] + '-' + slots[slotIndex] + '.webp','codex-equipment-art',card.textContent.indexOf('???') !== -1),card.firstChild);
                });
            });
        } else if (tab === 'companions') {
            var zodiacs = ['rat','ox','tiger','rabbit','dragon','snake','horse','sheep','monkey','rooster','dog','pig'];
            var companionEquipment = {
                rat:['rat_crown','rat_glasses','rat_charm'], ox:['ox_totem','ox_armor','ox_shield'], tiger:['tiger_claw','tiger_soul','tiger_fang'], rabbit:['rabbit_ear','rabbit_jade','rabbit_foot'],
                dragon:['dragon_staff','dragon_scale','dragon_pearl'], snake:['snake_fang','snake_scale','snake_eye'], horse:['horse_whip','horse_saddle','horse_shoe'], sheep:['sheep_bell','sheep_wool','sheep_jade'],
                monkey:['monkey_staff','monkey_armor','monkey_crown'], rooster:['rooster_beak','rooster_feather','rooster_comb'], dog:['dog_collar','dog_armor','dog_shield'], pig:['pig_coin','pig_bag','pig_statue']
            };
            content.querySelectorAll(':scope > div').forEach(function (group, zodiacIndex) {
                group.classList.add('codex-companion-group');
                var grid = group.firstElementChild;
                if (!grid) return;
                grid.classList.add('codex-companion-grid');
                var cards = grid.querySelectorAll(':scope > div');
                cards.forEach(function (card, cardIndex) {
                    card.classList.add('codex-companion-card');
                    if (cardIndex === 0) card.classList.add('codex-companion-primary');
                    if (card.querySelector('.codex-art') || !zodiacs[zodiacIndex]) return;
                    var locked = card.textContent.indexOf('???') !== -1;
                    var equipmentArt = companionEquipment[zodiacs[zodiacIndex]] || [];
                    var src = cardIndex === 0 ? 'assets/companions/' + zodiacs[zodiacIndex] + '.webp' : 'assets/companion-equipment/' + equipmentArt[cardIndex - 1] + '.webp';
                    card.classList.add('codex-equipment-card');
                    card.insertBefore(codexImage(src,'codex-companion-art',locked),card.firstChild);
                });
            });
        } else if (tab === 'cards') {
            var seriesByName = {'刀刃':'blade','戰士':'warrior','守護':'shield','生命':'vitality','精準':'precision','反擊':'counter','雷霆':'thunder'};
            Array.prototype.forEach.call(content.children, function (group) {
                var heading = group.querySelector('h3');
                var series = '';
                Object.keys(seriesByName).some(function (name) { if (heading && heading.textContent.indexOf(name) !== -1) { series = seriesByName[name]; return true; } return false; });
                if (!series) return;
                var grid = group.querySelector('div[style*="minmax(180px"]');
                if (!grid) return;
                Array.prototype.forEach.call(grid.children, function (card) {
                    if (card.querySelector('.codex-art')) return;
                    card.classList.add('codex-equipment-card');
                    card.insertBefore(codexImage('assets/cards/' + series + '.webp','codex-card-art',card.textContent.indexOf('???') !== -1),card.firstChild);
                });
            });
        }
    }

    function progressionAtlasArt(atlas, index, className) {
        var art = document.createElement('span');
        art.className = 'progression-art ' + (className || '');
        art.style.backgroundImage = 'url("assets/progression/' + atlas + '")';
        art.style.backgroundPosition = ((index % 4) * 100 / 3) + '% ' + (Math.floor(index / 4) * 100 / 3) + '%';
        return art;
    }

    function ensureProgressionHero(modalId, className) {
        var modal = document.getElementById(modalId);
        var header = modal && modal.querySelector('.modal-header');
        if (!header || modal.querySelector('.progression-hero')) return;
        var hero = document.createElement('div');
        hero.className = 'progression-hero ' + className;
        header.insertAdjacentElement('afterend', hero);
    }

    function decorateDailyQuestArtwork() {
        ensureProgressionHero('daily-quests-modal', 'daily-quests-hero');
        var rules = [
            [/妖王|精英/,1],[/魔尊|Boss|首領/,2],[/經驗|修為/,3],[/金幣|靈石/,4],[/裝備|收集/,5],[/碎片/,6],[/強化/,7],[/重鑄|分解/,8],
            [/區域|切換/,9],[/副本/,10],[/無盡/,11],[/卡牌/,12],[/隨從/,13],[/靈獸|寵物/,14],[/修煉|境界/,15],[/擊敗|戰鬥|連勝|暴擊/,0]
        ];
        document.querySelectorAll('#daily-quests-list .quest-card').forEach(function (card) {
            if (card.querySelector('.progression-art')) return;
            var index = 0;
            rules.some(function (rule) { if (rule[0].test(card.textContent)) { index = rule[1]; return true; } return false; });
            card.classList.add('progression-visual-card');
            card.insertBefore(progressionAtlasArt('daily-quest-atlas.webp', index, 'daily-quest-art'), card.firstChild);
        });
    }

    function decorateTalentArtwork() {
        ensureProgressionHero('talents-modal', 'talents-hero');
        var content = document.getElementById('talents-content');
        if (!content) return;
        var active = document.querySelector('.talent-tab.active');
        var tab = active ? active.id.replace('talent-tab-', '') : 'combat';
        var offsets = { combat:0, defense:5, resource:9 };
        var index = offsets[tab] || 0;
        Array.prototype.forEach.call(content.children, function (card) {
            if (card.tagName === 'H3' || card.querySelector('.progression-art')) return;
            card.classList.add('progression-visual-card','talent-visual-card');
            card.insertBefore(progressionAtlasArt('talent-atlas.webp', index++, 'talent-node-art'), card.firstChild);
        });
    }

    function setupProgressionArtwork() {
        decorateDailyQuestArtwork();
        decorateTalentArtwork();
        var questList = document.getElementById('daily-quests-list');
        if (questList && !questList.dataset.artObserverReady) {
            questList.dataset.artObserverReady = 'true';
            new MutationObserver(rafThrottle(decorateDailyQuestArtwork)).observe(questList, { childList:true, subtree:true });
        }
    }

    function decorateTitleArtwork() {
        ensureProgressionHero('titles-modal', 'titles-hero');
        var container = document.getElementById('titles-content');
        if (!container || typeof TITLES_DATA === 'undefined') return;
        var active = document.querySelector('#titles-modal .title-category-tab.active');
        var selected = active ? active.id.replace('title-cat-', '') : 'all';
        var titles = Object.values(TITLES_DATA);
        if (selected !== 'all') titles = titles.filter(function (title) { return selected === 'codex' ? title.category && title.category.indexOf('codex_') === 0 : title.category === selected; });
        var categories = { combat:0, collection:1, exploration:2, achievement:3, special:4 };
        Array.prototype.forEach.call(container.children, function (card, index) {
            if (card.querySelector('.progression-art')) return;
            var data = titles[index] || {};
            var artIndex = data.category && data.category.indexOf('codex_') === 0 ? 5 : (categories[data.category] !== undefined ? categories[data.category] : 3);
            card.classList.add('progression-visual-card','title-visual-card');
            card.insertBefore(progressionAtlasArt('title-atlas.webp', artIndex, 'title-badge-art'), card.firstChild);
        });
    }

    function decorateIterationArtwork() {
        ensureProgressionHero('iteration-modal', 'iteration-hero');
        var modal = document.getElementById('iteration-modal');
        if (!modal || modal.dataset.iterationArtReady) return;
        modal.dataset.iterationArtReady = 'true';
        var sections = modal.querySelectorAll('.modal-content > div[style*="margin:15px"]');
        var indexes = [[0,1,2,3],[4,5,6],[7,8,9,10]];
        sections.forEach(function (section, sectionIndex) {
            var rows = section.querySelectorAll('div[style*="justify-content:space-between"], li');
            rows.forEach(function (row, rowIndex) {
                if (!indexes[sectionIndex] || indexes[sectionIndex][rowIndex] === undefined) return;
                row.classList.add('iteration-detail-row');
                row.insertBefore(progressionAtlasArt('iteration-atlas.webp', indexes[sectionIndex][rowIndex], 'iteration-detail-art'), row.firstChild);
            });
        });
    }

    function setupFinalProgressionArtwork() {
        decorateTitleArtwork();
        decorateIterationArtwork();
        var titles = document.getElementById('titles-content');
        if (titles && !titles.dataset.artObserverReady) {
            titles.dataset.artObserverReady = 'true';
            new MutationObserver(rafThrottle(decorateTitleArtwork)).observe(titles, { childList:true });
        }
    }

    document.addEventListener('DOMContentLoaded', function () {
        mobCard = document.getElementById('mob-display');
        mobIconBox = document.getElementById('mob-icon-box');
        mobNameBox = document.getElementById('mob-name-box');

        if (typeof showEnemyHP === 'function' && !showEnemyHP.__affixUiHooked) {
            var originalShowEnemyHP = showEnemyHP;
            showEnemyHP = function (enemy) {
                window.__activeBattleEnemy = enemy || null;
                return originalShowEnemyHP.apply(this, arguments);
            };
            showEnemyHP.__affixUiHooked = true;
        }

        setupBattlePresentation();
        syncVillageTimeScene();
        decorateCultivationMaterials();
        decorateCultivationDetails();
        decorateShopWindows();
        setupGamblerArtwork();
        decorateCodexArtwork();
        setupProgressionArtwork();
        setupFinalProgressionArtwork();

        ['player-name', 'player-class'].forEach(function (id) {
            var playerField = document.getElementById(id);
            if (playerField) {
                new MutationObserver(syncBattlePlayer).observe(playerField, { childList: true, characterData: true, subtree: true });
            }
        });

        function ensureBattleSpeedPanel() {
            if (!document.getElementById('battle-speed-style')) {
                var style = document.createElement('style');
                style.id = 'battle-speed-style';
                style.textContent = '#battle-speed-panel{display:grid;grid-template-columns:1fr 1fr;gap:12px;width:min(620px,92%);margin:10px auto 0;padding:8px 10px;background:rgba(10,12,14,.78);border:1px solid rgba(207,166,72,.45)}.battle-speed-side span{display:flex;justify-content:space-between;color:#e8d8ad;font-size:12px;margin-bottom:4px}.battle-speed-side i{display:block;height:7px;background:#17130d;border:1px solid #66532b;overflow:hidden}.battle-speed-side em{display:block;height:100%;width:0;will-change:width;transition:width 50ms linear}.battle-speed-side.player em{background:#59c7a1}.battle-speed-side.enemy em{background:#d45d52}#battle-speed-panel[data-actor="player"] .player span,#battle-speed-panel[data-actor="enemy"] .enemy span{color:#ffe599;text-shadow:0 0 8px rgba(255,210,90,.8)}#battle-speed-panel[data-actor="player"] .player em,#battle-speed-panel[data-actor="enemy"] .enemy em{filter:brightness(1.7);box-shadow:0 0 9px currentColor}@media(max-width:640px){#battle-speed-panel{gap:8px;width:96%;padding:6px}.battle-speed-side span{font-size:11px}}';
                document.head.appendChild(style);
            }
            var host = document.querySelector('.arena-info') || document.getElementById('enemy-hp-container');
            if (!host || document.getElementById('battle-speed-panel')) return;
            var panel = document.createElement('div');
            panel.id = 'battle-speed-panel';
            panel.innerHTML = '<div class="battle-speed-side player"><span>玩家行動</span><i><em id="battle-speed-player-fill"></em></i></div><div class="battle-speed-side enemy"><span>敵人行動</span><i><em id="battle-speed-enemy-fill"></em></i></div>';
            host.appendChild(panel);
        }
        var battleActorHighlightTimer = 0;
        window.updateBattleSpeedBars = function (playerGauge, enemyGauge, actor, playerSpeed, enemySpeed) {
            ensureBattleSpeedPanel();
            var playerFill = document.getElementById('battle-speed-player-fill');
            var enemyFill = document.getElementById('battle-speed-enemy-fill');
            if (playerFill) playerFill.style.width = Math.max(0, Math.min(100, Number(playerGauge) || 0)) + '%';
            if (enemyFill) enemyFill.style.width = Math.max(0, Math.min(100, Number(enemyGauge) || 0)) + '%';
            var playerValue = document.getElementById('battle-speed-player-value');
            var enemyValue = document.getElementById('battle-speed-enemy-value');
            if (playerValue) playerValue.textContent = Math.round(playerSpeed || 100);
            if (enemyValue) enemyValue.textContent = Math.round(enemySpeed || 100);
            var playerSpeedField = document.getElementById('player-speed');
            if (playerSpeedField) playerSpeedField.textContent = Math.round(playerSpeed || 100);
            var playerComboField = document.getElementById('player-comborate');
            if (playerComboField && typeof gameState !== 'undefined' && gameState.player) playerComboField.textContent = Number(gameState.player.comboRate || 0).toFixed(1) + '%';
            var panel = document.getElementById('battle-speed-panel');
            if (panel && actor) {
                panel.dataset.actor = actor;
                clearTimeout(battleActorHighlightTimer);
                battleActorHighlightTimer = setTimeout(function () { panel.dataset.actor = ''; }, 380);
            }
        };
        window.resetBattleSpeedBars = function () {
            clearTimeout(battleActorHighlightTimer);
            var panel = document.getElementById('battle-speed-panel');
            if (panel) panel.dataset.actor = '';
            window.updateBattleSpeedBars(0, 0, '', 100, 100);
        };

        ensureVfxLayer();
        ensureBattleSpeedPanel();

        var nameDisplay = document.getElementById('enemy-name-display');
        var container = document.getElementById('enemy-hp-container');
        var mobRender = rafThrottle(renderMobFromDisplay);
        if (nameDisplay) {
            new MutationObserver(function () {
                window.resetBattleSpeedBars();
                mobRender();
            }).observe(nameDisplay, { childList: true, subtree: true });
        }
        if (container) {
            new MutationObserver(function () {
                if (container.style.visibility === 'hidden' || container.style.display === 'none') window.resetBattleSpeedBars();
                mobRender();
            }).observe(container, { attributes: true, attributeFilter: ['style'] });
        }
        renderMobFromDisplay();
        watchEnemyHP();
        watchAutoExploreBtn();

        hookUpdateUIForTimeCycle();
        hookUpdateUIForPlayTime();
        hookUpdateGameTime();
        syncTimeCycleDisplay();
        setInterval(syncTimeCycleDisplay, 60000);
        setInterval(syncVillageTimeScene, 60000);

        document.addEventListener('click', function (e) {
            if (e.target.closest('#shop-modal button[onclick*="switchGeneralShopTab"]')) {
                setTimeout(decorateShopWindows, 0);
            }
            if (e.target.closest('#codex-modal .modal-tab')) {
                setTimeout(decorateCodexArtwork, 0);
            }
            if (e.target.closest('#talents-modal .talent-tab')) {
                setTimeout(decorateTalentArtwork, 0);
            }
            if (e.target.closest('#titles-modal .title-category-tab')) {
                setTimeout(decorateTitleArtwork, 0);
            }
        }, true);

        document.addEventListener('click', function (e) {
            var opener = e.target.closest('[onclick]');
            if (opener) {
                var openAction = opener.getAttribute('onclick') || '';
                var modalByAction = {
                    openShopModal: 'shop-modal',
                    openShardShopModal: 'shard-shop-modal',
                    openShardExchangeModal: 'shard-exchange-modal',
                    openReincarnationSetModal: 'reincarnation-set-modal'
                };
                Object.keys(modalByAction).some(function (action) {
                    if (openAction.indexOf(action) === -1) return false;
                    var targetModal = document.getElementById(modalByAction[action]);
                    if (targetModal) targetModal.style.removeProperty('display');
                    return true;
                });
            }
            if (e.target.closest('#cultivation-modal .modal-tab')) {
                setTimeout(decorateCultivationDetails, 0);
            }
            if (e.target.closest('#shard-shop-modal button')) {
                setTimeout(decorateShopWindows, 0);
            }
            if (!e.target.closest('.quick-btn, .submenu-btn')) return;
            setTimeout(function () {
                document.querySelectorAll('.modal').forEach(function (m) {
                    if (m.style.display === 'block' || m.style.display === 'flex') {
                        m.classList.add('active');
                    }
                });
                decorateCultivationDetails();
                decorateShopWindows();
                decorateCodexArtwork();
                decorateDailyQuestArtwork();
                decorateTalentArtwork();
                decorateTitleArtwork();
                decorateIterationArtwork();
            }, 0);
        }, false);
    });
})();
