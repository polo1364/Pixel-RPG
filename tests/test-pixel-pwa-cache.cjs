'use strict';
// 離線程式會直接使用存好的 ?v= 檔案，所以：每個程式／樣式都要有版本號，內容改了版本號也要換。
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),git=(...a)=>execFileSync('git',['-C',root,...a],{encoding:'utf8',maxBuffer:1<<28,stdio:['ignore','pipe','ignore']});
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'),refs=text=>new Map([...text.matchAll(/(?:src|href)="((?!https?:|data:)[^"?]+\.(?:js|css))(?:\?v=([^"]*))?"/g)].map(m=>[m[1],m[2]]));
const now=refs(html);let checks=0;
for(const [file,version] of now){assert(version,file+' needs ?v= in index.html');checks++;}
const before=refs(git('show','HEAD:index.html'));
for(const file of git('diff','--name-only','HEAD','--','js','css','desktop/vendor').split('\n').filter(f=>now.has(f))){assert.notEqual(now.get(file),before.get(file),file+' changed: bump its ?v= in index.html');checks++;}
(async()=>{
 const store=new Map(),handlers={};let online=true,fetched=[];
 const strip=u=>u.split('?')[0],cache={match:async(r,o)=>{for(const [k,v] of store)if(k===r.url||(o?.ignoreSearch&&strip(k)===strip(r.url)))return v.clone();},put:async(r,v)=>{store.set(r.url,v);},keys:async(r)=>[...store.keys()].filter(k=>strip(k)===strip(r.url)).map(url=>({url})),delete:async r=>store.delete(r.url)};
 const context={URL,Request:class{constructor(url,o){this.url=url;Object.assign(this,o);}},caches:{open:async()=>cache,keys:async()=>[]},fetch:async r=>{if(!online)throw new Error('offline');fetched.push(r.url);const make=()=>({status:200,type:'basic',body:r.url,clone:make});return make();}};
 context.self={location:{origin:'https://game.test'},addEventListener:(n,f)=>handlers[n]=f,skipWaiting(){},clients:{claim(){}}};
 vm.runInNewContext(fs.readFileSync(path.join(root,'sw.js'),'utf8'),context);
 const get=async(url,mode='no-cors')=>{fetched=[];const waits=[];let answer=null;handlers.fetch({request:{url,mode,method:'GET',headers:{has:()=>false}},respondWith:p=>answer=p,waitUntil:p=>waits.push(p)});const r=answer&&await answer;for(let i=0;i<waits.length;i++)await waits[i];return {body:r?.body,fetched:fetched.length,handled:!!answer};};
 const G='https://game.test/',is=(a,b,label)=>{assert.deepEqual(a,b,label);checks++;};
 is((await get(G+'js/a.js?v=1')).fetched,1,'first load downloads');is((await get(G+'js/a.js?v=1')).fetched,0,'same version comes from the phone');
 is((await get(G+'js/a.js?v=2')).body,G+'js/a.js?v=2','new version is downloaded');is([...store.keys()],[G+'js/a.js?v=2'],'old version is removed afterwards');
 await get(G+'index.html','navigate');is((await get(G+'index.html','navigate')).fetched,1,'page always asks for the newest');
 await get(G+'maps/a.json');is((await get(G+'maps/a.json')).fetched,1,'data files stay network first');
 await get(G+'assets/a.png');is((await get(G+'assets/a.png')).fetched,1,'images refresh in the background');
 is((await get(G+'assets/a.mp3')).handled,false,'media is left alone');is((await get('https://other.test/x.js')).handled,false,'unknown hosts are left alone');
 online=false;for(const [u,m] of [[G+'index.html','navigate'],[G+'js/a.js?v=2'],[G+'maps/a.json'],[G+'assets/a.png']])is((await get(u,m)).body,u,'offline '+u);
 console.log('PASS pwa cache '+checks);
})().catch(e=>{console.error(e);process.exitCode=1;});
