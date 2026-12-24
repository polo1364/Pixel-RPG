'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pickClass}=require('./pixel-pager-helpers.cjs');

async function run(page){
    // Give the isolated browser a callback inside one battle tick, before
    // the turn routine. Both helpers close over the real battle runtime.
    await page.route('**/game.js*',async route=>{
        const response=await route.fetch();
        const src=await response.text();
        assert.match(src,/modifyCultivationPetDamage\(raw\)/);
        assert.match(src,/const hit=applyPlayerIncomingHit\(/);
        await route.fulfill({response,body:src.replace('productionTurnHooks.playerAction = turnContext =>',
            'if(battleOptions.probe)return battleOptions.probe(applyPlayerIncomingHit,modifyCultivationPetDamage);productionTurnHooks.playerAction = turnContext =>')});
    });
    // Expose the private encounter counter in this isolated response only.
    await page.route('**/pixel-world-view.js*',async route=>{
        const response=await route.fetch();
        await route.fulfill({response,body:(await response.text()).replace('function resetEncounters()',
            'window.testDistance=()=>{resetEncounters();return encounterRemaining};function resetEncounters()')});
    });
    await page.addLocatorHandler(page.locator('#pixel-opening[open]'),()=>page.locator('#po-film-skip').click());
    await page.goto('http://127.0.0.1:8322');
    await page.click('#new-game-btn');
    await page.fill('#character-name','共通天賦');
    await pickClass(page,'劍仙真君');
    await page.click('#confirm-character-btn');
    await page.getByText('方案一',{exact:true}).click();
    await page.click('#confirm-skill-btn');
    await page.waitForFunction(()=>window.PixelWorld?.active);
    const results=await page.evaluate(()=>{
        const s=gameState,p=s.player,T=ClassTalents,C=ClassTalentCombat,S=ClassTalentSystems,K=SharedSkillSystem;
        p.level=100;
        p.skills=K.catalog.filter(k=>k.type==='active').slice(0,3).map(k=>k.id);
        const ct=T.ensure(s),nodes=T.getNodes(s).filter(n=>/^\d\d$/.test(n.key));
        const rows=[],savedBattle=s.pixelBattle;
        function probe(read,{guard=false,roll=.99}={}){
            const previous={PixelATB,PixelBattle,setInterval};
            let tick,cancel,result;
            try{
                window.PixelBattle={...PixelBattle,controls:{}};
                window.PixelATB={...PixelATB,start:()=>({
                    tick:()=>({actor:'enemy',command:{kind:'enemy'}}),stop(){},move:{}
                })};
                window.setInterval=(fn,ms)=>{if(ms===50)tick=fn;return 0};
                p.hp=p.maxHp;
                const enemy=generateEnemy(REGIONS[0],false);
                Object.assign(enemy,{affixEffects:{},hp:10000,maxHp:10000});
                cancel=battle(enemy,()=>{},()=>{},{rng:()=>roll,initialAtbState:{waiting:{guard}},
                    probe:(hit,pet)=>{result=read(raw=>hit(raw,{alreadyDefended:true,allowDodge:false,reactive:false}).damage,pet)}});
                tick();
                return result;
            }finally{cancel?.();Object.assign(window,previous)}
        }
        function ab(id,read,expected){
            const n=nodes.find(n=>n.id===id);
            function sample(rank){
                s.pixelBattle=savedBattle;
                ct.ranks=rank?{[id]:rank}:{};
                ct.focusSlot=0;
                delete p.classCombat;
                p.sharedActiveCombat=K.createActiveCombatState(p.skills);
                p.shield=0;
                recalculateStats();
                return read(rank);
            }
            try{
                const a=sample(0),b=sample(n.maxRank);
                const ok=Number.isFinite(a)&&Number.isFinite(b)&&
                    (typeof expected==='function'?expected(a,b):expected===undefined?b>a:Math.abs(b-a-expected)<1e-7);
                rows.push({id,name:n.name,a,b,ok});
            }catch(e){rows.push({id,error:String(e),ok:false});}
        }
        const stats={
            'attack-01':['atk'],'attack-03':['crit',3],'attack-04':['armorPen',5],
            'attack-05':['bossDmg',4.5],'attack-06':['critDmg',15],'attack-08':['eliteDmg',6],
            'attack-10':['comboRate',5],'attack-12':['ignoreDefense',5],
            'defense-01':['maxHp'],'defense-02':['def'],'defense-06':['dmgRed',3],
            'defense-08':['debuffResistance',9],'support-01':['speed'],'support-02':['expBonus',10],
            'support-03':['goldBonus',15],'support-05':['dropBonus',5]
        };
        for(const [id,[key,delta]] of Object.entries(stats))ab(id,()=>p[key],delta);
        function start(challenge){
            s.pixelBattle={challenge};
            return initializeClassCombat(()=>.99);
        }
        ab('attack-02',()=>{start();return C.outgoing(s,1000,'skill',false,{})},50);
        ab('attack-07',()=>{
            start();
            return K.chooseActiveSkill(p.sharedActiveCombat,{level:100,player:p,enemy:{hp:1000}}).rank;
        },2);
        ab('attack-09',()=>{start({kind:'dungeon',dungeonId:'boss'});return C.outgoing(s,1000,'normal',false,{})},90);
        ab('attack-11',()=>{start({kind:'tower',floor:101});return p.atk});
        ab('attack-13',()=>probe((hit,pet)=>pet(10000)));
        ab('attack-14',()=>{
            let miss=0;
            monsterAvoidsAttack({affixEffects:{dodgeChance:.35}},v=>{miss=v;return false});
            return 100*(1-miss);
        },5);
        const equipment=p.equipment;
        const item=type=>({type,element:'fire',elementValue:type==='weapon'?.03:.2});
        p.equipment={...equipment,weapon:item('weapon'),head:item('head'),offhand:item('shield')};
        ab('attack-15',()=>p.elementLoadout.weapon.value,.006);
        ab('defense-15',()=>p.elementLoadout.armor.fire.value+p.elementLoadout.shield.value,.08);
        p.equipment=equipment;
        let unshielded;
        ab('defense-03',rank=>{
            const without=probe(hit=>hit(1000),{roll:.04});
            if(!rank)unshielded=without;
            if(without!==unshielded)throw Error('unexpected mitigation without block reduction');
            const withShield=probe(hit=>{p.blockReduction=20;return hit(1000)},{roll:.04});
            if(withShield!==(rank?Math.floor(without*.8):without))throw Error('wrong shield mitigation');
            return without-withShield;
        });
        ab('defense-04',()=>{start();p.hp=1;applyClassCombatEvent('afterAction',{completed:true});return p.hp});
        ab('defense-05',()=>{start();return C.criticalTaken(s,1000)},-90);
        ab('defense-07',()=>probe(hit=>hit(1000),{guard:true}),(a,b)=>a>b&&Math.abs(a*50/60-b)<=1);
        ab('defense-09',()=>S.refund(s,20),10);
        const incoming=direct=>applyClassCombatEvent('incomingHit',{direct,damage:1000}).damage;
        ab('defense-10',()=>{start();return incoming(false)},-100);
        ab('defense-11',()=>{start({kind:'tower',floor:1});return getClassShieldAmount('tower')});
        ab('defense-12',()=>{start();incoming(true);return incoming(true)},-100);
        ab('defense-14',()=>{start({kind:'dungeon',difficulty:'abyss'});return incoming(true)},-50);
        const companions=s.companions,active=Object.keys(ZODIAC_COMPANIONS)[0];
        s.companions={...companions,active,owned:[{id:active,level:1,skills:[{effect:{atk:100}}]}]};
        ab('defense-13',()=>applyCompanionPassiveSkills().atk);
        s.companions=companions;
        ab('support-04',()=>start().ultimateGauge,3);
        ab('support-06',()=>getPotionRecovery(1000),200);
        const rule={ap:10,dailyLimit:3};
        ab('support-07',()=>S.dungeon(s,'easy',rule).ap,-2);
        ab('support-08',()=>S.craft(s),6);
        ab('support-09',()=>S.dungeon(s,'abyss',rule).dailyLimit,1);
        ab('support-10',()=>S.enhancement(s,50),2.5);
        ct.passiveId=K.catalog.find(k=>K.getPassiveBonuses([k.id],100).attackPercent)?.id;
        ab('support-11',()=>p.atk);
        ct.passiveId=null;
        ab('support-12',rank=>{
            const before=JSON.stringify(ct.materialRemainders);
            S.material(s,1,'herb');
            if(JSON.stringify(ct.materialRemainders)!==before)throw Error('preview changed material remainder');
            S.material(s,1,'herb',true);
            if((ct.materialRemainders?.herb||0)!==rank*5)throw Error('incorrect material carry');
            const changed={player:{...p,class:'鐵壁真君'},classTalents:structuredClone(ct)};
            if(T.migrate(changed).materialRemainders)throw Error('carry kept on class change');
            return S.material(s,20,'herb',true);
        },3);
        ab('support-14',()=>showEndlessBuffSelection({native:true}).length,1);
        ab('support-15',()=>S.offline(s,{goldReward:100,expReward:100,twoLevelExpCap:500}).expReward,10);
        ab('support-16',()=>{
            const rng=Math.random;
            try{Math.random=()=>.5;return testDistance()}finally{Math.random=rng}
        });
        ab('support-13',rank=>{
            ct.ranks=Object.fromEntries(T.getNodes(s).filter(n=>n.tree==='support'&&n.row<=8&&
                (!n.choiceGroup||n.key.endsWith('l'))&&n.id!=='support-13').map(n=>[n.id,n.maxRank]));
            if(rank){
                const result=T.commit(s,{ranks:{...ct.ranks,'support-13':rank}});
                if(!result.ok)throw Error(result.reason);
            }
            return s.maxInventory||50;
        },10);
        return {rows,missing:nodes.filter(n=>!rows.some(r=>r.id===n.id)).map(n=>n.id)};
    });
    console.table(results.rows);
    assert.deepEqual(results.missing,[]);
    assert.equal(results.rows.length,46);
    assert.deepEqual(results.rows.filter(r=>!r.ok),[]);
}
(async()=>{
    const browser=await chromium.launch({headless:true});
    try{await run(await browser.newPage())}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
