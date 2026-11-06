(function(){
    'use strict';
    const $=id=>document.getElementById(id),canvas=$('stage-canvas'),ctx=canvas.getContext('2d');
    const labels={light:'聖光',circle:'法陣',fire:'火焰',ice:'寒冰',lightning:'雷電',water:'水流',nature:'自然',metal:'金石',void:'空間',soul:'靈魂',impact:'命中',status:'護佑'};
    const regions={azure_foothills:'青雲山麓',blackstone_cavern:'玄石洞窟',scarlet_forest:'赤霞古林',nether_abyss:'幽冥深淵',dungeon:'一般副本',fiveElement:'五行秘境',legacy:'原怪物技能庫'};
    const categories={mechanic:'職業機制',ultimate:'絕招',active:'主動',passive:'被動',monster:'怪物',companion:'旅伴',pet:'靈獸',normal:'普攻'};
    const images=new Map(),PAGE=24;let catalog,selected,atlas=null,filtered=[],page=0,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,frame=8,lastTime=0,elapsed=0,loadVersion=0;
    function load(src){if(!images.has(src)){images.set(src,new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>{images.delete(src);reject(new Error('素材無法載入：'+src));};im.src=src;}));if(images.size>8)images.delete(images.keys().next().value);}return images.get(src);}
    function setStatus(text,error=false){$('status').textContent=text;$('status').classList.toggle('error',error);}
    function option(select,value,text){const el=document.createElement('option');el.value=value;el.textContent=text;select.append(el);}
    function updateFilters(){
        const words=$('search').value.trim().toLowerCase(),category=$('category').value,owner=$('owner-filter').value,family=$('family-filter').value;
        filtered=catalog.effects.filter(e=>(!words||(e.name+' '+e.owner+' '+e.id).toLowerCase().includes(words))&&(!category||e.category===category)&&(!family||e.family===family)&&(!owner||e.owner===owner||e.regionId===owner));page=0;renderList();
    }
    function renderList(){
        const host=$('effect-list');host.replaceChildren();for(const e of filtered.slice(page*PAGE,(page+1)*PAGE)){
            const b=document.createElement('button');b.type='button';b.className='effect-card';b.classList.toggle('active',e.key===selected?.key);b.dataset.key=e.key;b.setAttribute('aria-label',e.owner+' · '+e.name);
            const thumb=document.createElement('img');thumb.src=e.thumbnail;thumb.alt='';thumb.loading='lazy';thumb.decoding='async';
            const copy=document.createElement('span');copy.className='copy';const name=document.createElement('strong');name.textContent=e.name;const meta=document.createElement('small');meta.textContent=e.owner+' · '+categories[e.category];copy.append(name,meta);b.append(thumb,copy);b.onclick=()=>select(e);host.append(b);
        }
        $('result-count').textContent='符合 '+filtered.length+' 款動畫';$('page-number').textContent=filtered.length?(page+1)+' / '+Math.ceil(filtered.length/PAGE):'沒有符合的技能';$('previous').disabled=page===0;$('next').disabled=(page+1)*PAGE>=filtered.length;
    }
    function syncFrame(){ $('frame').value=frame;$('frame-number').value=(frame+1)+' / 16'; }
    function drawCell(context,img,index,x,y,size){const cell=img.width/4;context.drawImage(img,(index%4)*cell,Math.floor(index/4)*cell,cell,cell,x-size/2,y-size/2,size,size);}
    function filmstrip(){
        $('filmstrip').replaceChildren();[1,5,9,14].forEach((f,i)=>{const figure=document.createElement('figure'),c=document.createElement('canvas'),cap=document.createElement('figcaption');c.width=c.height=256;drawCell(c.getContext('2d'),atlas,f,128,128,256);cap.textContent=['蓄勢','成形','爆發','消散'][i];figure.append(c,cap);$('filmstrip').append(figure);});
    }
    async function select(effect){
        const version=++loadVersion;selected=effect;atlas=null;frame=0;elapsed=0;syncFrame();
        $('effect-owner').textContent=effect.owner+' / '+categories[effect.category];$('effect-name').textContent=effect.name;$('effect-family').textContent=labels[effect.family]+' · '+(effect.design?.title||SkillVfxRenderer.names[effect.shape]);
        const raw=effect.description||'';$('effect-description').textContent=raw.startsWith('{')?'依現有資料表的 '+effect.name+' 能力設計。':raw;
        $('effect-note').textContent=(effect.economic?'收益提示 · ':effect.lifecycle?'持續狀態 · ':'')+(effect.design?.subtitle||'每招獨立編排 · 透明逐幀動畫');
        if(effect.classId)$('actor-class').value=effect.classId;
        renderList();setStatus('載入 '+effect.name+'…');
        try{const image=await load(effect.atlas);if(version!==loadVersion)return;atlas=image;filmstrip();setStatus('16 畫格 · '+effect.duration.toFixed(2)+' 秒 · '+(effect.target==='player'?'玩家錨點':'怪物錨點'));}
        catch(error){if(version===loadVersion){$('filmstrip').replaceChildren();setStatus(error.message,true);}}
    }
    const loadedActors=new Map(),requestedActors=new Set();let background=null;
    function enemyPositions(){const count=Number($('enemy-count').value);return count===1?[{x:715,y:225}]:count===2?[{x:630,y:213},{x:830,y:247}]:[{x:595,y:227},{x:746,y:188},{x:866,y:254}];}
    function drawStage(){
        const bg=$('background').value;ctx.clearRect(0,0,960,480);
        if(bg==='battle'){
            if(background)ctx.drawImage(background,0,0,960,480);else{const g=ctx.createLinearGradient(0,0,0,480);g.addColorStop(0,'#65bdba');g.addColorStop(.5,'#b6d6a3');g.addColorStop(1,'#66896b');ctx.fillStyle=g;ctx.fillRect(0,0,960,480);}
            ctx.fillStyle='#102b2248';ctx.fillRect(0,0,960,480);
        }else if(bg==='checker'){for(let y=0;y<480;y+=24)for(let x=0;x<960;x+=24){ctx.fillStyle=(x/24+y/24)%2?'#c4cec5':'#edf1e8';ctx.fillRect(x,y,24,24);}}
        else{ctx.fillStyle=bg==='light'?'#eee9db':'#08151a';ctx.fillRect(0,0,960,480);}
        const positions=enemyPositions(),actorId=$('actor-class').value,actorName=catalog.classNames[catalog.classIds.indexOf(actorId)];
        $('player-name').textContent=actorName;
        const monster=catalog.monsters.find(m=>m.id===selected.ownerId&&m.image)||catalog.monsters.find(m=>m.image);
        $('enemy-name').textContent=monster.name+(positions.length>1?' × '+positions.length:'');
        if($('show-actors').checked){
            ctx.fillStyle='#356943';for(const pos of [{x:225,y:370},...positions]){ctx.beginPath();ctx.ellipse(pos.x,pos.y+8,pos.x===225?125:80,24,0,0,Math.PI*2);ctx.fill();}
            PixelCharacterArt.draw(ctx,actorName,225,370,'up',0,false,2.3);
            const im=loadedActors.get(monster.image);if(im){for(const pos of positions){const h=positions.length===1?138:110,w=h*im.width/im.height;ctx.save();ctx.beginPath();ctx.ellipse(pos.x,pos.y-h/2,w/2,h/2,0,0,Math.PI*2);ctx.clip();ctx.drawImage(im,pos.x-w/2,pos.y-h,w,h);ctx.restore();}}else if(!requestedActors.has(monster.image)){requestedActors.add(monster.image);load(monster.image).then(im=>loadedActors.set(monster.image,im)).catch(error=>setStatus(error.message,true));}
        }
        if(atlas){const pos=selected.target==='player'?{x:225,y:315}:positions[Math.min(Number($('target-index').value),positions.length-1)];drawCell(ctx,atlas,frame,pos.x,pos.y-34,selected.category==='normal'?225:330);}
    }
    function tick(time){
        if(catalog&&selected){if(playing&&atlas){elapsed+=Math.min(100,time-lastTime||0)*Number($('speed').value);const cycle=selected.duration*1000+320;frame=Math.min(15,Math.floor((elapsed%cycle)/(selected.duration*1000)*16));syncFrame();}drawStage();}lastTime=time;requestAnimationFrame(tick);
    }
    function playLabel(){ $('play').textContent=playing?'暫停':'播放';$('play').setAttribute('aria-pressed',String(playing)); }
    $('play').onclick=()=>{playing=!playing;playLabel();};$('restart').onclick=()=>{elapsed=0;frame=0;playing=true;playLabel();syncFrame();};
    $('frame').oninput=()=>{if(!selected)return;playing=false;frame=Number($('frame').value);elapsed=(frame+.5)/16*selected.duration*1000;playLabel();syncFrame();};
    $('enemy-count').onchange=()=>{const count=Number($('enemy-count').value);$('target-index').replaceChildren();for(let i=0;i<count;i++)option($('target-index'),String(i),'第 '+(i+1)+' 隻');};
    for(const id of ['search','category','owner-filter','family-filter'])$(id).addEventListener(id==='search'?'input':'change',()=>{if(catalog)updateFilters();});
    $('previous').onclick=()=>{page--;renderList();};$('next').onclick=()=>{page++;renderList();};
    async function init(){
        const response=await fetch('assets/battles/skill-preview/catalog.json');if(!response.ok)throw new Error('技能清單無法載入');catalog=await response.json();
        $('totals').textContent=catalog.summary.skillDefinitions+' 筆技能 / '+catalog.summary.normalDefinitions+' 筆普攻 / '+catalog.effects.length+' 款動畫';
        catalog.classIds.forEach((id,i)=>{option($('actor-class'),id,catalog.classNames[i]);option($('owner-filter'),catalog.classNames[i],catalog.classNames[i]);PixelCharacterArt.sprite(catalog.classNames[i]);});
        for(const [id,label]of Object.entries(regions))option($('owner-filter'),id,label);
        for(const owner of [...new Set(catalog.effects.filter(e=>['companion','pet'].includes(e.category)).map(e=>e.owner))])option($('owner-filter'),owner,owner);
        for(const family of catalog.families)option($('family-filter'),family,labels[family]);
        filtered=catalog.effects;renderList();playLabel();requestAnimationFrame(tick);
        load('assets/regions/region-0-initiate-path.webp').then(im=>background=im).catch(()=>{});
        const initial=catalog.effects.find(e=>e.id==='lie-yan-jian-qi'&&e.classId==='sword')||catalog.effects[0];await select(initial);
        window.SkillVfxPreview={get catalog(){return catalog;},get selected(){return selected;},get frame(){return frame;},select:key=>{const e=catalog.effects.find(x=>x.key===key);if(!e)throw new Error('Unknown effect');return select(e);},get loaded(){return !!atlas;}};
    }
    init().catch(error=>setStatus(error.message,true));
})();
