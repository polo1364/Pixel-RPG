'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const catalog=JSON.parse(fs.readFileSync(path.join(__dirname,'../assets/battles/skill-preview/catalog.json')));
const window={fetch:async()=>({ok:true,json:async()=>catalog})};window.window=window;
const context=vm.createContext({...window,window,fetch:window.fetch,Map,Promise});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/pixel-battle-vfx.js'),'utf8'),context);
(async()=>{
 await window.PixelBattleVfx.ready;const api=window.PixelBattleVfx;let checks=0;
 for(const effect of catalog.effects){
  let event;const className=catalog.classNames[catalog.classIds.indexOf(effect.classId)];
  if(effect.key.startsWith('shared/'))event={kind:'shared',skillId:effect.id,className};
  else if(effect.key.startsWith('class/'))event={kind:'class',skillId:effect.id,className};
  else if(effect.key.startsWith('normal/class/'))event={kind:'normal',className};
  else if(effect.key.startsWith('normal/pet/'))event={kind:'pet',ownerId:effect.ownerId};
  else if(effect.key.startsWith('normal/monster/'))event={kind:'monster',ownerId:effect.ownerId,skillId:'normal'};
  else if(effect.category==='monster')event={kind:'monster',ownerId:effect.ownerId,skillId:effect.id};
  else event={kind:effect.category,ownerId:effect.ownerId,skillIndex:Number(effect.key.split('/').at(-1))};
  assert.equal(api.resolve(event)?.key,effect.key,effect.key);checks++;
 }
 for(const count of [1,2,3]){const p=api.positions(count);assert.equal(p.length,count);assert.ok(p.every(v=>v.x>.5&&v.y<.88));checks+=2;}
 assert.equal(api.emit({kind:'normal'}),false);checks++;
 assert.equal(api.resolve({kind:'shared',skillId:'invalid'}),undefined);checks++;
 let created=[],loads=[];context.performance={now:()=>100};context.requestAnimationFrame=()=>1;context.cancelAnimationFrame=()=>{};context.matchMedia=()=>({matches:false});
 context.document={createElement:()=>{const node={className:'',setAttribute(){},getContext(){return {};},remove(){this.removed=true;}};created.push(node);return node;}};
 context.Image=class{set src(value){this.source=value;this.width=2048;loads.push(this);}};
 const figure={style:{},dataset:{},classList:{remove(){}}};
 const host={dataset:{},querySelector:selector=>selector==='.pb-figure'?figure:null,prepend(){}};
 api.start(host,{class:'護法真君'},Object.freeze({name:'frozen enemy'}),[]);checks++;
 api.emit({kind:'class',skillId:'guardian_aegis',stableKey:'late',phase:'loop'});api.emit({kind:'class',skillId:'guardian_aegis',stableKey:'late',phase:'exit'});loads[0].onload();await new Promise(setImmediate);assert.equal(api.lastEffect,null);checks++;
 api.emit({kind:'normal'});api.stop();loads[1].onload();await new Promise(setImmediate);assert.equal(api.lastEffect,null);assert.equal(api.snapshot.playing,0);checks+=2;
 api.start(host,{class:'護法真君'},Object.freeze({name:'frozen enemy'}),[]);api.emit({kind:'shared',skillId:'jing-lei-jue'});loads[2].onerror();await new Promise(setImmediate);assert.ok(api.active);assert.equal(api.snapshot.failures,1);checks+=2;
 api.stop();assert.ok(created.every(node=>node.removed));checks++;
 const out=path.join(__dirname,'../tmp/skill-vfx-integration-qa');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'core.json'),JSON.stringify({checks,effects:catalog.effects.length,lifecycleCancellation:true,staleLoadCancellation:true,failedImagePreservesStage:true},null,2));console.log('PASS battle VFX core '+checks);
})().catch(e=>{console.error(e);process.exitCode=1;});
