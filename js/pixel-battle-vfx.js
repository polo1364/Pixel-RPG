(function(root){
    'use strict';
    // Attack pose cast points measured from the foot anchor in sprite heights.
    const castOrigins={
        'chaos-progenitor-dragon':[.66,.34],
        'chaos-outer-spirit':[.18,.47],
        'chaos-ancient-shadow':[.47,.44],
        'chaos-faceless-traveler':[.52,.46],
        'chaos-tide-lord':[.51,.63],
        'chaos-sea-tombkeeper':[.50,.44],
        'nine-heavens-responsive-dragon':[.60,.43],
        'nine-heavens-cloud-dragon-envoy':[.50,.67],
        'nine-heavens-law-executor':[.54,.51],
        'nine-heavens-law-light':[.53,.54],
        'nine-heavens-punishment-avatar':[.52,.60],
        'void-court-relic-emperor':[.51,.68],
        'void-court-treasure-fragment':[.40,.43],
        'void-court-relic-attendant':[.49,.70],
        'void-court-chaotic-furnace':[.74,.55],
        'void-court-law-enforcer':[.74,.65]
    };
    const MAX_IMAGES=8,MAX_PENDING=12,MAX_PLAYING=6;
    let catalog=null,byKey=new Map(),bySkill=new Map(),canvas=null,ctx=null,host=null,figure=null,player=null,foes=[],hud=[],layoutKey='',epoch=0,raf=0,playing=[],pending=[],lastEffect=null,failures=0;
    const images=new Map(),requests=new Map();let serial=0;
    const clockNow=()=>root.PixelBattleClock?.now()??performance.now();
    const reduced=()=>root.PixelSettings?.reducedMotion()??matchMedia('(prefers-reduced-motion: reduce)').matches;
    const positions=count=>{
        if(host?.dataset.statusHud==='true'){
            if(count===1)return [{x:.76,y:(ending||root.PixelATB?.active)&&host.clientHeight<345 ? .81 : .68}]; // short landscape arenas: keep tall foes under the nameplate band
            // Phone nameplates sit along the arena's top edge; stand every foe below them.
            if(host.clientWidth<=600)return (count===2?[{x:.84,y:.46},{x:.84,y:.74}]:[{x:.84,y:.42},{x:.84,y:.62},{x:.84,y:.82}]);
            // 上方中央有回合區與查看對象選單，三隻時最上面那隻要站在它們下面。
            if(host.clientHeight<345&&count===3)return [{x:.51,y:.66},{x:.71,y:.82},{x:.88,y:.94}];
            return count===2?(host.clientHeight<300?[{x:.62,y:.86},{x:.84,y:.9}]:[{x:.64,y:.56},{x:.86,y:.85}]):host.clientWidth<1100?[{x:.51,y:.47},{x:.72,y:.68},{x:.88,y:.95}]:[{x:.51,y:.45},{x:.72,y:.64},{x:.88,y:.89}];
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
    function image(src,atlas=false){
        if(!images.has(src)){
            const loadImage=()=>new Promise((resolve,reject)=>{
                const im=new Image();
                im.onload=()=>resolve(im);
                im.onerror=()=>reject(new Error('Battle VFX image unavailable'));
                im.src=src;
            });
            // Decode the compressed atlas asynchronously. Passing an HTMLImageElement
            // to createImageBitmap can still decode a 2048px WebP on the main thread.
            const promise=atlas&&root.createImageBitmap
                ?fetch(src).then(response=>{
                    if(!response.ok)throw Error('Battle VFX image unavailable');
                    return response.blob();
                }).then(blob=>root.createImageBitmap(blob).catch(loadImage))
                :loadImage();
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
    // Keep only the active class in the normal attack cache.
    let normal=null;
    function clearNormal(){
        normal?.worker?.terminate();
        normal?.frames.forEach(frame=>frame.close?.());
        normal=null;
    }
    function prepareNormal(effect,source){
        if(normal?.effect===effect||reduced())return;
        clearNormal();
        const cache=normal={effect,frames:[]};
        // Use the same native-size rasterizer as the ultimate, off the animation thread.
        if(root.Worker&&root.OffscreenCanvas){
            function fallback(){
                if(normal!==cache||!cache.worker)return;
                cache.worker.terminate();
                cache.worker=null;
                requestAnimationFrame(next);
            }
            try{
                const worker=cache.worker=new Worker('js/pixel-ultimate-worker.js?v=3&normal');
                worker.onmessage=({data})=>{
                    if(normal!==cache||!cache.worker){data?.close();return;}
                    if(!data){fallback();return;}
                    cache.frames.push(data);
                };
                worker.onerror=fallback;
                worker.postMessage({effect});
                return;
            }catch{cache.worker?.terminate();cache.worker=null;}
        }
        function next(){
            if(normal!==cache||!host)return;
            const layer=document.createElement('canvas');
            layer.width=layer.height=1024;
            const ink=layer.getContext('2d',{willReadFrequently:true});
            root.SkillVfxDistinctRenderer.draw(ink,effect,(cache.frames.length+.5)/16,{[effect.family]:source});
            cache.frames.push(layer);
            if(cache.frames.length<16)requestAnimationFrame(next);
        }
        requestAnimationFrame(next);
    }
    function material(effect){
        if(!effect.design||!root.SkillVfxDistinctRenderer||root.PixelSettings?.getSnapshot?.().quality==='eco')return null;
        return image('assets/battles/skill-preview/sources/'+effect.family+'.webp',true);
    }
    let followers=[];
    function spiritMove(move){
        return root.PixelSpiritArt&&player?.id&&foes.length===1&&!reduced()&&move?.actor==='player'&&
            (move.command.kind==='attack'||move.command.kind==='ultimate'&&move.command.offensive);
    }
    let ultimate=null;
    function clearUltimate(){
        ultimate?.worker.terminate();
        ultimate?.frames.forEach(bitmap=>bitmap.close());
        ultimate?.passiveFrames.forEach(bitmap=>bitmap.close());
        ultimate=null;
    }
    function prepareUltimate(effect,passive){
        if(!effect?.design||ultimate?.effect===effect||reduced()||
            !root.Worker||!root.OffscreenCanvas||root.PixelSettings?.getSnapshot?.().quality==='eco')return;
        clearUltimate();
        try{
            const worker=new Worker('js/pixel-ultimate-worker.js?v=3');
            const cache=ultimate={effect,passive,worker,frames:[],passiveFrames:[]};
            worker.onmessage=({data})=>{
                if(ultimate!==cache){data?.close();return;}
                if(!data){clearUltimate();return;}
                if(passive&&cache.passiveFrames.length<16)cache.passiveFrames.push(data);
                else cache.frames.push(data);
            };
            worker.onerror=()=>{if(ultimate===cache)clearUltimate();};
            worker.postMessage({effect,passive});
        }catch{clearUltimate();}
    }
    function readyFrames(effect){
        if(ultimate?.effect===effect)return ultimate.frames;
        if(ultimate?.passive===effect)return ultimate.passiveFrames;
        return normal?.effect===effect?normal.frames:[];
    }
    function detailFrame(p,frame){
        const ready=readyFrames(p.effect)[frame];
        if(ready)return ready;
        if(!p.source)return null;
        if(!p.ink){
            const layer=document.createElement('canvas');
            layer.width=layer.height=1024;
            // Match the normal attack raster path without compiling new GPU pipelines at impact.
            p.ink=layer.getContext('2d',{willReadFrequently:true});
        }
        if(p.frame!==frame){
            root.SkillVfxDistinctRenderer.draw(p.ink,p.effect,(frame+.5)/16,{[p.effect.family]:p.source});
            p.frame=frame;
        }
        return p.ink.canvas;
    }
    // Warm one frame during wind-up. Keep ownership local to a single command
    // so overlapping attacks never paint over one another.
    let prepared=null;
    // Decode during wind-up without starting playback. emit retries failed loads.
    function prepare(command,monsterId){
        if(!host||!catalog||spellArt())return;
        let effect;
        if(command.kind==='ultimate'){
            const skill=root.ClassUltimateSystem?.catalog[player.class]?.ultimate;
            if(skill){
                const special=resolve({kind:'class',skillId:skill.id});
                // A hit can also trigger the class passive. Both share a material.
                if(special){
                    material(special)?.catch(()=>{});
                    const prefix='class/'+player.id+'/';
                    const passive=catalog.effects.find(e=>e!==special&&e.key.startsWith(prefix)&&e.family===special.family&&e.design);
                    prepareUltimate(special,passive);
                    image(special.atlas,true).catch(()=>{});
                    if(passive)image(passive.atlas,true).catch(()=>{});
                }
            }
            return;
        }
        if(command.kind==='attack'&&!reduced()&&root.PixelNormalArt?.route('normal/class/'+player?.id))return;
        if(command.kind==='attack'&&spiritMove({actor:'player',command}))return;
        if(command.kind==='attack')effect=resolve({kind:'normal'});
        if(command.kind==='skill')effect=resolve({kind:'shared',skillId:command.skill.id});
        if(command.kind==='enemy')effect=resolve({kind:'monster',ownerId:monsterId,skillId:'normal'});
        if(effect&&prepared?.effect!==effect){
            const next={effect};
            prepared=next;
            material(effect)?.then(source=>{
                if(prepared!==next)return;
                next.source=source;
                if(command.kind==='attack')prepareNormal(effect,source);
                else detailFrame(next,0);
            }).catch(()=>{if(prepared===next)prepared=null;});
        }
        if(effect&&!images.has(effect.atlas))image(effect.atlas,true).then(img=>img.decode?.()).catch(()=>{});
    }
    function spellArt(){
        return host&&root.PixelSpiritArt&&root.PixelSpellArt;
    }
    function sharedArt(key,element){
        return root.PixelPojunArt?.route(key)||root.PixelKaishanArt?.route(key)||root.PixelZhuihunArt?.route(key)||root.PixelSancaiArt?.route(key)||root.PixelZhuxieArt?.route(key)||root.PixelXueshaArt?.route(key)||root.PixelLieyanArt?.route(key)||root.PixelHanshuangArt?.route(key)||root.PixelJingleiArt?.route(key)||root.PixelQingmuArt?.route(key)||root.PixelHoutuArt?.route(key)||root.PixelWuxingArt?.route(key,element)||root.PixelHuichunArt?.route(key)||root.PixelJingangArt?.route(key)||root.PixelQingxinArt?.route(key)||root.PixelXuanjiaArt?.route(key)||root.PixelJifengArt?.route(key)||root.PixelNingshenArt?.route(key)||root.PixelPojiaArt?.route(key)||root.PixelZhenhunArt?.route(key)||root.PixelQusanArt?.route(key)||root.PixelNimingArt?.route(key)||root.PixelJieshiArt?.route(key)||root.PixelTaixuArt?.route(key);
    }
    function emitSpell(event,effect,key,persistent,move){
        const target=spellArt().targetFor(effect,effect.id==='sage_revelation'&&move?.command?.offensive?'enemy':event.target);
        const targetIndex=Math.max(0,Math.min(foes.length-1,Number(event.targetIndex)||0));
        const spell=spellArt().profile(effect,player.element,persistent&&effect.template==='charge',target);
        const atb=ending||root.PixelATB?.current;
        if(!reduced()&&event.kind==='shared'&&root.PixelInsightArt?.route(effect.key)?.tracked)return true;
        const profession=event.kind==='class'&&!reduced()?root.PixelProfessionArt?.route(effect.id,move?.command?.offensive):null;
        // Timed shields, stack changes and counter stances are drawn from live combat state.
        if(profession&&(persistent||profession.tracked||[0,2,6,10,12].includes(profession.index)))return true;
        if(effect.id==='cloud_canopy'&&profession&&!event.opening)return true;
        const shared=event.kind==='shared'?sharedArt(effect.key,move?.command?.wheelElement):profession;
        const command=move?.resolved||event.opening?move?.command:null;
        // The ATB opening already started this single-target skill and its sound.
        if(shared&&command&&playing.some(p=>p.key===key&&p.command===command))return true;
        const offset=command?Math.max(0,atb.age-move.contact):0;
        playing=playing.filter(p=>p.key!==key);
        if(playing.length>=MAX_PLAYING){
            const disposable=playing.findIndex(p=>!p.persistent);
            if(disposable<0)return false;
            playing.splice(disposable,1);
        }
        const basic=!reduced()&&root.PixelNormalArt?.route(effect.key);
        const dungeon=basic||(event.kind==='monster'?root.PixelDungeonArt?.route(effect.id):shared);
        const actors=dungeon?.caster?{
            hero:[root.PixelBattleCharacterArt.get(player.class),root.PixelBattleCharacterArt.sprite(player.class)],
            foe:[root.PixelMonsterArt.get(figure?.dataset.monsterId),figure?.querySelector('img')]
        }:null;
        playing.push({key,effect,target,targetIndex,spell,dungeon,actors,persistent,command,offset,
            owner:spell.monster?event.ownerId:null,start:clockNow()});
        lastEffect={key:effect.key,target,name:effect.name,targetIndex};
        // One cue per cast, even if three target markers are drawn.
        if(!event.silent&&event.phase!=='loop'&&!effect.economic){
            // ATB already plays its own wind-up on entry into a charge.
            if(dungeon&&persistent&&effect.template==='charge')return true;
            if(basic)root.playSound?.(basic.sound,{trim:basic.trim,segment:basic.segment});
            else if(dungeon?.impactSound&&command?.purge===false)root.playSound?.(dungeon.impactSound,{trim:dungeon.impactTrim});
            else if(dungeon)root.playSound?.(dungeon.sound,{trim:dungeon.trim,counterAt:persistent?dungeon.counterAt:0});
            else if(spell.sound!=='gather'||move?.actor!=='enemy')root.playSound?.('spell_'+spell.sound,{rate:spell.rate});
        }
        return true;
    }
    function emit(event){
        if(!host)return false;
        if(Array.isArray(event.targetIndexes)){
            const indices=[...new Set(event.targetIndexes)].filter(i=>Number.isInteger(i)&&foes[i]);
            return indices.map((targetIndex,i)=>emit({...event,targetIndexes:null,targetIndex,silent:event.silent||i>0})).some(Boolean);
        }
        if(!catalog){if(pending.length<MAX_PENDING)pending.push({...event});return true;}
        let effect=resolve(event);
        if(!effect&&spellArt()&&event.kind==='monster'&&event.skillId==='normal'){
            const foe=foes[event.targetIndex||0];
            if(foe&&[foe.catalogId,foe.id,foe.name,foe.catalogMonsterName].includes(event.ownerId)){
                effect=spellArt().normal(foe,event.ownerId);
            }
        }
        if(!effect)return false;
        const key=(event.stableKey||effect.key)+(event.targetIndex?'@'+event.targetIndex:'');
        if(event.phase==='exit'){
            const stance=event.consumed&&playing.find(p=>p.key===key&&p.persistent&&p.dungeon?.counterAt);
            requests.delete(key);
            if(stance){
                const {sound,trim,counterAt}=stance.dungeon;
                stance.persistent=false;
                stance.released=true;
                stance.start=clockNow()-counterAt*1000;
                root.playSound?.(sound,{trim,counterAt,release:true});
            }else playing=playing.filter(p=>p.key!==key);
            return true;
        }
        const persistent=Boolean(event.persistent||event.phase==='loop'||(event.kind==='monster'&&effect.lifecycle&&event.phase==='enter'));
        // State refreshes keep their animation; each real one-shot trigger may restart.
        if(persistent&&(requests.has(key)||playing.some(p=>p.key===key&&p.persistent)))return true;
        if(requests.size>=MAX_PENDING&&!requests.has(key))return false;
        const move=root.PixelATB?.current?.move;
        if(event.kind==='normal'&&move?.command.kind==='attack'&&(spiritMove(move)||(!reduced()&&root.PixelNormalArt?.route(effect.key)))){
            lastEffect={key:effect.key,target:'enemy',name:effect.name,targetIndex:0};
            return true;
        }
        if(event.kind==='pet'||event.kind==='companion'){
            root.PixelFollowers?.action(followers,event);
            const member=followers.find(m=>m.kind===event.kind&&m.actor.id===event.ownerId);
            const art=!persistent&&!effect.economic&&!reduced()&&root.PixelSpiritArt?.companionKey(event);
            if(member&&!persistent&&!reduced()&&root.PixelCompanionArt?.trigger(member,effect.key,event)){
                root.PixelConditionVfx?.support(event,effect,true);
                lastEffect={key:effect.key,target:effect.target,name:effect.name,targetIndex:event.targetIndex||0};
                return true;
            }
            if(member)member.spiritArt=art;
            if(event.kind==='companion'&&member&&!effect.economic)root.playSound?.('spirit_jade');
            const petNormal=event.kind==='pet'&&event.skillIndex===undefined&&!persistent&&!reduced()&&root.PixelNormalArt?.route(effect.key);
            if(petNormal){
                const targetIndex=Math.max(0,Math.min(foes.length-1,Number(event.targetIndex)||0));
                playing=playing.filter(p=>!p.petNormal||p.key!==key);
                if(playing.length<MAX_PLAYING){
                    root.PixelConditionVfx?.support(event,effect,!!root.PixelForge?.petNormals);
                    root.playSound?.(petNormal.sound,{trim:petNormal.trim});
                    playing.push({key,effect,petNormal,pet:member,target:effect.target,targetIndex,start:clockNow()});
                    lastEffect={key:effect.key,target:effect.target,name:effect.name,targetIndex};
                    return true;
                }
            }
            const petSkill=event.kind==='pet'&&!persistent&&!reduced()&&root.PixelCompanionArt?.petSkill(effect.key);
            if(member&&(art||petSkill)){
                playing=playing.filter(p=>p.member!==member);
                const targetIndex=Math.max(0,Math.min(foes.length-1,Number(event.targetIndex)||0));
                if(playing.length<MAX_PLAYING){
                    root.PixelConditionVfx?.support(event,effect,true);
                    playing.push({key,effect,member,art,petSkill,target:effect.target,targetIndex,start:clockNow()});
                    lastEffect={key:effect.key,target:effect.target,name:effect.name,targetIndex};
                    return true;
                }
            }
            root.PixelConditionVfx?.support(event,effect);
        }
        if(spellArt()&&event.kind!=='pet'&&event.kind!=='companion'){
            return emitSpell(event,effect,key,persistent,move);
        }
        const token=epoch,ticket=++serial;requests.set(key,ticket);
        const texture=material(effect)?.catch(()=>null);
        // Start with the full-resolution material. Showing the 2048px fallback sheet until it
        // arrives cost a 16 MB copy to the GPU for a single, softer frame.
        Promise.all([image(effect.atlas,true),texture]).then(([atlas,source])=>{
            if(token!==epoch||!host||requests.get(key)!==ticket)return;requests.delete(key);
            playing=playing.filter(p=>p.key!==key);
            if(playing.length>=MAX_PLAYING){const disposable=playing.findIndex(p=>!p.persistent);if(disposable>=0)playing.splice(disposable,1);else return;}
            const target=['player','enemy'].includes(event.target)?event.target:effect.template==='charge'&&['enter','loop'].includes(event.phase)?'enemy':effect.target;
            const atb=ending||root.PixelATB?.current;
            const command=atb?.move?.resolved?atb.move.command:null;
            const offset=command?Math.max(0,atb.age-atb.move.contact):0;
            playing.push({key,effect,target,owner:event.kind==='monster'?event.ownerId:null,atlas,persistent,command,offset,start:clockNow(),targetIndex:Math.max(0,Math.min(foes.length-1,Number(event.targetIndex)||0))});
            const animation=playing[playing.length-1];
            if(prepared?.effect===effect&&prepared.source){
                Object.assign(animation,prepared);
                prepared=null;
            }else animation.source=source;
            lastEffect={key:effect.key,target,name:effect.name,targetIndex:Math.max(0,Math.min(foes.length-1,Number(event.targetIndex)||0))};
        }).catch(()=>{if(token===epoch&&requests.get(key)===ticket){requests.delete(key);failures++;}});
        return true;
    }
    let bossStrike=null,ending=null,resumeWarm=null,warming=0;
    function holdVictory(atb,cleanup){
        if(!host||foes.length!==1||reduced()||document.hidden)return false;
        const move={...atb.move,hurtEnemy:true,impactMs:0};
        const id=figure?.dataset.monsterId;
        const style=Object.hasOwn(root.PixelBossVfx?.styles||{},id)?root.PixelBossVfx.styles[id]:null;
        ending={move,clock:atb.clock,awakened:atb.awakened,age:move.contact,cleanup,style};
        return true;
    }
    function playVictory(done,rewards){
        const scene=ending;
        scene.start=clockNow();
        const ally=followers.find(m=>m.kind==='companion');
        if(ally?.actor.id==='sheep'&&!reduced())root.PixelCompanionArt?.trigger(ally,'companion/sheep/1',{});
        let duration=940;
        const finish=()=>{
            if(ending!==scene)return;
            stop();done();
        };
        if(scene.style){
            scene.drops=root.PixelBossVfx.drops(rewards);
            duration=scene.drops[0]?.beam?4240:scene.drops.length?2220:1440;
            const skip=document.createElement('button');
            skip.type='button';skip.className='pb-intro-skip';skip.textContent='略過  ››';
            skip.onclick=finish;host.append(skip);scene.skip=skip;
        }
        // A timer also closes the scene when animation frames are throttled.
        scene.timer=setTimeout(finish,duration+(scene.move.critical?230:0));
    }
    function camera(ms,critical,w){
        const t=Math.max(0,ms-(critical?85:45));
        const power=Math.min(w*.012,critical?8:3.5)*(1-smooth(t/(critical?320:185)));
        return [Math.sin(t*.095)*power,Math.sin(t*.14)*power*.56];
    }
    function impact(ctx,move,actors,height,w,h,ms){
        if(move.critical&&ms<580){
            const p=actors[move.critical],t=ms/580;
            const fade=1-smooth((t-.52)/.48);
            ctx.save();ctx.globalAlpha=1;
            const shade=ctx.createRadialGradient(p.x,p.y-height/2,height*.4,p.x,p.y-height/2,Math.max(w,h)*.78);
            // Fold opacity into the stop so fading keeps the same gradient rendering path.
            shade.addColorStop(0,'#23091400');shade.addColorStop(1,'rgba(32,5,21,'+fade*143/255+')');
            ctx.fillStyle=shade;ctx.fillRect(0,0,w,h);
            ctx.globalAlpha=fade;
            ctx.translate(p.x,p.y-height*.52);
            ctx.fillStyle='#ffd673';
            for(let i=0;i<12;i++){
                ctx.rotate(Math.PI/6);
                const r=height*(.26+t*.59),tip=r+height*(i%3===0 ? .44:.2)*(1-t);
                ctx.beginPath();ctx.moveTo(r,-2);ctx.lineTo(tip,0);ctx.lineTo(r,2);ctx.fill();
            }
            ctx.textAlign='center';ctx.font='900 '+Math.min(34,Math.max(17,height*.21))+'px system-ui';
            ctx.strokeStyle='#541425';ctx.lineWidth=4;ctx.lineJoin='round';
            const y=-height*(.38+t*.15);
            ctx.strokeText('暴擊',0,y);ctx.fillText('暴擊',0,y);ctx.restore();
        }
        if(!ending)return;
        if(ending.style){
            root.PixelBossVfx.defeat(ctx,ending.style,ending.drops,actors.enemy,ending.size||height,w,h,ending.age-move.contact);
            return;
        }
        const t=smooth((ending.age-move.contact-125)/520);
        const p=actors.enemy;
        ctx.save();ctx.translate(p.x,p.y-height*.45);
        ctx.globalAlpha=4*t*(1-t);
        for(let i=0;i<50;i++){
            const angle=i*2.4,dist=height*(.09+i%7*.044+t*.53);
            ctx.fillStyle=['#fffbd2','#ffc456','#e98030'][i%3];
            const size=Math.max(2,height*.038)*(1-t*.6);
            ctx.fillRect(Math.cos(angle)*dist,Math.sin(angle)*dist*.72-height*t*.42,size,size);
        }
        ctx.rotate(-.43);ctx.fillStyle='#ffec9c';
        ctx.fillRect(-height*t*1.42,-2,height*t*2.84,4);
        ctx.restore();
    }
    function monster(payload){
        // Selection happens at contact. Only an actual offensive release gets an impact.
        const move=root.PixelATB?.current?.move;
        if(move?.actor==='enemy'&&payload.phase==='main'&&root.PixelBossVfx?.styles[figure?.dataset.monsterId]){
            const template=root.MonsterSkillSystem?.getSkill(payload.skillId)?.template;
            if(template==='damage'||template==='charge')bossStrike=move;
        }
        const event={kind:'monster',ownerId:payload.monsterId,skillId:payload.skillId,phase:payload.phase,consumed:payload.consumed,stableKey:payload.stableKey,persistent:payload.persistent,target:payload.target,targetIndex:payload.targetIndex,targetIndexes:payload.targetIndexes};
        const effect=resolve(event);
        if(effect?.template==='charge'&&['enter','loop'].includes(payload.phase))event.target='enemy';
        if(payload.persistent===undefined&&effect?.lifecycle&&['enter','loop'].includes(payload.phase))event.persistent=true;
        return emit(event);
    }
    function companion(owner,message){
        if(!host||!owner||/效果結束|戰後/.test(String(message)))return;
        // Poison and critical poison already arrive through emitCompanionEffectVfx.
        if(owner.id==='snake'&&/毒素攻擊|毒素加倍/.test(message))return;
        owner.skills?.forEach((skill,skillIndex)=>{const event={kind:'companion',ownerId:owner.id,skillIndex};if(!resolve(event)?.economic&&String(message).includes(skill.name))emit(event);});
    }
    function zodiacGear(art){
        const member=followers.find(m=>m.kind==='companion');
        if(!host||!member||!root.PixelSpiritArt?.zodiac[art])return;
        root.playSound?.('spirit_jade');
        if(reduced())return;
        const target=art==='tigerSoul'||art==='oxTotem'?'enemy':'player';
        const key='gear/'+art;
        playing=playing.filter(p=>p.key!==key);
        if(playing.length<MAX_PLAYING)playing.push({key,member,art,target,targetIndex:0,effect:{duration:.86},start:clockNow()});
    }
    // Art pivots use original sheet pixels. All positions remain relative to arena feet.
    const atlas=[
     {xs:[0,418,828,1254],ys:[0,387,811,1254],scale:310,feet:[[226,363],[640,363],[1055,363],[207,766],[623,766],[1002,768],[175,1167],[635,1170],[1043,1170]]},
     {xs:[0,400,817,1254],ys:[0,395,805,1254],scale:304,feet:[[209,335],[619,335],[1021,335],[211,745],[619,715],[1025,745],[190,1167],[623,1165],[1020,1167]]},
     {xs:[0,400,845,1312],ys:[0,360,805,1199],scale:307,feet:[[240,350],[655,350],[1070,350],[235,759],[645,780],[1055,765],[205,1130],[633,1131],[1074,1130]]}
    ];
    const sheets=[];
    let potionIcon;
    function drawBaseIdle(c,id,x,y,h){
        return id==='sword'?pose(0,0,x,y,h,c):root.PixelBattleMotion?.sprite(c,id,0,x,y,h);
    }
    function pose(sheet,frame,x,y,height,target=ctx){
        const key=root.PixelBattleMotion.detailed()?sheet:sheet+3;
        if(!sheets[key]){
            sheets[key]=root.PixelBattleMotion.texture('poses-'+sheet);
        }
        const img=sheets[key];
        if(!img.naturalWidth||img.complete===false)return false;
        const {xs,ys,feet,scale}=atlas[sheet],row=Math.floor(frame/3),col=frame%3;
        const sx=xs[col],sy=ys[row],sw=xs[col+1]-sx,sh=ys[row+1]-sy,k=height/scale;
        const [cx,cy]=feet[frame],d=img.naturalWidth/xs[3];
        target.drawImage(img,sx*d,sy*d,sw*d,sh*d,x+(sx-cx)*k,y+(sy-cy)*k,sw*k,sh*k);
        return true;
    }
    const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
    // Brightest at the authored contact frame. Keep the glyph and damage number clear.
    const accents={fire:'#ff8643',light:'#ffd678',ice:'#88e7ff',lightning:'#c99aff',water:'#53ccff',
        nature:'#8af7a3',metal:'#ffd898',void:'#dd87ff',soul:'#a8beff',impact:'#ffa56d',status:'#57efd4',circle:'#b197ff'};
    const glyphs={
        damage:'claw',attack:'claw',playerDebuff:'bind',dotPlayer:'venom',
        control:'bind',dispelPlayer:'break',gaugeModifier:'clock',
        defense:'shield',enemyShield:'shield',counterStance:'counter',
        revive:'rise',healing:'heal',healEnemy:'heal',enemyBuff:'rise',charge:'charge'
    };
    // Reuse the effect's clock, seed and target. No additional timers or combat events.
    function monsterGlyph(c,e,t,x,y,size){
        const shape=glyphs[e.template];
        if(!shape)return;
        const impact=e.design?.timing?.impact??.5;
        const power=Math.max(0,1-Math.abs(t-impact)/(t<impact?impact:1-impact));
        if(!(power>.03))return;
        const n=5+e.seed%4;
        const r=.23+t*.14;
        c.save();c.translate(x,y);c.scale(size,size);
        c.globalAlpha=power*.93;c.lineWidth=.009;
        c.strokeStyle=accents[e.family]||'#ffd184';
        if(shape==='claw'){
            c.rotate((e.seed%7-3)*.18);
            for(let i=-1;i<=1;i++){
                const a=i*.094;
                c.beginPath();c.moveTo(a+.27,-.28);
                c.quadraticCurveTo(a-.03,-.04,a-.32*power,.28*power);
                c.quadraticCurveTo(a+.01,-.09,a+.27,-.28);
                c.fillStyle=i===0?'#fff5ce':c.strokeStyle;c.fill();
            }
        }else if(shape==='rise'||shape==='heal'){
            c.fillStyle=shape==='rise'?'#ffe578':'#7dffc1';
            for(let i=0;i<n;i++){
                const dx=.31*Math.sin(i*2.4),dy=.32-((i/n+t)%1)*.69;
                c.fillRect(dx-.036,dy-.008,.072,.016);
                if(shape==='heal')c.fillRect(dx-.008,dy-.036,.016,.072);
                else{c.beginPath();c.moveTo(dx-.05,dy);c.lineTo(dx,dy-.045);c.lineTo(dx+.05,dy);c.fill()}
            }
        }else{
            const shield=shape==='shield'||shape==='counter';
            const danger=shape==='charge';
            c.rotate((e.seed%8)*.21+t*(shape==='clock'?3:1));
            c.strokeStyle=shield?'#8ff1ff':danger?'#ff7754':'#e09cff';
            if(shield||shape==='bind'){
                c.beginPath();
                for(let i=0;i<n;i++)c.lineTo(Math.cos(i*6.283/n)*r,Math.sin(i*6.283/n)*r);
                c.closePath();c.stroke();
            }
            for(let i=0;i<n;i++){
                c.rotate(6.283/n);
                const d=danger ? .44-.23*t : shape==='break' ? .14+.35*t : r;
                c.beginPath();c.arc(0,0,d,0,3.9/n);c.stroke();
                if(shape==='venom'){
                    c.fillStyle='#c6ff68';c.beginPath();c.arc(d,0,.026,0,6.283);c.fill();
                }else if(danger||shape==='counter'){
                    c.beginPath();c.moveTo(d+.05,-.044);c.lineTo(d-.04,0);c.lineTo(d+.05,.044);c.stroke();
                }else c.strokeRect(d-.018,-.018,.036,.036);
            }
        }
        c.restore();
    }
    function filigree(ctx,effect,t,x,y,size){
        if(reduced()||!effect.design)return;
        const hit=effect.design.timing.impact,after=t-hit;
        const light=after<0?Math.pow(t/hit,2):Math.pow((1-t)/(1-hit),2);
        if(light<.025)return;
        const normal=effect.category==='normal',arms=normal?4:8,color=accents[effect.family]||'#ffc979';
        const radius=size*(normal ? .21 : .29)*(.72+.28*light+Math.max(0,after)*1.6);
        ctx.save();ctx.translate(x,y);ctx.rotate((effect.seed%37)*.17+t*(effect.seed%2?1:-1));
        ctx.globalAlpha=light*(normal ? .62 : .86);
        ctx.lineCap='round';
        for(let i=0;i<arms;i++){
            ctx.rotate(2*Math.PI/arms);
            if(!normal){
                ctx.beginPath();ctx.arc(0,0,radius,.09,.48);
                ctx.strokeStyle=color+'55';ctx.lineWidth=4;ctx.stroke();
                ctx.strokeStyle=color;ctx.lineWidth=1;ctx.stroke();
                ctx.beginPath();ctx.arc(0,0,radius*.94,.21,.63);ctx.strokeStyle='#ffe8ad';ctx.stroke();
            }
            const s=radius*(i%2 ? .072 : .115);
            ctx.fillStyle=i%2?color:'#fff1c8';
            ctx.beginPath();ctx.moveTo(radius-s*2,0);ctx.lineTo(radius,-s*.42);
            ctx.lineTo(radius+s,0);ctx.lineTo(radius,s*.42);ctx.closePath();ctx.fill();
            if(after>0)ctx.fillRect(radius+s*(1+after*10),-1,2,2);
        }
        ctx.restore();
    }
    // Scripted and group encounters can emit VFX without an ATB move.
    function eventPose(id,index,time){
        if(reduced())return 0;
        for(let i=playing.length-1;i>=0;i--){
            const p=playing[i];
            if(p.persistent)continue;
            const t=(time-p.start)/(1000*p.effect.duration),impact=p.petNormal?p.petNormal.hit/p.effect.duration:(p.effect.design?.timing?.impact??.55);
            if(p.owner===id&&p.target==='player'&&t<impact+.22)return t<impact-.14?1:2;
            if(p.target==='enemy'&&!p.owner&&p.targetIndex===index&&Math.abs(t-impact)<.12)return 3;
        }
        return 0;
    }
    // A caster's shot, drawn around the origin and pointing along +x.
    function projectile(ctx,foe,progress,size,height){
        if(foe?.startsWith('chaos-')){
            const tide=foe==='chaos-tide-lord',dragon=foe==='chaos-progenitor-dragon';
            const color=tide?'#53ffdf':'#ce80ff';
            const scale=size/(dragon?76:100);
            ctx.scale(scale,scale);
            ctx.shadowColor=color;ctx.shadowBlur=7;
            ctx.strokeStyle=color;ctx.lineWidth=1.6;
            for(let i=0;i<3;i++){
                const angle=progress*9+i*Math.PI*2/3;
                ctx.beginPath();ctx.moveTo(0,0);
                ctx.bezierCurveTo(-16,18*Math.sin(angle),-20,-14*Math.sin(angle),-36,9*Math.cos(angle));
                ctx.stroke();
            }
            ctx.rotate(progress*6);
            ctx.fillStyle=tide?'#085278':'#351051';
            ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.fill();ctx.stroke();
            ctx.fillStyle='#fff5ff';
            ctx.beginPath();ctx.ellipse(0,0,2,6,0,0,Math.PI*2);ctx.fill();
        }else if(foe?.startsWith('nine-heavens-')){
            const gold=foe==='nine-heavens-law-light'||foe==='nine-heavens-law-executor';
            const color=gold?'#ffbd49':'#43bcff';
            const scale=size/(foe==='nine-heavens-responsive-dragon'?80:100);
            ctx.scale(scale,scale);
            ctx.shadowColor=color;ctx.shadowBlur=8;
            ctx.lineJoin='round';
            for(const branch of [-1,1,0]){
                ctx.beginPath();ctx.moveTo(0,0);
                for(let i=1;i<=8;i++){
                    const jitter=Math.sin(progress*18+i*2.4+branch)*Math.min(i,3);
                    ctx.lineTo(-i*(branch?4:6),branch*i*1.5+jitter);
                }
                ctx.strokeStyle=color;ctx.lineWidth=branch?2:5;ctx.stroke();
                ctx.strokeStyle='#fffde4';ctx.lineWidth=branch ? .8:1.8;ctx.stroke();
            }
            ctx.fillStyle='#fffde4';
            ctx.beginPath();ctx.arc(0,0,3,0,Math.PI*2);ctx.fill();
        }else if(foe?.startsWith('stellar-')){
            const eclipse=foe==='stellar-star-devourer';
            const radius=eclipse?10:6;
            ctx.scale(height/100,height/100);
            ctx.shadowColor='#9981ff';ctx.shadowBlur=8;
            ctx.lineWidth=2;ctx.strokeStyle='#bdaaff';
            ctx.beginPath();ctx.moveTo(-32,0);ctx.lineTo(0,0);ctx.stroke();
            ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);
            ctx.fillStyle=eclipse?'#171031':'#fff4bf';ctx.fill();ctx.stroke();
            ctx.rotate(progress*Math.PI*2);
            ctx.strokeStyle='#ffda83';ctx.lineWidth=1.4;
            ctx.beginPath();ctx.ellipse(0,0,radius*1.6,radius*.46,0,0,Math.PI*2);ctx.stroke();
        }else if(foe?.startsWith('void-court-')){
            const flame=foe==='void-court-chaotic-furnace'||foe==='void-court-relic-attendant';
            const seal=foe==='void-court-relic-emperor';
            ctx.scale(size/100,size/100);
            ctx.shadowColor=flame?'#4affec':'#ffe07b';ctx.shadowBlur=7;
            ctx.strokeStyle=flame?'#87ffef':'#ffe598';ctx.lineWidth=2;
            for(let i=-1;i<=1;i++){
                ctx.beginPath();ctx.moveTo(0,0);
                ctx.quadraticCurveTo(-12,i*10,-26,i*4+Math.sin(progress*14+i)*3);
                ctx.stroke();
            }
            if(flame){
                ctx.fillStyle='#deffef';
                ctx.beginPath();ctx.arc(0,0,5,0,Math.PI*2);ctx.fill();
            }else{
                ctx.rotate(progress*Math.PI);
                ctx.fillStyle='#12645a';
                const side=seal?11:7;
                ctx.fillRect(-side,-side,side*2,side*2);
                ctx.strokeRect(-side,-side,side*2,side*2);
                ctx.strokeRect(-3,-3,6,6);
            }
        }else if(foe?.startsWith('tribulation-')){
            const spirit=foe==='tribulation-stela-wisp'||foe==='tribulation-fallen-immortal-wisp';
            const color=spirit?'#88ebcc':'#ff9635';
            ctx.scale(height/100,height/100);
            ctx.shadowColor=color;ctx.shadowBlur=7;
            ctx.strokeStyle=color;ctx.lineWidth=1.4;
            for(let j=-1;j<=1;j++){
                ctx.beginPath();ctx.moveTo(-3,0);
                ctx.quadraticCurveTo(-13,j*8,-24,j*3+Math.sin(progress*12+j)*3);
                ctx.stroke();
            }
            ctx.rotate(progress*Math.PI);
            ctx.fillStyle=spirit?'#245263':'#772d28';
            ctx.fillRect(-6,-6,12,12);ctx.strokeRect(-6,-6,12,12);
            ctx.fillStyle='#fff4c8';ctx.fillRect(-3,-3,6,6);
        }else if(foe?.startsWith('celestial-')){
            ctx.scale(height/100,height/100);
            ctx.shadowColor='#80f6ff';ctx.shadowBlur=7;
            for(let i=-1;i<=1;i++){
                const offset=i*11*Math.sin(progress*Math.PI);
                ctx.fillStyle=i?'#82ecfd':'#fffed1';
                ctx.beginPath();
                ctx.moveTo(-26,offset-6);
                ctx.quadraticCurveTo(24,offset,-26,offset+6);
                ctx.quadraticCurveTo(8,offset,-26,offset-6);
                ctx.fill();
            }
        }else if(foe?.startsWith('nether-')){
            const violet=foe==='nether-bone-mage'||foe==='nether-soul-eater-flame';
            const flame=violet?'#b87aff':'#56f6ec';
            const unit=Math.max(1.2,height/56);
            ctx.scale(unit,unit);
            ctx.shadowColor=flame;ctx.shadowBlur=8;
            for(let i=0;i<3;i++){
                const bend=Math.sin(progress*12+i*2.1)*4;
                ctx.fillStyle=[violet?'#52248f':'#12627c',flame,'#fffef5'][i];
                ctx.beginPath();
                ctx.moveTo(5,0);
                ctx.bezierCurveTo(3,-10,-8,-3,-23,bend);
                ctx.quadraticCurveTo(-10,bend+2,-4,5);
                ctx.quadraticCurveTo(3,7,5,0);
                ctx.fill();
                ctx.scale(.73,.73);
            }
        }else if(foe==='scarlet-venomfire-priest'){
            ctx.shadowColor='#94e745';ctx.shadowBlur=8;
            for(let i=4;i>=0;i--){
                const side=Math.max(3,height*(.103-i*.018));
                ctx.fillStyle=i?'#91d338ba':'#f3ff9c';
                ctx.fillRect(-i*height*.055-side/2,Math.sin(i+progress*12)*i-side/2,side,side);
            }
        }else{
            ctx.fillStyle='#ffe5a1';ctx.fillRect(-height*.32,-2,height*.32,4);
            ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(9,0);ctx.lineTo(0,5);ctx.fill();
        }
    }
    function drawActors(w,h,height,anchors,time,visualAge){
        const pos=anchors[0];
        const atb=ending||root.PixelATB?.current,move=atb?.move,command=move?.command;
        const kind=command?.kind,age=move?visualAge-move.contact:-9999;
        const idle=period=>!reduced()?[0,1,2,1][Math.floor(time/period)%4]:0;
        const dash=command?.skill?.id==='ji-feng-bu';
        const motion=root.PixelBattleMotion,id=root.PixelBattleCharacterArt?.get(player.class)?.id;
        const foe=figure?.dataset.monsterId;
        const family=motion?.family(root.PixelMonsterArt?.get(foe)?.name||'');
        const melee=kind==='attack'||motion?.melee.has(command?.skill?.id)||kind==='ultimate'&&['shadow','berserker'].includes(id);
        const magic=(kind==='ultimate'||kind==='skill')&&!melee&&!dash;
        const boss=atb&&foes.length===1&&!reduced()&&root.PixelBossVfx?.styles[foe];
        const bite=kind==='enemy'&&!atb.charging&&!move.interrupted&&!move.preparing;
        const travel=reduced()?0:smooth((age+235)/235)*(1-smooth((age-125)/360));
        const range=Math.max(0,(pos.x-.23)*w-height*.94);
        const reach=['guardian','iron','chain'].includes(id)?height*.33:0;
        const basic=kind==='attack'&&!reduced()&&root.PixelNormalArt?.route('normal/class/'+id);
        const follow=!basic&&!reduced()&&move?.hurtEnemy&&melee&&(kind!=='ultimate'||id==='shadow')
            ?root.PixelClassVfx?.followUp(id,age):null;
        const retreat=follow?1-smooth((age-follow.last)/300):travel;
        const a=follow?retreat*(1-.08*follow.pull):travel*(melee?1:dash ? .45 : 0);
        const chaos=foe?.startsWith('chaos-');
        const heavens=foe?.startsWith('nine-heavens-');
        const court=foe?.startsWith('void-court-');
        const stellar=foe?.startsWith('stellar-');
        const ruins=foe?.startsWith('tribulation-');
        const sky=foe?.startsWith('celestial-');
        const floatingCaster=family==='wraith'||family==='wind';
        const glider=family==='whale'||family==='skiff'||family==='shard';
        const hover=glider||family==='wing'||family==='spirit'||floatingCaster;
        const abyss=foe?.startsWith('nether-');
        const forest=foe?.startsWith('scarlet-');
        const swoop=foe==='blackstone-echo-bat'||glider||((forest||abyss||sky||stellar||heavens)&&family==='wing');
        const venom=foe==='scarlet-venomfire-priest';
        const ranged=family==='ranged'||floatingCaster;
        const approach=(family==='skiff'||family==='shard')&&!reduced()?smooth((age+145)/145)*(1-smooth((age-70)/360)):travel;
        const b=bite&&!ranged?approach*(hover&&!swoop ? .24:1):0;
        const windup=bite&&!reduced()?smooth((age+500)/180)*(1-smooth((age+280)/160)):0;
        const leap=family==='slime' ? .23:family==='beast' ? .18:0;
        const drift=family==='whale'?610:family==='skiff'?270:410;
        const airborne=root.PixelMonsterIdle?.floats(foe)??hover;
        const lift=reduced()?0:height*(airborne ? (.065+.038*Math.sin(time/drift))*(1-b):leap*b*(1-b)*4);
        const push=reduced()?0:height*.11*smooth(age/65)*(1-smooth((age-110)/230));
        let px=.23*w+(basic?Math.min(range+height*.17,basic.reach*height/102):Math.max(0,range-reach))*a-(move?.hurtPlayer?push:0),py=h*(.88+(pos.y-.88)*a);
        let ex=pos.x*w-b*range+windup*height*.08+(move?.hurtEnemy?Math.min(push,w*.04):0),ey=h*(pos.y+(.88-pos.y)*b);
        const intro=atb?.intro&&!reduced()?root.PixelBossVfx.entrance(ctx,atb.intro,visualAge,w,h):null;
        if(intro){
            px-=intro.weight*(.3*w+height);
            ex+=(intro.x-ex)*intro.weight;
            ey+=(intro.y-ey)*intro.weight;
        }
        let hero=atb?.clock.guard?7:idle(260),wolf=atb?.charging?3:idle(320);
        if(!reduced()&&move){
            if(melee)hero=age< -230?3:age< -50?(kind==='attack'?3:4):age<140?5:age<325?6:age<480?7:0;
            if(magic)hero=age< -340?12:age<0?13:age<370?14:7;
            if(kind==='potion')hero=age< -300?9:age< -125?10:age<155?11:age<340?10:9;
            if(dash)hero=age< -200?15:age<75?16:age<300?17:0;
            if(bite)wolf=age< -230?3:age<75?4:age<305?5:age<480?3:0;
            if(kind==='enemy'&&atb.charging)wolf=age<280?6:3;
            if(age>=0&&age<300){
                if(move.hurtEnemy)wolf=7;
                if(move.hurtPlayer&&!atb.clock.guard)hero=8;
            }
        }
        const cast=!reduced()&&(kind==='skill'||kind==='ultimate')&&motion?.casting?.[id];
        if(cast){
            const pull=smooth((age+460)/190)*(1-smooth((age+270)/210));
            px+=height*((melee?0:cast[0]*travel)-cast[2]*pull);
        }
        const attack=!ending&&!intro&&!reduced()&&playing.findLast(p=>p.dungeon?.heroPose&&(!move||p.command===move.command));
        const activePose=attack&&attack.dungeon.heroPose(attack.dungeon.index,(time-attack.start)/1000,
            ex-.23*w,Math.min(height/102,w/350,(ey-lift)/178,(Math.min(ex,w-ex)-5)/94));
        if(activePose){
            px=.23*w+activePose.dx;
            hero=activePose.sword;
        }
        ctx.save();ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='low';
        for(const [side,x,y] of [['player',px,py],['enemy',ex,ey]]){
            if(ending&&side==='enemy')ctx.globalAlpha=1-smooth((age-125)/420);
            ctx.beginPath();ctx.ellipse(x,y+2,Math.min(w*.14,height*.46),height*.085,0,0,Math.PI*2);
            ctx.fillStyle='#39453078';ctx.fill();
            if(host.dataset.actor===side){ctx.strokeStyle='#fff1a3';ctx.lineWidth=2;ctx.stroke()}
            ctx.globalAlpha=1;
        }
        const wind=!intro&&!ending&&!reduced()&&atb?.activeWind?.();
        const windAge=wind?.dodged?(time-wind.hitAt)/1000:-1;
        const evade=windAge<0?0:smooth(windAge/.065)*(1-smooth((windAge-.1)/.31));
        if(evade)px-=Math.min(.12*w,height*.53)*evade;
        const jump=evade?height*.01*[7,4,13,12,0,6,12,15,21][wind.art.index]*evade:activePose?activePose.lift:reduced()?0:height*(dash ? .2 : cast?cast[1]:magic ? .09 : 0)*travel;
        let frame=idle(240)===1?1:0;
        if(!reduced()){
            if(atb?.clock.guard||kind==='guard')frame=4;
            if(melee||dash)frame=age<-75?2:age<185?3:age<355?2:0;
            if(follow&&age<follow.last+66){frame=follow.windup?2:3;hero=follow.windup?4:5}
            if(magic)frame=age<-(cast?.[3]??140)?4:age<(cast?.[4]??320)?5:4;
            if(kind==='potion')frame=age<-330?4:age<225?6:age<430?4:0;
            if(move?.hurtPlayer&&!atb.clock.guard&&age>=0&&age<290)frame=7;
        }
        if(activePose)frame=activePose.frame;
        // Draw the apparition behind the actors and the striking edge in front.
        const flame=!intro&&!ending&&!reduced()&&atb?.activeFlame?.(time);
        // The status and opening share a painter. Each modifier expires independently.
        const marks=!intro&&!ending&&!reduced()?[atb?.activeFrost?.(),atb?.activeVines?.(),atb?.activeShield?.(),atb?.activeReactive?.(),wind,atb?.activeFocus?.(),atb?.activeFracture?.(),atb?.activeWard?.()]:[];
        let stride;
        function drawMarks(front){
            if(!intro&&!ending&&!reduced())stride=atb?.profession?.draw(ctx,front,time,px,py-jump,ex,ey-lift,height,w,h,playing);
            for(const mark of marks){
                if(!mark||playing.some(p=>p.dungeon===mark.art&&time-p.start<(mark.art.hit+.9)*1000))continue;
                const clip={dungeon:mark.art,persistent:true,mark,recoil:mark.hitAt==null?0:Math.exp(-Math.abs(time-mark.hitAt)*.018),start:mark.started-mark.art.hit*1000};
                root.PixelDungeonArt.draw(ctx,clip,front,time,{x:.23*w,y:.88*h},{x:ex,y:ey-lift},height,w,h,false,{x:px,y:py-jump});
            }
        }
        drawMarks(false);
        if(flame)root.PixelLieyanArt.drawBurn(ctx,flame,ex,ey-lift,height,time,false);
        for(const clip of playing){
            if(!clip.dungeon)continue;
            const anchor=anchors[clip.targetIndex];
            const source=clip.targetIndex?{x:anchor.x*w,y:anchor.y*h}:{x:ex,y:ey-lift};
            const target=clip.target==='player'&&!clip.dungeon.aim?{x:px,y:py-jump}:source;
            const origin=clip.dungeon.heroPose?{x:.23*w,y:.88*h}:clip.dungeon.profession?{x:px,y:py-jump}:source;
            root.PixelDungeonArt.draw(ctx,clip,false,time,origin,target,height,w,h,reduced(),{x:px,y:py-jump});
        }
        const spirit=!basic&&!command?.profession&&spiritMove(move)&&(age<0||move.hurtEnemy);
        if(spirit)root.PixelSpiritArt.heroLayer(ctx,'back',id,player.element,age,px,py-jump,ex,ey,height,kind==='attack');
        if(spellArt()&&move?.actor==='player'&&kind==='ultimate'&&!command.profession&&!command.offensive&&!reduced()){
            root.PixelSpiritArt.heroLayer(ctx,'back',id,player.element,age,px,py-jump,px,py-jump,height);
        }
        if(followers.length)root.PixelFollowers.battle(ctx,followers,w,h,time,intro);
        // Only the sprite moves. Attack, dodge and hit anchors stay authoritative.
        const stepping=stride&&!move&&!activePose&&!evade&&!atb.clock.guard;
        if(stride){
            const echo=(dx,dy,opacity)=>{
                ctx.save();ctx.globalAlpha*=opacity;
                if(id==='sword')pose(0,4,px+dx,py-jump-dy,height*.94);
                else motion?.sprite(ctx,id,stride.frame,px+dx,py-jump-dy,height*.94);
                ctx.restore();
            };
            if(stride.echoes)for(const trail of stride.echoes)echo(...trail);
            if(!stepping){if(!stride.passivePose)echo(stride.dx,stride.lift,.42*stride.opacity)}
            else{
                ctx.save();ctx.translate(stride.dx,-stride.lift);ctx.globalAlpha*=stride.opacity;
                frame=stride.frame;
                if(id==='sword')hero=stride.dt<-.46||stride.dt>.31?0:stride.dt<-.09?4:stride.dt<.12?5:6;
            }
        }
        const resting=atb&&!move&&!atb.clock.guard&&!reduced()&&!stepping;
        // At full zoom the player and both followers are entirely off stage.
        // Avoid forcing a wardrobe sheet decode during the first boss paint.
        const outside=intro&&(intro.weight===1||px+height*1.8<0);
        if(activePose?.flip===-1){ctx.save();ctx.translate(2*px,0);ctx.scale(-1,1)}
        if(activePose?.hidden){ctx.save();ctx.globalAlpha*=.24}
        const dressed=!outside&&atb&&root.PixelWardrobe?.battle(ctx,player.class,id==='sword'?hero:frame,px,py-jump,height*.94,
            resting?time:null,resting?drawBaseIdle:null);
        const drew=outside||dressed||atb&&(id==='sword'?pose(hero>=9?2:0,hero%9,px,py-jump,height*.94)
            :motion?.sprite(ctx,id,frame,px,py-jump,height*.94));
        if(!drew&&!root.PixelBattleCharacterArt?.draw(ctx,player.class,px,py-jump,height))
            root.PixelCharacterArt?.draw(ctx,player.class,px,py-jump,'right',0,false,height/48);
        if(root.PixelForge&&drew&&!outside&&!reduced())root.PixelForge.hero(ctx,playing,atb,time,px,py-jump,height*.94,c=>{
            const keep=ctx;ctx=c;
            try{
                dressed?root.PixelWardrobe.battle(c,player.class,id==='sword'?hero:frame,px,py-jump,height*.94,resting?time:null,resting?drawBaseIdle:null)
                    :id==='sword'?pose(hero>=9?2:0,hero%9,px,py-jump,height*.94):motion?.sprite(c,id,frame,px,py-jump,height*.94);
            }finally{ctx=keep;}
        });
        if(stepping)ctx.restore();
        if(activePose?.hidden)ctx.restore();
        if(activePose?.flip===-1)ctx.restore();
        if((!drew||dressed&&id!=='sword')&&kind==='potion'&&age>-580&&age<460){
            if(!potionIcon){
                potionIcon=new Image();
                potionIcon.src='assets/items/consumables/hp-large.png';
            }
            if(potionIcon.naturalWidth){
                const lift=reduced()?1:smooth((age+580)/400)*(1-smooth((age-125)/335));
                const size=height*.22;
                ctx.save();
                ctx.translate(px+height*(.3-.13*lift),py-height*(.37+.35*lift));
                ctx.rotate(-1.8*lift);
                ctx.drawImage(potionIcon,-size/2,-size/2,size,size);
                ctx.restore();
            }
        }
        if(figure){
            let monsterFrame=atb?0:eventPose(foe,0,time);
            if(monsterFrame)wolf=[0,3,4,7][monsterFrame];
            if(!reduced()&&atb){
                if((atb.charging&&!atb.interrupted)||move?.preparing||bite&&age<-110)monsterFrame=1;
                if(move?.interrupted&&age>=0)monsterFrame=3;
                if(bite&&age>=(ranged?-260:-110)&&age<260)monsterFrame=2;
                if(move?.hurtEnemy&&age>=0&&age<285)monsterFrame=3;
            }
            // Reserve space for the widest recoil and the tallest pose throughout the action.
            const available=pos.y*h-(hud.find(card=>card.classList.contains('pb-enemy-card'))?.offsetHeight||0)-23;
            const clearance=foe==='scarlet-ember-bird'?1.5:swoop||floatingCaster?1.23:1.12;
            const size=chaos||heavens||court||stellar||ruins||sky||abyss||forest||foe?.startsWith('blackstone-')?Math.min(height,Math.max(32,available/clearance),w*(1-pos.x-.04)/.8)
                :Math.min(height,parseFloat(figure.style.height)||height,w*(1-pos.x-.04)/.65);
            const my=ey-lift;
            const bossSize=intro?size+(intro.size-size)*intro.weight:size;
            if(boss&&!move?.interrupted&&!atb.interrupted&&(atb.charging||(kind==='enemy'&&age<0))){
                const progress=atb.charging ? .9+.1*Math.sin(time/280):visualAge/move.contact;
                root.PixelBossVfx.charge(ctx,boss,ex,my,size,progress);
            }
            if(boss&&ranged&&move&&bossStrike===move){
                const [dx,dy]=castOrigins[foe]||(stellar?[.60,.51]:ruins?[.56,.68]:[.38,.55]);
                root.PixelBossVfx.cast(ctx,boss,ex-dx*size,my-dy*size,px,py-height*.46,size,age);
            }
            if(ranged&&bite&&!reduced()&&age>=-260&&age<0){
                // Before skill selection the boss gathers energy locally, without a premature hit.
                const progress=boss?0:1+age/260;
                ctx.save();
                ctx.translate(ex+(px-ex)*progress,my+(py-my)*progress-height*(.55+.15*Math.sin(Math.PI*progress)));
                if(castOrigins[foe]){
                    const [dx,dy]=castOrigins[foe];
                    ctx.translate(-dx*size*(1-progress),(.55*height-dy*size)*(1-progress));
                }else if(stellar){
                    // Start at the open maw, staff tip or lantern and converge on the same hit point.
                    const [dx,dy]=foe==='stellar-star-devourer'?[.60,.51]:foe==='stellar-rift-walker'?[.63,.78]:[.61,.55];
                    ctx.translate(-dx*size*(1-progress),(.55*height-dy*size)*(1-progress));
                }
                if(boss){
                    if(ruins)ctx.translate(-size*.56,height*.55-size*.68);
                    if(abyss)ctx.translate(-size*.38,(height-size)*.55);
                    const grow=1+age/260;
                    ctx.scale(grow,grow);
                }
                ctx.rotate(Math.atan2(py-my,px-ex));
                projectile(ctx,foe,progress,size,height);
                ctx.restore();
            }
            if(ending){
                monsterFrame=3;wolf=7;
                const fade=smooth((age-125)/420);
                ctx.save();ctx.globalAlpha=1-fade;
                if(ending.style)ending.size=bossSize;
                else ctx.translate(0,height*.17*fade);
                figure.style.opacity=String(1-fade);
            }
            const idleTime=!ending&&!reduced()&&(monsterFrame===1||!move&&monsterFrame===0)?time:null;
            const moving=!ending&&!intro&&!reduced()&&playing.findLast(p=>p.dungeon?.caster&&p.unit&&!p.targetIndex);
            if(moving){
                ctx.save();
                const elapsed=(time-moving.start)/1000;
                if(moving.dungeon.attackFrame&&elapsed<moving.dungeon.hit+.37&&monsterFrame!==3){
                    monsterFrame=moving.dungeon.attackFrame(moving.dungeon.index,elapsed);
                    if(foe==='azure-iron-wolf')wolf=[0,3,4,7][monsterFrame];
                }
                moving.dungeon.caster(ctx,moving.dungeon.index,elapsed,ex-px,my-py+jump,moving.unit,ex,my,moving.persistent);
            }
            const shattered=ending?.style&&age>125&&root.PixelBossVfx.dissolve(ctx,ending,foe,ex,my,bossSize,age);
            const transformed=shattered||atb?.awakened&&motion?.sprite(ctx,foe+'-awakened',monsterFrame,ex,my,bossSize,idleTime);
            let animated=transformed||(foe==='azure-iron-wolf'?pose(1,wolf,ex,my-height*.17*b*(1-b)*4,height)
                :motion?.sprite(ctx,foe,monsterFrame,ex,my,bossSize,idleTime));
            if(animated&&!transformed&&moving?.dungeon?.finishCaster){
                moving.dungeon.finishCaster(ctx,(time-moving.start)/1000,ex,my,bossSize,
                    ()=>motion.sprite(ctx,foe,monsterFrame,ex,my,bossSize,idleTime));
            }
            // The DOM fallback lies below the arena canvas. Keep the caster above
            // the backdrop while the animated monster sheet is still decoding.
            if(!animated&&playing.some(p=>p.dungeon)){
                const art=root.PixelMonsterArt?.get(foe),img=figure.querySelector('img');
                if(art&&img?.complete&&img.naturalWidth){
                    const b=art.bounds,k=bossSize/b.height;
                    ctx.drawImage(img,b.left,b.top,b.width,b.height,
                        ex-(art.foot.x-b.left)*k,my-(art.foot.y-b.top)*k,b.width*k,bossSize);
                    animated=true;
                }
            }
            if(root.PixelForge&&animated&&!shattered&&!ending&&!intro&&!reduced())root.PixelForge.foe(ctx,playing,atb,time,ex,my,bossSize,c=>{
                const keep=ctx;ctx=c;
                try{
                    if(foe==='azure-iron-wolf'&&!transformed)pose(1,wolf,ex,my-height*.17*b*(1-b)*4,height);
                    else motion?.sprite(c,transformed?foe+'-awakened':foe,monsterFrame,ex,my,bossSize,idleTime);
                }finally{ctx=keep;}
            });
            if(ending||moving)ctx.restore();
            if(!ending&&!intro)root.PixelConditionVfx?.draw(ctx,1,ex,my,bossSize,time);
            figure.classList.toggle('atb-animated',!!animated);
            figure.style.translate=atb&&!animated&&!intro?(ex-pos.x*w)+'px '+(my-pos.y*h)+'px':'';
            const lean=family==='heavy'?5:family==='beast'?12:9;
            figure.style.rotate=atb&&!animated&&!reduced()?((monsterFrame===3?1:monsterFrame===1 ? .6:-b)*lean)+'deg':'';
        }
        if(basic&&(age<0||move.hurtEnemy))root.PixelNormalArt.drawPlayer(ctx,basic,age,ex,ey-lift,height,w,px);
        if(spirit)root.PixelSpiritArt.heroLayer(ctx,'front',id,player.element,age,px,py-jump,ex,ey-lift,height,kind==='attack');
        if(!intro)root.PixelConditionVfx?.draw(ctx,0,px,py-jump,height*.94,time);
        if(intro&&!atb.intro.zoom)atb.intro.backdrop.style.transform='scale('+intro.zoom.toFixed(4)+')';
        if(boss&&move&&bossStrike===move)root.PixelBossVfx.impact(ctx,boss,px,py,Math.min(height,w*.265),age);
        if(move&&!reduced()&&(!spellArt()||age<0)&&!root.PixelForge?.has(command))motion?.spell(ctx,id,command,age,px,py,ex,ey-lift,height);
        if(atb&&!reduced()&&motion?.threat&&!atb.interrupted&&!move?.interrupted){
            const warning=atb.charging||move?.preparing||move?.previouslyCharging;
            if(warning&&(!move||kind!=='enemy'||age<0||atb.charging)){
                motion.threat(ctx,px,py,Math.min(height,w*.27),.5+.5*Math.cos(time/160),!!boss);
            }
            if(kind==='enemy'&&move.hurtPlayer&&age>=0&&age<430&&!playing.some(p=>p.command===command&&p.dungeon?.segment&&p.effect.category==='normal')){
                const key=boss?'jing-lei-jue':ranged?'zhen-hun-yin':family==='heavy'?'hou-tu-zhen-ji':'xue-sha-zhan';
                motion.burst(ctx,key,age,px,py,Math.min(height,w*.27));
            }
        }
        if(atb?.clock.guard){
            ctx.beginPath();ctx.ellipse(px,py-height*.49,height*.47,height*.57,0,0,Math.PI*2);
            ctx.fillStyle='#77faff35';ctx.fill();ctx.strokeStyle='#c4ffff';ctx.stroke();
        }
        if(move?.healed&&age>=0&&age<580){
            ctx.fillStyle='#aaffbb';ctx.strokeStyle='#153226';ctx.lineWidth=3;ctx.font='bold 20px system-ui';ctx.textAlign='center';
            const y=py-height*(.86+(reduced()?0:age/1800));
            ctx.strokeText('+'+move.healed,px,y);ctx.fillText('+'+move.healed,px,y);
        }
        ctx.restore();
        drawMarks(true);
        if(flame)root.PixelLieyanArt.drawBurn(ctx,flame,ex,ey-lift,height,time,true);
        return {player:{x:px,y:py-jump},enemy:{x:ex,y:ey-lift}};
    }
    // The modal now has its final dimensions. Paint the opening pose immediately
    // so the browser can submit the 2x canvas together with the first dialog paint.
    function paintEntrance(){
        if(!host||!root.PixelATB?.current?.intro)return;
        cancelAnimationFrame(raf);
        draw(performance.now());
    }
    function renderScale(){
        return Math.min(3,root.PixelSettings?.renderRatio(root.devicePixelRatio||1,1)??Math.max(2,Math.min(3,root.devicePixelRatio||1)));
    }
    function draw(time){const realTime=time;time=root.PixelBattleClock?.at(time)??time; // 之後的動畫一律用戰鬥時鐘，天氣維持原速
        if(!host)return;
        const w=host.clientWidth,h=host.clientHeight,dpr=renderScale();
        if(w&&h){
            if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
            ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
            const region = host.dataset.background;
            if (region && !root.PixelWorldBridge?.state()?.pixelBattle?.challenge)
                root.PixelWeatherFx?.draw(ctx, region, w, h, realTime, w*.31, h*.74);
            const atb=ending||root.PixelATB?.current,move=atb?.move;
            if(player.finishWarmup&&(!atb?.intro||atb.intro.elapsed>=player.warmAt))player.finishWarmup();
            if(ending){
                move.impactMs=Math.max(0,time-ending.start);
                ending.age=move.contact+root.PixelATB.impactAge(move.impactMs,move.critical);
            }
            const hit=move?.impactMs!==undefined&&!reduced();
            const sample=(move||atb?.intro)&&!reduced()?atb.sample?.(time):null;
            const visualAge=sample?.age??atb?.age;
            const impactMs=sample?.impactMs??move?.impactMs;
            const [dx,dy]=hit?camera(impactMs,move.critical,w):[0,0];
            if(dx||dy)ctx.translate(dx,dy);
            const anchors=positions(foes.length),height=atb&&foes.length===1?Math.min(220,h*.30,w*.34,Math.max(40,anchors[0].y*h-(hud[0]?.offsetHeight||0)-20)):foes.length>1&&w<=600?54:figure?.dataset.monsterId?Math.min(135,h*.28,w*.46*48/112):Math.min(135,Math.max(70,h*.30));
            // 記下每隻敵人在場上的位置，讓介面可以點怪物切換面板、標出選中的那隻。
            foes.forEach((foe,i)=>{const a=anchors[i];if(a)foe.hit=[a.x*w,a.y*h,i?Math.min(height,100,(1-a.x)*w*1.42):height];});
            // The cards and static fallback are hidden. Lay them out before
            // the pullback starts at 76%, when the size begins to interpolate.
            const closeup=atb?.intro&&visualAge<atb.intro.duration*.75;
            if(figure&&!closeup){const art=root.PixelMonsterArt?.get(figure.dataset.monsterId),labelHeight=hud.find(card=>card.classList.contains('pb-enemy-card'))?.offsetHeight||0,space=Math.max(30,anchors[0].y*h-labelHeight-22);
                if(art){const above=host.dataset.statusHud==='true'||(h>=280||w>600)&&(foes.length===1||w>600),sideWidth=(anchors[0].x-(host.dataset.statusHud==='true'?.28:.58))*w-(hud[0]?.offsetWidth||105)/2-10,monsterHeight=above?Math.min(height,space*192/(art.foot.y-art.bounds.top)):w<=600&&foes.length>1?Math.min(height,Math.max(20,sideWidth)*192/(art.foot.x-art.bounds.left)):height;
                    // Fit the static fallback around its foot, including wide bosses on phones.
                    const span=Math.max(art.foot.x-art.bounds.left,art.bounds.left+art.bounds.width-art.foot.x);
                    const limit=foes.length===1 ? w*(1-anchors[0].x-.025)*192/span : monsterHeight;
                    root.PixelMonsterArt.layout(figure,art,anchors[0],w,h,Math.min(monsterHeight,limit));
                }
                else{const size=Math.min(w*.24,h*.40,h>=280?space:Infinity);figure.style.width=size+'px';figure.style.height=size+'px';figure.style.left=(anchors[0].x*w-size/2)+'px';figure.style.top=(anchors[0].y*h-size)+'px';}}
            if(!closeup)layoutHud(w,h,height,anchors);
            if(dx||dy){
                host.style.backgroundPosition='calc(50% + '+dx*.55+'px) calc(50% + '+dy*.55+'px)';
            }else if(host.style?.backgroundPosition)host.style.backgroundPosition='';
            const actors=drawActors(w,h,height,anchors,time,visualAge);
            if(!atb?.intro&&!reduced()){
                const ally=followers.find(m=>m.kind==='companion');
                if(ally)root.PixelCompanionArt?.draw(ctx,ally,time,actors,height,w,h,anchors,!!ending);
            }
            if(figure&&(dx||dy)&&!figure.classList.contains('atb-animated')){
                const anchor=anchors[0];
                figure.style.translate=(actors.enemy.x-anchor.x*w+dx)+'px '+(actors.enemy.y-anchor.y*h+dy)+'px';
            }
            // The first enemy uses the approved transparent body bounds and original HP markup.
            foes.slice(1).forEach((foe,index)=>{
                const pos=anchors[index+1],size=Math.min(height,100,(1-pos.x)*w*1.42);
                const x=pos.x*w,y=pos.y*h,id=foe.art?.id;
                const moving=!reduced(),beat=time/340+index*2.3;
                const lift=moving&&root.PixelMonsterIdle?.floats(id)?size*(.065+.038*Math.sin(beat)):0;
                const frame=eventPose(id,index+1,time);
                const drawn=id==='azure-iron-wolf'
                    ?pose(1,frame?[0,3,4,7][frame]:moving?[0,1,2,1][Math.floor(beat)%4]:0,x,y-lift,size)
                    :id&&root.PixelBattleMotion?.sprite(ctx,id,frame,x,y-lift,size,moving&&frame<2?time+index*413:null);
                if(drawn){root.PixelConditionVfx?.draw(ctx,index+2,x,y-lift,size,time);return;}
                if(!foe.loaded)return;
                const b=foe.art?.bounds;
                if(b){
                    const scale=Math.min(size/b.height,(1-pos.x)*w*1.9/b.width);
                    ctx.drawImage(foe.loaded,b.left,b.top,b.width,b.height,x-(foe.art.foot.x-b.left)*scale,y-lift-b.height*scale,b.width*scale,b.height*scale);
                }else ctx.drawImage(foe.loaded,x-size/2,y-lift-size,size,size);
                root.PixelConditionVfx?.draw(ctx,index+2,x,y-lift,size,time);
            });
            const elapsedFor=p=>hit&&!p.persistent&&p.command===move.command
                ?Math.max(0,visualAge-move.contact-p.offset):Math.max(0,time-p.start);
            // Keep the visual tail on the sample clock, without extending ATB recovery.
            playing=playing.filter(p=>p.persistent||(p.dungeon
                ?time-p.start<(p.dungeon.hit+.9)*1000:elapsedFor(p)<(p.petNormal?1.02:p.effect.duration)*1000));
            for(const p of playing){
                const elapsed=elapsedFor(p),duration=p.effect.duration*1000;
                const anchor=anchors[p.targetIndex];
                const pos=p.target==='player'&&!p.dungeon?.aim?actors.player:p.targetIndex?{x:anchor.x*w,y:anchor.y*h}:actors.enemy;
                if(p.spell){
                    const source=p.spell.monster?(p.targetIndex?{x:anchor.x*w,y:anchor.y*h}:actors.enemy):actors.player;
                    if(p.dungeon){
                        const origin=p.dungeon.heroPose?{x:.23*w,y:.88*h}:source;
                        root.PixelDungeonArt.draw(ctx,p,true,time,origin,pos,height,w,h,reduced(),actors.player);
                        continue;
                    }
                    const from=p.spell.monster===(p.target==='player')?source:null;
                    const progress=(p.persistent?elapsed%duration:elapsed)/duration;
                    root.PixelSpellArt.draw(ctx,p,progress,pos,from,height,reduced(),foes.length>1);
                    continue;
                }
                if(p.petNormal){
                    const unit=Math.min(height/102,w/350,h/240);
                    if(unit>0&&!reduced()){
                        ctx.save();ctx.scale(unit,unit);
                        p.petNormal.paint(ctx,p.petNormal.index,elapsed/1000,true,{tx:pos.x/unit,ty:pos.y/unit,...(p.pet?.anchor?{sx:(p.pet.anchor.x+p.pet.anchor.size*.29-pos.x)/unit,sy:(p.pet.anchor.y-p.pet.anchor.size*.56-pos.y+height*.5)/unit}:{})});
                        ctx.restore();
                    }
                    continue;
                }
                if(p.member){
                    if(!reduced()){
                        if(p.petSkill)root.PixelCompanionArt.drawPet(ctx,p,elapsed/1000,pos,height,w,h);
                        else root.PixelSpiritArt.follower(ctx,p.member,p.art,elapsed/duration,pos,height);
                    }
                    continue;
                }
                const frame=reduced()?9:Math.min(15,Math.floor((p.persistent?elapsed%duration:elapsed)/duration*16)),cell=p.atlas.width/4;
                const size=Math.min(w*.64,h*.82,p.effect.category==='normal'?230:335);
                if(p.effect.category==="monster"&&!reduced())monsterGlyph(ctx,p.effect,(elapsed%duration)/duration,pos.x,pos.y-height*.48,size);
                else if(!p.persistent&&p===playing[playing.length-1])filigree(ctx,p.effect,Math.min(1,elapsed/duration),pos.x,pos.y-height*.48,size);
                const detail=dpr>=2&&detailFrame(p,frame),left=pos.x-size/2,top=pos.y-height*.48-size/2;
                ctx.imageSmoothingEnabled=true;
                if(detail)ctx.drawImage(detail,left,top,size,size);
                else ctx.drawImage(p.atlas,frame%4*cell,Math.floor(frame/4)*cell,cell,cell,left,top,size,size);
            }
            if(move?.actor==='player'&&!reduced()&&root.PixelClassVfx&&foes.length===1){
                const {kind,skill,offensive}=move.command,id=player.id;
                const age=visualAge-move.contact;
                const color=(kind==='attack'&&root.PixelRegalia?.accent(player.weapon))||root.PixelBattleMotion?.colors[id];
                if(color&&kind==='attack'&&!spiritMove(move)){
                    root.PixelClassVfx.weaponTrail?.(ctx,id,color,move,age,actors.player,actors.enemy,height,player.weapon);
                }
                if(color&&kind==='ultimate'&&!move.cinematic&&age<0){
                    const top=Math.max(0,...hud.map(card=>card.offsetTop+card.offsetHeight))+6;
                    root.PixelClassVfx.cutin(ctx,root.PixelWardrobe?.cutin(player.class)||player.portrait,color,player.class,move.name,age,w,h,top);
                }
                const self=kind==='ultimate'&&!offensive;
                if(!spellArt()&&kind==='skill'&&skill){
                    const support=root.PixelBattleMotion.support.has(skill.id);
                    const at=support?actors.player:actors.enemy;
                    if(support||move.hurtEnemy||skill.id==='po-jia-zhou'){
                        root.PixelBattleMotion.burst(ctx,skill.id,age,at.x,at.y,Math.min(height,w*.27));
                    }
                }
                if(color&&!spellArt()&&!spiritMove(move)&&(kind==='attack'||kind==='ultimate'||kind==='skill'&&!root.PixelBattleMotion.support.has(skill?.id))){
                    const target=self?actors.player:actors.enemy;
                    root.PixelClassVfx.combo(ctx,id,color,move,age,target.x,target.y,height,self);
                }
            }
            if(hit)impact(ctx,move,actors,height,w,h,impactMs);
        }
        raf=requestAnimationFrame(draw);
    }
    function stop(){
        if(ending){
            clearTimeout(ending.timer);
            ending.skip?.remove();
            ending.cleanup();
            ending=null;
            if(figure)figure.style.opacity='';
        }
        if(host?.style?.backgroundPosition)host.style.backgroundPosition='';
        bossStrike=null;
        if(resumeWarm){root.requestIdleCallback(resumeWarm);resumeWarm=null;}
        root.PixelBattleStatusUI?.stop();
        root.PixelConditionVfx?.stop();
        followers=[];clearUltimate();clearNormal();prepared=null;epoch++;cancelAnimationFrame(raf);raf=0;playing=[];pending=[];requests.clear();lastEffect=null;
        if(canvas){canvas.remove();canvas=null;ctx=null;}if(figure){figure.classList.remove('atb-animated');figure.style.rotate='';figure.style.translate='';for(const key of ['left','top','width','height'])figure.style[key]='';figure=null;}host?.querySelectorAll?.('.pb-extra-hud').forEach(card=>card.remove());hud=[];layoutKey='';host=null;player=null;foes=[];
    }
    // Every authored cue this encounter can use, so only those files are decoded.
    function battleSounds(value,enemies,party){
        if(!catalog)return [];
        const role=root.PixelBattleCharacterArt?.get(value.class)?.id,found=new Set(),effects=new Set();
        const add=key=>{const effect=byKey.get(key);if(effect)effects.add(effect);};
        const under=prefix=>catalog.effects.forEach(e=>{if(e.key.startsWith(prefix))effects.add(e);});
        add('normal/class/'+role);under('class/'+role+'/');
        (value.skills||[]).forEach(skill=>add('shared/'+(skill?.id||skill)+'/'+role));
        party.forEach(({kind,actor})=>{
            for(const id of new Set([actor.id,actor.baseId])){if(!id)continue;under(kind+'/'+id+'/');if(kind==='pet')add('normal/pet/'+id);}
        });
        enemies.forEach(foe=>{
            for(const id of new Set([foe.catalogId,foe.id,foe.name,foe.catalogMonsterName])){
                if(!id)continue;add('normal/monster/'+id);
                if(!foe.skillRuntime?.skillIds?.length)under('monster/'+id+'/');
            }
            (foe.skillRuntime?.skillIds||[]).forEach(id=>{if(bySkill.has(id))effects.add(bySkill.get(id));});
        });
        const collect=cue=>{if(Array.isArray(cue))cue.forEach(collect);else if(typeof cue==='string'&&cue.startsWith('dungeon_'))found.add(cue);};
        for(const {key,id} of effects){
            const routes=[root.PixelNormalArt?.route(key),root.PixelCompanionArt?.route(key),root.PixelCompanionArt?.petSkill(key)];
            if(key.startsWith('shared/'))for(const element of ['wood','fire','ice','earth','thunder'])routes.push(sharedArt(key,element));
            if(key.startsWith('shared/'))routes.push(root.PixelInsightArt?.route(key));
            if(key.startsWith('class/'))routes.push(root.PixelProfessionArt?.route(id,false),root.PixelProfessionArt?.route(id,true));
            if(key.startsWith('monster/'))routes.push(root.PixelDungeonArt?.route(id));
            routes.forEach(route=>{if(route)Object.values(route).forEach(collect);});
        }
        return [...found];
    }
    function start(arena,value,enemies,initial){
        stop();host=arena;player={class:value.class,weapon:value.equipment?.weapon};foes=(Array.isArray(enemies)?enemies:[enemies]).filter(Boolean).slice(0,3).map(foe=>({...foe}));
        followers=root.PixelFollowers?.party(root.PixelWorldBridge?.state?.())||[];
        if(!foes.length)foes=[{}];
        root.PixelConditionVfx?.start(value,foes,followers,root.PixelWorldBridge?.state?.()?.pixelBattle?.challenge);
        root.PixelBattle?.stageEnemies(foes);hud=Array.from(host.querySelectorAll?.('.pb-floating-card')||[]);
        figure=host.querySelector('.pb-figure');if(figure){const pos=positions(foes.length)[0];figure.style.left=(pos.x-.12)*100+'%';figure.style.top=(pos.y-.40)*100+'%';}
        canvas=document.createElement('canvas');canvas.className='pb-vfx-canvas';canvas.setAttribute('aria-hidden','true');ctx=canvas.getContext('2d');host.prepend(canvas);
        const actor=player;
        actor.element=value.elementLoadout?.weapon?.element||value.spiritRoot;
        actor.id=root.PixelBattleCharacterArt?.get(actor.class)?.id;
        const tint=root.PixelRegalia?.accent(actor.weapon)||root.PixelBattleMotion?.colors?.[actor.id];
        if(tint&&!reduced())root.PixelClassVfx?.prepareWeapon?.(actor.id,tint,actor.weapon);
        const boss=root.PixelBossVfx?.styles[figure?.dataset.monsterId];
        ready.then(()=>{
            if(actor!==player)return;
            root.PixelAudio?.preloadBattle?.(battleSounds(value,foes,followers));
            if(!boss||!root.PixelATB?.current?.intro||reduced())return prepare({kind:'attack'});
            // No attack is possible in the entrance. Leave its first frames for the boss.
            setTimeout(()=>{
                if(actor===player&&!root.PixelATB?.current?.move)prepare({kind:'attack'});
            },350);
            // During the entrance prepare both the spell and the equipped poses.
            // Each callback is tied to this encounter, including when skipped.
            setTimeout(()=>{
                if(actor===player)root.PixelWardrobe?.prepareBattle?.(actor.class);
            },260);
            // Avoid starting the atlas decoders and worker on the first 2x canvas upload.
            setTimeout(()=>{
                if(actor===player)prepare({kind:'ultimate'});
            },160);
        });
        const foeId=figure?.dataset.monsterId;
        function preparePortrait(){
            if(actor!==player)return;
            actor.finishWarmup=null;
            if(actor.id&&root.PixelClassVfx)image('assets/pixel-characters/'+actor.id+'-creation.png').then(img=>{actor.portrait=img;}).catch(()=>{});

            root.PixelBattleCharacterArt?.sprite(player.class);
            root.PixelCharacterArt?.sprite(player.class);
        }
        function prepareCast(){
            root.PixelBattleMotion?.preload(actor.id,foeId);
            if(root.PixelATB?.current?.intro){
                actor.warmAt=1000;
                actor.finishWarmup=preparePortrait;
            }else preparePortrait();
        }
        if(boss&&!reduced()&&root.PixelBattleMotion?.preloadRegionBoss){
            // Only the base monster is in view during the opening zoom.
            root.PixelBattleMotion?.preloadRegionBoss?.(foeId);
            actor.warmAt=600;actor.finishWarmup=prepareCast;
        }else prepareCast();
        foes.slice(1).forEach(foe=>{foe.art=root.PixelMonsterArt?.resolve(foe);root.PixelBattleMotion?.preload(null,foe.art?.id);const src=foe.art?.file||foe.image;if(src)image(src).then(img=>{foe.loaded=img;}).catch(()=>{});});
        (initial||[]).forEach(emit);raf=requestAnimationFrame(draw);
    }
    const ready=fetch('assets/battles/skill-preview/catalog.json?v=vfx-timing-20261005a').then(r=>{if(!r.ok)throw new Error('Battle VFX catalog unavailable');return r.json();}).then(value=>{
        catalog=value;byKey=new Map(value.effects.map(e=>[e.key,e]));bySkill=new Map(value.effects.filter(e=>e.category==='monster').map(e=>[e.id,e]));
        const queued=pending;pending=[];queued.forEach(emit);return true;
    }).catch(()=>{failures++;pending=[];return false;});
    // Disabled command buttons combine a filter with the shared button blur, so the
    // compositor filters them on the GPU. Submit one copy, at an opacity below one
    // colour step, so that shader is ready before the first battle panel appears.
    function warmFilter(){
        const sample=document.createElement('div'),key=document.createElement('button');
        if(!sample.showPopover)return;
        // The opening film is a modal dialog. Only the top layer is drawn above it.
        sample.popover='manual';sample.inert=true;sample.setAttribute('aria-hidden','true');
        sample.style.cssText='position:fixed;inset:0 auto auto 0;margin:0;padding:0;border:0;background:none;pointer-events:none;opacity:.002';
        key.type='button';key.textContent='攻';
        key.style.cssText='width:240px;height:92px;border-radius:44px;background:#392c46;filter:saturate(.45);backdrop-filter:blur(10px)';
        sample.append(key);document.body.append(sample);sample.showPopover();
        setTimeout(()=>sample.remove(),250);
    }
    // The ultimate cut-in is the only rotating, fading set of page layers. Show one
    // through the same hidden sample so its compositor shaders are ready as well.
    function warmReveal(role,id){
        const sample=document.createElement('div');
        if(!sample.showPopover)return;
        sample.popover='manual';sample.inert=true;sample.setAttribute('aria-hidden','true');
        sample.style.cssText='position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:none;pointer-events:none;opacity:.002';
        document.body.append(sample);sample.showPopover();
        const step=root.PixelClassVfx?.reveal(sample,role,id,'絕招',800);
        if(step){step(120);setTimeout(()=>step(400),120);}
        setTimeout(()=>sample.remove(),300);
    }
    // The GPU compiles a drawing program the first time a shape, blur or gradient of a
    // given kind and size appears. Draw the effects once, off screen and at the real
    // battle resolution, so none of that work lands on a frame of the first encounter.
    // One small batch per idle period; an encounter that starts early pauses the queue.
    root.requestIdleCallback?.(()=>{
        const boss=root.PixelBossVfx,motion=root.PixelBattleMotion,hero=root.PixelClassVfx;
        if(host||!boss||!motion||!root.PixelBattleBackgrounds||!root.PixelMonsterArt||reduced()||!root.createImageBitmap)return;
        const layer=document.createElement('canvas'),dpr=renderScale();
        const w=Math.max(320,root.innerWidth),h=Math.max(240,Math.round(root.innerHeight*.76));
        layer.width=Math.round(w*dpr);layer.height=Math.round(h*dpr);
        const c=layer.getContext('2d'),size=Math.min(h*.5,w*.27);
        const px=w*.23,ex=w*.72,y=h*.88;
        const stamp=document.createElement('canvas');
        stamp.width=stamp.height=256;
        stamp.getContext('2d',{willReadFrequently:true}).fillRect(64,64,128,128);
        const queue=[()=>{
            // The map and arena share the weather shaders, so the dusk and night lights go first.
            for(const period of ['night','dusk']){
                root.PixelWeatherFx?.draw(c,'azure_foothills',w,h,1000,px,h*.74,null,{scene:{period,weather:'clear'}});
            }
            // A slim curved outline taller than 256 device pixels has its own fill program.
            c.setTransform(1,0,0,1,0,0);c.globalAlpha=1;c.fillStyle='#203040';
            c.beginPath();c.moveTo(60,20);c.quadraticCurveTo(210,180,70,350);
            c.quadraticCurveTo(130,180,60,20);c.fill();
            warmFilter();
        },()=>{
            // Actor shadows, guard shell, status emblems, damage numbers and the critical flash.
            c.beginPath();c.ellipse(px,y,size*.46,size*.085,0,0,Math.PI*2);
            c.fillStyle='#39453078';c.fill();c.strokeStyle='#fff1a3';c.lineWidth=2;c.stroke();
            c.beginPath();c.ellipse(px,y-size*.49,size*.47,size*.57,0,0,Math.PI*2);
            c.fillStyle='#77faff35';c.fill();c.strokeStyle='#c4ffff';c.stroke();
            for(const alpha of [1,.5]){
                c.globalAlpha=alpha;c.drawImage(stamp,px,y-size,size,size);c.drawImage(stamp,px,y,38,38);
                c.save();c.translate(ex,y-size);c.rotate(.4);c.drawImage(stamp,-64,-64,128,128);c.restore();
            }
            c.textAlign='center';c.lineJoin='round';c.fillStyle='#aaffbb';c.strokeStyle='#153226';
            for(const font of ['bold 20px system-ui','900 34px system-ui']){
                c.lineWidth=4;c.font=font;c.strokeText('暴擊+0123456789',px,y-size);c.fillText('暴擊+0123456789',px,y-size);
            }
            impact(c,{critical:'enemy'},{enemy:{x:ex,y}},size,w,h,120);
        },()=>{
            // Neighbouring strokes of different widths and colours are drawn as one batch,
            // which has its own program (about 11 ms to compile).
            for(const cap of ['butt','round'])for(let i=0;i<40;i++){
                c.lineCap=cap;c.lineWidth=1+i%4;c.strokeStyle='hsl('+i*9+' 80% 60%)';
                c.beginPath();c.arc(px+i*9,y-size,60+i,0,1.5+i*.1);c.stroke();
            }
            for(const category of ['normal','ultimate'])for(const t of [.4,.6]){
                filigree(c,{category,family:'fire',seed:1,design:{timing:{impact:.5}}},t,ex,y-size*.5,Math.min(w*.64,h*.82,category==='normal'?230:335));
            }
        }];
        // Glowing shapes are blurred, then resampled, by programs that depend on the blur
        // size, the blend, rotation and which canvas edge the glow touches.
        // Several glows in one batch share a program of their own, so keep each batch whole.
        const edges=[[w*.5,h*.5],[w*.5,h-6],[6,h*.5],[6,h-6],[w*.5,6]];
        for(const blur of [5,6,7,8])for(const blend of ['source-over','lighter'])queue.push(()=>{
            c.globalCompositeOperation=blend;c.shadowColor='#ffb066';c.shadowBlur=blur;
            c.fillStyle='#ffb066';c.strokeStyle='#fff5ce';
            for(const [x,top] of edges)for(const turn of [0,.5]){
                c.save();c.translate(x,top);c.rotate(turn);c.lineWidth=3;
                c.fillRect(-9,-9,18,18);c.strokeRect(-14,-14,28,28);
                c.beginPath();c.arc(0,0,60,0,2);c.stroke();
                c.beginPath();c.ellipse(0,0,64,18,0,0,Math.PI*2);c.stroke();c.fill();
                c.beginPath();c.moveTo(-50,0);c.quadraticCurveTo(20,-60,50,0);c.lineTo(0,24);c.fill();
                c.drawImage(stamp,-40,-40,80,80);
                c.restore();
            }
        });
        queue.push(()=>warmReveal('護法真君','guardian'));
        // Rain, mist and lightning at each time of day. The bolt appears once or twice per storm,
        // so its program (about 11 ms) would otherwise compile in the middle of a fight.
        for(const period of ['night','dawn','day','dusk'])queue.push(()=>{
            for(const seconds of [9.46,9.8])root.PixelWeatherFx?.draw(c,'azure_foothills',w,h,9000,px,y,null,{scene:{period,weather:'storm'},seconds});
        });
        // Monster shots: one caster per art style, in flight and while a boss gathers it.
        for(const foe of ['chaos-progenitor-dragon','chaos-tide-lord','nine-heavens-responsive-dragon','nine-heavens-law-light',
            'stellar-star-devourer','stellar-rift-walker','void-court-relic-emperor','void-court-relic-attendant',
            'tribulation-ancient-venerable','tribulation-stela-wisp','celestial-sky-kunpeng','nether-emperor-wraith',
            'nether-bone-mage','scarlet-venomfire-priest'])for(const gather of [true,false])queue.push(()=>{
            for(const t of [.06,.2,.4,.6,.8,.97]){
                c.save();c.translate(gather?ex-size*.4:ex+(px-ex)*t,y-size*.5);
                if(gather)c.scale(t,t);
                c.rotate(Math.PI-.05);projectile(c,foe,gather?0:t,size,size);c.restore();
            }
        });
        // Hit bursts (one skill per element) and the warning rings under a target.
        queue.push(()=>{
            for(const key of ['po-jun-jian-jue','kai-shan-zhan','zhui-hun-ci','xue-sha-zhan','lie-yan-jian-qi','jing-lei-jue','qing-xin-jue','hui-chun-shu']){
                for(const age of [60,250])motion.burst(c,key,age,px,y,size);
            }
            for(const strong of [false,true])motion.threat(c,px,y,size,.5,strong);
        });
        // One template per emblem drawn over a monster skill.
        for(const template of ['damage','control','dotPlayer','dispelPlayer','gaugeModifier','defense','counterStance','revive','healing','charge'])queue.push(()=>{
            for(const t of [.2,.5,.8])monsterGlyph(c,{template,seed:2},t,ex,y-size*.5,Math.min(w*.64,h*.82,335));
        });
        // The program also depends on how far an animation has grown, so sample each closely,
        // a few drawings per batch: larger ones would hold up the title or map behind them.
        function sample(from,to,step,draw){
            for(let at=from;at<=to;at+=step*3)queue.push(()=>{
                for(let i=0;i<3&&at+i*step<=to;i++)draw(at+i*step);
            });
        }
        for(const [id,style] of Object.entries(boss.styles)){
            for(const ms of [0,700,2100])queue.push(()=>boss.entrance(c,{id,duration:2400,warmup:true},ms,w,h));
            sample(0,238,34,age=>boss.cast(c,style,ex,y-size*.5,px,y-size*.5,size,age));
            sample(0,1,.12,charge=>boss.charge(c,style,ex,y,size,charge));
            sample(0,612,68,age=>boss.impact(c,style,px,y,size,age));
        }
        for(const id of Object.keys(motion.colors)){
            const color=motion.colors[id],command={kind:'ultimate',offensive:true},attack={kind:'attack'};
            queue.push(()=>hero?.prepareWeapon?.(id,color));
            sample(-760,410,90,age=>motion.spell(c,id,command,age,px,y,ex,y,size));
            for(const type of [command,attack])sample(1,600,34,age=>
                hero?.combo(c,id,color,{resolved:true,hurtEnemy:true,command:type},age,ex,y,size,false));
            sample(-228,170,34,age=>hero?.weaponTrail?.(c,id,color,
                {command:attack,contact:400,resolved:age>=0,hurtEnemy:true},age,{x:px,y},{x:ex,y},size,null));
        }
        function warm(){
            if(host){resumeWarm=warm;return;}
            c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
            c.save();queue.shift()();c.restore();
            // Reading one pixel back as a bitmap submits the batch without blocking.
            root.createImageBitmap(layer,0,0,1,1).then(img=>{
                img.close();warming=queue.length;
                if(queue.length)root.requestIdleCallback(warm);
            }).catch(()=>{});
        }
        warming=queue.length;
        warm();
    });
    root.PixelBattleVfx={sharedArt,battleSounds,spiritMove,start,stop,paintEntrance,holdVictory,playVictory,get ending(){return !!ending},prepare,emit,monster,companion,zodiacGear,resolve,positions,ready,
        get busy(){return requests.size>0||playing.some(p=>!p.persistent&&!p.released&&((!p.dungeon&&!p.petNormal)||clockNow()-p.start<p.effect.duration*1000));},get active(){return !!host;},get spellArt(){return !!spellArt();},get lastEffect(){return lastEffect;},get foeBoxes(){return foes.map(foe=>foe.hit||null);},get snapshot(){return {active:!!host,warming,loaded:!!catalog,enemyCount:foes.length,playing:playing.length,pending:pending.length,cache:images.size,failures,epoch};}};
})(window);
