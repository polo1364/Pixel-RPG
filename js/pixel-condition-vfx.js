(function(root){
    'use strict';
    // The HUD owns durations. Only hit flashes and particles use presentation time.
    const palette={
        metal:'#ffd56d',wood:'#71ed96',water:'#55caff',fire:'#ff7140',earth:'#dfaa62',
        ice:'#90edff',thunder:'#b9afff',poison:'#b3fa57',wind:'#5dffd8',light:'#fff5ad',dark:'#c285ff',
        frost:'#81ccff',bleed:'#ff405e',stun:'#ffce4c',slow:'#8b9cff',bind:'#ff9fc5',stone:'#c4b39a',
        attackDown:'#ff8661',defenseDown:'#ffa74d',critDown:'#f494c5',weaken:'#c791ff',
        curse:'#ed61cd',expose:'#ff545e',shield:'#66ddff',heal:'#69ffc0',attackUp:'#ffe578',buff:'#ffd782',debuff:'#f689ff',
        counter:'#fff3a4',revive:'#f1ff9d',evade:'#66ffeb',resist:'#8cabff',
        defenseUp:'#8fc6ff',critUp:'#ffd24a',edge:'#c8ecff',
        dragonMight:'#ffe497',companionBuff:'#ffbb53'
    };
    const strands={
        metal:'M0 -47 L4 -23 0 -14 -4 -23Z M-8 -22 H8 L0 -19Z',
        wood:'M0 -14 Q-22 -41 9 -42 Q16 -25 0 -14Z M0 -16 L5 -36',
        water:'M0 -18 Q-28 -18 -31 10 Q-42 -34 0 -30 Q23 -26 19 -16 Q10 -27 0 -18Z',
        fire:'M-4 -8 Q-17 -25 -4 -34 L-5 -25 Q3 -31 2 -47 Q14 -24 5 -12Z',
        earth:'M-8 -17 L-11 -31 -4 -42 3 -43 9 -35 6 -18Z M-3 -41 L0 -29 8 -34'
    };
    const families={nature:'wood',impact:'earth',lightning:'thunder',void:'dark',soul:'dark',circle:'water'};
    const aliases={burn:'fire',freeze:'ice',lightning:'thunder',blood:'bleed',petrify:'stone',venom:'poison'};
    const tau=2*Math.PI,art=new Map();
    const branches={rat:'子',ox:'丑',tiger:'寅',rabbit:'卯',dragon:'辰',snake:'巳',
        horse:'午',sheep:'未',monkey:'申',rooster:'酉',dog:'戌',pig:'亥'};
    function element(key){
        if(Object.hasOwn(strands,key)||['ice','thunder','wind','poison','light','dark'].includes(key))return key;
        return Object.hasOwn(aliases,key)?aliases[key]:null;
    }
    function style(row){
        const id=row.id+' '+row.name;
        if(row.visual)return row.visual;
        // An empowered next hit must not look like a burn or poison on the caster.
        if(row.kind==='buff'){
            if(/^zodiac:/.test(row.id)&&row.name==='龍威')return 'dragonMight';
            if(/反擊|反震|以守為攻/.test(id))return 'counter';
            if(/復生|復活/.test(id))return 'revive';
            if(/療|再生|回復/.test(id))return 'heal';
            if(/護盾|減傷|玄甲/.test(id))return 'shield';
            if(/閃避|迅捷/.test(id))return 'evade';
            if(/抵抗|抗性/.test(id))return 'resist';
            if(/雷擊/.test(id))return 'thunder';
            if(/^(zodiac|companion):/.test(row.id))return 'companionBuff';
            if(/^class:stacks/.test(row.id))return 'edge';
            if(/防禦|護身|鐵骨/.test(id))return 'defenseUp';
            if(/暴擊|爆擊|會心|凝神/.test(id))return 'critUp';
            if(/速度|疾/.test(id))return 'evade';
            if(/攻擊|力量|技能強化|愈戰愈勇|追擊|天人合一/.test(id))return 'attackUp';
            if(/生命|氣血/.test(id))return 'heal';
            return 'buff';
        }
        if(/curse_critical|暴擊易傷/.test(id))return 'expose';
        if(/curse|易傷|詛咒|侵蝕/.test(id))return 'curse';
        if(/stun|暈|眩/.test(id))return 'stun';
        if(/control:|受控|禁錮|纏繞|沉默|麻痺/.test(id))return 'bind';
        if(/frozen|freeze|凍結|冰凍/.test(id))return 'ice';
        if(/frost|iceDebuff|element:ice|冰寒|寒霜/.test(id))return 'frost';
        if(/element:earth|石化/.test(id))return 'stone';
        if(/bleed|流血|撕裂/.test(id))return 'bleed';
        if(/poison|毒|蠱/.test(id))return 'poison';
        if(/burn|element:fire|火|灼燒/.test(id))return 'fire';
        if(/slow|spd_down|speed_down|速度降低|緩速|減速/.test(id))return 'slow';
        if(/atk_down|攻擊降低|降攻/.test(id))return 'attackDown';
        if(/def_down|defReduce|破甲|防禦降低|降防/.test(id))return 'defenseDown';
        if(/crit_down|暴擊率降低/.test(id))return 'critDown';
        if(/all_down|全屬性降低/.test(id))return 'weaken';
        return 'debuff';
    }

    // Draw each emblem once at twice its largest display size. No blur passes,
    // text shaping or procedural path construction during normal playback.
    function bake(key,big=false){
        const slot=big?key+'@big':key;
        if(art.has(slot))return art.get(slot);
        const cv=document.createElement('canvas');
        const strand=key.startsWith('trail:')?key.slice(6):null;
        cv.width=cv.height=strand||key==='halo'?512:256;
        const c=cv.getContext('2d',{willReadFrequently:true});
        c.translate(cv.width/2,cv.height/2);c.scale(cv.width/100,cv.height/100);
        const color=palette[strand||key]||'#c2f7ff';
        const g=c.createRadialGradient(0,0,1,0,0,49);
        g.addColorStop(0,color+'98');g.addColorStop(.52,color+'40');g.addColorStop(1,color+'00');
        c.fillStyle=g;c.fillRect(-50,-50,100,100);
        const ink=c.createLinearGradient(-8,-29,8,28);
        ink.addColorStop(0,'#fffffd');ink.addColorStop(.52,color);ink.addColorStop(1,color+'ab');
        c.lineJoin='round';c.lineCap='round';
        function path(d,fill=ink,line=2.3){
            const p=new Path2D(d);
            c.strokeStyle='#140f2eb8';c.lineWidth=line+2;c.stroke(p);
            if(fill){c.fillStyle=fill;c.fill(p);}
            c.strokeStyle=fill?'#ffffef':color;c.lineWidth=line;c.stroke(p);
        }
        function radial(n,fn){
            c.save();for(let i=0;i<n;i++){fn(i);c.rotate(tau/n);}c.restore();
        }
        function ring(r,color,width){
            c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=color;c.lineWidth=width;c.stroke();
        }
        const star='M0 -29 L6 -7 25 0 6 6 0 29 -6 6 -25 0 -6 -7 Z';
        if(strand){
            radial(strand==='water'?2:strand==='wood'?3:6,()=>path(strands[strand],ink,.65));
        }else switch(Object.hasOwn(branches,key)?'branch':key){
        case 'halo':
            ring(43,'#e6ffffb0',.7);ring(39,'#81ccff99',1);
            radial(8,()=>path('M-3 -40 L0 -46 3 -40 0 -37Z','#e6ffff',.5));break;
        case 'metal':
            radial(4,()=>path('M0 -39 L5 -24 3 -10 -3 -10 -5 -24Z'));
            path('M-10 -10 H10 V10 H-10Z');break;
        case 'wood':
            radial(3,()=>{path('M0 2 Q-26 -15 3 -35 Q18 -17 0 2Z');path('M0 0 Q-6 -12 2 -24',null,1.5);});break;
        case 'water':case 'wind':case 'evade':
            radial(key==='water'?3:4,()=>path('M-4 -5 Q-25 -35 18 -32 Q-15 -25 3 -7Z'));
            if(key==='water')path('M0 -11 Q16 9 0 10 Q-16 9 0 -11Z');break;
        case 'fire':
            path('M-22 1 Q-21 -12 -11 -17 L-11 -6 Q3 -16 0 -36 Q15 -27 15 -7 L22 -15 Q35 15 4 29 Q-24 24 -22 1Z');
            path('M-11 12 L1 -10 11 12 Q7 30 -5 23Z','#fff694');break;
        case 'earth':case 'stone':
            path('M-32 14 L-22 -8 -10 0 4 -28 15 -17 30 10 17 22 -21 23Z');
            path('M-10 0 L-5 12 5 -8 16 20 M4 -26 L5 -9',null,2);break;
        case 'ice':
            path('M-30 -5 L-21 -18 -10 -9 0 -36 14 -9 25 -15 30 -5 17 23 -14 23Z');
            path('M-10 -9 L-3 16 14 -9 M0 -36 L-3 16',null,2);break;
        case 'frost':
            radial(6,()=>path('M0 0 V-32 M-8 -25 L0 -16 8 -25',null,3));
            path('M0 -12 L10 0 0 12 -10 0Z');break;
        case 'thunder':path('M4 -34 L-23 5 -4 2 -12 34 23 -9 5 -5 17 -34Z');break;
        case 'bubble':ring(13,'#bbff4d',4);ring(8,'#f6ffbc',1);break;
        case 'poison':
            path('M-20 7 C-44 -38 43 -38 20 7 L14 9 12 23 -12 23 -14 10Z');
            path('M-16 -5 L-4 0 -10 7 -16 4Z M16 -5 L4 0 10 7 16 4Z','#361048',1);
            path('M-5 23 V16 M5 23 V16',null);break;
        case 'bleed':path('M0 -34 C-5 -16 -22 -7 -19 11 C-14 37 15 31 19 11 Q22 -4 0 -34Z');path('M-10 4 Q-14 12 -5 17',null,3);break;
        case 'stun':path('M0 -32 L8 -10 31 -10 13 5 20 27 0 14 -20 27 -13 5 -31 -10 -8 -10Z');break;
        case 'slow':path('M-19 -26 H19 Q19 -11 4 0 Q19 10 19 25 H-19 Q-19 11 -4 0 Q-19 -13 -19 -26Z');
            path('M-10 -15 H10 L0 -3Z M0 5 L12 20 H-12Z','#483eaa',1);break;
        case 'bind':radial(4,()=>path('M-9 -4 V-21 Q0 -36 9 -21 V-4',null,5));break;
        case 'critUp':path('M0 -34 L9 -10 34 0 9 10 0 34 -9 10 -34 0 -9 -10Z');break;
        case 'edge':path('M0 -36 L8 -24 7 8 H16 V14 H5 V30 H-5 V14 H-16 V8 H-7 L-8 -24Z');path('M0 -26 V6',null,2);break;
        case 'defenseUp':
            path('M0 -30 L25 -19 20 11 0 31 -20 11 -25 -19Z');
            path('M-12 4 L0 -9 12 4 M-12 15 L0 2 12 15',null,4);break;
        case 'shield':case 'defenseDown':case 'resist':
            path('M0 -29 L24 -19 20 10 0 30 -20 10 -24 -19Z');
            if(key==='defenseDown')path('M9 -28 L-8 -1 6 0 -10 26',null,5);
            else path('M0 -17 V17 M-12 -5 H12',null,3);break;
        case 'attackDown':case 'critDown':case 'weaken':case 'debuff':
            path('M-10 -30 H10 V0 H25 L0 27 -25 0 H-10Z');
            if(key==='critDown')path('M-20 -30 L20 8',null,4);
            if(key==='weaken')path('M-27 -14 V-4 M27 -14 V-4',null,5);break;
        case 'dark':case 'curse':case 'expose':
            path('M-32 0 Q0 -35 32 0 Q0 35 -32 0Z','#210e45');ring(11,color,4);
            path('M0 -26 L4 0 0 26 -4 0Z');
            if(key==='expose')ring(29,color,2);break;
        case 'heal':path('M-8 -26 H8 V-8 H26 V8 H8 V26 H-8 V8 H-26 V-8 H-8Z');break;
        case 'counter':radial(2,()=>path('M-20 0 Q-14 -28 12 -17 L13 -28 28 -7 4 -4 10 -12 Q-9 -21 -20 0Z'));break;
        case 'revive':radial(3,()=>path('M0 -35 Q18 -10 0 0 Q-18 -10 0 -35Z'));break;
        case 'attackUp':case 'buff':path('M-25 4 L0 -22 25 4 0 -7Z M-25 25 L0 0 25 25 0 15Z');break;
        case 'dragonMight':case 'companionBuff':case 'branch':
            path('M0 -37 L35 0 0 37 -35 0Z','#351937',1.5);
            c.font='bold 34px serif';c.textAlign='center';c.fillStyle=color;
            c.fillText(branches[key]||(key==='dragonMight'?'威':'令'),0,12);break;
        case 'dragonAura':case 'companionAura':
            c.clearRect(-50,-50,100,100);
            c.strokeStyle=key==='dragonAura'?'#ffe497':'#ffbc58';c.lineWidth=1.3;
            for(const side of [-1,1]){
                c.save();c.scale(side,1);
                c.stroke(new Path2D(key==='dragonAura'
                    ?'M0 40 Q46 23 35 -9 Q31 -22 18 -26 Q42 -26 39 -46 M29 -24 Q44 -19 48 -30'
                    :'M28 26 Q50 -4 23 -34 M23 -27 L23 -34 30 -34'));
                c.restore();
            }
            c.beginPath();c.ellipse(0,37,34,6,0,0,tau);c.stroke();break;
        default:path(star);
        }
        const out=pixelate(cv,key,big);
        art.set(slot,out);
        return out;
    }
    // 圖示縮到像素格：實心、深色描邊；光暈只留三階透明度。
    function pixelate(cv,key,big){
        const soft=/^(halo|dragonAura|companionAura)$/.test(key),text=key==='dragonMight'||key==='companionBuff'||Object.hasOwn(branches,key);
        const n=soft?80:big?84:text?52:32,o=document.createElement('canvas');o.width=o.height=n;
        const c=o.getContext('2d',{willReadFrequently:true});
        c.imageSmoothingQuality='high';c.drawImage(cv,0,0,n,n);
        const img=c.getImageData(0,0,n,n),d=img.data,solid=new Uint8Array(n*n);
        for(let i=0;i<n*n;i++){
            const a=d[i*4+3];
            if(soft){d[i*4+3]=Math.round(a/64)*64;continue;}
            if(solid[i]=a>168)for(let k=0;k<3;k++)d[i*4+k]=Math.min(255,Math.round(d[i*4+k]/36)*36);
            d[i*4+3]=solid[i]?255:0;
        }
        if(!soft)for(let i=0;i<n*n;i++){
            const x=i%n;
            if(!solid[i]&&(x&&solid[i-1]||x<n-1&&solid[i+1]||solid[i-n]||solid[i+n])){d[i*4]=26;d[i*4+1]=18;d[i*4+2]=44;d[i*4+3]=255;}
        }
        c.putImageData(img,0,0);
        return o;
    }

    // Visual associations only. They never enter damage or resistance calculations.
    const affinity={
        drake_hatchling:'fire',wyvern:'fire',elder_dragon:'water',dragon_god:'metal',
        scout_drone:'metal',assault_mech:'metal',fortress_golem:'earth',genesis_core:'wood',
        shadow_stalker:'dark',void_gazer:'dark',abyss_lord:'dark',chaos_singularity:'dark',
        rat:'water',pig:'water',tiger:'wood',rabbit:'wood',snake:'fire',horse:'fire',
        monkey:'metal',rooster:'metal',dog:'earth',dragon:'earth',sheep:'earth',ox:'earth'
    };
    const actors=new Map();
    function register(id,key,owner){
        actors.set(id,{key,owner,rows:[],bursts:new Map()});
    }
    function start(player,foes,team,challenge){
        actors.clear();
        register(0,element(player.elementLoadout?.weapon?.element)||element(player.spiritRoot));
        foes.forEach((foe,i)=>register(i+1,element(foe.element)||
            (challenge?.kind==='fiveElement'?element(challenge.realmId):null)));
        for(const m of team)register(m.kind,affinity[m.actor.id],m.actor.id);
    }
    function sync(models){
        models.forEach((model,i)=>{
            const a=actors.get(i);
            if(!a)return;
            const rows=[],counts=new Map();
            for(const row of model.statuses){
                const key=style(row);
                // Different sources may share a glyph. Only the status model can
                // combine layers; never infer a stack from a matching color.
                if(counts.has(key)){counts.set(key,0);continue;}
                rows.push(key);
                counts.set(key,row.stacks);
            }
            a.rows=rows;
            a.counts=counts;
        });
    }
    function pulse(id,key){
        const a=actors.get(id);
        if(a&&Object.hasOwn(palette,key))a.bursts.set(key,(window.PixelBattleClock?.now()??performance.now()));
    }
    function damageColor(target,source){
        const key=source==='pet'?actors.get('pet')?.cast||actors.get('pet')?.key:
            source?element(source)||(source==='bleed'?'bleed':style({id:'',name:source,kind:'debuff'})):
            actors.get(target===0?1:0)?.key;
        return palette[key]||(target===0?'#ff9588':'#fff1c9');
    }
    function support(event,effect,sourceOnly=false){
        if(effect.economic)return;
        const a=actors.get(event.kind);
        if(!a||a.owner!==event.ownerId)return;
        const key=element(effect.family)||families[effect.family]||a.key;
        a.cast=key;
        pulse(event.kind,key);
        if(sourceOnly)return;
        if(effect.target==='player')pulse(0,key);
        if(effect.target==='enemy')pulse(1,key);
    }
    function impact(move){
        const src=move.actor==='player'?0:1;
        if(src===0?move.hurtEnemy:move.hurtPlayer){
            const key=actors.get(src)?.key;
            if(key&&!root.PixelForge?.has(move.command)&&!root.PixelBattleVfx?.spiritMove?.(move)){pulse(src,key);pulse(1-src,key);}
        }
        if(move.healed>0)pulse(0,'heal');
    }
    function stamp(c,key,x,y,w,h,alpha,angle=0){
        const src=bake(key,w>46&&!Object.hasOwn(branches,key));
        c.imageSmoothingEnabled=false;
        c.globalAlpha=alpha;
        if(angle){
            c.save();c.translate(x,y);c.rotate(angle);
            c.drawImage(src,-w/2,-h/2,w,h);c.restore();
        }else c.drawImage(src,x-w/2,y-h/2,w,h);
    }
    function burst(c,key,s,t){
        const fade=1-t*t,reach=1-(1-t)**3;
        const d=s*(.25+.52*reach);
        if(Object.hasOwn(strands,key)){
            const w=Math.min(256,d*1.56);
            if(key==='fire'||key==='earth'){
                for(let i=-1;i<=1;i++){
                    const h=w*(i===0?1:.68);
                    stamp(c,key,s*i*.27,-s*.1-h*.27,Math.min(128,h*.46),Math.min(128,h*.82),fade*.76,i*.25);
                }
            }else stamp(c,'trail:'+key,0,-s*.38,w,w,fade*.84,key==='metal'?reach*.44:t*2.6);
        }
        stamp(c,'halo',0,-s*.38,d,d,fade*.76,t*1.3);
        const center=Math.min(128,d*.78);
        stamp(c,key,0,-s*.38,center,center,fade);
        for(let i=0;i<8;i++){
            const a=i*tau/8,ang=a+t*(key==='wood'?3.2:key==='water'?1.6:.32);
            let x=Math.cos(ang)*d*.69,y=Math.sin(ang)*d*.62-s*.38;
            if(key==='fire'||key==='poison'||key==='heal'){
                x=s*(i-3.5)*.1+Math.sin(ang*4)*s*.05;
                y=-s*(.1+t*(.62+.33*(i%3)/2));
            }else if(key==='earth'){
                x=s*(i-3.5)*.12;y=-s*(.04+Math.sin(Math.PI*t)*(.22+.15*(i%3)));
            }else if(key==='water')y=-s*(.18+t*.44)+Math.sin(ang)*d*.24;
            const z=s*(i%2?.14:.23)*fade;
            stamp(c,i%2?'spark':key,x,y,z,z,fade,key==='fire'?0:ang);
        }
    }
    function draw(c,id,x,y,height,time){
        const a=actors.get(id);
        if(!a||!height||(!a.key&&!a.rows.length&&!a.bursts.size))return;
        const still=root.PixelSettings?.reducedMotion?.(),clock=still?0:time*.001;
        const s=Math.min(210,height),z=Math.max(21,Math.min(38,s*.26));
        const wide=c.canvas.width/(c.getTransform().a||1);
        c.save();c.translate(x,y);
        if(a.key){
            const r=Math.min(128,s*.86);
            stamp(c,'halo',0,-2,r,r*.25,.48);
            stamp(c,a.key,0,-4,z,z,.88);
        }
        if(id==='companion'&&branches[a.owner]){
            const size=Math.max(27,z*1.35);
            stamp(c,a.owner,0,-s*1.06-size*.36,size,size,.92);
        }
        const n=a.rows.length;let shown=0;
        for(let i=0;i<n;i++){
            const key=a.rows[i],angle=clock*2.1+i*2.4;
            const side=i%2?1:-1;
            const dx=side*(s*.7+Math.sin(angle)*3);
            const dy=-s*.56+(Math.floor(i/2)%4-1)*z*.69+Math.cos(angle)*2;
            const head=key==='stun'||key==='bind';
            const fall=key==='bleed',rise=key==='fire'||key==='poison'||key==='heal';
            const px=Math.max(z*.45-x,Math.min(wide-z*.45-x,dx+side*Math.floor(i/8)*z*.78)); // 小圖示不超出畫面
            stamp(c,key,px,dy,z,z,1);
            const stacks=a.counts.get(key);
            if(stacks>1){
                c.save();
                c.font='bold '+Math.max(11,Math.round(z*.47))+'px system-ui';
                c.textAlign='center';c.textBaseline='middle';c.lineWidth=3;
                c.strokeStyle='#160f27';c.fillStyle='#fff5c9';
                const label='×'+stacks;
                c.strokeText(label,px,dy+z*.34);c.fillText(label,px,dy+z*.34);
                c.restore();
            }
            // 像素版招式自己畫出護盾與灼燒，這裡只留狀態小圖示。
            if(still&&key!=='dragonMight'&&key!=='companionBuff'||root.PixelForge?.owns(id,key))continue;
            if(!still&&root.PixelForge?.status){root.PixelForge.status(c,key,!shown++,s,clock);continue}
            if(key==='dragonMight'||key==='companionBuff'){
                stamp(c,key==='dragonMight'?'dragonAura':'companionAura',0,-s*.45,s*1.17,s*1.17,
                    still ? .7 : .73+.1*Math.cos(angle));
                continue;
            }
            if(still)continue;
            if(root.PixelSettings?.getSnapshot?.().quality!=='eco'&&root.PixelSpiritArt?.status(c,key,i,n,s,clock))continue;
            if(head){
                for(let j=0;j<3;j++){
                    const u=angle+j*tau/3;
                    stamp(c,key,Math.cos(u)*s*.3,-s*.94+Math.sin(u)*s*.07,z*.67,z*.67,.9,u);
                }
            }else if(rise||fall||key==='ice'||key==='frost'||key==='stone'){
                for(let j=0;j<4;j++){
                    const t=(clock*(fall?1.6:.84)+j*.25)%1;
                    const u=(j-1.5)*s*.18+Math.sin(angle+j)*3;
                    const v=fall?t-1:rise?-t*.57:-.07;
                    const mote=key==='poison'?'bubble':key;
                    stamp(c,mote,u,v*s,z*.82,z*.82,.8*Math.sin(t*Math.PI));
                }
            }else if(key==='shield'||key==='resist'){
                stamp(c,'halo',0,-s*.47,s*.86,s,.52+.16*Math.cos(angle),clock*.35);
            }else{
                const t=(clock+i*.29)%1;
                stamp(c,'spark',px,dy+(t-.5)*z*1.8,z*.5,z*.5,Math.sin(t*Math.PI));
            }
        }
        if(a.bursts.size)for(const [key,begin] of a.bursts){
            const t=Math.max(0,time-begin)/620;
            if(t>=1)a.bursts.delete(key);
            else if(still)stamp(c,key,0,-s*.38,z,z,.84);
            else burst(c,key,s,t);
        }
        c.restore();
    }
    if(root.requestIdleCallback){
        const queue=['spark','halo','bubble',...Object.keys(palette),...['metal','water','wood'].map(k=>'trail:'+k)];
        function warm(deadline){
            if(!actors.size){
                do{bake(queue.pop());}while(queue.length&&deadline.timeRemaining()>3);
            }else return;
            if(queue.length)root.requestIdleCallback(warm);
        }
        root.requestIdleCallback(warm);
    }
    root.PixelConditionVfx=Object.freeze({damageColor,statusColor:row=>palette[style(row)],start,sync,pulse,support,impact,draw,stop:()=>actors.clear()});
})(globalThis);
