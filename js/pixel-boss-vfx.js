(function(root){
    'use strict';
    // Coordinates are in hundredths of the actor height. Never consume gameplay RNG.
    const styles={
        'azure-greenhorn-king':['claw','#3ae79f','#fff6ad',3],
        'blackstone-vein-dragon':['crystal','#a987ff','#eaffff',6],
        'scarlet-burning-sky-vermilion':['feather','#ff5428','#ffe788',7],
        'nether-emperor-wraith':['chain','#a270ff','#b4fffa',4],
        'celestial-sky-kunpeng':['gust','#44d5ff','#efffff',5],
        'tribulation-ancient-venerable':['bolt','#ff8d25','#fffcd5',8],
        'stellar-star-devourer':['eclipse','#997aff','#ffe588',6],
        'void-court-relic-emperor':['seal','#27cfaa','#ffe38c',4],
        'nine-heavens-responsive-dragon':['storm','#258cff','#baffff',9],
        'chaos-progenitor-dragon':['rift','#b043ed','#ffccff',5]
    };
    const tau=Math.PI*2;
    function ring(c,x,y,w,h,angle=0){
        c.beginPath();c.ellipse(x,y,w,h,angle,0,tau);c.stroke();
    }
    function sigil(c,kind,r){
        if(kind==='seal'){
            c.strokeRect(-r,-r,2*r,2*r);
            c.strokeRect(-r*.77,-r*.77,1.54*r,1.54*r);
            for(let i=0;i<4;i++){
                c.rotate(tau/4);c.beginPath();c.moveTo(-r*.57,-r*.57);
                c.lineTo(-r*.57,-r*.12);c.lineTo(-r*.29,-r*.12);c.lineTo(-r*.29,-r*.57);c.stroke();
            }
        }else if(kind==='eclipse'||kind==='rift'){
            c.fillStyle='#170e368c';c.beginPath();c.arc(0,0,r,0,tau);c.fill();c.stroke();
            if(kind==='eclipse')ring(c,0,0,r*1.65,r*.32,-.35);
            else{
                ring(c,0,0,r*.54,r*.88);
                c.fillStyle=c.strokeStyle;c.fillRect(-r*.08,-r*.62,r*.16,r*1.24);
            }
        }else ring(c,0,0,r,r);
    }
    function charge(c,style,x,y,size,t){
        const [kind,color,light,count]=style;
        c.save();c.translate(x,y-size*.48);c.scale(size/100,size/100);
        c.globalAlpha=.3+.65*t;
        c.lineWidth=1.6;c.shadowColor=color;c.shadowBlur=6;
        c.strokeStyle=color;
        ring(c,0,47,42+21*t,9+3*t);
        c.rotate(t*.8);
        const r=64-14*t;
        c.strokeStyle=light;c.lineWidth=1.25;
        sigil(c,kind,r*.86);
        for(let i=0;i<count;i++){
            c.rotate(tau/count);
            c.strokeStyle=color;c.lineWidth=3;
            c.beginPath();c.arc(0,0,r,.05,tau/count*.79);c.stroke();
            c.fillStyle=light;
            c.strokeStyle=light;c.lineWidth=1.5;
            if(kind==='chain'){
                ring(c,r,0,7,4);ring(c,r+10,0,7,3);
            }else if(kind==='storm'||kind==='bolt'){
                c.beginPath();c.moveTo(r-9,0);c.lineTo(r+3,-5);c.lineTo(r-1,3);c.lineTo(r+14,-2);c.stroke();
            }else if(kind==='feather'||kind==='gust'){
                c.beginPath();c.moveTo(r,0);c.quadraticCurveTo(r+21,-10,r+11,-30);
                c.quadraticCurveTo(r+13,-13,r,0);c.fill();
            }else if(kind==='claw'){
                for(let j=-1;j<=1;j++)c.fillRect(r-4,j*5,16,2);
            }else{
                c.beginPath();c.moveTo(r-6,0);c.lineTo(r+4,-4);c.lineTo(r+17,0);c.lineTo(r+4,4);c.fill();
            }
            c.fillRect(r+8+20*(1-t),-1,3,3);
        }
        c.restore();
    }
    function lightning(c,x,y,dx,dy,t,color,light,width=2){
        c.beginPath();c.moveTo(x,y);
        for(let i=1;i<12;i++){
            const wave=Math.sin(2.4*i+Math.floor(t*10))*8;
            c.lineTo(x+dx*i/12+wave,y+dy*i/12-wave*.7);
        }
        c.lineTo(x+dx,y+dy);
        c.strokeStyle=color;c.lineWidth=width*3;c.stroke();
        c.strokeStyle=light;c.lineWidth=width;c.stroke();
    }
    function impact(c,style,x,y,size,age){
        if(age<0||age>=620)return;
        const [kind,color,light,count]=style;
        const t=age/620,out=1-(1-t)**3;
        c.save();c.translate(x,y-size*.46);c.scale(size/100,size/100);
        c.globalAlpha=.85*Math.min(1,(1-t)*2);
        const glow=c.createRadialGradient(0,0,3,0,0,76);
        glow.addColorStop(0,light+'77');glow.addColorStop(.5,color+'50');glow.addColorStop(1,color+'00');
        c.fillStyle=glow;c.fillRect(-76,-76,152,152);
        c.lineJoin='round';c.lineWidth=2;
        c.shadowColor=color;c.shadowBlur=6;c.strokeStyle=light;c.fillStyle=color;
        ring(c,0,45,16+64*out,4+11*out);
        switch(kind){
        case 'claw':
            for(let i=-1;i<=1;i++){
                const shift=i*19+26-54*out;
                c.beginPath();c.moveTo(shift+57,-65);
                c.quadraticCurveTo(shift+5,-3,shift-35,58);
                c.quadraticCurveTo(shift-11,1,shift+57,-65);c.fill();c.stroke();
            }
            break;
        case 'crystal':
            for(let i=-2;i<=2;i++){
                const base=i*22,tip=base*1.65,top=44-(106-12*Math.abs(i))*out;
                c.beginPath();c.moveTo(base-11,44);c.lineTo(tip-7,top+21);
                c.lineTo(tip,top);c.lineTo(tip+10,top+14);c.lineTo(base+11,44);
                c.fillStyle='#493685cc';c.fill();c.stroke();
                c.fillStyle=color;c.beginPath();c.moveTo(tip,top);c.lineTo(tip+10,top+14);
                c.lineTo(base+4,44);c.fill();
            }
            break;
        case 'feather':{
            c.translate(0,38);
            const fire=c.createLinearGradient(0,0,0,-95);
            fire.addColorStop(0,'#fffbc3');fire.addColorStop(.42,'#ff9038');fire.addColorStop(1,'#e01b36aa');
            c.fillStyle=fire;
            for(let i=-3;i<=3;i++){
                c.save();c.rotate(i*.38);
                const length=(90+18*(i%2))*out;
                c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-28,-length*.53,4,-length);
                c.quadraticCurveTo(17,-length*.45,0,0);c.fill();c.stroke();c.restore();
            }
            break;
        }
        case 'chain':
            c.rotate(.78);
            for(let i=0;i<4;i++){
                c.rotate(tau/4);
                for(let j=0;j<6;j++)ring(c,18+11*j+32*(1-out),0,8,j%2?3:5);
            }
            c.strokeStyle=color;ring(c,0,0,17,17);
            break;
        case 'gust':
            for(let i=0;i<5;i++){
                c.beginPath();c.lineWidth=4-i*.5;c.strokeStyle=i%2?light:color;
                c.ellipse(0,43-i*18-22*out,29+i*10,9+i,-.19,t*9+i,t*9+i+5);c.stroke();
            }
            break;
        case 'bolt':
            for(let i=-1;i<=1;i++)lightning(c,i*49,-132,12-i*34,166,t+i,color,light);
            break;
        case 'eclipse':
            c.rotate(-t);sigil(c,kind,15+20*out);
            for(let i=0;i<6;i++){
                c.rotate(tau/6);c.beginPath();c.arc(34,0,32,0,1.65);c.stroke();
            }
            break;
        case 'seal':
            c.translate(0,-45*(1-out));c.rotate(-.12);
            c.fillStyle='#075443a6';c.fillRect(-37,-37,74,74);
            sigil(c,kind,37);break;
        case 'storm':
            c.rotate(t*2);
            for(let i=0;i<3;i++){
                c.rotate(tau/3);lightning(c,83,0,-79,0,t+i,color,light);
            }
            ring(c,0,0,32+18*out,32+18*out);
            break;
        case 'rift':
            c.rotate(.35);c.scale(.76,1.26);sigil(c,kind,19+16*out);
            for(let i=0;i<2;i++){
                c.rotate(Math.PI);lightning(c,0,-26,13,-25,t,color,light);
            }
            break;
        }
        c.restore();
        c.save();c.translate(x,y-size*.46);c.scale(size/100,size/100);
        c.globalAlpha=1-t;c.fillStyle=light;
        for(let i=0;i<count*3;i++){
            c.rotate(2.4);
            const r=12+out*(34+i%5*10);
            c.fillRect(r,-1,3+i%6,2);
        }
        c.restore();
    }
    // Briefly connect the release point to the hit, then leave only the impact.
    function cast(c,style,x,y,tx,ty,size,age){
        if(age<0||age>=245)return;
        const [kind,color,light]=style;
        const t=age/245,length=Math.hypot(tx-x,ty-y);
        c.save();c.translate(x,y);c.rotate(Math.atan2(ty-y,tx-x));
        c.globalAlpha=(1-t*t)*.84;
        c.shadowColor=color;c.shadowBlur=8;
        if(kind==='storm'||kind==='bolt'){
            lightning(c,0,0,length,0,t,color,light);
        }else{
            for(let i=-1;i<=1;i++){
                const bend=i*size*.3*Math.sin(t*3+.3);
                c.beginPath();c.moveTo(0,0);
                c.bezierCurveTo(length*.33,bend,length*.66,-bend*1.4,length,0);
                c.lineWidth=i?2:6;c.strokeStyle=color;c.stroke();
                c.strokeStyle=light;c.lineWidth=1.3;c.stroke();
            }
        }
        c.restore();
    }
    const omens={
        claw:'山君嘯林',crystal:'地脈震鳴',feather:'焚羽燎天',chain:'幽冥鎖魂',gust:'扶搖九萬里',
        bolt:'萬劫雷降',eclipse:'群星失色',seal:'仙庭敕令',storm:'九霄雷動',rift:'混沌初開'
    };
    function ease(t){
        t=Math.max(0,Math.min(1,t));
        return t*t*(3-2*t);
    }
    // Draw behind the live monster. All timings come from the paused ATB clock.
    function entranceZoom(t){
        return 1+(1-ease((t-.76)/.24))*(.04+.16*ease(t/.31)+.04*t);
    }
    function entrance(c,intro,ms,w,h){
        const [kind,color,light]=styles[intro.id],t=ms/intro.duration;
        const tall=w<h*1.1,weight=1-ease((t-.76)/.24),push=ease(t/.31);
        const size=Math.min(h*(tall?.42:.61),w*(tall?.63:.34))*(.75+.25*push+.05*t);
        const x=w*(tall?.5:.721)+size*.25*(1-push),y=h*(tall?.83:.52+size/h*.5);
        // Keep gradient opacity in the stops during the pullback.
        const fade=(hex,alpha)=>hex+Math.round(weight*alpha).toString(16).padStart(2,'0');
        c.save();
        const shade=c.createLinearGradient(0,0,tall?0:w,tall?h:0);
        shade.addColorStop(0,fade('#07101b',245));shade.addColorStop(.35,fade('#091020',201));
        shade.addColorStop(.78,fade('#060d1d',101));shade.addColorStop(1,fade('#050818',201));
        c.fillStyle=shade;c.fillRect(0,0,w,h);
        c.save();c.translate(x,y);c.scale(size/100,size/100);
        const halo=c.createRadialGradient(0,-50,4,0,-50,87);
        halo.addColorStop(0,fade(light,219));halo.addColorStop(.54,fade(color,136));halo.addColorStop(1,color+'00');
        c.fillStyle=halo;c.fillRect(-87,-137,174,174);
        c.globalAlpha=weight;
        c.fillStyle='#08081a99';c.beginPath();c.ellipse(0,1,51,6,0,0,tau);c.fill();
        for(let i=0;i<3;i++){
            const f=(t*2+i/3)%1;
            c.globalAlpha=weight*(1-f)*.9;c.strokeStyle=i?color:light;c.lineWidth=1.2;
            ring(c,0,0,35+96*f,6+15*f);
        }
        c.translate(0,-50);c.globalAlpha=weight*.87;
        c.strokeStyle=light;c.fillStyle=color;c.lineWidth=.8;
        if(kind==='rift'){
            // A narrow split opens behind the dragon, with a bright fractured edge.
            c.beginPath();c.moveTo(-16,-78);c.lineTo(16,-32);c.lineTo(6,-17);
            c.lineTo(20,2);c.lineTo(4,20);c.lineTo(12,45);
            c.lineTo(-24,9);c.lineTo(-13,-6);c.lineTo(-27,-38);c.closePath();
            c.fillStyle='#150c31';c.fill();c.stroke();
        }else sigil(c,kind,55+2*Math.sin(t*12));
        const bolts=kind==='bolt'||kind==='storm';
        for(let i=0;i<(bolts?5:24);i++){
            const f=(i*.618+t*(.62+i%4*.12))%1,a=i*2.4+t*.8;
            c.save();c.globalAlpha=weight*Math.sin(f*Math.PI);
            c.fillStyle=i%3?color:light;
            if(kind==='gust'||kind==='eclipse'){
                const r=kind==='gust'?76:61+i%4*7;
                c.rotate(kind==='gust'?-.22:.32);
                c.beginPath();c.ellipse(0,kind==='gust'?56-115*f:0,r,r*.29,0,a,a+.24+i%3*.13);c.stroke();
                c.fillRect(Math.cos(a)*r,Math.sin(a)*r*.29+(kind==='gust'?56-115*f:0),2,2);
            }else if(kind==='chain'){
                c.rotate(Math.floor(i/6)*tau/4+.5+Math.sin(t*6)*.09);
                ring(c,48+(i%6)*9,0,6,i%2?1.4:3);
            }else if(bolts){
                const dx=(i-2)*42,seed=t*.8+i*.73;
                c.lineJoin='round';
                if(kind==='bolt'){
                    lightning(c,dx,-98,-dx*.36,145,seed,color,light,.76);
                    lightning(c,dx*.85,-36,i%2?24:-24,56,seed,color,light,.3);
                }else{
                    c.rotate(i*tau/5+t*.52);
                    lightning(c,23,0,76,0,seed,color,light,.95);
                    lightning(c,58,0,26,-24,seed,color,light,.35);
                }
            }else{
                c.translate(Math.cos(a)*(45+f*50),Math.sin(a)*(45+f*45));
                c.rotate(a+t);
                if(kind==='seal')sigil(c,kind,3+f*2);
                else if(kind==='rift'){
                    c.rotate(a);c.beginPath();c.moveTo(-3,-8);c.lineTo(3,-1);
                    c.lineTo(-1,5);c.lineTo(-2,0);c.closePath();
                    c.fillStyle='#240d45';c.fill();c.stroke();
                }
                else if(kind==='claw'){
                    for(let j=-1;j<=1;j++){
                        c.beginPath();c.moveTo(0,j*2.5);c.quadraticCurveTo(9,j*2.5,8+13*f,6+j*2.5);
                        c.quadraticCurveTo(10,j*2.5+2,0,j*2.5);c.fill();
                    }
                }else if(kind==='crystal'){
                    c.beginPath();c.moveTo(-2,0);c.lineTo(0,-9);c.lineTo(2,0);c.lineTo(0,5);c.closePath();c.fill();
                }else{
                    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(11,-5,10,-16);
                    c.quadraticCurveTo(2,-11,0,0);c.fill();
                }
            }
            c.restore();
        }
        c.restore();
        const pose={x,y,size,weight,zoom:entranceZoom(t)};
        if(intro.warmup){c.restore();return pose;}
        const font=Math.min(tall?w*.139:w*.079,h*(tall?.092:.19),88);
        const ratio=c.getTransform().a;
        let title=titles.get(intro);
        if(!title||title.font!==font||title.ratio!==ratio){
            const region=root.PixelBattleBackgrounds.regions[root.PixelMonsterArt.get(intro.id)?.groupId];
            title={font,ratio,region};
            titles.set(intro,title);
        }
        // Leave the first canvas upload alone. The title is transparent until 240 ms.
        if(ms>=65&&t<.1&&!title.started&&root.Worker&&root.OffscreenCanvas){
            title.started=true;
            try{
                const worker=new Worker('js/pixel-boss-vfx.js?v=title1');
                worker.onmessage=({data})=>{
                    if(titles.get(intro)===title&&!title.image)Object.assign(title,data);
                    else data.image.close();
                };
                worker.onerror=e=>{e.preventDefault();worker.terminate();};
                worker.postMessage({id:intro.id,name:intro.name,font,ratio,region:title.region});
            }catch{/* The first visible frame renders it locally. */}
        }
        if(t<.1){c.restore();return pose;}
        if(!title.image)Object.assign(title,makeTitle(intro,font,ratio,title.region));
        const reveal=ease((t-.1)/.2);
        const cx=w*(tall?.5:.278)-font*.5*(1-reveal),cy=h*(tall?.22:.49);
        c.globalAlpha=weight*reveal;
        c.drawImage(title.image,cx-title.w/2,cy-title.h/2,title.w,title.h);
        c.restore();
        return pose;
    }
    const titles=new WeakMap();
    function makeTitle(intro,font,ratio,region){
        const [kind,color,light]=styles[intro.id];
        const image=root.document?document.createElement('canvas'):new OffscreenCanvas(1,1);
        image.width=Math.ceil(font*5*ratio);image.height=Math.ceil((font*2.5+18)*ratio);
        const c=image.getContext('2d',{willReadFrequently:true});
        c.translate(image.width/2,image.height/2);c.scale(ratio,ratio);
        c.textAlign='center';c.textBaseline='middle';
        c.fillStyle=light;c.font='bold '+Math.max(12,font*.31)+'px system-ui';
        c.fillText(region||'區域魔尊',0,-font);
        c.strokeStyle=color;c.lineWidth=1.5;
        for(const side of [-1,1]){
            c.beginPath();c.moveTo(side*font*.92,-font);c.lineTo(side*font*1.94,-font);c.stroke();
            c.fillRect(side*font*1.94-2,-font-2,4,4);
        }
        c.font='900 '+font+'px "Noto Serif TC","PMingLiU",serif';
        c.lineJoin='round';c.strokeStyle='#0a0b19';c.lineWidth=Math.max(3,font*.1);
        c.strokeText(intro.name,0,0,font*4.65);
        const gold=c.createLinearGradient(0,-font*.5,0,font*.5);
        gold.addColorStop(0,'#fffcde');gold.addColorStop(.6,'#ffe5a1');gold.addColorStop(1,'#da9547');
        c.fillStyle=gold;c.fillText(intro.name,0,0,font*4.65);
        c.fillStyle=light;c.font='bold '+Math.max(13,font*.35)+'px system-ui';
        const caption=[...omens[kind]].join(' ');
        c.lineWidth=3;c.strokeText(caption,0,font*.98);c.fillText(caption,0,font*.98);
        return {image,font,ratio,w:image.width/ratio,h:image.height/ratio};
    }
    // Freeze the actual recoil cell once. Keep displacement deterministic and
    // independent of the random stream used for loot and damage.
    function dissolve(c,scene,id,x,y,size,ms){
        if(ms>=545)return true;
        if(!scene.recoil){
            const cell=document.createElement('canvas');
            cell.width=cell.height=512;
            const ink=cell.getContext('2d');ink.scale(2,2);
            if(!(scene.awakened&&root.PixelBattleMotion.sprite(ink,id+'-awakened',3,128,228,182))
                &&!root.PixelBattleMotion.sprite(ink,id,3,128,228,182))return false;
            scene.recoil=cell;
        }
        const t=(ms-125)/420,kind=scene.style[0];
        const swirl=kind==='rift'||kind==='eclipse'||kind==='gust';
        c.save();c.translate(x,y);c.scale(size/182,size/182);
        for(let row=0;row<15;row++)for(let col=0;col<16;col++){
            const u=col*16,v=row*16,seed=(col*37+row*61)%101/101;
            const f=ease((t-seed*.34)/.66),angle=seed*tau+f*2;
            const dx=swirl?Math.sin(angle)*96:(u-120)*.57+Math.sin(angle)*35;
            const dy=kind==='crystal'?f*125-63:kind==='feather'?-145:-42-seed*78;
            const side=16*(1-f*.86);
            c.drawImage(scene.recoil,u*2,v*2,32,32,u-128+dx*f,v-228+dy*f,side,side);
        }
        c.restore();
        return true;
    }
    function drops(rewards){
        const grades=root.EquipmentRaritySystem;
        const threshold=grades.getGrade('rare').rank;
        return (rewards||[]).map(reward=>{
            const {type,item}=reward;
            const grade=type==='equipment'?grades.getGrade(reward.rarity||item?.rarity):null;
            const path=type==='card'?root.ItemCardUI?.cardArtImage(item):
                type==='equipment'||type==='consumable'?root.PixelUIArt.itemPath(item):'';
            const src=root.PixelUIArt.imageURL(path);
            const icon=src?new Image():null;
            if(icon)icon.src=src;
            const glyph=({shards:'晶',petEgg:'卵',companion:'伴',card:'卡',essence:'元',equipment:'器',consumable:'丹'})[type]||'寶';
            const currency=type==='gold'||type==='exp';
            const beam=grade?.rank>=threshold;
            const set=beam&&root.PixelRegalia?.setName(item);
            return {type,icon,glyph,name:reward.name||item?.name||'戰利品',amount:reward.amount||1,
                color:grade?.color||(type==='gold'?'#ffce66':'#7cdfe7'),rank:grade?.rank??(currency?-2:-1),
                label:grade?.label,beam,set,accent:set&&root.PixelRegalia.accent(item),
                stats:beam?root.ItemCardUI.equipmentStats(item):[]};
        }).sort((a,b)=>b.rank-a.rank);
    }
    function token(c,drop,r){
        c.save();c.scale(r/16,r/16);
        if(drop.type==='exp'){
            c.fillStyle='#337276';c.fillRect(-11,-9,22,18);
            c.fillStyle='#fff3be';c.fillRect(-8,-8,16,14);
            c.fillStyle='#854c27';c.fillRect(-5,-5,10,2);c.fillRect(-5,-1,8,2);c.fillRect(-5,3,5,1);
            c.fillStyle='#eba851';for(const x of [-11,8])c.fillRect(x,-11,3,21);
        }else if(drop.type==='gold'||drop.type==='shards'){
            for(const j of [-1,1,0]){
                c.save();c.translate(j*4,2);c.rotate(j*.65);
                const gold=drop.type==='gold';
                c.fillStyle=gold?'#db8126':'#4089de';c.strokeStyle=gold?'#ffdd69':'#68ebff';c.lineWidth=1;
                c.beginPath();c.moveTo(0,-14);c.lineTo(5,-6);c.lineTo(3,6);c.lineTo(-4,5);c.lineTo(-5,-6);c.closePath();c.fill();c.stroke();
                c.fillStyle=gold?'#ffef92':'#a2faff';c.beginPath();c.moveTo(0,-13);c.lineTo(-4,-6);c.lineTo(0,5);c.closePath();c.fill();
                c.restore();
            }
        }else{
            c.fillStyle='#fff5d3';c.font='bold 16px serif';c.fillText(drop.glyph,0,0);
        }
        c.restore();
    }
    function reveal(c,drop,w,h,ms){
        const enter=ease(ms/270),turn=ease(ms/660);
        const scale=Math.min(1.35,(w-16)/440,(h-12)/204);
        c.save();
        c.globalAlpha=enter;c.fillStyle='#030916b8';c.fillRect(0,0,w,h);
        c.translate(w/2,h/2+12*(1-enter));c.scale(scale,scale);
        c.fillStyle='#081727fa';c.fillRect(-220,-102,440,204);
        c.lineWidth=2;c.strokeStyle=drop.color;c.strokeRect(-219,-101,438,202);
        c.lineWidth=1;c.strokeStyle='#ecc58299';c.strokeRect(-214,-96,428,192);
        c.save();c.translate(-116,0);
        const tint=drop.accent||drop.color;
        const halo=c.createRadialGradient(0,0,8,0,0,95);
        halo.addColorStop(0,tint+'aa');halo.addColorStop(1,tint+'00');
        c.fillStyle=halo;c.fillRect(-95,-95,190,190);
        c.strokeStyle=tint;ring(c,0,0,74,74);ring(c,0,0,79,79);
        c.save();c.rotate(ms*.00034);
        for(let i=0;i<12;i++){
            c.rotate(tau/12);c.fillStyle=i%3?tint:'#fff3c7';
            c.beginPath();c.moveTo(0,-71);c.lineTo(3,-77);c.lineTo(0,i%3?-82:-90);c.lineTo(-3,-77);c.fill();
        }
        c.restore();
        c.rotate((turn-1)*tau);
        const radius=30+36*turn;
        if(drop.icon?.naturalWidth){
            const factor=2*radius/Math.max(drop.icon.naturalWidth,drop.icon.naturalHeight);
            const iw=drop.icon.naturalWidth*factor,ih=drop.icon.naturalHeight*factor;
            c.drawImage(drop.icon,-iw/2,-ih/2,iw,ih);
        }else token(c,drop,radius);
        c.restore();
        c.textAlign='left';c.textBaseline='middle';
        c.globalAlpha=ease((ms-120)/220);
        c.font='bold 17px system-ui';c.fillStyle=drop.color;c.fillText(drop.label,-14,-72);
        if(drop.set){
            c.save();c.translate(79,-72);c.strokeStyle=tint;c.rotate(tau/8);
            c.strokeRect(-12,-12,24,24);c.rotate(-tau/8);
            c.fillStyle=tint;c.textAlign='center';c.font='bold 15px serif';c.fillText(drop.set[0],0,0);
            c.restore();c.fillStyle=tint;c.fillText(drop.set,101,-72,99);
        }
        c.globalAlpha=ease((ms-280)/220);c.fillStyle='#fff1c2';
        c.font='bold 23px system-ui';c.fillText(drop.name,-15,-39,214);
        c.fillStyle='#efd08f66';c.fillRect(-15,-21,213,1);
        c.font='bold 16px system-ui';
        drop.stats.forEach((row,i)=>{
            const progress=ease((ms-520-i*165)/200);
            const y=-4+24*i+7*(1-progress);
            c.globalAlpha=progress;c.textAlign='left';c.fillStyle='#d9e8ed';c.fillText(row.label,-14,y,118);
            c.textAlign='right';c.fillStyle='#9effd9';c.fillText(row.value,197,y,88);
        });
        c.restore();
    }
    function landing(c,items,origin,size,w,h,ms){
        const count=Math.min(items.length,w<560?3:5);
        const unit=Math.min(65,h*.165,w*.48/count),gap=unit*1.16;
        const center=Math.min(w*(h<275?.60:.70),w-12-(count-1)*gap/2-unit*.6);
        const floor=Math.min(h*.76,h-54);
        c.save();c.textAlign='center';c.textBaseline='middle';
        for(let i=0;i<count;i++){
            const drop=items[i],t=(ms-640-i*60)/460;
            if(t<0)continue;
            const p=Math.min(1,t),bounce=Math.max(0,Math.min(1,(t-1)*2.7));
            const target=center+(i-(count-1)*.5)*gap;
            const x=origin.x+(target-origin.x)*p;
            const y=origin.y-size*.5+(floor-unit*.48-origin.y+size*.5)*p-
                Math.min(h*.20,size*.65)*4*p*(1-p)-unit*.22*4*bounce*(1-bounce);
            c.save();c.translate(target,floor);
            c.fillStyle='#0816299c';c.beginPath();c.ellipse(0,0,unit*.53,unit*.1,0,0,tau);c.fill();
            if(t>=1){
                const wave=Math.min(1,(t-1)*1.65);
                c.strokeStyle=drop.color;c.lineWidth=2;
                c.globalAlpha=1-wave;ring(c,0,0,unit*(.4+.6*wave),unit*(.06+.14*wave));
                c.globalAlpha=1;ring(c,0,0,unit*.47,unit*.09);
                if(drop.beam){
                    const length=Math.min(floor-6,unit*3.1)*ease((t-1)*3);
                    const beam=c.createLinearGradient(0,0,0,-length);
                    beam.addColorStop(0,drop.color);beam.addColorStop(.55,drop.color+'99');beam.addColorStop(1,drop.color+'00');
                    c.fillStyle=beam;c.fillRect(-unit*.36,-length,unit*.72,length);
                    c.fillRect(-unit*.09,-length,unit*.18,length);
                    c.fillStyle='#fff2bb';
                    for(let j=0;j<9;j++){
                        const f=(t*.44+j*.618)%1;
                        c.fillRect(Math.sin(j*9)*unit*.42,-f*length,2,2);
                    }
                }
            }
            c.restore();
            c.save();c.translate(x,y);c.rotate((1-p)*(i%2?-1:1)*tau);
            const r=unit*(.20+.23*p);
            c.fillStyle='#0d1928ec';c.strokeStyle=drop.color;c.lineWidth=2;
            c.beginPath();c.arc(0,0,r,0,tau);c.fill();c.stroke();
            if(drop.icon?.complete&&drop.icon.naturalWidth){
                const scale=1.75*r/Math.max(drop.icon.naturalWidth,drop.icon.naturalHeight);
                const iw=scale*drop.icon.naturalWidth,ih=scale*drop.icon.naturalHeight;
                c.drawImage(drop.icon,-iw/2,-ih/2,iw,ih);
            }else token(c,drop,r);
            c.restore();
            if(t>=1&&drop.amount>1){
                c.fillStyle='#fff3c8';c.strokeStyle='#091524';c.lineWidth=3;c.font='bold 13px system-ui';
                c.strokeText('×'+drop.amount,x,floor-4,gap-2);c.fillText('×'+drop.amount,x,floor-4,gap-2);
            }
        }
        c.globalAlpha=ease((ms-1170)/190);
        c.font='bold '+Math.min(18,Math.max(12,unit*.31))+'px system-ui';
        const title=(items[0].label?'【'+items[0].label+'】':'')+items[0].name+(items.length>1?' 等 '+items.length+' 件':'');
        const maxWidth=Math.min(w*.55,320);
        c.fillStyle='#081222df';c.fillRect(center-maxWidth*.5,floor+9,maxWidth,28);
        c.fillStyle='#fff1bc';c.fillText(title,center,floor+23,maxWidth-12);
        c.restore();
    }
    function defeat(c,style,items,origin,size,w,h,ms){
        const [kind,color,light,count]=style;
        if(ms>=100&&ms<1160){
            const form=ease((ms-100)/320),burst=ease((ms-420)/650);
            c.save();c.translate(origin.x,origin.y-size*.5);c.scale(size/100,size/100);
            c.globalAlpha=form*(1-burst);
            const r=14+form*6;
            const glow=c.createRadialGradient(0,0,0,0,0,52);
            glow.addColorStop(0,light);glow.addColorStop(.38,color+'cc');glow.addColorStop(1,color+'00');
            c.fillStyle=glow;c.fillRect(-52,-52,104,104);
            c.strokeStyle=light;c.lineWidth=1.2;
            ring(c,0,0,r+burst*76,r+burst*76);
            const edges=[[0,-1.38],[.83,-.42],[.67,.59],[0,1.28],[-.67,.59],[-.83,-.42]];
            for(let j=0;j<edges.length;j++){
                const [x,y]=edges[j],[nx,ny]=edges[(j+1)%edges.length];
                c.save();c.translate((x+nx)*burst*25,(y+ny)*burst*22);
                c.rotate(burst*(j%2?1:-1));
                c.beginPath();c.moveTo(-r*.18,-r*.18);c.lineTo(r*x,r*y);c.lineTo(r*nx,r*ny);c.closePath();
                c.fillStyle=[color,'#273254',color,'#172443',light,'#fffbe6'][j];c.fill();c.stroke();c.restore();
            }
            for(let i=0;i<count+3;i++){
                c.save();c.rotate(i*tau/(count+3)+burst*1.5);
                c.translate(0,-28-burst*46);c.fillStyle=color;
                switch(kind){
                case 'claw':for(let j=-1;j<=1;j++)c.fillRect(j*3,-10,1.4,19);break;
                case 'crystal':c.rotate(.78);c.fillRect(-5,-5,10,10);c.strokeRect(-5,-5,10,10);break;
                case 'feather':c.beginPath();c.moveTo(0,8);c.quadraticCurveTo(12,0,3,-15);c.quadraticCurveTo(-5,1,0,8);c.fill();c.stroke();break;
                case 'chain':ring(c,0,0,4,7);ring(c,0,10,2,6);break;
                case 'gust':c.beginPath();c.arc(0,26,25,-2.2,-.9);c.stroke();break;
                case 'bolt':lightning(c,0,-21,0,43,burst+i,color,light,.65);break;
                case 'eclipse':case 'seal':case 'rift':sigil(c,kind,7);break;
                case 'storm':lightning(c,-15,0,32,2,burst+i,color,light,.65);break;
                }
                c.restore();
            }
            c.restore();
        }
        if(items.length&&ms>=640){
            if(items[0].beam&&ms>=1810){
                // Above combat HUD, below the existing skip button. Canvas is removed on stop.
                if(c.canvas.style.zIndex!=='7')c.canvas.style.zIndex='7';
                reveal(c,items[0],w,h,ms-1810);
            }else landing(c,items,origin,size,w,h,ms);
        }
    }
    if(!root.document&&root.postMessage){
        root.onmessage=({data})=>{
            const title=makeTitle(data,data.font,data.ratio,data.region);
            title.image=title.image.transferToImageBitmap();
            root.postMessage(title,[title.image]);
            root.close();
        };
        return;
    }
    root.PixelBossVfx={styles,charge,cast,impact,entranceZoom,entrance,dissolve,drops,defeat};
})(typeof window==='undefined'?self:window);
