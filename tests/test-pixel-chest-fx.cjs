'use strict';
// 開箱特效：一箱只演一次最大獎，演完標題與獎勵才出場；可跳過，減少動態時不播放。
const assert=require('node:assert/strict');const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs'),{setup}=require('./test-pixel-treasure-browser.cjs');
let checks=0;const check=(v,label)=>{assert.ok(v,label);checks++;};
(async()=>{const b=await chromium.launch();try{await Promise.all([['desktop',1440,900],['phone',390,844],['landscape',844,390]].map(async([mode,width,height])=>{
 const errors=[],p=await(await b.newContext({viewport:{width,height},hasTouch:mode!=='desktop'})).newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await fresh(p);
 if(mode==='desktop'){
  const plans=await p.evaluate(()=>{const F=PixelChestFX,c='#D6AD45',one=(...v)=>F.plan(v);return {
   best:one({kind:'herb'},{kind:'weapon',level:0,rank:0,color:c},{kind:'armor',level:4,rank:9,color:c}).cues.map(v=>v.kind),
   rare:one({kind:'blood'},{kind:'lotus'},{kind:'iron'}).cues.map(v=>v.kind),
   order:F.kinds.every(kind=>{const q=one({kind,level:4,color:c});return q.open<=q.cues[0].at&&q.loot>=q.cues[0].at+q.cues[0].d;}),
   ranks:EquipmentRaritySystem.grades.map(g=>F.rank(g.rank)),kinds:F.kinds.length};});
  assert.deepEqual(plans.best,['armor']);assert.deepEqual(plans.rare,['lotus']);checks+=2;
  check(plans.order,'every effect ends before rewards');check(plans.kinds===13,'thirteen distinct effects');
  check(plans.ranks.every((v,i,a)=>!i||v>=a[i-1])&&plans.ranks[0]===0&&plans.ranks[9]===4,'grades never step down');
  // 每種特效都確實畫得出東西，而且彼此不同。
  const looks=await p.evaluate(async()=>{await PixelChestFX.load();return PixelChestFX.kinds.map(kind=>{const s=document.createElement('div');document.body.append(s);const q=PixelChestFX.plan([{kind}]),m=PixelChestFX.mount(s,q,()=>null);m.paint(q.cues[0].at+q.cues[0].d*.55);let h=0,n=0;for(const c of s.querySelectorAll('canvas')){const d=new Uint32Array(c.getContext('2d').getImageData(0,0,c.width,c.height).data.buffer);for(let i=0;i<d.length;i++)if(d[i]){n++;h=(Math.imul(h,31)+d[i]+i)|0;}}m.stop();s.remove();return [h,n];});});
  check(looks.every(v=>v[1]>300),'every effect paints');check(new Set(looks.map(v=>v[0])).size===looks.length,'every effect differs');
 }
 const open=async type=>{await setup(p,type,null,'village',type==='reward');await p.keyboard.press('e');await p.locator('.pcs-stage button.pcs-chest').click();};
 for(const type of ['reward','penalty','empty']){
  await open(type);
  const seen=await p.evaluate(async()=>{const st=document.querySelector('.pcs-stage'),hint=st.querySelector('.pcs-hint'),loot=parseFloat(st.style.getPropertyValue('--pcs-loot'))*1000,anims=[...st.querySelectorAll('.pcs-card,.pcs-outcome,h3')].map(n=>n.getAnimations()[0]);
   const at=t=>{for(const a of st.getAnimations({subtree:true}))if(a.animationName!=='pcs-spin'){a.pause();a.currentTime=t;}return [...st.querySelectorAll('.pcs-card,.pcs-outcome,h3')].map(n=>Number(getComputedStyle(n).opacity));};
   const before=at(loot-20),fx=st.querySelectorAll('.pcs-fx').length,boxes=[...st.querySelectorAll('.pcs-chest,.pcs-card,.pcs-outcome')].length;for(const a of st.getAnimations({subtree:true}))a.play();return {before,fx,boxes,has:st.classList.contains('has-fx'),n:anims.length};});
  check(seen.fx===2&&seen.has,mode+' '+type+' effect shown');check(seen.before.every(v=>v===0),mode+' '+type+' nothing revealed before the effect ends');
  await p.locator('.pcs-stage:not(.is-playing)').waitFor();
  check(await p.evaluate(()=>document.querySelectorAll('.pcs-fx').length===0&&[...document.querySelectorAll('.pcs-card,.pcs-outcome,.pcs-stage h3')].every(n=>getComputedStyle(n).opacity==='1')),mode+' '+type+' rewards shown, effect gone');
 }
 await open('reward');await p.locator('.pcs-head').click();check(await p.locator('.pcs-fx').count()===0&&await p.locator('.pcs-card').first().isVisible(),mode+' skip goes straight to rewards');
 await p.evaluate(()=>{PixelSettings.reducedMotion=()=>true;});await open('reward').catch(()=>{});
 check(await p.locator('.pcs-stage[data-state=opened]').count()===1,mode+' opens without motion');
 check(await p.locator('.pcs-fx').count()===0,mode+' reduced motion plays no effect');assert.deepEqual(errors,[]);
}));console.log('PASS chest fx',checks,'checks');}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
