'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh,place,accept,activateGate,advanceLines}=require('./test-pixel-longform-browser.cjs');
const out=path.resolve(__dirname,'../tmp/longform-qa'),checks=[],errors=[];
const check=(v,label)=>{assert.ok(v,label);checks.push(label);};
(async()=>{const browser=await chromium.launch();try{
 for(const [mode,viewport]of Object.entries({desktop:{width:1440,height:900},portrait:{width:390,height:844},landscape:{width:844,height:390}})){
  const context=await browser.newContext({viewport,isMobile:mode!=='desktop',hasTouch:mode!=='desktop'}),p=await context.newPage();p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await fresh(p,'護法真君');
  await p.evaluate(()=>{gameState.pixelStory={completed:['guardian.ch10'],claimed:['guardian.ch10'],dialogue:{}};});
  const id='guardian.v01.m01';await accept(p,id);await activateGate(p,'town','longform');await place(p,'town','longform','portal');await p.evaluate(id=>PixelServiceAccess.withContinuation('longform',()=>PixelLongform.openQuest(id)),id);await p.getByRole('button',{name:'進入本案接應屋',exact:true}).click();await p.clock.runFor(100);
  const before=await p.evaluate(()=>PixelWorld.getSnapshot().position),session=mode==='desktop'?null:await context.newCDPSession(p);
  async function hold(direction,ms){
   if(!session){const key=direction==='up'?'ArrowUp':'ArrowLeft';await p.keyboard.down(key);await p.clock.runFor(ms);await p.keyboard.up(key);}
   else{const box=await p.locator('.pw-stick').boundingBox(),[dx,dy]={up:[0,-1],left:[-1,0]}[direction];await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width*(.5+dx*.4),y:box.y+box.height*(.5+dy*.4)}]});await p.clock.runFor(ms);await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});}
  }
  // Walk from the real room spawn to the witness. Do not reposition the actor.
  await hold('up',1792);await hold('left',768);await p.clock.runFor(80);
  const after=await p.evaluate(()=>PixelWorld.getSnapshot().position);check(before.y-after.y>200&&before.x-after.x>80,mode+' movement uses production input');
  if(session)await p.locator('#pw-interact').tap();else await p.keyboard.press('e');
  while(await p.getByRole('button',{name:'繼續交談',exact:true}).count())await p.getByRole('button',{name:'繼續交談',exact:true}).click();
  const action=p.locator('#pl-service').getByRole('button',{name:/續作 · 聽/});if(session)await action.tap();else await action.click();await advanceLines(p);
  check(await p.locator('.plf-journal').evaluate(n=>n.scrollWidth<=n.clientWidth+1),mode+' story has no horizontal overflow');
  check(await p.locator('.plf-actions button').evaluateAll(nodes=>nodes.every(n=>n.getBoundingClientRect().height>=44)),mode+' story action targets meet 44px');
  await p.screenshot({path:path.join(out,mode+'-walked-dialogue.png')});const confirm=p.getByRole('button',{name:'確認記錄並保存',exact:true});if(session)await confirm.tap();else await confirm.click();
  check(await p.evaluate(id=>PixelLongformSystem.view(gameState,id).step===1,id),mode+' walking and interacting advances real quest');
  await context.close();
 }
 check(errors.length===0,'no runtime errors');fs.writeFileSync(path.join(out,'input-results.json'),JSON.stringify({checks,errors,humanPlaytimeVerified:false},null,2));console.log('PASS longform real keyboard/touch walking '+checks.length+' checks');
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
