(function(root){
    'use strict';
    const captureSound=fn=>root.PixelAudio?root.PixelAudio.capture(fn):{value:fn(),sounds:[]};
    let host,notify,selected=null,pending=null,busy=false,receipt=null;
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    function button(text,action,cls=''){const n=el('button',cls,text);n.type='button';n.onclick=e=>{if(!busy&&e.detail<2){notify?.('');action();}};return n;}
    const cult=()=>gameState.player.cultivation;
    function state(){const c=cult(),index=CULTIVATION_REALMS.findIndex(r=>r.id===c?.realm),realm=CULTIVATION_REALMS[index],next=CULTIVATION_REALMS[index+1],timing=checkBreakthroughTiming(),trial=HeartDemonSystem.getBreakthroughTrial(gameState.player.heartDemon,c?.realm),config=TRIBULATION_CONFIG[c?.realm];let mode='layer',reason='';
        if(!realm||!Number.isFinite(c.cultivationExpToNext)||c.cultivationExpToNext<=0)reason='修行資料無效，請重新載入有效存檔。';
        else if(c.cultivationExp<c.cultivationExpToNext)reason=`還需 ${Math.ceil(c.cultivationExpToNext-c.cultivationExp)} 修為。`;
        if(realm&&c.layer>=realm.maxLayers){mode=!next?'reserve':trial.required&&c.heartTrialClearance!==c.realm?'heart':config?'tribulation':'realm';}
        if(['heart','tribulation'].includes(mode)&&gameState.player.hp<=0)reason='氣血不足，請先到客舍休息或使用藥品。';
        const penalty=Math.min(2,Number(gameState.player.heartDemon?.breakthroughPenaltyStacks)||0)*5;
        const rate=config?calculateTribulationSuccessRate(Math.max(30,90-config.difficulty*10),Number(timing?.successBonus||0)-penalty+tribulationPityBonus(),Number(c?.breakthroughBonus)||0):100;
        return {c,index,realm,next,timing,trial,config,mode,reason,rate,penalty,pity:tribulationPityBonus()};
    }
    function reset(){selected=cult()?.realm;pending=receipt=null;}
    function realmArt(r){if(r.image)return root.PixelUIArt.icon(r.image,'境');const i=CULTIVATION_REALMS.indexOf(r),n=el('span','pr-realm-art');n.style.backgroundImage='url("assets/cultivation/realm-atlas.webp")';n.style.backgroundPosition=`${i%4*100/3}% ${Math.floor(i/4)*100/3}%`;n.setAttribute('aria-hidden','true');return n;}
    function challengeArt(c){const approved=root.PixelMonsterArt?.resolve({},c);if(approved)return approved.file;return c.kind==='heart'?'assets/monsters/tribulation-heart-demon.webp':`assets/monsters/tribulation-${{lightning:'lightning',heart_demon:'heart-demon',wind_fire:'wind-fire'}[TRIBULATION_CONFIG[c.currentRealm]?.type]||'lightning'}.webp`;}
    const actionLabel=s=>({layer:'整理修為・升層',reserve:'收存道藏',heart:'挑戰心魔試煉',tribulation:'準備渡劫',realm:'突破境界'})[s.mode];
    const fingerprint=()=>JSON.stringify({cult:cult(),heart:gameState.player.heartDemon,class:gameState.player.class,timing:checkBreakthroughTiming()});
    function render(container=host,feedback=notify){host=container;notify=feedback;host.replaceChildren();host.classList.add('pr-cultivation');const s=state();if(!s.realm){host.append(el('p','',s.reason));return;}
        const hero=el('header','pr-hero');hero.append(el('small','','修行手記 / 觀照自身'),el('h3','',`${s.realm.name} · 第 ${s.c.layer} 層`),el('p','',`功法點數 ${gameState.player.cultivationPoints||0}　道藏 ${s.c.daoReserve||0}`));host.append(hero);
        if(receipt){const box=el('section','pr-receipt');box.append(el('h3','','修為已整理'),el('p','',receipt),button('返回修行頁',()=>{receipt=null;render();},'pj-primary'));host.append(box);return;}
        const body=el('div','pr-layout'),current=el('section','pr-current');const heading=el('div','pr-current-heading');heading.append(realmArt(s.realm),el('h3','',s.next?`下一境 · ${s.next.name}`:'已達目前最高境界'));current.append(heading);
        const progress=el('progress','pr-progress');progress.max=Math.max(1,s.c.cultivationExpToNext);progress.value=s.c.cultivationExp;progress.setAttribute('aria-label','目前修為');current.append(el('p','pr-exp',`${Math.floor(s.c.cultivationExp)} / ${s.c.cultivationExpToNext} 修為`),progress);
        const timing=el('div','pr-timing');timing.append(el('strong','',`${getCurrentTimeCycle().name}時 · ${s.timing?s.timing.isAuspicious?'吉時':'凶時':'平時'}`),el('p','',s.timing?`${s.timing.description}；天劫敵人${s.timing.isAuspicious?'弱':'強'}一成`:'本時辰無額外突破調整。'));current.append(timing);
        if(s.mode==='tribulation'){const preview=el('div','pr-trial');preview.append(root.PixelUIArt.icon(challengeArt({kind:'tribulation',currentRealm:s.realm.id}),'劫'),el('strong','',s.config.name),el('p','',`敵人強度 ${(tribulationEnemyDifficulty(s.config)*tribulationTimingDifficulty(s.timing)).toFixed(2)} 倍 · 戰勝後突破率 ${s.rate}%`));current.append(preview,el('p','pr-rule',`突破丹加成 +${Math.round((s.c.breakthroughBonus||0)*100)}% · 心魔懲罰 −${s.penalty}% · 失敗累加 +${s.pity}%。渡劫開始消耗現有突破丹加成；戰敗或戰勝後突破失敗，損失目前修為的一半（向下取整）。戰勝但突破失敗時，下次突破率 +15%，可一直累加，突破成功後歸零。成功回滿氣血並獲得 100 功法點數與 1 顆靈根丹（靈根已達天品則不給）。`));}
        else if(s.mode==='heart')current.append(el('h4','',`${HeartDemonEvents.labels[s.trial.dominant]}心魔阻路`),root.PixelUIArt.icon(challengeArt({kind:'heart',dominant:s.trial.dominant}),'魔'),el('p','pr-rule',`需先挑戰心魔，難度 ${s.trial.difficulty.toFixed(2)} 倍。戰勝後主心魔 −35、其他 −10，取得本境一次渡劫資格；不消耗突破丹。戰敗損失境界所需修為的 5%，並累加原突破懲罰。`));
        else current.append(el('p','pr-rule',s.mode==='reserve'?'多餘修為存入道藏。':s.mode==='layer'?'修為足夠時提升層數與功法點數；到達試煉門檻後需先通過試煉。':'突破下一境界。'));
        if(s.c.heartTrialClearance===s.c.realm)current.append(el('p','pr-cleared','本境心魔試煉已通過：可進行一次渡劫。'));
        if(s.reason)current.append(el('p','pr-warning',s.reason));const start=button(actionLabel(s),prepare,'pj-primary pr-advance');start.disabled=!!s.reason;current.append(start);
        const methods=el('details','pr-sources');methods.append(el('summary','','修為來源與試煉規則'),el('p','','戰鬥與修為丹可取得修為。心魔值達 50 時，破境前須通過試煉。'),el('p','','試煉自動出招，期間禁止切換角色與地圖。放棄等同戰敗，氣血歸零；試煉失敗不重置野外進度，返回地圖後可到客舍休息。'),button('前往丹房',()=>root.PixelJourney.open('alchemy')));current.append(methods);body.append(current);
        const path=el('section','pr-path');path.append(el('h3','','十八境道途'));const list=el('div','pr-realms');CULTIVATION_REALMS.forEach((r,i)=>{const b=button('',()=>{selected=r.id;render();host.querySelector(`[data-realm="${r.id}"]`)?.focus({preventScroll:true});});b.dataset.realm=r.id;b.setAttribute('aria-pressed',String(r.id===selected));b.append(realmArt(r),el('strong','',r.name),el('small','',i<s.index?'已歷經':i===s.index?'目前境界':'尚未到達'));list.append(b);});path.append(list);const chosen=CULTIVATION_REALMS.find(r=>r.id===selected)||s.realm;const detail=el('div','pr-realm-detail');detail.append(el('h4','',`${chosen.name} · ${chosen.maxLayers} 層`),el('p','',`基礎修為 ${chosen.baseExp} · 層數倍率 ${chosen.expMultiplier}`),el('p','',`層次基礎加成：攻擊 ${chosen.bonus?.atk||0}、防禦 ${chosen.bonus?.def||0}、氣血 ${chosen.bonus?.hp||0}。實際能力另計成長倍率與吉時加成。`));path.append(detail);body.append(path);host.append(body,regionSection());if(pending)confirmation(s);
    }
    // Each unlocked region can fight at any realm the player has reached; the choice is saved at once.
    function regionSection(){const D=RegionRealmDifficulty,open=D.getUnlockedDifficulties(gameState.player,CULTIVATION_REALMS),box=el('section','pr-regions');
        box.append(el('h3','','區域境界難度'),el('p','pr-rule','每高一階，該區野外怪的氣血、攻擊、防禦各多 25%，歷練多 18%、靈石多 6%，掉落階級也會提高。每日勝場靈石只在打得贏該難度時才有加成。混沌界海的怪會隨等級變強，那部分只受部分境界難度影響。最高可選到自己目前的境界。時辰秘境的強度依目前所在區域的難度計算；心魔試煉與渡劫依曾解鎖過的最高區域與自己的境界計算，和人在哪一區、選哪個難度無關，迭代後也不會變弱。更換目前所在區域的難度會重置該區本輪探索進度。'));
        if(open.length<2)box.append(el('p','pr-warning','突破到築基期後，才有更高的難度可選。'));
        const list=el('div','pr-region-list');REGIONS.forEach((r,i)=>{if(!isRuntimeRegionUnlocked(i))return;const id=RegionWorldSystem.regions[i].id,row=el('label','pr-region'),pick=document.createElement('select'),now=getRegionRealmDifficultySelection(id);
            open.forEach(realm=>{const o=document.createElement('option');o.value=realm.id;o.textContent=`${realm.name}　怪物 ×${D.getMonsterMultiplier(realm.id,CULTIVATION_REALMS).toFixed(2)}`;o.selected=realm.id===now;pick.append(o);});
            pick.dataset.region=id;pick.disabled=open.length<2;pick.onchange=()=>chooseRegionRealm(i,pick.value);row.append(el('strong','',r.name+(i===gameState.region?'（目前所在）':'')),pick,el('small','',`靈石 ×${D.getGoldMultiplier(now,CULTIVATION_REALMS).toFixed(2)} · 歷練 ×${D.getRewardMultiplier(now,CULTIVATION_REALMS).toFixed(2)}`));list.append(row);});
        box.append(list);return box;
    }
    function chooseRegionRealm(index,realmId){const id=RegionWorldSystem.regions[index]?.id,realm=RegionRealmDifficulty.getUnlockedDifficulties(gameState.player,CULTIVATION_REALMS).find(r=>r.id===realmId);
        if(busy||root.PixelBattle.active||isBattleInProgress){render();notify('戰鬥或結算期間不能更換難度。');return;}
        if(!id||!realm||!isRuntimeRegionUnlocked(index)){render();notify('尚未解鎖此區域或境界難度。');return;}
        const before=JSON.stringify(gameState);gameState.regionDifficultyById={...gameState.regionDifficultyById,[id]:realmId};if(gameState.region===index)gameState.battleProgress=0;
        if(!persistGameSnapshot({recordOfflineTime:false,silent:true})){gameState=JSON.parse(before);render();notify('存檔失敗，難度沒有變更。');return;}
        render();notify(`${REGIONS[index].name} 已改為 ${realm.name} 難度。`);host.querySelector(`select[data-region="${id}"]`)?.focus({preventScroll:true});
    }
    function prepare(){const s=state();if(s.reason){notify(s.reason);return;}pending={signature:fingerprint()};render();host.querySelector('.pr-confirm button')?.focus();}
    function confirmation(s){host.querySelectorAll('button,select').forEach(n=>n.disabled=true);const box=el('section','pr-confirm');box.append(el('h3','',actionLabel(s)),el('p','',s.mode==='tribulation'?`本次戰勝後突破率 ${s.rate}%。開始會消耗現有突破丹加成，失敗損失一半修為。`:s.mode==='heart'?'先完成心魔試煉，再返回此頁確認渡劫；不消耗突破丹。':'按目前修為與原境界規則結算，完成後保存。'),button('確認開始',execute,'pj-primary'),button('取消',()=>{pending=null;render();}));host.append(box);box.scrollIntoView({block:'nearest'});}
    function execute(){if(busy||!pending)return;const p=pending;pending=null;const s=state();if(root.PixelBattle.active||isBattleInProgress){render();notify('戰鬥或結算期間不能突破。');return;}if(p.signature!==fingerprint()){render();notify('修行條件或時辰已改變，請重新確認。');return;}if(s.reason){render();notify(s.reason);return;}const before=JSON.stringify(gameState),save=root.saveGame;busy=true;
        try{if(['heart','tribulation'].includes(s.mode)){let started;if(s.mode==='heart')started=startHeartDemonTrial(s.realm,s.next,s.trial,{native:true,before});else{delete s.c.heartTrialClearance;started=startTribulation(s.realm.id,s.next,{native:true,before});}if(!started)throw Error('試煉尚未開始：存檔失敗或戰鬥忙碌，所有資源已還原。');return;}
            root.saveGame=()=>{};const sound=captureSound(()=>{const previous={realm:cult().realm,layer:cult().layer};let guard=0;while(cult().cultivationExp>=cult().cultivationExpToNext&&guard++<200){const v=state();if(['heart','tribulation'].includes(v.mode))break;if(!tryBreakthroughLayer())break;}
            root.saveGame=save;if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('存檔失敗，升層、功法點數與道藏已還原。');return cult().realm!==previous.realm||cult().layer!==previous.layer;});if(sound.value)root.PixelAudio?.release(sound,'breakthrough');else root.PixelAudio?.discard(sound);receipt=`${CULTIVATION_REALMS.find(r=>r.id===cult().realm).name} 第 ${cult().layer} 層；功法點數 ${gameState.player.cultivationPoints||0}，道藏 ${cult().daoReserve||0}。`;
        }catch(e){if(!root.PixelBattle.active){gameState=JSON.parse(before);recalculateStats();updateUI();render();notify(e.message);}}finally{root.saveGame=save;busy=false;if(!root.PixelBattle.active)render();}
    }
    function validChallenge(c){const i=CULTIVATION_REALMS.findIndex(r=>r.id===c.currentRealm);return i>=0&&CULTIVATION_REALMS[i+1]?.id===c.nextRealm&&['heart','tribulation'].includes(c.kind)&&(c.kind==='heart'||(!!TRIBULATION_CONFIG[c.currentRealm]&&Number.isFinite(c.successRate)&&c.successRate>=5&&c.successRate<=100&&Number.isFinite(c.attributeBonus)&&c.attributeBonus>=1&&c.attributeBonus<=3));}
    function settle(outcome,c){const prior=cult().cultivationExp;if(c.kind==='heart'){settleHeartDemonTrial(outcome);if(outcome==='victory')cult().heartTrialClearance=c.currentRealm;return {title:outcome==='victory'?'心魔試煉通過':'心魔試煉失敗',message:outcome==='victory'?'心魔已平息，可返回修行頁確認本境渡劫。':`修為損失 ${Math.max(0,prior-cult().cultivationExp)}，突破懲罰已累加。氣血狀態保留，請先休整。`};}
        const success=settleTribulation(outcome,c);return {title:success?'渡劫成功':outcome==='victory'?'擊退天劫，破境未成':'渡劫失敗',message:success?`進入 ${CULTIVATION_REALMS.find(r=>r.id===c.nextRealm).name}，獲得 100 功法點數，氣血已回滿。`:`修為損失 ${Math.max(0,prior-cult().cultivationExp)}，突破丹加成已使用；心魔懲罰減少一層。${outcome==='victory'?`下次突破率 +15%（目前累加 +${tribulationPityBonus()}%）。`:''}`};
    }
    function handleKey(e){if(e.altKey||e.ctrlKey||e.metaKey)return;const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key],group=document.activeElement?.closest('.pr-realms,.pr-confirm');if(!step||!group)return;const nodes=[...group.querySelectorAll('button:enabled')],i=nodes.indexOf(document.activeElement);if(i<0)return;e.preventDefault();nodes[(i+step+nodes.length)%nodes.length]?.focus();}
    root.PixelCultivation={reset,render,handleKey,challengeArt,validChallenge,settle};
})(window);
