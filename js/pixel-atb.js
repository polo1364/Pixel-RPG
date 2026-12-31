(function(root){
    'use strict';
    const actors=['player','enemy'];
    let current=null;
    const clockNow=()=>root.PixelBattleClock?.now()??performance.now(),clockRate=()=>root.PixelBattleClock?.speed||1;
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
    // 自動出招：估算每一招的實際傷害與保命價值，挑當下最划算的。只決策，不改任何狀態。
    // healAt：氣血低於這個百分比就回血，先用招式，沒有才喝藥；0 表示不喝藥。potion：目前最好的藥能補多少。
    // 分數單位：一次普通攻擊的傷害 = 100。
    const offensiveClasses=['狂戰真君','影殺真君','劍仙真君'];
    function chooseTactic({player,enemy,skills=[],ultimate=false,lastKind=null,potion=0,healAt=0}){
        const num=v=>Number.isFinite(Number(v))?Number(v):0;
        const atk=Math.max(1,num(player.atk)),maxHp=Math.max(1,num(player.maxHp)),hp=Math.max(0,num(player.hp));
        const enemyHp=Math.max(1,num(enemy.hp)),enemyRate=enemyHp/Math.max(1,num(enemy.maxHp)||enemyHp);
        const strike=(power,pen=0,def=enemy.def)=>root.CombatBalance.calculateDamage(Math.max(1,atk*power/100),num(def),num(player.armorPen)+pen,1);
        const unit=Math.max(1,strike(100)),score=damage=>damage/unit*100;
        const shield=num(player.shield)+Object.values(player.classShields||{}).reduce((n,v)=>n+Math.max(0,num(v)),0);
        const charge=enemy.skillRuntime?.charging,charging=!!charge&&!charge.interrupted;
        // 敵人下一次出手大約會打掉多少；蓄力招以兩倍估計。
        const usual=Math.max(root.CombatBalance.calculateDamage(Math.max(1,num(enemy.atk)),num(player.def),num(enemy.armorPen),1),Math.min(num(player.lastDamageTaken),maxHp*.5));
        const threat=usual*(charging?2:1),danger=threat>=hp+shield,missing=(maxHp-hp)/maxHp*100;
        // 打得贏時少花回合補血，快撐不住時保命優先。
        const turnsToWin=enemyHp/(unit*1.6),turnsToLose=(hp+shield)/Math.max(1,usual);
        const care=turnsToLose<turnsToWin?9:turnsToLose<turnsToWin*2?5:1.5;
        const threatRate=Math.min(100,usual/maxHp*100);
        const effects=player.sharedSkillEffects||{};
        const rate=({skill})=>{
            const v=skill.values||{},id=skill.id;
            let damage=0,worth=0,heal=0,guard=0;
            if(v.damagePercent)damage=strike(v.damagePercent,num(v.armorPenPercent));
            switch(id){
                case 'kai-shan-zhan':worth=-25;break;
                case 'san-cai-lian-zhan':damage=strike(v.damagePerHitPercent)*v.hits;break;
                case 'zhu-xie-yi-ji':if(enemyRate<v.executeThresholdPercent/100)damage=strike(v.damagePercent*(1+v.executeBonusPercent/100));break;
                case 'xue-sha-zhan':heal=damage*v.lifestealPercent/maxHp;break;
                case 'lie-yan-jian-qi':worth=enemyHp>damage?18*v.burnTicks:0;break;
                case 'han-shuang-feng-mai':worth=v.enemyGaugeGainPenaltyPercent/100*threatRate*care;break;
                case 'jing-lei-jue':worth=v.bonusChancePercent*v.bonusDamagePercent/100;break;
                case 'qing-mu-chan-shen':worth=effects.enemyAttackDown?0:v.attackReductionPercent/100*v.durationActions*threatRate*care;break;
                case 'hou-tu-zhen-ji':guard=v.shieldMaxHpPercent;break;
                case 'wu-xing-lun-zhuan':worth=10;break;
                case 'zhen-hun-yin':worth=v.gaugeCutChancePercent/100*v.gaugeCutPercent/100*threatRate*care;break;
                case 'tai-xu-gui-yi':damage=strike(v.damagePercent*(1+Math.min(v.maxBuffBonusPercent,(player.buffs?.length||0)*v.bonusPerBuffPercent)/100));break;
                case 'jie-shi-fan-ji':damage=Math.min(num(player.lastDamageTaken)*v.recentDamagePercent/100,atk*4);break;
                case 'qu-san-jue':
                    if(enemy.buffs?.length||enemy.monsterSkillBuffs?.length)worth=170;
                    else damage=strike(v.fallbackDamagePercent);
                    break;
                case 'hui-chun-shu':heal=v.healMaxHpPercent;break;
                case 'ni-ming-jue':heal=v.healMaxHpPercent;worth=60+.35*threatRate*care;break;
                case 'qing-xin-jue':heal=v.healMaxHpPercent;worth=70;break;
                case 'jin-gang-hu-ti':guard=shield>=maxHp*.2?0:v.shieldMaxHpPercent;break;
                case 'xuan-jia-fan-zhen':worth=effects.reactiveGuard?0:v.incomingHits*threatRate*v.damageReductionPercent/100*care+score(usual*v.incomingHits*v.reflectPercent/100);break;
                case 'ji-feng-bu':worth=v.gaugeGainPercent*1.6+.25*threatRate*care;break;
                case 'ning-shen-jue':worth=effects.precisionBuff||turnsToWin<2?0:200*(.1+v.critChancePercent/100*Math.max(0,num(player.critDmg)/100-1));break;
                case 'po-jia-zhou':worth=effects.enemyDefenseDown||turnsToWin<2.5?0:v.durationActions*190*(strike(100,0,num(enemy.def)*(1-v.defenseReductionPercent/100))/unit-1);break;
            }
            // 補血與護盾只算真正用得到的部分。
            const saved=Math.min(heal,missing)+Math.min(guard,threatRate*2);
            return {id,skill,damage,heal,saved,value:score(damage)+worth+saved*care};
        };
        const rows=skills.map(rate).sort((a,b)=>b.value-a.value);
        const attacker=ultimate&&offensiveClasses.includes(player.class);
        const hits=rows.filter(r=>r.damage>0),act=row=>({kind:'skill',id:row.id});
        // 能打斷就用最痛的一招打斷。
        if(charging&&charge.interruptible){
            if(attacker)return {kind:'ultimate'};
            return hits[0]?.damage>unit?act(hits[0]):{kind:'attack'};
        }
        // 能收尾就用代價最小的方式，留下絕招和技能給下一場硬仗。
        const barrier=enemyHp+Math.max(0,num(enemy.monsterSkillShield));
        if(unit*.9>=barrier)return {kind:'attack'};
        const finish=hits.filter(r=>r.damage*.9>=barrier).sort((a,b)=>(a.skill.cooldown||0)-(b.skill.cooldown||0))[0];
        if(finish)return act(finish);
        // 低於設定的氣血就回血：補血招式、補血絕招，最後才喝藥。
        const low=healAt>0&&hp/maxHp*100<healAt;
        if(low){
            const mend=rows.filter(r=>r.heal>=10).sort((a,b)=>b.heal-a.heal)[0];
            if(mend)return act(mend);
            if(ultimate&&player.class==='鐵壁真君')return {kind:'ultimate'};
            // 補的量連一下都撐不住時不浪費藥。
            if(potion>usual*.5&&(!danger||hp+shield+potion>threat))return {kind:'potion'};
        }
        // 下一擊可能倒下：先補血、上盾，再考慮防禦。
        if(danger){
            const rescue=rows.filter(r=>r.saved>0&&hp+shield+r.saved/100*maxHp>threat).sort((a,b)=>b.saved-a.saved)[0];
            if(ultimate&&!attacker&&player.class!=='靈智真君')return {kind:'ultimate'};
            if(rescue)return act(rescue);
        }
        // 擋不斷的蓄力大招：會很痛才防禦，而且不連續防禦，避免拖成僵局。
        if((charging&&threat>=(hp+shield)*.35||danger&&threat*.6<hp+shield&&turnsToWin>1.5)&&lastKind!=='guard')return {kind:'guard'};
        // 敵人太痛、喝了也未必撐得住：剛防禦過就喝藥拚一回合，不要帶著藥倒下。
        if(low&&danger&&potion>0)return {kind:'potion'};
        if(ultimate){
            // 金剛不滅以補血為主，氣血將滿時先留著。
            const hold=player.class==='鐵壁真君'&&missing<15&&!(player.debuffs?.length||player.monsterSkillDebuffs?.length);
            if(!hold)return {kind:'ultimate'};
        }
        return rows[0]?.value>105?act(rows[0]):{kind:'attack'};
    }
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
            root.PixelSettings?.update({autoBattle:clock.auto});
            if(clock.auto&&phase==='choose')chooseAuto();
            retrySave();
        });
        auto.className='atb-auto';ui.status.after(auto);
        // 戰鬥速度：點一下在標準、1.5 倍、2 倍之間輪替，與設定頁連動。
        const speedLabel=()=>{const value=root.PixelSettings?.getSnapshot().battleSpeed||'1';speed.textContent='速度\n'+value+'倍';speed.setAttribute('aria-pressed',String(value!=='1'));speed.setAttribute('aria-label','戰鬥速度 '+value+' 倍，點擊切換');};
        const speed=button('',()=>{const steps=['1','1.5','2'],value=root.PixelSettings?.getSnapshot().battleSpeed||'1';root.PixelSettings?.update({battleSpeed:steps[(steps.indexOf(value)+1)%steps.length]});speedLabel();});
        speed.className='atb-speed';speedLabel();auto.after(speed);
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
            b.setAttribute('aria-keyshortcuts',key);
            b.append(icon,title);b.dataset.command=id;nav.append(b);buttons[id]=b;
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
        // 新的一場沿用上次的自動開關；讀檔接續的戰鬥保留當時的狀態。
        if(!resuming)clock.auto=root.PixelSettings?.getSnapshot().autoBattle===true;
        let lastAuto=null;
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
            if(intro)return {age:intro.elapsed+(paused||!intro.started?0:Math.max(0,Math.min((time-lastStep)/clockRate(),50)))};
            if(!move)return {age};
            if(!paused)visualStep=Math.max(visualStep,Math.min(time-lastStep,50*clockRate()));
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
                const skill=shared.getScaledSkill(id,player.level,active.focusId===id?active.focusRanks:0);
                const cd=active.cooldowns[id]||0;
                const reason=cd?'再 '+cd+' 次出手後可用':shared.isActiveSkillEligible(id,{player,enemy})?'':conditions[id]||'條件未滿';
                return {skill,reason};
            });
        }
        function ultimate(){return !player.classCombat?.bonusAction&&player.classCombat&&classes.canCastUltimate(player.classCombat,ultimateContext())}
        function paint(resolvedMove=false){
            const selecting=phase==='choose';
            const pot=potion();
            const hints=['普通攻擊',skills().length?'選擇招式':'未配置',ultimate()?'已就緒':(player.classCombat?.ultimateGauge||0)+' / '+(player.classCombat?.ultimateLimit||12),'減傷 '+(40+5*(player.classCombat?.talents?.guard||0))+'%',!pot?'已用完':player.hp>=player.maxHp?'氣血已滿':pot.item.name];
            actions.forEach(([id],i)=>{
                const b=buttons[id];
                const hint=b.querySelector('small');
                if(hint.textContent!==hints[i])hint.textContent=hints[i];
                const disabled=!selecting||clock.auto||id==='ultimate'&&!ultimate()||id==='potion'&&(player.classCombat?.bonusAction||!pot||player.hp>=player.maxHp)||id==='skill'&&!skills().length;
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
                (clock.guard?'防禦中　':'')+(selecting?'請選擇指令，雙方速度條暫停。':phase==='fill'?'速度條滿了就出手。':'行動完成後繼續累積。');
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
                    cooldown.textContent='每 '+skill.cooldown+' 次出手可施放一次';
                    b.append(image,name,status,effect,cooldown);
                    b.disabled=!!reason;menu.append(b);
                }
            }else{
                const choice=potion();
                if(choice)menu.append(button(choice.item.name+' × '+(choice.item.quantity||1)+'　回復 '+choice.amount+' 氣血',()=>commit(kind)));
            }
            menu.append(button('返回',()=>menu.close()));menu.showModal();
        }
        let flame=null,frost=null,vines=null,shieldMark=null,reactive=null,wind=null,focus=null,fracture=null,ward=null;
        function play(command,name,contact,duration){
            lastStep=clockNow();
            visualStep=0;
            root.PixelBattleVfx?.prepare?.(command,enemy.catalogId);
            phase='play';age=0;move={command,name,contact,duration,actor,resolved:false};
            if(command.kind==='attack'&&contact>=300&&!root.PixelSettings?.reducedMotion()){
                const basic=root.PixelNormalArt?.route('normal/class/'+classId);
                if(basic){
                    move.normalCue=true;
                    root.playSound?.(basic.sound,{trim:basic.trim,segment:[.56-contact/1000,1]});
                }
            }
            if(command.kind==='ultimate'){
                const skillId=classes.catalog[player.class]?.ultimate?.id;
                const art=root.PixelProfessionArt?.route(skillId);
                if(art&&root.PixelBattleVfx?.spellArt&&!root.PixelSettings.reducedMotion()&&
                    root.PixelBattleVfx.emit({kind:'class',skillId,opening:true})){
                    move.contact=Math.round(art.hit*1000);
                    move.duration=move.contact+duration-contact;
                    command.profession=true;
                }else root.playSound?.('skill_charge');
                if(!root.PixelSettings.reducedMotion()){
                    reveal=root.PixelClassVfx?.reveal?.(panel,player.class,classId,name,contact);
                    move.cinematic=!!reveal;
                }
            }
            if(command.kind==='skill'){
                // Roll once so the opening, impact sound and damage all use the same element.
                if(command.skill.id==='wu-xing-lun-zhuan')command.wheelElement=root.SharedSkillSystem.rollWheelElement();
                if(command.skill.id==='zhu-xie-yi-ji')command.execute=enemy.hp/Math.max(1,enemy.maxHp)<(command.skill.values?.executeThresholdPercent||0)/100;
                if(command.skill.id==='tai-xu-gui-yi')command.unityCount=Array.isArray(player.buffs)?player.buffs.length:0;
                if(command.skill.id==='qu-san-jue')command.purge=Array.isArray(enemy.buffs)&&enemy.buffs.length>0;
                const art=root.PixelBattleVfx?.sharedArt?.('shared/'+command.skill.id+'/'+classId,command.wheelElement);
                if(art&&root.PixelBattleVfx?.spellArt&&!root.PixelSettings.reducedMotion()&&
                    root.PixelBattleVfx.emit({kind:'shared',skillId:command.skill.id,opening:true})){
                    move.contact=Math.round(art.hit*1000);
                    move.duration=move.contact+duration-contact;
                }else root.playSound?.('skill_short');
            }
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
                if(player.classCombat?.bonusAction)return;
                command.potion=potion();
                if(!command.potion||player.hp>=player.maxHp)return;
            }
            if(menu.open)menu.close();
            const names={potion:'服用丹藥',attack:'普通攻擊',guard:'防禦',ultimate:classes.catalog[player.class]?.ultimate?.name,skill:command.skill?.name};
            const timings={attack:[425,1050],guard:[100,750],potion:[690,1330],ultimate:[870,1590],skill:id==='ji-feng-bu'?[440,950]:[545,1210]};
            play(command,names[kind],...timings[kind]);
        }
        function chooseAuto(){
            const pick=root.PixelATB.chooseTactic({player,enemy,skills:skills().filter(row=>!row.reason),ultimate:!!ultimate(),lastKind:lastAuto,
                potion:player.classCombat?.bonusAction?0:Number(potion()?.amount)||0,healAt:root.PixelSettings?.getSnapshot().autoPotion??0});
            lastAuto=pick.kind;commit(pick.kind,pick.id);
        }
        function display(){
            root.PixelBattle.gauges(bars.player,bars.enemy);
            actors.forEach((side,i)=>{
                const n=Math.min(100,Math.floor(bars[side]+1e-8));
                const text='速度條 '+n+'%';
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
            const since=clockNow()-lastStep;
            lastStep+=since;
            if(document.hidden||ui.actions.childElementCount!==1||panel.querySelector('dialog[open]')||document.querySelector('#pvp-info[open]')){
                if(!paused)intro?.zoom?.pause();
                paused=true;return;
            }
            if(paused){paused=false;if(intro?.started)intro.zoom?.play();paint();return}
            visualStep=0;
            const raw=Math.max(0,Math.min(elapsed,250)),dt=raw*clockRate(); // 開場演出維持原速，其餘照戰鬥速度
            if(intro){
                if(!intro.started)return;
                // The first step may include time from before the opening was released.
                intro.elapsed+=intro.elapsed?raw:Math.min(raw,since/clockRate());
                if(intro.zoom&&Math.abs(intro.zoom.currentTime-intro.elapsed)>50)intro.zoom.currentTime=intro.elapsed;
                if(intro.elapsed>=intro.duration||root.PixelSettings?.reducedMotion())finishIntro();
                return;
            }
            if(phase==='choose')return;
            if(phase==='fill'){
                actor=player.classCombat?.bonusAction?'player':root.CombatTurnRuntime.advanceRound(bars,null,ps,finisher?es*1.2:es,dt);
                if(!player.classCombat?.bonusAction)recover(dt);
                display();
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
                clock.ready=false;move.extra=!!player.classCombat?.bonusAction;
                if(!move.extra)bars[actor]=0;
                if(move.command.kind==='skill'&&move.command.skill.id==='lie-yan-jian-qi'){
                    move.previousBurns=new Set(enemy.burns||[]);
                }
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
            if(move.command.bonusLightning){
                const art=root.PixelJingleiArt?.route('shared/jing-lei-jue/'+classId);
                if(art)root.playSound?.(art.echo,{trim:art.trim});
            }
            if(move.command.skill?.id==='ji-feng-bu'){
                const art=root.PixelJifengArt?.route('shared/ji-feng-bu/'+classId);
                const buff=player.sharedSkillEffects?.dodgeBuff;
                if(art&&buff)wind={art,buff,started:clockNow(),hitAt:null};
            }
            if(move.command.skill?.id==='ning-shen-jue'){
                const art=root.PixelNingshenArt?.route('shared/ning-shen-jue/'+classId);
                const buff=player.sharedSkillEffects?.precisionBuff;
                if(art&&buff)focus={art,buff,started:clockNow(),hitAt:null};
            }
            const shieldId=move.command.skill?.id;
            if(shieldId==='ni-ming-jue'){
                const art=root.PixelNimingArt?.route('shared/ni-ming-jue/'+classId);
                const buff=player.sharedSkillEffects?.damageReduction;
                if(art&&buff)ward={art,buff,started:clockNow(),hitAt:null};
            }
            if(shieldId==='xuan-jia-fan-zhen'){
                const art=root.PixelXuanjiaArt?.route('shared/xuan-jia-fan-zhen/'+classId);
                const guard=player.sharedSkillEffects?.reactiveGuard;
                if(art&&guard)reactive={art,guard,started:clockNow(),hitAt:null};
            }
            if(shieldId==='hou-tu-zhen-ji'||shieldId==='jin-gang-hu-ti'){
                const art=root.PixelBattleVfx?.sharedArt?.('shared/'+shieldId+'/'+classId);
                if(art)shieldMark={art,started:clockNow(),remaining:sharedShield(),hitAt:null};
            }
            if(move.command.skill?.id==='qing-mu-chan-shen'){
                const penalty=player.sharedSkillEffects?.enemyAttackDown;
                const art=root.PixelQingmuArt?.route('shared/qing-mu-chan-shen/'+classId);
                if(art&&penalty)vines={art,penalty,started:clockNow()};
            }
            if(move.command.skill?.id==='po-jia-zhou'){
                const penalty=player.sharedSkillEffects?.enemyDefenseDown;
                const art=root.PixelPojiaArt?.route('shared/po-jia-zhou/'+classId);
                if(art&&penalty)fracture={art,penalty,started:clockNow()};
            }
            if(move.command.skill?.id==='han-shuang-feng-mai'){
                const penalty=player.sharedSkillEffects?.enemyGaugePenalty;
                const art=root.PixelHanshuangArt?.route('shared/han-shuang-feng-mai/'+classId);
                if(art&&penalty)frost={art,penalty,started:clockNow()};
            }
            if(move.previousBurns){
                const burn=enemy.burns?.find(dot=>!move.previousBurns.has(dot));
                const art=root.PixelLieyanArt?.route('shared/lie-yan-jian-qi/'+classId);
                const now=clockNow();
                if(art&&burn)flame={burn,index:art.index,started:now,pulse:now,remaining:burn.duration};
            }
            move.hurtPlayer=player.hp<move.before[0];move.hurtEnemy=enemy.hp<move.before[1];
            if((move.hurtPlayer||move.hurtEnemy)&&!root.PixelSettings?.reducedMotion()){
                age=move.contact;
                move.impactMs=0;
            }
            move.healed=Math.max(0,Math.floor(player.hp-move.before[0]));
            root.PixelConditionVfx?.impact(move);
            if(move.extra){if(player.classCombat)delete player.classCombat.bonusAction}
            else if(clock.used&&clock.used!==actor){clock.used=null;clock.round++}else clock.used=actor;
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
            for(const n of [menu,nav,auto,speed,...labels])n.remove();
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
        function activeFlame(time){
            if(!flame)return null;
            if(!enemy.burns?.includes(flame.burn)||flame.burn.duration<=0)return flame=null;
            if(flame.remaining!==flame.burn.duration){
                flame.remaining=flame.burn.duration;
                flame.pulse=time;
            }
            return flame;
        }
        function activeFrost(){
            if(frost&&(frost.penalty!==player.sharedSkillEffects?.enemyGaugePenalty||!frost.penalty.actions))frost=null;
            return frost;
        }
        function activeVines(){
            if(vines&&(vines.penalty!==player.sharedSkillEffects?.enemyAttackDown||!vines.penalty.actions))vines=null;
            return vines;
        }
        // These two skills add to the same pool. Show the latest cast, excluding class-only shields.
        function sharedShield(){
            const classTotal=Object.values(player.classShields||{}).reduce((sum,n)=>sum+Math.max(0,Number(n)||0),0);
            return Math.max(0,(Number(player.shield)||0)-classTotal);
        }
        function activeShield(){
            if(!shieldMark)return null;
            const remaining=sharedShield();
            if(!remaining){shieldMark=null;return null}
            if(remaining<shieldMark.remaining)shieldMark.hitAt=clockNow();
            shieldMark.remaining=remaining;
            return shieldMark;
        }
        function guardHit(guard,damage){
            if(!reactive||guard!==reactive.guard)return;
            reactive.hitAt=clockNow();
            reactive.reflected=damage>0;
            reactive.lastCounter=guard.hits===0;
            if(reactive.reflected&&!root.PixelSettings.reducedMotion()){
                root.playSound?.(reactive.art.responses[reactive.lastCounter?1:0],{trim:reactive.art.trim});
            }
        }
        function activeReactive(){
            if(!reactive)return null;
            // The rules delete the guard immediately on its last hit. Finish the outgoing wave.
            if(reactive.lastCounter?clockNow()-reactive.hitAt>550:
                reactive.guard!==player.sharedSkillEffects?.reactiveGuard)reactive=null;
            return reactive;
        }
        function windCheck(buff,dodged){
            if(!wind||wind.buff!==buff||buff.hits>0)return;
            wind.hitAt=clockNow();
            wind.dodged=dodged;
        }
        function activeWind(){
            if(!wind)return null;
            if(wind.hitAt==null?wind.buff!==player.sharedSkillEffects?.dodgeBuff:
                clockNow()-wind.hitAt>470)wind=null;
            return wind;
        }
        function focusHit(critical){
            if(!focus||focus.hitAt!=null)return;
            focus.hitAt=clockNow();
            focus.critical=critical;
            if(!root.PixelSettings.reducedMotion())root.playSound?.(focus.art.strike,{trim:focus.art.trim});
        }
        function activeFocus(){
            if(!focus)return null;
            if(focus.hitAt==null?focus.buff!==player.sharedSkillEffects?.precisionBuff:
                clockNow()-focus.hitAt>410)focus=null;
            return focus;
        }
        function activeFracture(){
            if(fracture&&(fracture.penalty!==player.sharedSkillEffects?.enemyDefenseDown||!fracture.penalty.actions))fracture=null;
            return fracture;
        }
        function wardHit(buff){
            if(!ward||ward.buff!==buff||ward.hitAt!=null)return;
            ward.hitAt=clockNow();
            if(!root.PixelSettings.reducedMotion())root.playSound?.(ward.art.ward,{trim:ward.art.trim});
        }
        function activeWard(){
            if(!ward)return null;
            if(ward.hitAt==null?ward.buff!==player.sharedSkillEffects?.damageReduction:
                clockNow()-ward.hitAt>530)ward=null;
            return ward;
        }
        current={profession:root.PixelProfessionArt?.track(player),tick,resolved,stop,wardHit,activeWard,activeFracture,focusHit,activeFocus,windCheck,activeWind,guardHit,activeReactive,activeFlame,activeFrost,activeVines,activeShield,commandKey,clock,attackSound,sample,get intro(){return intro},get awakened(){return !!finisher},get interrupted(){return !!enemy.skillRuntime?.charging?.interrupted},get charging(){return !!enemy.skillRuntime?.charging},get move(){return move},get age(){return age}};
        display();paint();return current;
    }
    // Only the presentation clock slows down. Contact has already resolved.
    function impactAge(ms,critical){
        if(!critical)return Math.max(0,ms-65);
        const elapsed=Math.max(0,ms-110);
        return Math.min(elapsed,320)*.4+Math.max(0,elapsed-320);
    }
    root.PixelATB={start,normalize,chooseTactic,impactAge,get active(){return !!current},get current(){return current}};
})(window);
