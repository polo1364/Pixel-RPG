(function(root){
    'use strict';
    // Read-only projections. Never tick, normalize or initialize a combat runtime here.
    const count=value=>Number.isFinite(Number(value))?Math.max(0,Math.floor(Number(value))):null;
    const names={crit_down:'暴擊率降低',all_down:'全屬性降低',control:'受控',atk_down:'攻擊降低',def_down:'防禦降低',speed_down:'速度降低',spd_down:'速度降低',stun:'暈眩',freeze:'凍結',frost:'寒霜',slow:'緩速',poison:'中毒',bleed:'流血',fire:'灼燒',ice:'冰寒',earth:'石化',defReduce:'防禦降低',curse_damageTaken:'易傷',curse_criticalDamageTaken:'暴擊易傷',nextBurnDamage:'灼燒強化',nextPoisonDamage:'毒傷強化',nextLightningDamage:'雷擊強化',healingReceived:'受療提升',debuffResistance:'減益抵抗',controlDuration:'控制延長',controlAccuracy:'控制命中',followUpChance:'追擊提升'};
    const units={round:'回合',player:'次自身出手',enemy:'次自身出手',hit:'次受擊',trigger:'次觸發',battle:'戰'};
    const clocks={round:'雙方每次出手都算一回合，所以畫面上的一輪通常會扣兩回合。',player:'依玩家自身出手的原結算時機扣除；不按敵方出手扣除。',enemy:'依此怪物自身出手的原結算時機扣除；不按玩家出手扣除。',hit:'依有效受擊消耗，不是回合倒數。',trigger:'依效果實際觸發消耗，不是回合倒數。',battle:'戰鬥結束時扣除，不按單次出手扣除。'};
    function icon(name){
        if(/毒|咒|蠱/.test(name))return 'poison';if(/血|撕裂/.test(name))return 'blood';
        if(/火|焰|灼/.test(name))return 'fire';if(/寒|冰|凍|霜/.test(name))return 'ice';
        if(/盾|護|防|鐵骨|甲/.test(name))return 'shield';if(/療|春|回復|再生|調息/.test(name))return 'heal';
        if(/速|風|閃/.test(name))return 'speed';if(/攻|劍|斬|刺|軍/.test(name))return 'sword';return 'star';
    }
    function skillRow(skill,runtime,side){
        const remaining=count(runtime?.cooldowns?.[skill.id]),passive=skill.type==='passive';
        const charging=runtime?.charging,chargeId=typeof charging==='string'?charging:charging?.skillId;
        const exhausted=Number.isInteger(skill.maxUsesPerBattle)&&Number(runtime?.uses?.[skill.id])>=skill.maxUsesPerBattle;
        const state=passive?'passive':exhausted?'spent':chargeId===skill.id?'charging':remaining===null?'unknown':remaining>0?'cooldown':'ready';
        const label={passive:'被動',spent:'已用完',charging:charging?.interrupted?'蓄力已中斷':'蓄力中',unknown:'待確認',cooldown:`CD ${remaining} 次`,ready:'就緒'}[state];
        return {id:skill.id,name:skill.name,icon:icon(skill.name),kind:'skill',state,remaining,total:count(skill.cooldown),label,
            description:skill.description||skill.desc||'',detail:passive?'被動效果依原觸發條件生效。':side==='player'?'冷卻在可執行技能判定的自身出手前扣除；受控跳過或施放職業絕招時依原規則處理。冷卻為零後仍須符合技能條件，才會自動施放。':'冷卻在此怪物完成出手後扣除；受控跳過時依原規則處理。冷卻為零後仍須符合技能條件，才會自動施放。'};
    }
    function collect(entity,side,sharedEffects,classes){
        const rows=[];
        function add(key,name,kind,value,unit,remaining,extra={}){
            if(value===null||value===undefined||value===false)return;
            const n=remaining===undefined?null:count(remaining);if(remaining!==undefined&&(n===null||n<=0))return;
            const stacks=count(extra.stacks??value.stacks??1);if(!stacks)return;
            const visual=key.startsWith('monsterDebuff:')?(value.hardControl?'bind':({atk:'attackDown',def:'defenseDown',speed:'slow'})[value.stat]):null;
            rows.push({...(visual?{visual}:{}),id:key,name,kind,icon:icon(name),unit,remaining:n,stacks,detail:extra.detail||clocks[unit]||'依實際效果條件消耗或解除。',description:extra.description||value.description||value.desc||'',amount:extra.amount,paused:!!extra.paused});
        }
        const timed=(key,name,kind,value,unit,field,extra)=>{if(value)add(key,name,kind,value,unit,value[field],extra);};
        const list=(values,key,kind,unit,field)=>{if(Array.isArray(values))values.forEach(value=>{if(value)timed(key+':'+(value.name||value.type||''),value.name||names[value.type]||'持續效果',kind,value,unit,field);});};
        if(Array.isArray(entity.buffs))entity.buffs.forEach(value=>{if(value)timed('buff:'+(value.name||value.type||''),value.name||'持續效果',Number(value.value)<0?'debuff':'buff',value,['battle_buff','both_regen_potion','atk','def','crit','exp','gold','drop','enemy_atk_debuff','hp_regen_potion'].includes(value.type)?'battle':'player',value.type==='guardian'?undefined:'duration');});
        if(side==='player'){
            list(entity.zodiacBuffs,'zodiac','buff','round','remainingTurns');list(entity.companionBuffs,'companion','buff','round','remainingTurns');
            list(entity.monsterSkillDebuffs,'monsterDebuff','debuff','player','remainingActions');
            Object.entries(entity.monsterSkillDots||{}).forEach(([name,effect])=>timed('monsterDot:'+name,name,'debuff',effect,'player','remainingActions'));
            Object.entries(entity.elementalEffects||{}).forEach(([key,effect])=>timed('element:'+key,names[key]||'元素減益','debuff',effect,'player','duration'));
        }
        if(Array.isArray(entity.debuffs)){
            // Enemy array debuffs are reduced by updateDebuffDuration. Player array
            // debuffs have no autonomous tick in the production loop: don't invent one.
            entity.debuffs.forEach(effect=>{if(!effect)return;const key=effect.type||'unknown',name=effect.name||names[key]||'特殊減益';
                if(side==='enemy')timed('debuff:'+key,name,'debuff',effect,['speed_down','frost','all_down'].includes(key)?'round':'enemy','duration');
                else if(Number(effect.duration)>0)add('debuff:'+key,name,'debuff',effect,'condition',undefined,{detail:'此效果由淨化或原解除條件移除；沒有固定逐回合倒數。'});
            });
        }
        // Legacy named properties can coexist on an array, so enumerate them explicitly.
        for(const key of ['bleed','stun','poison','defReduce','slow']){
            const effect=entity.debuffs?.[key]||(side==='enemy'?entity[{bleed:'zodiacBleed',stun:'zodiacStun'}[key]]:null);if(!effect)continue;
            if(side==='enemy'&&['bleed','stun'].includes(key))timed('legacy:'+key,names[key],'debuff',effect,key==='stun'?'enemy':'round','duration');
            else add('legacy:'+key,names[key],'debuff',effect,'condition',undefined,{detail:'依原效果解除條件持續，不推算回合倒數。'});
        }
        for(const [key,name] of [['burns','灼燒'],['poisons','中毒']]){
            if(Array.isArray(entity[key]))entity[key].forEach(effect=>timed(key,name,'debuff',effect,side==='enemy'?'round':'condition','duration',{
                paused:side==='enemy'&&effect.pauseDurationWhileFrozen===true&&Number(entity.frozen?.duration)>0,
                detail:side==='enemy'?'依原持續傷害結算扣除；每層各自保存剩餘回合。':'持續時間來自原效果資料。'
            }));
        }
        timed('frozen','凍結','debuff',entity.frozen,side,'duration');timed('iceDebuff','冰寒','debuff',entity.iceDebuff,'round','duration');
        Object.entries(entity.elementCombatBuffs||{}).forEach(([key,effect])=>timed('equipment:'+key,names[key]||'元素強化','buff',effect,'trigger','remainingTriggers'));
        const pet=side==='player'&&entity.petShieldTurns>0?count(entity.classShields?.shield_generator)||0:0;
        if(pet)add('petShield','寵物護盾','buff',true,'enemyAction',entity.petShieldTurns,{amount:pet,detail:'敵方出手後扣除一次，重放時補滿並刷新。'});
        if(Number(entity.shield)>pet)add('shield','護盾','buff',true,'shield',undefined,{amount:count(entity.shield-pet),detail:'剩餘可吸收傷害；受傷消耗，沒有固定回合期限。'});
        if(side==='enemy'){
            timed('equipmentAffixPoison','中毒','debuff',entity.equipmentAffixPoison,'enemy','duration',{description:'裝備詞綴 · 劇毒，在怪物出手前扣血。'});
            timed('equipmentAffixDefenseBreak','破甲','debuff',entity.equipmentAffixDefenseBreak,'enemy','duration',{description:'裝備詞綴 · 破甲，暫時降低怪物防禦。'});
            if(Number(entity.monsterSkillShield)>0)add('monsterShield','技能護盾','buff',true,'shield',undefined,{amount:count(entity.monsterSkillShield)});
            (entity.monsterSkillBuffs||[]).forEach(effect=>timed('monsterBuff:'+effect.type,'攻擊提升','buff',effect,'enemy','remainingActions'));
            timed('counter','反擊姿態','buff',entity.monsterCounterStance,'hit','remainingHits');
            if(entity.monsterSkillRevive&&!entity.monsterSkillRevive.used)add('revive','復生準備','buff',true,'trigger',1);
            for(const [key,name] of [['enemyAttackDown','攻擊降低'],['enemyDefenseDown','防禦降低'],['enemyGaugePenalty','速度降低']])timed('shared:'+key,name,'debuff',sharedEffects[key],'enemy','actions');
        }else{
            const active=entity.sharedSkillEffects||{};
            for(const [key,name,unit,field] of [['precisionBuff','凝神','player','actions'],['dodgeBuff','閃避提升','hit','hits'],['reactiveGuard','玄甲反震','hit','hits'],['damageReduction','減傷','hit','hits']])timed('shared:'+key,name,'buff',active[key],unit,field);
            timed('shared:slow','速度降低','debuff',active.playerGaugePenalty,'player','actions');
            const runtime=entity.classCombat||{},entry=classes?.catalog?.[entity.class];
            timed('class:self','天人合一','buff',runtime.selfStatBuff,'player','actions');
            (runtime.incomingReductions||[]).forEach(effect=>timed('class:reduction:'+effect.source,'職業減傷','buff',effect,'hit','hits'));
            timed('class:counter','反擊陣','buff',runtime.counterStance,'hit','hits');
            if(Number(runtime.nextActiveSkillMultiplier)>1)add('class:next','下次技能強化','buff',true,'trigger',1);
            if(Number(runtime.swordStacks)>0)add('class:stacks',entry?.mechanic?.name||'劍勢','buff',true,'condition',undefined,{stacks:runtime.swordStacks,detail:'命中時疊加；落空或受控依原規則清除。'});
            if(entity.tempBuffs?.dodgeNext)add('temp:dodgeNext','必定閃避','buff',true,'trigger',1);
            const passive=entity.sharedPassiveCombat||{},p=passive.runtime||{};
            if(Number(p.braveryStacks)>0)add('passive:bravery','愈戰愈勇','buff',true,'condition',undefined,{stacks:p.braveryStacks,detail:'普通攻擊疊加，本場戰鬥持續。'});
            if(p.guardCounterReady&&passive.selected?.includes('yi-shou-wei-gong'))add('passive:counter','以守為攻','buff',true,'trigger',1);
            if(passive.carry?.pursuitReady&&passive.selected?.includes('cheng-sheng-zhui-ji'))add('passive:pursuit','乘勝追擊','buff',true,'trigger',1);
        }
        const groups=new Map();
        rows.forEach(row=>{const key=row.id+':'+row.unit;let group=groups.get(key);if(!group){group={...row,id:key,layers:[],stacks:0};groups.set(key,group);}group.layers.push({remaining:row.remaining,stacks:row.stacks,paused:row.paused});group.stacks+=row.stacks;});
        return [...groups.values()].map(row=>{
            const remaining=row.layers.map(l=>l.remaining).filter(n=>n!==null);row.remaining=remaining.length?Math.min(...remaining):null;
            row.mixed=new Set(remaining).size>1;const prefix=row.mixed?'最近到期 ':'剩 ';
            row.label=row.unit==='shield'?`吸收 ${row.amount}`:row.remaining!==null?`${prefix}${row.remaining} ${units[row.unit]||'回合'}`:row.unit==='permanent'?'常駐':'持續中';
            if(row.unit==='enemyAction')row.label=`吸收 ${row.amount} · 敵方剩 ${row.remaining} 次出手`;
            if(row.paused)row.label+='（凍結中）';return row;
        });
    }
    function snapshot(player={},enemy={},systems={}){
        const shared=systems.shared||root.SharedSkillSystem,monster=systems.monster||root.MonsterSkillSystem,classes=systems.classes||root.ClassUltimateSystem;
        const focus=player.sharedActiveCombat||{},state=typeof gameState==='object'&&gameState?.player===player?gameState:null,owned=state&&root.ClassTalents?.skills?root.ClassTalents.skills(state):player.skills;const skills=(Array.isArray(owned)?owned:[]).map(id=>shared?.getScaledSkill(id,player.level||1,focus.focusId===id?focus.focusRanks:0)).filter(Boolean).map(skill=>skillRow(skill,player.sharedActiveCombat,'player'));
        const runtime=enemy.skillRuntime,enemySkills=(runtime?.skillIds||enemy.skillLoadout?.skillIds||[]).map(id=>monster?.getSkill(id)).filter(Boolean).map(skill=>skillRow(skill,runtime,'enemy'));
        return {player:{skills,statuses:collect(player,'player',{},classes)},enemy:{skills:enemySkills,statuses:collect(enemy,'enemy',player.sharedSkillEffects||{},classes)}};
    }
    const api=Object.freeze({snapshot});root.PixelBattleStatus=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
