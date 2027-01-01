(function(root){
    'use strict';
    let host,notify=()=>{},pending=null,busy=false,lastError='';
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    // 增益名稱在資料裡帶著 emoji，顯示時去掉。
    const bare=text=>root.PixelLogStyle?root.PixelLogStyle.strip(text):String(text??'');
    const button=(text,fn,cls='')=>{const b=el('button',cls,text);b.type='button';b.onclick=e=>{if(e.detail<2)fn();};return b;};
    const mode=()=>ensureEndlessModeState();
    const context=()=>({kind:'tower',floor:mode().currentFloor,battleStartTime:Date.now()});
    // 從檢查點出發重打的那一層，增益與特殊獎勵在上次通過時已領，不再發。
    const milestone=floor=>floor!==mode().talentStartFloor&&(floor%20===0||floor%50===0);
    const validChallenge=c=>c?.kind==='tower'&&Number.isSafeInteger(c.floor)&&c.floor>0&&Number.isFinite(c.battleStartTime);
    function blocked(){checkDungeonDailyReset();const m=mode();return !m.unlocked&&gameState.player.level<30?'需要等級 30':m.active?'請先完成目前登塔':m.dailyEntered?'今日已入塔，明日可再次挑戰':gameState.player.ap<10?'體力不足，需要 10 點':gameState.player.hp<=0?'請先恢復氣血':'';}
    function signature(){const m=mode();return JSON.stringify([gameState.player.class,gameState.player.level,gameState.region,m.checkpoint,m.dailyEntered,m.lastReset,m.buffs]);}
    function open(){if(root.PixelJourney.open('tower')===false)return false;}
    function reset(){pending=null;lastError='';}
    // Core tower functions may auto-equip, level up or save internally. Commit their complete outcome once.
    function atomic(fn,commit=true){if(busy)return false;busy=true;lastError='';const before=JSON.stringify(gameState),save=root.saveGame;root.saveGame=()=>{};try{const result=fn(before);root.saveGame=save;if(commit&&!persistGameSnapshot({recordOfflineTime:true,silent:true}))throw Error('存檔失敗，這次操作已還原，請重試。');return result===undefined?true:result;}catch(e){gameState=JSON.parse(before);lastError=e.message;notify(e.message);return false;}finally{root.saveGame=save;busy=false;}}
    function ask(checkpoint){pending={checkpoint,signature:signature()};render();}
    function enter(){if(!pending)return;const request=pending;pending=null;const reason=blocked();if(reason||request.signature!==signature()){render();notify(reason||'入場條件已變，請重新確認。');return;}let message='';const ok=atomic(before=>{checkEndlessModeUnlock();const enemy=startEndlessMode(request.checkpoint,{native:true});if(!enemy||!root.PixelBattle.challenge(enemy,context(),before))throw Error('存檔失敗，尚未入塔，體力與每日次數未扣除。');},false);if(!ok){message=document.getElementById('pj-notice').textContent;render();notify(message);}}
    function render(target,feedback){if(target)host=target;if(feedback)notify=feedback;host.replaceChildren();host.classList.add('pw-tower');const m=mode(),reason=blocked();
        const hero=el('section','tw-hero');hero.append(el('small','','青雲城 / 無盡挑戰塔'),el('h3','','一層一試，步步登天'),el('p','','沿途累積寶箱與增益。選擇起點後，以當前氣血連續挑戰。敵人強度只看樓層，越高越強。'));host.append(hero);
        const grid=el('div','tw-layout'),route=el('section','tw-route');route.append(el('h4','','登塔路程'));for(const[n,t]of [['10','守護者 · 保存檢查點'],['20','三選一 · 疊加增益'],['50','特殊獎勵'],['100','特殊獎勵與增益']]){const row=el('div','tw-step');row.append(el('strong','',n),el('span','',t));route.append(row);}route.append(el('small','','每 10／20／50 層循環；無額外樓層上限。'),el('small','','刷新歷史最高層時，該層靈石與歷練加倍；守護者寶箱保底稀有。'));
        const prep=el('section','tw-prep');prep.append(el('h4','','選擇本次起點'));const stats=el('div','tw-stats');for(const[label,value]of [['最高通過',m.highestFloor+' 層'],['檢查點',m.checkpoint+' 層'],['累計登塔',m.stats.totalRuns+' 次'],['平均通過',m.stats.totalRuns?Math.floor(m.stats.totalFloors/m.stats.totalRuns)+' 層':'0 層']]){const cell=el('div');cell.append(el('small','',label),el('strong','',value));stats.append(cell);}
        const actions=el('div','tw-actions');const first=button('從第一層出發',()=>ask(false),'pj-primary');first.dataset.towerStart='first';first.disabled=!!reason;actions.append(first);if(m.checkpoint>1){const cp=button(`從第 ${m.checkpoint} 層檢查點出發`,()=>ask(true));cp.dataset.towerStart='checkpoint';cp.disabled=!!reason;actions.append(cp);}prep.append(actions,stats,el('p','tw-gate',reason||`今日可入塔 · 體力 ${Math.floor(gameState.player.ap)} / ${gameState.player.maxAp}`),el('p','','每日一次，入場扣 10 體力，後續樓層不另扣費。重新出發會清除塔內增益；檢查點出發保留，但出發的那一層不再發增益與特殊獎勵。退出或戰敗即結束本次挑戰並恢復滿血。'));
        const scout=el('div','tw-actions');for(const floor of [...new Set([1,m.checkpoint])]){const b=button(`勘察第 ${floor} 層`,()=>{root.PixelJourney.close();root.PixelWorld.visitTower(floor);});b.dataset.towerScout=floor;const catalog=PixelWorldData.createCatalog(PixelWorldBridge.sources());b.disabled=!PixelWorldData.checkAccess(catalog.get(`endless/${floor}`),gameState,PixelWorldBridge.context()).allowed;scout.append(b);}prep.append(scout,el('small','','場景勘察不扣體力、不計次數、不發獎。'));const foes=el('div','tw-foes');foes.append(el('h4','','敵人強度'));for(const floor of [...new Set([1,m.checkpoint,(Math.floor(Math.max(1,m.checkpoint)/10)+1)*10])]){const base=root.PixelGameDifficulty.applyEnemy({...endlessFloorBase(floor)},gameState.gameDifficulty),row=el('div','tw-foe');row.append(el('strong','',`第 ${floor} 層${floor%10===0?'守護者':''}`),el('span','',`Lv.${base.level} · 攻擊約 ${base.atk.toLocaleString()} · 氣血約 ${base.hp.toLocaleString()}`));foes.append(row);}foes.append(el('small','','基準值；實際依敵人類型與詞綴略有浮動。'));prep.append(foes);grid.append(prep,route);host.append(grid);const buffs=el('details','tw-record');buffs.append(el('summary','',`已存增益 ${m.buffs.length} 項 · 僅登塔時生效`));for(const b of m.buffs)buffs.append(el('p','',`${bare(b.name)||'既有增益'} · ${b.desc||b.value||''}`));host.append(buffs);
        const chest=el('details','tw-record');chest.append(el('summary','','無盡寶箱碎片庫'));chest.append(el('p','','裝備碎片併入行囊通用碎片；輪迴碎片併入迭代的輪迴碎片，可兌換輪迴套裝；其餘碎片存於無盡獨立庫，無法跨庫兌換。'));for(const type of ['card','companion','elemental','dragon','mecha','void'])chest.append(el('span','tw-shard',`${getShardName(type)} ${gameState.player.shardsByType?.[type]||0}`));chest.append(el('span','tw-shard',`輪迴碎片 ${gameState.iteration?.reincarnationShards||0}`));host.append(chest);
        if(pending){host.querySelectorAll('button').forEach(b=>b.disabled=true);const box=el('section','tw-confirm');box.append(el('h4','','確認登塔'),el('p','',`扣除 10 體力及今日資格，從第 ${pending.checkpoint?m.checkpoint:1} 層出發。${pending.checkpoint?'保留已存增益'+(m.checkpoint%20===0||m.checkpoint%50===0?'；這一層的增益與特殊獎勵已領過，不再發放。':'。'):'清除已存塔內增益。'}`),button('確認登塔',enter,'pj-primary'),button('取消',()=>{pending=null;render();}));host.append(box);/* Paged layouts turn to the confirmation through focus; scrolling would shift the clipped frame. */if(!host.closest('.pvp-host'))box.scrollIntoView({block:'nearest'});box.querySelector('button').focus({preventScroll:true});}
    }
    function settle(outcome){mode().inBattle=false;if(outcome==='victory'){mode().currentPlayerHp=gameState.player.hp;return {stage:'reward',reward:showEndlessRewardWindow({native:true})};}showEndlessDefeatWindow({native:true});recalculateStats();gameState.player.hp=gameState.player.maxHp;return {stage:'defeat',exited:true};}
    function decorateBattle(ui,c){ui.title.textContent='無盡挑戰塔';ui.location.textContent=`仙途行旅 / 第 ${c.floor} 層`;ui.rank.textContent=c.floor%10===0?'守塔者':c.floor%5===0?'塔中精英':'塔中試煉';ui.arena.style.backgroundImage='linear-gradient(#14271c55,#14271ccc),url("assets/maps/endless-map.webp")';const enemy=gameState.activeEncounter?.enemySnapshot||mode().currentBattle?.enemy||{},classes={'⚔️':'劍仙真君','🛡️':'鐵壁真君','🗡️':'影殺真君','🔮':'道法真君','💥':'狂戰真君'};ui.rank.textContent+=` · Lv.${enemy.level||''} · 攻 ${enemy.atk||0}／防 ${enemy.def||0} · 暴擊 ${enemy.crit||0}%／閃避 ${enemy.dodge||0}%${enemy.affixes?.length?' · '+enemy.affixes.map(a=>a.name).join('、'):''}`;ui.enemyImage.src=PixelCharacterArt.get(classes[enemy.icon]||'護法真君').portrait;ui.enemyImage.hidden=false;}
    function next(){const r=gameState.pixelBattle;if(r?.challenge?.kind!=='tower'||r.phase!=='result'||r.outcome!=='victory'||r.challengeResult.exited)return;const result=r.challengeResult;if(result.stage==='reward'&&milestone(r.challenge.floor)){atomic(()=>{if(r.challenge.floor%50===0)result.special=showEndlessSpecialReward({native:true});if(r.challenge.floor%20===0){showEndlessBuffSelection({native:true});result.stage='buff';}else result.stage='ready';});root.PixelBattle.refreshTower();return;}
        if(!['reward','ready'].includes(result.stage))return;
        atomic(before=>{mode().currentFloor++;mode().lastRewardedFloor=null;const enemy=startEndlessFloor({native:true});gameState.player.hp=Math.floor(Number(mode().currentPlayerHp)||gameState.player.hp||gameState.player.maxHp);if(!root.PixelBattle.nextTower(enemy,context(),before))throw Error('存檔失敗，尚未進入下一層；本層獎勵仍已保存。');},false);root.PixelBattle.refreshTower();
    }
    function canReroll(){
        const r=gameState.pixelBattle;
        return r?.challenge?.kind==='tower' && r.phase==='result' && r.outcome==='victory'
            && r.challengeResult?.stage==='buff' && !r.challengeResult.exited && !r.challengeResult.rerolled
            && mode().pendingBuffs?.length && root.ClassTalents?.rank(gameState,'support-14')>0;
    }
    function reroll(){
        if(!canReroll())return;
        atomic(()=>{
            showEndlessBuffSelection({native:true,reroll:true});
            gameState.pixelBattle.challengeResult.rerolled=true;
        });
        root.PixelBattle.refreshTower();
    }
    function choose(index){if(gameState.pixelBattle?.challengeResult?.stage!=='buff')return;atomic(()=>{if(!selectEndlessBuff(index,{native:true}))throw Error('增益選項已變更。');gameState.pixelBattle.challengeResult.stage='ready';});root.PixelBattle.refreshTower();}
    function exit(){const r=gameState.pixelBattle;if(r?.challenge?.kind!=='tower'||r.phase!=='result')return;if(!r.challengeResult.exited&&!atomic(()=>{closeEndlessChallengeModal();recalculateStats();gameState.player.hp=gameState.player.maxHp;gameState.pixelBattle.challengeResult.exited=true;})){root.PixelBattle.refreshTower();return;}root.PixelBattle.completeTower();}
    function migrateLegacy(){
        if(gameState.pixelBattle||!gameState.endlessMode?.active)return false;
        const m=mode();m.inBattle=false;
        const c=context(),r={version:1,phase:'combat',regionId:RegionWorldSystem.regions[gameState.region]?.id||RegionWorldSystem.regions[0].id,enemyName:m.currentBattle?.enemy?.name||'守塔者',origin:cloneEncounterValue(gameState.pixelWorld),rewards:[],logs:[],challenge:c};
        if(m.lastRewardedFloor===m.currentFloor||m.pendingBuffs?.length){
            r.phase='result';r.outcome='victory';const ambiguous=m.currentFloor%50===0;
            // Legacy saves have no marker between paying the special prize and advancing.
            // Never pay that ambiguous prize again; an existing/unselected buff can still be completed.
            if(ambiguous&&m.currentFloor%20===0&&!m.pendingBuffs?.length)showEndlessBuffSelection({native:true});
            r.challengeResult={stage:m.pendingBuffs?.length?'buff':ambiguous?'ready':'reward',legacy:true,legacySpecialUnknown:ambiguous};
        }
        else if(!normalizeActiveEncounter(gameState.activeEncounter)){const enemy=m.currentBattle?.enemy||startEndlessFloor({native:true});gameState.activeEncounter=createActiveEncounterSnapshot(enemy,{});}
        gameState.pixelBattle=r;return true;
    }
    function renderResult(ui,controls){const r=gameState.pixelBattle,c=r.challenge,s=r.challengeResult;ui.title.textContent=r.outcome==='victory'?`第 ${c.floor} 層告捷`:'本次登塔結束';ui.location.textContent='仙途行旅 / 無盡挑戰塔';ui.status.textContent=s.stage==='buff'?'選擇增益':'登塔戰報';ui.outcome.replaceChildren(el('small','pb-eyebrow',r.enemyName),el('h2','',r.outcome==='victory'?'此層所得':'重整行裝'));const reward=s.reward;
        if(s.legacy)ui.outcome.append(el('p','','已恢復既有登塔進度；舊檔本層獎勵已領取，不再次發放。'));if(s.legacySpecialUnknown)ui.outcome.append(el('p','','舊檔未記錄本層特殊獎勵是否已領，為避免重複領取，此層不重新發放。可繼續登塔。'));
        if(reward){const list=el('div','pb-rewards');for(const[label,value,art]of [['靈石',reward.gold,'assets/ui-icons/shop.png'],['歷練',reward.exp,'assets/ui-icons/cultivation.png'],[getShardName(reward.chest.shardType),reward.chest.amount,'assets/ui-icons/exchange.png'],['進化石',reward.chest.evolutionStone,'assets/ui-icons/pet.png'],['永恆之源',reward.chest.eternalSource,'assets/ui-icons/pet.png']])if(value){const card=el('div','pb-reward');card.append(PixelUIArt.icon(art,'物'),el('strong','',`${label} × ${value.toLocaleString()}`));list.append(PixelUIArt.rewardTone(card,label));}ui.outcome.append(list,el('p','',`寶箱：${getRarityLabel(reward.chest.rarity)} · 最高通過 ${mode().highestFloor} 層 · 檢查點 ${mode().checkpoint} 層`));if(reward.record)ui.outcome.append(el('p','tw-newrecord','刷新最高層：本層靈石與歷練加倍。'));}
        if(s.special)ui.outcome.append(el('p','tw-special',`第 ${c.floor} 層特殊獎勵：${s.special.text}`));
        if(r.outcome!=='victory')ui.outcome.append(el('p','','已恢復滿血並保留既有檢查點。本次挑戰結束，不退還入場體力；明日可再次入塔。'));
        ui.actions.replaceChildren();if(!controls.saved){ui.note.textContent='結算尚未保存，請重試；保存前不能繼續或退出。';ui.actions.append(button('重試保存',controls.retry,'pb-primary'));return;}
        ui.note.textContent=lastError||'本層結算已保存。重新整理後可續戰，不重扣費或重發獎。';
        if(s.stage==='buff'&&!s.exited){const choices=el('div','tw-choices');for(const[b,i]of (mode().pendingBuffs||[]).map((b,i)=>[b,i])){const option=button('',()=>choose(i));option.dataset.towerBuff=i;const taken=(mode().buffs||[]).filter(x=>x.name===b.name).length;option.append(el('strong','',bare(b.name)),el('small','',b.desc),el('em','tw-stack',taken?`已選 ${taken} 次，可再疊加`:'尚未選過'));choices.append(option);}if(canReroll())choices.append(button('天機 · 重抽一次',reroll));const receipt=el('details','tw-receipt');receipt.append(el('summary','','查看本層戰利品'));for(const child of [...ui.outcome.children].slice(2))receipt.append(child);ui.outcome.querySelector('h2').textContent='選擇登塔增益';const tally=new Map();for(const x of mode().buffs||[])tally.set(bare(x.name),(tally.get(bare(x.name))||0)+1);const owned=el('p','tw-owned',tally.size?'本次登塔已有：'+[...tally].map(([name,n])=>n>1?`${name} ×${n}`:name).join('、'):'本次登塔還沒有增益；選一項後一路帶到挑戰結束，從檢查點出發也會保留。');ui.outcome.append(choices,owned,receipt);}
        else if(r.outcome==='victory'&&!s.exited){const b=button(s.stage==='reward'&&milestone(c.floor)&&c.floor%50===0?'查看特殊獎勵':s.stage==='reward'&&milestone(c.floor)?'選擇登塔增益':'繼續下一層',next,'pb-primary');b.dataset.towerNext='true';ui.actions.append(b);}
        ui.actions.append(button(s.exited?'返回塔前':'退出並保存',()=>{if(s.exited)exit();else{ui.note.textContent='確認結束本次登塔？今日不能再次進入；未選增益與未查看的里程獎勵將不再取得。';ui.actions.replaceChildren(button('確認離塔',exit),button('繼續登塔',controls.refresh));}}));
    }
    function handleKey(e){const step={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key],group=document.activeElement?.closest('.tw-actions,.tw-confirm,.tw-choices');if(!step||!group)return;const nodes=[...group.querySelectorAll('button:enabled')],i=nodes.indexOf(document.activeElement);e.preventDefault();nodes[(i+step+nodes.length)%nodes.length]?.focus();}
    root.PixelTower={migrateLegacy,open,reset,render,handleKey,settle,validChallenge,decorateBattle,renderResult};
})(window);
