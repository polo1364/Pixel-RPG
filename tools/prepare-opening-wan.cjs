'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),sharp=require('sharp');
const root=path.resolve(__dirname,'..'),folder=path.join(root,'art-source/opening-wan-story');
const sha=data=>crypto.createHash('sha256').update(data).digest('hex');
const actions={
 tree:'0–2秒：樹冠上原有的細小青綠靈光微微閃動。2–5秒：靈光逐漸暗下。5–6秒：留下仍然健康的枝葉與暖色村燈。微風輕動樹葉；樹沒有枯死，不出現失光原因。',
 dao:'左側阿榆小心展開手中的護路經頁，用空著的手指向身後失光的古樹。右側道法主角先看經頁，再轉頭看樹，最後回看阿榆。以視線和手勢表現經文與現實不符。經頁只有不可辨讀的墨痕。',
 guardian:'左側沈長青將焦邊誓箋穩穩放到桌上，手指停在紙邊。右側持盾主角略微俯身查看，隨後轉頭望向畫面側面的村口方向，再回頭凝視誓箋。盾與完整武器保持原樣，不新增孩子或其他人物。',
 iron:'左上方原有警鐘只敲響一次，短暫搖動後停下。右側鐵壁主角握緊盾柄，將盾立穩，肩膀一緊。左側秦朔舉起空手示意只是試鐘。主角看向他，逐漸放鬆肩膀但仍保持守護姿態；沒有攻擊或真正入侵。',
 berserker:'右側紅髮狂戰主角低頭察覺腕上既有血印發熱，血印僅有微弱暗紅亮度，不蔓延。左側蘇青蘅將細繩遞入主角空著的掌心；雙方手掌確實承托細繩。主角以一個慢呼吸調整握刀姿勢；完整雙刃不揮砍、不消失。',
 shadow:'左側禾嫂將追令紙平穩推到茶碗旁，杯子保持在桌上。右側紫衣影殺主角向前伸出空手，拾起紙邊細看，再抬頭看禾嫂。禾嫂收回手，謹慎地回望。紙上只有不可辨讀墨痕，不出現額外追兵。',
 sword:'左側陸鍛將桌上獨立的劇情斷劍輕輕放正於布上，用空手指向斷口細痕。右側白衣劍仙主角低頭靠近觀察，再望向陸鍛。主角自身佩帶的完整劍始終完整；不接劍、不生火、不揮劍。',
 chain:'桌上舊鎖環清楚收緊一小截。左側陸鍛拿木楔墊住鎖環，示意停止。右側藍褐衣鏈甲主角原本伸出空手，見狀立即收回，低頭查看木楔與鎖環。手不伸進鎖環，不受傷；原角色裝備完整。',
 spirit:'左側沈長青將村裡記錄攤開在桌上，指向圖表。右側藍衣靈智主角先用空手比對紙上記錄，再轉頭望向已有窗戶外古樹的方向，最後回看報表。窗外景物保持原樣；不新增星盤、魔法影像或可讀文字。',
 cloud:'左側禾嫂拿起桌上銀青色雲羽，穩穩展示給右側雲霄主角。雲霄主角稍微靠近，以視線查看羽毛上的既有封路印，神情凝重。雲羽保持暗淡，不重新發光；衣袖和長髮輕動，羽毛由手承托而非漂浮。',
 leaves:'微風讓健康的青綠枝葉輕輕擺動；古樹已沒有靈光，但葉片保持活力。村屋暖燈有細微跳動。用仍然活著的樹呼應前段異常，無新人物、無枯萎、無重新點亮。',
 road:'村口木橋、細流與通往青雲山麓的道路保持原構圖。溪水緩流，竹葉輕動，遠處原有淡淡晨光緩慢明朗。道路開放，指向下一步調查；不新增人物隊伍、敵人、傳送門或結局。',
 title:'延續同一條村口道路的安靜畫面，只有溪水與竹葉的細微活動。保留中間及下方空間，片名會由後製加入，模型不生成文字。沒有主角隊伍或故事答案。'
};
const style='以首幀作為嚴格的構圖與美術參考。保持精細16-bit像素仙俠RPG風格、清楚方形像素群、細暗輪廓、靛藍夜色、青綠枝葉、暖琥珀燈火。固定機位、固定焦距，無推鏡、縮放、搖鏡、切鏡或景深變化。背景布局遵循首幀；不以整張圖片移動或伸縮冒充動作。禁止寫實、3D、平滑繪畫、模糊像素、霓虹、大幅特效、可讀文字、字幕、標誌或UI。不新增人物、襲村、戰鬥、反派、失光原因或結局。';
function promptFor(shot){
 const cast=shot.characters.length?'左側NPC與右側主角是不同的人，不互換外觀。人物位置、成人比例、性別、髮型、服裝與完整武器遵循首幀。自然局部關節動作、視線與手勢，腳底穩定，物件由手掌承托。無變形、額外肢體、武器改型或漂浮道具。九職業是各自獨立序章，不是共同隊伍。':'這是完全無人的純環境鏡頭。整個鏡頭從頭到尾都沒有任何人、動物、人影或角色走入；只允許已存在的植物、水流和原有微弱光點變化。';
 return `${style}\n${cast}\n本鏡頭時長${shot.duration}秒，一個連續鏡頭，按順序演出：${actions[shot.id]}`;
}
async function prepare(){
 const taskFolder=path.join(folder,'tasks');
 assert.ok(!fs.existsSync(taskFolder)||!fs.readdirSync(taskFolder).some(f=>f.endsWith('.json')),'已有任務紀錄；禁止重新整理來源，請續查原任務。');
 const source=require('../art-source/opening-pixel-v3-hd/production-plan.json'),timeline=require('../assets/opening/timeline.json');
 assert.equal(timeline.duration,120);assert.equal(timeline.shots.length,13);
 assert.deepEqual(timeline.shots.map(s=>s.captions),source.shots.map(s=>s.captions));
 const story=require('../js/pixel-story-data.js');
 for(const shot of source.shots)for(const ref of shot.source){
  if(ref.file!=='js/pixel-story-data.js')continue;
  const chapter=story.chapters.find(c=>c.chapterId===ref.chapterId);assert.ok(chapter,'Missing chapter '+ref.chapterId);
  const indices=[...ref.field.matchAll(/\[(\d+)\]/g)].map(m=>+m[1]);
  const actual=ref.field.startsWith('intro')?chapter.intro[indices[0]]:chapter.steps[indices[0]].lines[indices[1]];
  assert.equal(actual,ref.text,'序章原文漂移 '+shot.id);assert.ok(actual.includes(ref.excerpt));
 }
 const identity=await(await fetch('http://127.0.0.1:8322/__pixel_rpg_server__')).json();
 assert.equal(identity.app,'Pixel-RPG');assert.equal(identity.workspace,sha(root.toLowerCase()));
 fs.mkdirSync(path.join(folder,'frames'),{recursive:true});
 const baselineFiles=['assets/opening/timeline.json','index.html','js/pixel-opening.js','css/pixel-opening.css','assets/opening/pixel-v3-hd/cinematic.mp4','assets/opening/pixel-v3-hd/reduced.mp4',...Object.keys(source.hashes)];
 const sourceHashes=Object.fromEntries(baselineFiles.map(f=>[f,sha(fs.readFileSync(path.join(root,f)))]));
 sourceHashes['art-source/opening-pixel-v3-hd/scene.js']=sha(fs.readFileSync(path.join(root,'art-source/opening-pixel-v3-hd/scene.js')));
 for(const asset of source.assets){const file='art-source/opening-pixel-v3-hd/normalized/'+asset.id+'.png';sourceHashes[file]=sha(fs.readFileSync(path.join(root,file)));}
 const browser=await chromium.launch();const shots=[];
 try{
  const page=await browser.newPage();await page.goto('http://127.0.0.1:8322/art-source/opening-pixel-v3-hd/index.html');await page.evaluate(()=>OpeningPixelFilm.ready);
  for(const shot of source.shots){
   assert.ok(actions[shot.id]);
   const frame=await page.evaluate(start=>{OpeningPixelFilm.draw(start+.05,{transition:false,subtitles:false});return OpeningPixelFilm.canvas.toDataURL('image/png');},shot.start);
   const file='art-source/opening-wan-story/frames/'+shot.id+'.png';
   await sharp(Buffer.from(frame.split(',')[1],'base64')).resize(1280,720,{kernel:'nearest'}).removeAlpha().png().toFile(path.join(root,file));
   shots.push({id:shot.id,start:shot.start,duration:shot.duration,act:shot.act,frame:file,frameSha256:sha(fs.readFileSync(path.join(root,file))),prompt:promptFor(shot),action:actions[shot.id],characters:shot.characters,source:shot.source,captions:shot.captions});
  }
 }finally{await browser.close();}
 assert.equal(shots.reduce((n,s)=>n+s.duration,0),120);
 const nativeTask=JSON.parse(fs.readFileSync('C:/Users/User/Desktop/Wan-API/task.json','utf8').replace(/^\uFEFF/,''));
 assert.match(nativeTask.base_url,/^https:\/\/ws-[a-z0-9]+\.ap-southeast-1\.maas\.aliyuncs\.com\/api\/v1$/);
 const plan={version:1,status:'PREPARED_NOT_GENERATED',model:'wan3.0-video',baseUrl:nativeTask.base_url,resolution:'720P',width:1280,height:720,fps:30,duration:120,audio:false,promptExtend:false,budgetUsd:12,reservedPriceUsdPerSecond:.1,pricingUrl:'https://www.alibabacloud.com/help/en/model-studio/model-pricing',apiUrl:'https://www.alibabacloud.com/help/en/model-studio/wan3-video-generation-api-reference',taskDirectory:'art-source/opening-wan-story/tasks',outputDirectory:'assets/opening/wan-story',audioSource:'assets/opening/pixel-v3-hd/cinematic.mp4',originalTimeline:timeline,sourceHashes,shots};
 fs.writeFileSync(path.join(folder,'production-plan.json'),JSON.stringify(plan,null,2)+'\n');
 await sharp({create:{width:1280,height:720,channels:3,background:'#101b24'}}).composite(await Promise.all(shots.map(async(s,i)=>({input:await sharp(path.join(root,s.frame)).resize(320,180).png().toBuffer(),left:i%4*320,top:Math.floor(i/4)*180})))).png().toFile(path.join(folder,'overview.png'));
 console.log('PASS prepared 13 subtitle-free 720p first frames; 120 seconds, 9 separate routes, US$12 ceiling; no API tasks submitted.');
}
if(require.main===module)prepare().catch(e=>{console.error(e.message);process.exitCode=1;});
module.exports={actions,style,promptFor};
