'use strict';
const {chromium}=require('playwright');
const {pickClass}=require('./pixel-pager-helpers.cjs');

// Run the live browser UI, ATB, victory pipeline, save and return for every floor.
// The scheduler advances the real battle interval only; no calls to finish/settle.
async function exercise(p,realms,role='護法真君'){
    const errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});
    await p.addLocatorHandler(p.locator('#pixel-opening[open]'),()=>p.locator('#po-film-skip').click());
    await p.goto('http://127.0.0.1:8322');
    await p.click('#new-game-btn');
    await p.fill('#character-name','五行驗收');
    await pickClass(p,role);
    await p.click('#confirm-character-btn');
    await p.getByText('方案一',{exact:true}).click();
    await p.click('#confirm-skill-btn');
    await p.waitForFunction(()=>window.PixelWorld?.active);
    const setup=await p.evaluate(()=>{
        PixelSettings.update({motion:'reduce'});
        const s=gameState,player=s.player;
        player.level=1000;
        player.expToNext=1e12;
        player.skills=[];
        s.autoEquipment.enabled=false;
        s.autoEquipment.autoSalvage=false;
        s.inventory=[];
        ClassTalents.ensure(s).ranks={'attack-01':5,'defense-01':5,'support-01':5};
        const reason=ClassTalents.validate(s,s.classTalents.ranks,100);
        if(reason)throw Error(reason);
        recalculateStats();
        const now=performance.now.bind(performance),interval=window.setInterval;
        let offset=0;
        performance.now=()=>now()+offset;
        window.setInterval=(fn,ms,...args)=>{
            if(ms===50&&String(fn).includes('atbPausedUntil')){
                window.stepBattle=()=>{offset+=200;fn()};
                return 0;
            }
            return interval(fn,ms,...args);
        };
        Math.random=()=>.5;
        return {level:player.level,atk:player.atk,def:player.def,hp:player.maxHp};
    });
    const rows=[];
    for(const realm of realms){
        const count=await p.evaluate(id=>PixelElements.floors(id).length,realm);
        if(count!==15)throw Error(realm+' floor count '+count);
        for(let index=0;index<count;index++){
            const entry=await p.evaluate(({realm,index})=>{
                const f=PixelElements.floors(realm)[index],s=gameState;
                s.player.hp=s.player.maxHp;
                s.player.ap=100;
                s.apRegenTime=s.hpRegenTime=Date.now();
                PixelServiceAccess.withContinuation('elements',()=>PixelElements.open(realm,f.floor.floor));
                const shardType=f.realm.shardType;
                const before={gold:s.player.gold,exp:s.player.exp,kills:s.stats.kills,progress:s.battleProgress,
                    essence:s.zodiac.shards[shardType],used:s.dailyBattleGold?.usedAp||0};
                window.stepBattle=null;
                document.querySelector('[data-element-start]').click();
                document.querySelector('.pe5-confirm .pj-primary').click();
                if(s.player.ap!==100-f.floor.ap||s.pixelBattle?.paidAp!==f.floor.ap||s.pixelBattle?.challenge?.realmId!==realm||
                    s.currentZodiacFloor?.floor.floor!==f.floor.floor||!s.activeEncounter?.enemySkillRuntime||
                    !window.stepBattle)throw Error('entry '+f.key);
                document.querySelector('.atb-auto[aria-pressed=false]')?.click();
                return {key:f.key,before,shardType,ap:f.floor.ap,rewards:f.floor.rewards};
            },{realm,index});
            const row=await p.evaluate(async({key,before,shardType,ap,rewards})=>{
                let steps=0;
                for(;steps<2000&&PixelBattle.phase==='combat';steps++){
                    if(steps%50===0)await new Promise(resolve=>setTimeout(resolve,10));
                    window.stepBattle();
                }
                const s=gameState,receipt=s.pixelBattle;
                const [lo,hi]=rewards.shardAmount;
                const expected=.5<rewards.shardChance?lo+Math.floor(.5*(hi-lo+1)):0;
                const result={key,steps,outcome:receipt?.outcome,ap,gold:s.player.gold-before.gold,
                    exp:s.player.exp-before.exp,essence:s.zodiac.shards[shardType]-before.essence};
                const amount=type=>receipt?.rewards?.find(reward=>reward.type===type)?.amount||0;
                const {budget,usedAp}=s.dailyBattleGold||{};
                const earned=Math.floor(budget*Math.min(100,before.used+ap)/100)-Math.floor(budget*before.used/100);
                Object.assign(result,{paidAp:receipt?.paidAp,dailyGold:receipt?.dailyGold,usedAp,budget});
                if(receipt?.outcome!=='victory'||!receipt.challengeResult?.cleared||
                    !budget||receipt.paidAp!==ap||usedAp!==Math.min(100,before.used+ap)||receipt.dailyGold!==earned||
                    (earned>0&&!document.body.innerText.includes('靈石已含每日勝場獎勵 +'+earned+'。'))||
                    receipt.rewards.find(r=>r.type==='gold')?.dailyGold!==earned||
                    !s.zodiac.progress[key]?.cleared||!s.zodiacCodex[key]||s.currentZodiacFloor||
                    s.stats.kills!==before.kills+1||s.battleProgress!==getBattleProgressValue(before.progress+1)||
                    result.gold!==amount('gold')||result.exp!==amount('exp')||result.essence!==amount('essence')||
                    !(result.gold>0&&result.exp>0)||result.essence!==expected)
                    throw Error(JSON.stringify({...result,expected,phase:PixelBattle.phase,hp:s.player.hp}));
                return result;
            },entry);
            await p.getByRole('button',{name:'返回五行秘境',exact:true}).click({timeout:5000});
            await p.evaluate(({key,shardType,before,row})=>{
                const s=gameState,slot=Object.values(PixelSlotsUI.slots().slots).find(x=>x?.player?.name==='五行驗收');
                if(!slot||slot.pixelBattle||s.pixelBattle||!slot.zodiac.progress[key]?.cleared||!slot.zodiacCodex[key]||
                    slot.dailyBattleGold?.usedAp!==row.usedAp||slot.dailyBattleGold?.budget!==row.budget||
                    s.player.gold!==before.gold+row.gold||s.player.exp!==before.exp+row.exp||
                    s.zodiac.shards[shardType]!==before.essence+row.essence||
                    slot.stats.kills!==before.kills+1||slot.player.gold!==s.player.gold||slot.player.exp!==s.player.exp||
                    slot.zodiac.shards[shardType]!==s.zodiac.shards[shardType])throw Error('save '+key);
            },{...entry,row});
            rows.push(row);
        }
    }
    await p.locator('[data-element-tab=codex]').click();
    const count=await p.locator('.pe5-codex-head').innerText();
    if(rows.length===75&&(rows.at(-1).usedAp!==100||rows.reduce((sum,r)=>sum+r.dailyGold,0)!==rows[0].budget))
        throw Error('daily victory budget mismatch');
    if(new Set(rows.map(r=>r.key)).size!==realms.length*15||!count.includes(rows.length+' / 75')||errors.length)
        throw Error(JSON.stringify({count,errors}));
    return {setup,rows,count,overflow:await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)};
}

(async()=>{
    const browser=await chromium.launch();
    try{
        const page=await browser.newPage({viewport:{width:1440,height:900}});
        const result=await exercise(page,['metal','wood','water','fire','earth']);
        console.table(result.rows);
        console.log(result.setup,result.count);
    }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
