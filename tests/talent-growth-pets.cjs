'use strict';
const assert=require('node:assert/strict');

// Eggs drop in the field, training XP comes from combat and offline claims,
// and tower chests supply evolution materials. None are sold for gold.
function pets(f,s,day,reserve=0){
    const {api,context:c}=f.h;
    if(api.getState()!==s)api.setState(s);
    assert.ok(Number.isInteger(day)&&day>=1);
    const gold=s.player.gold;
    const stats={petGold:0,petHatched:0,petEquipped:0,petSalvaged:0,petShardsGained:0,
        petShardsUsed:0,petStonesUsed:0,petSourcesUsed:0,petEvolved:0,petAwakened:0,petActiveDays:0};
    c.initPetSystem();
    const {collection,eggs,shards}=s.pets;
    while(eggs.length){
        const before=eggs.length;
        assert.ok(c.hatchPetEgg(0));
        assert.equal(eggs.length,before-1);
        stats.petHatched++;
    }
    if(!c.getEquippedPet()&&collection.length){
        const main=collection.reduce((a,b)=>b.level>a.level?b:a);
        assert.ok(c.equipPet(main.instanceId));
        stats.petEquipped++;
    }
    const active=c.getEquippedPet();
    if(active)stats.petActiveDays++;
    // Keep one representative per family. Never dismantle a trained or equipped pet.
    const kept=new Set(active?[active.family]:[]);
    for(const p of [...collection]){
        if(p!==active&&p.stage===1&&p.level===1&&!p.exp&&kept.has(p.family)){
            const before=shards[p.family]||0;
            assert.ok(c.salvagePet(p.instanceId));
            stats.petShardsGained+=shards[p.family]-before;
            stats.petSalvaged++;
        }
        kept.add(p.family);
    }
    while(active&&(active.evolution||active.awakening)){
        const route=active.evolution||active.awakening;
        const {petShards,evolutionStone=0,eternalSource=0}=route.materials;
        if(active.level<route.requiredLevel||(shards[active.family]||0)<petShards
            ||s.materials.evolutionStone<evolutionStone||s.materials.eternalSource<eternalSource)break;
        const before={shards:shards[active.family],...s.materials};
        const evolve=!!active.evolution;
        assert.ok(evolve?c.evolvePet(active.instanceId):c.awakenPet(active.instanceId));
        assert.equal(active.baseId,route.nextStage);
        assert.equal(before.shards-shards[active.family],petShards);
        assert.equal(before.evolutionStone-s.materials.evolutionStone,evolutionStone);
        assert.equal(before.eternalSource-s.materials.eternalSource,eternalSource);
        stats.petShardsUsed+=petShards;
        stats.petStonesUsed+=evolutionStone;
        stats.petSourcesUsed+=eternalSource;
        if(evolve)stats.petEvolved++;else stats.petAwakened++;
    }
    stats.petGold=gold-s.player.gold;
    assert.equal(stats.petGold,0);
    assert.ok(stats.petGold<=Math.max(0,gold-reserve));
    return stats;
}
module.exports={pets};
