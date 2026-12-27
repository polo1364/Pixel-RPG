'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..');let checks=0;function check(value,label){assert.ok(value,label);checks++;}
const npcs=[{id:'inn',x:10,y:10,serviceGroup:'inn',services:[['character','角色'],['bag','行囊'],['stats','屬性']]},{id:'forge',x:20,y:10,serviceGroup:'forge',services:[['autoGear','整備'],['workshop','工坊']]}];
let snapshot={active:true,mapId:'interior/village/inn',position:{x:336,y:352}},slot='guardian';
const c={console,document:{getElementById:()=>null},PixelWorld:{getSnapshot:()=>snapshot,message(){}},PixelLife:{npcs:()=>npcs,curiosVisit:()=>({name:'青禾村'})},PixelWorldBridge:{state:()=>({player:{class:'護法真君',name:'fixture'}})},PixelSlotsUI:{slots:()=>({activeId:slot})},PixelTreasure:{interacting:false}};c.window=c;
vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(root,'js/pixel-service-access.js'),'utf8'),c);
const a=c.PixelServiceAccess;
check(a.can('bag')&&a.can('character')&&a.can('stats'),'personal inventory equipment and status available remotely');check(a.can('supplies')&&a.can('autoGearSettings'),'automatic settings remote');
snapshot.position.x=656;check(a.begin(npcs[1]),'near live provider starts session');check(a.can('bag')&&a.can('stats')&&a.can('workshop'),'same forge provider subpages allowed');check(!a.can('shop')&&!a.can('skills'),'different provider pages denied');
snapshot.position.x=500;check(!a.can('workshop')&&a.can('bag'),'distance invalidates service but preserves personal access');snapshot.position.x=656;check(!a.can('workshop'),'invalidated grant cannot revive by walking back');
a.begin(npcs[1]);snapshot.mapId='village';check(!a.can('workshop')&&a.can('stats'),'map change invalidates provider but preserves stats');snapshot.mapId='interior/village/inn';
a.begin(npcs[1]);slot='sword';check(!a.can('workshop')&&a.can('character'),'slot identity invalidates provider but preserves equipment');slot='guardian';
a.begin(npcs[1]);a.clear();check(!a.can('workshop'),'close clears provider access');
snapshot.position.x=336;a.withContinuation('tower',()=>check(a.can('tower'),'trusted challenge continuation granted'));check(a.can('bag')&&!a.can('dungeons'),'continuation preserves personal access but grants no other service');a.clear();
c.PixelTreasure.interacting=true;check(a.can('treasure'),'actual chest can open its receipt');check(a.can('bag')&&!a.hasService('treasure'),'chest preserves personal access without archive service');c.PixelTreasure.interacting=false;
snapshot.active=false;check(!a.begin(npcs[0])&&!a.can('supplies')&&!a.can('bag'),'inactive map cannot start session or personal screen');snapshot.active=true;
const denied={console,isBattleInProgress:false,PixelJourney:{open:()=>false}};denied.window=denied;vm.createContext(denied);
for(const [file,key]of [['pixel-dungeons','PixelDungeons'],['pixel-time-dungeons','PixelTimeDungeons'],['pixel-elements','PixelElements'],['pixel-tower','PixelTower']]){vm.runInContext(fs.readFileSync(path.join(root,'js/'+file+'.js'),'utf8'),denied);check(denied[key].open()===false,file+' denied before uninitialized host access');}
console.log(`PASS service access core ${checks} checks`);
