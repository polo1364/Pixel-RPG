'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{chromium}=require('playwright'),sharp=require('sharp');
const root=path.resolve(__dirname,'..'),folder='art-source/opening-wan-story/v3/rework/contact-v3',file=folder+'/prop-contact-proposal.json',plan=require('../art-source/opening-wan-story/v3/production-plan.json');
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex');
const actions={
 berserker:'0至2秒主角察覺腕上血印發熱，低頭看手腕，調整呼吸。2至4秒左側NPC握住唯一一條細繩，向右走近；主角向左靠近，兩人的手掌接近到可以直接交接。4至5秒主角以握住左側刀柄的同一隻手，將繩端握入掌心，NPC才鬆手；交接瞬間双方的手掌同時接觸細繩。不新增空手或肢體，兩把刀始終完整。細繩全程由至少一隻手確實承托，不拋出、不甩動、不懸停、不漂浮。5至9秒NPC回到原站位，主角同手握住刀柄與繩端，調整呼吸及握刀姿勢。只有一條細繩，不新增飾品或額外武器。',
 shadow:'0至2秒禾嫂將手中唯一一張帶墨痕與破邊的追令，推至茶碗旁。2至4秒主角靠近桌面，手指先接觸該追令。4至5秒主角用握住左側短刃的同一隻手，以拇指與食指夾住紙邊，其餘手指維持握住刀柄，拾起同一張追令；右手與右側短刃不變，不新增空手或肢體。5至10秒主角持著這張追令查看，再抬頭回應禾嫂。拾起之後桌上原位置完全沒有紙張，只保留茶碗與桌布。全程只有一張追令，不複製紙張，不新增白紙，追令的墨痕、破邊與大小保持一致，文字不可辨讀。'
};
async function prepare(){
 if(fs.existsSync(path.join(root,file))){console.log('Existing unsubmitted contact proposal retained.');return;}
 const source='art-source/opening-pixel-v3-hd/scene.js';let scene=fs.readFileSync(path.join(root,source),'utf8');assert.equal(hash(source),plan.sourceHashes[source]);
 const oldCord="case 'berserker':prop('cord',lerp(391,564,(action-.8)/2),321,50);break;",oldPaper="case 'shadow':prop('paper',lerp(381,477,(action-.9)/1.8),301,64);prop('tea',499,298,38);break;";
 assert.ok(scene.includes(oldCord)&&scene.includes(oldPaper));
 // Place the sheet edge at the existing left palm; redraw that same palm in front,
 // using the original sprite pixels, so the reference exposes a physical grip.
 scene=scene.replace(oldCord,"case 'berserker':prop('cord',lerp(391,587,(action-.8)/2),lerp(321,307,(action-.8)/2),50);break;").replace(oldPaper,"case 'shadow':prop('paper',lerp(381,580,(action-.9)/1.8),lerp(301,313,(action-.9)/1.8),64);prop('tea',499,298,38);if(action>5)ctx.drawImage(images.get('hero-shadow'),34,184,23,20,589,324,11,10);break;");
 fs.mkdirSync(path.join(root,folder),{recursive:true});fs.writeFileSync(path.join(root,folder+'/prop-contact-scene.js'),scene);
 const browser=await chromium.launch(),shots=[];try{const page=await browser.newPage();await page.route('**/'+source,r=>r.fulfill({contentType:'text/javascript',body:scene}));await page.goto('http://127.0.0.1:8322/art-source/opening-pixel-v3-hd/index.html');await page.evaluate(()=>OpeningPixelFilm.ready);
  for(const id of Object.keys(actions)){const s=plan.shots.find(s=>s.id===id),frame=await page.evaluate(t=>{OpeningPixelFilm.draw(t,{subtitles:false,transition:false});return OpeningPixelFilm.canvas.toDataURL('image/png');},s.start+s.duration-.05),lastFrame=folder+'/'+id+'-supported-end.png';await sharp(Buffer.from(frame.split(',')[1],'base64')).resize(1280,720,{kernel:'nearest'}).removeAlpha().png().toFile(path.join(root,lastFrame));
   const prefix=s.prompt.slice(0,s.prompt.indexOf('本鏡頭時長')),scale=s.prompt.slice(s.prompt.indexOf('兩個人物始終'));
   shots.push({id,duration:s.duration,frame:s.frame,frameSha256:s.frameSha256,lastFrame,lastFrameSha256:hash(lastFrame),action:actions[id],prompt:prefix+'本鏡頭時長'+s.duration+'秒，一個連續鏡頭，按順序演出：'+actions[id]+'\n'+scale});
  }
 }finally{await browser.close();}
 fs.writeFileSync(path.join(root,file),JSON.stringify({status:'NOT_SUBMITTED_REQUIRES_BUDGET_APPROVAL',currentPlanSha256:hash('art-source/opening-wan-story/v3/production-plan.json'),sourceRendererSha256:hash(source),referenceRenderer:folder+'/prop-contact-scene.js',referenceRendererSha256:hash(folder+'/prop-contact-scene.js'),currentCeilingUsd:13.6,additionalSeconds:19,additionalCeilingUsd:1.9,newTotalCeilingUsd:15.5,shots},null,2)+'\n');
 console.log('Prepared two contact-corrected end references and single-prop prompts; no API tasks submitted.');
}
prepare().catch(e=>{console.error(e.message);process.exitCode=1;});
