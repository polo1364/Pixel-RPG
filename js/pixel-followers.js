(function(root){
    'use strict';
    // Visible bounds in the 512px originals, facing (-1 left, 0 front, 1 right),
    // airborne, accent, then [hinge x/y, swing degrees, outline] in % of bounds.
    const beasts={
        drake_hatchling:[[30,26,453,461],-1,false,'#ffb573',[28,89,10,0,59,22,67,32,86,23,100,0,100]],
        wyvern:[[26,49,461,415],-1,true,'#ff935e',[31,39,-8,0,0,31,0,25,23,31,42,0,57],[64,42,10,66,0,100,0,100,68,72,55,62,39]],
        elder_dragon:[[26,35,461,442],0,true,'#8ceaf9',[35,22,5,0,0,46,0,36,20,19,32,0,29],[71,18,-6,56,0,100,0,100,22,78,29,65,19]],
        dragon_god:[[26,27,461,458],-1,true,'#ffe897',[71,28,7,68,0,100,0,100,45,73,40,69,26],[22,60,-6,0,32,18,35,24,54,14,79,0,77]],
        scout_drone:[[31,26,451,461],0,true,'#7effd2',[18,48,10,0,44,21,47,28,87,0,100],[83,48,-10,79,46,100,40,100,100,74,88],[50,78,13,41,79,62,79,67,100,38,100]],
        assault_mech:[[26,27,461,459],0,false,'#8effbe',[18,59,6,0,43,23,55,10,100,0,100],[83,58,-6,78,54,100,43,100,100,89,100]],
        fortress_golem:[[49,26,414,461],0,false,'#ffdf83',[16,50,5,0,34,19,38,20,80,0,78],[84,50,-5,81,38,100,34,100,81,81,80]],
        genesis_core:[[28,26,456,461],0,true,'#88ffe2',[50,50,12,35,50,40,37,61,37,65,50,59,62,41,62]],
        shadow_stalker:[[26,36,461,440],-1,false,'#cc94ff',[73,36,7,20,0,100,0,100,44,80,43,63,29,31,21]],
        void_gazer:[[68,26,376,461],0,true,'#f086ff',[46,27,9,22,0,76,0,59,28,34,32],[50,50,-6,72,20,100,20,100,91,65,88,76,72,85,47]],
        abyss_lord:[[32,26,449,461],0,true,'#bc92ff',[18,53,7,0,16,24,24,34,47,17,68,0,65],[73,62,-8,66,50,100,42,100,100,84,96,68,74]],
        chaos_singularity:[[26,33,461,446],0,true,'#ed9fff',[50,50,8,50,42,68,0,100,0,100,32,78,44],[50,50,-8,0,64,24,55,50,56,36,100,0,100]],
    };
    const rigs={...beasts,
        dog:[[33,26,447,461],-1,false,'#ffdf98',[76,64,13,72,54,83,29,100,31,100,78,79,74]],
        dragon:[[43,26,426,461],1,true,'#ffad5e',[32,56,7,0,15,21,20,29,45,34,65,0,72]],
        horse:[[32,26,449,461],-1,false,'#8deaff',[73,61,9,72,55,100,38,100,100,77,87,69,73],[24,65,-7,0,40,19,46,32,67,8,79,0,77]],
        monkey:[[27,26,458,461],1,false,'#ffb163',[73,32,10,59,0,100,0,100,44,79,36,67,29]],
        ox:[[26,43,461,426],0,false,'#eac899',[82,71,-10,81,66,100,58,100,100,89,96]],
        pig:[[26,36,461,441],0,false,'#ffc68d',[79,59,7,76,50,100,51,100,92,81,87,74,70]],
        rabbit:[[26,39,461,434],1,true,'#afffbd',[49,27,-9,12,0,54,0,55,24,45,29],[65,23,8,54,0,80,0,72,23,62,27]],
        rat:[[26,66,461,380],1,false,'#e8c28e',[78,70,8,75,64,100,45,100,86,83,81]],
        rooster:[[33,26,446,461],1,false,'#ffe278',[39,34,-9,0,0,32,0,43,33,36,49,0,36],[28,71,6,0,55,31,62,38,100,0,100]],
        sheep:[[26,29,461,455],-1,false,'#bcffdf',[73,45,-9,72,15,100,7,100,69,78,66,73,50]],
        snake:[[26,35,461,443],1,false,'#84ffd7',[18,21,9,0,6,19,8,27,18,18,42,0,42],[78,32,-9,70,22,100,20,100,52,80,54]],
        tiger:[[26,26,461,460],-1,false,'#ffce7e',[82,67,-12,81,60,100,35,100,89,81,77]]
    };
    // Hip and foot rectangles. Keep the planted foot still while the other steps.
    const steps={
        assault_mech:[[15,69,43,100],[59,68,82,100]],
        fortress_golem:[[11,72,45,100],[56,72,88,100]],
        shadow_stalker:[[0,81,19,100],[36,76,56,100]],
        dog:[[2,73,23,100],[38,72,59,100]],
        horse:[[36,69,50,94],[65,77,79,100]],
        monkey:[[16,79,40,100],[67,76,88,100]],
        ox:[[12,78,36,100],[62,78,80,100]],
        pig:[[17,81,36,100],[54,84,71,100]],
        rat:[[30,78,50,100],[64,80,97,100]],
        rooster:[[24,86,47,100],[57,85,80,100]],
        sheep:[[24,82,43,100],[53,84,68,100]],
        tiger:[[24,81,43,100],[54,80,74,100]]
    };
    const cache=new Map(),tau=Math.PI*2;
    function layer(w,h){
        const cv=document.createElement('canvas');
        cv.width=w;cv.height=h;
        return cv.getContext('2d',{willReadFrequently:true});
    }
    function load(id){
        if(!Object.hasOwn(rigs,id))return null;
        const known=cache.get(id);
        if(known)return known;
        const [bounds,facing,air,color,...parts]=rigs[id],img=new Image();
        const [sx,sy,w,h]=bounds;
        const actor={id,w,h,facing,air,color,parts:[]};
        cache.set(id,actor);
        const folder=Object.hasOwn(beasts,id)?'pets':'companions';
        const path='assets/'+folder+'/'+id+'.webp';
        img.src=root.PixelUIArt?.imageURL(path)||path;
        actor.ready=img.decode().then(()=>{
            const body=layer(w,h);
            body.drawImage(img,sx,sy,w,h,0,0,w,h);
            for(const [x,y,angle,...points] of parts){
                const mask=new Path2D();
                for(let i=0;i<points.length;i+=2)mask.lineTo(w*points[i]/100,h*points[i+1]/100);
                mask.closePath();
                const part=layer(w,h);
                part.fill(mask);part.lineWidth=12;part.stroke(mask);
                part.globalCompositeOperation='source-in';
                part.drawImage(body.canvas,0,0);
                body.save();body.clip(mask);body.clearRect(0,0,w,h);body.restore();
                actor.parts.push({image:part.canvas,x:x*w/100,y:y*h/100,angle:angle*Math.PI/180});
            }
            actor.feet=(steps[id]||[]).map(([l,t,r,b])=>{
                const x=Math.round(l*w/100),y=Math.round(t*h/100);
                const width=Math.round(r*w/100)-x,height=Math.round(b*h/100)-y;
                const foot=layer(width,height);
                foot.drawImage(body.canvas,-x,-y);
                body.clearRect(x,y+6,width,height-6);
                return {image:foot.canvas,x,y};
            });
            actor.body=body.canvas;
        }).catch(()=>{actor.failed=true;cache.delete(id);});
        if(cache.size>6)cache.delete(cache.keys().next().value);
        return actor;
    }
    const reduced=()=>root.PixelSettings?.reducedMotion?.()??false;
    // gait (map only) carries eased values: stride phase, how much it is walking, facing and lean.
    function draw(c,a,x,y,size,time,right,walking=false,power=0,portrait=false,gait=null){
        if(!a?.body)return;
        const still=reduced(),phase=time*(walking?.013:.0038)+a.w;
        const go=gait?gait.go:walking?1:0,rest=gait?Math.sin(time*.0038+a.w):0;
        const step=gait?Math.sin(gait.phase):0,beat=still?0:gait?step*go+rest*(1-go):Math.sin(phase);
        const hover=still?0:a.air?.07+.035*(gait?rest:beat)+(gait?.02*Math.abs(step)*go:0):(a.feet.length?.024:.055)*Math.abs(gait?step:beat)*go;
        c.save();c.translate(x,y);
        if(!portrait){
            c.fillStyle='#10112360';c.beginPath();c.ellipse(0,0,size*.36,size*.075,0,0,tau);c.fill();
        }
        const direction=right?1:-1;
        c.translate(direction*power*size*.48,-size*(hover+power*.18));
        c.rotate(direction*(power*.22+(gait?.04*step*go+(a.air?.03*rest:0):(walking?.075:a.air?.035:0)*beat))+(gait&&!still?gait.lean:0));
        const k=size/a.h;
        // Turning narrows through the middle, like a body swinging round, instead of flipping in one frame.
        const pose=gait&&!still&&root.PixelPetLife?.pose(gait);
        if(pose){c.translate(0,-size*pose.up);c.rotate(direction*pose.turn);c.scale(pose.sx,pose.sy);}
        const swing=gait&&a.facing?a.facing*(Math.sign(gait.face)||1)*Math.max(.16,Math.abs(gait.face)):a.facing&&a.facing!==direction?-1:1;
        c.scale(k*swing,k*(1+beat*.016));
        c.translate(-a.w/2,-a.h);
        for(let i=0;i<a.feet.length;i++){
            const foot=a.feet[i];
            const stride=still?0:gait?step*go*(i?1:-1):walking?beat*(i?1:-1):0;
            const lift=Math.max(0,stride)*a.h*.05;
            c.save();
            c.translate(foot.x+foot.image.width*.5,foot.y-lift);
            c.rotate(stride*.18);
            c.drawImage(foot.image,-foot.image.width*.5,0);
            c.restore();
        }
        c.drawImage(a.body,0,0);
        for(const part of a.parts){
            c.save();c.translate(part.x,part.y);
            c.rotate(part.angle*(beat*(.72+.28*go)+power));
            c.drawImage(part.image,-part.x,-part.y);c.restore();
        }
        c.restore();
    }
    function equipped(pets){
        return pets?.equipped!=null&&pets.collection?.find(p=>p.instanceId===pets.equipped);
    }
    function party(state){
        const pet=equipped(state?.pets),team=state?.companions;
        const ally=team?.active&&team.owned?.some(c=>(c.id||c)===team.active)&&team.active;
        return [pet?.baseId,ally].map((id,i)=>id&&Object.hasOwn(rigs,id)?{actor:load(id),kind:i?'companion':'pet',start:-Infinity}:null).filter(Boolean);
    }

    // Followers walk the player's actual route, so they never cut through walls, but each keeps its own
    // pace along it: it sets off a moment late, hurries when left behind and slows down before stopping.
    function createTrail(){
        let scene,petId,allyId,mounted,team=[],points=[],length=0,before=null,rest=0,speed=0;
        const canStand=(map,x,y)=>root.PixelWorldData.canStand(map,x,y);
        function append(x,y){
            const prev=points.at(-1);
            if(prev)length+=Math.hypot(x-prev.x,y-prev.y);
            points.push({x,y,d:length});
        }
        function along(d){
            let j=points.length-1;
            while(j>0&&points[j-1].d>d)j--;
            const b=points[j],a=points[j-1]||b,t=Math.max(0,Math.min(1,(d-a.d)/(b.d-a.d||1)));
            return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,flat:Math.abs(a.x-b.x)>Math.abs(a.y-b.y)};
        }
        // Eased approach that carries speed over between frames (critically damped).
        function ease(value,velocity,target,time,dt,limit){
            const w=2/time,e=Math.exp(-w*dt),gap=Math.max(-limit*time,Math.min(limit*time,value-target)),goal=value-gap;
            const temp=(velocity+w*gap)*dt;
            return [goal+(gap+temp)*e,(velocity-w*temp)*e];
        }
        return function follow(state,map,pos,facing,mount,now){
            const pet=equipped(state.pets)?.baseId,ally=state.companions?.active;
            const last=points.at(-1),dt=before===null?0:Math.max(0,Math.min(.05,(now-before)/1000));before=now;
            if(scene!==map||petId!==pet||allyId!==ally||mounted!==mount||last&&Math.hypot(pos.x-last.x,pos.y-last.y)>64){
                scene=map;petId=pet;allyId=ally;mounted=mount;team=party(state);points=[];length=0;rest=0;speed=0;
                if(!team.length)return team;
                const dirs=[[0,1],[-1,0],[0,-1],[1,0]];
                const start=['up','right','down','left'].indexOf(facing);
                let best=[];
                for(let i=0;i<4;i++){
                    const [dx,dy]=dirs[(i+start+4)%4],path=[];
                    for(let d=4;d<=100;d+=4){
                        const x=pos.x+d*dx,y=pos.y+d*dy;
                        if(!canStand(map,x,y))break;
                        path.push({x,y});
                    }
                    if(path.length>best.length)best=path;
                    if(best.length===25)break;
                }
                for(const p of best.reverse())append(p.x,p.y);
                append(pos.x,pos.y);
            }else if(!team.length)return team;
            else if(Math.hypot(pos.x-last.x,pos.y-last.y)>=1)append(pos.x,pos.y);
            const travelled=last&&points.at(-1)!==last&&points.length>1?length-last.d:0;
            rest=travelled?0:rest+dt;if(dt)speed+=(Math.max(0,travelled)/dt-speed)*Math.min(1,dt*6);
            while(points.length>2&&points[1].d<length-220)points.shift();
            root.PixelPetLife?.update(team,state,map,pos,rest,dt);
            for(let i=0;i<team.length;i++){
                const m=team[i],target=Math.max(points[0].d,length-(mount?58:44)-i*39),still=reduced();
                if(m.d===undefined||still)Object.assign(m,{d:target,v:0,ox:0,oy:0,ovx:0,ovy:0,go:0,phase:i*1.7,face:m.face||(pos.x>=along(target).x?1:-1),lean:0,roam:null,think:1.6+i*.9});
                // The pet reacts a little faster than the companion; both keep up with any mount.
                if(dt&&!still)[m.d,m.v]=ease(m.d,m.v,target,i?.3:.24,dt,Math.max(420,speed*2.4));
                m.d=Math.max(points[0].d,length-170,Math.min(length,m.d));
                const base=along(m.d);
                // Aside on a reversal, or a few idle steps once the player has stood still for a while.
                let gx=0,gy=0;
                const lead=i?team[0]:null,gap=Math.min(Math.hypot(base.x-pos.x,base.y-pos.y),lead?Math.hypot(base.x-lead.x,base.y-lead.y):Infinity);
                if(gap<36){
                    const side=Math.sqrt(1296-gap*gap)*(i?-1:1);
                    for(const sign of m.side===-1?[-1,1]:[1,-1]){
                        const dx=base.flat?0:side*sign,dy=base.flat?side*sign:0;
                        if(canStand(map,base.x+dx/2,base.y+dy/2)&&canStand(map,base.x+dx,base.y+dy)){gx=dx;gy=dy;m.side=sign;break;}
                    }
                }
                if(m.act||m.love!==undefined&&rest<m.think)m.think=Math.max(m.think,rest+1.2);
                if(rest>m.think&&!still){
                    m.think=rest+2.4+((m.seed=((m.seed||m.actor.w+i*97)*1103515245+12345)&0x7fffffff)%1000)/1000*3.6;
                    const angle=m.seed%628/100,far=9+m.seed%13,x=gx+Math.cos(angle)*far,y=gy+Math.sin(angle)*far*.6;
                    if(canStand(map,base.x+x,base.y+y)&&canStand(map,base.x+x/2,base.y+y/2)&&Math.hypot(base.x+x-pos.x,base.y+y-pos.y)>=30&&team.every(o=>o===m||Math.hypot(base.x+x-o.x,base.y+y-o.y)>=28))m.roam={x,y};
                }
                if(rest===0){m.roam=null;m.look=0;m.think=1.6+i*.9;}
                if(m.roam&&gap>=36){gx=m.roam.x;gy=m.roam.y;}
                const pace=m.roam?.55:.15,limit=m.roam?46:260;
                if(dt&&!still){[m.ox,m.ovx]=ease(m.ox,m.ovx,gx,pace,dt,limit);[m.oy,m.ovy]=ease(m.oy,m.ovy,gy,pace,dt,limit);}else if(still){m.ox=gx;m.oy=gy;}
                let x=base.x+m.ox,y=base.y+m.oy;
                if((m.ox||m.oy)&&!canStand(map,x,y)){x=base.x;y=base.y;m.ox*=.7;m.oy*=.7;}
                const dx=m.x==null?0:x-m.x,dy=m.y==null?0:y-m.y,moved=Math.hypot(dx,dy),rate=dt?moved/dt:0;
                m.walking=rate>7;
                if(dt){
                    m.go+=((m.walking?Math.min(1,.35+rate/90):0)-m.go)*Math.min(1,dt*(m.walking?12:7));
                    // Feet follow the ground covered; a fast mount lengthens the stride rather than blurring it.
                    m.phase+=moved*.104*Math.min(1,Math.pow(125/Math.max(125,rate),.45));
                    // Small sideways drift does not count as turning round.
                    if(Math.abs(dx)/dt>14){m.want=Math.sign(dx);m.look=0;}
                    const want=m.look||m.want||Math.sign(m.face)||1;
                    m.face+=Math.max(-dt*9,Math.min(dt*9,want-m.face));
                    m.lean+=(Math.max(-.09,Math.min(.09,dx/dt/1500))-m.lean)*Math.min(1,dt*8);
                }
                m.right=m.face>=0;m.x=x;m.y=y;m.time=now+i*313;
            }
            return team;
        };
    }
    function mapActor(ctx,member,x,y){
        if(member.actor&&!member.actor.body&&!member.actor.failed)root.PixelImageGate?.hold(member.actor);
        draw(ctx,member.actor,x,y,member.kind==='pet'?34:39,member.time,member.right,member.walking,0,false,member.d===undefined?null:member);
    }
    function action(team,event){
        const member=team.find(m=>m.kind===event.kind&&m.actor.id===event.ownerId);
        if(!member||event.phase==='exit'||reduced())return;
        member.start=(window.PixelBattleClock?.now()??performance.now());
        member.skill=event.skillIndex!==undefined;
    }
    function battle(ctx,team,w,h,time,intro){
        root.PixelPetLife?.battled();
        if(!team.length||intro?.weight===1)return;
        for(const m of team){
            const pet=m.kind==='pet',a=m.actor;
            const size=Math.min(pet?98:112,h*(pet?.185:.21),w*(pet?.15:.16)*Math.min(1,a.h/a.w));
            const x=w*(pet?.39:.095)-(intro?.weight||0)*w*.55;
            const y=h*(pet?.94:w<550?.624:.785);
            const t=Math.max(0,Math.min(1,(time-m.start)/(m.skill?640:410)));
            const power=reduced()?0:Math.sin(t*Math.PI)**2;
            m.anchor={x:x+power*size*.48,y:y-power*size*.18,size};
            if(power&&!m.spiritArt){
                ctx.save();ctx.translate(x,y);ctx.globalAlpha=power*.9;
                ctx.strokeStyle=a.color;ctx.lineWidth=1.7;
                ctx.beginPath();ctx.ellipse(0,0,size*(.35+.45*t),size*(.07+.1*t),0,0,tau);ctx.stroke();
                if(m.skill){
                    ctx.save();ctx.translate(size*.48*power,-size*(.55+power*.18));
                    ctx.rotate(t*Math.PI);
                    ctx.beginPath();
                    for(let i=0;i<6;i++){
                        const angle=i*tau/6;
                        ctx.lineTo(Math.cos(angle)*size*.72,Math.sin(angle)*size*.72);
                    }
                    ctx.closePath();ctx.stroke();ctx.restore();
                }
                ctx.fillStyle=a.color;
                for(let i=0;i<8;i++){
                    const angle=i*tau/8+t*2;
                    const dx=Math.cos(angle)*size*.52,dy=-size*((t+i*.38)%1);
                    ctx.fillRect(dx,dy,2.5,2.5);
                }
                ctx.restore();
            }
            draw(ctx,a,x,y,size,time+(pet?0:413),true,false,power);
            if(!intro)root.PixelConditionVfx?.draw(ctx,m.kind,x+power*size*.48,y-power*size*.18,size,time);
        }
    }

    // Keep the static image as a loading and reduced-motion fallback in collection pages.
    function portrait(img,id){
        if(reduced()||!Object.hasOwn(rigs,id))return img;
        const actor=load(id),wrap=document.createElement('span');
        wrap.className=img.className;img.className='';
        wrap.style.cssText='pointer-events:none;position:relative;max-height:min(256px,34vh);overflow:hidden';
        img.style.cssText='pointer-events:none;position:absolute;inset:0;width:100%;height:100%;object-fit:contain';
        wrap.append(img);
        actor.ready.then(()=>{
            if(!actor.body||!wrap.isConnected)return;
            const ctx=layer(512,512),cv=ctx.canvas;
            cv.setAttribute('aria-hidden','true');
            cv.style.cssText=img.style.cssText;
            wrap.replaceChildren(cv);
            function paint(time){
                if(!cv.isConnected)return;
                ctx.clearRect(0,0,512,512);
                const size=Math.min(431,436*actor.h/actor.w);
                draw(ctx,actor,256,256+size*(actor.air?.57:.5),size,time,actor.facing===1,false,0,true);
                if(!reduced())requestAnimationFrame(paint);
            }
            requestAnimationFrame(paint);
        });
        return wrap;
    }
    // 給特效用的隨從姿勢：圖還沒載好時回傳 false。
    function pose(c,id,x,y,size){const a=load(id);if(!a?.body)return false;draw(c,a,x,y,size,0,true,false,0,true);return true}
    root.PixelFollowers={party,createTrail,mapActor,action,battle,portrait,pose};
})(window);
