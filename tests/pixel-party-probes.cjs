'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
module.exports=async({run,out,errors})=>{
 const cases={},pet=['fortress_golem',1];
 for(const [kind,skills] of Object.entries({basic:['hu-ti-gang-qi'],active:['po-jun-jian-jue'],ultimate:['hu-ti-gang-qi']})){
  for(const prefix of [null,'furious','divine']){
   const cfg={skills,pet,comp:'ox',zodiac:true,count:1,roll:.06,ultimate:kind==='ultimate',gear:{prefix,suffix:'magicshield'}};
   cases[kind+'/'+prefix]=cfg;
  }
 }
 for(const prefix of ['void','venomous','shadow']){
  for(const dodgeChance of [.35,0]){
   cases[prefix+'/'+dodgeChance]={skills:['hu-ti-gang-qi'],pet,comp:'tiger',zodiac:true,count:1,roll:.05,detail:true,affix:{dodgeChance},gear:{prefix,suffix:'magicshield'}};
  }
 }
 for(const prefix of [null,'divine'])for(const skills of [['hu-ti-gang-qi'],['po-jun-jian-jue']]){
  for(const tide of [true,false])cases['low/'+skills[0]+'/'+prefix+'/'+tide]={pet,comp:'ox',zodiac:true,count:1,roll:.06,enemyHp:260000,affix:tide?{lowHpDefMultiplier:2}:null,gear:{prefix},skills};
 }
 for(const set of ['破曉劍客','鐵壁守護','金丹真人','初入仙途','虛空破滅','生命汲取','元嬰真君','輪迴仙途','築基修士']){
  for(const pieces of [3,6,9]){
   cases[set+pieces]={set:[set,pieces],pet,comp:'ox',zodiac:true,count:1,roll:.32,skills:['hu-ti-gang-qi'],gear:{suffix:'magicshield'},detail:true};
  }
 }
 for(const set of ['鐵壁守護','金丹真人']){
  cases[set+'save']={set:[set,9],pet,comp:'ox',zodiac:true,count:1,roll:.24,hp:.6,enemyFirst:true,atk:5000000,skills:['bu-qu-yi-zhi'],gear:{suffix:'magicshield'},detail:true};
 }
 cases['輪迴6']={...cases['輪迴仙途6'],roll:.1};
 cases['輪迴8']={...cases['輪迴仙途9'],set:['輪迴仙途',8],boss:true};
 cases['輪迴9']={...cases['輪迴仙途9'],boss:true};
 cases['鐵壁反傷']={...cases['鐵壁守護save'],gear:{},atk:5000,roll:.8};
 await run(cases);
 fs.writeFileSync('tmp/party-probes.json',JSON.stringify(out));
 const t=key=>out[key].turns[0];
 for(const prefix of ['void','venomous','shadow']){
  const miss=t(prefix+'/0.35'),hit=t(prefix+'/0');
  assert.equal(miss.enemy,900000);
  assert.ok(!miss.bleed&&!miss.venom&&!miss.aff&&miss.bars.player<100);
  assert.ok(hit.bleed&&hit.enemy<900000&&hit.shield>0);
  if(prefix==='shadow')assert.equal(hit.bars.player,100);
  if(prefix==='void')assert.ok(hit.ed<miss.ed);
  if(prefix==='venomous')assert.ok(hit.venom);
 }
 assert.equal(t('active/furious').enemy,t('active/null').enemy);
 assert.ok(t('basic/furious').enemy<t('basic/null').enemy);
 for(const skill of ['hu-ti-gang-qi','po-jun-jian-jue']){
  const damage=(prefix,tide)=>260000-t('low/'+skill+'/'+prefix+'/'+tide).enemy;
  assert.ok(damage('divine',true)>damage(null,true));
  assert.ok(damage('divine',true)<damage('divine',false));
 }
 for(const key of ['金丹真人save','鐵壁守護save']){
  assert.ok(!t(key).pass.lethalSurvivalUsed,key);
  assert.ok(out[key].logs.some(l=>l.includes(key==='金丹真人save'?'護盾屏障':'不朽要塞')),key);
 }
 assert.equal(t('金丹真人save').last,0);
 assert.ok(t('鐵壁守護save').hp>=Math.floor(t('鐵壁守護save').max*.3));
 assert.ok(out['鐵壁反傷'].logs.some(l=>l.startsWith('反傷造成')));
 assert.ok(out['輪迴6'].logs.some(l=>l.includes('次元破碎')));
 assert.ok(!out['輪迴8'].logs.some(l=>l.includes('終極湮滅')));
 assert.ok(out['輪迴9'].logs.some(l=>l.includes('終極湮滅')&&l.includes('300000')));
 // Boss mitigation still applies to the total attack.
 assert.ok(t('輪迴8').enemy-t('輪迴9').enemy>200000);
 assert.ok(out['破曉劍客3'].logs.every(l=>!l.includes('（暴擊）')));
 for(const key of ['元嬰真君9','破曉劍客9','築基修士9']){
  const damage=out[key].logs.reduce((sum,line)=>sum+Number(line.match(/造成\s*(\d+)\s*點/)?.[1]||0),0);
  assert.equal(900000-t(key).enemy,damage,key);
 }
 assert.deepEqual(errors,[]);
 console.log('PASS targeted party battles',Object.keys(out).length);
};
