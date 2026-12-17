(function(root){
    'use strict';
    const actors=['player','enemy'];
    let current=null;
    function normalize(saved={}){
        const used=actors.includes(saved.used)?saved.used:null;
        return {version:1,round:Math.max(1,Math.floor(Number(saved.round)||1)),used,
            ready:saved.ready===true,auto:saved.auto===true,guard:saved.guard===true,
            regen:Object.fromEntries(Object.entries(saved.regen||{}).filter(([,v])=>Number.isFinite(v)&&v>=0))};
    }
    function button(label,click){
        const b=document.createElement('button');
        b.type='button';b.textContent=label;b.onclick=click;return b;
    }
    const actions=[
        ['attack','普攻','equipment/dawn-swordmaster-weapon.webp'],
        ['skill','技能',null],
        ['ultimate','絕招','cards/sword_ten_thousand.webp'],
        ['guard','防禦','equipment/shields/clearwind-ward-shield.webp'],
        ['potion','用藥','items/consumables/hp-large.png']
    ];
    const iconPath=(src,first)=>src?'assets/'+src:root.PixelBirthSkillArt.get(first||'wu-xing-lun-zhuan');
    // Keep the decoded command icons available for the first full-size dialog paint.
    const icons=new Map();
    function commandIcon(src){
        if(!icons.has(src)){
            const img=new Image();img.alt='';img.src=src;
            icons.set(src,img);
            img.decode?.().catch(()=>icons.delete(src));
        }
        return icons.get(src);
    }
    root.requestIdleCallback?.(()=>{
        for(const [,,src] of actions)if(src)commandIcon(iconPath(src));
    });
    function start({clock,bars,enemy,player,potion,ultimateContext,save,regen,resuming}){
        const ui=root.PixelBattle.controls,panel=ui.arena.closest('dialog');
        const shared=root.SharedSkillSystem,classes=root.ClassUltimateSystem;
        const classId=root.PixelBattleCharacterArt?.get(player.class)?.id;
        const attackSound=classId?'attack_'+classId:'attack';
        const nav=document.createElement('nav'),menu=document.createElement('dialog');
        nav.className='atb-actions';nav.setAttribute('aria-label','戰鬥指令');
        menu.className='atb-menu';
        menu.addEventListener('keydown',e=>e.stopPropagation());
        panel.classList.add('waiting-atb');
        panel.append(nav,menu);
        const auto=button('',()=>{
            if(ui.actions.childElementCount!==1)return;
            clock.auto=!clock.auto;paint();
            if(clock.auto&&phase==='choose')chooseAuto();
            retrySave();
        });
        auto.className='atb-auto';ui.status.after(auto);
        const labels=[ui.floatingGauge,ui.enemyGauge].map(el=>{
            const label=document.createElement('span');label.className='atb-percent';el.before(label);return label;
        });
        const buttons={};
        for(const [id,name,src] of actions){
            const b=button('',()=>id==='skill'||id==='potion'?openMenu(id):commit(id));
            const path=iconPath(src,player.sharedActiveCombat?.selected?.[0]);
            const icon=src?commandIcon(path).cloneNode():new Image();
            if(!src){icon.alt='';icon.src=path;}
            const title=document.createElement('span');title.textContent=name;title.append(document.createElement('small'));

            const key=String(nav.childElementCount+1);
            const hint=document.createElement('kbd');
            hint.textContent=key;hint.setAttribute('aria-hidden','true');
            b.setAttribute('aria-keyshortcuts',key);
            b.append(icon,title,hint);b.dataset.command=id;nav.append(b);buttons[id]=b;
        }
        function commandKey(event){
            if(event.defaultPrevented||event.repeat||event.isComposing||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
            if(phase!=='choose'||paused||clock.auto||menu.open||ui.actions.childElementCount!==1||!panel.open)return;
            if(!/^[1-5]$/.test(event.key)||event.target.closest('input,textarea,select,[contenteditable],dialog')!==panel)return;
            const command=nav.children[Number(event.key)-1];
            if(!command.disabled){
                event.preventDefault();
                event.stopPropagation();
                command.click();
            }
        }
        let phase='fill',actor=null,move=null,age=0,paused=false,reveal=null;
        let lastStep=0,visualStep=0;
        let intro=null,skip;
        function clearIntro(){
            intro?.zoom?.cancel();intro?.backdrop.remove();skip?.remove();skip=null;intro=null;
            ui.arena.classList.remove('pb-introducing','pb-zoom-background');
        }
        function finishIntro(){
            if(!intro)return;
            clearIntro();phase='fill';paint();
        }
        // Sample between 50 ms simulation steps. Only tick() can cross contact
        // or resolve an action. Keep the same hit stop and critical slow motion.
        function sample(time){
            if(intro)return {age:intro.elapsed+(paused||!intro.started?0:Math.max(0,Math.min(time-lastStep,50)))};
            if(!move)return {age};
            if(!paused)visualStep=Math.max(visualStep,Math.min(time-lastStep,50));
            const dt=visualStep;
            if(move.impactMs!==undefined){
                const impactMs=move.impactMs+dt;
                return {impactMs,age:move.contact+impactAge(impactMs,move.critical)};
            }
            return {age:move.resolved?age+dt:Math.min(age+dt,move.contact-.001)};
        }
        let finisher=null;
        function checkPhase(){
            if(finisher)return;
            const resumed=enemy.skillRuntime?.skillIds.includes(enemy.catalogId+'-awakened');
            finisher=root.MonsterSkillSystem?.awakenBoss?.(enemy);
            if(!finisher)return;
            ui.rank.textContent='二階狂暴 · 速度 +20%';
            if(!resumed)root.playSound?.('boss_phase');
            if(!resumed)root.PixelBattle.log('狂暴',enemy.baseName+' 進入二階，速度提高 20%，解鎖「'+finisher.name+'」。');
        }
        const conditions={
            'hui-chun-shu':'氣血需低於 65%', 'ni-ming-jue':'氣血需低於 25%',
            'qing-xin-jue':'自身需有負面狀態', 'jie-shi-fan-ji':'需有最近承傷'
        };
        function skills(){
            const active=player.sharedActiveCombat;
            return (active?.selected||[]).map(id=>{
                const skill=shared.getScaledSkill(id,player.level);
                const cd=active.cooldowns[id]||0;
                const reason=cd?'冷卻 '+cd+' 次':shared.isActiveSkillEligible(id,{player,enemy})?'':conditions[id]||'條件未滿';
                return {skill,reason};
            });
        }
        function ultimate(){return player.classCombat&&classes.canCastUltimate(player.classCombat,ultimateContext())}
        function paint(resolvedMove=false){
            const selecting=phase==='choose';
            const pot=potion();
            const hints=['普通攻擊',skills().length?'選擇招式':'未配置',ultimate()?'已就緒':(player.classCombat?.ultimateGauge||0)+' / 12','減傷 40%',!pot?'已用完':player.hp>=player.maxHp?'氣血已滿':pot.item.name];
            actions.forEach(([id],i)=>{
                const b=buttons[id];
                const hint=b.querySelector('small');
                if(hint.textContent!==hints[i])hint.textContent=hints[i];
                const disabled=!selecting||clock.auto||id==='ultimate'&&!ultimate()||id==='potion'&&(!pot||player.hp>=player.maxHp)||id==='skill'&&!skills().length;
                if(b.disabled!==disabled)b.disabled=disabled;
            });
            if(auto.getAttribute('aria-pressed')!==String(clock.auto)){auto.textContent=clock.auto?'自動　開':'自動　關';auto.setAttribute('aria-pressed',clock.auto);}
            ui.note.removeAttribute('title');
            if(panel.dataset.atb!==phase)panel.dataset.atb=phase;
            if(ui.arena.dataset.actor!==(actor||''))ui.arena.dataset.actor=actor||'';
            if(resolvedMove)return;
            if(intro){
                ui.status.textContent='魔尊現身';
                if(ui.actions.childElementCount===1)ui.note.textContent=intro.name+' 登場，雙方速度條暫停。';
                return;
            }
            if(!resolvedMove)ui.status.textContent='第 '+clock.round+' 輪 · '+(selecting?'輪到你行動':phase==='fill'?'速度累積中':move?.name||'行動中');
            const charge=enemy.skillRuntime?.charging;
            panel.dataset.warning=charge&&!charge.interrupted?(charge.interruptible?'breakable':'danger'):'';
            if(resolvedMove)return;
            if(selecting&&charge?.skillId){
                const name=root.MonsterSkillSystem.getSkill(charge.skillId)?.name||'敵方蓄力';
                ui.note.textContent=name+(charge.interrupted?'已打斷':charge.interruptible?' · 造成傷害可打斷':' · 無法打斷，可選防禦');
            }else if(ui.actions.childElementCount===1)ui.note.textContent=(enemy.skillRuntime?.charging?'敵方蓄力中　':'')+
                (clock.guard?'防禦中　':'')+(selecting?'請選擇指令，雙方速度條暫停。':phase==='fill'?'速度條先滿者行動。':'行動完成後繼續累積。');
        }
        function openMenu(kind){
            if(phase!=='choose'||menu.open)return;
            const title=document.createElement('h2');title.textContent=kind==='skill'?'選擇招式':'使用生命藥';
            menu.replaceChildren(title);menu.setAttribute('aria-label',title.textContent);
            if(kind==='skill'){
                for(const {skill,reason} of skills()){
                    const b=button('',()=>commit(kind,skill.id));
                    b.className='atb-choice';b.dataset.skill=skill.id;
                    const image=new Image();
                    image.src=root.PixelBirthSkillArt.get(skill.id);image.alt='';
                    const name=document.createElement('strong'),status=document.createElement('span');
                    name.textContent=skill.name+' · '+skill.rank+' 階';
                    status.textContent=reason||'可施放';
                    const effect=document.createElement('span');
                    effect.className='atb-description';
                    effect.textContent=skill.description.split('：').pop();
                    const cooldown=document.createElement('small');
                    cooldown.textContent='施放後冷卻 '+skill.cooldown+' 次出手';
                    b.append(image,name,status,effect,cooldown);
                    b.disabled=!!reason;menu.append(b);
                }
            }else{
                const choice=potion();
                if(choice)menu.append(button(choice.item.name+' × '+(choice.item.quantity||1)+'　回復 '+choice.amount+' 氣血',()=>commit(kind)));
            }
            menu.append(button('返回',()=>menu.close()));menu.showModal();
        }
        function play(command,name,contact,duration){
            lastStep=performance.now();
            visualStep=0;
            root.PixelBattleVfx?.prepare?.(command,enemy.catalogId);
            phase='play';age=0;move={command,name,contact,duration,actor,resolved:false};
            if(command.kind==='ultimate'){
                root.playSound?.('skill_charge');
                if(!root.PixelSettings.reducedMotion()){
                    reveal=root.PixelClassVfx?.reveal?.(panel,player.class,classId,name,contact);
                    move.cinematic=!!reveal;
                }
            }
            if(command.kind==='skill')root.playSound?.('skill_short');
            paint();
        }
        function commit(kind,id){
            if(phase!=='choose'||ui.actions.childElementCount!==1)return;
            const command={kind};
            if(kind==='skill'){
                command.skill=skills().find(row=>row.skill.id===id&&!row.reason)?.skill;
                if(!command.skill)return;
            }
            if(kind==='ultimate'){
                if(!ultimate())return;
                command.offensive=['狂戰真君','影殺真君','劍仙真君'].includes(player.class)
                    ||player.class==='靈智真君'&&!ultimateContext().equippedActiveSkillCount;
            }
            if(kind==='potion'){
                command.potion=potion();
                if(!command.potion||player.hp>=player.maxHp)return;
            }
            if(menu.open)menu.close();
            const names={potion:'服用丹藥',attack:'普通攻擊',guard:'防禦',ultimate:classes.catalog[player.class]?.ultimate?.name,skill:command.skill?.name};
            const timings={attack:[425,1050],guard:[100,750],potion:[690,1330],ultimate:[870,1590],skill:id==='ji-feng-bu'?[440,950]:[545,1210]};
            play(command,names[kind],...timings[kind]);
        }
        function chooseAuto(){
            if(finisher&&enemy.skillRuntime.charging?.interruptible&&!enemy.skillRuntime.charging.interrupted)return commit('attack');
            if(ultimate())return commit('ultimate');
            const skill=shared.chooseActiveSkill(player.sharedActiveCombat,{level:player.level,player,enemy});
            commit(skill?'skill':'attack',skill?.id);
        }
        function display(){
            root.PixelBattle.gauges(bars.player,bars.enemy);
            actors.forEach((side,i)=>{
                const n=Math.min(100,Math.floor(bars[side]+1e-8));
                const text=(clock.used===side?'預存':'速度條')+' '+n+'%';
                const label=labels[i];
                if(!label.firstChild)label.textContent=text;
                else if(label.firstChild.data!==text)label.firstChild.data=text;
            });
        }
        function recover(ms){
            for(const [slot,item] of Object.entries(player.equipment||{})){
                const effect=item?.equipmentAffix?.suffix?.effect;
                if(effect?.type!=='passive'||!effect.regenPercent||!(effect.interval>0))continue;
                clock.regen[slot]=(clock.regen[slot]||0)+ms;
                if(clock.regen[slot]>=effect.interval){
                    clock.regen[slot]%=effect.interval;
                    regen(Math.floor(player.maxHp*effect.regenPercent));
                }
            }
        }
        function tick(elapsed,ps,es){
            const since=performance.now()-lastStep;
            lastStep+=since;
            if(document.hidden||ui.actions.childElementCount!==1||panel.querySelector('dialog[open]')||document.querySelector('#pvp-info[open]')){
                if(!paused)intro?.zoom?.pause();
                paused=true;return;
            }
            if(paused){paused=false;if(intro?.started)intro.zoom?.play();paint();return}
            visualStep=0;
            const dt=Math.max(0,Math.min(elapsed,250));
            if(intro){
                if(!intro.started)return;
                // The first step may include time from before the opening was released.
                intro.elapsed+=intro.elapsed?dt:Math.min(dt,since);
                if(intro.zoom&&Math.abs(intro.zoom.currentTime-intro.elapsed)>50)intro.zoom.currentTime=intro.elapsed;
                if(intro.elapsed>=intro.duration||root.PixelSettings?.reducedMotion())finishIntro();
                return;
            }
            if(phase==='choose')return;
            if(phase==='fill'){
                actor=root.CombatTurnRuntime.advanceRound(bars,clock.used,ps,finisher?es*1.2:es,dt);
                recover(dt);display();
                if(!actor)return;
                if(actor==='player'){
                    clock.guard=false;
                    if(!clock.ready)shared.completePlayerAction(player.sharedActiveCombat);
                    clock.ready=true;
                    phase='choose';paint();retrySave();
                    root.PixelBattle.refreshStatus(enemy,{round:clock.round,actor});
                    if(player.monsterSkillDebuffs?.some(d=>d.hardControl&&d.remainingActions>0))play({kind:'attack'},'控制判定',50,550);
                    else if(clock.auto)chooseAuto();
                }else{
                    const charge=enemy.skillRuntime?.charging;
                    const release=charge?.interrupted?'蓄力中斷':root.MonsterSkillSystem?.getSkill(charge?.skillId)?.name||'蓄力釋放';
                    play({kind:'enemy'},charge?release:'敵方行動',530,1180);
                    move.previouslyCharging=!!charge;
                    move.interrupted=!!charge?.interrupted;
                    move.preparing=!charge&&!!finisher&&enemy.skillRuntime.cooldowns[finisher.id]===0;
                }
                return;
            }
            if(move.impactMs!==undefined){
                move.impactMs+=dt;
                age=move.contact+impactAge(move.impactMs,move.critical);
            }else age+=dt;
            if(reveal&&!reveal(age))reveal=null;
            if(!move.resolved&&age>=move.contact){
                clock.ready=false;bars[actor]=0;
                move.resolved=true;move.before=[player.hp,enemy.hp];
                return {actor,command:move.command};
            }
            if(age>=move.duration&&(!root.PixelBattleVfx.busy||age>move.duration+4000)){
                actor=null;move=null;phase='fill';display();paint();
            }
        }
        function retrySave(){
            if(save()){if(menu.open)menu.close();menu.oncancel=null;return}
            const message=document.createElement('p');
            message.textContent='戰鬥進度保存失敗。請釋出儲存空間後重試，不會重複出招。';
            menu.replaceChildren(message,button('重試保存',retrySave));
            menu.oncancel=e=>e.preventDefault();
            if(!menu.open)menu.showModal();
        }
        function resolved(){
            move.hurtPlayer=player.hp<move.before[0];move.hurtEnemy=enemy.hp<move.before[1];
            if((move.hurtPlayer||move.hurtEnemy)&&!root.PixelSettings?.reducedMotion()){
                age=move.contact;
                move.impactMs=0;
            }
            move.healed=Math.max(0,Math.floor(player.hp-move.before[0]));
            root.PixelConditionVfx?.impact(move);
            if(clock.used){clock.used=null;clock.round++}else clock.used=actor;
            checkPhase();
            if(enemy.skillRuntime?.charging&&actor==='enemy'){
                const skill=root.MonsterSkillSystem?.getSkill(enemy.skillRuntime.charging.skillId);
                if(!move.previouslyCharging)root.playSound?.('skill_charge');
                move.name=(skill?.name||'敵方')+'蓄力中';
            }
            paint(true);
            ui.note.textContent=ui.log.lastElementChild?.textContent||'收勢中';
            ui.note.title=ui.note.textContent;
            ui.status.textContent=move.name;
            retrySave();
        }
        function removeControls(){
            if(menu.open)menu.close();
            panel.querySelector('.atb-reveal')?.remove();
            for(const n of [menu,nav,auto,...labels])n.remove();
            ui.note.removeAttribute('title');
            panel.classList.remove('waiting-atb');delete panel.dataset.atb;delete panel.dataset.warning;delete ui.arena.dataset.actor;
        }
        function stop(victory){
            panel.removeEventListener('keydown',commandKey);
            if(intro)clearIntro();
            if(victory&&move?.resolved&&root.PixelBattleVfx?.holdVictory?.(current,removeControls)){
                nav.inert=true;auto.disabled=true;
                const exit=ui.actions.querySelector('button');
                if(exit){exit.disabled=true;exit.style.visibility='hidden'}
                ui.status.textContent='擊破';
                ui.note.textContent=(enemy.baseName||enemy.name)+' 已被擊敗';
            }else removeControls();
            for(const key of Object.keys(player.passiveTimers||{}))if(key.startsWith('regen_'))player.passiveTimers[key]=Date.now();
            gameState.hpRegenTime=Date.now();current=null;
        }
        checkPhase();
        if(!resuming&&root.PixelBattleVfx?.active&&!root.PixelSettings?.reducedMotion()
            &&Object.hasOwn(root.PixelBossVfx?.styles||{},enemy.catalogId)){
            phase='intro';
            const backdrop=document.createElement('div');
            backdrop.className='pb-intro-backdrop';
            // The zoom layer covers the arena throughout the entrance.
            if(ui.arena.style.backgroundImage){
                backdrop.style.backgroundImage=ui.arena.style.backgroundImage;
                ui.arena.classList.add('pb-zoom-background');
            }
            ui.arena.prepend(backdrop);
            intro={backdrop,id:enemy.catalogId,name:enemy.baseName||enemy.name,elapsed:0,duration:2400};
            // Let the compositor run the same zoom curve without invalidating styles each frame.
            if(backdrop.animate&&root.PixelBossVfx.entranceZoom){
                const frames=Math.ceil(intro.duration*60/1000);
                const keys=Array.from({length:frames+1},(_,i)=>({transform:'scale('+root.PixelBossVfx.entranceZoom(i/frames)+')'}));
                intro.zoom=backdrop.animate(keys,{duration:intro.duration,fill:'both'});
                intro.zoom.pause();
            }
            // Opening the battle takes several refreshes, so its first frame carries an old
            // timestamp. Hold that frame still, then start the zoom and the entrance together.
            const opening=intro;
            requestAnimationFrame(()=>requestAnimationFrame(now=>{
                if(intro!==opening)return;
                opening.started=true;lastStep=now;
                if(!paused)opening.zoom?.play();
            }));
            skip=button('略過  ››',finishIntro);skip.className='pb-intro-skip';
            ui.arena.classList.add('pb-introducing');ui.arena.append(skip);
        }
        current={tick,resolved,stop,commandKey,clock,attackSound,sample,get intro(){return intro},get awakened(){return !!finisher},get interrupted(){return !!enemy.skillRuntime?.charging?.interrupted},get charging(){return !!enemy.skillRuntime?.charging},get move(){return move},get age(){return age}};
        display();paint();return current;
    }
    // Only the presentation clock slows down. Contact has already resolved.
    function impactAge(ms,critical){
        if(!critical)return Math.max(0,ms-65);
        const elapsed=Math.max(0,ms-110);
        return Math.min(elapsed,320)*.4+Math.max(0,elapsed-320);
    }
    root.PixelATB={start,normalize,impactAge,get active(){return !!current},get current(){return current}};
})(window);
