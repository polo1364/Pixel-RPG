(function(root){
    'use strict';
    let host,notify,screen='roots',selected=null,pending=null,busy=false,timer=null,cycleName=null;
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    const player=()=>gameState.player;
    const cycles=()=>Array.from({length:60},(_,i)=>TIANGAN[i%10]+DIZHI[i%12]);
    const number=n=>Number(n.toFixed(2));
    function button(text,action,cls=''){const n=el('button',cls,text);n.type='button';n.onclick=e=>{if(!busy&&e.detail<2){notify('');action();}};return n;}
    function art(atlas,index){const n=el('span','pd-art');n.style.backgroundImage=`url("assets/cultivation/${atlas}.webp")`;n.style.backgroundPosition=`${index%4*100/3}% ${Math.floor(index/4)*100/3}%`;n.setAttribute('aria-hidden','true');return n;}
    function cycleArt(name){const i=Math.max(0,cycles().indexOf(name));return art(`cycle-atlas-${Math.floor(i/15)+1}`,i%15);}
    function rootArt(id){return art('cultivation-systems-atlas',8+Math.max(0,Object.keys(SPIRIT_ROOTS).indexOf(id)));}
    function bonuses(values,multiplier=1){const list=el('dl','pd-bonuses');for(const[k,v]of Object.entries(values)){if(!v)continue;list.append(el('dt','',k==='all'?'攻防、氣血、暴擊':getStatName(k)),el('dd','',`+${number(v*multiplier)}%`));}return list;}
    function stop(){clearInterval(timer);timer=null;}
    function reset(page){stop();screen=page;selected=page==='roots'?player().spiritRoot:getCurrentTimeCycle().name;pending=null;cycleName=getCurrentTimeCycle().name;const q=player().spiritRootQuality??0;if(!player().spiritRoot||(SPIRIT_ROOTS[player().spiritRoot]&&Number.isInteger(q)&&q>=0&&q<=4)){recalculateStats();updateUI();}}
    function points(){const p=player();return p.cultivationSystem?CultivationSystem.normalizeState(p.cultivationSystem).cultivationPoints:(p.cultivationPoints||0);}
    function state(){const p=player();if(screen==='roots'){
        const quality=p.spiritRootQuality??0,known=SPIRIT_ROOTS[p.spiritRoot],count=getSpiritRootPillCount();
        const invalid=p.spiritRoot&&(!known||!Number.isInteger(quality)||quality<0||quality>4);
        return {label:known?'提升靈根品質':'檢測靈根',cost:known?'消耗 1 顆靈根丹':'免費檢測，靈根隨機顯現。',reason:invalid?'靈根資料無效，請載入有效存檔。':!known?'':quality>=4?'已達天品':count<1?'尚缺 1 顆靈根丹':'',signature:JSON.stringify([p.class,p.spiritRoot,quality,gameState.inventory])};
    }const level=p.minggeLevel||1,invalid=p.mingge&&(!MINGGE_DATA[p.mingge]||!Number.isInteger(level)||level<1||level>10);
        return {label:p.mingge?'提升命格':'領悟命格',cost:p.mingge?`消耗 ${level*100} 功法點數`:'首次免費，揭曉與生俱來的命格（十種之一）。',reason:invalid?'命格資料無效，請載入有效存檔。':!p.mingge?'':level>=10?'命格已圓滿':points()<level*100?`還需 ${level*100-points()} 功法點數`:'',signature:JSON.stringify([p.class,p.mingge,level,points()])};
    }
    function render(container=host,feedback=notify){host=container;notify=feedback;host.replaceChildren();host.classList.add('pd-destiny');host.dataset.kind=screen;
        const nav=el('nav','pd-tabs');for(const[id,title]of [['roots','靈根養成'],['destiny','天時命格']]){const b=button(title,()=>root.PixelJourney.open(id));b.setAttribute('aria-current',screen===id?'page':'false');nav.append(b);}host.append(nav);
        if(screen==='roots')renderRoots();else renderDestiny();if(pending)confirmation();
        if(!timer)timer=setInterval(tick,1000);
    }
    function controls(box){const s=state();box.append(el('p','pd-cost',s.cost));if(s.reason)box.append(el('p','pd-reason',s.reason));const b=button(s.label,()=>{const fresh=state();if(fresh.reason){notify(fresh.reason);return;}pending={signature:fresh.signature};render();host.querySelector('.pd-confirm button')?.focus();},'pj-primary pd-action');b.disabled=!!s.reason;box.append(b);}
    function renderRoots(){const p=player(),r=SPIRIT_ROOTS[p.spiritRoot],q=p.spiritRootQuality??0;
        const layout=el('div','pd-root-layout'),current=el('section','pd-root-shrine');current.append(el('small','','先天之源'),rootArt(p.spiritRoot),el('h3','',r?.name||'尚未檢測'),el('p','',r?`${SPIRIT_ROOT_QUALITIES[q]||'品質未明'} · 靈根丹 ${getSpiritRootPillCount()} 顆`:'先感應自己的靈根。'));
        const steps=el('ol','pd-quality');SPIRIT_ROOT_QUALITIES.forEach((name,i)=>{const n=el('li',r&&i<=q?'is-reached':'',name);if(r&&i===q)n.setAttribute('aria-current','step');steps.append(n);});current.append(steps);
        if(r){current.append(bonuses(r.bonus,(1+q*.2)*PLAYER_PROGRESSION_BALANCE.spiritRootScale*100),el('p','pd-fine','加成已包含目前品質與成長倍率；最終屬性仍受原上限限制。'));}controls(current);layout.append(current);
        const catalogue=el('section','pd-root-catalogue');catalogue.append(el('small','','五行與變異'),el('h3','','靈根譜'));const grid=el('div','pd-root-grid');Object.values(SPIRIT_ROOTS).forEach(v=>{const b=button('',()=>{selected=v.id;render();host.querySelector(`[data-root="${v.id}"]`)?.focus({preventScroll:true});});b.dataset.root=v.id;b.setAttribute('aria-pressed',String(selected===v.id));b.append(rootArt(v.id),el('strong','',v.name),el('small','',p.spiritRoot===v.id?'本命靈根':v.id==='variant'?'機率 5%':'五行靈根'));grid.append(b);});catalogue.append(grid);
        const chosen=SPIRIT_ROOTS[selected]||r||SPIRIT_ROOTS.metal,detail=el('section','pd-root-detail');const own=chosen.id===p.spiritRoot,shownQuality=own?q:chosen.id==='variant'?3:0;detail.append(el('h4','',`${chosen.name} · ${SPIRIT_ROOT_QUALITIES[shownQuality]}`),bonuses(chosen.bonus,(1+shownQuality*.2)*PLAYER_PROGRESSION_BALANCE.spiritRootScale*100),el('p','pd-fine',`${own?'這是你目前品質的實際加成。':chosen.id==='variant'?'變異靈根一出現就是極品。':'一般靈根由下品起步。'}每升一品，加成再多下品的兩成；升品不改變靈根種類。`));catalogue.append(detail);layout.append(catalogue);host.append(layout);
    }
    function renderDestiny(){const layout=el('div','pd-sky-layout'),sky=el('section','pd-sky');sky.append(el('small','','觀天知時'),el('div','pd-live'));layout.append(sky);
        const p=player(),m=MINGGE_DATA[p.mingge],level=p.minggeLevel||1,fate=el('section','pd-fate');fate.append(el('small','','本命星籙'),cycleArt(p.mingge||'甲子'),el('h3','',m?.name||'命格未定'),el('p','',m?`第 ${level} 級 / 十級圓滿`:'十命待悟，一念成籙。'));
        if(m){const meter=el('progress');meter.max=10;meter.value=level;meter.setAttribute('aria-label','命格等級');fate.append(meter,bonuses(m.bonuses,1+(level-1)*.1));}fate.append(el('p','',`功法點數 ${points()}`));controls(fate);layout.append(fate);host.append(layout);renderLive();
        const book=el('details','pd-calendar');book.append(el('summary','','展開六十甲子圖譜'));const gallery=el('div','pd-cycle-grid');cycles().forEach((name,i)=>{const b=button('',()=>{selected=name;renderCalendarDetail();host.querySelectorAll('[data-cycle]').forEach(n=>n.setAttribute('aria-pressed',String(n.dataset.cycle===name)));const box=host.querySelector('.pd-calendar-detail'),frame=box?.closest('.pvp-frame');if(frame){const r=box.getBoundingClientRect(),f=frame.getBoundingClientRect();if(r.left<f.left-1||r.right>f.right+1){box.tabIndex=-1;box.focus({preventScroll:true});}}});b.dataset.cycle=name;b.setAttribute('aria-pressed',String(selected===name));b.append(cycleArt(name),el('strong','',name));b.title=`五日一輪 · 第 ${Math.floor(i/12)+1} 日${DIZHI[i%12]}時`;gallery.append(b);});book.append(el('p','pd-fine','時辰依遊戲內時鐘，每遊玩 15 分鐘換一個時辰，由甲子起六十甲子依序輪完再從頭。'),gallery,el('section','pd-calendar-detail'));host.append(book);renderCalendarDetail();
    }
    function renderCalendarDetail(){const box=host.querySelector('.pd-calendar-detail');if(!box)return;const name=selected||getCurrentTimeCycle().name,t=BREAKTHROUGH_TIMING[name];box.replaceChildren(el('h4','',`${name} · ${name===getCurrentTimeCycle().name?'目前時辰':'圖譜記錄'}`),el('p','',t?.description||'此甲子沒有額外的突破時機調整。'));}
    function renderLive(){const box=host.querySelector('.pd-live');if(!box)return;const c=getCurrentTimeCycle(),t=checkBreakthroughTiming();cycleName=c.name;
        box.replaceChildren(cycleArt(c.name),el('h3','',`${c.name}時`),el('p','pd-time',`約 ${Math.ceil(c.remainingMs/60000)} 分鐘後換時辰 · 遊玩時才流逝`),bonuses(getTimeCycleBonus()),el('p','pd-timing',t?`${t.description}；天劫敵人${t.isAuspicious?'弱':'強'}一成`:'平時 · 無額外突破調整'),button('查看修行境界',()=>root.PixelJourney.open('cultivation')));
    }
    function tick(){if(!host?.isConnected||!document.getElementById('pj-panel')?.open||!['roots','destiny'].includes(document.getElementById('pj-panel').dataset.screen)){stop();return;}if(cycleName!==getCurrentTimeCycle().name){cycleName=getCurrentTimeCycle().name;recalculateStats();updateUI();if(screen==='destiny'){renderLive();renderCalendarDetail();if(pending)host.querySelectorAll('.pd-live button').forEach(n=>n.disabled=true);}}else{const t=host.querySelector('.pd-time');if(t)t.textContent=`約 ${Math.ceil(getCurrentTimeCycle().remainingMs/60000)} 分鐘後換時辰 · 遊玩時才流逝`;}}
    function confirmation(){host.querySelectorAll('button').forEach(n=>n.disabled=true);const box=el('section','pd-confirm'),s=state();box.append(el('h3','',s.label),el('p','',`${s.cost}，確認後立即保存。`),button('確認',execute,'pj-primary'),button('取消',()=>{pending=null;render();}));host.append(box);box.scrollIntoView({block:'nearest'});}
    function execute(){if(busy||!pending)return;const prior=pending;pending=null;const s=state();if(root.PixelBattle.active||isBattleInProgress){render();notify('戰鬥或結算期間不能養成。');return;}if(s.reason||prior.signature!==s.signature){render();notify(s.reason||'物品或養成資料已改變，請重新確認。');return;}
        const before=JSON.stringify(gameState),save=root.saveGame;busy=true;let message='';try{root.saveGame=()=>{};
            if(screen==='roots'){if(player().spiritRoot){player().spiritRootQuality??=0;upgradeSpiritRoot();}else{detectSpiritRoot({deferStats:true});recalculateStats();updateUI();}}else if(player().mingge)upgradeMingge();else obtainMingge();
            root.saveGame=save;if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('存檔失敗，本次養成與資源已還原。');message=screen==='roots'?`${SPIRIT_ROOTS[player().spiritRoot].name} · ${SPIRIT_ROOT_QUALITIES[player().spiritRootQuality]}，已保存。`:`${MINGGE_DATA[player().mingge].name} · 第 ${player().minggeLevel} 級，已保存。`;selected=screen==='roots'?player().spiritRoot:selected;
        }catch(e){gameState=JSON.parse(before);recalculateStats();updateUI();message=e.message;}finally{root.saveGame=save;busy=false;render();notify(message);host.querySelector('.pd-action:enabled,.pd-tabs [aria-current=page]')?.focus({preventScroll:true});}
    }
    function handleKey(e){if(e.altKey||e.ctrlKey||e.metaKey)return;const group=document.activeElement?.closest('.pd-root-grid,.pd-cycle-grid,.pd-tabs,.pd-confirm'),step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];if(!group||!step)return;const nodes=[...group.querySelectorAll('button:enabled')],i=nodes.indexOf(document.activeElement);if(i<0)return;e.preventDefault();nodes[(i+step+nodes.length)%nodes.length]?.focus();}
    root.PixelDestiny={reset,stop,render,handleKey};
})(window);
