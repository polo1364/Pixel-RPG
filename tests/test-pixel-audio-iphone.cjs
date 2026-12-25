'use strict';
// iPhone 只在「放開手指」時允許開啟聲音；按下時的嘗試會一直等待。確認技能音效仍會出聲，被別的 App 打斷後也能恢復。
const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const {fresh}=require('./test-pixel-story.cjs'),{field}=require('./pixel-encounter-helpers.cjs');
let checks=0;const check=(v,label)=>{assert.ok(v,label);checks++;};
(async()=>{const browser=await chromium.launch();try{
 const p=await(await browser.newContext({viewport:{width:932,height:430},isMobile:true,hasTouch:true})).newPage();p.setDefaultTimeout(10000);p.on('dialog',d=>d.accept());
 await p.addInitScript(()=>{const Real=window.AudioContext;window.qaAudio=[];
  window.AudioContext=class extends Real{
   constructor(...a){super(...a);this.allowed=false;qaAudio.push(this);}
   get state(){return this.allowed?super.state:'suspended';}
   resume(){if(!['pointerup','touchend','click','keydown'].includes(window.event?.type))return new Promise(()=>{});this.allowed=true;return super.resume();}
  };});
 await fresh(p);const snap=()=>p.evaluate(()=>PixelAudio.getSnapshot());
 check((await snap()).unlocked,'a finished tap unlocks sound effects '+(await snap()).contextState);
 await field(p);await p.evaluate(()=>PixelAudio.preload());check(await p.evaluate(()=>PixelBattle.encounter()),'battle starts');
 for(let i=0;i<140&&await p.evaluate(()=>document.querySelector('#pb-screen').dataset.atb!=='choose');i++)await p.clock.fastForward(180);
 const before=await snap();await p.click('[data-command=attack]');await p.clock.runFor(900);const after=await snap();
 check(after.counters.sample>before.counters.sample,'battle actions play recorded sounds '+JSON.stringify(after.playedTypes));
 // 來電或其他 App 播放聲音會中斷；再點一下畫面就要恢復。
 await p.evaluate(()=>qaAudio.forEach(c=>{c.allowed=false;}));check(!(await snap()).unlocked,'interruption is detected');
 await p.touchscreen.tap(466,60);await p.waitForTimeout(100);check((await snap()).unlocked,'the next tap restores sound after an interruption');
 console.log('PASS iphone audio '+checks);
}finally{await browser.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
