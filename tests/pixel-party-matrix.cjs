'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
module.exports=async({createPlayer,errors})=>{
 // Each role runs the full action × pet skill × companion grid. Other dimensions rotate.
 // --sets partitions the weapon/ring × pet skill × companion grid across roles.
 const pilot=process.argv.includes('--pilot'),sets=process.argv.includes('--sets');
 const first=await createPlayer('護法真君');
 const cat=await first.evaluate(()=>({
  roles:Object.keys(ClassUltimateSystem.catalog),sets:Object.keys(SET_EFFECTS),
  act:SharedSkillSystem.catalog.filter(s=>s.type==='active').map(s=>s.id),
  pass:SharedSkillSystem.catalog.filter(s=>s.type==='passive').map(s=>s.id),
  pets:Object.entries(PETS).flatMap(([id,p])=>p.skills.map((s,i)=>[id,i,s.effect,s.name])),
  companions:Object.keys(ZODIAC_COMPANIONS),elements:Object.keys(EquipmentElementSystem.ELEMENTS),
  prefix:[...EQUIPMENT_AFFIXES.prefix,...REGIONAL_EQUIPMENT_AFFIXES.prefix].map(s=>s.id),
  suffix:[...EQUIPMENT_AFFIXES.suffix,...REGIONAL_EQUIPMENT_AFFIXES.suffix].map(s=>s.id),
  special:EQUIPMENT_AFFIXES.special.map(s=>s.id)
 }));
 const dir=pilot?'tmp/party-pilot':sets?'tmp/party-sets':'tmp/party-matrix';
 fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(dir+'/catalog.json',JSON.stringify(cat));
 async function worker(role){
  const p=role==='護法真君'?first:await createPlayer(role);
  await p.evaluate(({cat,role,sets})=>{
   // Exercise production battle and ATB. Suppress presentation and persistent writes in this isolated page.
   const noop=()=>{};
   saveGame=updateUI=updateEnemyHP=updatePlayerHP=playSound=persistActiveEncounter=noop;
   for(const key of ['refreshStatus','updateEnemy','updatePlayer','gauges','log'])PixelBattle[key]=noop;
   for(const key of Object.keys(PixelBattleVfx))if(typeof PixelBattleVfx[key]==='function')PixelBattleVfx[key]=noop;
   const open=PixelBattle.begin;
   PixelBattle.begin=(...args)=>{if(!PixelBattle.controls||PixelBattle.controls.actions.childElementCount!==1)open(...args)};
   const r=cat.roles.indexOf(role);
   window.matrixBatch=(start,end)=>{
    const rows=[];
    for(let n=start;n<end;n++){
     const j=Math.floor(n/12)%24,c=n%12,x=Math.floor(n/288);
     if(sets&&(x+j+c)%9!==r)continue;
     const [id,i,effect,name]=cat.pets[j],comp=cat.companions[c];
     const band=(x+5*j+7*c)%64;
     const pieces=[3,6,9][Math.floor(band/9)%3],set=cat.sets[band%9],two=band>=27&&band<54;
     const mask=band<54?7:band%8;
     const zodiac=sets?Object.values(ZODIAC_EQUIPMENT).filter(z=>z.zodiac===comp).filter((_,i)=>mask&(1<<i)).map(z=>z.id):true;
     const a=sets?(x+j+c)%24:x;
     const prefix=cat.prefix[(sets?n+3*x:j+7*c+3*a+2*r)%20],suffix=cat.suffix[(sets?3*n+x:c+3*j+2*a+5*r)%20];
     const element=cat.elements[sets?x%8:(a+2*j+3*c+r)%8],ring=cat.elements[sets?Math.floor(x/8):(2*a+3*j+c+3*r+(r===5?1:0))%8];
     const skill=cat.act[a],pass=cat.pass[(a+j+c+r)%24];
     const cfg={role,pet:[id,i],comp,zodiac,ultimate:a===25,skills:skill?[skill,pass]:[pass],count:2,detail:true,negative:true,carry:true,
      gear:{prefix,suffix,special:cat.special[(3*a+2*c+j+2*r)%8],elements:{weapon:element,ring}},roll:.045};
     if(sets)cfg.set=[set,pieces,two];
     try{
      const result=stackFight(cfg),[t,u]=result.turns,issues=[];
      if(sets&&result.before.set.setCount[set]!==pieces)issues.push("set count");
      if(sets&&pieces===9&&t.set.weaponPath!==(two?"two_hand":"one_hand"))issues.push("weapon path");
      if(t.action!==(skill||(a===25?'ultimate':'attack')))issues.push('action:'+t.action);
      if(!result.logs.some(l=>l.includes('使用了 '+name)))issues.push('pet');
      if(a<12&&t.enemy>=result.before.enemy)issues.push('active damage');
      if([10,13].includes(a)&&t.shield<=result.before.shield)issues.push('skill shield');
      if([12,14,21].includes(a)&&t.hp<=result.before.hp)issues.push('heal');
      if(a===14&&t.md?.length)issues.push('cleanse');
      if(a===18&&t.ed>=result.before.ed)issues.push('break');
      if(skill==='lie-yan-jian-qi'&&(t.burn||[]).filter(dot=>!dot.equipmentElement).length<(effect.burnChance?2:1))issues.push('fire overlap');
      if(effect.type==='shield'&&!(t.petTurns>0&&t.shield>0))issues.push('shield');
      if(effect.stunChance&&!t.deb.some(d=>d.type==='stun'))issues.push('stun');
      if(effect.burnChance&&!t.burn?.some(d=>d.equipmentElement===false&&d.duration===2))issues.push('burn');
      if(effect.defenseBreak&&!(t.ed<100))issues.push('defense');
      if(effect.hits&&!result.logs.some(l=>l.includes('命中 '+effect.hits+' 次')))issues.push('hits');
      for(const v of result.turns){
       if(!(v.hp>0&&v.hp<=v.max&&v.enemy>=0&&v.shield>=0&&v.ed>=0&&v.es>=0&&v.ea>=0))issues.push('range');
       if(Object.values(v.named||{}).reduce((s,n)=>s+n,0)>v.shield)issues.push('shield pool');
      }
      if(u.action==='victory'&&u.enemy>0)issues.push('false win');
      if(result.after.temporary.some(v=>v&&v.length)||Object.keys(result.after.buffs).length)issues.push('leak');
      rows.push([n,t.action,pass,id,i,comp,prefix,suffix,cfg.gear.special,element,ring,t.hp,t.enemy,t.shield,u.hp,u.enemy,u.shield,u.action,...(sets?[set,pieces,two,mask]:[]),issues.join('|')]);
     }catch(e){rows.push([n,skill,pass,id,i,comp,prefix,suffix,cfg.gear.special,element,ring,0,0,0,0,0,0,String(e).slice(0,180)])}
    }
    return rows;
   };
  },{cat,role,sets});
  const start=Date.now(),rows=[],limit=pilot?100:sets?18432:7488,step=sets?600:100;
  for(let n=0;n<limit;n+=step){
   rows.push(...await p.evaluate(([a,b])=>matrixBatch(a,b),[n,Math.min(n+step,limit)]));
   if(n%1000===0)console.log(role,rows.length,Date.now()-start,rows.filter(row=>row.at(-1)).length);
  }
  fs.writeFileSync(dir+'/'+role+'.json',JSON.stringify(rows));
  await p.close();
 }
 const roles=pilot?['護法真君']:cat.roles;
 const queue=roles.slice();await Promise.all(Array.from({length:Math.min(5,queue.length)},async()=>{while(queue.length)await worker(queue.shift())}));
 assert.deepEqual(errors,[]);
 if(!pilot)for(const role of roles){
  const rows=JSON.parse(fs.readFileSync(dir+'/'+role+'.json','utf8'));
  assert.equal(rows.filter(x=>x.at(-1)).length,0,role);
 }
};
