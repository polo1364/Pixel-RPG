(function(root){
    'use strict';
    const captureSound=fn=>root.PixelAudio?root.PixelAudio.capture(fn):{value:fn(),sounds:[]};
    let settlementSound=null;
    let panel,ui={},phase='closed',regionId=null,enemy=null,lines=[],preparing=false,settling=false,saved=true,viewport=null;
    const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    const button=(text,fn,cls='')=>{const b=node('button',cls,text);b.type='button';b.onclick=e=>{if(e.detail<2)fn();};return b;};
    function plain(value){
        const text=String(value||'');
        // Keep HTML decoding for formatted logs, avoid a document per plain hit.
        return /^[\t\n\f ]|[<&\r\0]/.test(text)?new DOMParser().parseFromString(text,'text/html').body.textContent:text;
    }
    const record=()=>gameState.pixelBattle;
    function region(id){return RegionWorldSystem.regions.find(r=>r.id===id);}
    const affixKinds={attack:'攻擊',defense:'防禦',recovery:'恢復',special:'特殊'};
    function affixData(value){
        const pool=[...(typeof PREFIX_AFFIXES==='undefined'?[]:PREFIX_AFFIXES),...(typeof INFIX_AFFIXES==='undefined'?[]:INFIX_AFFIXES),...(typeof SUFFIX_AFFIXES==='undefined'?[]:SUFFIX_AFFIXES),...(typeof REGIONAL_MONSTER_AFFIXES==='undefined'?[]:REGIONAL_MONSTER_AFFIXES)];
        const source=typeof value==='string'?(typeof affixEffects==='undefined'?null:affixEffects[value])||pool.find(a=>a.id===value):value;
        const art=(typeof value==='string'||source?.id)&&typeof getMonsterAffixArt==='function'?getMonsterAffixArt(typeof value==='string'?value:source.id,source?.name):null;
        if(!source||typeof source!=='object')return {name:'未知詞綴',icon:'◇',kind:'special',description:'此詞綴尚無對應的效果說明。'};
        const known=pool.find(a=>a.id===source.id&&(!source.name||a.name===source.name)),e=source.effect||known?.effect||{};
        const attack=['atkMultiplier','critRate','critDamage','armorPen','doubleAttackChance','damageVariance','stackingAtk','lowHpAtkBonus'].some(key=>Number(e[key])>0),defense=['defMultiplier','hpMultiplier','damageReduction','reflect','dodge','dodgeChance','lowHpDefMultiplier'].some(key=>Number(e[key])>0),recovery=Number(e.regen)>0||Number(e.lifeSteal)>0;
        const special=e.elementalAttack||e.allStatsMultiplier||e.revive||e.resetChance||Number(attack)+Number(defense)+Number(recovery)>1;
        const kind=special?'special':recovery?'recovery':attack?'attack':defense?'defense':source.type==='offensive'?'attack':source.type==='defensive'?'defense':'special';
        return {name:plain(source.name||known?.name)||'未知詞綴',icon:plain(source.icon||known?.icon)||'◇',kind,description:plain(source.description||source.desc||known?.description)||'此詞綴尚無對應的效果說明。',actual:plain(source.actualNote||''),art};
    }
    function sealArt(el,art){el.dataset.art='1';el.style.setProperty('--affix-art',art.image);el.style.setProperty('--affix-pos',art.position);}
    function showAffixes(affixes,selected=0){
        if(phase!=='combat')return;ui.affixTitle.textContent=affixes[selected].name+' · '+affixKinds[affixes[selected].kind];ui.affixList.replaceChildren();
        for(const affix of [affixes[selected],...affixes.filter((_,index)=>index!==selected)]){const row=node('li');row.dataset.kind=affix.kind;if(affix.art){const seal=node('i','pb-affix-seal');sealArt(seal,affix.art);row.append(seal);}row.append(node('strong','',affix.art?affix.name:`${affix.icon} ${affix.name}`),node('small','',affixKinds[affix.kind]),node('p','',affix.description));if(affix.actual)row.append(node('p','pb-affix-actual',affix.actual));ui.affixList.append(row);}
        if(affixes.note){const row=node('li','pb-affix-total');row.append(node('p','',affixes.note));ui.affixList.append(row);}
        if(!ui.affixInfo.open)ui.affixInfo.showModal();ui.affixTitle.focus();ui.affixInfo.scrollTop=0;
    }
    function affixTags(foe){
        const affixes=(Array.isArray(foe.affixes)?foe.affixes:[]).filter(Boolean).map(affixData),tags=node('div','pb-affixes');tags.setAttribute('aria-label','怪物詞綴');if(!affixes.length)return tags;
        affixes.note=plain(foe.affixStatNote||'');
        affixes.forEach((affix,index)=>{const tag=button(`${affix.icon} ${affix.name}`,()=>showAffixes(affixes,index),'pb-affix-tag');tag.dataset.kind=affix.kind;tag.dataset.name=affix.name;if(affix.art)sealArt(tag,affix.art);tag.title=`${affixKinds[affix.kind]} · ${affix.name}：${affix.description}${affix.actual?' '+affix.actual:''}`;tag.setAttribute('aria-label',tag.title);tag.setAttribute('aria-haspopup','dialog');tags.append(tag);});
        const first=affixes[0],more=button(`詞綴 · ${first.name}${affixes.length>1?' ＋'+(affixes.length-1):''}`,()=>showAffixes(affixes),'pb-affix-tag pb-affix-summary');more.dataset.kind=first.kind;more.title=affixes.map(a=>a.name).join('、');more.setAttribute('aria-label','查看全部詞綴：'+more.title);more.setAttribute('aria-haspopup','dialog');tags.append(more);return tags;
    }
    // 詞綴與名稱連在一起：前綴、中綴放名稱前，後綴放名稱後，例如［山門］古松樹靈［之盾］。
    const affixSlots={prefix:'前綴',infix:'中綴',suffix:'後綴'};
    function affixSlot(value){
        const data=typeof value==='string'?null:value,within=list=>!!data&&list.some(a=>a.id===data.id&&a.name===data.name);
        if(within(PREFIX_AFFIXES))return 'prefix';
        return within(INFIX_AFFIXES)?'infix':within(SUFFIX_AFFIXES)?'suffix':'prefix';
    }
    // 副本怪的原始名字前面帶 emoji（存檔與圖鑑用它當鍵值，不改資料），顯示時濾掉。
    function bareName(foe){return (foe.baseName||plain(foe.cleanDisplayName||foe.name||'妖獸').replace(/^\[[^\]]+\]\s*/,'')).replace(logEmoji,'');}
    function nameParts(foe){
        const source=(Array.isArray(foe.affixes)?foe.affixes:[]).filter(Boolean),affixes=source.map(affixData),slots={prefix:[],infix:[],suffix:[]};
        affixes.forEach((affix,index)=>{
            const slot=affixSlot(source[index]),tag=node('span','pb-name-affix','［'+affix.name+'］');
            tag.dataset.slot=slot;tag.title=`${affixSlots[slot]} · ${affix.name}：${affix.description}`;
            tag.onclick=()=>showAffixes(affixes,index);slots[slot].push(tag);
        });
        return [...slots.prefix,...slots.infix,node('span','pb-name-base',bareName(foe)),...slots.suffix];
    }
    function showName(host,foe){host.replaceChildren(...nameParts(foe));host.title=host.textContent;}
    // 紀錄與結算沿用同一種寫法，把「山門古松樹靈」換成分色的名稱。
    function namedText(host,text,foe){
        const name=plain(foe?.name),pieces=name&&foe.affixes?.length?text.split(name):[text],realm=name.match(/^\[[^\]]+\]\s*/)?.[0]||'';
        host.replaceChildren();
        pieces.forEach((piece,index)=>{if(index)host.append(realm,...nameParts(foe));if(piece)host.append(piece);});
        return host;
    }
    // 交戰紀錄一行：類別做成色標、整行依類別上色、數字依「我方受傷／我方造成／回復」分色；原文裡的 emoji 不顯示。
    const logEmoji=/[\u{1F000}-\u{1FAFF}\u2139\u2300-\u23FF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u200D\u20E3]+\s*/gu;
    const logFamilies={attack:['戰鬥','遭遇'],skill:['技能','職業','流派','功法','悟道','特殊'],affix:['詞綴','命格','心魔'],heal:['回復','使用','靈丹','增益','護盾'],ally:['隨從','寵物','生肖','卡牌'],element:['元素','靈根','套裝'],reward:['獎勵','掉落','勝利','升級','稱號'],danger:['失敗']};
    // 行旅日誌與副本面板也用同一套分類、分色與去 emoji 的規則。
    const logStyle=root.PixelLogStyle={
        strip:text=>String(text??'').replace(logEmoji,''),
        family:kind=>Object.keys(logFamilies).find(key=>logFamilies[key].includes(kind))||'other',
        tone:(kind,body)=>/回復/.test(body)?'heal':/玩家受到|反彈了|攻擊被玩家/.test(body)||(kind==='戰鬥'&&/造成/.test(body)&&!/玩家攻擊/.test(body))?'hurt':/造成/.test(body)?'hit':''
    };
    function logItem(text,foe){
        const clean=String(text).replace(logEmoji,''),cut=clean.indexOf(' · '),kind=cut>0&&cut<=6?clean.slice(0,cut):'',body=kind?clean.slice(cut+3):clean,li=node('li','pb-log-line');
        li.dataset.family=logStyle.family(kind);li.dataset.tone=logStyle.tone(kind,body);
        if(kind)li.append(node('b','pb-log-kind',kind),node('span','pb-log-sep',' · '));
        const line=namedText(node('span','pb-log-text'),body,foe);
        for(const child of [...line.childNodes]){
            if(child.nodeType!==3)continue;
            const parts=child.textContent.split(/(第 \d+ 輪|（暴擊）|\d[\d,]*(?:\.\d+)?%?)/);if(parts.length<2)continue;
            child.replaceWith(...parts.filter(Boolean).map((part,index)=>/^第 \d+ 輪$/.test(part)?node('em','pb-log-round',part):part==='（暴擊）'?node('em','pb-log-crit',part):/^\d/.test(part)?node('b','pb-log-num',part):part));
        }
        li.append(line);return li;
    }
    function ensure(){
        if(panel)return;
        panel=node('dialog','pb-screen');panel.id='pb-screen';panel.setAttribute('aria-labelledby','pb-title');
        const head=node('header','pb-header'),titles=node('div');ui.location=node('small');ui.title=node('h1','','山野交鋒');ui.title.id='pb-title';titles.append(ui.location,ui.title);
        ui.status=node('span','pb-status');head.append(titles,ui.status);
        ui.arena=node('section','pb-arena');ui.enemyCard=node('div','pb-enemy-card');ui.rank=node('small');ui.enemyName=node('h2');ui.enemyHP=node('progress','pb-enemy-hp');ui.enemyHP.max=100;ui.enemyText=node('span','pb-hp-text');ui.enemyGauge=node('progress','pb-atb');ui.enemyGauge.max=100;ui.enemyGauge.setAttribute('aria-label','敵方行動條');
        const enemyIdentity=node('div','pb-identity');ui.enemyLevel=node('span','pb-level');enemyIdentity.append(ui.enemyName,ui.enemyLevel);ui.enemyCard.classList.add('pb-floating-card');ui.enemyCard.append(ui.rank,enemyIdentity,ui.enemyText,ui.enemyHP,ui.enemyGauge);
        ui.figure=node('div','pb-figure');ui.enemyImage=node('img');ui.enemyImage.alt='';ui.enemyImage.onerror=()=>{ui.enemyImage.hidden=true;};ui.figure.append(ui.enemyImage);
        ui.playerCard=node('section','pb-floating-card pb-player-card');ui.floatingName=node('h2');ui.playerLevel=node('span','pb-level');const playerIdentity=node('div','pb-identity');playerIdentity.append(ui.floatingName,ui.playerLevel);ui.floatingText=node('span','pb-hp-text');ui.floatingHP=node('progress','pb-player-hp');ui.floatingHP.max=100;ui.floatingHP.setAttribute('aria-label','角色氣血');ui.floatingGauge=node('progress','pb-atb');ui.floatingGauge.max=100;ui.floatingGauge.setAttribute('aria-label','角色行動條');ui.playerCard.append(node('small','pb-kind','行旅者'),playerIdentity,ui.floatingText,ui.floatingHP,ui.floatingGauge);
        for(const bar of [ui.floatingHP,ui.enemyHP]){
            const track=node('div','pb-hp-track');bar.replaceWith(track);track.append(bar);
        }
        ui.arena.append(ui.enemyCard,ui.figure,ui.playerCard);ui.outcome=node('section','pb-outcome');ui.outcome.hidden=true;ui.arena.append(ui.outcome);
        root.PixelReadability.observe(ui.outcome);
        const bottom=node('div','pb-bottom');ui.player=node('section','pb-player');ui.portrait=node('img');ui.portrait.alt='';const info=node('div','pb-player-info');ui.playerName=node('h2');ui.playerHP=node('progress','pb-player-hp');ui.playerHP.max=100;ui.playerHP.setAttribute('aria-label','角色氣血');ui.playerText=node('span');ui.playerGauge=node('progress','pb-atb');ui.playerGauge.max=100;ui.playerGauge.setAttribute('aria-label','角色行動條');ui.charge=node('small','pb-charge');ui.skills=node('div','pb-skills');info.append(ui.playerName,ui.playerText,ui.playerHP,ui.playerGauge,ui.charge,ui.skills);ui.player.append(ui.portrait,info);
        ui.playerClass=node('strong','pb-player-class');info.prepend(ui.playerClass);
        const journal=node('section','pb-journal');ui.logToggle=button('交戰紀錄',()=>{const open=panel.dataset.journal!=='open';panel.dataset.journal=open?'open':'closed';ui.logToggle.setAttribute('aria-expanded',String(open));if(open)ui.log.scrollTop=ui.log.scrollHeight;},'pb-log-toggle');ui.logToggle.setAttribute('aria-expanded','false');ui.logToggle.setAttribute('aria-controls','pb-combat-log');ui.enemyDetails=node('p','pb-enemy-details');journal.append(node('h3','','交戰紀錄'),ui.logToggle,ui.enemyDetails);ui.log=node('ol');ui.log.id='pb-combat-log';ui.log.setAttribute('aria-label','戰鬥紀錄');journal.append(ui.log);bottom.append(ui.player,journal);
        const foot=node('footer','pb-footer');ui.note=node('p');ui.note.setAttribute('role','status');ui.actions=node('div');foot.append(ui.note,ui.actions);panel.append(head,ui.arena,bottom,foot);document.body.append(panel);
        ui.affixInfo=node('dialog','pb-affix-info');ui.affixInfo.id='pb-affix-info';ui.affixInfo.setAttribute('aria-labelledby','pb-affix-title');ui.affixTitle=node('h2');ui.affixTitle.id='pb-affix-title';ui.affixTitle.tabIndex=-1;ui.affixTitle.setAttribute('autofocus','');ui.affixList=node('ul');ui.affixClose=button('返回戰鬥',()=>ui.affixInfo.close());ui.affixInfo.append(ui.affixTitle,node('p','pb-affix-legend','紅橘：攻擊　藍：防禦　綠：恢復　紫：特殊／混合'),ui.affixList,ui.affixClose);ui.affixInfo.addEventListener('keydown',e=>e.stopPropagation());panel.append(ui.affixInfo);
        panel.addEventListener('cancel',e=>e.preventDefault());
        for(const type of ['pointerdown','wheel','touchmove','keydown'])panel.addEventListener(type,e=>{if(countdown&&!e.repeat&&!ui.actions.contains(e.target))stopCountdown(true);},{passive:true,capture:true});
        panel.addEventListener('keydown',e=>{if(record()?.challenge?.kind==='tower')root.PixelTower.handleKey(e);});
    }
    // Build the closed dialog before the encounter competes with the first canvas upload.
    root.requestIdleCallback?.(()=>{
        if(!panel&&document.body){
            ensure();root.PixelPages?.prepareBattle?.();
            // Resolve the damage number's minus sign and heavy font before first contact.
            const sample=node('span','pb-damage','−1');
            sample.style.cssText='position:fixed;visibility:hidden;font:900 40px/1 var(--ui-sans)';
            sample.setAttribute('aria-hidden','true');
            // Tailwind rebuilds its sheet whenever it sees an unknown class name, even one
            // it has no rule for. Show it the battle's own names now, not on the first frame.
            const names=node('span','pixel-battle-active waiting-atb atb-auto atb-percent atb-actions atb-menu atb-animated atb-reveal '+
                'pb-zoom-background pb-introducing pb-intro-backdrop pb-intro-skip pb-vfx-canvas pb-affixes pb-live-status pb-status-tag '+
                'pb-status-more pb-combat-details pb-combat-group pb-combat-token pb-combat-more pb-token-list pb-token-name pb-token-count '+
                'pb-token-stacks pb-skill-icon pb-no-effects pb-pixel-monster pb-hp-loss enemy-skill-slot enemy-skill-icon enemy-skill-name '+
                'enemy-skill-cooldown is-hidden is-revealed is-cooling '+
                ['圖鑑','稱號','戰鬥','詞綴','元素','回復','職業'].map(type=>'log-type-'+type).join(' '));
            names.style.setProperty('display','none','important');sample.append(names);
            document.body.append(sample);
            requestAnimationFrame(()=>requestAnimationFrame(()=>sample.remove()));
        }
    });
    function show(){
        ensure();root.PixelWorld?.clearInput();root.PixelWorld?.closeDialog();
        if(viewport===null){const meta=document.querySelector('meta[name="viewport"]');viewport=meta.content;meta.content='width=device-width, initial-scale=1.0';}
        document.body.classList.add('pixel-battle-active');document.getElementById('app-root').inert=true;
        if(phase!=='combat'&&!panel.open)panel.showModal();
        ui.portrait.src=PixelCharacterArt.get(gameState.player.class).portrait;ui.playerName.textContent=`${gameState.player.name} · ${gameState.player.class}`;ui.playerClass.textContent=gameState.player.class;ui.floatingName.textContent=gameState.player.name;ui.floatingName.title=gameState.player.name;ui.playerLevel.textContent=`Lv.${gameState.player.level}`;
        ui.skills.replaceChildren();for(const id of gameState.player.skills||[]){const focus=gameState.player.sharedActiveCombat||{},skill=getManagedSkillSystem().getScaledSkill(id,getManagedSkillLevel(),focus.focusId===id?focus.focusRanks:0);const pill=node('span','',skill.name);pill.title=skill.description||skill.desc||'';ui.skills.append(pill);}
        delete ui.floatingHP.dataset.hp;
        ui.arena.querySelectorAll('.pb-hp-loss,.pb-damage').forEach(n=>n.remove());
        updatePlayer(gameState.player.hp,gameState.player.maxHp);
        ui.location.textContent=`仙途行旅 / ${region(regionId)?.name||'山野'} · 第 ${getBattleProgressValue(gameState.battleProgress)+1} 戰`;
        ui.enemyGauge.value=0;ui.playerGauge.value=0;ui.floatingGauge.value=0;panel.dataset.journal='closed';ui.logToggle.setAttribute('aria-expanded','false');
        root.PixelMusic?.refresh();
    }
    function hide(){
        if(ui.affixInfo.open)ui.affixInfo.close();
        root.PixelBattleVfx?.stop();
        panel.close();phase='closed';document.body.classList.remove('pixel-battle-active');
        if(viewport!==null){document.querySelector('meta[name="viewport"]').content=viewport;viewport=null;}
        document.getElementById('app-root').inert=!!root.PixelWorld?.active;root.PixelWorld?.clearInput();root.PixelWorld?.resetEncounters();root.PixelWorld?.requestEntry();
        document.getElementById('pw-canvas')?.focus({preventScroll:true});updateMapHUD();
        root.PixelMusic?.refresh();
    }
    function encounter(){
        if(phase!=='closed'||isBattleInProgress||isExploreEncounterPending||battleEndCallback||root.PixelLife?.active||root.PixelSlotsUI?.active||root.PixelJourney?.active)return false;
        const world=root.PixelWorld?.getSnapshot(),r=world?.active&&region(world.mapId),index=RegionWorldSystem.regions.indexOf(r);
        if(!r||world.menuOpen||!isRuntimeRegionUnlocked(index)||gameState.endlessMode?.active)return false;
        if(gameState.player.hp<=0)return false;
        // 體力耗盡＝疲憊：照常遇敵但不扣體力，獎勵減半（見 game.js 的 fieldFatigueMultiplier），paidAp 0 也讓每日勝場獎勵不計這一場。
        const fatigued=gameState.player.ap<1;
        regionId=r.id;
        root.PixelWorld.capturePosition();const rollback=JSON.stringify(gameState);root.PixelWorldBridge.stopIdle();preparing=true;
        try{
            if(gameState.region!==index)changeRegion(index,true);
            gameState.currentZodiacFloor=null;normalizeBattleProgressState();
            if(gameState.player.ap>=gameState.player.maxAp||!gameState.apRegenTime)gameState.apRegenTime=Date.now();
            if(!fatigued)gameState.player.ap--;
            // A pending main-story fight in this region keeps the original monster strength.
            const story=root.PixelStorySystem?.view(gameState),storyStep=story&&story.started&&!story.complete&&!story.locked?story.route.steps[story.step]:null;
            enemy=generateEnemy(REGIONS[index],RegionExpeditionSystem.isFinalBattle(gameState.battleProgress,index),!!storyStep?.battle&&storyStep.regionId===regionId);
            root.PixelGameDifficulty.applyEnemy(enemy,gameState.gameDifficulty);
            gameState.activeEncounter=createActiveEncounterSnapshot(enemy,{});
            if(!gameState.activeEncounter)throw new Error('敵人戰鬥資料無法保存。');
            gameState.pixelBattle={version:1,paidAp:fatigued?0:1,...(fatigued?{fatigued:true}:{}),phase:'combat',gameDifficulty:enemy.gameDifficulty,regionId,enemyId:enemy.catalogId,enemyName:enemy.name,origin:cloneEncounterValue(gameState.pixelWorld),rewards:[],logs:[]};
        }catch(e){gameState=JSON.parse(rollback);root.PixelWorld.clearInput();root.PixelWorld.message(e.message);return false;}
        finally{preparing=false;}
        if(!persistGameSnapshot({recordOfflineTime:true,silent:true})){gameState=JSON.parse(rollback);enemy=null;root.PixelWorld.clearInput();root.PixelWorld.message('存檔失敗，尚未開始戰鬥，也未扣除體力。請釋出儲存空間後重試。');return false;}
        root.playSound?.(enemy.isBoss||enemy.isSpecialBoss?'boss':'encounter');battle(enemy);if(fatigued)log('疲憊','體力耗盡，本場不扣體力，但歷練、靈石與掉落減半，也不計每日勝場獎勵。');return true;
    }
    function challenge(value,context,before){
        if(phase!=='closed'||isBattleInProgress)return false;
        root.PixelWorldBridge.stopIdle();root.PixelWorld.capturePosition();
        enemy=root.PixelGameDifficulty.applyEnemy(value,gameState.gameDifficulty);regionId=RegionWorldSystem.regions[gameState.region]?.id||RegionWorldSystem.regions[0].id;
        gameState.pixelBattle={version:1,paidAp:['dungeon','timeDungeon','fiveElement'].includes(context.kind)?context.apCost:0,phase:'combat',gameDifficulty:enemy.gameDifficulty,regionId,enemyName:enemy.name,origin:cloneEncounterValue(gameState.pixelWorld),rewards:[],logs:[],challenge:cloneEncounterValue(context)};
        gameState.activeEncounter=createActiveEncounterSnapshot(enemy,{});
        if(!gameState.activeEncounter||!persistGameSnapshot({recordOfflineTime:true,silent:true})){
            gameState=JSON.parse(before);enemy=null;return false;
        }
        root.PixelJourney.close();root.playSound?.(enemy.isBoss||enemy.isSpecialBoss?'boss':'encounter');battle(enemy);return true;
    }
    function begin(value,deferOpen=false){
        if(record()?.phase!=='combat')return;
        root.PixelAudio?.discard(settlementSound);settlementSound=null;
        enemy=value;regionId=record().regionId;phase='combat';lines=[];show();ui.title.textContent='山野交鋒';ui.status.textContent='自動戰鬥中';panel.dataset.phase='combat';ui.enemyCard.hidden=false;ui.figure.hidden=false;ui.outcome.hidden=true;
        if(ui.affixInfo.open)ui.affixInfo.close();
        ui.log.replaceChildren();showName(ui.enemyName,enemy);ui.enemyLevel.textContent=`Lv.${enemy.level}`;ui.rank.textContent=(enemy.isSpecialBoss?'特殊魔尊':enemy.isBoss?'區域魔尊':enemy.isElite?'精英妖王':'山野妖獸')+(enemy.powerScale?' · 強化 +'+enemy.powerScale+'%':'');
        root.PixelMonsterArt?.clear(ui);ui.arena.style.backgroundImage='';ui.figure.classList.remove('pb-dungeon-art','pb-time-art','pb-element-art');ui.enemyImage.style.left='';ui.enemyImage.style.top='';
        const art=RegionMonsterCatalog.getById(enemy.catalogId);ui.enemyImage.hidden=!art?.image;if(art?.image)ui.enemyImage.src=art.image;
        ui.enemyImage.alt=enemy.baseName||enemy.name;ui.figure.dataset.fallback=enemy.icon||'妖';
        ui.enemyHP.setAttribute('aria-label',`${enemy.baseName||enemy.name} 氣血`);updateEnemy(enemy.hp,enemy.maxHp||enemy.hp,false);
        ui.enemyDetails.textContent='';showChallenge();summarizeEnemyInfo();
        root.PixelMonsterArt?.apply(ui,enemy,record().challenge);
        root.PixelBattleBackgrounds?.apply(ui.arena,regionId,record().challenge);
        root.PixelBattleVfx?.start(ui.arena,gameState.player,enemy,[]);
        resumePremiumCombatClassMechanicVfx(gameState.player);
        ui.actions.replaceChildren(button(['dungeon','timeDungeon','fiveElement','tower'].includes(record().challenge?.kind)?'退出挑戰':record().challenge?'放棄試煉':'認輸回村',askSurrender));ui.note.textContent='自動出招中 · 戰鬥期間不能移動、切圖或切換角色。';
        if(deferOpen)return openCombat;
        openCombat();
    }
    // Let modal focus measure the final ATB layout only once.
    function openCombat(){
        // Install the toolbar and final arena layout before allocating the 2x canvas.
        root.PixelPages?.prepareBattle?.();
        if(!panel.open)panel.showModal();
        ui.actions.firstChild.focus({preventScroll:true});panel.scrollTop=0;
        root.PixelBattleVfx?.paintEntrance?.();
    }
    function challengeSystem(c){if(c.kind==='longform')return root.PixelLongform;return c.kind==='tower'?root.PixelTower:c.kind==='fiveElement'?root.PixelElements:c.kind==='timeDungeon'?root.PixelTimeDungeons:c.kind==='dungeon'?root.PixelDungeons:root.PixelCultivation;}
    function showDailyGold(r){
        if(r.dailyGold)ui.outcome.append(node('p','','靈石已含每日勝場獎勵 +'+r.dailyGold+'。'));
        if(r.dailyExp)ui.outcome.append(node('p','','歷練已含每日勝場獎勵 +'+r.dailyExp+'。'));
    }
    function renderElementResult(){
        const r=record(),c=r.challenge,f=root.PixelElements.floors(c.realmId).find(f=>f.constellationId===c.constellationId&&f.floorIndex===c.floorIndex);phase='result';panel.dataset.phase='result';panel.dataset.outcome=r.outcome;ui.enemyCard.hidden=true;ui.figure.hidden=true;ui.outcome.hidden=false;ui.title.textContent=r.outcome==='victory'?'五行試煉告捷':'暫退秘境';ui.status.textContent='挑戰結束';ui.location.textContent=`仙途行旅 / ${f.floor.name}`;
        ui.outcome.replaceChildren(namedText(node('small','pb-eyebrow'),plain(r.enemyName),enemy),node('h2','',r.outcome==='victory'?'通關所得':'重整行裝'));
        if(r.outcome==='victory')ui.outcome.append(root.PixelElements.rewardList(r.rewards),node('p','','已保存本層通關及妖獸收錄。連勝加賞、旅伴掉落與其他原效果詳見戰鬥紀錄；無首通加賞。'));
        else ui.outcome.append(node('p','',r.challengeResult?.refunded ? `已退還 ${r.challengeResult.refunded} 體力，恢復一成氣血，野外進度不受影響。` : '依五行戰敗規則恢復一成氣血，野外進度不受影響；入場體力不退還。'));
        ui.note.textContent=saved?'結算已保存，返回不會再次發獎。':'結算尚未寫入存檔，請重試保存；成功前不可離開。';
        showDailyGold(r);
        ui.actions.replaceChildren(button(saved?'返回五行秘境':'重試保存',()=>{if(!saved){saveResult();renderElementResult();}else complete();},'pb-primary'));ui.actions.firstChild.focus();startCountdown();updatePlayer(gameState.player.hp,gameState.player.maxHp);
    }
    function renderTimeResult(){
        const r=record(),result=r.challengeResult;phase='result';panel.dataset.phase='result';panel.dataset.outcome=r.outcome;ui.enemyCard.hidden=true;ui.figure.hidden=true;ui.outcome.hidden=false;ui.title.textContent=r.outcome==='victory'?'秘境告捷':'暫別秘境';ui.status.textContent='秘境結束';ui.location.textContent=`仙途行旅 / ${r.challenge.dungeonId}時 · ${TIME_CYCLE_DUNGEONS[r.challenge.dungeonId].name}`;
        ui.outcome.replaceChildren(namedText(node('small','pb-eyebrow'),plain(r.enemyName),enemy),node('h2','',r.outcome==='victory'?'通關所得':'重整行裝'));
        if(result.rewards){ui.outcome.append(root.PixelTimeDungeons.rewards(result.rewards),node('p','','今日通關次數 +1。裝備依自動整備設定處理；修為依原修行加成與境界容量計入。'));if(result.held)ui.outcome.append(node('p','',`${result.held} 件裝備已保留，整理行囊後回秘境頁收取。`));}
        else ui.outcome.append(node('p','',`已退還 ${result.refunded} 體力，不增加每日次數、不重置野外進度。氣血歸零，請先休息或補給。`));
        ui.note.textContent=saved?'結算已保存，返回不會再次發獎。':'結算尚未寫入存檔，請重試保存；成功前不可離開。';
        showDailyGold(r);
        ui.actions.replaceChildren(button(saved?'返回時辰秘境':'重試保存',()=>{if(!saved){saveResult();renderTimeResult();}else complete();},'pb-primary'));ui.actions.firstChild.focus();startCountdown();updatePlayer(gameState.player.hp,gameState.player.maxHp);
    }
    function summarizeEnemyInfo(){
        const text=ui.rank.textContent;if(text.length>40||text.split(' · ').length>2){ui.enemyDetails.textContent=text;ui.rank.textContent=text.split(' · ')[0];}ui.rank.title=ui.enemyDetails.textContent||text;
    }
    function showChallenge(){
        const c=record().challenge;if(!c)return;
        if(c.kind==='tower'){root.PixelTower.decorateBattle(ui,c);root.PixelBattleBackgrounds?.apply(ui.arena,regionId,c);summarizeEnemyInfo();return;}
        if(c.kind==='fiveElement'){root.PixelElements.decorateBattle(ui,c);return;}
        if(c.kind==='dungeon'){root.PixelDungeons.decorateBattle(ui,c);return;}
        if(c.kind==='timeDungeon'){root.PixelTimeDungeons.decorateBattle(ui,c);return;}
        if(c.kind==='longform'){ui.title.textContent='續作劇情交鋒';ui.location.textContent='仙途行旅 / 續作調查現場';return;}
        ui.title.textContent=c.kind==='heart'?'心魔試煉':'破境渡劫';ui.location.textContent='仙途行旅 / 修行試煉';ui.rank.textContent='修行試煉 · Lv.'+enemy.level;ui.enemyImage.src=root.PixelCultivation.challengeArt(c);ui.enemyImage.hidden=false;
    }
    function renderDungeonResult(){
        const r=record(),result=r.challengeResult;phase='result';panel.dataset.phase='result';panel.dataset.outcome=r.outcome;
        ui.enemyCard.hidden=true;ui.figure.hidden=true;ui.outcome.hidden=false;ui.title.textContent=r.outcome==='victory'?'試煉告捷':'重整行裝';ui.status.textContent='副本結束';
        ui.location.textContent='仙途行旅 / '+DUNGEONS_DATA[r.challenge.dungeonId].name+' · '+DUNGEONS_DATA[r.challenge.dungeonId].difficulties[r.challenge.difficulty].name;
        ui.outcome.replaceChildren(namedText(node('small','pb-eyebrow'),plain(r.enemyName),enemy),node('h2','',r.outcome==='victory'?(result.isFirstClear?'首次通關':'再次凱旋'):'此番暫退'));
        if(result.rewards){ui.outcome.append(node('p','',`用時 ${result.battleTime} 秒 · 今日通關次數 +1`),root.PixelDungeons.rewardList(result.rewards));if(result.held)ui.outcome.append(node('p','',`${result.held} 件裝備已保留，整理行囊後可在副本頁收取。`));ui.outcome.append(node('p','','裝備依自動整備設定穿戴、入袋或分解；以上為本次獲得紀錄。'));}
        else ui.outcome.append(node('p','',`已退還 ${result.refunded} 體力，不增加每日次數、不重置野外進度。氣血歸零，請回村休息或使用藥品。`));
        ui.note.textContent=saved?'結算已保存；返回副本頁可再次準備，不會重發獎勵。':'結算尚未寫入存檔，請重試保存；保存前不可離開。';
        showDailyGold(r);
        ui.actions.replaceChildren(button(saved?'返回副本頁':'重試保存',()=>{if(!saved){saveResult();renderDungeonResult();}else complete();},'pb-primary'));ui.actions.firstChild.focus();startCountdown();updatePlayer(gameState.player.hp,gameState.player.maxHp);
    }
    function askSurrender(){if(phase!=='combat')return;const refund=record().challenge?.kind==='fiveElement'&&root.ClassTalentSystems?.refund(gameState,record().challenge.apCost);ui.note.textContent=record().challenge?.kind==='longform'?'退出保留已保存的調查與證物，恢復少量氣血，可稍後重試。':record().challenge?.kind==='tower'?'退出按登塔戰敗結算：結束本次挑戰、恢復滿血，不退體力，今日不能再次進入。':record().challenge?.kind==='fiveElement'?`退出按原五行戰敗規則結算：${refund?'退還 '+refund+' 體力':'不退還體力'}，恢復一成氣血，不重置野外進度。`:['dungeon','timeDungeon'].includes(record().challenge?.kind)?'退出按副本戰敗結算：氣血歸零，退還入場體力，不增加每日次數、不重置野外進度。':record().challenge?'放棄按試煉戰敗結算：氣血歸零，損失修為，不重置區域進度。':'認輸會按戰敗規則結算：恢復少量氣血、區域進度重置並返回青禾村。';ui.actions.replaceChildren(button('繼續戰鬥',()=>{showChallenge();ui.actions.replaceChildren(button(['dungeon','timeDungeon','fiveElement','tower'].includes(record().challenge?.kind)?'退出挑戰':record().challenge?'放棄試煉':'認輸回村',askSurrender));ui.note.textContent=root.PixelATB?.active?'繼續戰鬥':'自動戰鬥持續進行中。';}),button('確認認輸',()=>{if(phase==='combat')surrenderBattle();}));}
    function showLoss(bar,target,previous,hp,max,source){
        if(phase!=='combat'||!(previous>hp))return;
        const color=root.PixelConditionVfx?.damageColor(target,source)||'#fff1c9';
        const still=root.PixelSettings?.reducedMotion()??matchMedia('(prefers-reduced-motion: reduce)').matches;
        const segment=node('span','pb-hp-loss');
        segment.style.background=color;
        segment.style.right=Math.max(0,100-previous/max*100)+'%';
        segment.style.width=Math.max(0,(Math.min(max,previous)-hp)/max*100)+'%';
        bar.parentNode.append(segment);
        const number=node('span','pb-damage','−'+(previous-hp).toLocaleString('en-US'));
        number.dataset.target=target;number.style.color=color;
        // 一次打掉兩成以上氣血的重擊再放大一級。
        if((previous-hp)/max>=.2)number.dataset.heavy='true';
        const active=ui.arena.querySelectorAll('.pb-damage[data-target="'+target+'"]');
        if(active.length>=3)active[0].remove();
        const lane=Number(bar.dataset.lane||0);
        bar.dataset.lane=String((lane+1)%3);
        number.style.marginTop=(lane-1)*1.12+'em';
        ui.arena.append(number);
        const fade=(n,frames,ms)=>{
            const animation=n.animate(frames,{duration:ms});
            animation.onfinish=animation.oncancel=()=>n.remove();
        };
        fade(segment,[{opacity:1,offset:.35},{opacity:0}],650);
        const shift=still?0:root.innerHeight<=500?12:32;
        // 先放大彈出，再停留、上飄淡出；減少動態時只停留後淡出。
        const at=(y,scale)=>'translate(-50%,'+y+'px) scale('+(still?1:scale)+')';
        fade(number,[{opacity:1,transform:at(0,1.45)},{opacity:1,transform:at(0,1),offset:.13},{opacity:1,transform:at(-shift*.3,1),offset:.7},
            {opacity:0,transform:at(-shift,1)}],1200);
    }
    function updateEnemy(hp,max,animate=true,source){
        if(!panel||phase!=='combat')return;const previous=Number(ui.enemyHP.dataset.hp);hp=Math.max(0,Math.floor(hp));max=Math.max(1,Math.floor(max));
        if(animate&&previous===hp&&ui.enemyMax===max)return;
        ui.enemyMax=max;
        ui.enemyHP.dataset.hp=hp;ui.enemyHP.value=hp/max*100;ui.enemyCard.dataset.danger=String(hp/max<=.25);ui.enemyText.textContent=`${hp/max<=.25?'危急':'氣血'} ${hp.toLocaleString('en-US')} / ${max.toLocaleString('en-US')}`;
        if(animate)showLoss(ui.enemyHP,1,previous,hp,max,source);
    }
    function updatePlayer(hp,max,source){
        if(phase!=='combat')updateMapHUD();
        if(!panel||phase==='closed')return;
        const p=gameState.player,runtime=p.classCombat,limit=runtime?.ultimateLimit||12,gauge=Math.max(0,Math.min(limit,Math.floor(Number(runtime?.ultimateGauge)||0)));
        // Several commands in one hit report the same HP. Do not rebuild unchanged text nodes.
        const key=[hp,max,p.ap,p.maxAp,p.class,gauge,limit,!!runtime?.ultimateReady].join('/');
        if(phase==='combat'&&ui.playerKey===key&&ui.floatingHP.dataset.hp!==undefined)return;
        ui.playerKey=key;
        ui.playerHP.value=Math.max(0,hp)/Math.max(1,max)*100;ui.playerText.textContent=`氣血 ${Math.max(0,Math.floor(hp))} / ${Math.floor(max)}　體力 ${Math.floor(gameState.player.ap)} / ${gameState.player.maxAp}`;
        if(phase==='combat'){
            const current=Math.max(0,Math.floor(hp));
            showLoss(ui.floatingHP,0,Number(ui.floatingHP.dataset.hp),current,Math.max(1,max),source);
            ui.floatingHP.dataset.hp=current;
        }
        ui.floatingHP.value=ui.playerHP.value;ui.playerCard.dataset.danger=String(ui.playerHP.value<=25);ui.floatingText.textContent=`${ui.playerHP.value<=25?'危急':'氣血'} ${Math.max(0,Math.floor(hp)).toLocaleString('en-US')} / ${Math.max(1,Math.floor(max)).toLocaleString('en-US')}`;

        ui.charge.textContent=`${ClassUltimateSystem.catalog[gameState.player.class]?.ultimate?.name||'職業絕招'} · ${runtime?.ultimateReady?'絕招就緒':gauge+' / '+limit}`;
    }
    function gauges(player,foe){if(phase==='combat'){ui.playerGauge.value=player;ui.floatingGauge.value=player;ui.enemyGauge.value=foe;}}
    function stageEnemies(foes){
        if(!panel)return;ui.arena.dataset.foes=String(foes.length);ui.arena.dataset.affixes=String(foes.some(foe=>foe.affixes?.length));ui.arena.querySelectorAll('.pb-extra-hud').forEach(card=>card.remove());
        ui.enemyCard.querySelector('.pb-affixes')?.remove();ui.enemyCard.querySelector('.pb-identity').after(affixTags(foes[0]||{}));
        foes.slice(1).forEach((foe,index)=>{const card=node('section','pb-floating-card pb-extra-hud');card.dataset.foeIndex=String(index+1);const identity=node('div','pb-identity'),name=node('h2'),level=node('span','pb-level',`Lv.${foe.level||1}`);showName(name,foe);identity.append(name,level);const hp=Math.max(0,Math.floor(foe.hp||0)),max=Math.max(1,Math.floor(foe.maxHp||foe.hp||1)),bar=node('progress','pb-enemy-hp');bar.max=100;bar.value=hp/max*100;bar.setAttribute('aria-label',name.textContent+' 氣血');card.dataset.danger=String(bar.value<=25);card.append(identity,node('span','pb-hp-text',`${bar.value<=25?'危急':'氣血'} ${hp.toLocaleString('en-US')} / ${max.toLocaleString('en-US')}`),bar);ui.arena.append(card);});
        ui.arena.querySelectorAll('.pb-extra-hud').forEach((card,index)=>card.querySelector('.pb-identity').after(affixTags(foes[index+1])));
        root.PixelBattleStatusUI?.start(ui.arena,gameState.player,foes);
    }
    function refreshStatus(value,context){if(phase==='combat')root.PixelBattleStatusUI?.refresh(gameState.player,value||enemy,context);}
    function log(type,message){
        if(!panel||!['combat','result'].includes(phase))return;
        const content=plain(message);
        if(phase==='combat'&&['生肖','隨從'].includes(type))root.PixelBattleVfx?.companion(getActiveCompanion(),content);
        const li=logItem(`${type} · ${content}`,enemy);lines.push(li.textContent);if(lines.length>80)lines.shift();
        ui.log.append(li);while(ui.log.childElementCount>80)ui.log.firstChild.remove();
        if(phase!=='combat'||panel.dataset.journal==='open')ui.log.scrollTop=ui.log.scrollHeight;
    }
    function loot(rewards,onContinue){if(!settling)return false;record().rewards=cloneEncounterValue(rewards,[]);onContinue?.();return true;}
    function saveResult(){
        saved=persistGameSnapshot({recordOfflineTime:true,silent:true});
        if(saved&&settlementSound){root.PixelAudio?.release(settlementSound,record().outcome==='victory'?'victory':'defeat');settlementSound=null;}
        return saved;
    }
    function finish(outcome,value,stats){
        if(phase!=='combat'||record()?.phase!=='combat')return false;
        if(ui.affixInfo.open)ui.affixInfo.close();
        const ending=outcome==='victory'&&root.PixelBattleVfx?.ending;
        if(!ending)root.PixelBattleVfx?.stop();
        // Defer the original settlement's intermediate saves, then commit rewards and receipt together.
        settling=true;phase='result';record().phase='result';record().outcome=outcome;
        // 野外戰敗／認輸回村後步行；副本與試煉只是暫停騎乘，回到戶外照舊。
        if(outcome !== 'victory' && !record().challenge && gameState.pixelMounts) gameState.pixelMounts.riding = false;
        try{settlementSound=captureSound(()=>{if(record().challenge){record().challengeResult=challengeSystem(record().challenge).settle(outcome,record().challenge,value,stats);}else if(outcome==='victory'){victory(value,stats);root.PixelStory?.victory(record());root.PixelMounts?.victory(gameState,record());}else{defeat();root.PixelWorld?.returnToVillage();}});}
        finally{settling=false;}
        if(battleEndCallback){const done=battleEndCallback;battleEndCallback=null;done();}
        root.PixelStory?.refreshTracker();record().logs=lines.slice(-40);root.PixelActivity?.battle(record());saveResult();
        if(ending){
            const receipt=record();
            root.PixelBattleVfx.playVictory(()=>{
                if(phase==='result'&&record()===receipt)renderResult();
            },receipt.rewards);
        }else renderResult();
        return true;
    }
    // 結算倒數：停手 5 秒就自動返回；點按、捲動或按鍵表示還在看，便停下來等玩家自己返回。
    let countdown=0;
    function stopCountdown(byPlayer){
        if(!countdown)return;clearInterval(countdown);countdown=0;
        ui.actions.querySelector('.pb-countdown')?.remove();
        if(byPlayer)ui.note.textContent='已停止自動返回，看完再按按鈕即可。';
    }
    function startCountdown(){
        clearInterval(countdown);countdown=0;
        const r=record(),target=ui.actions.firstChild;
        // 登塔途中要選增益或決定是否續戰，不能替玩家決定；只有已結束的才倒數。
        if(phase!=='result'||!saved||!target||r?.challenge?.kind==='tower'&&!r.challengeResult?.exited)return;
        let left=5;const label=node('span','pb-countdown',`(${left})`);label.setAttribute('aria-hidden','true');target.append(label);
        // 主題樣式會把按鈕內的文字改成淺色，倒數要跟按鈕文字一樣看得清楚。
        label.style.setProperty('color',getComputedStyle(target).color,'important');
        countdown=setInterval(()=>{
            if(phase!=='result'||record()!==r||!label.isConnected){clearInterval(countdown);countdown=0;return;}
            if(document.hidden)return;
            if(--left>0){label.textContent=`(${left})`;return;}
            clearInterval(countdown);countdown=0;target.click();
        },1000);
    }
    function rewardArt(reward){if(reward.item)return PixelUIArt.itemPath(reward.item);const name=reward.name||'';return name==='歷練'?'assets/ui-icons/cultivation.png':PixelUIArt.resourcePath(name==='靈石'?'gold':name==='裝備碎片'?'shards':name.endsWith('卡牌碎片')?'cardShard':'');}
    function renderResult(){
        root.PixelMusic?.refresh();
        const r=record();if(r.challenge){if(r.challenge.kind==='tower')renderTowerResult();else if(r.challenge.kind==='fiveElement')renderElementResult();else if(r.challenge.kind==='timeDungeon')renderTimeResult();else if(r.challenge.kind==='dungeon')renderDungeonResult();else renderChallengeResult();return;}phase='result';panel.dataset.phase='result';panel.dataset.outcome=r.outcome;ui.enemyCard.hidden=true;ui.figure.hidden=true;ui.outcome.hidden=false;ui.title.textContent=r.outcome==='victory'?'此戰告捷':'重整旗鼓';ui.status.textContent='交戰結束';
        ui.outcome.replaceChildren(namedText(node('small','pb-eyebrow'),plain(r.enemyName),enemy),node('h2','',r.outcome==='victory'?'山路又向前了一步。':'先活下來，再走下一程。'));
        const rewards=node('div','pb-rewards');for(const reward of r.rewards||[]){const card=PixelUIArt.rewardTone(node('div','pb-reward'),reward.name,reward.rarity||reward.item?.rarity?(reward.type==='card'?getCardRarityColor:getEquipmentRarityColor)(reward.rarity||reward.item.rarity):'');const art=rewardArt(reward);if(art)card.append(PixelUIArt.icon(art,'物'));card.append(node('strong','',`${reward.name||reward.item?.name||'戰利品'}${reward.amount?` ×${reward.amount}`:''}`));if(reward.rarityLabel)card.append(node('small','',reward.rarityLabel));if(reward.note)card.append(node('small','',reward.note));rewards.append(card);}ui.outcome.append(rewards);
        if(r.outcome!=='victory')ui.outcome.append(node('p','','已依原戰敗規則恢復少量氣血，區域戰鬥進度歸零。返回青禾村後，可到藥鋪補給。'));
        ui.note.textContent=saved?'結算已保存；返回地圖不會再次發獎。':'結算尚未寫入存檔。請重試保存，成功前不會離開此頁。';
        ui.actions.replaceChildren(button(saved?(r.outcome==='victory'?'返回原地':'返回青禾村'):'重試保存',()=>{if(!saved){saveResult();renderResult();}else complete();},'pb-primary'));ui.actions.firstChild.focus();startCountdown();updatePlayer(gameState.player.hp,gameState.player.maxHp);
    }
    function renderChallengeResult(){
        const r=record(),result=r.challengeResult;phase='result';panel.dataset.phase='result';panel.dataset.outcome=r.outcome;
        ui.enemyCard.hidden=true;ui.figure.hidden=true;ui.outcome.hidden=false;ui.title.textContent=result.title;ui.status.textContent=r.challenge.kind==='longform'?'交鋒結束':'試煉結束';
        ui.outcome.replaceChildren(namedText(node('small','pb-eyebrow'),plain(r.enemyName),enemy),node('h2','',result.title),node('p','',result.message));
        if(r.challenge.kind==='longform'){
            const rewards=node('div','pb-rewards');for(const reward of r.rewards||[]){const card=PixelUIArt.rewardTone(node('div','pb-reward'),reward.name,reward.rarity||reward.item?.rarity?(reward.type==='card'?getCardRarityColor:getEquipmentRarityColor)(reward.rarity||reward.item.rarity):'');const art=rewardArt(reward);if(art)card.append(PixelUIArt.icon(art,'物'));card.append(node('strong','',`${reward.name||reward.item?.name||'戰利品'}${reward.amount?` ×${reward.amount}`:''}`));if(reward.note)card.append(node('small','',reward.note));rewards.append(card);}ui.outcome.append(rewards);
        }
        ui.note.textContent=saved?(r.challenge.kind==='longform'?'結算已保存；返回續作不會再次推進。':'結算已保存；確認後返回修行頁，不會再次結算。'):'結算尚未寫入存檔，請重試保存；保存前不可離開。';
        ui.actions.replaceChildren(button(saved?(r.challenge.kind==='longform'?'返回續作記事':'返回修行頁'):'重試保存',()=>{if(!saved){saveResult();renderChallengeResult();}else complete();},'pb-primary'));ui.actions.firstChild.focus();startCountdown();updatePlayer(gameState.player.hp,gameState.player.maxHp);
    }
    function complete(){
        if(phase!=='result'||!saved)return;
        const receipt=record();gameState.pixelBattle=null;
        if(!persistGameSnapshot({recordOfflineTime:true,silent:true})){gameState.pixelBattle=receipt;saved=false;renderResult();return;}
        hide();root.PixelActivity?.resume();
        const page={tower:'tower',fiveElement:'elements',timeDungeon:'timeDungeons',dungeon:'dungeons',longform:'longform'}[receipt.challenge?.kind]||(receipt.challenge?'cultivation':null);
        const resume=()=>{if(receipt.challenge?.kind==='tower')root.PixelTower.open();else if(receipt.challenge?.kind==='fiveElement')root.PixelElements.open(receipt.challenge.realmId,root.PixelElements.floors(receipt.challenge.realmId).find(f=>f.constellationId===receipt.challenge.constellationId&&f.floorIndex===receipt.challenge.floorIndex).floor.floor);else if(receipt.challenge?.kind==='timeDungeon')root.PixelTimeDungeons.open(receipt.challenge.dungeonId);else if(receipt.challenge?.kind==='dungeon')root.PixelDungeons.open(receipt.challenge.dungeonId,receipt.challenge.difficulty);else if(receipt.challenge?.kind==='longform')root.PixelLongform.openQuest(receipt.challenge.questId);else if(receipt.challenge)root.PixelJourney.open('cultivation');};
        if(page&&root.PixelServiceAccess)root.PixelServiceAccess.withContinuation(page,resume);else resume();
    }
    function restore(){
        root.PixelAudio?.discard(settlementSound);settlementSound=null;
        const legacy=!record()&&root.PixelTower?.migrateLegacy();const r=record();if(!r||r.version!==1||!region(r.regionId))return false;
        if(r.challenge&&(!challengeSystem(r.challenge).validChallenge(r.challenge)||(r.phase==='result'&&!r.challengeResult))){gameState.pixelBattle=null;clearActiveEncounter();return false;}
        regionId=r.regionId;
        if(r.phase==='result'){
            clearActiveEncounter();phase='result';show();lines=Array.isArray(r.logs)?r.logs.slice():[];ui.log.replaceChildren(...lines.map(t=>logItem(t,null)));saved=!legacy||persistGameSnapshot({recordOfflineTime:true,silent:true});renderResult();return true;
        }
        if(r.phase==='combat'&&normalizeActiveEncounter(gameState.activeEncounter)){
            if(r.challenge?.kind==='fiveElement')root.PixelElements.prepareContext(r.challenge);resumeActiveEncounter();return true;
        }
        gameState.pixelBattle=null;clearActiveEncounter();return false;
    }
    function renderTowerResult(){
        phase='result';panel.dataset.phase='result';panel.dataset.outcome=record().outcome;root.PixelTower.decorateBattle(ui,record().challenge);ui.enemyCard.hidden=true;ui.figure.hidden=true;ui.outcome.hidden=false;root.PixelTower.renderResult(ui,{saved,retry:()=>{saveResult();renderTowerResult();},refresh:renderTowerResult});startCountdown();updatePlayer(gameState.player.hp,gameState.player.maxHp);
    }
    function nextTower(value,context,before){
        if(phase!=='result'||!saved||record()?.challenge?.kind!=='tower')return false;phase='closed';const ok=challenge(value,context,before);if(!ok){phase='result';renderTowerResult();}return ok;
    }
    function updateMapHUD(){
        const hp=document.getElementById('pw-hp'),ap=document.getElementById('pw-ap'),name=document.getElementById('pw-player-name');if(!hp||!gameState.player.class)return;
        hp.textContent=`${Math.max(0,Math.floor(gameState.player.hp))} / ${gameState.player.maxHp}`;ap.textContent=`${Math.floor(gameState.player.ap)} / ${gameState.player.maxAp}`;name.textContent=`${gameState.player.name} · Lv.${gameState.player.level}`;
        // 野外體力耗盡時，區域標籤改寫疲憊規則（遇敵不扣體力、獎勵減半）。
        const safety=document.getElementById('pw-safety'),fieldMap=root.PixelWorld?.getSnapshot?.();if(safety&&fieldMap?.active&&region(fieldMap.mapId))safety.textContent=gameState.player.ap<1?'戰鬥區 · 疲憊減半':'戰鬥區 · 每戰 1 體力';
        // 體力未滿時顯示下一點的倒數（每 120 秒回 1 點，與 checkAndRecoverResources 一致）；桌機接在「體力」標籤後，手機放在名字列右端。
        // 體力已滿時改顯示餘力存量（滿了之後的回復存在餘力，體力低於上限時自動補回）。
        const apInterval=typeof getApRegenInterval==='function'?getApRegenInterval():120000,apReserve=Math.floor(Number(gameState.apReserve)||0);
        const apLeft=gameState.player.ap<gameState.player.maxAp?Math.max(0,apInterval-(Date.now()-(gameState.apRegenTime||Date.now()))):-1,apTimer=apLeft<0?(apReserve>0?`餘${apReserve}`:''):`${Math.floor(apLeft/60000)}:${String(Math.floor(apLeft%60000/1000)).padStart(2,'0')}`;
        for(const node of [ap.parentElement.querySelector('span'),ap.closest('.pw-vitals')]){if(!node)continue;if(apTimer)node.dataset.apTimer=apTimer;else delete node.dataset.apTimer;}
        ap.parentElement.title=apLeft>=0?`下一點體力 ${apTimer}`:apReserve>0?`餘力 ${apReserve} / 100：體力低於上限時自動補回`:'';
        const label=document.querySelector('.pw-traveller-label');if(label)label.textContent=root.PixelHonors?.primaryName()||'行旅之人';
        document.getElementById('pw-hp-bar').value=gameState.player.hp/Math.max(1,gameState.player.maxHp)*100;
        document.getElementById('pw-ap-bar').value=gameState.player.ap/Math.max(1,gameState.player.maxAp)*100;
        const exp=document.getElementById('pw-exp-bar');exp.max=Math.max(1,gameState.player.expToNext);exp.value=Math.max(0,gameState.player.exp);
        document.getElementById('pw-exp').textContent=`${Math.floor(gameState.player.exp)} / ${gameState.player.expToNext}`;
        const img=document.getElementById('pw-portrait');
        if(!img.dataset.wardrobe){
            const src=PixelCharacterArt.get(gameState.player.class).creationPortrait;
            if(img.getAttribute('src')!==src)img.src=src;
        }
    }
    root.PixelBattle={get controls(){return phase==='combat'?ui:null;},nextTower,refreshTower:()=>{if(phase==='result')renderTowerResult();},completeTower:complete,encounter,challenge,begin,finish,loot,log,updateEnemy,updatePlayer,gauges,stageEnemies,refreshStatus,restore,updateMapHUD,
        get regionBoss(){return phase==='combat'&&!record()?.challenge&&!!(enemy?.isBoss||enemy?.isSpecialBoss);},
        get active(){return phase!=='closed';},get deferring(){return preparing||settling;},get phase(){return phase;}};
})(window);
