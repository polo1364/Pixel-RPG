(function initCultivationExpandedUI(global){
    'use strict';

    const content = global.CultivationContent;
    const system = global.CultivationSystem;
    if(!content || !system) return;

    const labels = {
        sword:'劍修',heavy:'重兵',body:'煉體',guard:'防禦',elements:'五行',agility:'身法',beast:'御獸',soul:'神魂',
        cultivation:'修為',breakthrough:'突破',combat:'戰鬥',marrow:'洗髓',utility:'輔助',
        weapon:'武器',defense:'防具',accessory:'飾品',artifact:'法寶',catalyst:'突破材料',
        technique:'功法',alchemy:'丹道',forging:'器道',
    };
    const realms = {
        qi_refining:'煉氣期',foundation:'築基期',golden_core:'金丹期',nascent_soul:'元嬰期',
        deity_transformation:'化神期',body_fusion:'合體期',great_perfection:'大乘期',
        tribulation:'渡劫期',true_immortal:'真仙境',
    };
    const materialLabels = {
        herb:'靈草',spirit_stone:'靈石',monster_core:'妖丹',rare_herb:'珍草',
        iron:'玄鐵',rare_metal:'精金',
    };
    const statLabels = {
        atk:'攻擊',def:'防禦',hp:'生命',crit:'暴擊率',critDmg:'暴擊傷害',armorPen:'無視防禦',
        dmgRed:'減傷',blockChance:'格擋率',skillDamage:'技能傷害',speed:'速度',dodge:'閃避率',
        petDamage:'靈獸傷害',petCooldown:'靈獸冷卻',accuracy:'命中率',amount:'數值',
        duration:'持續時間',successRate:'成功率',quality:'品質',
    };
    const failureLabels = {
        missing:'資料不存在',locked:'境界或區域尚未解鎖',points:'點數不足',milestone:'缺少突破材料',
        max_level:'已達最高層',primary_limit:'最多同時主修三門功法',recipe_locked:'尚未取得配方',
        profession_level:'專業等級不足',ap:'體力不足',materials:'材料不足',
        prerequisite:'需先領悟前一層任兩個節點',learned:'已領悟',
    };
    const filterState = {};

    function getPlayer(){
        return typeof gameState !== 'undefined' ? gameState.player :null;
    }
    function getProgress(){
        const player = getPlayer();
        return {
            realm:player?.cultivation?.realm || 'qi_refining',
            // 區域資格看到過的最遠區域，回前面區域或迭代後不會又鎖起來。
            region:typeof gameState !== 'undefined' ? Math.max(Number(gameState.region) || 0,Number(gameState.stats?.maxRegion) || 0) :0,
            catalysts:player?.cultivationCatalysts || {},
        };
    }
    function ensureState(){
        const player = getPlayer();
        if(!player) return null;
        let state = system.reconcilePlayer(player);
        state.ap = Number(player.ap) || 0;
        ['alchemy','forging'].forEach(kind => {
            const legacy = player[kind] || {};
            state[kind].level = Math.max(state[kind].level,Number(legacy.level) || 1);
            state[kind].exp = Math.max(state[kind].exp,Number(legacy.exp) || 0);
            Object.keys(state[kind].materials).forEach(id => {
                state[kind].materials[id] = Math.max(state[kind].materials[id],Number(legacy.materials?.[id]) || 0);
            });
        });
        state.enlightenment.points = Math.max(state.enlightenment.points,Number(player.enlightenment?.points) || 0);
        const progress = getProgress();
        content.alchemyRecipes.forEach(entry => {
            if(system.getUnlockStatus(entry,progress).unlocked && state.alchemy.level >= entry.professionLevel && !state.alchemy.unlocked.includes(entry.id)) state.alchemy.unlocked.push(entry.id);
        });
        content.forgingRecipes.forEach(entry => {
            if(system.getUnlockStatus(entry,progress).unlocked && state.forging.level >= entry.professionLevel && !state.forging.unlocked.includes(entry.id)) state.forging.unlocked.push(entry.id);
        });
        return syncLegacy(state);
    }
    function syncLegacy(state){
        const player = getPlayer();
        if(!player || !state) return;
        state = system.reconcilePlayer(player,state);
        player.cultivationPoints = state.cultivationPoints;
        player.ap = state.ap;
        ['alchemy','forging'].forEach(kind => {
            player[kind] = player[kind] || {};
            player[kind].level = state[kind].level;
            player[kind].exp = state[kind].exp;
            player[kind].materials = {...state[kind].materials};
            player[kind].recipes = [...state[kind].unlocked];
        });
        player.enlightenment = player.enlightenment || {paths:{}};
        player.enlightenment.points = state.enlightenment.points;
        return state;
    }
    function commit(state,message){
        syncLegacy(state);
        if(typeof recalculateStats === 'function') recalculateStats();
        if(typeof updateUI === 'function') updateUI();
        if(typeof saveGame === 'function') saveGame();
        if(message && typeof addLog === 'function') addLog('修仙',message);
    }
    function escapeHtml(value){
        return String(value ?? '').replace(/[&<>"']/g,char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
    }
    function image(entry){
        return `<img class="cultivation-catalog-art" src="${escapeHtml(entry.image)}" alt="${escapeHtml(entry.name)}" loading="lazy" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="cultivation-art-fallback" hidden>☯</span>`;
    }
    function unlock(entry){
        return system.getUnlockStatus(entry,getProgress());
    }
    function options(values){
        return [...new Set(values)].map(value => `<option value="${escapeHtml(value)}">${escapeHtml(labels[value] || value)}</option>`).join('');
    }
    function filters(kind,entries){
        const state = filterState[kind] || (filterState[kind] = {status:'all',category:'all',tier:'all'});
        return `<div class="cultivation-catalog-filters">
            <label>狀態<select class="cultivation-status-filter" onchange="CultivationExpandedUI.setFilter('${kind}','status',this.value)"><option value="all"${state.status === 'all'?' selected':''}>全部</option><option value="available"${state.status === 'available'?' selected':''}>可用</option><option value="locked"${state.status === 'locked'?' selected':''}>未解鎖</option></select></label>
            <label>種類<select class="cultivation-category-filter" onchange="CultivationExpandedUI.setFilter('${kind}','category',this.value)"><option value="all">全部</option>${options(entries.map(item => item.category)).replace(`value="${state.category}"`,`value="${state.category}" selected`)}</select></label>
            <label>品階<select class="cultivation-tier-filter" onchange="CultivationExpandedUI.setFilter('${kind}','tier',this.value)"><option value="all">全部</option>${[1,2,3,4,5].map(tier => `<option value="${tier}"${String(tier) === state.tier?' selected':''}>${tier}階</option>`).join('')}</select></label>
        </div>`;
    }
    function visible(kind,entry,status){
        const state = filterState[kind] || {status:'all',category:'all',tier:'all'};
        return (state.status === 'all' || state.status === status)
            && (state.category === 'all' || state.category === entry.category)
            && (state.tier === 'all' || Number(state.tier) === entry.tier);
    }
    function lockText(entry,status){
        if(status.unlocked) return `<span class="cultivation-source">來源：${escapeHtml(entry.source)}</span>`;
        return `<span class="cultivation-lock-reason">🔒 ${escapeHtml(status.reason)}</span><span class="cultivation-source">來源：${escapeHtml(entry.source)}</span>`;
    }
    function listHtml(items){
        return items.length ? items.join('') :'<div class="cultivation-empty">沒有符合篩選條件的項目</div>';
    }
    function effectText(entry,level){
        const effect = entry.effects?.find(item => item.level === Math.max(1,level)) || entry.effects?.[0];
        if(!effect) return entry.description;
        const stats = Object.entries(effect.bonus || {}).map(([key,value]) => `${statLabels[key] || key} +${value}`).join('、');
        return `${stats}${effect.special ? `；${effect.special}` :''}`;
    }
    function renderTechnique(){
        const state = ensureState();
        const root = document.getElementById('technique-categories');
        if(!state || !root) return;
        const points = document.getElementById('technique-points-display');
        if(points) points.textContent = state.cultivationPoints;
        const cards = content.techniques.map(entry => {
            const status = unlock(entry);
            const level = state.techniqueLevels[entry.id] || 0;
            const primary = state.primaryTechniques.includes(entry.id);
            const displayStatus = status.unlocked ? 'available' :'locked';
            if(!visible('technique',entry,displayStatus)) return '';
            const cost = level < 10 ? entry.costs[level] :'—';
            return `<article class="cultivation-catalog-card${status.unlocked?'':' is-locked'}">
                <div class="cultivation-card-art">${image(entry)}</div>
                <div class="cultivation-card-body"><div class="cultivation-card-title"><strong>${escapeHtml(entry.name)}</strong><span>${labels[entry.category] || entry.category} · ${entry.tier}階</span></div>
                <div class="cultivation-card-progress">層數 ${level}/10${primary?' · <b>主修</b>':''}</div>
                <p>${escapeHtml(entry.description)}</p><p class="cultivation-effect">目前效果：${escapeHtml(effectText(entry,level))}</p>
                ${lockText(entry,status)}
                <div class="cultivation-card-actions">
                    <button ${!status.unlocked || level >= 10?'disabled':''} onclick="CultivationExpandedUI.upgrade('${entry.id}')">修煉${level < 10?`（${cost}點）`:''}</button>
                    <button ${level < 1?'disabled':''} class="${primary?'active':''}" onclick="CultivationExpandedUI.togglePrimary('${entry.id}',${!primary})">${primary?'取消主修':'設為主修'}</button>
                </div></div></article>`;
        });
        root.className = 'cultivation-expanded-root';
        root.innerHTML = filters('technique',content.techniques) + `<div class="cultivation-catalog-grid">${listHtml(cards.filter(Boolean))}</div>`;
    }
    function materialText(recipe){
        return Object.entries(recipe.materials || {}).filter(([,amount]) => amount > 0).map(([id,amount]) => `${materialLabels[id] || id}×${amount}`).join('、');
    }
    function resultText(recipe){
        const result = recipe.result || {};
        if(result.baseStats && typeof result.baseStats === 'object'){
            const item = `${labels[result.type] || result.type} · ${result.tier}階`;
            const stats = Object.entries(result.baseStats || {})
                .filter(([,value]) => value !== 0)
                .map(([key,value]) => `${statLabels[key] || key} +${value}`);
            return [item,...stats].join('、');
        }
        return Object.entries(result).filter(([key]) => key !== 'type').map(([key,value]) => `${statLabels[key] || key} ${value}`).join('、') || recipe.description;
    }
    function renderRecipes(kind,entries,rootId){
        const state = ensureState();
        const root = document.getElementById(rootId);
        if(!state || !root) return;
        const cards = entries.map(entry => {
            const gate = unlock(entry);
            const known = state[kind].unlocked.includes(entry.id);
            const available = gate.unlocked && known && state[kind].level >= entry.professionLevel;
            if(!visible(kind,entry,available?'available':'locked')) return '';
            let reason = gate.reason;
            if(gate.unlocked && !known) reason = '尚未取得配方';
            if(gate.unlocked && known && state[kind].level < entry.professionLevel) reason = `需要${kind === 'alchemy'?'煉丹':'煉器'}等級 ${entry.professionLevel}`;
            return `<article class="cultivation-catalog-card${available?'':' is-locked'}"><div class="cultivation-card-art">${image(entry)}</div>
                <div class="cultivation-card-body"><div class="cultivation-card-title"><strong>${escapeHtml(entry.name)}</strong><span>${labels[entry.category] || entry.category} · ${entry.tier}階</span></div>
                <p>${escapeHtml(entry.description)}</p><p class="cultivation-effect">效果：${escapeHtml(resultText(entry))}</p>
                <span class="cultivation-cost">體力 ${entry.apCost} · ${escapeHtml(materialText(entry))}</span>
                ${available?`<span class="cultivation-source">來源：${escapeHtml(entry.source)}</span>`:`<span class="cultivation-lock-reason">🔒 ${escapeHtml(reason)}</span><span class="cultivation-source">來源：${escapeHtml(entry.source)}</span>`}
                <div class="cultivation-card-actions"><button ${available?'':'disabled'} onclick="CultivationExpandedUI.craftItem('${kind}','${entry.id}')">${kind === 'alchemy'?'煉製':'打造'}</button></div></div></article>`;
        });
        root.className = 'cultivation-expanded-root';
        root.innerHTML = filters(kind,entries) + `<div class="cultivation-catalog-grid">${listHtml(cards.filter(Boolean))}</div>`;
        const profession = state[kind];
        const levelNode = document.getElementById(`${kind}-level-display`);
        const expNode = document.getElementById(`${kind}-exp-display`);
        if(levelNode) levelNode.textContent = profession.level;
        if(expNode) expNode.textContent = profession.exp;
        const ids = kind === 'alchemy' ? ['herb','spirit_stone','monster_core','rare_herb'] :['iron','spirit_stone','monster_core','rare_metal'];
        ids.forEach(id => {
            const domId = kind === 'forging' && ['spirit_stone','monster_core'].includes(id) ? `material-forging-${id.replace('_','-')}` :`material-${id.replace('_','-')}`;
            const node = document.getElementById(domId);
            if(node) node.textContent = profession.materials[id] || 0;
        });
    }
    function renderAlchemy(){renderRecipes('alchemy',content.alchemyRecipes,'alchemy-recipes-list');}
    function renderForging(){renderRecipes('forging',content.forgingRecipes,'forging-recipes-list');}
    function renderEnlightenment(){
        const state = ensureState();
        const root = document.getElementById('enlightenment-paths-list');
        if(!state || !root) return;
        const points = document.getElementById('enlightenment-points-display');
        if(points) points.textContent = state.enlightenment.points;
        const cards = content.enlightenmentNodes.map(entry => {
            const gate = unlock(entry);
            const learned = state.enlightenment.learned.includes(entry.id);
            const previousCount = entry.layer <= 1 ? 2 :content.enlightenmentNodes.filter(node => node.category === entry.category && node.layer === entry.layer - 1 && state.enlightenment.learned.includes(node.id)).length;
            const available = gate.unlocked && !learned && previousCount >= 2;
            if(!visible('enlightenment',entry,(available || learned)?'available':'locked')) return '';
            const bonuses = Object.entries(entry.bonus || {}).map(([key,value]) => `${statLabels[key] || key} +${value}`).join('、');
            const reason = !gate.unlocked ? gate.reason :previousCount < 2 ? '需先領悟前一層任兩個節點' :'';
            return `<article class="cultivation-catalog-card${available || learned?'':' is-locked'}"><div class="cultivation-card-art">${image(entry)}</div>
                <div class="cultivation-card-body"><div class="cultivation-card-title"><strong>${escapeHtml(entry.name)}</strong><span>${labels[entry.category] || entry.category} · 第${entry.layer}層</span></div>
                <p>${escapeHtml(entry.description)}</p><p class="cultivation-effect">效果：${escapeHtml(bonuses)}</p>
                ${reason?`<span class="cultivation-lock-reason">🔒 ${escapeHtml(reason)}</span>`:''}<span class="cultivation-source">來源：${escapeHtml(entry.source)}</span>
                <div class="cultivation-card-actions"><button ${available?'':'disabled'} onclick="CultivationExpandedUI.learn('${entry.id}')">${learned?'已領悟':`領悟（${entry.cost}點）`}</button></div></div></article>`;
        });
        root.className = 'cultivation-expanded-root';
        root.innerHTML = filters('enlightenment',content.enlightenmentNodes) + `<div class="cultivation-catalog-grid">${listHtml(cards.filter(Boolean))}</div>`;
    }
    function render(kind){
        ({technique:renderTechnique,alchemy:renderAlchemy,forging:renderForging,enlightenment:renderEnlightenment}[kind] || function(){})();
    }
    function setFilter(kind,key,value){
        filterState[kind] = {...(filterState[kind] || {}),[key]:value};
        render(kind);
    }
    function upgrade(id,options = {}){
        const state = ensureState();
        const result = system.upgradeTechnique(state,id,getProgress());
        if(!result.ok){if(!options.native) alert(failureLabels[result.reason] || '無法修煉');return result;}
        // The engine quotes catalysts separately from its canonical state. Apply that consumption once.
        for(const [catalystId,amount] of Object.entries(result.consumed.catalysts || {})){
            getPlayer().cultivationCatalysts[catalystId] -= amount;
        }
        commit(result.state,'功法修煉成功');
        if(!options.native) renderTechnique();
        return result;
    }
    function togglePrimary(id,enabled,options = {}){
        const state = ensureState();
        const result = system.setPrimaryTechnique(state,id,enabled);
        if(!result.ok){if(!options.native) alert(failureLabels[result.reason] || '無法變更主修');return result;}
        commit(result.state,enabled ? '已設為主修功法' :'已取消主修功法');
        if(!options.native) renderTechnique();
        return result;
    }
    function applyCraftResult(kind,result,options = {}){
        if(!result.roll?.success) return;
        const item = result.granted?.item;
        const effect = item?.result || {};
        const player = getPlayer();
        if(effect.type === 'cultivation_exp' && typeof addCultivationExp === 'function') addCultivationExp(Number(effect.amount) || 0,false,{deferTrials:!!options.native});
        if(effect.type === 'breakthrough_bonus'){
            player.cultivation.breakthroughBonus = Math.min(0.5,(Number(player.cultivation.breakthroughBonus) || 0) +(Number(effect.amount || effect.successRate) || 0));
        }
        if(kind === 'forging' && item){
            result.state.artifacts[item.recipeId] = {quality:item.quality,result:item.result,createdAt:Date.now()};
        }
    }
    function craftItem(kind,id,options = {}){
        const state = ensureState();
        const result = system.craft(state,kind,id,{...getProgress(),rng:Math.random,successBonus:globalThis.ClassTalentSystems?.craft(gameState)});
        if(!result.ok){if(!options.native) alert(failureLabels[result.reason] || '無法製作');return result;}
        applyCraftResult(kind,result,options);
        // Layer breakthroughs award technique points before the crafted snapshot is committed.
        result.state.cultivationPoints = getPlayer().cultivationPoints;
        commit(result.state,result.roll.success ? `${kind === 'alchemy'?'煉製':'打造'}成功，品質：${result.roll.quality}` :'製作失敗，退還一半體力，已獲得少量經驗');
        if(!options.native) render(kind);
        return result;
    }
    function learn(id,options = {}){
        const state = ensureState();
        const result = system.learnNode(state,id,getProgress());
        if(!result.ok){if(!options.native) alert(failureLabels[result.reason] || '無法領悟');return result;}
        commit(result.state,options.native ? null :'悟道節點領悟成功');
        if(!options.native) renderEnlightenment();
        return result;
    }

    global.CultivationExpandedUI = Object.freeze({
        render,renderTechnique,renderAlchemy,renderForging,renderEnlightenment,
        setFilter,upgrade,togglePrimary,craftItem,learn,ensureState,getProgress,
    });
})(typeof window !== 'undefined' ? window :globalThis);
