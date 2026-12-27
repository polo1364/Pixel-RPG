'use strict';
// Random spells: irregular, stable across reloads, fair about special weather, and smooth when they change.
const assert=require('node:assert/strict'),path=require('node:path');let checks=0;const ok=(v,m)=>{checks++;assert.ok(v,m);};
function load(){global.window={};const f=path.resolve(__dirname,'../js/pixel-weather.js');delete require.cache[f];require(f);return window.PixelWeather;}
const W=load(),again=load(),from=Date.UTC(2026,11,27),span=60*864e5,MIN=60000;
for(const id of W.regions){
    const list=W.spells(id,from,from+span);assert.deepEqual(list,again.spells(id,from,from+span));checks++;
    const lengths=list.slice(1,-1).map(s=>(s.end-s.start)/MIN);
    ok(Math.min(...lengths)>=4&&Math.max(...lengths)<=18.5,id+' spell length');
    ok(new Set(lengths.map(n=>Math.round(n))).size>8,id+' lengths vary');
    list.slice(1).forEach((s,i)=>{assert.ok(Math.abs(s.start-list[i].end)<1,id+' gap');assert.ok(s.weather==='clear'||s.weather!==list[i].weather,id+' repeats');});checks++;
    const share=k=>list.filter(s=>k(s.weather)).reduce((a,s)=>a+s.end-s.start,0)/span,snowy=['celestial_expanse','nine_heavens_domain'].includes(id);
    ok(share(w=>w==='clear')>.35,id+' is mostly pleasant');ok(share(W.special)>.18&&share(W.special)<.45,id+' special share '+share(W.special));
    let dry=0,worst=0;for(const s of list){if(W.special(s.weather)){worst=Math.max(worst,dry);dry=0;}else dry+=(s.end-s.start)/MIN;}
    ok(worst<=61,id+' waits '+worst);
    // The sky never jumps: the next spell has fully gathered by the moment it takes over.
    const change=list.findIndex((s,i)=>list[i+1]&&list[i+1].weather!==s.weather&&i>2),s=list[change];
    const before=W.scene(id,new Date(Math.floor(s.end)-1)),after=W.scene(id,new Date(Math.ceil(s.end)+1));
    ok(before.mix>.99&&before.next===after.weather&&after.mix===0,id+' handover');
    ok(W.scene(id,new Date(s.end-31000)).next===null,id+' calm before');ok(/將至$|^天色漸開$/.test(W.label(id,new Date(s.end-5000))),id+' forecast');
    let last=W.cover(id,new Date(from)),deep=0;for(let t=from;t<from+864e5;t+=5000){const c=W.cover(id,new Date(t));assert.ok(c>=0&&c<=1&&Math.abs(c-last)<.08,id+' snow depth jumps '+(c-last));last=c;deep=Math.max(deep,c);}
    ok(snowy?deep>.95:deep===0,id+' depth '+deep);
    for(const p of['dawn','day','dusk','night'])for(const w of new Set(list.map(s=>s.weather)))for(const l of W.layers(id,p,w))ok(require('node:fs').existsSync(path.resolve(__dirname,'../assets/audio',l.path+'.mp3')),'missing '+l.path);
}
const kinds=new Set(W.regions.flatMap(id=>W.spells(id,from,from+span).map(s=>s.weather)));ok(kinds.size===12,'every weather happens somewhere '+[...kinds]);
let arches=0;
for(const id of W.settlements){
    const list=W.spells(id,from,from+span);ok(list.every(s=>['clear','rain','fog','snow','gale'].includes(s.weather)),id+' stays mild');
    ok(W.scene(id,new Date(from)).force<1&&list.filter(s=>s.weather==='clear').reduce((a,s)=>a+s.end-s.start,0)/span>.6,id+' mostly clear');
    list.forEach((s,i)=>{if(!i)return;const at=new Date(s.start+12000),r=W.scene(id,at).rainbow,sun=at.getHours()>=6&&at.getHours()<18,wet=list[i-1].weather==='rain'&&s.weather==='clear';assert.equal(r>0,sun&&wet,id+' rainbow');arches+=r>0;});
    let deep=0;for(let t=from;t<from+3*864e5;t+=30000)deep=Math.max(deep,W.cover(id,new Date(t)));ok(deep<=.61,id+' only a light dusting');
}
ok(arches>20,'rainbows appear '+arches);
for(const id of['toString','dungeon/exp/0','interior/village/inn'])ok(W.scene(id,new Date(from)).weather==='clear'&&W.label(id,new Date(from))===''&&W.cover(id,new Date(from))===0,id+' has no weather');
console.log('PASS weather spells '+checks);
