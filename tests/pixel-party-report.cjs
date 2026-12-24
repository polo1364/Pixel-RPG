'use strict';
// Run both --matrix and --matrix --sets before generating the report.
const fs=require('node:fs'),assert=require('node:assert/strict');
const cat=require('../tmp/party-matrix/catalog.json');
const labels=new Map(fs.readFileSync('docs/skill-vfx-audit.csv','utf8').trim().split(/\r?\n/).slice(1).map(l=>{const [,,key,owner,name]=l.split(',');return [key.startsWith('shared/')?key.split('/')[1]:key,key.startsWith('companion/')?owner:key.startsWith('pet/')?owner+'・'+name:name]}));
const source=fs.readFileSync('js/game.js','utf8');
const affixes=new Map([...source.slice(source.indexOf('const EQUIPMENT_AFFIXES ='),source.indexOf('function isEquipmentRarityAtLeast')).matchAll(/\{id:'([^']+)',name:'([^']+)'/g)].map(m=>[m[1],m[2]]));
const gear=Array.from(source.split('const ZODIAC_EQUIPMENT = ')[1].split('const PETS = ')[0].matchAll(/\{id:'[^']+',name:'([^']+)',icon:'[^']+',zodiac:'([^']+)'/g));
assert.equal(gear.length,36);
const elements={wind:'風',earth:'土',fire:'火',ice:'冰',thunder:'雷',poison:'毒',light:'光',dark:'暗'};
const csv=['批次,序號,職業,首動,被動,靈獸技能,隨從,生肖行裝,前綴,後綴,特殊詞綴,武器元素,戒指元素,套裝,件數,武器,首動後生命,敵生命,護盾,次動,次動後生命,敵剩餘生命,剩餘護盾,檢查'];
const main=[],sets=[];
const label=k=>({attack:'普攻',ultimate:'絕招',enemy:'敵方',victory:'勝利'})[k]||labels.get(k)||k;
for(const group of ['matrix','sets'])for(const role of cat.roles){
 const rows=JSON.parse(fs.readFileSync('tmp/party-'+group+'/'+role+'.json','utf8'));
 for(const row of rows){
  assert.equal(row.at(-1),'',role+' '+row[0]);
  const [n,skill,pass,id,i,comp,pre,suf,sp,w,r,hp,enemy,shield,hp2,enemy2,shield2,action,set,pieces,two,mask]=row;
  const pet='pet/'+id+'/'+i;
  csv.push([group,n,role,label(skill),label(pass),label(pet),label('companion/'+comp+'/0'),gear.filter(g=>g[2]===comp).filter((g,i)=>((mask??7)&(1<<i))).map(g=>g[1]).join('、')||'未穿戴',affixes.get(pre)||pre,affixes.get(suf)||suf,affixes.get(sp)||sp,elements[w],elements[r],set||'',pieces||'',two?'雙手':'單手',hp,enemy,shield,label(action),hp2,enemy2,shield2,'通過'].join(','));
  const v=[role,skill,pass,pet,comp,pre,suf,sp,w,r,set,pieces,two,mask];
  if(group==='sets')sets.push(v);else if(cat.act.includes(skill))main.push(v);
 }
}
const unique=(rows,...indices)=>new Set(rows.map(row=>indices.map(i=>row[i]).join('/'))).size;
assert.equal(csv.length-1,85824);
const all=main.concat(sets);
const coverage={
 '職業×主動×靈獸招式×生肖':unique(main,0,1,3,4),
 '職業×被動×靈獸招式×生肖':unique(main,0,2,3,4),
 '職業×主動×被動':unique(main,0,1,2),
 '職業×前綴×後綴×特殊詞綴':unique(main,0,5,6,7),
 '武器元素×戒指元素×靈獸招式×生肖':unique(sets,8,9,3,4),
 '套裝×件數×武器類型×靈獸招式×生肖':unique(sets,10,11,12,3,4),
 '生肖行裝配置×靈獸招式×生肖':unique(sets,13,3,4)
};
assert.deepEqual(Object.values(coverage),[62208,62208,5184,28800,18432,15552,2304]);
console.log(coverage);
for(let i=0;i<10;i++)for(let j=0;j<i;j++){
 const covered=unique(all,i,j),expected=unique(all,i)*unique(all,j);
 assert.equal(covered,expected,'pair '+i+'/'+j);
}
fs.writeFileSync('tmp/party-coverage.json',JSON.stringify(coverage,null,2));
fs.writeFileSync('tmp/party-85824.csv','\ufeff'+csv.join('\r\n'));
