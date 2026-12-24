'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
module.exports=async({p,run,out,elem,errors,createPlayer})=>{
 const {pets,items}=await p.evaluate(()=>({
  pets:Object.entries(PETS).flatMap(([id,v])=>v.skills.map((skill,i)=>[id,i,skill])),
  items:Object.values(ZODIAC_EQUIPMENT).map(z=>[z.zodiac,z.id,z.effects])
 }));
 const cases={},add=(key,c)=>cases[key]={detail:true,count:1,...c};
 const mixed={skills:['lie-yan-jian-qi','hu-ti-gang-qi'],gear:{...elem('fire'),stats:{dmgRed:5}},roll:.03};
 for(const [id,i,skill] of pets){
  const pet=[id,i];
  add(id+i,{dispel:!!skill.effect.clearBuffs,pet,roll:.03});
  add(id+i+'/mix',{...mixed,pet,comp:'ox',zodiac:true});
 }
 for(const comp of new Set(items.map(([c])=>c))){
  const all={comp,zodiac:true};
  for(const [,id] of items.filter(([c])=>comp===c))add(id,{comp,zodiac:id});
  add(comp,{comp,count:3});
  add(comp+'/all',{...all,count:5});
  add(comp+'/mix',{...mixed,...all,pet:['elder_dragon',0],count:2});
  add(comp+'/ult',{...all,ultimate:true,gear:elem('earth'),pet:['assault_mech',0],roll:.05});
 }
 add('base',{count:3});add('mix',mixed);
 add('monkeyLong',{comp:'monkey',zodiac:true,count:10,roll:.2});
 add('dogDeath',{comp:'dog',zodiac:true,atk:90000,enemyFirst:true,roll:.19,skills:['bu-qu-yi-zhi']});
 add('dragonDeath',{comp:'dragon',zodiac:true,atk:90000,enemyFirst:true,skills:['bu-qu-yi-zhi']});
 add('oxLong',{comp:'ox',zodiac:true,count:8,skills:['hu-ti-gang-qi'],gear:elem('earth'),pet:['fortress_golem',1],roll:.05});
 for(const comp of new Set(items.map(([c])=>c))){
  add(comp+'/attackUlt',{comp,zodiac:true,ultimate:true,role:'劍仙真君',gear:elem('fire'),pet:['assault_mech',1],roll:.05});
 }
 add('critBase',{roll:.03});
 add('oxMix',{...mixed,comp:'ox',zodiac:true});
 add('critRat',{comp:'rat',zodiac:true,roll:.01});
 add('dogSave',{comp:'dog',enemyFirst:true,atk:90000,roll:.15});
 add('dragonSecond',{comp:'dragon',zodiac:true,atk:90000,enemyFirst:true,skills:['bu-qu-yi-zhi'],count:3});
 add('poisonCombo',{comp:'snake',zodiac:true,skills:['po-jun-jian-jue'],gear:elem('poison'),pet:['abyss_lord',1],roll:.05});
 add('defCombo',{comp:'tiger',zodiac:true,skills:['po-jia-zhou'],gear:elem('earth'),pet:['genesis_core',2],roll:.05});
 add('sheepUpgrade',{comp:'sheep',zodiac:true,level:6});
 for(const comp of [null,'pig','rabbit','sheep','dragon'])add('win/'+comp,{comp,zodiac:true,victory:true,enemyHp:5,roll:.55});
 add('beak',{comp:'rooster',zodiac:'rooster_beak',roll:.1,affix:{dodgeChance:.35}});
 add('beakArmored',{comp:'rooster',zodiac:'rooster_beak',roll:.1,affix:{dodgeChance:.35,damageReduction:.5}});
 add('unarmed',{comp:'rooster',roll:.1,affix:{dodgeChance:.35}});
 const sword=Object.fromEntries(Object.entries(cases).filter(([k,c])=>c.role==='劍仙真君'));
 for(const k of Object.keys(sword))delete cases[k];
 for(const comp of new Set(items.map(([c])=>c))){
  add(comp+'/control',{...mixed,comp,zodiac:true});
  for(const [id,i,skill] of pets){
   add(comp+'/'+id+i,{...mixed,comp,zodiac:true,pet:[id,i],dispel:!!skill.effect.clearBuffs});
  }
 }
 await run(cases);
 await run(sword,await createPlayer('劍仙真君'));
 fs.mkdirSync('tmp',{recursive:true});
 fs.writeFileSync('tmp/follower-battles.json',JSON.stringify(out));
 console.log(Object.keys(out).length,errors.slice(0,2));
 assert.deepEqual(errors,[]);
 assert.equal(items.length,36);assert.equal(pets.length,24);
 const first=k=>out[k].turns[0],before=k=>out[k].before;
 const logged=(k,part)=>out[k].logs.some(line=>line.includes(part));
 for(const [key,r] of Object.entries(out)){
  assert.equal(r.turns.length,r.cfg.count,key);
  assert.ok(!logged(key,'存檔失敗'),key);
  assert.ok(r.after.temporary.every(v=>!v||v.length===0),key);
  for(const t of r.turns)assert.ok(t.hp>0&&t.hp<=t.max&&t.shield>=0&&t.enemy>=0,key);
  if(r.cfg.pet)assert.ok(logged(key,'使用了'),key);
 }
 // Compare each item's stats against the same follower without equipment.
 const fields={hp:'max',dmgRed:'red',ignoreDefense:'ignore',goldBonus:'gold',expBonus:'exp'};
 for(const [comp,id,effects] of items){
  const v=before(id),base=before(comp);
  for(const key of Object.keys(effects)){
   if(key==='regen'){
    assert.ok((first(id).hp-v.hp)/v.max>(first(comp).hp-base.hp)/base.max,id);
   }else if(key==='poison'){
    assert.ok(first(id).poison[0].damage>first(comp).poison[0].damage,id);
   }else if(key==='allStats'){
    assert.ok(v.atk>base.atk&&v.def>base.def&&v.max>base.max,id);
   }else if(!['reflect','postBattleHeal'].includes(key)){
    const prop=fields[key]||key;
    assert.ok(v[prop]>base[prop]||prop==='crit'&&v.crit===50,id+' '+prop);
   }
  }
 }
 for(const comp of new Set(items.map(([id])=>id))){
  const ref=first(comp+'/control');
  assert.equal(ref.action,'lie-yan-jian-qi');
  assert.ok(first(comp+'/ult').shield>0);
  assert.ok(first(comp+'/attackUlt').burn.some(dot=>dot.equipmentElement));
  for(const [id,i,{effect:e,name}] of pets){
   const k=comp+'/'+id+i,v=first(k);
   assert.ok(logged(k,'使用了 '+name),k);
   assert.equal(v.action,ref.action,k);
   assert.equal(v.red,ref.red,k);
   assert.deepEqual(v.burn.slice(0,2),ref.burn,k);
   if(e.burnChance)assert.ok(v.burn.length===3&&v.burn[2].damage>0,k);
   if(e.type==='shield')assert.equal(v.shield,Math.floor(v.max*e.value),k);
   else if(e.type==='debuff'){
    const field={atk:'ea',def:'ed',spd:'es'}[e.stat];
    assert.ok(v[field]<ref[field],k);
    if(e.stunChance)assert.ok(v.deb.some(d=>d.type==='stun'),k);
   }else{
    const dealt=ref.enemy-v.enemy;
    assert.ok(dealt>0,k);
    if(e.drainHp)assert.equal(v.hp-ref.hp,Math.floor(dealt*e.drainHp),k);
    if(e.clearBuffs)assert.ok(before(k).enemyBuffs.length===1&&!v.enemyBuffs.length,k);
    if(e.defenseBreak)assert.ok(v.ed<ref.ed,k);
    if(e.hits)assert.ok(logged(k,'命中 '+e.hits+' 次'),k);
   }
  }
 }
 assert.ok(out['ox/all'].turns.every(v=>v.max===before('ox/all').max));
 assert.ok(first('ox/all').hp>before('ox/all').hp&&first('ox/all').def>first('ox').def);
 assert.ok(logged('oxLong','跳過')&&first('oxLong').shield>0);
 assert.ok(out['ox/all'].turns[1].enemy<first('ox/all').enemy);
 assert.equal(first('oxLong').red,16.525);
 assert.ok(first('rat/all').hp-before('rat/all').hp>=Math.floor(first('rat/all').max*.02));
 assert.ok(logged('critRat','鼠王寶冠'));
 assert.ok(first('rabbit/mix').dodge>first('rabbit').dodge&&logged('rabbit/mix','閃避後回復'));
 assert.ok(logged('sheep/all','低血額外回復')&&first('sheepUpgrade').max>first('sheep/all').max);
 assert.equal(first('defCombo').ed,38);
 assert.equal(out['tiger/mix'].turns[1].bleed.duration,1);
 assert.equal(first('poisonCombo').poison.length,2);
 assert.ok(logged('snake/mix','毒素暴擊')&&first('snake/attackUlt').poison.length===1&&!first('snake/ult').poison);
 assert.equal(first('snake/mix').poison[0].damage,120000);
 assert.ok(first('horse/mix').enemy<first('mix').enemy&&logged('horse/all','必定暴擊'));
 assert.ok(first('dragon/mix').enemy<first('mix').enemy-30000);
 assert.ok(out.dragonSecond.turns[0].guard.dragonGuard&&!first('dragonSecond').pass.lethalSurvivalUsed);
 assert.ok(out.dragonSecond.turns[2].pass.lethalSurvivalUsed);
 assert.ok(!first('dogDeath').pass.lethalSurvivalUsed&&logged('dogDeath','天狗戰甲')&&logged('dogSave','死亡抵抗'));
 assert.ok(first('dogDeath').enemy<900000);
 assert.equal(Math.round(first('rooster/all').ignore),31);
 assert.ok(first('rooster/all').accuracy>first('rooster').accuracy);
 assert.equal(first('unarmed').enemy,900000);
 assert.ok(first('beak').enemy<first('beakArmored').enemy&&first('beakArmored').enemy<900000);
 const monkey=out.monkeyLong.turns;
 assert.ok(monkey[2].cb.length&&monkey[2].zb.length&&monkey[2].atk>monkey[0].atk&&monkey[4].zb.length===1&&monkey[5].zb.length===1&&monkey[5].cb.length===1);
 for(const [id,rate] of [['sheep',.43],['rabbit',.15]])assert.equal(out['win/'+id].settlement.hp,Math.floor(first('win/'+id).max*rate));
 const pig=out['win/pig'].settlement,base=out['win/null'].settlement;
 assert.ok(pig.gold>base.gold&&pig.exp>base.exp&&logged('win/pig','獲得 '+pig.gold+' 金幣'));
 assert.equal(Object.keys(out).length,466);
 console.log('PASS follower combat',Object.keys(out).length);

};
