'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');

// Pin only the three draws of the first legal birth option for paired runs.
// The gift, spirit root, loot and upgrades keep using the caller's seeded RNG.
function birthDraws(c,ids){
    const pool=[...new Set(c.SharedSkillSystem.catalog.map(skill=>skill.id))];
    assert.equal(ids.length,3);
    const draws=ids.map(id=>{
        const index=pool.indexOf(id);
        assert.ok(index>=0,'未知或重複的出生技能 '+id);
        const draw=(index+0.5)/pool.length;
        pool.splice(index,1);
        return draw;
    });
    return ()=>draws.shift();
}

function start(f,cls,ids){
    const h=f.h,c=h.context;
    assert.ok(Object.hasOwn(h.api.classes,cls),'未知職業 '+cls);
    const s=structuredClone(h.initialState);
    h.api.setState(s);
    s.gameDifficulty='normal';
    c.ClassTalents.ensure(s);
    const now=vm.runInContext('Date.now()',c);
    s.apRegenTime=s.hpRegenTime=s.stats.startTime=s.offline.lastOnlineTime=now;
    c.PixelMounts??=require('../js/pixel-mounts.js');
    c.document.getElementById('character-name').value='成長驗證';
    vm.runInContext('selectedClass='+JSON.stringify(cls),c);
    const reset=c.SkillResetSystem;
    if(ids){
        const draw=birthDraws(c,ids);
        c.SkillResetSystem={...reset,createBirthOption:(catalog,excluded)=>reset.createBirthOption(catalog,excluded,draw)};
    }
    try{c.confirmCharacter();}finally{c.SkillResetSystem=reset;}
    assert.ok(c.selectCreationSkillOption(0));
    c.confirmSkill();
    c.ClassTalents.ensure(s);
    assert.equal(s.player.class,cls);
    assert.equal(s.player.level,1);
    if(ids)assert.deepEqual([...s.player.skills],[...ids]);
    const pack=s.inventory.find(item=>item.subtype==='starter_pack');
    assert.ok(pack&&c.openStarterPack(pack.id),'出生禮包未成功領取');
    assert.ok(!s.inventory.some(item=>item.subtype==='starter_pack'));
    const first=s.companions.owned[0];
    c.equipCompanion(typeof first==='string'?first:first.id);
    Object.assign(s.autoEquipment,{enabled:true,autoSalvage:true,protectSet:true,
        salvageQuality:['common','uncommon','fine','rare','epic','legendary','mythic','eternal','world','primordial']});
    gear(f,s,0);
    return s;
}

const costs=new WeakMap();
function gear(f,s,tries=4,limit=10){
    const h=f.h,c=h.context;
    if(c.audit.getState()!==s)h.api.setState(s);
    // Equip distinct cards in empty slots. The original equip function validates
    // duplicates and computes stats. Never fabricate a UUID or a companion.
    if(s.cards?.equipped.includes(null)){
        for(const card of s.cards.collection){
            const slot=s.cards.equipped.indexOf(null);
            if(slot<0)break;
            if(c.isCultivationCardEligibleForSlot(card,slot))c.equipCard(card.uuid,slot+1);
        }
    }
    c.flushPendingEquipmentReturns();
    if(s.inventory.some(item=>c.isPlayerEquipment(item))){
        c.autoEquipInventoryUpgrades();
        c.autoSalvageItems();
    }
    // Protected sets stay out of automatic salvage. If space runs low, sell
    // the lowest-scoring spare gear first, keeping all medicines and scrolls.
    const capacity=s.maxInventory||50;
    if(s.inventory.length>capacity-12){
        const spares=s.inventory.filter(item=>c.isPlayerEquipment(item))
            .sort((a,b)=>c.calculateEquipmentScore(a)-c.calculateEquipmentScore(b));
        for(const item of spares){
            if(s.inventory.length<=capacity-12)break;
            c.sellInventoryItem(item.id,1);
        }
    }
    if(!costs.has(c))costs.set(c,vm.runInContext('ENHANCE_COST',c));
    const prices=costs.get(c);
    const items=Object.values(s.player.equipment).filter(Boolean);
    let attempts=0;
    while(attempts<tries&&s.materials.enhanceStone>0){
        const item=items.sort((a,b)=>(a.enhance||0)-(b.enhance||0))[0];
        if(!item)break;
        const level=item.enhance||0;
        if(level>=limit||s.player.gold<1000+prices[level]||s.materials.enhanceStone<(level>=11?3:level>=6?2:1))break;
        const before=s.player.gold;
        c.enhanceEquipment(item.id);
        assert.equal(before-s.player.gold,prices[level]);
        attempts++;
    }
    return attempts;
}
module.exports={start,gear};
