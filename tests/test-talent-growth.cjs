'use strict';
// One isolated production VM per new character. No saved player, level grant or victory stub.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {Worker,isMainThread,workerData}=require('node:worker_threads');
const {create,rng}=require('./pixel-combat-audit-helpers.cjs');
const {plan,route}=require('./class-talent-plans.cjs');
const {fight}=require('./talent-growth-battle.cjs');
const elements=require('./talent-growth-elements.cjs');
require('../js/class-talent-data.js');
require('../js/class-talents.js');
const classes=Object.keys(ClassTalentData.classes);
const builds=[[69,31,0],[31,69,0],[30,0,70],[51,18,31],[31,51,18],[34,33,33]];
const skills=['po-jun-jian-jue','san-cai-lian-zhan','tie-gu'];
const HOUR=3600000,DAY=24*HOUR;
// GROWTH_FULL keeps playing to the level cap, then 90 more days with every spending system on.
const full=process.env.GROWTH_FULL==='1';
const fullLimit=Number(process.env.GROWTH_LIMIT||500),afterCap=Number(process.env.GROWTH_AFTER||90);
const economy=full||process.env.GROWTH_ECONOMY==='1';
const paired=process.env.GROWTH_PAIRED==='1';
const upgradeLimit=economy||paired&&process.env.GROWTH_MAX==='1'?15:10;
const petFirst=economy&&process.env.GROWTH_HUNT==='first';
const hunt=petFirst||(economy&&process.env.GROWTH_HUNT==='1');
const randomBirth=paired||hunt||process.env.GROWTH_RANDOM==='1';
// GROWTH_SEEDED keeps the fixed three skills but gives each class the random group's seed.
const seeded=!randomBirth&&process.env.GROWTH_SEEDED==='1';
// GROWTH_SALT shifts every seed, for repeating a comparison on other draws.
const salt=Number(process.env.GROWTH_SALT||0);
// Calibration only: GROWTH_OUT picks the output folder, GROWTH_ABYSS=hp,atk,def overrides the abyss growth.
const folder=process.env.GROWTH_OUT?process.env.GROWTH_OUT:full?'tmp/talent-full'+(randomBirth?'-random':seeded?'-seeded':''):seeded?'tmp/talent-cycle-seeded':petFirst?'tmp/talent-cycle-pet-first':hunt?'tmp/talent-cycle-hunt':economy?'tmp/talent-cycle'+(randomBirth?'-random':''):paired?'tmp/talent-growth-paired-'+upgradeLimit:randomBirth?'tmp/talent-growth-random':'tmp/talent-growth';
function spendOrder(s,build,mask){
    const queues=['attack','defense','support'].map((tree,i)=>{
        const list=route(s,tree,mask),ranks=plan(list,build[i]);
        return list.flatMap(n=>Array(ranks[n.id]||0).fill(n.id));
    });
    const order=[];
    while(order.length<100){
        const spent=queues.map((q,i)=>q.length?1-q.length/build[i]:Infinity);
        order.push(queues[spent.indexOf(Math.min(...spent))].shift());
    }
    return order;
}
function run({cls,index}){
    const {start,gear}=require('./talent-growth-character.cjs');
    const f=create(),{context:c,api}=f.h;
    const build=builds[index],mask=index%4;
    const epoch=new Date(2026,0,1,8).getTime();
    let now=epoch,day=0;
    c.Date=class extends Date {
        constructor(...args){super(...(args.length?args:[now]))}
        static now(){return now}
    };
    c.Math=Object.create(Math);
    function seed(n){const v=(randomBirth||seeded?345719+classes.indexOf(paired?'影殺真君':cls)*5743:7919)+salt*1000003+day*104729+n*331;c.Math.random=rng(v);return v}
    seed(0);
    api.setLogSink(()=>{});
    c.saveGame=c.persistGameSnapshot=()=>true;
    c.showOfflineRewardsListModal=c.updateUI=c.showBattleLootReveal=()=>{};
    c.PixelServiceAccess={can:()=>true};
    const s=start(f,cls,randomBirth?null:skills.slice()),p=s.player,T=c.ClassTalents;
    assert.equal(p.level,1);
    assert.equal(s.gameDifficulty,'normal');
    if(process.env.GROWTH_FIELD){const [hp,atk,def,realm=.5]=process.env.GROWTH_FIELD.split(',').map(Number);Object.assign(vm.runInContext('FIELD_ENEMY_GROWTH',c),{hp,atk,def,realm});}
    if(process.env.GROWTH_ABYSS){const [hp,atk,def]=process.env.GROWTH_ABYSS.split(',').map(Number);vm.runInContext('ABYSS_ENEMY_GROWTH',c).hp=hp;vm.runInContext('ABYSS_ENEMY_GROWTH',c).atk=atk;vm.runInContext('ABYSS_ENEMY_GROWTH',c).def=def;}
    const birthSkills=Array.from(p.skills);
    if(!randomBirth)assert.deepEqual(birthSkills,skills);
    const floors=elements.floors(f),order=spendOrder(s,build,mask);
    const focus=birthSkills.findIndex(id=>c.SharedSkillSystem.catalog.find(row=>row.id===id)?.type==='active');
    // A passive-only draw cannot learn active skill mastery. Defer those points to other legal nodes.
    if(focus<0){
        const remaining=order.filter(id=>id!=='attack-07');
        order.splice(0,order.length,...remaining);
    }
    const results=[],daily=[],cleared=new Set(),tries=Array(75).fill(0);
    const dungeon=vm.runInContext('DUNGEONS_DATA',c);
    const firstGold=p.gold;
    let last=epoch,spent=0,m;
    function applyTalents(){
        let draft=T.ensure(s);
        if(spent===draft.peakLevel)return;
        while(spent<draft.peakLevel){
            if(focus<0){
                const next=order.findIndex((id,i)=>i>=spent&&T.check(s,draft,id,1).ok);
                if(next<0){
                    const legal=['defense','support','attack'].flatMap(tree=>route(s,tree,mask)).find(n=>n.id!=='attack-07'&&T.check(s,draft,n.id,1).ok);
                    assert.ok(legal);order.splice(spent,0,legal.id);
                }else if(next!==spent)order.splice(spent,0,order.splice(next,1)[0]);
            }
            const id=order[spent++];
            const check=T.check(s,draft,id,1);
            assert.ok(check.ok,id+' '+check.reason);
            draft=check.draft;
            if(id==='attack-07')draft.focusSlot=focus;
        }
        const result=T.commit(s,draft);
        assert.ok(result.ok,result.reason);
        const offers=s.classTalents.passiveOffers;
        if(offers.length){
            const choice=['jian-xin-tong-ming','qiang-jian-ti-po','sheng-sheng-bu-xi'].find(id=>offers.includes(id))||offers[0];
            assert.ok(T.choosePassive(s,choice).ok);
        }
        assert.equal(T.validate(s,s.classTalents.ranks,p.level),'');
    }
    function prepare(tries){
        applyTalents();
        const gold=p.gold;
        m.upgrades+=gear(f,s,tries,upgradeLimit);
        m.gearNet+=gold-p.gold;
        c.calculateSetEffects();
        api.recalculateStats();
        assert.ok(p.gold>=0&&p.hp>=0&&p.hp<=p.maxHp&&p.ap>=0&&p.ap<=p.maxAp);
    }
    function consume(){
        const reserve=1000;
        const before=p.gold;
        seed(10);m.pets=require('./talent-growth-pets.cjs').pets(f,s,day+1,reserve);
        seed(11);m.market=require('./talent-growth-market.cjs').market(f,s,day+1,reserve);
        seed(12);m.forge=require('./talent-growth-forge.cjs').forge(f,s,day+1,reserve);
        m.services=before-p.gold;
        assert.equal(m.services,m.market.marketSpent+m.pets.petGold+m.forge.reforgeGold);
        assert.ok(p.gold>=Math.min(before,reserve));
        prepare(0);
    }
    function rest(){
        // Use natural recovery between encounters. Count the wait against today's session.
        now+=15000;c.checkAndRecoverResources();
        if(p.hp<p.maxHp&&p.hpRegen>0){
            const steps=Math.ceil((p.maxHp-p.hp)*100/(p.maxHp*p.hpRegen));
            now+=steps*5000;c.checkAndRecoverResources();
        }
        return now<epoch+day*DAY+90*60000&&p.hp>0;
    }
    function battle(enc,kind,slot){
        const {enemy,challenge}=enc;
        const cost=s.pixelBattle.paidAp;
        const {gold,level,hp,maxHp,atk,def}=p;
        const result=fight(f,s,enemy,seed(slot));
        assert.ok(['victory','defeat'].includes(result.outcome));
        now+=result.seconds*1000;
        s.hpRegenTime=now;
        const win=result.outcome==='victory';
        const record=s.pixelBattle;
        let refund=0;
        seed(slot+1000);
        if(kind==='elements'){
            const receipt=elements.settle(f,s,enc,result.outcome,enemy,result.stats);
            assert.equal(receipt.cleared,win);
            refund=receipt.refunded;
            if(win){
                assert.ok(s.zodiacCodex[enc.key],enc.key);
                assert.ok(!cleared.has(enc.index));
                cleared.add(enc.index);
            }
        }else{
            record.phase='result';record.outcome=result.outcome;
            if(kind==='field'){
                if(win)c.victory(enemy,result.stats);else c.defeat();
            }else{
                const receipt=c.settleDungeonBattle(result.outcome,challenge,{native:true});
                refund=receipt.refunded||0;
            }
            elements.setup(f).finish();
            s.pixelBattle=null;
        }
        if(!win)assert.ok(!record.dailyGold);
        m.ap+=cost-refund;
        m.bonus+=record.dailyGold||0;
        m.rewards+=p.gold-gold;
        m.wins+=Number(win);m.losses+=Number(!win);
        results.push({day:day+1,kind,key:enc.key,level,hp,maxHp,atk,def,win,seconds:result.seconds,
            low:result.low,damageTaken:result.stats.totalDamageTaken,left:result.hp,enemyHp:enemy.hp,enemyMax:enemy.maxHp,cost,refund,affixes:enemy.affixes,gold:p.gold-gold,points:spent});
        prepare(1);
        return win;
    }
    function field(slot){
        const region=s.region;
        const boss=c.RegionExpeditionSystem.isFinalBattle(s.battleProgress,region);
        if(p.ap===p.maxAp||!s.apRegenTime)s.apRegenTime=now;
        p.ap--;
        const enemy=c.PixelGameDifficulty.applyEnemy(c.audit.generateEnemy(c.audit.REGIONS[region],boss),s.gameDifficulty);
        s.pixelBattle={phase:'combat',paidAp:1,rewards:[],logs:[]};
        return battle({enemy,key:enemy.name},'field',slot);
    }
    // After a loss, drop to an easier tier for a week before trying that one again.
    const lostOn={};
    function training(id,slot){
        const difficulty=(full?['abyss','hell','hard','normal','easy']:['hard','normal','easy']).find(d=>p.level>=dungeon[id].difficulties[d].level+5&&!(day-lostOn[id+'/'+d]<7)&&c.canChallengeDungeon(id,d).canChallenge);
        if(!difficulty)return;
        c.PixelBattle={challenge:(value,challenge)=>({enemy:c.PixelGameDifficulty.applyEnemy(value,s.gameDifficulty),challenge})};
        const enc=c.challengeDungeon(id,difficulty,{native:true});
        delete c.PixelBattle;
        assert.ok(enc?.enemy,id+' '+difficulty);
        enc.key=id+'/'+difficulty;
        s.pixelBattle={phase:'combat',paidAp:enc.challenge.apCost,challenge:enc.challenge,rewards:[],logs:[]};
        battle(enc,'dungeon',slot);
        if(!results.at(-1).win)lostOn[enc.key]=day;
    }
    const cap=c.RegionWorldSystem.getIterationLevelTarget(s.iteration?.count||0);
    let capDay=null;
    for(;full?day<fullLimit&&(capDay===null||day<capDay+afterCap):day<100&&cleared.size<75;day++){
        now=epoch+day*DAY;
        const startGold=p.gold;
        m={day:day+1,from:p.level,ap:0,bonus:0,rewards:0,offline:0,xp:0,upgrades:0,gearNet:0,wins:0,losses:0};
        seed(1);c.checkAndRecoverResources();c.checkDungeonDailyReset();
        if(day){
            assert.equal(s.offline.lastOnlineTime,last);
            c.checkOfflineRewards();
            const reward=s.offline.pendingRewards;
            assert.ok(reward&&reward.offlineHours<=8);
            assert.equal(s.offline.rewardsClaimed,false);
            assert.ok(c.applyOfflineRewards({keepModal:true}),'offline day '+day);
            m.offline=reward.goldReward;m.xp=reward.expReward;
        }
        prepare(4);
        const best=c.audit.REGIONS.findLastIndex((r,i)=>c.isRuntimeRegionUnlocked(i));
        // GROWTH_REALM=n: the character reaches one more realm every 30 levels (at most n) and always picks the highest difficulty.
        if(process.env.GROWTH_REALM){const realms=vm.runInContext('CULTIVATION_REALMS',c),realm=realms[Math.min(Number(process.env.GROWTH_REALM),Math.floor(p.level/30))].id;p.cultivation.realm=realm;for(const r of c.RegionWorldSystem.regions)s.regionDifficultyById[r.id]=realm;}
        // Once capped, full runs move to the last region, where monsters grow with the challenger.
        const region=full&&p.level>=cap?best:Math.max(0,best-1);
        if(region!==s.region)c.changeRegion(region,true);
        if(economy){
            consume();
            const gold=p.gold,ap=p.ap;
            m.tower=require('./talent-growth-tower.cjs').tower(f,s,day+1,seed(13));
            m.towerGold=p.gold-gold;
            m.towerAp=ap-p.ap;
            now+=m.tower.seconds*1000;
            prepare(0);
        }
        for(const x of floors){
            if(petFirst&&!s.pets.equipped)break;
            if(cleared.has(x.index)||x.level>p.level||p.ap<x.ap)continue;
            if(!rest())break;
            seed(40+x.index);
            const enc=elements.enter(f,s,x.index);
            assert.ok(enc.enemy,JSON.stringify(enc));
            tries[x.index]++;
            battle(enc,'elements',200+x.index);
        }
        if(full||cleared.size<75){
            if(!petFirst||s.pets.equipped)for(const [i,id] of ['exp','equipment','exp','material','gold',...(full?['boss']:[])].entries()){
                if(!rest())break;
                seed(500+i);training(id,600+i);
            }
            // Optional second pass for routes that cleared without an egg.
            const lookingForEgg=()=>hunt&&!s.pets.equipped&&!s.pets.eggs.length;
            for(let i=0;i<(lookingForEgg()?60:6)&&p.ap>0&&rest();i++){
                seed(700+i);
                if(!field(800+i))break;
            }
        }
        if(economy){
            m.petLevel=c.getEquippedPet()?.level||0;
            m.reduction=p.dmgRed;
            m.regen=p.hpRegen;
            m.stoneReserve=s.materials.reforgeStone;
            m.enhance=Object.values(p.equipment).filter(Boolean).map(x=>x.enhance||0);{const w=p.equipment.weapon;m.weapon=w?[w.rarity,w.atk||0,w.enhance||0,String(w.id).slice(-6)]:null;}
        }
        last=now;
        c.recordOfflineTime();
        assert.equal(s.offline.combatSnapshot.level,p.level);
        Object.assign(m,{level:p.level,balance:p.gold,spent:startGold+m.offline+m.rewards+(m.towerGold||0)-p.gold,
            cleared:cleared.size,minutes:(now-epoch-day*DAY)/60000,points:spent,stones:s.materials.enhanceStone,shards:Object.values(s.zodiac?.shards||{}).reduce((a,b)=>a+b,0),region:s.region});
        assert.equal(m.spent,m.gearNet+(m.services||0));
        assert.ok(Number.isFinite(m.balance)&&m.level>=m.from&&m.points===Math.min(100,p.level));
        daily.push(m);
        if(full&&capDay===null&&p.level>=cap)capDay=day+1;
        if(process.env.GROWTH_TRACE)console.log(cls,index,m.day,m.level,m.cleared,m.wins,m.losses,m.balance);
    }
    const out={full,cap,capDay,hunt,economy,upgradeLimit,controller:'PixelATB',cls,build,mask,skills:birthSkills,firstGold,order,cleared:cleared.size,daily,results,tries,
        ranks:s.classTalents.ranks,passive:s.classTalents.passiveId,final:{shards:p.shards,atk:p.atk,def:p.def,maxHp:p.maxHp,equipment:p.equipment,sets:s.activeSets||p.activeSets||null,cultivation:p.cultivation,pets:(s.pets||[]).length},codex:Object.keys(s.zodiacCodex||{}).length};
    fs.writeFileSync(folder+'/'+cls+'-'+index+'.json',JSON.stringify(out));
    console.log(cls,index,daily.length,p.level,cleared.size,results.length);
    if(full)return;
    assert.equal(cleared.size,75,cls+' '+index);
    assert.equal(out.codex,75);
    assert.ok(tries.every(n=>n>0));
}
if(!isMainThread)run(workerData);
else{
    fs.mkdirSync(folder,{recursive:true});
    const queue=builds.flatMap((_,index)=>classes.map(cls=>({cls,index}))).filter(({cls,index})=>
        (!hunt||!JSON.parse(fs.readFileSync('tmp/talent-cycle-random/'+cls+'-'+index+'.json','utf8')).daily.at(-1).petLevel)&&
        (!petFirst||!JSON.parse(fs.readFileSync('tmp/talent-cycle-hunt/'+cls+'-'+index+'.json','utf8')).daily.at(-1).petLevel)&&
        (!process.argv[2]||process.argv[2]==='all'||cls.startsWith(process.argv[2]))&&(!process.argv[3]||index===Number(process.argv[3])));
    assert.ok(queue.length);
    async function next(){
        while(queue.length){
            const job=queue.shift();
            await new Promise((resolve,reject)=>{
                const worker=new Worker(__filename,{workerData:job});
                worker.once('error',reject);
                worker.once('exit',code=>code?reject(Error(JSON.stringify(job))):resolve());
            });
        }
    }
    Promise.all(Array.from({length:Math.min(9,queue.length)},next)).catch(e=>{console.error(e);process.exitCode=1;queue.length=0;});
}
