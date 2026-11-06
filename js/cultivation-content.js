(function initCultivationContent(global){
    'use strict';

    const tierRealms = ['qi_refining','golden_core','deity_transformation','great_perfection','true_immortal'];
    const tierRegions = [0,2,4,6,8];
    const tierSources = ['入門開發層與資料裂隙','資料裂隙與深井臨界層','中階區域魔尊','高階區域魔尊','終局區域魔尊'];
    const techniqueDefinitions = {
        sword:[
            ['azure_edge','青冥劍典'],['heart_sword','心劍真解'],['starfall_sword','星落劍訣'],['void_sword','太虛劍經'],['immortal_sword','萬劫仙劍錄'],
        ],
        heavy:[
            ['mountain_cleaver','裂嶽重訣'],['titan_force','巨靈戰典'],['earth_shaker','撼地真功'],['sky_breaker','破天霸典'],['chaos_heavy','混元重兵錄'],
        ],
        body:[
            ['bronze_skin','銅皮鍛體功'],['jade_bone','玉骨玄功'],['dragon_body','化龍煉體訣'],['undying_body','不滅金身'],['primordial_body','太初聖體經'],
        ],
        guard:[
            ['spirit_shield','靈盾守元訣'],['black_tortoise','玄武鎮甲功'],['mirror_guard','明鏡護心經'],['heaven_barrier','天罡御守典'],['eternal_guard','萬法不侵錄'],
        ],
        elements:[
            ['five_sprouts','五行生息訣'],['element_wheel','五氣輪轉經'],['element_pulse','地脈五靈功'],['element_domain','五行界域典'],['chaos_elements','混元五行錄'],
        ],
        agility:[
            ['cloud_step','踏雲步'],['shadow_shift','移形換影訣'],['thunder_step','雷光遁法'],['void_walk','虛空行法'],['timeless_step','無間仙蹤錄'],
        ],
        beast:[
            ['beast_whisper','御獸通靈訣'],['spirit_bond','靈契同心經'],['hundred_beasts','百獸戰典'],['divine_beast','神獸化生訣'],['myriad_beasts','萬靈御極錄'],
        ],
        soul:[
            ['clear_mind','清心凝神訣'],['soul_needle','神念化針術'],['spirit_sea','識海無量經'],['soul_domain','元神法域典'],['immortal_soul','不朽仙魂錄'],
        ],
    };
    const techniqueStatByCategory = {
        sword:['atk','crit'],heavy:['atk','armorPen'],body:['hp','dmgRed'],guard:['def','blockChance'],
        elements:['atk','skillDamage'],agility:['speed','dodge'],beast:['petDamage','petCooldown'],soul:['accuracy','critDmg'],
    };
    const displayCategoryNames = {
        sword:'劍道',heavy:'重兵',body:'煉體',guard:'守禦',elements:'五行',agility:'身法',beast:'御獸',soul:'神魂',
        combat:'戰鬥',technique:'功法',alchemy:'丹道',forging:'器道',
    };

    function techniqueEntry(category,definition,index){
        const tier = index + 1;
        const id = `ct_${definition[0]}`;
        const stats = techniqueStatByCategory[category];
        return {
            id,
            name:definition[1],
            description:`以${definition[1]}為核心的${displayCategoryNames[category]}主修功法，提供十層成長與四個里程碑效果。`,
            category,
            tier,
            realm:tierRealms[index],
            region:tierRegions[index],
            source:`${tierSources[index]}取得功法殘頁後合成`,
            image:`assets/cultivation/techniques/${id}.webp`,
            maxLevel:10,
            costs:Array.from({length:10},(_,level) => 50 * tier * Math.pow(2,level)),
            milestoneLevels:[3,6,9,10],
            breakthroughCatalysts:['cf_catalyst_1_minor','cf_catalyst_2_major','cf_catalyst_3_perfect'],
            effects:Array.from({length:10},(_,level) => ({
                level:level + 1,
                bonus:{
                    [stats[0]]:(level + 1) * tier * (stats[0] === 'hp' ? 12 :2),
                    [stats[1]]:Math.max(1,Math.floor((level + 1) * tier / 2)),
                },
                special:[3,6,9,10].includes(level + 1) ? `${definition[1]}第${level + 1}層主修效果` :null,
            })),
        };
    }

    const techniques = Object.freeze(Object.entries(techniqueDefinitions).flatMap(([category,definitions]) =>
        definitions.map((definition,index) => techniqueEntry(category,definition,index))));

    const alchemyNames = {
        cultivation:[
            ['dew_qi','凝露聚氣丹'],['jade_foundation','玉髓築基丹'],['golden_cloud','金霞凝元丹'],['soul_nourish','養嬰蘊神丹'],['deity_incense','化神通玄丹'],
            ['fusion_harmony','合體歸一丹'],['great_way','大乘悟道丹'],['tribulation_guard','渡劫護元丹'],['immortal_breath','真仙長生丹'],['origin_cultivation','太初造化丹'],
        ],
        breakthrough:[
            ['minor_gate','小破境丹'],['foundation_gate','築基破障丹'],['core_gate','碎障金丹'],['soul_gate','元嬰化劫丹'],['deity_gate','化神天門丹'],
            ['fusion_gate','合體玄關丹'],['great_gate','大乘破虛丹'],['tribulation_gate','九轉渡劫丹'],['immortal_gate','登仙問道丹'],['perfect_gate','無極破境丹'],
        ],
        combat:[
            ['tiger_force','虎魄增力丹'],['iron_guard','玄甲護體丹'],['swift_wind','疾風靈行丹'],['clear_eye','明目破妄丹'],['blood_flame','燃血戰意丹'],
            ['spirit_recovery','回靈續戰丹'],['critical_star','星爆凝神丹'],['dragon_might','龍威震敵丹'],['void_pierce','虛空破甲丹'],['immortal_battle','仙戰無雙丹'],
        ],
        marrow:[
            ['wash_sinew','洗筋丹'],['temper_bone','鍛骨丹'],['open_meridian','通脈丹'],['strength_marrow','壯髓丹'],['clear_spirit','淨神丹'],
            ['renew_blood','換血丹'],['jade_body','玉體丹'],['dragon_marrow','龍髓丹'],['immortal_marrow','仙髓丹'],['chaos_marrow','混元洗髓丹'],
        ],
        utility:[
            ['root_awaken','靈根覺醒丹'],['root_refine','靈根淬鍊丹'],['material_echo','靈材化生丹'],['craft_guard','護爐丹'],['artifact_guard','護器丹'],
            ['fortune','福緣丹'],['insight','頓悟丹'],['beast_growth','靈獸化育丹'],['purify','清業淨心丹'],['rebirth','九轉回天丹'],
        ],
    };
    const alchemyResultTypes = {
        cultivation:'cultivation_exp',breakthrough:'breakthrough_bonus',combat:'battle_buff',marrow:'permanent_stat',utility:'utility',
    };
    function alchemyEntry(category,definition,index){
        const tier = Math.min(5,Math.floor(index / 2) + 1);
        const id = `ca_${definition[0]}`;
        return {
            id,
            name:definition[1],
            description:`${definition[1]}丹方，煉成品質會影響最終效果。`,
            category,
            tier,
            realm:tierRealms[tier - 1],
            region:index,
            source:`首次擊敗區域 ${index + 1} 魔尊或提升丹道等級取得`,
            image:`assets/cultivation/alchemy/${id}.webp`,
            professionLevel:index + 1,
            apCost:4 + tier * 3,
            successRate:Math.max(0.45,0.9 - tier * 0.08),
            materials:{herb:1 + tier * 2,spirit_stone:tier,monster_core:Math.max(0,tier - 1),rare_herb:tier >= 4 ? 1 :0},
            result:{type:alchemyResultTypes[category],amount:category === 'cultivation' ? tier * 600 :tier * 5,duration:category === 'combat' ? 5 + tier :0},
        };
    }
    const alchemyRecipes = Object.freeze(Object.entries(alchemyNames).flatMap(([category,definitions]) =>
        definitions.map((definition,index) => alchemyEntry(category,definition,index))));

    const forgingNames = {
        weapon:[
            ['pine_sword','青松本命劍'],['thunder_blade','驚雷戰刃'],['mountain_hammer','鎮嶽玄錘'],['star_spear','落星神槍'],['moon_bow','攬月靈弓'],
            ['dragon_halberd','盤龍仙戟'],['void_staff','太虛法杖'],['soul_daggers','噬魂雙匕'],['heaven_saber','斬天霸刀'],['origin_weapon','太初無極兵'],
        ],
        defense:[
            ['spirit_buckler','聚靈圓盾'],['black_iron_shield','玄鐵重盾'],['jade_robe','青玉法袍'],['dragon_armor','蟠龍戰甲'],['mirror_armor','明光寶甲'],
            ['tortoise_shield','玄武天盾'],['void_cloak','虛空法衣'],['star_armor','周天星甲'],['tribulation_armor','渡劫仙衣'],['eternal_aegis','萬法不侵盾'],
        ],
        accessory:[
            ['cloud_ring','流雲戒'],['spirit_necklace','聚靈項鍊'],['jade_earring','青玉耳環'],['sun_ring','曜日戒'],['moon_necklace','攬月墜'],
            ['star_earring','星河耳飾'],['dragon_ring','龍魂指環'],['void_necklace','虛空道墜'],['immortal_earring','登仙耳環'],['origin_accessory','太初三生佩'],
        ],
        artifact:[
            ['spirit_lamp','引魂靈燈'],['mountain_seal','鎮山法印'],['cloud_banner','聚雲寶幡'],['mirror','照妖玄鏡'],['gourd','吞天寶葫'],
            ['pagoda','九霄鎮魔塔'],['beast_bell','萬獸攝魂鈴'],['star_disc','周天星辰盤'],['tribulation_orb','御劫天珠'],['creation_lotus','造化青蓮'],
        ],
        catalyst:[
            ['catalyst_1_minor','一階玄鐵引'],['catalyst_1_major','一階地脈心'],['catalyst_1_perfect','一階圓滿印'],['catalyst_2_minor','二階金丹砂'],['catalyst_2_major','二階蘊魂玉'],
            ['catalyst_2_perfect','二階圓滿印'],['catalyst_3_minor','三階化神晶'],['catalyst_3_major','三階歸一核'],['catalyst_3_perfect','四階渡劫印'],['catalyst_5_perfect','五階登仙台'],
        ],
    };
    function forgingEntry(category,definition,index){
        const tier = Math.min(5,Math.floor(index / 2) + 1);
        const id = `cf_${definition[0]}`;
        return {
            id,
            name:definition[1],
            description:`${definition[1]}器方，可煉製具備獨立外觀與品質的修仙器物。`,
            category,
            tier,
            realm:tierRealms[tier - 1],
            region:index,
            source:`首次擊敗區域 ${index + 1} 魔尊或提升器道等級取得`,
            image:`assets/cultivation/forging/${id}.webp`,
            professionLevel:index + 1,
            apCost:6 + tier * 4,
            successRate:Math.max(0.4,0.86 - tier * 0.08),
            materials:{iron:2 + tier * 2,spirit_stone:1 + tier,monster_core:Math.max(0,tier - 1),rare_metal:tier >= 4 ? 1 :0},
            result:{type:category,tier,baseStats:{atk:category === 'weapon' ? tier * 18 :0,def:category === 'defense' ? tier * 12 :0,hp:category === 'defense' ? tier * 40 :0}},
        };
    }
    const forgingRecipes = Object.freeze(Object.entries(forgingNames).flatMap(([category,definitions]) =>
        definitions.map((definition,index) => forgingEntry(category,definition,index))));

    const enlightenmentNames = {
        combat:['氣貫長虹','穩如磐石','身隨心動','破妄真眼','百戰真意','以戰養戰','雷霆一擊','不動如山','先機在握','生死一線','萬軍辟易','道法自然','逆命反擊','天人合一','戰仙之境'],
        technique:['博覽百經','運功純熟','主修初悟','融會貫通','功行周天','主修精通','萬法歸源','心法同調','主修大成','道韻共鳴','一念通玄','圓滿真意','三法並行','無礙通達','萬法宗師'],
        alchemy:['辨草識性','爐火初明','凝丹穩息','藥性相生','一爐雙成','丹紋初現','靈火提純','失敗回收','上品機緣','丹心通明','百草朝元','極品妙手','護爐天成','造化丹意','丹道宗師'],
        forging:['識礦辨金','錘煉有序','靈紋初刻','器胚穩固','一器雙效','器紋共鳴','精金提純','核心保全','上品機緣','器心通明','萬材歸爐','極品妙手','重鑄節制','造化器意','器道宗師'],
    };
    const enlightenmentSlugs = {
        combat:['qi_rainbow','rock_stance','heart_motion','truth_eye','battle_intent','battle_growth','thunder_strike','still_mountain','first_move','life_edge','army_break','natural_way','fate_counter','heaven_union','war_immortal'],
        technique:['many_texts','smooth_flow','primary_insight','mastery_merge','cycle_flow','primary_mastery','arts_origin','method_sync','primary_great','dao_resonance','single_thought','perfect_intent','three_primary','unhindered','arts_master'],
        alchemy:['herb_sense','flame_control','stable_pill','herb_cycle','double_batch','pill_pattern','spirit_purify','failure_recovery','fine_chance','pill_heart','herb_origin','supreme_craft','furnace_guard','creation_pill','alchemy_master'],
        forging:['ore_sense','hammer_order','rune_begin','stable_base','double_effect','artifact_resonance','metal_purify','core_preserve','fine_chance','artifact_heart','materials_origin','supreme_craft','reforge_control','creation_artifact','forging_master'],
    };
    function enlightenmentEntry(category,name,index){
        const tier = Math.floor(index / 3) + 1;
        const id = `ce_${category}_${enlightenmentSlugs[category][index]}`;
        return {
            id,
            name,
            description:`${displayCategoryNames[category]}悟道第${tier}層節點，強化四系循環中的${name}能力。`,
            category,
            tier,
            layer:tier,
            position:index % 3,
            realm:tierRealms[tier - 1],
            region:tierRegions[tier - 1],
            source:`突破至${tierRealms[tier - 1]}並完成區域 ${tierRegions[tier - 1] + 1} 進度後以悟道點領悟`,
            image:`assets/cultivation/enlightenment/${id}.webp`,
            cost:tier * 50 * (1 + index % 3),
            bonus:{[category === 'combat' ? 'atk' :category === 'technique' ? 'techniqueEfficiency' :`${category}Efficiency`]:tier * (2 + index % 3)},
        };
    }
    const enlightenmentNodes = Object.freeze(Object.entries(enlightenmentNames).flatMap(([category,names]) =>
        names.map((name,index) => enlightenmentEntry(category,name,index))));

    const materials = Object.freeze([
        {id:'herb',name:'靈草'},{id:'spirit_stone',name:'靈石'},{id:'monster_core',name:'妖丹'},{id:'rare_herb',name:'珍草'},
        {id:'iron',name:'玄鐵'},{id:'rare_metal',name:'精金'},
    ]);
    const assetEntries = Object.freeze(
        techniques.concat(alchemyRecipes,forgingRecipes,enlightenmentNodes).map(entry => Object.freeze({id:entry.id,image:entry.image})));
    global.CultivationContent = Object.freeze({
        techniques,
        alchemyRecipes,
        forgingRecipes,
        enlightenmentNodes,
        materials,
        realmRanks:Object.freeze({
            qi_refining:1,foundation:1,golden_core:2,nascent_soul:2,deity_transformation:3,
            body_fusion:3,great_perfection:4,tribulation:4,true_immortal:5,
            earth_immortal:6,heaven_immortal:6,golden_immortal:7,mystic_immortal:7,
            taiyi_golden_immortal:8,daluo_golden_immortal:8,nine_heavens_mystic_immortal:9,
            divine_lord:9,divine_king:10,
        }),
        assetEntries,
    });
})(typeof window !== 'undefined' ? window :globalThis);
