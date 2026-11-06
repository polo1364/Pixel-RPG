'use strict';
// Prepare source-grounded production inputs. This does not generate or publish a video.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), assert = require('node:assert/strict'), crypto = require('node:crypto');
const root = path.resolve(__dirname, '..');
const story = require('../js/pixel-story-data.js');
const ctx = {window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,'js/class-art.js'),'utf8'),ctx);
const lifeSource = fs.readFileSync(path.join(root,'js/pixel-life.js'),'utf8');
const npcNames = Object.fromEntries([...lifeSource.matchAll(/\{id:'([^']+)',name:'([^']+)'/g)].map(m=>[m[1],m[2]]));
const npcArt = new Map(JSON.parse(fs.readFileSync(path.join(root,'art-source/npcs/assets.json'),'utf8')).records.map(r=>[r.id,r.path]));
const specs = [
    {id:'guardian',place:'村長屋內',narration:'沈長青把一張燒焦的誓箋放在桌上。',quote:'沒有名字的人，也有人守嗎？',
     beats:['沈長青與持圓盾的護法分站桌子兩側。','沈長青將焦誓箋放下，手指離開紙面；護法低頭查看。','鏡頭停在焦紙與盾邊，保持問題未解。'],
     avoid:'不要把護符失效解釋成古樹造成，不要讓護法修復誓約，不呈現或命名橋外孩子。'},
    {id:'berserker',place:'藥鋪內',narration:'你的腕上血印在古樹失光後發熱。',quote:'今晚，你還記得自己為何握刀嗎？',
     beats:['狂戰低頭看腕上發熱的血印，双刃保持原貌，不揮刀。','蘇青蘅把一根細繩放進狂戰掌心，不碰刀。','狂戰看向掌中的細繩；血印的發熱尚未被解決。'],
     avoid:'不要失控、傷人、爆炸、發出攻擊光束；細繩尚未演成學成的三拍息血結。'},
    {id:'shadow',place:'青禾客舍桌旁',narration:'禾嫂在你的茶碗下壓了一張紙。',quote:'有人把你的行蹤和這棵樹連在一起。',
     beats:['影殺坐在桌旁，禾嫂靠近茶碗。','禾嫂把紙壓到茶碗下，纸邊仍可見。','影殺垂眼看紙，落款墨痕被水浸模糊。'],
     avoid:'不要出現追殺者、打鬥、紙上的新姓名；不演出她接受殺人任務。'},
    {id:'dao',place:'鎮界古樹旁',narration:'阿榆展開一頁護路經，字跡端正，頁腳寫著「靈光長明」。',quote:'如果經書寫的都是真的，樹就不該暗。',
     beats:['阿榆在道法面前展開護路經頁。','阿榆指向身後沒有光的古樹，道法沿指向抬眼。','鏡頭在經頁與暗樹間停留，留下經文和事實的矛盾。'],
     avoid:'不要施法點亮古樹、燒經、改字；經頁墨跡可保留模糊，由正確字幕傳達原文。'},
    {id:'iron',place:'演武場門口',narration:'演武場的警鐘只敲了一下，你已把盾立在門口。',quote:'只是試鐘。',
     beats:['警鐘只擺動並敲響一次。','鐵壁把塔盾立在門口，握盾指節繃緊。','秦朔看見他的反應，以平靜神情說明這只是試鐘。'],
     avoid:'沒有敵襲、沒有第二次鐘聲、沒有群眾圍觀，不把試鐘編成守城大戰。'},
    {id:'sword',place:'爐火鐵匠鋪桌旁',narration:'陸鍛把你帶來的斷劍放在布上，沒有立刻生火。',quote:'我建議先看清它為什麼斷。',
     beats:['陸鍛把已經斷開的劇情劍放在布上，劍仙在旁看著。','手指停在斷口附近，鏡頭看清細痕。','兩人只查看，鏡頭停在仍未修復的斷口，沒有做出修復決定。'],
     avoid:'原角色持有的完整長劍不得變成斷劍；劇情斷劍是獨立道具，不新發明劍名；不修劍、不生火、不演出洛玄本人。'},
    {id:'chain',place:'爐火鐵匠鋪爐邊',narration:'爐邊的舊鎖環忽然縮了一寸。',quote:'你家傳的工藝裡，有這種不肯放人的做法嗎？',
     beats:['鏈甲與陸鍛留意到爐邊的舊鎖環開始向內收緊。','陸鍛用木楔墊住鎖環。','陸鍛示意鏈甲先別伸手；鏈甲的手保持在環外。'],
     avoid:'不讓手伸入鎖環、不受傷、不拉斷鎖環；此時還沒有製成活扣或完成救援。'},
    {id:'spirit',place:'村長屋內',narration:'沈長青把村裡的記錄攤在你面前。',quote:'可這回樹先暗了，報表才改了。',
     beats:['沈長青攤開村裡保存的原記錄與後來的報表，靈智站在另一側。','靈智逐張比對，鏡頭強調兩張文件的不同墨痕。','兩份記錄都留在桌上，沒有抹去、撕毀或改寫。'],
     avoid:'不新增日期、數字、凶手或機械螢幕；不把報表差異直接當成陰謀證據。'},
    {id:'cloud',place:'青禾客舍門檻旁',narration:'禾嫂從門檻邊撿起一片銀青色雲羽。',quote:'它落下來時還亮著，碰到古樹的影子就暗了。',
     beats:['客舍門檻旁，禾嫂與雲霄查看雲羽。','禾嫂掌中托著已暗下的銀青雲羽；雲霄辨看其封路印。','字幕引用禾嫂對落下時情形的回述；此鏡是現在的查看，不演成正在落下。'],
     avoid:'不要讓羽再次點亮、不要開天門、不要起飛；封路印保持不可辨讀，不新增命令文字。'}
];
const source = (route, group, index, quote) => {
    const text = group==='intro' ? route.intro[index] : route.steps[index[0]].lines[index[1]];
    assert.ok(text.includes(quote),`${route.id}: source excerpt mismatch: ${quote}`);
    return {file:'js/pixel-story-data.js',chapterId:route.chapterId,field:group==='intro'?`intro[${index}]`:`steps[${index[0]}].lines[${index[1]}]`,text,excerpt:quote};
};
const common = 'Create one wide cinematic narrative illustration for an image-stitched story film. Preserve each supplied character identity, sex, costume and weapon. NPC left, protagonist right, both attend to the relevant story object. No portrait showcase, game UI, text, logos, unrelated characters or invented events. Indigo moonlight, amber interiors, subdued jade, painterly Chinese fantasy. Bottom caption safe area. The supplied pixel map establishes the location; translate it into an eye-level scene.';
const shots = [{id:'tree',start:0,duration:5,name:'古樹失光',characters:[],
    references:[{role:'村落氣氛參考，不當成正式地形圖',file:'assets/scenes/cultivation-village-night.png'},{role:'正式古樹與村落配置',file:'art-source/opening-film/references/village.png'}],
    action:['只呈現青禾村鎮界古樹的微光一點一點暗下來，樹葉仍有生機。','不呈現失光原因、襲擊者或天庭，不讓村落爆炸或枯死。'],
    source:[source(story.routes.find(r=>r.id==='dao'),'steps',[0,0],'是樹自己一點一點暗下來。')],
    subtitle:{type:'location',text:'青禾村'},
    prompt:`${common} Establishing illustration, no people. The living ancient tree has lost its magical light but its leaves remain healthy. Fixed camera. No explosion, attack, visible cause or antagonist.`}];
for (const [i,spec] of specs.entries()) {
    const r = story.routes.find(r=>r.id===spec.id), npc = r.start;
    const introQuoteIndex = r.intro.findIndex(line=>line.includes(spec.quote));
    const narrationIndex = r.intro.findIndex(line=>line.includes(spec.narration));
    const mainArt = ctx.window.CLASS_ART[r.className];
    assert.ok(mainArt && npcNames[npc] && npcArt.has(npc),`${spec.id}: missing established character reference`);
    const map = ({elder:'interior/village/elder',herbalist:'interior/village/herbalist',innkeeper:'interior/village/inn',smith:'interior/village/smith',trainer:'village',treekeeper:'village'})[npc];
    const shot = {id:spec.id,start:5+i*5,duration:5,name:spec.place,characters:[{role:'protagonist',className:r.className,reference:mainArt},{role:'npc',id:npc,name:npcNames[npc],reference:npcArt.get(npc)}],
        references:[{role:'右側主角外觀',file:mainArt},{role:'左側NPC外觀',file:npcArt.get(npc)},{role:'正式場景配置',file:`art-source/opening-film/references/${map.replaceAll('/','-')}.png`}],
        action:spec.beats,avoid:spec.avoid,
        source:[source(r,'intro',narrationIndex,spec.narration),source(r,'intro',introQuoteIndex,spec.quote)],
        subtitle:{type:'dialogue',speaker:npcNames[npc],text:spec.quote},
        prompt:`${common} Scene: ${spec.place}. Reference 1 protagonist (${r.className}); reference 2 NPC (${npcNames[npc]}); reference 3 scene. Illustrate the middle event as a single composed moment: ${spec.beats[1]} Context: ${spec.beats[0]} ${spec.beats[2]} Hard restrictions: ${spec.avoid}`};
    shots.push(shot);
}
const road = story.routes.find(r=>r.id==='cloud');
shots.push({id:'road',start:50,duration:5,name:'未走完的路',characters:[],
    references:[{role:'村口橋與道路',file:'art-source/opening-film/references/village.png'}],
    action:['村口木橋與通往山麓的路，固定鏡頭。','沒有九人集合或出征，不演出勝利、救援完成、開啟封印。'],
    source:[source(road,'steps',[1,1],'先去青雲山麓走通一段路，擊退一次攔路妖物便回客舍。')],
    subtitle:{type:'dialogue',speaker:'沈長青',text:'先去青雲山麓走通一段路'},
    prompt:`${common} No people. Eye-level illustration of the village exit bridge and foothill path. Fixed camera. The path remains open-ended. No assembled party, battle, new portal or resolution.`});
shots.push({id:'title',start:55,duration:5,name:'片名',characters:[],references:[],action:['沿用上一鏡的尾幀淡出，加上遊戲片名「仙途行旅」。'],source:[{file:'index.html',selector:'#start-screen .menu-title h1',text:'仙途行旅'}],subtitle:{type:'title',text:'仙途行旅'},prompt:null});
// Order by dramatic development, not by the class catalog. No implied crossover.
shots.push({id:'leaves',name:'仍有生機',characters:[],references:[{role:'活著的古樹',file:'art-source/opening-film/references/village.png'}],action:['回看古樹健康的枝葉；沒有復光。'],avoid:'不加入施法、復活或揭露原因。',source:[source(story.routes.find(r=>r.id==='dao'),'steps',[1,0],'失去靈光和枯死不是同一回事。')],subtitle:{type:'dialogue',speaker:'蘇青蘅',text:'失去靈光和枯死不是同一回事。'},prompt:null});
const sequence=[['tree',6,'起'],['dao',10,'起'],['guardian',10,'承'],['iron',9,'承'],['berserker',9,'承'],['shadow',10,'轉'],['sword',10,'轉'],['chain',10,'轉'],['spirit',11,'轉'],['cloud',10,'轉'],['leaves',8,'合'],['road',10,'合'],['title',7,'合']];
const ordered=sequence.map(([id,duration,act])=>({...shots.find(s=>s.id===id),duration,act}));
let cursor=0;
for(const s of ordered){s.start=cursor;cursor+=s.duration;s.image=`assets/opening/stills/${s.id==='leaves'?'tree':s.id==='title'?'road':s.id}.png`;}
ordered.find(s=>s.id==='tree').subtitle={type:'dialogue',speaker:'沈長青',text:'是樹自己一點一點暗下來。'};
const extra={guardian:['古樹失光那夜，村口的護符只護住了有村籍的人。',4],berserker:['你的腕上血印在古樹失光後發熱。',3],shadow:['禾嫂在你的茶碗下壓了一張紙。',3],sword:['陸鍛把你帶來的斷劍放在布上，沒有立刻生火。',3.5],chain:['爐邊的舊鎖環忽然縮了一寸。',3],spirit:['三夜之前，星盤仍預測古樹靈光平穩，紙上沒有失光這一格。',5],cloud:['禾嫂從門檻邊撿起一片銀青色雲羽。',3]};
for(const s of ordered){
    s.captions=[];
    const lead=extra[s.id];
    if(lead){assert.ok(s.source.some(x=>x.text.includes(lead[0])));s.captions.push({start:s.start+.4,end:s.start+lead[1],speaker:'序章原文',text:lead[0]});}
    s.captions.push({start:s.start+(lead?lead[1]+.15:.4),end:s.start+s.duration-.25,speaker:s.subtitle.speaker||'',text:s.subtitle.text});
}
const roadShot=ordered.find(s=>s.id==='road');
roadShot.source.push(source(story.routes.find(r=>r.id==='dao'),'steps',[1,1],'帶回觀察，不必帶回一個預先決定的答案。'));
roadShot.captions[0].end=roadShot.start+4;
roadShot.captions.push({start:roadShot.start+4.2,end:roadShot.start+roadShot.duration-.25,speaker:'蘇青蘅',text:'帶回觀察，不必帶回一個預先決定的答案。'});
const refs = [...new Set(ordered.flatMap(s=>s.references.map(r=>r.file)))];
assert.ok(/<h1[^>]*>\s*仙途行旅\s*<\/h1>/.test(fs.readFileSync(path.join(root,'index.html'),'utf8')),'Opening title must match the current menu.');
const hashes = Object.fromEntries(['js/pixel-story-data.js','js/pixel-life.js','js/class-art.js','js/pixel-npc-data.js'].map(file=>[file,crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex')]));
const generationFile=path.join(root,'art-source/opening-film/image-production.json');
const generation=fs.existsSync(generationFile)?JSON.parse(fs.readFileSync(generationFile,'utf8')):{provider:'not_connected',generatedClips:[],note:'No job submitted; provider API/credits and accepted asset references must be checked after connection.'};
const manifest = {version:2,status:'IMAGE_STITCHED_FILM',delivery:{durationSeconds:cursor,aspectRatio:'16:9',target:'1280x720',format:'MP4/H.264',playback:'遊戲每次開啟自動無聲播放，可跳過、暫停、開聲音及主選單重播'},
    style:'劇情插畫拼接成影片，固定鏡頭與淡化；以事件鋪陳起承轉合，不做職業介紹',storyPolicy:'九條獨立序章的平行剪輯，不主張九人同時在村內或同隊；不揭露古樹失光真相及終章。',
    generation,
    hashes,referenceFiles:refs,shots:ordered,
    acceptance:['畫面表達原文事件與道具，九職業各在自己的序章；沒有集合或新增因果。','逐鏡核對source與avoid，完整武器與劇情斷劍分開。','字幕逐字對回source；不接受模型自行產生的台詞。','低音量環境音；不加旁白或配樂。','120秒影片完整播放；桌機與手機字幕及控制可用。','播放不得寫入角色或任務存檔；減少動態效果時改用靜態鏡頭版本。']};
assert.equal(cursor,120);
for(const shot of ordered)for(const caption of shot.captions)if(shot.id!=='title')assert.ok(shot.source.some(s=>s.text.includes(caption.text)),`${shot.id}: caption does not match source`);
for(const file of refs) assert.ok(fs.existsSync(path.join(root,file)),`Missing reference: ${file}`);
const filename=path.join(root,'art-source/opening-film/manifest.json');
if(process.argv.includes('--check')) {
    assert.deepEqual(JSON.parse(fs.readFileSync(filename,'utf8')),manifest,'Prepared production manifest drifted from source.');
    console.log(`PASS opening film inputs: ${cursor} seconds, ${ordered.length} shots, 9 separate protagonists, ${refs.length} references, exact sources and source hashes.`);
} else {
    fs.mkdirSync(path.dirname(filename),{recursive:true});
    fs.writeFileSync(filename,JSON.stringify(manifest,null,2)+'\n');
    console.log('Prepared source-grounded 120-second image story film manifest.');
}
