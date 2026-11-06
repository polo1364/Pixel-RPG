'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const D=require('../js/pixel-world-data'),S=require('../js/pixel-settlements'),T=require('../js/pixel-travel');
const {sources,regionUnlockLevel}=require('./pixel-world-fixtures'),catalog=D.createCatalog(sources),context={regionUnlockLevel};
let checks=0;const check=(v,t)=>{assert.ok(v,t);checks++;};
check(S.villages.length===6,'six new villages');check(S.nodes.length===8,'eight arrays');
check(new Set(S.residents().map(n=>n.id)).size===26,'26 unique new identities');
check(new Set(S.villages.map(v=>v.layout)).size===6,'six authored layout themes');
for(const v of S.villages){
 const id='village/'+v.id,entry=catalog.get(id),map=D.makeMap(entry,catalog),region=D.makeMap(catalog.get(v.region),catalog);
 check(region.portals.some(p=>p.target===id)&&map.portals.some(p=>p.target===v.region),id+' reciprocal roads');
 const residents=S.residents().filter(n=>n.mapId===id||n.mapId.startsWith('interior/'+id+'/'));
 check(residents.length===4,id+' four local NPCs');
 for(const n of residents)check(fs.existsSync(n.art),n.id+' verified artwork');
 const interiors=catalog.entries.filter(e=>e.parentId===id);
 check(interiors.filter(e=>e.villageDesign).length===9,id+' nine dedicated service buildings');
 check(interiors.length===10&&interiors.some(e=>e.id==='interior/'+id+'/home'),id+' story home preserved alongside services');
 const state={player:{class:'護法真君',level:regionUnlockLevel(entry.index,0)-1},iteration:{count:0}};
 for(const e of [entry,...catalog.entries.filter(e=>e.parentId===id)]){
  check(!D.checkAccess(e,state,context).allowed,e.id+' inherits level lock');
  state.player.level++;check(D.checkAccess(e,state,context).allowed,e.id+' exact level');state.player.level--;
 }
}
const state={player:{class:'護法真君',level:999,gold:1000},iteration:{count:0},pixelStory:{dialogue:{elder:true}}};
check(!T.quote(state,catalog,context,'village','town',D.checkAccess).allowed,'source locked');
state.pixelStory.dialogue[S.guardId('village')]=true;
check(!T.quote(state,catalog,context,'village','town',D.checkAccess).allowed,'destination locked');
for(const n of S.nodes)state.pixelStory.dialogue[S.guardId(n.id)]=true;
state.player.gold=10000;
const before=JSON.stringify(state);
for(const source of S.nodes)for(const target of S.nodes){
 const q=T.quote(state,catalog,context,source.id,target.id,D.checkAccess);
 if(source===target){check(!q.allowed,'same node rejected');continue;}
 check(q.allowed&&q.cost===q.distance*100,'fare valid '+source.id+' '+target.id);
 for(let i=1;i<q.path.length;i++)check(D.makeMap(catalog.get(q.path[i-1]),catalog).portals.some(p=>p.target===q.path[i]),'quote follows actual road '+q.path[i]);
}
check(T.quote(state,catalog,context,'village','town',D.checkAccess).cost===200,'two roads to town');
check(T.quote(state,catalog,context,'village','village/ore_stream',D.checkAccess).cost===300,'three roads to mine village');
check(JSON.stringify(state)===before,'quotes are read-only');
state.player.gold=199;check(!T.quote(state,catalog,context,'village','town',D.checkAccess).allowed,'insufficient gold');
state.player.gold=NaN;check(!T.quote(state,catalog,context,'village','town',D.checkAccess).allowed,'invalid balance');
state.player.gold=1000;state.player.level=1;check(!T.quote(state,catalog,context,'village','village/ore_stream',D.checkAccess).allowed,'revoked destination level');
check(!T.quote(state,catalog,context,'village','missing',D.checkAccess).allowed,'invalid node');
check(!T.unlocked({player:{}},'village'),'old save defaults locked');
T.reset(state);check(S.nodes.every(n=>!T.unlocked(state,n.id))&&state.pixelStory.dialogue.elder,'reset only array flags');
console.log('PASS travel data '+checks+' checks');
