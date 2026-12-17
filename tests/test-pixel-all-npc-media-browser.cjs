'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),{installActorCapture}=require('./pixel-actor-capture.cjs');
const out=path.resolve(__dirname,'../tmp/all-npc-media-qa');fs.mkdirSync(out,{recursive:true});
const errors=[],records=[],samples=[];let checks=0;
function check(condition,label){assert.ok(condition,label);checks++;}
async function fresh(page){
 await page.addLocatorHandler(page.locator('#pixel-opening[open]'),()=>page.locator('#po-film-skip').click());
 await page.goto('http://127.0.0.1:8322');await page.click('#new-game-btn');await page.fill('#character-name','人物素材驗證');
 await require('./pixel-pager-helpers.cjs').pickClass(page,'護法真君');await page.click('#confirm-character-btn');await page.getByText('方案一',{exact:true}).click();await page.click('#confirm-skill-btn');await page.waitForFunction(()=>window.PixelWorld?.active);
}
async function portraitsAndDraws(page){
 await page.evaluate(installActorCapture);
 return page.evaluate(async()=>{
  const registry=PixelNPCIdentities.people,manifest=await fetch('art-source/npc-overhaul/media-manifest.json').then(r=>r.json());
  if(registry.length!==1386||registry.some(p=>p.spriteStatus!=='ready'))throw Error('Full ready roster required: '+registry.length+' people, '+registry.filter(p=>p.spriteStatus!=='ready').length+' pending');
  const groups=new Map(),categories=new Map(),seen=new Set(),records=[];let checks=2;
  for(const p of registry){const source=p.spriteAtlas||p.sprite;if(!groups.has(source))groups.set(source,[]);groups.get(source).push(p);}
  const catalog=PixelWorldData.createCatalog(PixelWorldBridge.sources()),map=PixelWorldData.makeMap(catalog.get('interior/village/inn'),catalog),ground=PixelWorldRenderer.createGround(map);
  const canvas=document.createElement('canvas');canvas.width=320;canvas.height=240;const ctx=canvas.getContext('2d'),captured=actorCapture(ctx);let calls=[],current;
  const holder=document.createElement('div');holder.style.cssText='display:block!important;position:fixed;left:0;top:0;width:180px;height:300px;z-index:200000;--pl-portrait-height:180px';document.body.append(holder);
  for(const [source,people]of groups){
   const image=new Image();image.src=source;await image.decode();if(!image.naturalWidth)throw Error('Image decode failed: '+source);
   const pixels=document.createElement('canvas');pixels.width=image.naturalWidth;pixels.height=image.naturalHeight;const pc=pixels.getContext('2d',{willReadFrequently:true});pc.drawImage(image,0,0);const rgba=pc.getImageData(0,0,pixels.width,pixels.height).data;
   for(const person of people){
    const npc=PixelNPCIdentities.decorate({id:person.aliases[0],characterId:person.characterId,name:person.name,x:20,y:10,figureHeight:48});current=npc;
    const region=PixelNPCIdentities.spriteCrop(npc,image.naturalWidth,image.naturalHeight),src=region?.source||{x:0,y:0,width:image.naturalWidth,height:image.naturalHeight};
    if(npc.spriteFrame&&!region)throw Error('Invalid sprite frame: '+person.characterId);
    const key=source+'|'+[src.x,src.y,src.width,src.height].join(',');if(seen.has(key))throw Error('Shared source/frame between different people: '+person.characterId+' '+key);seen.add(key);checks++;
    let left=src.x+src.width,top=src.y+src.height,right=-1,bottom=-1;
    for(let y=src.y;y<src.y+src.height;y++)for(let x=src.x;x<src.x+src.width;x++)if(rgba[(y*pixels.width+x)*4+3]>=128){left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);}
    if(right<left)throw Error('Empty sprite: '+person.characterId);const body={x:left,y:top,width:right-left+1,height:bottom-top+1};checks++;
    if(region?.bounds&&['x','y','width','height'].some(k=>region.bounds[k]!==body[k]))throw Error('Alpha bounds mismatch: '+person.characterId);checks++;
    const binding=npc.spriteFrame?source+'#'+npc.spriteFrame.row+','+npc.spriteFrame.column:source;
    const actorSheet=PixelNpcSheets.people[binding],portraitURL=PixelNpcSheets.portraits[binding]||source;
    const mapRect=actorSheet?{x:0,y:actorSheet.row*64,width:512,height:64}:src;
    let offset;for(let attempt=0;attempt<120;attempt++){captured.length=0;offset=PixelWorldRenderer.draw(ctx,map,ground,{x:(npc.x-2.5)*32,y:(npc.y+.5)*32},{width:320,height:240},{npcs:[npc],className:gameState.player.class,facing:'down'});calls=captured.filter(c=>c.image.src?.endsWith(actorSheet?.sheet||current.art));if(calls.length)break;await new Promise(requestAnimationFrame);}
    if(calls.length!==1)throw Error('Actual renderer did not draw exactly one actor: '+person.characterId);const call=calls[0],ratio=call.ratio;checks++;
    if(call.src[0]<mapRect.x||call.src[1]<mapRect.y||call.src[0]+call.src[2]>mapRect.x+mapRect.width+1e-6||call.src[1]+call.src[3]>mapRect.y+mapRect.height+1e-6)throw Error('Wrong renderer source rectangle: '+person.characterId);checks++;
    const expectedFoot=Math.round((npc.y+.5)*32-offset.y);
    if(call.bounds.height<47||call.bounds.height>48||call.footRow!==expectedFoot-1)throw Error('48px/foot anchor mismatch: '+person.characterId);checks++;
    const portrait=PixelUIArt.portrait(npc);holder.replaceChildren(portrait);const portraitImage=portrait.querySelector('img');if(!portraitImage)throw Error('Missing portrait image: '+person.characterId);
    await portraitImage.decode();await new Promise(requestAnimationFrame);const crop=portraitImage.parentElement,box=crop.getBoundingClientRect();
    if(portrait.hidden||portraitImage.hidden||box.width<=0||box.height<=0||portraitImage.getAttribute('src')!==portraitURL||portraitImage.alt!==person.name)throw Error('Invisible/wrong portrait: '+person.characterId+' '+JSON.stringify({figureHidden:portrait.hidden,imageHidden:portraitImage.hidden,width:box.width,height:box.height,src:portraitImage.getAttribute('src'),expected:portraitURL,alt:portraitImage.alt,name:person.name,style:crop.style.cssText,imgStyle:portraitImage.style.cssText,holderDisplay:getComputedStyle(holder).display,holderWidth:holder.clientWidth,figureDisplay:getComputedStyle(portrait).display,figureWidth:portrait.clientWidth,cropDisplay:getComputedStyle(crop).display}));checks++;
    const expectedWidth=image.naturalWidth/body.width*100,expectedLeft=-body.x/body.width*100,expectedTop=-body.y/body.height*100;
    if(portraitURL!==source){
      if(Math.abs(box.width/box.height-portraitImage.naturalWidth/portraitImage.naturalHeight)>.02)throw Error('Standalone portrait aspect ratio: '+person.characterId);
    }else if(Math.abs(parseFloat(portraitImage.style.width)-expectedWidth)>.1||Math.abs(parseFloat(portraitImage.style.left)-expectedLeft)>.1||Math.abs(parseFloat(portraitImage.style.top)-expectedTop)>.1||getComputedStyle(crop).overflow!=='hidden')throw Error('Portrait crop mismatch: '+person.characterId);checks++;
    const category=Object.keys(manifest.sections).find(k=>manifest.sections[k].includes(person.characterId));if(!category)throw Error('Unclassified person: '+person.characterId);
    if(!categories.has(category))categories.set(category,[]);const sheets=categories.get(category);let sheet=sheets.at(-1);if(!sheet||sheet.count===128){const canvas=document.createElement('canvas');canvas.width=768;canvas.height=16*80;const context=canvas.getContext('2d');context.fillStyle='#e8e3d7';context.fillRect(0,0,canvas.width,canvas.height);sheet={canvas,context,count:0};sheets.push(sheet);}
    const col=sheet.count%8,row=Math.floor(sheet.count/8),x=col*96+48,y=row*80+55;
    sheet.context.imageSmoothingEnabled=false;sheet.context.drawImage(image,src.x,src.y,src.width,src.height,x-Math.round(body.width*ratio/2)-(body.x-src.x)*ratio,y-48-(body.y-src.y)*ratio,src.width*ratio,src.height*ratio);
    sheet.context.font='10px sans-serif';sheet.context.fillStyle='#29262e';sheet.context.textAlign='center';sheet.context.fillText(person.name,x,row*80+68,92);sheet.context.font='8px monospace';sheet.context.fillText(person.characterId.replace('person-',''),x,row*80+78,92);sheet.count++;
    records.push({characterId:person.characterId,name:person.name,source,sourceRect:src,bounds:body,bodyHeight:call.bounds.height,footRow:call.footRow,expectedFoot,portraitWidth:box.width,portraitHeight:box.height});
   }
  }
  holder.remove();return {checks,records,imageFiles:groups.size,contactSheets:[...categories].flatMap(([category,sheets])=>sheets.map((s,i)=>({name:category+'-'+String(i+1).padStart(2,'0'),people:s.count,image:s.canvas.toDataURL('image/png')})))};
 });
}
async function enterTalk(page,spec){
 const placed=await page.evaluate(spec=>{
  PixelLife.close();PixelWorld.leave();if(spec.campaign){const c=PixelLongformData.campaigns.find(c=>c.id===spec.campaign),q=c.quests.find(q=>q.id===spec.quest);gameState.player.class=c.className;gameState.player.level=999;gameState.pixelStory={version:2,completed:[c.id+'.ch10'],claimed:[c.id+'.ch10'],dialogue:{},longform:{version:1,campaignId:c.id,quests:Object.fromEntries(c.quests.map(x=>[x.id,x.id===q.id?{accepted:true,cursorId:spec.nodeId||q.steps[0].id}:{accepted:true,complete:true,cursorId:null}]))}};}
  const catalog=PixelWorldData.createCatalog(PixelWorldBridge.sources()),map=PixelWorldData.makeMap(catalog.get(spec.mapId),catalog),npcs=PixelLife.npcs(spec.mapId),npc=npcs.find(n=>spec.id?n.id===spec.id:n.gatePortal==='exit');if(!npc)throw Error('Authored sample NPC missing: '+spec.mapId);
  const position=[[0,1],[1,0],[-1,0],[0,-1]].map(([dx,dy])=>({x:(npc.x+dx+.5)*32,y:(npc.y+dy+.5)*32})).find(p=>PixelWorldData.canStand(map,p.x,p.y));if(!position)throw Error('Sample NPC approach missing: '+npc.id);
  gameState.pixelWorld={version:1,mapId:spec.mapId,position,facing:'up',spawnId:'village'};PixelWorld.enter();if(PixelWorld.getSnapshot().mapId!==spec.mapId)throw Error('Sample did not enter actual map: '+spec.mapId);PixelLife.talk(npc.id);return {id:npc.id,name:npc.name,characterId:npc.characterId,art:npc.art,portrait:PixelNpcSheets.portraits[npc.spriteFrame?npc.art+"#"+npc.spriteFrame.row+","+npc.spriteFrame.column:npc.art]||npc.art,mapId:spec.mapId};
 },spec);
 await page.waitForFunction(()=>{const img=document.querySelector('#pl-service .pl-portrait img');return img&&img.complete&&img.naturalWidth&&!img.hidden;});
 const view=await page.evaluate(()=>{const img=document.querySelector('#pl-service .pl-portrait img');return {src:img.getAttribute('src'),alt:img.alt,visible:!img.closest('figure').hidden,overflow:document.documentElement.scrollWidth>innerWidth};});
 check(view.src===placed.portrait&&view.alt===placed.name&&view.visible,'actual authored NPC portrait '+placed.id);check(!view.overflow,'actual sample viewport fits '+placed.id);return {...placed,view};
}
async function authoredSamples(page,mode){
 const specs=await page.evaluate(()=>{const sections=PixelNPCIdentities.people.filter(p=>p.sources.some(s=>s.startsWith('quest:'))&&!p.aliases.some(a=>a.startsWith('gatekeeper:'))).sort((a,b)=>a.characterId.localeCompare(b.characterId));return [sections[0],sections[Math.floor(sections.length/2)],sections.at(-1)].map(p=>{for(const c of PixelLongformData.campaigns)for(const q of c.quests)for(const person of q.people){const id=q.id+':'+person.id;if(!p.aliases.includes(id))continue;const n=q.steps.find(n=>['talk','report'].includes(n.type)&&n.targetId===person.id);if(n)return {campaign:c.id,quest:q.id,nodeId:n.id,mapId:n.mapId,id,characterId:p.characterId};}throw Error('No authored alias for sample: '+p.characterId);});});
 for(let i=0;i<specs.length;i++){const result=await enterTalk(page,specs[i]);check(result.characterId===specs[i].characterId,mode+' first/middle/last identity resolves from authored alias');samples.push({mode,kind:'longform',...result});await page.screenshot({path:path.join(out,mode+'-longform-'+i+'.png')});}
 const spec=specs[0],guardianRooms=await page.evaluate(spec=>{const c=PixelLongformData.campaigns.find(c=>c.id===spec.campaign),q=c.quests.find(q=>q.id===spec.quest);return {rooms:q.rooms.length,campaign:c.id,quest:q.id};},spec);check(guardianRooms.rooms>=2,'recurring guardian sample has two authored rooms');
 const guards=[];for(let room=0;room<2;room++){const result=await enterTalk(page,{...guardianRooms,mapId:`longform/${guardianRooms.quest}/${room}`});guards.push(result);samples.push({mode,kind:'guardian',...result});await page.screenshot({path:path.join(out,mode+'-guardian-'+room+'.png')});}
 check(guards[0].characterId===guards[1].characterId&&guards[0].name===guards[1].name&&guards[0].art===guards[1].art,mode+' same recurring guardian keeps canonical appearance');check(guards[0].id!==guards[1].id,mode+' recurring guardian preserves different local save IDs');
}
(async()=>{const browser=await chromium.launch();try{
 for(const [mode,width,height]of [['desktop',1440,900],['mobile',390,844]]){const context=await browser.newContext({viewport:{width,height},isMobile:mode==='mobile',hasTouch:mode==='mobile'}),page=await context.newPage();page.on('pageerror',error=>errors.push(error.message));await fresh(page);
  if(mode==='desktop'){const all=await portraitsAndDraws(page);checks+=all.checks;check(all.records.length===1386,'all1386 actual renderer/portrait checks completed');records.push(...all.records);for(const sheet of all.contactSheets)fs.writeFileSync(path.join(out,sheet.name+'.png'),Buffer.from(sheet.image.split(',')[1],'base64'));fs.writeFileSync(path.join(out,'contact-sheets.json'),JSON.stringify(all.contactSheets.map(({image,...metadata})=>metadata),null,2));}
  await authoredSamples(page,mode);await context.close();
 }
 check(errors.length===0,'no browser runtime errors');fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({checks,records,samples,errors},null,2));console.log(`PASS full NPC media browser ${checks} checks, ${records.length} decoded/drawn/portrait identities, ${samples.length} actual authored map/dialogue samples`);
 }finally{await browser.close();}})().catch(error=>{fs.writeFileSync(path.join(out,'failure.json'),JSON.stringify({checks,records,samples,errors,error:String(error),stack:error.stack},null,2));console.error(error);process.exitCode=1;});
