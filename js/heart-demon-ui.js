(function initHeartDemonUI(global){
    'use strict';
    const types = ['greed','wrath','ignorance','pride','suspicion'];
    const getPlayer = () => typeof gameState !== 'undefined' ? gameState.player :null;
    const ensure = () => {
        const player = getPlayer();
        if(!player || !global.HeartDemonSystem) return null;
        player.heartDemon = global.HeartDemonSystem.normalize(player.heartDemon);
        return player.heartDemon;
    };
    const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g,char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
    function refresh(){
        const state = ensure();
        const root = document.getElementById('heart-demon-meters');
        if(!state || !root) return;
        const labels = global.HeartDemonEvents?.labels || {};
        const stages = global.HeartDemonEvents?.stages || {};
        root.innerHTML = types.map(type => {
            const value = state.values[type];
            const stage = global.HeartDemonSystem.getStage(value);
            return `<button class="heart-demon-meter stage-${stage}" aria-label="${escapeHtml(labels[type])} ${value}，${escapeHtml(stages[stage])}" onclick="HeartDemonUI.openDetails('${type}')">
                <span>${escapeHtml(labels[type])}</span><meter min="0" max="100" value="${value}">${value}</meter><b>${value}・${escapeHtml(stages[stage])}</b>
            </button>`;
        }).join('');
        const dominant = document.getElementById('heart-demon-dominant');
        if(dominant) dominant.textContent = state.dominant ? `主心魔：${labels[state.dominant]}` :'主心魔：無';
        const effects = global.HeartDemonSystem.getEffects(state);
        const active = document.getElementById('heart-demon-active-effects');
        if(active) active.textContent = effects.cultivationPaused ? '心魔爆發：自然修為暫停' :effects.breakthroughPct < 0 ? `突破率 ${effects.breakthroughPct}%` :'道心清明：目前五心魔皆未造成負面效果。';
    }
    function openDetails(type){
        const state = ensure();
        if(!state || !types.includes(type)) return;
        const labels = global.HeartDemonEvents?.labels || {};
        const sources = global.HeartDemonEvents?.sourceLabels || {};
        const recent = state.recentSources.filter(item => item.heartDemon === type).slice(-5).reverse();
        alert(`${labels[type]}：${state.values[type]}\n最近來源：\n${recent.map(item => `${sources[item.source] || '未知來源'} ${item.amount > 0?'+':''}${item.amount}`).join('\n') || '尚無紀錄'}`);
    }
    function finishCleanse(options){
        if(typeof recalculateStats === 'function') recalculateStats();
        if(typeof saveGame === 'function') saveGame();
        if(typeof updateUI === 'function') updateUI();
        if(!options.native) refresh();
    }
    function meditate(options={}){
        const player = getPlayer();
        let state = ensure();
        if(!player || !state) return {ok:false,reason:'missing'};
        if((Number(player.ap) || 0) < 10){if(!options.native) alert('體力不足，需要 10 點');return {ok:false,reason:'ap'};}
        player.ap -= 10;
        const targets = [...types].sort((a,b) => state.values[b] - state.values[a]).slice(0,2);
        const changes = {};
        targets.forEach(type => {const result=global.HeartDemonSystem.cleanse(state,type,8,'meditation',{now:Date.now()});state=result.state;changes[type]=result.actual;});
        player.heartDemon = state;
        if(player.cultivationSystem) player.cultivationSystem.ap=player.ap;
        finishCleanse(options);
        return {ok:true,changes};
    }
    function usePill(options={}){
        const player = getPlayer();
        const state = ensure();
        if(!player || !state?.dominant){if(!options.native) alert('目前沒有需要淨化的主心魔');return {ok:false,reason:'clear'};}
        if(global.CultivationExpandedUI) global.CultivationExpandedUI.ensureState();
        const materials = player.alchemy?.materials;
        if(!materials || (Number(materials.rare_herb) || 0) < 1 || (Number(materials.spirit_stone) || 0) < 2){if(!options.native) alert('需要珍草×1、靈石×2');return {ok:false,reason:'materials'};}
        materials.rare_herb--;materials.spirit_stone -= 2;
        const result=global.HeartDemonSystem.cleanse(state,state.dominant,15,'cleansing_pill',{now:Date.now()});
        player.heartDemon = result.state;
        // Share the actual remaining materials before the alchemy UI reconciles older balances.
        if(player.cultivationSystem?.alchemy) player.cultivationSystem.alchemy.materials={...materials};
        finishCleanse(options);
        return {ok:true,changes:{[state.dominant]:result.actual}};
    }
    function challenge(){
        const state = ensure();
        if(!state?.dominant || state.values[state.dominant] < 50) return alert('主心魔尚未滋生，無需挑戰');
        if(typeof global.startHeartDemonChallenge === 'function') global.startHeartDemonChallenge();
        else alert('請在突破時直面心魔試煉');
    }
    global.HeartDemonUI = Object.freeze({refresh,openDetails,meditate,usePill,challenge});
})(typeof window !== 'undefined' ? window :globalThis);
