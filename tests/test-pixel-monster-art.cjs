'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),sharp=require('sharp');
const {root,read,data,catalog,fixtures}=require('./pixel-monster-art-fixtures.cjs');
function freeze(value){if(value&&typeof value==='object'){for(const child of Object.values(value))freeze(child);Object.freeze(value);}return value;}
const gameState=freeze({player:{hp:79,ap:35,gold:271,exp:19},activeEncounter:{enemy:{hp:123,atk:17},rewards:{gold:11,exp:13}},inventory:[],stats:{kills:2}});
const unchangedState=JSON.stringify(gameState),noSideEffect=()=>{throw Error('Monster art must not consume combat RNG or save progress');};
const context=vm.createContext({window:{gameState},gameState,saveGame:noSideEffect,localStorage:{setItem:noSideEffect,removeItem:noSideEffect},Math:Object.assign(Object.create(Math),{random:noSideEffect}),ZODIAC_DUNGEONS:freeze(JSON.parse(JSON.stringify(data.elements)))});
for(const file of ['js/pixel-monster-art-data.js','js/pixel-monster-art.js'])vm.runInContext(read(file),context,{filename:file});
const api=context.window.PixelMonsterArt,checks=[];function check(v,label){assert.ok(v,label);checks.push(label);}
(async()=>{
    check(api.records.length===421,'421 runtime identities');
    for(const f of fixtures){
        const enemy=freeze({hp:123,maxHp:150,atk:17,def:9,rewards:{gold:11,exp:13},...f.enemy}),challenge=f.challenge?freeze(JSON.parse(JSON.stringify(f.challenge))):undefined;
        const before=JSON.stringify({enemy,challenge});
        check(api.resolve(enemy,challenge)?.id===f.id,'resolve '+f.id+' '+JSON.stringify(challenge||{}));
        const classes=new Set(),ui={figure:{classList:{remove(...names){names.forEach(n=>classes.delete(n));},add(n){classes.add(n);}},dataset:{}},enemyImage:{style:{setProperty(name,value){this[name]=value;}}}};
        check(api.apply(ui,enemy,challenge)?.id===f.id&&ui.figure.dataset.monsterId===f.id&&classes.has('pb-pixel-monster')&&ui.enemyImage.src===api.get(f.id).file&&ui.enemyImage.hidden===false,'apply exact art '+f.id);
        check(JSON.stringify({enemy,challenge})===before,'resolve/apply preserve encounter mechanics '+f.id);
    }
    check(JSON.stringify(context.gameState)===unchangedState&&JSON.stringify(context.window.gameState)===unchangedState,'art resolution/rendering preserve gameplay state');
    check(JSON.stringify(context.ZODIAC_DUNGEONS)===JSON.stringify(data.elements),'art resolution preserves authoritative five-element rules');
    check(api.resolve({catalogId:'azure-herb-hare'},{kind:'unknown'})===null,'unknown challenge never borrows field art');
    check(api.resolve({catalogId:'azure-herb-hare'},{kind:'longform',nodeId:'missing'})===null,'missing story binding never borrows field art');
    check(api.resolve({name:'傲慢心魔'},{kind:'heart'})?.id==='heart-pride','saved heart challenge without dominant resolves exact name');
    check(api.resolve({}, {kind:'heart',dominant:'greed'})?.id==='heart-greed','heart preparation uses dominant');
    const hashes=new Set();let bytes=0;
    for(const r of catalog.records){const buffer=fs.readFileSync(path.join(root,r.file)),hash=crypto.createHash('sha256').update(buffer).digest('hex');check(hash===r.sha256,'approved bytes '+r.id);check(buffer.equals(fs.readFileSync(path.join(root,r.approvedSource))),'source equality '+r.id);hashes.add(hash);bytes+=buffer.length;
        const {data:p,info}=await sharp(buffer).ensureAlpha().raw().toBuffer({resolveWithObject:true});check(info.width===512&&info.height===512,'decode 512 '+r.id);check(p.some((n,i)=>i%4===3&&n===0)&&p.some((n,i)=>i%4===3&&n>0),'transparent complete body '+r.id);
        for(const [w,h]of [[1200,450],[390,240],[780,120]]){const figure={style:{}},height=Math.min(135,h*.28,w*.46*48/112);api.layout(figure,r,{x:.76,y:.53},w,h,height);const s=figure.style,x=parseFloat(s.left),y=parseFloat(s.top),fw=parseFloat(s.width),fh=parseFloat(s.height);check(x>=0&&y>=0&&x+fw<=w&&y+fh<=h,'full silhouette fits '+r.id+' '+w+'x'+h);check(Math.abs(x+(r.foot.x-r.bounds.left)*height/48/4-.76*w)<1e-6&&Math.abs(y+(r.foot.y-r.bounds.top)*height/48/4-.53*h)<1e-6,'fixed foot '+r.id+' '+w+'x'+h);}
    }
    check(hashes.size===421,'421 distinct approved sprites');
    const baseline=JSON.parse(read('art-source/monsters/special-preview-v1/baseline.json'));
    // Historical source hashes describe the one-time art rollout, not subsequent gameplay fixes.
    // Keep the approved unrelated art contract; encounter/state isolation is exercised above.
    const backgroundCatalog='assets/battles/backgrounds/catalog.json';
    check(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,backgroundCatalog))).digest('hex')===baseline[backgroundCatalog],'approved background catalog preserved');
    fs.mkdirSync(path.join(root,'tmp/monster-integration-qa'),{recursive:true});fs.writeFileSync(path.join(root,'tmp/monster-integration-qa/core.json'),JSON.stringify({checks:checks.length,sprites:421,bindings:fixtures.length,bytes,results:checks},null,2));console.log('PASS monster art '+checks.length+' checks; 421 sprites / '+fixtures.length+' bindings');
})().catch(e=>{console.error(e);process.exitCode=1;});
