'use strict';
// Run from the repository root with node tests/test-talent-pet-cycle.cjs.
// Keep the exact new-character growth driver, clock and seeds. Only change its
// daily itinerary and instrumentation in memory, never the game or player state.
const fs=require('node:fs');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const source=require.resolve('./test-talent-growth.cjs');
let driver=fs.readFileSync(source,'utf8');
function replaceOnce(pattern,change){
    const updated=driver.replace(pattern,change);
    assert.ok(updated!==driver,'Growth driver changed: '+pattern);
    driver=updated;
}
replaceOnce(/    const out=\{[\s\S]*$/, `
    const summary={cls,index,birthSkills,daily};
    fs.mkdirSync('tmp',{recursive:true});
    fs.writeFileSync('tmp/pet-cycle-after.json',JSON.stringify(summary,null,2));
    const total=k=>daily.reduce((sum,row)=>sum+row.pets[k],0);
    const capped=daily.filter(row=>row.from===150);
    console.log({days:daily.length,capped:capped.length,petLevel:daily.at(-1).petLevel,
        evolved:total('petEvolved'),awakened:total('petAwakened'),shards:total('petShardsUsed'),
        stones:total('petStonesUsed'),sources:total('petSourcesUsed')});
    assert.ok(capped.length);
    assert.equal(total('petEvolved'),2);
    assert.equal(total('petAwakened'),1,'Awakening did not complete by day 120');
    assert.equal(total('petShardsUsed'),620);
    assert.equal(total('petStonesUsed'),250);
    assert.equal(total('petSourcesUsed'),1);
    assert.equal(total('petGold'),0);
}
run({cls:'劍仙真君',index:0});`);
replaceOnce('for(;day<100&&cleared.size<75;day++){','for(;day<120;day++){');
replaceOnce('seed(10);m.pets=', 'const library=JSON.stringify(p.shardsByType);seed(10);m.pets=');
replaceOnce('seed(11);m.market=', 'assert.equal(library,JSON.stringify(p.shardsByType));seed(11);m.market=');
replaceOnce('m.tower=require(', `
    const stock=JSON.stringify(s.pets.shards);
    m.tower=(s.materials.evolutionStone>=250&&s.materials.eternalSource>=1)?{seconds:0}:require(`);
replaceOnce('m.towerGold=', 'assert.equal(stock,JSON.stringify(s.pets.shards));m.towerGold=');
replaceOnce(/for\(const x of floors\)\{[\s\S]*?for\(let i=0;i<[^&]+&&p.ap>0/,'{for(let i=0;i<125&&p.ap>0');
replaceOnce('assert.ok(c.applyOfflineRewards', `
    const before=c.getEquippedPet(),beforeXp=before?.exp,playerXp=p.exp;
    const priorLevel=before?.level,firstCost=before?.expToNext;
    assert.ok(c.applyOfflineRewards`);
replaceOnce('m.offline=reward.goldReward;', `
    m.petXp=reward.petExpReward;
    if(m.from===150){
        assert.equal(reward.expReward,0);
        assert.equal(p.exp,playerXp);
        assert.ok(m.petXp>0);
    }
    if(before){
        const after=c.getEquippedPet();
        assert.equal(after.instanceId,before.instanceId);
        let actual=after.exp-beforeXp;
        for(let lv=priorLevel;lv<after.level;lv++)
            actual+=lv===priorLevel?firstCost:Math.floor(100*Math.pow(1.15,lv-1));
        assert.equal(actual,m.petXp);
        m.petXpApplied=actual;
    }
    m.offline=reward.goldReward;`);
replaceOnce('if(process.env.GROWTH_TRACE)', `
    const pet=c.getEquippedPet();
    Object.assign(m,{eggs:s.pets.eggs.map(e=>e.family),family:pet?.family,stage:pet?.stage,
        petShards:{...s.pets.shards},towerLibrary:{...p.shardsByType},
        evolution:s.materials.evolutionStone,sources:s.materials.eternalSource});
    if(m.pets.petAwakened)break;
    if(m.pets.petEvolved||m.day%10===0||process.env.GROWTH_TRACE)`);
const env={GROWTH_ECONOMY:'1',GROWTH_TRACE:process.env.GROWTH_TRACE};
vm.compileFunction(driver,['require','process'],{filename:source})(require,{env});
