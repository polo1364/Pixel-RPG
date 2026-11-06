(function(root){
    'use strict';
    const MAX_IMAGES=8,MAX_PENDING=12,MAX_PLAYING=6;
    let catalog=null,byKey=new Map(),bySkill=new Map(),canvas=null,ctx=null,host=null,figure=null,player=null,foes=[],hud=[],layoutKey='',epoch=0,raf=0,playing=[],pending=[],lastEffect=null,failures=0;
    const images=new Map(),requests=new Map();let serial=0;
    const reduced=()=>root.PixelSettings?.reducedMotion()??matchMedia('(prefers-reduced-motion: reduce)').matches;
    const positions=count=>{
        if(host?.dataset.statusHud==='true'){
            if(count===1)return [{x:.76,y:.68}]; // short landscape arenas: keep tall foes under the nameplate band
            // Phone nameplates sit along the arena's top edge; stand every foe below them.
            if(host.clientWidth<=600)return (count===2?[{x:.87,y:.36},{x:.87,y:.56}]:[{x:.87,y:.32},{x:.87,y:.50},{x:.87,y:.68}]);
            return count===2?(host.clientHeight<300?[{x:.62,y:.86},{x:.84,y:.9}]:[{x:.64,y:.56},{x:.86,y:.85}]):host.clientWidth<1100?[{x:.51,y:.35},{x:.72,y:.66},{x:.88,y:.95}]:[{x:.51,y:.35},{x:.72,y:.62},{x:.88,y:.89}];
        }
        return count===1?[{x:host?.clientHeight<280?.85:.76,y:.59}]:host?.clientWidth<=600?[{x:.87,y:.32},{x:.87,y:.50},{x:.87,y:.68}].slice(0,count):count===2?[{x:.64,y:.56},{x:.86,y:.77}]:[{x:.55,y:.43},{x:.74,y:.62},{x:.86,y:.81}];
    };
    function layoutHud(w,h,height,anchors){
        const sizes=hud.map(card=>({w:card.offsetWidth,h:card.offsetHeight})),key=JSON.stringify([w,h,height,anchors,sizes]);if(key===layoutKey)return;layoutKey=key;
        hud.forEach((card,index)=>{const isPlayer=card.classList.contains('pb-player-card'),foeIndex=Number(card.dataset.foeIndex)||0,anchor=isPlayer?{x:.23,y:.88}:anchors[foeIndex],size=sizes[index];
            let x=anchor.x*w-size.w/2,y=anchor.y*h-height-10-size.h;
            if(!isPlayer&&foeIndex===0&&figure)y=parseFloat(figure.style.top)-10-size.h;
            if(w<=600&&foes.length>1&&!isPlayer){x=(host.dataset.statusHud==='true'?.28:.58)*w-size.w/2;y=anchor.y*h-height/2-size.h/2;}
            if(h<280&&foes.length===1){x=(isPlayer?.37:.61)*w-size.w/2;y=anchor.y*h-height/2-size.h/2;}
            card.style.left=Math.max(12,Math.min(w-size.w-12,x))+'px';card.style.top=Math.max(12,Math.min(h-size.h-12,y))+'px';
        });
    }
    function image(src){
        if(!images.has(src)){
            const promise=new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(new Error('Battle VFX image unavailable'));im.src=src;});
            images.set(src,promise);promise.catch(()=>{if(images.get(src)===promise)images.delete(src);});
            if(images.size>MAX_IMAGES)images.delete(images.keys().next().value);
        }
        return images.get(src);
    }
    function resolve(event){
        if(!catalog)return null;
        const classId=catalog.classIds[catalog.classNames.indexOf(event.className||player?.class)];
        if(event.kind==='shared')return byKey.get('shared/'+event.skillId+'/'+classId);
        if(event.kind==='class')return byKey.get('class/'+classId+'/'+event.skillId);
        if(event.kind==='normal')return byKey.get('normal/class/'+classId);
        if(event.kind==='pet')return byKey.get(event.skillIndex===undefined?'normal/pet/'+event.ownerId:'pet/'+event.ownerId+'/'+event.skillIndex);
        if(event.kind==='companion')return byKey.get('companion/'+event.ownerId+'/'+event.skillIndex);
        if(event.kind==='monster')return event.skillId==='normal'?byKey.get('normal/monster/'+event.ownerId):byKey.get('monster/'+event.ownerId+'/'+event.skillId)||bySkill.get(event.skillId);
        return null;
    }
    function emit(event){
        if(!host)return false;
        if(!catalog){if(pending.length<MAX_PENDING)pending.push({...event});return true;}
        const effect=resolve(event);if(!effect)return false;
        const key=event.stableKey||effect.key;
        if(event.phase==='exit'){playing=playing.filter(p=>p.key!==key);requests.delete(key);return true;}
        const persistent=Boolean(event.persistent||event.phase==='loop'||(event.kind==='monster'&&effect.lifecycle&&event.phase==='enter'));
        // State refreshes keep their animation; each real one-shot trigger may restart.
        if(persistent&&(requests.has(key)||playing.some(p=>p.key===key&&p.persistent)))return true;
        if(requests.size>=MAX_PENDING&&!requests.has(key))return false;
        const token=epoch,ticket=++serial;requests.set(key,ticket);
        image(effect.atlas).then(atlas=>{
            if(token!==epoch||!host||requests.get(key)!==ticket)return;requests.delete(key);
            playing=playing.filter(p=>p.key!==key);
            if(playing.length>=MAX_PLAYING){const disposable=playing.findIndex(p=>!p.persistent);if(disposable>=0)playing.splice(disposable,1);else return;}
            const target=['player','enemy'].includes(event.target)?event.target:effect.template==='charge'&&['enter','loop'].includes(event.phase)?'enemy':effect.target;
            playing.push({key,effect,target,atlas,persistent,start:performance.now(),targetIndex:Math.max(0,Math.min(foes.length-1,Number(event.targetIndex)||0))});
            lastEffect={key:effect.key,target,name:effect.name,targetIndex:Math.max(0,Math.min(foes.length-1,Number(event.targetIndex)||0))};
        }).catch(()=>{if(token===epoch&&requests.get(key)===ticket){requests.delete(key);failures++;}});
        return true;
    }
    function monster(payload){
        const event={kind:'monster',ownerId:payload.monsterId,skillId:payload.skillId,phase:payload.phase,stableKey:payload.stableKey,persistent:payload.persistent,target:payload.target,targetIndex:payload.targetIndex};
        const effect=resolve(event);
        if(effect?.template==='charge'&&['enter','loop'].includes(payload.phase))event.target='enemy';
        if(payload.persistent===undefined&&effect?.lifecycle&&['enter','loop'].includes(payload.phase))event.persistent=true;
        return emit(event);
    }
    function companion(owner,message){
        if(!host||!owner||/效果結束|戰後/.test(String(message)))return;
        owner.skills?.forEach((skill,skillIndex)=>{const event={kind:'companion',ownerId:owner.id,skillIndex};if(!resolve(event)?.economic&&String(message).includes(skill.name))emit(event);});
    }
    function draw(time){
        if(!host)return;
        const w=host.clientWidth,h=host.clientHeight,dpr=Math.min(3,root.PixelSettings?.renderRatio(root.devicePixelRatio||1,1)??Math.max(2,Math.min(3,root.devicePixelRatio||1)));
        if(w&&h){
            if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
            ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
            const anchors=positions(foes.length),height=foes.length>1&&w<=600?54:figure?.dataset.monsterId?Math.min(135,h*.28,w*.46*48/112):Math.min(135,Math.max(70,h*.30));
            if(figure){const art=root.PixelMonsterArt?.get(figure.dataset.monsterId),labelHeight=hud.find(card=>card.classList.contains('pb-enemy-card'))?.offsetHeight||0,space=Math.max(30,anchors[0].y*h-labelHeight-22);
                if(art){const above=(h>=280||w>600)&&(foes.length===1||w>600),sideWidth=(anchors[0].x-(host.dataset.statusHud==='true'?.28:.58))*w-(hud[0]?.offsetWidth||105)/2-10,monsterHeight=above?Math.min(height,space*192/(art.foot.y-art.bounds.top)):w<=600&&foes.length>1?Math.min(height,Math.max(20,sideWidth)*192/(art.foot.x-art.bounds.left)):height;root.PixelMonsterArt.layout(figure,art,anchors[0],w,h,monsterHeight);}
                else{const size=Math.min(w*.24,h*.40,h>=280?space:Infinity);figure.style.width=size+'px';figure.style.height=size+'px';figure.style.left=(anchors[0].x*w-size/2)+'px';figure.style.top=(anchors[0].y*h-size)+'px';}}
            layoutHud(w,h,height,anchors);
            ctx.fillStyle='#466b4b80';for(const pos of [{x:.23,y:.88},...anchors]){ctx.beginPath();ctx.ellipse(pos.x*w,pos.y*h+4,Math.min(w*.14,90),Math.min(h*.045,18),0,0,Math.PI*2);ctx.fill();}
            if(!root.PixelBattleCharacterArt?.draw(ctx,player.class,w*.23,h*.88,height))root.PixelCharacterArt?.draw(ctx,player.class,w*.23,h*.88,'right',0,false,height/48);
            // The first enemy uses the approved transparent body bounds and original HP markup.
            foes.slice(1).forEach((foe,index)=>{if(foe.loaded){const pos=anchors[index+1],size=Math.min(height,100),b=foe.art?.bounds;if(b){const scale=size/b.height;ctx.drawImage(foe.loaded,b.left,b.top,b.width,b.height,pos.x*w-(foe.art.foot.x-b.left)*scale,pos.y*h-size,b.width*scale,size);}else ctx.drawImage(foe.loaded,pos.x*w-size/2,pos.y*h-size,size,size);}});
            playing=playing.filter(p=>p.persistent||time-p.start<p.effect.duration*1000);
            for(const p of playing){
                const elapsed=Math.max(0,time-p.start),duration=p.effect.duration*1000;
                const frame=reduced()?9:Math.min(15,Math.floor((p.persistent?elapsed%duration:elapsed)/duration*16)),cell=p.atlas.width/4;
                const pos=p.target==='player'?{x:.23,y:.88}:anchors[p.targetIndex];
                const size=Math.min(w*.64,h*.82,p.effect.category==='normal'?230:335);
                ctx.imageSmoothingEnabled=true;ctx.drawImage(p.atlas,frame%4*cell,Math.floor(frame/4)*cell,cell,cell,pos.x*w-size/2,pos.y*h-height*.48-size/2,size,size);
            }
        }
        raf=requestAnimationFrame(draw);
    }
    function stop(){
        root.PixelBattleStatusUI?.stop();
        epoch++;cancelAnimationFrame(raf);raf=0;playing=[];pending=[];requests.clear();lastEffect=null;
        if(canvas){canvas.remove();canvas=null;ctx=null;}if(figure){for(const key of ['left','top','width','height'])figure.style[key]='';figure=null;}host?.querySelectorAll?.('.pb-extra-hud').forEach(card=>card.remove());hud=[];layoutKey='';host=null;player=null;foes=[];
    }
    function start(arena,value,enemies,initial){
        stop();host=arena;player={class:value.class};foes=(Array.isArray(enemies)?enemies:[enemies]).filter(Boolean).slice(0,3).map(foe=>({...foe}));
        if(!foes.length)foes=[{}];
        root.PixelBattle?.stageEnemies(foes);hud=Array.from(host.querySelectorAll?.('.pb-floating-card')||[]);
        figure=host.querySelector('.pb-figure');if(figure){const pos=positions(foes.length)[0];figure.style.left=(pos.x-.12)*100+'%';figure.style.top=(pos.y-.40)*100+'%';}
        canvas=document.createElement('canvas');canvas.className='pb-vfx-canvas';canvas.setAttribute('aria-hidden','true');ctx=canvas.getContext('2d');host.prepend(canvas);
        root.PixelBattleCharacterArt?.sprite(player.class);root.PixelCharacterArt?.sprite(player.class);foes.slice(1).forEach(foe=>{foe.art=root.PixelMonsterArt?.resolve(foe);const src=foe.art?.file||foe.image;if(src)image(src).then(img=>{foe.loaded=img;}).catch(()=>{});});
        (initial||[]).forEach(emit);raf=requestAnimationFrame(draw);
    }
    const ready=fetch('assets/battles/skill-preview/catalog.json?v=vfx-timing-20261005a').then(r=>{if(!r.ok)throw new Error('Battle VFX catalog unavailable');return r.json();}).then(value=>{
        catalog=value;byKey=new Map(value.effects.map(e=>[e.key,e]));bySkill=new Map(value.effects.filter(e=>e.category==='monster').map(e=>[e.id,e]));
        const queued=pending;pending=[];queued.forEach(emit);return true;
    }).catch(()=>{failures++;pending=[];return false;});
    root.PixelBattleVfx={start,stop,emit,monster,companion,resolve,positions,ready,
        get active(){return !!host;},get lastEffect(){return lastEffect;},get snapshot(){return {active:!!host,loaded:!!catalog,enemyCount:foes.length,playing:playing.length,pending:pending.length,cache:images.size,failures,epoch};}};
})(window);
