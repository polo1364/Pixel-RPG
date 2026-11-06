(function(){
 'use strict';
 const $=id=>document.getElementById(id),slots=[],cache=new Map();let catalog,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,frame=0,elapsed=0,last=0,version=0;
 function status(text,error=false){$('status').textContent=text;$('status').classList.toggle('error',error);}
 function load(src){if(!cache.has(src)){cache.set(src,new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>{cache.delete(src);reject(new Error('無法載入特效'));};im.src=src;}));if(cache.size>8)cache.delete(cache.keys().next().value);}return cache.get(src);}
 function option(select,e){const o=document.createElement('option');o.value=e.key;o.textContent=e.owner+' · '+e.name;select.append(o);}
 async function choose(slot,key,batch){
  const revision=++slot.version;slot.effect=catalog.effects.find(e=>e.key===key);slot.image=null;slot.context.clearRect(0,0,512,512);slot.heading.textContent=slot.effect.name;slot.owner.textContent=slot.effect.owner;slot.design.textContent=slot.effect.design.title+' · '+slot.effect.design.subtitle;
  try{const image=await load(slot.effect.atlas);if(revision!==slot.version||batch!==version)return;slot.image=image;status('四招已載入 · 畫格同步播放');}catch(error){if(revision===slot.version)status(error.message,true);}
 }
 function preset(name){
  const find=id=>catalog.effects.find(e=>e.id===id&&e.classId==='sword'),four=items=>items.slice(0,4);
  if(name==='metal')return ['po-jun-jian-jue','san-cai-lian-zhan','hou-tu-zhen-ji','po-jia-zhou'].map(find);
  if(name==='fire')return ['xue-sha-zhan','lie-yan-jian-qi','yu-zhan-yu-yong','jue-jing-fan-ji'].map(find);
  if(name==='classes')return ['guardian','berserker','shadow','dao'].map(id=>catalog.effects.find(e=>e.id==='lie-yan-jian-qi'&&e.classId===id));
  if(name==='monsters')return four(catalog.effects.filter(e=>e.category==='monster'&&e.family==='fire'));
  if(name==='passives')return ['jian-xin-tong-ming','tie-gu','yin-xue','yuan-su-gong-ming'].map(find);
  return four(catalog.effects.filter(e=>e.category==='pet'&&['小火花','靈光射擊','虛空凝視','星辰寂滅'].includes(e.name)));
 }
 async function setPreset(){if(!catalog||slots.length!==4)return;const batch=++version;elapsed=0;frame=0;status('載入並排特效…');await Promise.all(preset($('preset').value).map((e,i)=>{slots[i].select.value=e.key;return choose(slots[i],e.key,batch);}));}
 function tick(time){if(playing){elapsed+=Math.min(100,time-last||0)*Number($('speed').value);frame=Math.min(15,Math.floor((elapsed%1680)/1280*16));}last=time;for(const s of slots){s.context.clearRect(0,0,512,512);if(s.image)s.context.drawImage(s.image,(frame%4)*512,Math.floor(frame/4)*512,512,512,0,0,512,512);}$('frame').value=frame;$('frame-value').value=(frame+1)+' / 16';requestAnimationFrame(tick);}
 function label(){$('play').textContent=playing?'暫停':'播放';}
 $('play').onclick=()=>{playing=!playing;label();};$('restart').onclick=()=>{playing=true;elapsed=0;frame=0;label();};$('speed').onchange=()=>{elapsed=frame/16*1280;};$('frame').oninput=()=>{playing=false;frame=Number($('frame').value);elapsed=frame/16*1280;label();};$('monochrome').onchange=()=>{$('comparisons').classList.toggle('monochrome',$('monochrome').checked);};$('preset').onchange=setPreset;
 (async()=>{const r=await fetch('assets/battles/skill-preview/catalog.json');if(!r.ok)throw new Error('無法載入技能清單');catalog=await r.json();
  for(let i=0;i<4;i++){const section=document.createElement('section'),select=document.createElement('select'),canvas=document.createElement('canvas'),heading=document.createElement('h2'),owner=document.createElement('p'),design=document.createElement('p');section.className='comparison';select.setAttribute('aria-label','第 '+(i+1)+' 招');canvas.width=canvas.height=512;canvas.setAttribute('aria-label','第 '+(i+1)+' 招特效');owner.className='owner';catalog.effects.forEach(e=>option(select,e));const slot={select,context:canvas.getContext('2d'),heading,owner,design,version:0};select.onchange=()=>choose(slot,select.value,version);slots.push(slot);section.append(select,canvas,heading,owner,design);$('comparisons').append(section);}label();requestAnimationFrame(tick);await setPreset();window.SkillVfxCompare={get loaded(){return slots.length===4&&slots.every(s=>s.image);},get selected(){return slots.map(s=>s.effect.key);},get frame(){return frame;}};
 })().catch(error=>status(error.message,true));
})();
