"use strict";
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');let checks=0;
function check(value,label){assert.ok(value,label);checks++;}
const access=fs.readFileSync(path.join(root,'js/pixel-service-access.js'),'utf8');
const battle=fs.readFileSync(path.join(root,'js/pixel-battle.js'),'utf8');
const complete=battle.slice(battle.indexOf('    function complete(){'),battle.indexOf('    function restore(){'));
for(const [kind,page]of [['tower','tower'],['fiveElement','elements'],['timeDungeon','timeDungeons'],['dungeon','dungeons'],['longform','longform'],['tribulation','cultivation']]){
 for(const outcome of ['victory','defeat']){
  let slot='guardian',saveOk=true,calls=0,renders=0;
  const challenge={kind,realmId:'metal',constellationId:'fixture',floorIndex:0,dungeonId:'fixture',difficulty:2,questId:'fixture'};
  const receipt={phase:'result',outcome,challenge,rewards:[{gold:10}]};
  const c={console,document:{getElementById:()=>null},phase:'result',saved:true,gameState:{pixelBattle:receipt},
   PixelWorld:{getSnapshot:()=>({active:true,mapId:'trial',position:{x:0,y:0}}),message(){}},
   PixelLife:{npcs:()=>[]},PixelWorldBridge:{state:()=>({player:{class:'guardian',name:'fixture'}})},PixelSlotsUI:{slots:()=>({activeId:slot})},
   record:()=>c.gameState.pixelBattle,persistGameSnapshot:()=>saveOk,renderResult:()=>renders++,hide:()=>{c.phase='closed';},
  };c.window=c;c.root=c;vm.createContext(c);vm.runInContext(access,c);
  function open(requested){calls++;check(c.PixelServiceAccess.require(requested),kind+' '+outcome+' original return can open '+requested);check(!c.PixelServiceAccess.hasService('bag')&&c.PixelServiceAccess.can('bag'),kind+' personal bag stays available without granting inn service');}
  c.PixelTower={open:()=>open('tower')};c.PixelElements={open:()=>open('elements'),floors:()=>[{constellationId:'fixture',floorIndex:0,floor:{floor:1}}]};
  c.PixelTimeDungeons={open:()=>open('timeDungeons')};c.PixelDungeons={open:()=>open('dungeons')};c.PixelLongform={openQuest:()=>open('longform')};c.PixelJourney={open:open};
  vm.runInContext(complete,c);
  // Failed receipt clearing must not grant a page or resume the challenge.
  saveOk=false;c.complete();check(calls===0&&renders===1&&c.gameState.pixelBattle===receipt&&!c.PixelServiceAccess.can(page),kind+' '+outcome+' failed persistence retains receipt and denies continuation');
  c.saved=true;saveOk=true;c.complete();check(calls===1&&c.gameState.pixelBattle===null&&c.PixelServiceAccess.can(page),kind+' '+outcome+' committed receipt resumes original page once');
  check(!c.PixelServiceAccess.can(page==='tower'?'elements':'tower'),kind+' '+outcome+' continuation cannot cross challenge services');
  c.complete();check(calls===1,kind+' '+outcome+' repeated completion cannot resume or award twice');
  slot='sword';check(!c.PixelServiceAccess.can(page),kind+' '+outcome+' slot change clears continuation');slot='guardian';check(!c.PixelServiceAccess.can(page),kind+' '+outcome+' previous character grant never revives');
 }
}
console.log('PASS service battle continuations '+checks+' checks (actual completion function and access module; result fixtures do not simulate battle damage)');
