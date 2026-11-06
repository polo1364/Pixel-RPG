'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {create,rng}=require('./pixel-combat-audit-helpers.cjs'),t=create(),h=t.h;
h.context.PixelMounts=require('../js/pixel-mounts.js');
const results=[];
for(const cls of Object.keys(h.api.classes))for(let seed=1;seed<=10;seed++){
 const s=t.state(cls),before={atk:s.player.atk,def:s.player.def,hp:s.player.maxHp},random=rng(seed);
 s.inventory=[{id:1,type:'consumable',subtype:'starter_pack',quantity:1}];
 const rewards=h.context.audit.buildStarterPackRewards(random);
 assert.ok(rewards&&h.context.audit.commitStarterPackRewards(1,rewards,random),'actual gift plan is delivered');
 assert.equal(s.companions.owned.length,1);assert.equal(s.cards.collection.length,2);
 // Use exactly the generated items in their legal slots, with no added stats.
 for(const item of rewards.equipment){const slot=h.context.audit.getPlayerEquipmentSlot(item);assert.ok(slot);s.player.equipment[slot]=item;}
 s.companions.active=rewards.companionIds[0];
 const cards=s.cards.collection.filter((card,index,all)=>all.findIndex(c=>c.id===card.id)===index);
 cards.forEach((card,index)=>s.cards.equipped[index]=card.uuid);
 h.api.recalculateStats();s.player.hp=s.player.maxHp;
 assert.ok(s.player.atk>=before.atk&&s.player.def>=before.def&&s.player.maxHp>=before.hp,'gift loadout never weakens starter stats');
 const r=t.fight(s,{seed});assert.equal(r.outcome,'victory');
 results.push({class:cls,seed,before,after:{atk:s.player.atk,def:s.player.def,hp:s.player.maxHp},seconds:r.seconds});
}
fs.mkdirSync('tmp/numeric-audit',{recursive:true});fs.writeFileSync('tmp/numeric-audit/starter-gifts.json',JSON.stringify(results,null,2));
console.log('PASS 90 legitimate starter gift loadouts improve stats and win first-region battles');
