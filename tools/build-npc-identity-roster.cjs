'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),D=require('../js/pixel-world-data.js'),N=require('../js/pixel-npc-data.js'),S=require('../js/pixel-settlements.js'),G=require('../js/pixel-gatekeepers.js'),L=require('../js/pixel-longform-data.js'),W=require('../js/pixel-world-life.js'),I=require('../js/pixel-npc-identities.js');
const {sources}=require('../tests/pixel-world-fixtures.js'),catalog=D.createCatalog(sources);
const old=JSON.parse(fs.readFileSync(path.join(root,'art-source/npc-overhaul/people.json'),'utf8'));
const oldById=new Map(old.people.map(p=>[p.characterId,p])),records=new Map();
const known=[...N.townStory,...N.regions,...N.residents,...N.merchants,...N.serviceProviders(),
    {id:'elder',name:'沈長青',role:'青禾村長',art:'assets/pixel-npcs/elder.png'},
    {id:'treekeeper',name:'阿榆',role:'守樹人',art:'assets/pixel-npcs/treekeeper.png'}];
const named=new Map(known.map(n=>[n.name,n.id])),promptMetadata=new Map();
for(const file of ['village-generation.json','world-generation.json'])for(const n of JSON.parse(fs.readFileSync(path.join(root,'art-source/npcs',file),'utf8')).records){
    const prompt=n.prompt,gender=prompt.match(/\b(female|male)\b/i)?.[1].toLowerCase();
    promptMetadata.set(n.id,{gender,age:/\b(child|boy|girl)\b/i.test(prompt)?'child':/\b(elder|elderly|old man|old woman|aged man|aged woman)\b/i.test(prompt)?'elder':/\b(young|youth)\b/i.test(prompt)?'young':'adult',visual:prompt.split(/Subject:|Distinct character identity:/i)[1]?.split(/Face SOUTH|Output ONE|Output ONLY/i)[0]?.trim()||null});
}
const longformAliases=new Map(),aliasEvidence={};
// Aliases are compiled into explicit mappings. Generic occupations remain local.
for(const c of L.campaigns){
    const names=[...new Set(c.quests.flatMap(q=>q.people.map(p=>p.name)))],shortNames=names.filter(n=>n.length<=3&&!/(人|者|工|匠|員|官|師|衛|戶|役|客|主|守|手|吏)$/.test(n));
    for(const q of c.quests)for(const p of q.people){
        const local=`${q.id}:${p.id}`,canonicalName=p.name==='罗安'?'羅安':p.name;
        if(named.has(canonicalName)){longformAliases.set(local,named.get(canonicalName));continue;}
        const short=shortNames.find(n=>canonicalName===n||canonicalName.endsWith(n)),hasPersonalName=short||!/(人|者|員|官|師|工|匠|童|衛|戶|役|客|主|守|手|吏|記錄|家屬|孩子|父親|母親)$/.test(canonicalName);
        const target=hasPersonalName?`longform-person:${c.id}:${short||canonicalName}`:local;
        longformAliases.set(local,target);aliasEvidence[local]={campaign:c.id,authoredName:p.name,canonicalName:short||canonicalName,rule:short?'authored personal name and title suffix in same campaign':hasPersonalName?'recurring full authored personal name in same campaign':'local generic role, not merged'};
    }
}
function add(n,source){
    if(n.species&&!['boy','girl','little-child','young-herbalist'].includes(n.species))return;
    const alias=n.id?.startsWith('gatekeeper:endless/')?I.sourceKey(n):n.id,target=longformAliases.get(alias)||I.sourceKey(n),id=I.stableId(target);
    let p=records.get(id);
    if(!p){const prior=oldById.get(id),direct=promptMetadata.get(n.id),gender=direct?.gender||n.gender||prior?.presentation?.gender||(/婆|嫂|娘|少女/.test(n.name)?'female':n.species==='girl'||n.species==='young-herbalist'?'female':n.species==='boy'||n.species==='little-child'?'male':null);
        p={...prior,characterId:id,name:n.name,gender:gender||'unspecified',voiceGender:gender||'neutral',age:direct?.age||prior?.presentation?.age||(/^(孩子|孩童)/.test(n.name)?'child':/婆|翁|叟/.test(n.name)?'elder':n.species&&['boy','girl','little-child'].includes(n.species)?'child':n.species==='young-herbalist'?'young':'adult'),
            genderSource:direct?.gender?'authoritative original art prompt':n.identityDesignSource||prior?.presentation?.source|| (gender?'authored name or species description':'unspecified in story; neutral voice required'),sourceVisualDescription:direct?.visual||null,
            class:n.role,service:n.serviceGroup||n.service||null,aliases:[],sources:[],fallbackArt:n.art,
            sprite:`assets/pixel-npcs/individual/${id}.png`,voices:prior?.voiceStatus==='ready'?prior.voices:[1,2,3].map(i=>`assets/audio/npc/individual/${id}-${i}.mp3`),
            spriteStatus:prior?.spriteStatus||'pending',voiceStatus:prior?.voiceStatus||'pending'};
        records.set(id,p);
    }
    if(!p.aliases.includes(alias))p.aliases.push(alias);
    const family=I.sourceKey(n);if(!p.aliases.includes(family))p.aliases.push(family);
    if(!p.sources.includes(source))p.sources.push(source);
    if(n.serviceGroup)p.service=n.serviceGroup;
}
for(const n of known)add(n,'js/pixel-npc-data.js and js/pixel-settlements.js');
for(const e of [...catalog.entries,catalog.get('endless/2')]){
    const map=D.makeMap(e,catalog);
    for(const n of N.candidates(map,[]))add(n,'map:'+e.id);
    for(const n of G.guards(map))add(n,'map:'+e.id);
    for(const n of W.ambient(map))add(n,'map:'+e.id);
}
for(const c of L.campaigns)for(const q of c.quests){
    for(const p of q.people)add({id:`${q.id}:${p.id}`,name:p.name,role:'續作事件當事人',art:'assets/pixel-npcs/guide.png'},'quest:'+q.id);
    for(let room=0;room<q.rooms.length;room++){const e=catalog.get(`longform/${q.id}/${room}`),map=D.makeMap(e,catalog);for(const n of G.guards(map))add(n,'map:'+e.id);}
}
// Entrances merged after their keepers were approved (see PixelGatekeepers merged keys) keep the registered
// identity: dropping one also shifts every index-derived visual description away from the art already made.
for(const p of old.people)if(!records.has(p.characterId))records.set(p.characterId,{...p});
const roles={inn:['先進屋歇歇腳。','行囊可以在這裡慢慢整理。','出發前，記得保存行旅進度。'],forge:['爐火正好，先看看器物。','材料與風險都要先核對。','舊裝備也有值得留下的地方。'],herbs:['藥櫃備好了，請慢慢看。','煉丹以前，先把材料核清。','旅途用藥，記得看清效果。'],cultivation:['修行不急，先看清所需。','功法與自己的境界，要一同核對。','今日的功課，可以在這裡整理。'],commissions:['行旅記事都在案上。','先看清委託，再決定下一步。','有新的見聞，便記下來吧。'],collection:['收藏冊已經攤好了。','每一件舊物，都請仔細核對。','兌換以前，先看清所需碎片。'],sanctuary:['同行的夥伴也要歇歇。','靈獸的名冊在這裡。','先整理好旅伴，再繼續上路。'],archive:['書卷在此，請慢慢翻閱。','見聞與典籍，還要親自核對。','想查什麼，先看案上的名錄。'],travel:['前路與回程，都先看清。','出發以前，核對挑戰條件。','道路就在圖上，請量力而行。']};
const faces=['圓臉','長臉','方臉','窄下頜','寬額','高顴骨','短下頜','橢圓臉','厚眉','細眉','平眉','弧眉'];
const hair=['偏側髮髻','低束長髮','半束短髮','頭巾包髮','高束髮辮','雙束髮辮','短髮翹梢','低盤髮髻','額前碎髮','直髮束帶','鬆束髮結','後梳髮冠'];
const details=['寬袖短外衣','窄袖長外衣','交領圍裙','雙層短披肩','束腰長袍','斜襟短袍','包邊背心','翻袖短褂','開衩長褂','窄肩斗篷','方領罩衣','繫帶外衫'];
const accessories=['竹簡筒','方布包','圓藥囊','編繩掛飾','小木牌','卷軸袋','短筆筒','打結腰繩','雙扣腰帶','織紋腕帶','摺疊手巾','細竹手杖'];
const people=[...records.values()].sort((a,b)=>a.characterId.localeCompare(b.characterId));
people.forEach((p,i)=>{p.visualDescription=`${p.age==='child'?'孩童':p.age==='elder'?'長者':p.age==='young'?'青年':'成年人'}；${faces[i%12]}、${hair[Math.floor(i/12)%12]}，${details[Math.floor(i/144)%12]}，配${accessories[Math.floor(i/1728)%12]}。依${p.class}用途設計全新輪廓；角色保持固定，不以換色製造差異。`;
    const lines=roles[p.service]||(p.aliases.some(a=>a.startsWith('gatekeeper:')||a.startsWith('tower-gate:'))?['先認清法陣的去處。','留下陣印以前，請先看清規矩。','回程法陣也要記得。']:p.sources.some(s=>s.startsWith('quest:'))?['先把記錄核對清楚。','親眼看到的事，請仔細記下。','有疑問便慢慢查證。']:p.age==='child'?['走路慢些，留心腳下。','你來了，我在這裡。','天黑前記得回到村裡。']:['一路辛苦了，且歇歇腳。','有禮了，請慢慢走。','路上的見聞，可以慢慢說。']);
    if(p.presentation?.visual)p.visualDescription=p.presentation.visual;
    if(p.sourceVisualDescription)p.visualDescription=p.sourceVisualDescription;
    if(p.voiceStatus==='ready'&&(!Array.isArray(p.voices)||p.voices.length!==3||new Set(p.voices).size!==3||p.voices.some(v=>typeof v!=='string'||!v.trim())))throw new Error('Invalid preserved voice paths: '+p.characterId);
    // Recorded lines must remain synchronized with audio; authored drafts are not role templates.
    if(p.voiceStatus==='ready'||p.greetingsSource==='authored'){
        if(!Array.isArray(p.greetings)||p.greetings.length!==3||p.greetings.some(text=>typeof text!=='string'||!text.trim()))throw new Error('Invalid preserved greetings: '+p.characterId);
    }else p.greetings=lines.slice();
    p.voiceIdentity={...p.voiceIdentity,characterId:p.characterId,gender:p.voiceGender,age:p.age,status:p.voiceStatus};
});
const document={version:1,source:'production NPC, authored longform people and finite local gatekeeper IDs; no save IDs changed',total:people.length,counts:{people:people.length,spritesPending:people.filter(p=>p.spriteStatus!=='ready').length,voicesPending:people.filter(p=>p.voiceStatus!=='ready').length,voiceTakes:people.length*3},people,aliasEvidence};
fs.mkdirSync(path.join(root,'art-source/npc-overhaul'),{recursive:true});
fs.writeFileSync(path.join(root,'art-source/npc-overhaul/people.json'),JSON.stringify(document,null,2)+'\n');
fs.writeFileSync(path.join(root,'js/pixel-npc-roster.js'),'/* Generated by tools/build-npc-identity-roster.cjs. */\n(function(root){root.PixelNPCIdentityRoster='+JSON.stringify({version:1,people})+';})(typeof window!==\'undefined\'?window:globalThis);\n');
const settlementIds=new Set(N.serviceProviders().map(n=>I.stableId(n.id))),sections={settlementServices:[],otherNamed:[],longformPeople:[],ambientHumans:[],localGatekeepers:[]};
for(const p of people){const section=settlementIds.has(p.characterId)?'settlementServices':p.aliases.some(a=>a.startsWith('gatekeeper:')||a.startsWith('tower-gate:'))?'localGatekeepers':p.sources.some(s=>s.startsWith('quest:'))?'longformPeople':p.aliases.some(a=>a.startsWith('ambient:'))?'ambientHumans':'otherNamed';sections[section].push(p.characterId);}
const manifest={version:1,total:people.length,totalVoiceTakes:people.length*3,totalSpeechCharacters:people.reduce((n,p)=>n+p.greetings.join('').length,0),sections,batches:Object.entries(sections).flatMap(([section,ids])=>Array.from({length:Math.ceil(ids.length/32)},(_,i)=>({id:section+'-'+String(i+1).padStart(3,'0'),section,characterIds:ids.slice(i*32,(i+1)*32),status:'pending'})))};
fs.writeFileSync(path.join(root,'art-source/npc-overhaul/media-manifest.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(JSON.stringify(document.counts));
