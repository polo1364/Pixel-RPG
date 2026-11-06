'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..'),roster=require('../art-source/npc-overhaul/people.json');
const ready=roster.people.filter(p=>p.voiceStatus==='ready'),out=path.join(root,'tmp/npc-voice-preview-qa');
fs.mkdirSync(out,{recursive:true});
async function main(){
 const browser=await chromium.launch(),report={checks:0,modes:[],errors:[]};
 const check=(value,message)=>{assert.ok(value,message);report.checks++;};
 try{for(const mode of ['desktop','mobile']){
  const context=await browser.newContext({viewport:mode==='desktop'?{width:1440,height:900}:{width:390,height:844},isMobile:mode==='mobile',hasTouch:mode==='mobile'});
  const p=await context.newPage();p.on('pageerror',e=>report.errors.push(e.message));
  await p.addInitScript(()=>localStorage.setItem('pixel_rpg_game_save','preview-save-sentinel'));
  await p.goto('http://127.0.0.1:8322/tools/npc-voice-preview.html');
  check(await p.locator('#people .profile').count()===ready.length,'preview includes every ready canonical NPC');
  for(const person of ready){
   const card=p.locator('[data-profile="'+person.characterId+'"]');
   check(JSON.stringify(await card.locator('audio').evaluateAll(es=>es.map(e=>e.getAttribute('src'))))===JSON.stringify(person.voices),'actual three game assets: '+person.characterId);
   check((await card.innerText()).includes(person.voiceIdentity.providerVoice),'actual provider voice is visible: '+person.characterId);
  }
  check(await p.locator('#animals audio').count()===24,'12 species retain 24 calls');
  check(await p.locator('#special audio').count()===3,'curios merchant retains three greetings');
  check((await p.locator('#summary').innerText()).includes('1,314'),'pending people are disclosed');
  check(await p.locator('audio').count()===ready.length*3+27,'no missing pending assets or legacy human placeholders');
  check(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page fits '+mode);
  const first=ready[0];await p.locator('#search').fill(first.name);
  check(await p.locator('#people .profile:visible').count()===1,'search by actual character name');
  const firstCard=p.locator('[data-profile="'+first.characterId+'"]');
  await firstCard.getByRole('button',{name:first.name+'隨機問候',exact:true}).click();
  await p.waitForFunction(()=>[...document.querySelectorAll('#people audio')].some(a=>!a.paused&&a.readyState>=2));
  check((await p.locator('#status').innerText()).includes(first.name),'play confirms correct character');
  await p.locator('#search').fill('不存在的人物');
  check(await p.locator('#people .profile:visible').count()===0,'unmatched search hides cards');
  check(await p.locator('audio').evaluateAll(es=>es.every(e=>e.paused)),'filtering stops hidden audio');
  await p.locator('#search').fill('');
  await p.getByRole('button',{name:'停止播放',exact:true}).click();
  check(await p.locator('audio').evaluateAll(es=>es.every(e=>e.paused)),'stop applies to every sample');
  check(await p.evaluate(()=>localStorage.getItem('pixel_rpg_game_save'))==='preview-save-sentinel','preview never changes player save');
  await p.screenshot({path:path.join(out,mode+'.png')});report.modes.push(mode);await context.close();
 }}finally{fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(report,null,2));await browser.close();}
 assert.deepEqual(report.errors,[]);console.log('PASS '+report.checks+' checks, desktop/mobile, no browser errors');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
