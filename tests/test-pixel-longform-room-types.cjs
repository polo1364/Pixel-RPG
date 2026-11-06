'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const W=require('../js/pixel-world-data');
const {sources}=require('./pixel-world-fixtures');
let checks=0;const check=(v,label)=>{assert.ok(v,label);checks++;};
const id='guardian.v01.m01';
function authored(type){return {rooms:['接應屋','查證室','實物場景','回訪處'],roomTypes:['home','study',type,'home'],people:[{id:'voice-c',name:'現場保管人',x:20,y:10}],evidence:[{id:id+'.deep-material',title:'實物痕跡',text:'實物上留下兩次不同方向的磨痕，可在現場交互核對。'}],beforeDecision:[{id:id+'.deep-room-witness',type:'talk',targetId:'voice-c',room:2,label:'核對保管經過',lines:['保管人保留了實物。']},{id:id+'.deep-room-proof',type:'inspect',targetId:'deep-material',room:2,position:[8,12],label:'查看實物痕跡',lines:['核對兩次留下的磨痕。'],evidenceId:id+'.deep-material'}],beforeReport:[]};}
function load(value){const ctx={require:p=>require(path.resolve(__dirname,'../js',p)),PixelLongformInvestigations:{cases:{[id]:value}}};vm.createContext(ctx);vm.runInContext(fs.readFileSync('js/pixel-longform-data.js','utf8'),ctx);return ctx.PixelLongformData;}
for(const type of ['home','study','herbs','forge','gallery','inn']){
 const D=load(authored(type)),entry=D.scene(`longform/${id}/2`);
 check(entry.roomType===type,'authored '+type+' layout used');
 const ctx={require:p=>require(path.resolve(__dirname,'../js',p)),PixelLongformData:D,PixelWorldData:W,PixelGatekeepers:require('../js/pixel-gatekeepers')};vm.createContext(ctx);vm.runInContext(fs.readFileSync('js/pixel-longform-scenes.js','utf8'),ctx);
 const catalog=W.createCatalog(sources),map=W.makeMap({...entry,chronicle:false},catalog);map.entry=entry;ctx.PixelLongformScenes.decorate(map);
 const candidates=ctx.PixelLongformScenes.people(map),queue=[map.spawn],seen=new Set([map.spawn.x+','+map.spawn.y]);
 for(let i=0;i<queue.length;i++)for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const x=queue[i].x+dx,y=queue[i].y+dy,key=x+','+y;if(!seen.has(key)&&W.canStand(map,(x+.5)*32,(y+.5)*32)){seen.add(key);queue.push({x,y});}}
 for(const target of [...map.stations,...map.portals,...candidates])check(seen.has(target.x+','+target.y),'target remains reachable in '+type+'/'+target.id);
 check(D.scene(`longform/${id}/0`).roomType==='home','first room retains old layout');
 check(map.stations.every(s=>s.service==='longform'),'bed layout introduces no free recovery service');
 check(map.portals.find(p=>p.id==='exit').guardId,'exit guardian retained');
 check(map.props.length>0,'existing furniture reused');
}
for(const types of [null,[],['home','study'],['home','study','mine','home']]){const a=authored('home');a.roomTypes=types;assert.throws(()=>load(a),/室內場景類型無效/);checks++;}
console.log('PASS longform existing room layouts '+checks+' checks');
