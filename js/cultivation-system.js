(function initCultivationSystem(global){
    'use strict';

    const content = global.CultivationContent;
    if(!content) throw new Error('CultivationContent must load before CultivationSystem');
    const realmNames = {
        qi_refining:'煉氣期',foundation:'築基期',golden_core:'金丹期',nascent_soul:'元嬰期',
        deity_transformation:'化神期',body_fusion:'合體期',great_perfection:'大乘期',
        tribulation:'渡劫期',true_immortal:'真仙',
    };
    const techniqueById = new Map(content.techniques.map(entry => [entry.id,entry]));
    const alchemyById = new Map(content.alchemyRecipes.map(entry => [entry.id,entry]));
    const forgingById = new Map(content.forgingRecipes.map(entry => [entry.id,entry]));
    const nodeById = new Map(content.enlightenmentNodes.map(entry => [entry.id,entry]));
    const legacyTechniqueMap = Object.freeze({
        nine_yang:'ct_azure_edge',
        sword_intent:'ct_heart_sword',
        flame_art:'ct_starfall_sword',
        iron_body:'ct_bronze_skin',
        diamond_body:'ct_jade_bone',
        wind_step:'ct_cloud_step',
        vitality_art:'ct_dragon_body',
        divine_sense:'ct_clear_mind',
    });

    function clone(value){
        return JSON.parse(JSON.stringify(value));
    }
    function createInitialState(){
        return {
            cultivationPoints:0,
            techniqueLevels:{},
            techniqueFragments:{},
            primaryTechniques:[],
            alchemy:{level:1,exp:0,unlocked:[],materials:{herb:0,spirit_stone:0,monster_core:0,rare_herb:0}},
            forging:{level:1,exp:0,unlocked:[],materials:{iron:0,spirit_stone:0,monster_core:0,rare_metal:0}},
            enlightenment:{points:0,learned:[]},
            artifacts:{},
            firstKillClaims:[],
            ap:0,
        };
    }
    function normalizeNumber(value,min = 0,max = Number.MAX_SAFE_INTEGER){
        return Math.max(min,Math.min(max,Math.floor(Number(value) || 0)));
    }
    function normalizeMaterials(input,keys){
        return Object.fromEntries(keys.map(key => [key,normalizeNumber(input?.[key])]));
    }
    function normalizeState(input){
        const state = createInitialState();
        const source = input && typeof input === 'object' ? input :{};
        state.cultivationPoints = normalizeNumber(source.cultivationPoints);
        for(const [id,level] of Object.entries(source.techniqueLevels || {})){
            if(techniqueById.has(id)) state.techniqueLevels[id] = normalizeNumber(level,0,10);
        }
        for(const [id,count] of Object.entries(source.techniqueFragments || {})){
            if(techniqueById.has(id)) state.techniqueFragments[id] = normalizeNumber(count);
        }
        state.primaryTechniques = [...new Set(Array.isArray(source.primaryTechniques) ? source.primaryTechniques :[])]
            .filter(id => techniqueById.has(id) && state.techniqueLevels[id] > 0).slice(0,3);
        state.alchemy.level = normalizeNumber(source.alchemy?.level,1,50);
        state.alchemy.exp = normalizeNumber(source.alchemy?.exp);
        state.alchemy.unlocked = [...new Set(Array.isArray(source.alchemy?.unlocked) ? source.alchemy.unlocked :[])]
            .filter(id => alchemyById.has(id));
        state.alchemy.materials = normalizeMaterials(source.alchemy?.materials,['herb','spirit_stone','monster_core','rare_herb']);
        state.forging.level = normalizeNumber(source.forging?.level,1,50);
        state.forging.exp = normalizeNumber(source.forging?.exp);
        state.forging.unlocked = [...new Set(Array.isArray(source.forging?.unlocked) ? source.forging.unlocked :[])]
            .filter(id => forgingById.has(id));
        state.forging.materials = normalizeMaterials(source.forging?.materials,['iron','spirit_stone','monster_core','rare_metal']);
        state.enlightenment.points = normalizeNumber(source.enlightenment?.points);
        state.enlightenment.learned = [...new Set(Array.isArray(source.enlightenment?.learned) ? source.enlightenment.learned :[])]
            .filter(id => nodeById.has(id));
        state.artifacts = source.artifacts && typeof source.artifacts === 'object' ? clone(source.artifacts) :{};
        state.firstKillClaims = [...new Set(Array.isArray(source.firstKillClaims) ? source.firstKillClaims :[])];
        state.ap = normalizeNumber(source.ap);
        return state;
    }
    function getUnlockStatus(entry,progress = {}){
        const currentRank = content.realmRanks[progress.realm] || 0;
        const requiredRank = content.realmRanks[entry.realm] || entry.tier || 1;
        if(currentRank < requiredRank) return {unlocked:false,reason:`需要${realmNames[entry.realm] || entry.realm}`};
        if(normalizeNumber(progress.region) < entry.region) return {unlocked:false,reason:`需要到過區域 ${entry.region + 1}`};
        return {unlocked:true,reason:''};
    }
    function fail(reason,state){
        return {ok:false,reason,state};
    }
    function upgradeTechnique(input,techniqueId,progress = {}){
        const technique = techniqueById.get(techniqueId);
        if(!technique) return fail('missing',input);
        const unlock = getUnlockStatus(technique,progress);
        if(!unlock.unlocked) return fail('locked',input);
        const currentLevel = normalizeNumber(input.techniqueLevels?.[techniqueId],0,10);
        if(currentLevel >= 10) return fail('max_level',input);
        const cost = technique.costs[currentLevel];
        if(normalizeNumber(input.cultivationPoints) < cost) return fail('points',input);
        const catalystIndex = [3,6,9].indexOf(currentLevel);
        const catalystId = catalystIndex >= 0 ? technique.breakthroughCatalysts[catalystIndex] :null;
        if(catalystId && normalizeNumber(progress.catalysts?.[catalystId]) < 1) return fail('milestone',input);
        const state = clone(input);
        state.techniqueLevels = state.techniqueLevels || {};
        state.techniqueLevels[techniqueId] = currentLevel + 1;
        state.cultivationPoints -= cost;
        const consumed = {cultivationPoints:cost,catalysts:{}};
        if(catalystId) consumed.catalysts[catalystId] = 1;
        return {ok:true,state,consumed,granted:{techniqueLevel:currentLevel + 1},events:[{type:'technique_upgraded',techniqueId,level:currentLevel + 1}]};
    }
    function setPrimaryTechnique(input,techniqueId,enabled){
        if(!techniqueById.has(techniqueId) || normalizeNumber(input.techniqueLevels?.[techniqueId]) < 1) return fail('locked',input);
        const current = [...new Set(Array.isArray(input.primaryTechniques) ? input.primaryTechniques :[])];
        if(enabled && !current.includes(techniqueId) && current.length >= 3) return fail('primary_limit',input);
        const state = clone(input);
        state.primaryTechniques = enabled ? [...current.filter(id => id !== techniqueId),techniqueId] :current.filter(id => id !== techniqueId);
        return {ok:true,state,consumed:{},granted:{},events:[{type:'primary_changed',techniqueId,enabled:Boolean(enabled)}]};
    }
    function resolveCraftRoll(recipe,options = {}){
        const rng = typeof options.rng === 'function' ? options.rng :Math.random;
        const bonus = (Number(options.successBonus) || 0) / 100;
        const successRate = recipe.guaranteed ? 1 :Math.min(0.95,Math.max(0.05,(Number(recipe.successRate) || 0) + bonus));
        const success = rng() < successRate;
        let quality = null;
        if(success){
            const qualityRoll = Math.max(0,Math.min(0.999999,rng() -(Number(options.qualityBonus) || 0) / 100));
            quality = qualityRoll < 0.05 ? 'supreme' :qualityRoll < 0.2 ? 'fine' :qualityRoll < 0.55 ? 'good' :'common';
        }
        return {success,successRate,quality};
    }
    function hasMaterials(materials,costs){
        return Object.entries(costs || {}).every(([id,count]) => normalizeNumber(materials?.[id]) >= count);
    }
    function craft(input,kind,recipeId,options = {}){
        const recipeMap = kind === 'alchemy' ? alchemyById :kind === 'forging' ? forgingById :null;
        const recipe = recipeMap?.get(recipeId);
        if(!recipe) return fail('missing',input);
        const unlock = getUnlockStatus(recipe,options);
        if(!unlock.unlocked) return fail('locked',input);
        const profession = input[kind];
        if(!profession?.unlocked?.includes(recipeId)) return fail('recipe_locked',input);
        if(normalizeNumber(profession.level,1) < recipe.professionLevel) return fail('profession_level',input);
        if(normalizeNumber(input.ap) < recipe.apCost) return fail('ap',input);
        if(!hasMaterials(profession.materials,recipe.materials)) return fail('materials',input);
        const state = clone(input);
        state.ap -= recipe.apCost;
        Object.entries(recipe.materials).forEach(([id,count]) => {state[kind].materials[id] -= count;});
        const roll = resolveCraftRoll(recipe,options);
        state[kind].exp = normalizeNumber(state[kind].exp) +(roll.success ? 10 * recipe.tier :3 * recipe.tier);
        // 製作失敗退還一半體力（向下取整），材料照扣。
        const apRefund = roll.success ? 0 : Math.floor(recipe.apCost / 2);
        state.ap += apRefund;
        const consumed = {ap:recipe.apCost - apRefund,materials:clone(recipe.materials)};
        const granted = roll.success ? {item:{recipeId,quality:roll.quality,result:clone(recipe.result)}} :{};
        return {ok:true,state,consumed,granted,roll,events:[{type:roll.success ? 'craft_success' :'craft_failure',kind,recipeId,quality:roll.quality}]};
    }
    function learnNode(input,nodeId,progress = {}){
        const node = nodeById.get(nodeId);
        if(!node) return fail('missing',input);
        const unlock = getUnlockStatus(node,progress);
        if(!unlock.unlocked) return fail('locked',input);
        if(input.enlightenment?.learned?.includes(nodeId)) return fail('learned',input);
        if(node.layer > 1){
            const previousLearned = content.enlightenmentNodes.filter(candidate =>
                candidate.category === node.category && candidate.layer === node.layer - 1 && input.enlightenment?.learned?.includes(candidate.id)).length;
            if(previousLearned < 2) return fail('prerequisite',input);
        }
        if(normalizeNumber(input.enlightenment?.points) < node.cost) return fail('points',input);
        const state = clone(input);
        state.enlightenment.points -= node.cost;
        state.enlightenment.learned.push(nodeId);
        return {ok:true,state,consumed:{enlightenmentPoints:node.cost},granted:{nodeId},events:[{type:'node_learned',nodeId}]};
    }
    function getTechniqueBonuses(state){
        const totals = {};
        for(const [id,levelValue] of Object.entries(state?.techniqueLevels || {})){
            const technique = techniqueById.get(id);
            const level = normalizeNumber(levelValue,0,10);
            if(!technique || level < 1) continue;
            technique.effects.filter(effect => effect.level <= level).slice(-1).forEach(effect => Object.entries(effect.bonus || {}).forEach(([stat,value]) => {
                totals[stat] = (Number(totals[stat]) || 0) +(Number(value) || 0);
            }));
        }
        return totals;
    }
    function getCombinedTechniqueBonuses(state,legacyTechniques){
        if(state) return getTechniqueBonuses(normalizeState(state));
        const merged = createInitialState();
        for(const [legacyId,levelValue] of Object.entries(legacyTechniques || {})){
            const techniqueId = legacyTechniqueMap[legacyId] || (techniqueById.has(legacyId) ? legacyId :null);
            if(!techniqueId) continue;
            merged.techniqueLevels[techniqueId] = normalizeNumber(levelValue,0,10);
        }
        return getTechniqueBonuses(merged);
    }
    function getActiveTechniqueMetadata(state){
        return (state?.primaryTechniques || []).flatMap(id => {
            const technique = techniqueById.get(id);
            const level = normalizeNumber(state?.techniqueLevels?.[id],0,10);
            if(!technique) return [];
            return technique.effects.filter(effect => effect.level <= level && effect.special)
                .map(effect => ({techniqueId:id,name:technique.name,level:effect.level,special:effect.special,displayOnly:true}));
        });
    }
    function migrateLegacyPlayer(player){
        const hasCanonicalState = Boolean(player?.cultivationSystem);
        const state = hasCanonicalState ? normalizeState(player.cultivationSystem) :createInitialState();
        const unknownIds = [];
        if(!hasCanonicalState) state.cultivationPoints = normalizeNumber(player?.cultivationPoints);
        if(!hasCanonicalState) Object.entries(player?.techniques || {}).forEach(([legacyId,level]) => {
            const nextId = legacyTechniqueMap[legacyId] || (techniqueById.has(legacyId) ? legacyId :null);
            if(!nextId){unknownIds.push(legacyId);return;}
            state.techniqueLevels[nextId] = normalizeNumber(level,0,10);
        });
        if(hasCanonicalState) return {state:normalizeState(state),unknownIds};
        state.alchemy.level = normalizeNumber(player?.alchemy?.level,1,50);
        state.alchemy.exp = normalizeNumber(player?.alchemy?.exp);
        state.alchemy.materials = normalizeMaterials(player?.alchemy?.materials,['herb','spirit_stone','monster_core','rare_herb']);
        const alchemyRecipeMap = {cultivation_pill_1:'ca_dew_qi',cultivation_pill_2:'ca_jade_foundation',breakthrough_pill:'ca_minor_gate'};
        state.alchemy.unlocked = [...new Set((player?.alchemy?.recipes || []).map(id => alchemyRecipeMap[id] || id).filter(id => alchemyById.has(id)))];
        state.forging.level = normalizeNumber(player?.forging?.level,1,50);
        state.forging.exp = normalizeNumber(player?.forging?.exp);
        state.forging.materials = normalizeMaterials(player?.forging?.materials,['iron','spirit_stone','monster_core','rare_metal']);
        const forgingRecipeMap = {sword_1:'cf_pine_sword',sword_2:'cf_thunder_blade',sword_3:'cf_mountain_hammer',armor_1:'cf_spirit_buckler',armor_2:'cf_black_iron_shield',accessory_1:'cf_cloud_ring',accessory_2:'cf_spirit_necklace'};
        state.forging.unlocked = [...new Set((player?.forging?.recipes || []).map(id => forgingRecipeMap[id] || id).filter(id => forgingById.has(id)))];
        state.enlightenment.points = normalizeNumber(player?.enlightenment?.points);
        const pathLevels = player?.enlightenment?.paths || {};
        const nodesByCategory = category => content.enlightenmentNodes.filter(node => node.category === category);
        const learned = [];
        learned.push(...nodesByCategory('technique').slice(0,normalizeNumber(pathLevels.sword,0,15)).map(node => node.id));
        learned.push(...nodesByCategory('combat').slice(0,normalizeNumber(pathLevels.body,0,5)).map(node => node.id));
        learned.push(...nodesByCategory('combat').slice(5,5 + normalizeNumber(pathLevels.magic,0,5)).map(node => node.id));
        learned.push(...nodesByCategory('alchemy').slice(0,normalizeNumber(pathLevels.alchemy,0,15)).map(node => node.id));
        learned.push(...nodesByCategory('forging').slice(0,normalizeNumber(pathLevels.forging,0,15)).map(node => node.id));
        state.enlightenment.learned = [...new Set(learned)];
        state.artifacts = clone(player?.treasures || {});
        state.ap = normalizeNumber(player?.ap);
        return {state:normalizeState(state),unknownIds};
    }
    function reconcilePlayer(player,nextState){
        if(!player || typeof player !== 'object') return null;
        const state = nextState === undefined
            ? migrateLegacyPlayer(player).state
            :normalizeState(nextState);
        player.cultivationSystem = state;
        player.cultivationPoints = state.cultivationPoints;
        player.techniques = player.techniques || {};
        Object.entries(legacyTechniqueMap).forEach(([legacyId,techniqueId]) => {
            player.techniques[legacyId] = normalizeNumber(state.techniqueLevels[techniqueId],0,10);
        });
        return state;
    }
    function upgradeLegacyTechnique(player,legacyId,options = {}){
        if(!player || typeof player !== 'object') return {ok:false,reason:'missing'};
        const techniqueId = legacyTechniqueMap[legacyId] || (techniqueById.has(legacyId) ? legacyId :null);
        if(!techniqueId) return {ok:false,reason:'missing'};
        const state = reconcilePlayer(player);
        const currentLevel = normalizeNumber(state.techniqueLevels[techniqueId],0,10);
        const maxLevel = Number.isFinite(Number(options.maxLevel))
            ? normalizeNumber(options.maxLevel,1,10)
            :10;
        if(currentLevel >= maxLevel) return {ok:false,reason:'max_level',state,currentLevel};
        const nextLevel = currentLevel + 1;
        const rawCost = Number(options.costs?.[nextLevel - 1]);
        if(!Number.isFinite(rawCost) || rawCost < 0) return {ok:false,reason:'missing',state,currentLevel,nextLevel};
        const cost = normalizeNumber(rawCost);
        if(state.cultivationPoints < cost){
            return {ok:false,reason:'points',state,currentLevel,nextLevel,cost};
        }
        const nextState = normalizeState(state);
        nextState.cultivationPoints -= cost;
        nextState.techniqueLevels[techniqueId] = nextLevel;
        return {
            ok:true,
            state:reconcilePlayer(player,nextState),
            currentLevel,nextLevel,cost,techniqueId,
        };
    }
    function adjustCultivationPoints(player,amount){
        if(!player || typeof player !== 'object') return {ok:false,reason:'missing'};
        const delta = Math.trunc(Number(amount));
        if(!Number.isFinite(delta)) return {ok:false,reason:'missing'};
        const state = reconcilePlayer(player);
        const nextPoints = state.cultivationPoints + delta;
        if(nextPoints < 0) return {ok:false,reason:'points',state,amount:delta};
        const nextState = normalizeState(state);
        nextState.cultivationPoints = nextPoints;
        return {ok:true,state:reconcilePlayer(player,nextState),amount:delta};
    }
    function adjustEnlightenmentPoints(player,amount){
        if(!player || typeof player !== 'object') return {ok:false,reason:'missing'};
        const delta = Math.trunc(Number(amount));
        if(!Number.isFinite(delta)) return {ok:false,reason:'missing'};
        const legacyPoints = normalizeNumber(player.enlightenment?.points);
        const state = reconcilePlayer(player);
        // Retain the existing max reconciliation for older saves with unmerged battle rewards.
        const nextPoints = Math.max(state.enlightenment.points,legacyPoints) + delta;
        if(nextPoints < 0) return {ok:false,reason:'points',state};
        const nextState = normalizeState(state);
        nextState.enlightenment.points = nextPoints;
        const synced = reconcilePlayer(player,nextState);
        player.enlightenment = player.enlightenment || {paths:{}};
        player.enlightenment.points = synced.enlightenment.points;
        return {ok:true,state:synced,amount:delta};
    }
    global.CultivationSystem = Object.freeze({
        createInitialState,
        normalizeState,
        getUnlockStatus,
        upgradeTechnique,
        setPrimaryTechnique,
        resolveCraftRoll,
        craft,
        learnNode,
        getTechniqueBonuses,
        getCombinedTechniqueBonuses,
        getActiveTechniqueMetadata,
        activeTechniqueRuntime:Object.freeze({productionConsumerCount:0,countedInBalance:false}),
        migrateLegacyPlayer,
        reconcilePlayer,
        upgradeLegacyTechnique,
        adjustCultivationPoints,
        adjustEnlightenmentPoints,
    });
})(typeof window !== 'undefined' ? window :globalThis);
