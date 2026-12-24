// Battle-only state lives on classCombat so that suspended encounters resume exactly.
(function(root){
    'use strict';
    const rank=(state,id)=>root.ClassTalents?.rank(state,id)||0;
    const pct=(value,percent)=>Math.floor(value*percent/100);
    const hpPercent=p=>100*p.hp/Math.max(1,p.maxHp);
    const protectedByShield=p=>p.shield>0;
    const stance=(r,id)=>r.incomingReductions?.some(effect=>effect.source===id&&effect.hits>0);
    const challenge=state=>state.pixelBattle?.challenge;
    const cooldowns=p=>p.sharedActiveCombat?.cooldowns||{};
    function reduce(p,amount,all=false,exclude){
        const cd=cooldowns(p);
        const keys=Object.keys(cd).filter(k=>k!==exclude&&cd[k]>0).sort((a,b)=>cd[b]-cd[a]);
        for(const key of all?keys:keys.slice(0,1)) cd[key]=Math.max(0,cd[key]-amount);
    }
    function charge(r,amount){
        const limit=r.ultimateLimit||12;
        r.ultimateGauge=Math.min(limit,r.ultimateGauge+amount);
        r.ultimateReady=r.ultimateGauge>=limit;
    }
    function talentRanks(state){
        if(!Object.keys(state.classTalents?.ranks||{}).length)return null;
        // Each class uses the same A-E slots and two independent choice pairs.
        // aa = attack-a, db = defense-b, s8r = support-8r, etc.
        const t={};
        for(const tree of ['attack','defense','support']){
            for(const slot of ['a','b','c','d','e','5l','5r','8l','8r']) t[tree[0]+slot]=rank(state,tree+'-'+slot);
        }
        t.guard=rank(state,'defense-07');
        t.attackBonus=root.ClassTalents.attackBonus(state.classTalents.ranks);
        return t;
    }
    function setup(state){
        const p=state.player,r=p.classCombat;
        if(!r)return;
        const t=talentRanks(state);
        if(!t)return;
        r.talents=t;
        r.ultimateLimit=p.class==='道法真君'&&t.sc?11:p.class==='靈智真君'&&t.se?9:12;
        r.singleActive=!!(t.ad||t.dd||t.sd);
        const carry=p.class==='狂戰真君'&&t.se&&state.classTalents.nextCharge===6?6:0;
        charge(r,rank(state,'support-04')+carry);
        delete state.classTalents.nextCharge;
        if(p.sharedActiveCombat){
            p.sharedActiveCombat.focusId=p.skills?.[state.classTalents.focusSlot]||null;
            p.sharedActiveCombat.focusRanks=rank(state,'attack-07');
        }
        if(p.class==='影殺真君')r.freeDodges=t.dc;
        if(p.class==='劍仙真君')r.swordStacks=t.sb*2;
    }
    function stats(state,p){
        const t=p.classCombat?.talents||talentRanks(state);
        if(!t)return;
        const c=challenge(state);
        if(p.classCombat&&c?.kind==='tower'){
            const floors=Math.max(0,c.floor-(state.endlessMode?.talentStartFloor||1));
            p.atk+=pct(p.atk,rank(state,'attack-11')*.5*Math.min(10,Math.floor(floors/10)));
        }
        if(p.class==='護法真君')p.atk+=pct(p.def,15*t.ac);
        if(p.class==='影殺真君')p.dodge=Math.min(100,p.dodge+1.5*t.da);
        if(p.class==='道法真君'){p.crit=Math.min(50,p.crit+3*t.ac);p.debuffResistance=Math.min(100,p.debuffResistance+10*t.db)}
        if(p.class==='鐵壁真君'){
            p.atk+=Math.floor(p.maxHp*(6*t.aa+12*t.ac)/1000);
            p.def+=pct(p.def,25*t.d5l);
        }
    }
    function speed(p){
        const r=p.classCombat,t=r?.talents;
        if(!t)return 1;
        const shield=protectedByShield(p);
        let bonus=r.hasteTurns?r.haste:0;
        switch(p.class){
            case '護法真君':bonus+=(shield?8*t.sc:0)-8*t.d5l;break;
            case '狂戰真君':if(hpPercent(p)<50)bonus+=6*t.sb;break;
            case '鐵壁真君':bonus+=(shield?6*t.sc:0)-5*t.d5l;break;
            case '劍仙真君':if(fullSword(r))bonus+=10*t.s5l;break;
            case '雲霄真君':if(shield)bonus+=2*t.sa;break;
        }
        return 1+bonus/100;
    }
    function maxSword(r){return 4+r.talents.ab+r.talents.ac}
    function fullSword(r){return r.swordStacks===maxSword(r)}
    function sword(r,event,input,rng){
        const t=r.talents;
        if(event==='beforeDamage')return {damageMultiplier:1+(r.swordStacks||0)*(.025+.002*t.aa)};
        if((event==='afterAction'&&(input.controlled||input.completed===false))||event==='afterAttack'&&(input.controlled||input.hit===false)){
            if(!r.keepSword)r.swordStacks=t.db?Math.ceil(r.swordStacks/2):0;
            if(t.d8r&&input.hit===false)r.guardNext=20;
        }else if(event==='afterAttack'&&input.hit){
            const before=r.swordStacks;
            r.swordStacks=Math.min(maxSword(r),before+1+(t.sa&&rng()<t.sa*.1?1:0)+(r.extraStack||0));
            delete r.extraStack;
            r.gainedSword=r.swordStacks>before;
            r.filledSword=r.gainedSword&&fullSword(r);
        }else return {};
        return {swordStacks:r.swordStacks};
    }
    function ultimate(r,input,cmd){
        const t=r.talents,atk=input.atk,hp=input.maxHp,first=cmd[0];
        const shield=percent=>{if(percent)cmd.push({type:'shield',amount:pct(hp,percent),shieldSource:'talent_ultimate'})};
        const healing=percent=>{if(percent)cmd.push({type:'heal',amount:pct(hp,percent)})};
        switch(r.className){
            case '護法真君':
                first.amount+=pct(hp,2*t.dd);
                if(t.de)Object.assign(cmd[1],{percent:25,hits:4});
                if(t.ad)cmd.push({type:'damage',amount:pct(atk,40*t.ad)});
                healing(3*t.sd);
                break;
            case '狂戰真君':
                first.amount=pct(atk,320+20*t.ad);
                first.canCrit=!!t.ae;
                first.halfCrit=!!t.ae;
                if(t.de&&input.hp<hp*.3){
                    healing(25);
                    cmd.push({type:'incomingDamageReduction',hits:2,percent:30,source:'blood_sacrifice'});
                }
                break;
            case '影殺真君':
                if(t.ae)for(let hit=4;hit<=5;hit++)cmd.push({...first,hit});
                cmd.forEach((hit,i)=>{
                    hit.amount=pct(atk,95+5*t.ad+(i===0?35*t.a8l:0));
                    if(i===cmd.length-1)hit.critBonus=20*t.a8r;
                });
                shield(t.dd*cmd.length);
                r.freeDodges+=t.de;
                break;
            case '道法真君':
                Object.assign(cmd[1],{atkPercent:18+2*t.ad,defPercent:18+2*t.dd,speedPercent:18+2*t.sd,actions:t.se?5:3});
                shield(15*t.de);
                break;
            case '鐵壁真君':
                first.amount=pct(hp,30+3*t.dd);
                if(t.de)Object.assign(cmd[2],{percent:20,hits:5});
                r.immortalHit=pct(hp-input.hp,40*t.ae);
                break;
            case '劍仙真君':
                first.amount=pct(atk,300+15*t.ad+r.swordStacks*(12*t.ae+5*t.a8l));
                first.armorPenPercent+=2*r.swordStacks*t.ae;
                if(t.ae)r.swordStacks=0;
                if(t.de){r.swordStacks=Math.max(2,r.swordStacks);r.sureHit=true}
                shield(4*t.dd);
                break;
            case '鏈甲真君':
                first.damageReductionPercent+=2*t.dd;
                first.counterDamage=pct(atk,80+20*t.ad);
                if(t.de)first.hits=5;
                shield(6*t.d8l);
                break;
            case '靈智真君':
                if(cmd[1]){
                    cmd[1].percent+=5*t.ad;
                    if(t.ae)r.freeCast=true;
                }
                shield(4*t.dd);
                break;
            case '雲霄真君':
                first.amount=pct(hp,22+2*t.dd);
                first.onBreak.amount=pct(atk,180+25*t.ad+35*t.a8l);
                break;
        }
    }
    function afterUltimate(state,damage,killed,hitCount,bars){
        const p=state.player,r=p.classCombat,t=r?.talents;
        if(!t)return 0;
        let heal=0;
        const haste=(turns,n)=>{if(n){r.haste=n;r.hasteTurns=turns+1}};
        switch(p.class){
            case '護法真君':
                r.refund=4*t.se;
                if(t.s8l)reduce(p,2);
                break;
            case '狂戰真君':
                heal=pct(damage,3*t.dd);
                if(t.se&&killed)state.classTalents.nextCharge=6;
                else r.refund=3*t.se;
                if(t.a8r)r.bloodHits=2;
                if(t.d8l)r.guardNext=20;
                if(t.s8l)cleanse(p);
                if(t.s8r)reduce(p,2);
                haste(2,4*t.sd);
                break;
            case '影殺真君':
                bars.player=Math.min(100,bars.player+2*t.sd*hitCount);
                if(t.se&&!killed&&(r.clones||0)<2){r.clones=(r.clones||0)+1;r.bonusAction=true}
                if(t.d8l)cleanse(p);
                if(t.d8r)r.guardNext=20;
                if(t.s8l)reduce(p,2);
                haste(2,12*t.s8r);
                break;
            case '道法真君':if(t.s8l)reduce(p,2);break;
            case '鐵壁真君':
                if(t.se)r.doubleRegen=5;
                if(t.sd)r.immune=t.sd+1;
                r.nextBonus=20*t.ad;
                r.nextBasic=pct(p.atk,40*t.a8l);
                if(t.s8l)reduce(p,2);
                break;
            case '劍仙真君':
                r.refund=t.sd;
                if(t.se)r.keepSword=4;
                r.nextNormal=30*t.a8r;
                r.extraStack=t.s8r;
                bars.player=Math.min(100,bars.player+15*t.s8l);
                haste(3,10*t.se);
                break;
            case '鏈甲真君':haste(3,10*t.s8r);break;
            case '靈智真君':
                r.refund=t.sd;
                r.nextNormal=35*t.a8l;
                r.nextSpellCrit=30*t.a8r;
                if(t.de)r.sageGuard=2;
                if(t.d8l)cleanse(p);
                if(t.d8r)r.guardNext=20;
                bars.player=Math.min(100,bars.player+15*t.s8l);
                haste(2,12*t.s8r);
                break;
            case '雲霄真君':if(t.sd)reduce(p,t.sd);if(t.s8r)cleanse(p);break;
        }
        return heal;
    }
    function cleanse(p){
        const active=[...(p.monsterSkillDebuffs||[]),...Object.values(p.monsterSkillDots||{})].find(e=>e.remainingActions>0);
        if(active)active.remainingActions=0;
        else if(Array.isArray(p.debuffs)&&p.debuffs.length)p.debuffs.shift();
        // The combat loop may still be processing this tick and decrementing duration.
        else for(const key of ['fire','poison','ice'])if(p.elementalEffects?.[key]?.duration>0){p.elementalEffects[key].duration=0;break}
    }
    function event(state,name,ctx,result,addShield,rng=Math.random){
        const p=state.player,r=p.classCombat,t=r?.talents;
        if(!t)return;
        const gauge=n=>{if(ctx.atbState)ctx.atbState.player=Math.min(100,ctx.atbState.player+n)};
        const heal=n=>{result.heal=(result.heal||0)+pct(p.maxHp,n)};
        const shield=(n,source='talent_barrier')=>{if(n)addShield(source,pct(p.maxHp,n),pct(p.maxHp,n))};
        const triggered=!!(result.shield||result.mechanicTriggered);
        const first=name==='battleStart',hit=name==='incomingHit',after=name==='afterAction'&&ctx.completed!==false&&!ctx.controlled;
        const broken=name==='shieldBroken',cast=name==='activeSkillCast',low=hpPercent(p)<50;
        if(first&&challenge(state)?.kind==='tower')shield(2*rank(state,'defense-11'),'tower');
        if(after){
            // Low-HP characters would floor this to zero. A learned rank always heals at least 1.
            if(rank(state,'defense-04'))result.heal=(result.heal||0)+Math.max(1,pct(p.maxHp,.1*rank(state,'defense-04')));
            r.turn=(r.turn||0)+1;
            for(const key of ['hasteTurns','doubleRegen','immune','keepSword','storm','shadowLock'])if(r[key]>0)r[key]--;
            r.hitStreak=0;
            r.stepHealed=false;
            r.chainReduction=false;
        }
        if(hit){
            result.reduction=r.guardNext||0;
            r.guardNext=0;
            if(ctx.direct)r.hitStreak=(r.hitStreak||0)+1;
            if(ctx.combo||r.hitStreak>1)result.reduction+=2*rank(state,'defense-12');
            if(challenge(state)?.kind==='dungeon'&&challenge(state).difficulty==='abyss')result.reduction+=rank(state,'defense-14');
            if(!ctx.direct)result.reduction+=2*rank(state,'defense-10');
        }
        switch(p.class){
            case '護法真君':
                if(first&&t.sb){
                    result.shieldCap=pct(p.maxHp,12+t.da+3*t.dc);
                    result.shield=Math.min(result.shieldCap,pct(p.maxHp,(10+t.da)*(t.d5l?1.2:1)));
                    result.shieldSource='guardian_aegis';
                }
                if(result.shield||triggered){
                    r.nextFlat=pct(result.shield||result.nominalShield||0,30*t.ab);
                    if(t.a8l)r.guardianCounter=pct(p.atk,35);
                    heal(2*t.d5r);
                    if(first)r.startGauge=6*t.s5l;else gauge(6*t.s5l);
                }
                if(broken){
                    if(t.a5r)r.nextBonus=20;
                    if(t.d8l)r.guardNext=20;
                    if(!r.breaks)charge(r,2*t.s5r);
                    if((r.breaks||0)<t.sa)charge(r,1);
                    r.breaks=(r.breaks||0)+1;
                }
                if(hit){
                    if(protectedByShield(p))result.reduction+=5*t.dc;
                    const effect=r.incomingReductions?.[0];
                    if(effect?.source==='guardian_domain'&&effect.hits===1){
                        r.domainEnds=true;
                        if(t.d8r)cleanse(p);
                        gauge(20*t.s8r);
                    }
                }
                break;
            case '狂戰真君':
                if(hit){
                    if(hpPercent(p)<30)result.reduction+=8*t.db;
                    if(t.sa&&rng()<.05*t.sa)charge(r,1);
                }
                if((first||name==='afterIncomingHit')&&low&&!r.bloodTriggered){
                    r.bloodTriggered=true;
                    if(t.sc)reduce(p,2,true);
                    if(t.a8l)r.nextBonus=30;
                    shield(8*t.d5r);
                    charge(r,2*t.s5r);
                }
                if(after&&ctx.hit&&low)gauge(5*t.s5l);
                break;
            case '影殺真君':
                if(name==='crit'){
                    if(t.sa&&rng()<.1*t.sa)reduce(p,1);
                    if(result.gaugeGain){
                        if(t.ab)r.pendingCrit=15;
                        if(t.a5r)r.pendingNormal=10;
                        if(!r.stepHealed){heal(t.d5l);r.stepHealed=true}
                        if(t.sb&&!r.shadowLock){charge(r,1);r.shadowLock=3}
                    }
                }
                if(after){
                    if(r.pendingCrit){r.nextCrit=r.pendingCrit;delete r.pendingCrit}
                    if(r.pendingNormal){r.nextNormal=r.pendingNormal;delete r.pendingNormal}
                }
                if(name==='dodge'){
                    if(t.db)r.sureCrit=true;
                    shield(3*t.d5r);
                    if(!r.dodged)charge(r,2*t.s5l);
                    r.dodged=true;
                    gauge(8*t.s5r);
                }
                break;
            case '道法真君':
                if(hit&&!ctx.direct&&r.selfStatBuff)result.reduction+=25*t.d8l;
                if(cast){
                    heal(t.d5r);
                    if(!r.firstSpell)charge(r,t.s5l);
                    r.firstSpell=true;
                    gauge(5*t.s5r);
                }
                if(after&&r.selfStatBuff?.actions===1&&!r.selfStatBuff.justApplied){
                    r.nextSkill=20*t.a8r;
                    shield(6*t.d8r);
                    charge(r,2*t.s8r);
                }
                break;
            case '鐵壁真君':
                if(after){
                    if((result.heal||0)+p.hp>p.maxHp)gauge(6*t.s5l);
                    if(t.sb&&r.turn%6===0)cleanse(p);
                }
                if(hit&&low)result.reduction+=15*t.dc;
                if(hit&&stance(r,'bulwark_immortal')){
                    if(!ctx.direct)result.reduction+=30*t.d8r;
                    if(r.incomingReductions[0].hits===1){r.afterHeal=6*t.d8l;charge(r,2*t.s8r)}
                }
                if(name==='afterIncomingHit'){
                    if(r.afterHeal){heal(r.afterHeal);delete r.afterHeal}
                    if(low&&!r.halfHp){charge(r,2*t.s5r);r.halfHp=true}
                }
                break;
            case '劍仙真君':
                if(name==='afterAttack'){
                    if(r.gainedSword)shield(2*t.d5l);
                    if(r.filledSword){
                        if(t.sc)reduce(p,1,true);
                        if(t.s5r)reduce(p,1);
                    }
                    r.gainedSword=r.filledSword=false;
                }
                if(name==='crit'&&!r.swordHealed){heal(2*t.d5r);r.swordHealed=true}
                if(after)r.swordHealed=false;
                if(hit&&fullSword(r))result.reduction+=8*t.dc+(!ctx.direct?20*t.d8l:0);
                break;
            case '鏈甲真君':
                if(hit&&triggered){
                    result.extraCounter=pct(p.atk,15*t.aa);
                    if(t.a5r)r.nextBonus=12;
                    r.afterHeal=2*t.d5l;
                    if(t.sa&&rng()<.2*t.sa)charge(r,1);
                    if(!r.firstChain)charge(r,2*t.s5l);
                    r.firstChain=true;
                    if(t.s5r&&!r.chainReduction){reduce(p,1);r.chainReduction=true}
                    gauge(10*t.sc);
                }
                if(broken&&t.d5r)r.guardNext=15;
                if(name==='afterIncomingHit'&&r.afterHeal){heal(r.afterHeal);delete r.afterHeal}
                // 怒鏈 only applies to counters made while the stance is up. The last hit removes the stance before counter() runs.
                if(hit)r.inArray=!!r.counterStance?.hits;
                if(hit&&r.counterStance?.hits){
                    // Pay the stance heal after surviving the hit, alongside 鏈式防禦.
                    if(t.sd)r.afterHeal=(r.afterHeal||0)+t.sd;
                    if(!r.firstCounter)result.extraCounter=(result.extraCounter||0)+pct(p.atk,40*t.a8l);
                    r.firstCounter=true;
                    if(r.counterStance.hits===1){
                        r.firstCounter=false;
                        result.extraCounter=(result.extraCounter||0)+pct(p.atk,200*t.ae);
                        if(t.d8r)cleanse(p);
                        gauge(20*t.s8l);
                        if(t.se){reduce(p,Infinity);charge(r,4)}
                    }
                }
                break;
            case '靈智真君':
                if(cast){
                    if(t.da)addShield('sage_barrier',pct(p.maxHp,t.da),pct(p.maxHp,6));
                    if(result.reduceSkillCooldown){
                        r.nextSkill=3*t.aa;
                        if(t.db)r.guardNext=15;
                        const amount=1+(t.sa&&rng()<.15*t.sa?1:0);
                        if(t.sc){reduce(p,amount,true,ctx.skillId);delete result.reduceSkillCooldown}
                        else result.reduceSkillCooldown.amount=amount;
                        heal(2*t.d5l);
                        if(!r.firstSage)charge(r,2*t.s5l);
                        r.firstSage=true;
                    }
                }
                if(hit){
                    const active=Object.values(cooldowns(p)).filter(n=>n>0).length;
                    result.reduction+=active?3*active*t.dc:5*t.d5r;
                    if(r.sageGuard>0){r.sageGuard--;result.reduction+=40}
                }
                if(name==='afterAttack'&&ctx.hit)gauge(5*t.s5r);
                break;
            case '雲霄真君':
                if(hit&&p.classShields?.cloud_canopy>0)result.reduction+=20*t.de+(!ctx.direct?25*t.d8l:0);
                if(after&&protectedByShield(p))heal(.5*t.sb);
                if(after&&triggered){
                    if(t.d5r)cleanse(p);
                    if(r.cloudRegens===1)charge(r,2*t.s5r);
                }
                if(broken&&['cloud_canopy','cloud_aegis'].includes(ctx.shieldSource)){
                    if(t.ac)r.storm=2;
                    if(t.a5r)r.nextBonus=18;
                    charge(r,2*t.sc);
                    if(ctx.shieldSource==='cloud_canopy'){
                        r.breakHeal=10*t.de;
                        if(t.d8r)r.guardNext=20;
                        if(t.se)reduce(p,Infinity,true);
                        r.pendingGauge=20*t.s8l;
                    }else{
                        r.breakHeal=4*t.d5l;
                        r.pendingGauge=12*t.s5l;
                    }
                }
                if(name==='afterIncomingHit'){heal(r.breakHeal||0);gauge(r.pendingGauge||0);r.pendingGauge=r.breakHeal=0}
                break;
        }
    }
    function block(p){
        const r=p.classCombat,t=r?.talents;
        if(!t)return 0;
        if(p.class==='劍仙真君')return .5*t.da*r.swordStacks;
        if(p.class==='道法真君'&&(r.selfStatBuff||p.buffs?.length))return 5*t.d5l;
        if(hpPercent(p)<50)return p.class==='狂戰真君'?6*t.d5l:p.class==='鐵壁真君'?8*t.d5r:0;
        return 0;
    }
    function resistance(p){
        const r=p?.classCombat;
        if(!r?.talents)return 0;
        if(p.class==='鐵壁真君'&&r.immune)return 100;
        return p.class==='鏈甲真君'&&protectedByShield(p)?15*r.talents.sb:0;
    }
    function overheal(p,amount,addShield){
        const t=p.classCombat?.talents;
        if(p.class==='鐵壁真君'&&t?.sa&&amount>0)addShield('bulwark_excess',pct(amount,20*t.sa),pct(p.maxHp,t.sc?10:6));
    }
    function critBonus(p){
        const r=p.classCombat,t=r?.talents;
        const room=Math.max(0,50-p.crit);
        if(p.class==='狂戰真君'&&t?.ac&&hpPercent(p)<30)return Math.min(5,room);
        if(p.class==='鐵壁真君'&&t?.a8r&&stance(r,'bulwark_immortal'))return Math.min(8,room);
        return 0;
    }
    function critPower(p){
        const r=p.classCombat,t=r?.talents;
        if(!t)return 0;
        const room=Math.max(0,300-p.critDmg);
        if(p.class==='影殺真君')return Math.min(room,40*t.a5l+(r.nextCrit||0));
        if(p.class==='道法真君'&&r.selfStatBuff)return Math.min(room,25*t.a8l);
        return 0;
    }
    function outgoing(state,damage,type,crit,enemy){
        const p=state.player,r=p.classCombat,t=r?.talents;
        if(!t||damage<=0)return damage;
        const basic=type==='normal',spell=type==='skill',low=hpPercent(p)<50,shield=protectedByShield(p);
        let boost=(t.attackBonus||0)+(r.nextBonus||0)+(spell?rank(state,'attack-02')+(r.nextSkill||0):0)+(basic?r.nextNormal||0:0);
        let extra=(r.nextFlat||0)+(r.immortalHit||0);
        r.nextBonus=r.nextFlat=r.immortalHit=r.nextCrit=0;
        if(spell){r.nextSkill=r.nextSpellCrit=0}
        if(basic){r.nextNormal=0;r.sureCrit=false;r.sureHit=false}
        if(challenge(state)?.kind==='dungeon'&&challenge(state).dungeonId==='boss')boost+=3*rank(state,'attack-09');
        switch(p.class){
            case '護法真君':
                if(shield)boost+=2*t.aa+(basic?8*t.a5l:0);
                if(stance(r,'guardian_domain'))boost+=12*t.a8r;
                break;
            case '狂戰真君':
                boost+=20*t.a5l+(basic&&low?12*t.a5r:0);
                if(basic&&r.bloodHits){r.bloodHits--;boost+=15}
                break;
            case '影殺真君':if(!crit)boost-=10*t.a5l;break;
            case '道法真君':
                if(spell)boost+=4*t.ab+25*t.a5l+(r.selfStatBuff?25*t.ae:0);
                if(basic)boost+=(r.selfStatBuff||p.buffs?.length?10*t.a5r:0)-20*t.a5l;
                break;
            case '鐵壁真君':
                if(hpPercent(p)>70)boost+=10*t.ab;
                if(low)boost+=8*t.a5r;
                if(basic){extra+=r.nextBasic||0;r.nextBasic=0;if(p.hp===p.maxHp)boost+=12*t.a5l}
                break;
            case '劍仙真君':
                if(basic&&fullSword(r)){
                    extra+=pct(p.atk,25*t.a5l);
                    if(t.a5r){boost+=60;r.swordStacks=0}
                }
                break;
            case '鏈甲真君':if(shield)boost+=5*t.ab;if(basic)boost-=8*t.a5l;break;
            case '靈智真君':
                if(spell)boost+=15*t.a5l+(hpPercent(enemy)>70?6*t.ab:0);
                if(basic)boost+=(!p.sharedActiveCombat?.selected?.length?10*t.a5r:0)-10*t.a5l;
                break;
            case '雲霄真君':
                if(shield)boost+=5*t.ab+12*t.a5l;
                if(r.storm)boost+=18;
                if(spell&&p.classShields?.cloud_canopy)boost+=12*t.a8r;
                break;
        }
        return Math.max(1,pct(damage,100+boost)+extra);
    }
    function skill(p,result){
        const r=p.classCombat,t=r?.talents;
        if(!t)return;
        if(p.class==='道法真君'&&t.sb)for(const effect of result.effects||[]){
            if(effect.type==='precisionBuff')effect.actions++;
            if(['damageReduction','dodgeBuff','reactiveGuard'].includes(effect.type))effect.hits++;
        }
        if(p.class==='靈智真君'&&r.freeCast){
            r.freeCast=false;r.secondCast=true;
            cooldowns(p)[result.skillId]=0;
        }
    }
    function criticalTaken(state,damage){
        const p=state.player,t=p.classCombat?.talents;
        if(!t)return damage;
        return pct(damage,100-3*rank(state,'defense-05')-(p.class==='鐵壁真君'?10*t.dc:0));
    }
    function counter(p,amount,enemy,calculate,rng){
        const r=p.classCombat,t=r?.talents;
        if(!t||!amount)return amount;
        const chain=p.class==='鏈甲真君',cloud=p.class==='雲霄真君';
        if(chain)amount+=pct(amount,15*t.a5l);
        if((chain&&t.ac)||(cloud&&t.ae)){
            // A fixed counter already ignores defense. Add only the damage recovered by penetration.
            const pen=(p.armorPen||0)+(p.ignoreDefense||0);
            const againstArmor=bonus=>calculate(amount,enemy.def,Math.min(60,pen+bonus),()=>.5);
            amount+=Math.max(0,againstArmor(chain?10:25)-againstArmor(0));
            if(rng()<p.crit/100)amount=pct(amount,Math.min(300,p.critDmg+(chain&&r.inArray?30*t.a8r:0)));
        }
        return amount;
    }
    function survive(p){
        const r=p.classCombat,t=r?.talents;
        if(!t||p.class!=='狂戰真君'||!t.dc||r.survived)return 0;
        r.survived=true;
        return 1+pct(p.maxHp,8*t.d8r);
    }
    function takeGuardianCounter(p){
        const r=p.classCombat;
        if(!r?.guardianCounter)return 0;
        const amount=r.guardianCounter;
        delete r.guardianCounter;
        return amount;
    }
    root.ClassTalentCombat=Object.freeze({setup,stats,speed,sword,ultimate,afterUltimate,event,block,resistance,overheal,critBonus,critPower,outgoing,skill,criticalTaken,counter,survive,takeGuardianCounter});
})(typeof window==='undefined'?globalThis:window);
