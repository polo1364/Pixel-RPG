(function(root){
'use strict';
const clamp=t=>Math.max(0,Math.min(1,t));
const beats=[0,135,255];
const beasts={
    ember:['drake_hatchling','幼龍 · 小火花','#ff9533'],
    breath:['wyvern','飛龍 · 烈焰噴射','#ff742e'],
    inferno:['elder_dragon','巨龍 · 煉獄火海','#ff613b'],
    nova:['dragon_god','龍神 · 星辰寂滅','#ffdb70'],
    ray:['scout_drone','靈眼傀儡 · 靈光射擊','#70faff'],
    volley:['assault_mech','戰甲傀儡 · 靈彈連射','#7bdeff'],
    cannon:['fortress_golem','仙府守護 · 靈炮轟擊','#ffca58'],
    genesis:['genesis_core','造化核心 · 創世光束','#68ffff'],
    gaze:['void_gazer','虛空靈眼 · 虛空凝視','#ec85ff'],
    ambush:['shadow_stalker','暗影獵手 · 暗影突襲','#bd8aff'],
    wave:['abyss_lord','深淵魔尊 · 深淵波動','#e776ff'],
    collapse:['chaos_singularity','混沌奇點 · 混沌崩塌','#b88aff'],
    barrier:['fortress_golem','仙府守護 · 護盾生成','#67edff'],
    roar:['wyvern','飛龍 · 龍之咆哮','#ffc376'],
    siphon:['shadow_stalker','暗影獵手 · 虛空汲取','#ff79bb'],
    prison:['abyss_lord','深淵魔尊 · 虛空囚籠','#be88ff']
};
const zodiac={
    rat:['鼠影者 · 暴擊提升','#ffde81','子'],
    ox:['鐵甲牛 · 防禦加成','#ffd584','丑'],
    tiger:['虎嘯王 · 破甲','#ff9a49','寅'],
    rabbit:['疾風兔 · 閃避提升','#a2ffec','卯'],
    dragon:['天火龍 · 真實傷害','#ffbf59','辰'],
    snake:['毒牙蛇 · 毒素傷害','#b5ff63','巳'],
    horse:['閃電馬 · 首回必暴','#9edaff','午'],
    sheep:['鋼鐵羊 · 氣血回復','#70ffcb','未'],
    monkey:['狂戰猴 · 隨機增益','#ffbb53','申'],
    rooster:['戰鷹雞 · 命中提升','#ffed8a','酉'],
    dog:['鐵衛犬 · 死亡抵抗','#ffdc8e','戌'],
    pig:['重裝豬 · 靈石加成','#ffcf55','亥'],
    tigerSoul:['虎魄 · 流血','#ff6278','寅','tiger'],
    jadeRabbit:['玉兔寶玉 · 閃避回血','#83ffcc','卯','rabbit'],
    oxTotem:['牛神圖騰 · 眩暈','#ffe47b','丑','ox'],
    dragonStaff:['龍王權杖 · 龍威','#ffe497','辰','dragon']
};
const classes={
    guardian:['護法 · 玄武鎮陣',0,0,[0,175],'#67ffe2','#006779'],
    berserker:['狂戰 · 焚山裂地',1,0,[0,160],'#ff902c','#cc2221'],
    iron:['鐵壁 · 金剛法相',0,2,[0,205],'#ffda65','#c97115'],
    chain:['鏈甲 · 鎖妖天網',1,2,[0,115,240],'#69faff','#1b63ad'],
    shadow:['影殺 · 幽冥分身',2,0,[0,95,190],'#ec9aff','#7222d2'],
    dao:['道法 · 陰陽兩儀',3,0,[0,185],'#a3ffd2','#008078'],
    spirit:['靈智 · 北斗引星',2,2,[0,125,250],'#9acbff','#3645d4'],
    cloud:['雲霄 · 流雲穿月',3,2,[0,145,265],'#c6faff','#478bc5']
};
const refined={moon:'冰 · 月落劍河',wing:'火 · 鳳舞紅蓮',storm:'雷 · 太極天劫',spring:'木 · 一劍春生'};
const sources={moon:'frost',wing:'lotus',storm:'seal',spring:'blossom'};
const smoothStep=t=>clamp(t)**2*(3-2*clamp(t));
const arts={
    frost:['冰 · 太陰劍陣','#63deff','#214dac'],
    lotus:['火 · 紅蓮業火','#ffc04d','#e33319'],
    seal:['雷 · 九霄敕雷','#d3acff','#6230d7'],
    blossom:['木 · 桃花劍雨','#91ffd3','#087e77']
};
// One focal shape per skill. The last part of the loop is deliberately quiet.
function beastArt(c,key,age,sx,sy,bx,by,color,aura,seal,defenseDown){
    const pi=Math.PI,step=smoothStep;
    const t=age/1000,fly=step((age+320)/320),out=1-step((age-235)/440);
    const pulse=age<0?0:1-step(age/165);
    const x=360,y=132;
    const support=['barrier','prison','roar'].includes(key);
    const shade=['nova','ember','inferno','breath','roar'].includes(key)?'#be471d':
        ['ray','volley','genesis','barrier','cannon'].includes(key)?'#17528b':'#582691';
    const silk=c.createLinearGradient(sx,sy,x,y);
    silk.addColorStop(0,color+'22');silk.addColorStop(.52,color);silk.addColorStop(1,'#fff6ce');
    function line(col,w){
        c.strokeStyle=col;c.lineWidth=w;c.stroke();
    }
    function thread(w=1){
        line(color+'56',w+4);line(color,w+1.4);line('#fffbdc',w);
    }
    function star(a,b,r){
        c.save();c.translate(a,b);c.scale(r,r);
        c.fillStyle='#fffde5';c.fill(new Path2D('M0 -1 Q.04 -.06 .69 0 Q.04 .06 0 1 Q-.04 .06 -.69 0 Q-.04 -.06 0 -1'));
        c.restore();
    }
    function arc(a,b,r,h,angle,start,end,w){
        c.beginPath();c.ellipse(a,b,r,h,angle,start,end);thread(w);
    }
    function trail(u,v,bend,width,paint=silk){
        if(u<=v)return;
        c.beginPath();
        for(const dir of [1,-1])for(let j=0;j<=32;j++){
            const q=dir===1?j/32:1-j/32,f=v+(u-v)*q;
            c.lineTo(sx+(x-sx)*f,sy+(y-sy)*f+bend*Math.sin(f*pi)+dir*width*Math.sin(q*pi)*q);
        }
        c.fillStyle=paint;c.fill();
    }
    const load=step((age+630)/240)*(1-step((age+295)/300));
    if(load>0){
        c.save();c.globalAlpha*=load;
        aura(sx,sy,17);
        for(let j=0;j<2;j++){
            const a=t*5+j*pi,r=12+19*(1-fly);
            arc(sx,sy,r,r*.66,-.5,a,a+2,.7);
        }
        c.restore();
    }
    if(age< -360)return;
    c.globalAlpha*=out;
    // A narrow light follows the path before impact.
    function bolt(u,bend,r){
        if(u<=0||u>=1)return;
        trail(u,Math.max(0,u-.72),bend,r*.47);
        const a=sx+(x-sx)*u,b=sy+(y-sy)*u+bend*Math.sin(u*pi);
        aura(a,b,r);star(a,b,r*.76);
    }
    if(key==='ember'||key==='volley'||key==='cannon'){
        const count=key==='volley'?3:1;
        for(let i=0;i<count;i++){
            const a=age-i*122;
            bolt(clamp((a+320)/320),count===3?(i-1)*42:key==='cannon'?-98:-36,key==='cannon'?21:13);
            if(a<0||a>340)continue;
            const f=Math.sqrt(a/340);
            c.save();c.globalAlpha*=1-f*f;
            if(key==='cannon'){
                arc(x,174,f*83,f*18,0,0,pi*2,1.2);
                for(let j=-2;j<=2;j++){
                    c.beginPath();c.moveTo(x+j*12,171);c.lineTo(x+j*28*f,168-f*(81-27*Math.abs(j)));thread(1.6);
                }
            }else{
                const rot=i*1.3-.53;
                arc(x,y,8+f*28,6+f*18,rot,-2.4,1.9,1);
                star(x,y,22*(1-f));
            }
            c.restore();
        }
    }else if(key==='nova'){
        bolt(fly,-78,12);
        c.save();c.globalAlpha*=fly;
        // A seven-star constellation converges on a single falling spear.
        const stars=[[-89,54],[-56,36],[-32,50],[0,38],[27,22],[72,31],[61,57]];
        c.beginPath();for(const [dx,b] of stars)c.lineTo(x+dx,b);line('#ffe9a9ba',1);
        for(const [dx,b] of stars){aura(x+dx,b,7);star(x+dx,b,dx?7:15)}
        const drop=step((age+145)/145);
        c.translate(x,38);
        const g=c.createLinearGradient(0,0,0,107);
        g.addColorStop(0,'#fff49b00');g.addColorStop(.8,'#ffd040');g.addColorStop(1,'#fffbed');
        c.scale(1,drop);
        c.fillStyle=g;c.fill(new Path2D('M-13 0 L-4 80 L0 111 L5 80 L13 0 Z'));
        c.beginPath();c.moveTo(0,0);c.lineTo(0,108);thread(2);
        for(const d of [-1,1]){
            c.beginPath();c.moveTo(d*38,14);c.quadraticCurveTo(d*39,63,0,109);line('#ffeaba',1.1);
        }
        c.restore();
    }else if(key==='breath'||key==='inferno'){
        if(key==='breath'){
            c.save();c.globalAlpha*=fly;
            for(let j=0;j<3;j++){
                const w=[23,14,6][j],paint=['#ed451aab','#ff9e21','#fff6ac'][j];
                c.beginPath();
                for(const d of [1,-1])for(let i=0;i<=54;i++){
                    const f=(d===1?i:54-i)/54,u=f*fly;
                    const flutter=1+.22*Math.sin(17*f-24*t+j);
                    c.lineTo(sx+(x+27-sx)*u,sy+(y-sy)*u+7*Math.sin(10*u-17*t)*u+d*w*flutter*f*(1-f**6));
                }
                c.fillStyle=paint;c.fill();
            }
            c.restore();
        }else{
            bolt(fly,-29,16);
            c.save();c.globalAlpha*=step((age+65)/155);
            arc(x,176,76,13,0,0,2*pi,1);
            for(let j=-3;j<=3;j++){
                const h=(.42+.13*Math.abs(j))*(.87+.16*Math.sin(t*17+j*4));
                c.save();c.translate(x+j*20,178);c.rotate(j*.12);c.scale(1,h);
                const g=c.createLinearGradient(0,0,0,-91);
                g.addColorStop(0,'#ffeb78');g.addColorStop(.43,'#ff781b');g.addColorStop(1,'#f5202940');
                c.fillStyle=g;c.fill(new Path2D('M-13 0 C-28 -40 12 -48 -3 -97 C33 -51 -5 -36 11 -13 L18 -32 Q23 -9 9 0 Z'));
                c.fillStyle='#fff7ab';c.fill(new Path2D('M-7 0 Q-12 -23 5 -44 Q0 -16 8 0Z'));c.restore();
            }
            c.restore();
        }
    }else if(key==='genesis'||key==='ray'){
        const major=key==='genesis';
        c.save();c.globalAlpha*=fly;
        c.translate(sx,sy);c.rotate(Math.atan2(y-sy,x-sx));
        const length=Math.hypot(x-sx,y-sy)*fly;
        if(major){
            c.save();c.translate(53,0);c.scale(.38,1);
            seal(0,0,51,1,6);c.restore();
            for(const d of [-1,1]){
                c.beginPath();c.moveTo(0,0);c.bezierCurveTo(31,d*35,58,d*12,length,0);line('#afffff',1.3);
            }
        }
        c.beginPath();c.moveTo(0,0);c.lineTo(length,0);thread(major?5+4*pulse:1.5);
        c.restore();
        if(!major)for(let j=0;j<4;j++)arc(x,y,30-11*fly,30-11*fly,0,j*pi/2+.2,j*pi/2+1,.7);
    }else if(key==='barrier'){
        c.globalAlpha*=step((age+345)/450);
        const r=61+3*Math.sin(t*7);
        c.translate(bx,by-49);
        const g=c.createRadialGradient(0,0,23,0,0,r);
        g.addColorStop(0,'#60e8ff00');g.addColorStop(1,'#58eaff70');
        c.beginPath();c.arc(0,0,r,0,pi*2);c.fillStyle=g;c.fill();thread(1);
        for(let j=0;j<6;j++){
            const a=j*pi/3+t*.72;
            arc(0,0,r+5,r+5,0,a,a+.7,.6);
            star(Math.cos(a)*r,Math.sin(a)*r,6);
        }
    }else if(key==='gaze'||key==='collapse'){
        bolt(fly,-48,12);
        c.save();c.globalAlpha*=fly;
        if(key==='gaze'){
            c.translate(x,65);c.scale(1,fly*out);
            c.beginPath();c.moveTo(-52,0);c.quadraticCurveTo(0,-41,52,0);c.quadraticCurveTo(0,41,-52,0);
            c.fillStyle='#23133c';c.fill();thread(1);
            aura(0,0,19);c.fillStyle='#300e38';c.fill(new Path2D('M0 -13 Q8 0 0 13 Q-8 0 0 -13'));
            star(5,-5,4);
        }else{
            const r=32*fly*(1-step((age-120)/320));
            c.translate(x,y);c.rotate(-.38);c.scale(r/32,r/32);
            c.beginPath();c.arc(0,0,32,0,2*pi);c.fillStyle='#0b061e';c.fill();thread(1.6);
            for(let j=0;j<3;j++){
                const a=t*7+j*pi*2/3;
                c.beginPath();
                for(let k=0;k<52;k++){
                    const d=33+k*k*.021;
                    c.lineTo(d*Math.cos(a+k*.052),d*Math.sin(a+k*.052));
                }
                line(j===0?'#fff6cc':color,1.5);
            }
            arc(0,0,71,11,0,0,pi,2);star(-61,6,9);
        }
        c.restore();
    }else if(key==='prison'){
        bolt(fly,-22,10);
        c.save();c.globalAlpha*=fly;
        for(const b of [78,178])arc(x,b,65,14,0,0,2*pi,1);
        for(let j=0;j<6;j++){
            const a=j*pi/3+t*.85,p=x+65*Math.cos(a),b=78+14*Math.sin(a);
            c.beginPath();c.moveTo(p,b);c.lineTo(p,b+100*fly);line(color,1.4);
            star(p,b,5);
            if(Math.sin(a)>0){
                c.fillStyle='#361642';c.fillRect(p-7,b-11,14,22);c.strokeStyle='#ffe39f';c.strokeRect(p-7,b-11,14,22);
                c.fillStyle='#fff0ae';c.font='12px serif';c.textAlign='center';c.fillText('封',p,b+4);
            }
        }
        c.restore();
    }else if(key==='ambush'){
        if(age<0)trail(fly,0,12,8);
        else for(let j=-1;j<=1;j++){
            c.save();c.translate(x+j*14,y);c.rotate(.57);
            c.fillStyle=color;c.fill(new Path2D('M0 -59 Q-21 0 0 61 Q-9 0 0 -59'));
            c.beginPath();c.moveTo(0,-59);c.quadraticCurveTo(-21,0,0,61);thread(.7);c.restore();
        }
    }else{
        for(let j=0;j<3;j++){
            const u=clamp((age+330-j*125)/505);
            if(!u||u===1)continue;
            c.save();c.globalAlpha*=Math.sin(pi*u);
            if(key==='siphon'){
                const f=1-u,bend=(j-1)*49;
                trail(Math.min(1,f+.47),f,bend,5);
                aura(sx+(x-sx)*f,sy+(y-sy)*f+bend*Math.sin(pi*f),11);
            }else{
                const a=sx+(x-sx)*u,b=sy+(y-sy)*u;
                if(key==='wave')arc(a,b,15+u*10,24+u*48,.48,-2,3.6,1.6);
                else arc(a,b,15+u*13,22+u*46,0,-1.63,1.63,1.5);
            }
            c.restore();
        }
        if(key==='roar'&&age>0){
            c.fillStyle='#492730';c.fillRect(342,48,36,23);
            c.strokeStyle=color;c.lineWidth=1;c.strokeRect(342,48,36,23);
            c.fillStyle='#ffdc8c';c.font='bold 15px serif';c.fillText(defenseDown?'防↓':'攻↓',346,65);
        }
    }
    if(support||age<0)return;
    if(pulse>0){aura(x,y,24*pulse);star(x,y,32*pulse)}
    for(let j=0;j<8;j++){
        const f=clamp(age/(330+28*j)),a=j*2.4,d=(44+j%3*17)*Math.sqrt(f);
        c.save();c.translate(x+d*Math.cos(a),y+.72*d*Math.sin(a)+19*f*f);c.rotate(a);
        c.scale(1-f,1-f);c.fillStyle=j%2?color:shade;
        c.fill(new Path2D('M-7 0 L0 -2 L5 0 L0 2Z'));c.fillStyle='#fff3bc';c.fillRect(-3,-.5,7,1);c.restore();
    }
}

function petArt(c,key,age,sx,sy,bx,by,color,defenseDown=false){
    const pi=Math.PI,t=(age+790)/1700;
    function aura(x,y,r,col=color){
        const g=c.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,'#fffbe9');g.addColorStop(.22,col);g.addColorStop(1,col+'00');
        c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
    }
    function seal(x,y,r,flat,n=8){
        c.save();c.translate(x,y);c.scale(1,flat);c.rotate(t*pi*2);
        for(const k of [1,.85]){
            c.beginPath();c.arc(0,0,r*k,0,2*pi);c.lineWidth=1.3;c.strokeStyle=k===1?color:'#fffac2';c.stroke();
        }
        c.beginPath();
        for(let j=0;j<n;j++){
            c.rotate(2*pi/n);c.moveTo(0,r);c.lineTo(.6*r,0);c.lineTo(0,-r);
            c.fillStyle='#fff1a0';c.fillRect(-1.5,r*.92-1.5,3,3);
        }
        c.strokeStyle=color+'bc';c.lineWidth=.8;c.stroke();c.restore();
    }
    beastArt(c,key,age,sx,sy,bx,by,color,aura,seal,defenseDown);
}
function zodiacArt(c,key,ms,x,y,origin){
    const [,color,glyph]=zodiac[key];
    const pi=Math.PI,t=ms/1700,age=ms-760;
    const u=smoothStep((age+363)/363),bloom=smoothStep((age+115)/240),hit=age<0?0:1-smoothStep(age/210);
    function line(w=1,col=color){
        c.strokeStyle=col+'55';c.lineWidth=w+4;c.stroke();
        c.strokeStyle=col;c.lineWidth=w+1.3;c.stroke();
        c.strokeStyle='#fffce1';c.lineWidth=w;c.stroke();
    }
    function light(a,b,r){
        if(!r)return;
        const g=c.createRadialGradient(a,b,0,a,b,r);
        g.addColorStop(0,'#fffde9');g.addColorStop(.24,color);g.addColorStop(1,color+'00');
        c.fillStyle=g;c.fillRect(a-r,b-r,r*2,r*2);
    }
    function star(a,b,r){
        c.save();c.translate(a,b);c.scale(r,r);
        c.fillStyle='#fffbe0';c.fill(new Path2D('M0 -1 Q.08 -.1 .78 0 Q.08 .1 0 1 Q-.08 .1 -.78 0 Q-.08 -.1 0 -1'));
        c.restore();
    }
    function ring(a,b,r,h,rot=0,start=0,end=pi*2,w=.8){
        c.beginPath();c.ellipse(a,b,r,h,rot,start,end);line(w);
    }
    function stamp(a,b,text){
        c.save();c.translate(a,b);c.rotate(pi/4);
        c.fillStyle='#2a1736ed';c.fillRect(-12,-12,24,24);
        c.strokeStyle=color;c.lineWidth=1.35;c.strokeRect(-12,-12,24,24);
        c.rotate(-pi/4);c.fillStyle='#fff2bb';c.textAlign='center';c.font='bold 16px serif';c.fillText(text,0,5);c.restore();
    }
    // Use a single earthly-branch seal to identify the source.
    const {x:sourceX,y:sy}=origin;
    if(!origin.live)stamp(sourceX,sy+2*Math.sin(2*pi*t),glyph);
    if(u>0&&age<230){
        c.save();c.globalAlpha*=1-smoothStep(age/230);
        const pos=f=>[sourceX+(x-sourceX)*f,sy+(y-sy)*f-54*Math.sin(pi*f)];
        c.beginPath();
        for(let i=0;i<=24;i++)c.lineTo(...pos(u*i/24));
        line(.75);light(...pos(u),10);c.restore();
    }
    c.globalAlpha*=bloom;
    c.translate(x,y);
    if(key==='ox'||key==='dog'){
        const guard=key==='dog';
        c.save();c.scale(.8+.2*bloom,.8+.2*bloom);
        const shape=guard?'M0 -65 Q29 -43 59 -44 Q58 32 0 61 Q-58 32 -59 -44 Q-29 -43 0 -65Z':
            'M0 -66 L51 -37 L51 29 L0 57 L-51 29 L-51 -37Z';
        const shield=new Path2D(shape);
        const g=c.createLinearGradient(0,-60,0,60);
        g.addColorStop(0,'#ffe49566');g.addColorStop(.52,'#ffe49505');g.addColorStop(1,'#ffad365e');
        c.fillStyle=g;c.fill(shield);c.strokeStyle='#fff5c2';c.lineWidth=1.9;c.stroke(shield);
        c.scale(.9,.9);c.strokeStyle=color;c.lineWidth=.85;c.stroke(shield);c.restore();
        if(guard){stamp(0,40,'守');light(0,40,hit*26)}
        else for(const d of [-1,1]){
            c.beginPath();c.moveTo(0,-55);c.quadraticCurveTo(d*52,-32,d*63,-74);line(2);
        }
    }else if(key==='sheep'||key==='jadeRabbit'){
        ring(0,45,51,9);
        if(key==='sheep'){
            for(let i=-3;i<=3;i++){
                c.save();c.translate(0,45);c.rotate(i*(.27+.15*bloom));
                const leaf=new Path2D('M0 0 Q-15 -14 0 -37 Q15 -14 0 0');
                c.fillStyle='#3de79e55';c.fill(leaf);c.strokeStyle='#acffcd';c.lineWidth=1.3;c.stroke(leaf);c.restore();
            }
        }else{
            c.fillStyle='#ffefb9';c.fill(new Path2D('M-17 -93 A18 18 0 1 0 17 -93 A19 19 0 0 1 -17 -93'));
        }
        for(let j=0;j<9;j++){
            const f=(t*1.7+j*.618)%1;
            star(44*Math.sin(j*4),49-f*99,7*Math.sin(pi*f));
        }
    }else if(key==='snake'){
        for(let j=0;j<3;j++){
            const a=t*7+j*2*pi/3;
            ring(0,33-j*13,54,13,-.18,a,a+3);
        }
        for(let j=0;j<8;j++){
            const f=(t*2+j*.618)%1;
            c.save();c.globalAlpha*=Math.sin(pi*f);
            c.beginPath();c.arc(52*Math.cos(j*4),46-83*f,2+j%4,0,pi*2);
            c.fillStyle='#4d9225a8';c.fill();c.lineWidth=1;c.strokeStyle=color;c.stroke();c.restore();
        }
    }else if(key==='dragon'){
        // Flame curls inward around the impact, leaving the face clear.
        for(const d of [-1,1]){
            c.save();c.rotate(t*5+(d===1?0:pi));
            const fire=new Path2D('M-66 5 C-66 -71 49 -90 67 -11 C44 -53 8 -56 -11 -44 L7 -45 Q-43 -34 -66 5');
            const g=c.createLinearGradient(-66,0,67,0);g.addColorStop(0,'#ff512721');g.addColorStop(.62,'#ff6b1b');g.addColorStop(1,'#fff392');
            c.fillStyle=g;c.fill(fire);c.strokeStyle='#ffdc81';c.stroke(fire);c.restore();
        }
        light(0,0,hit*32);star(0,0,hit*26);
    }else if(key==='tiger'||key==='tigerSoul'){
        c.save();c.globalAlpha*=1-smoothStep((ms-1040)/350);c.rotate(.66);
        for(let j=-1;j<=1;j++){
            c.save();c.translate(j*15,0);
            c.fillStyle=color;c.fill(new Path2D('M0 -59 Q-24 -3 0 53 Q-10 -2 0 -59'));
            c.beginPath();c.moveTo(0,-59);c.quadraticCurveTo(-24,-3,0,53);line(.7);c.restore();
        }
        c.restore();
        if(key==='tiger')stamp(1,40,'破');
        else for(let j=0;j<4;j++){
            c.save();c.translate(j*19-29,13+34*((t*2+j*.27)%1));c.fillStyle='#bc153b';
            const drop=new Path2D('M0 -10 Q-9 3 0 5 Q9 3 0 -10');c.fill(drop);c.strokeStyle='#ff8792';c.stroke(drop);c.restore();
        }
    }else if(key==='oxTotem'){
        ring(0,-62,44,9,.05);
        for(let j=0;j<3;j++){
            const a=t*9+j*2*pi/3;
            c.save();c.translate(Math.cos(a)*44,-62+Math.sin(a)*9);c.rotate(a);
            c.fillStyle='#ffdd66';c.fill(new Path2D('M0 -10 L3 -3 L10 -3 L5 2 L6 9 L0 5 L-6 9 L-5 2 L-10 -3 L-3 -3Z'));c.restore();
        }
    }else if(key==='rabbit'){
        for(let j=0;j<3;j++){
            const a=t*6+j*2;
            ring(0,26-13*j,61,12,-.26,a,a+3.8);
            ring(0,22-13*j,61,12,-.26,a+.6,a+3.4,.4);
        }
    }else if(key==='horse'){
        for(const d of [-1,1]){
            c.beginPath();c.moveTo(d*33,-65);c.lineTo(d*55,-15);c.lineTo(d*38,-23);c.lineTo(d*56,32);line(1.6);
        }
        light(34,23,17);star(34,23,16);
    }else if(key==='dragonStaff'){
        ring(0,45,57,10);
        for(const d of [-1,1]){
            c.save();c.scale(d,1);
            c.beginPath();c.moveTo(0,44);c.bezierCurveTo(71,18,46,-45,20,-47);c.quadraticCurveTo(66,-49,54,-83);line(2);
            c.beginPath();c.moveTo(39,-44);c.quadraticCurveTo(58,-41,70,-59);line(.8);c.restore();
        }
        stamp(0,-67,'威');
    }else if(key==='pig'){
        for(let j=-2;j<=2;j++){
            const a=j*.55+t*.45-.25;
            c.save();c.translate(68*Math.sin(a),-69*Math.cos(a));
            c.rotate(a);c.beginPath();c.arc(0,0,9,0,pi*2);c.rect(-3,-3,6,6);
            c.fillStyle='#ffb62e';c.fill('evenodd');c.strokeStyle='#fff1a3';c.lineWidth=1.4;c.stroke();
            star(5,-6,4);c.restore();
        }
    }else if(key==='monkey'){
        ring(0,41,49,11);
        stamp(0,-73,age<60?'防':age<160?'生':'攻');
        for(const d of [-1,1]){
            c.beginPath();c.moveTo(d*43,27);c.quadraticCurveTo(d*66,-11,d*31,-48);line(1.2);
        }
    }else if(key==='rooster'){
        for(let j=0;j<4;j++){
            const a=j*pi/2+.3;
            ring(0,-4,55,55,0,a,a+.97);
            star(55*Math.cos(a+.49),-4+55*Math.sin(a+.49),7);
        }
        stamp(0,-73,'準');
    }else if(key==='rat'){
        for(let j=0;j<3;j++){
            const a=j*2*pi/3+t*6;
            ring(0,2,54,51,0,a,a+.78);
            star(54*Math.cos(a),2+51*Math.sin(a),9);
        }
        light(36,24,15);star(36,24,15);
    }
}
function tools(c,jade,deep){
    const tau=2*Math.PI;
    function stroke(color,w){
        c.strokeStyle=color;c.lineWidth=w;c.stroke();
    }
    function glow(w){
        stroke(deep+'65',w+5);stroke(jade+'c0',w+2);stroke('#ffffec',w);
    }
    function point(a,b,r){
        c.save();c.translate(a,b);c.scale(r,r);
        c.fillStyle='#ffffdd';c.fill(new Path2D('M0 -1 Q.06 -.06 .65 0 Q.06 .06 0 1 Q-.06 .06 -.65 0 Q-.06 -.06 0 -1'));
        c.restore();
    }
    function circle(r){
        c.beginPath();c.arc(0,0,r,0,tau);c.stroke();
    }
    function array(a,b,r,tilt,spin){
        c.save();c.translate(a,b);c.scale(r/70,r/70*tilt);c.rotate(spin);
        c.strokeStyle=jade;c.lineWidth=1.7;circle(69);circle(52);
        c.strokeStyle='#fff5bd';c.lineWidth=.9;circle(65);circle(47);
        for(let i=0;i<8;i++){
            c.rotate(tau/8);
            for(let j=0;j<3;j++){
                const y=56+j*3;
                c.beginPath();c.moveTo(-7,y);
                if(i&(1<<j)){c.lineTo(-1.6,y);c.moveTo(1.6,y)}
                c.lineTo(7,y);stroke('#fff7c2',1.5);
            }
            c.beginPath();c.moveTo(0,47);c.lineTo(33,0);c.lineTo(0,-47);stroke(jade,.65);
            point(0,69,4);
        }
        c.restore();
    }
    function blade(a,b,angle,len){
        c.save();c.translate(a,b);c.rotate(angle);c.scale(len/90,len/90);
        const grad=c.createLinearGradient(-117,0,0,0);
        grad.addColorStop(0,jade+'00');grad.addColorStop(.7,jade+'af');grad.addColorStop(1,'#ffffee');
        c.fillStyle=grad;c.fill(new Path2D('M-132 -7 L-21 -3 L0 0 L-22 3 L-132 8 Z'));
        c.fillStyle=jade;c.fill(new Path2D('M0 0 L-14 -3 L-64 -4 L-64 4 L-14 3 Z'));
        c.beginPath();c.moveTo(-82,0);c.lineTo(0,0);stroke('#fffffa',1.6);
        c.fillStyle='#ffdf82';c.fill(new Path2D('M-72 0 L-63 -10 L-54 -12 L-62 -5 L-59 0 L-62 5 L-54 12 L-63 10 Z'));
        point(-65,0,6);c.restore();
    }
    function petal(a,b,rot,s,color){
        c.save();c.translate(a,b);c.rotate(rot);c.scale(s,s);
        c.fillStyle=color;c.fill(new Path2D('M0 0 Q-8 -6 -2 -14 L0 -11 L2 -14 Q8 -6 0 0'));
        c.beginPath();c.moveTo(0,0);c.lineTo(0,-8);stroke('#fff9dd',.8);c.restore();
    }
    return {array,blade,point,petal,stroke,glow,jade,deep};
}
function classAction(c,id,age,actors,kit,hero,position,layer){
    const [,,,hits,color,shade]=classes[id];
    const {array,point,stroke,dy:lift=0}=kit,pi=Math.PI;
    const t=age/1000,charge=smoothStep((age+580)/380),fade=1-smoothStep((age-465)/450);
    const power=charge*fade*(kit.normal&&layer==='back' ? .45 : 1)*(layer?1-smoothStep((age-350)/265):1),form=smoothStep((age+300)/350),last=hits.at(-1);
    const dash=smoothStep((age+218)/208)*(1-smoothStep((age-last-55)/326));
    const x=position??111+dash*({guardian:104,berserker:117,iron:83,shadow:130,cloud:92}[id]||27);
    const frame=age< -340||age>last+367?Math.floor((age+640)/175)%2:age< -130?4:age< -38?2:age<last+80?hits.some(v=>age<v&&v-age<56)?2:3:age<last+225?5:1;
    function shine(a,b,r){
        const g=c.createRadialGradient(a,b,0,a,b,r);
        g.addColorStop(0,color+'d9');g.addColorStop(.35,shade+'86');g.addColorStop(1,shade+'00');
        c.fillStyle=g;c.fillRect(a-r,b-r,r*2,r*2);
    }
    function trace(w){
        stroke(shade+'88',w+5);stroke(color,w+1.8);stroke('#ffffe5',w);
    }
    function ribbon(a,b,r,rot,w){
        c.save();c.translate(a,b);c.rotate(rot);c.scale(r/90,r/90);
        c.beginPath();c.moveTo(-82,53);c.bezierCurveTo(-14,-72,94,-70,91,19);
        c.bezierCurveTo(74,-55+w,1,-70+w,-82,53);
        const g=c.createLinearGradient(-82,0,91,0);
        g.addColorStop(0,color+'00');g.addColorStop(.52,color);g.addColorStop(1,'#fffad5');
        c.fillStyle=g;c.fill();stroke('#fff6c5',.9);c.restore();
    }
    if(layer!=='front'){
        c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha=power;
        if(!layer){
            const mist=c.createLinearGradient(0,0,0,240);
            mist.addColorStop(0,'#101237e3');mist.addColorStop(1,'#17122c42');
            c.fillStyle=mist;c.fillRect(0,0,480,240);
        }
        shine(x,136+lift,91);array(x,179+lift,63*charge,.24,t);
        c.globalAlpha*=form;
        if(id==='guardian'||id==='iron'){
            const wall=id==='iron';
            c.save();c.translate(x+18,115+lift);c.scale(wall?1.13:.91,1);
            array(0,0,101,1,t*.32);
            for(let j=0;j<6;j++){
                c.rotate(pi/3);
                c.beginPath();c.moveTo(0,-95);c.lineTo(34,-48);c.lineTo(0,-21);c.lineTo(-34,-48);c.closePath();
                c.fillStyle=shade+'8a';c.fill();stroke(color,1.4);
                if(wall){c.fillStyle='#fff4ae';c.font='bold 17px serif';c.textAlign='center';c.fillText('金剛不壞真身'[j],0,-56)}
            }
            c.restore();
        }else if(id==='shadow'){
            for(let j=0;j<3;j++){
                const a=j*pi*2/3+t*3;
                c.save();c.translate(337+Math.cos(a)*90,130+Math.sin(a)*52);c.scale(Math.cos(a)>0?-1:1,1);
                c.globalAlpha*=.57;hero(0,43,3);ribbon(18,4,62,-.3,8);c.restore();
            }
        }else if(id==='spirit'){
            const stars=[[164,52],[210,35],[248,57],[287,52],[319,27],[385,40],[368,77]];
            c.beginPath();
            stars.forEach(([a,b],j)=>{if(j<7*form)c.lineTo(a,b)});
            trace(.8);
            stars.forEach(([a,b],j)=>{if(j<7*form){shine(a,b,26);point(a,b,9+Math.sin(t*9+j)*4)}});
        }else if(id==='dao'){
            c.save();c.translate(328,104);c.rotate(t*3);
            array(0,0,94,1,t);
            c.beginPath();c.arc(0,0,56,0,pi*2);c.fillStyle='#122535';c.fill();
            c.fillStyle='#fff6ce';c.fill(new Path2D('M0 -56 A56 56 0 0 1 0 56 A28 28 0 0 1 0 0 A28 28 0 0 0 0 -56'));
            for(const d of [-1,1]){c.beginPath();c.arc(0,d*28,8,0,pi*2);c.fillStyle=d>0?'#122535':'#fff6ce';c.fill()}
            c.restore();
        }else if(id==='cloud'){
            shine(353,73,85);
            c.beginPath();c.arc(353,73,49,0,pi*2);c.fillStyle='#ffffe6dc';c.fill();
            for(let i=0;i<7;i++){
                c.beginPath();const a=68+i*49+36*t,b=48+i%3*31;
                c.moveTo(a-55,b);c.bezierCurveTo(a+15,b,a-18,b-25,a+2,b-22);
                c.bezierCurveTo(a+18,b-33,a+36,b-9,a+11,b-9);stroke('#e1ffffbd',2);
            }
        }else array(337,180,102,.28,t);
        c.restore();
    }
    if(layer==='back')return;
    if(actors){
        c.fillStyle='#32153455';c.beginPath();c.ellipse(x,181,44,6,0,0,pi*2);c.fill();
        hero(x,181-(id==='cloud'?dash*29:0),frame);actors();
    }
    c.save();c.globalAlpha=power;
    if(id==='chain'){
        for(let i=0;i<3;i++){
            const u=smoothStep((age-hits[i]+275)/300);
            const a=x+54,b=108+lift,dx=(416-a)*u,dy=(24-lift+(i-1)*69)*u;
            for(let j=0;j<Math.floor(dx/10);j++){
                const f=j*10/dx;
                c.beginPath();c.ellipse(a+j*10,b+dy*f+Math.sin(f*pi)*22*(1-u),7,j%2?2:4,Math.atan2(dy,dx),0,2*pi);
                stroke('#103564',4);stroke(color,1.8);
            }
        }
        c.save();c.globalAlpha*=form*.56;array(337,131,67,.95,-t);c.restore();
    }
    for(const [i,b] of hits.entries()){
        const u=(age-b)/(b===last?550:265);
        if(u<0||u>=1)continue;
        const s=Math.sqrt(u),side=i%2?-1:1;
        c.save();c.globalAlpha*=1-u;shine(336,134,84);point(336,134,28*(1-u));
        if(id==='berserker'){
            ribbon(301,124,126,side*(s*1.8-1),31);
            for(let j=-3;j<=3;j++){
                c.beginPath();c.moveTo(335,177);c.lineTo(335+j*14,185);c.lineTo(328+j*21,192);c.lineTo(335+j*36,212);trace(1.5);
                c.beginPath();c.moveTo(335+j*21,180);c.lineTo(335+j*29,180-(82-Math.abs(j)*16)*s);c.lineTo(342+j*21,180);
                c.fillStyle=color;c.fill();
            }
        }else if(id==='iron'||id==='guardian'){
            for(let j=0;j<3;j++){
                c.beginPath();c.ellipse(x+47+(142*s-j*25),126,21,46+28*s,0,-1.58,1.58);trace(j?1:4);
            }
            if(id==='iron')for(let j=-2;j<=2;j++){
                c.beginPath();c.moveTo(337+j*32,178);c.lineTo(337+j*32,178-s*(117-15*Math.abs(j)));trace(3);
            }
        }else if(id==='spirit'){
            for(let j=0;j<3;j++){
                c.beginPath();c.moveTo(192+j*79,42);c.lineTo(319+j*22,155);trace(1.5);
                point(319+j*22,155,16);
            }
        }else if(id==='cloud'){
            for(let j=-1;j<=1;j++){
                c.beginPath();c.moveTo(x+32,107+lift+j*6);c.bezierCurveTo(272,65+j*26,341,183+j*25,374+74*s,100+j*18);trace(j?1:3);
            }
        }else if(id==='dao'){
            for(const d of [-1,1])ribbon(337,128,78+s*24,d*pi/2+s*3,18);
        }else if(id==='shadow'){
            for(let j=-1;j<=1;j++)ribbon(332,122+j*11,84,side*.85,7);
        }else array(337,131,36+s*48,1,side*s);
        for(let j=0;j<22;j++){
            const a=j*2.4,r=s*(44+j%5*14);
            point(337+Math.cos(a)*r,129+Math.sin(a)*r*.78,2+j%5);
        }
        c.restore();
    }
    c.restore();
}

function ascend(c,id,age,x,actors,{array,blade,point,petal,stroke,glow,jade,deep,dy=0,normal=false},layer){
    const t=age/1000,pi=Math.PI;
    const rise=smoothStep((age+600)/385),fall=1-smoothStep((age-510)/440);
    const power=rise*fall*(layer?1-smoothStep((age-350)/265):1),form=smoothStep((age+430)/505),release=smoothStep((age-70)/330);
    const hit=Math.max(...beats.map(b=>age<b?0:1-smoothStep((age-b)/176)));
    function aura(a,b,r,color){
        const g=c.createRadialGradient(a,b,0,a,b,r);
        g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
        c.fillStyle=g;c.fillRect(a-r,b-r,r*2,r*2);
    }
    function path(d,fill,edge,w=1){
        const q=new Path2D(d);
        if(fill){c.fillStyle=fill;c.fill(q)}
        if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(q)}
    }
    function flower(a,b,size,rot){
        c.save();c.translate(a,b);c.rotate(rot);
        for(let k=0;k<5;k++)petal(0,0,k*pi*.4,size,k%2?'#ff90b3':'#ffd1df');
        point(0,0,6*size);c.restore();
    }
    if(layer!=='front'){
        // Keep the altar and large silhouettes behind both fighters.
        c.save();c.globalAlpha=power;
        if(!layer){
            const veil=c.createLinearGradient(0,0,0,240);
            veil.addColorStop(0,'#070d32e0');veil.addColorStop(.7,'#10133291');veil.addColorStop(1,'#190d2d59');
            c.fillStyle=veil;c.fillRect(0,0,480,240);
        }
        aura(337,120,145,deep+'aa');aura(x,150,82,jade+'77');
        array(x,179+dy,66*rise,.23,t);
        c.translate(337,174);
        c.globalAlpha*=form;
        aura(0,0,75+hit*35,jade+'bb');
        array(0,0,94+release*17,.26,-t*.7);
        if(id==='moon'){
            aura(0,-111,80,'#9bedffce');
            c.beginPath();c.arc(0,-111,41,0,pi*2);c.fillStyle='#eeffffdf';c.fill();
            c.beginPath();c.arc(-10,-119,36,0,pi*2);c.fillStyle='#295586';c.fill();
            array(0,-111,54,1,t*.3);
            for(let j=-4;j<=4;j++){
                if(!j)continue;
                const k=Math.abs(j),v=smoothStep((age+250-k*65)/230);
                const a=j*(23-7*v),b=-85+(k-1)*8+v*77;
                c.save();c.translate(a,b);c.rotate(-j*.088);
                aura(0,-22,27,'#78ecff9a');blade(0,0,pi/2,80-6*k);
                c.restore();
            }
        }else if(id==='wing'){
            const spread=.38+.62*form;
            for(const dir of [-1,1]){
                c.save();c.scale(dir*spread,spread);c.translate(0,-29);
                c.rotate(-.13*Math.sin(t*7));
                for(let j=0;j<7;j++){
                    c.save();c.rotate(j*.145);c.scale(1-j*.043,1-j*.05);
                    const g=c.createLinearGradient(0,0,114,-112);
                    g.addColorStop(0,'#fff9a1');g.addColorStop(.47,'#ff7417');g.addColorStop(1,'#ed163457');
                    path('M0 0 C23 -67 95 -52 126 -119 C101 -46 75 -34 0 0',g,'#ffb73a',1.4);
                    path('M10 -8 Q94 -52 117 -98',null,'#fff6b4',1.5);
                    c.restore();
                }
                c.restore();
            }
            aura(0,-54,80,'#ffae23ec');
            path('M-8 -20 C24 -89 -48 -90 4 -122 L-5 -105 L14 -118 L8 -100 L21 -94 Q-11 -99 7 -72 Q31 -37 -8 -20','#ffbc31','#fff2a0',2);
        }else if(id==='storm'){
            c.save();c.translate(0,-100);c.rotate(t*1.6);
            c.beginPath();c.arc(0,0,34,0,2*pi);c.fillStyle='#271954';c.fill();
            path('M0 -34 A34 34 0 0 1 0 34 A17 17 0 0 1 0 0 A17 17 0 0 0 0 -34','#ffefbc');
            for(const d of [-1,1]){
                c.beginPath();c.arc(0,d*17,5,0,2*pi);c.fillStyle=d>0?'#271954':'#ffefbc';c.fill();
            }
            array(0,0,78,1,t*.4);c.restore();
            for(const dir of [-1,1]){
                c.save();c.translate(dir*87,-86+Math.sin(t*8)*6);c.rotate(dir*.22);
                path('M-10 -30 H10 V30 L0 26 L-10 30Z','#ffd985','#ffefa4');
                path('M-7 -21 L7 -21 M0 -28 L0 -13 M-6 -15 L6 -24 M-6 -23 L6 -14 M-6 13 L5 21 L0 12 L-5 22',null,'#a22a28',1.6);
                c.fillStyle='#9e1f1d';c.font='bold 16px serif';c.textAlign='center';c.fillText('雷',0,7);c.restore();
            }
        }else{
            c.save();c.scale(form,form);
            for(const dir of [-1,1]){
                c.save();c.scale(dir,1);c.translate(0,dir===1?0:16);
                path('M0 0 Q75 -24 69 -75 L94 -105 L72 -85 L74 -137 L65 -100 L51 -121 L64 -91 Q76 -48 0 -15','#18383c','#8efcdc',1.5);
                path('M65 -60 L100 -72 L119 -93 M100 -72 L121 -73 M68 -93 L34 -110 L21 -139 M35 -110 L12 -110 M72 -114 L98 -141',null,'#94fcd2',2);
                for(let j=0;j<25;j++){
                    const a=j*2.4,r=Math.sqrt(j)*10;
                    flower(67+r*Math.cos(a),-108+r*Math.sin(a),(.27+(j%5)*.12)*smoothStep((age+360-j*12)/280),a);
                }
                c.restore();
            }
            c.restore();
        }
        c.restore();
    }
    if(layer==='back')return;
    actors?.();
    c.save();c.globalAlpha=power;
    // A tapering brush stroke follows each flying sword.
    for(const [i,b] of beats.entries()){
        const u=clamp((age-b+380)/392),v=clamp((age-b)/265);
        if(!u||v===1)continue;
        const pos=q=>[x+31+(313-x)*q,125+dy*(1-q)+Math.sin(q*pi)*((i-1)*59-17)+9*Math.sin(q*2*pi)];
        const start=Math.max(0,u-.76+v*.76);
        const [a,y]=pos(u),[l,m]=pos(u-.01);
        c.save();c.globalAlpha*=smoothStep(u*5)*(1-v);
        const g=c.createLinearGradient(pos(start)[0],0,a,0);
        g.addColorStop(0,jade+'00');g.addColorStop(.77,jade+'ca');g.addColorStop(1,'#ffffeb');
        c.beginPath();
        for(const sign of [1,-1])for(let j=0;j<=32;j++){
            const f=sign===1?j/32:1-j/32,[px,py]=pos(start+(u-start)*f);
            c.lineTo(px,py+sign*5*Math.sin(f*pi));
        }
        c.fillStyle=g;c.fill();
        c.beginPath();for(let j=0;j<=32;j++)c.lineTo(...pos(start+(u-start)*j/32));
        stroke('#fffbd0',1.3);
        blade(a,y,Math.atan2(y-m,a-l),48);c.restore();
    }
    c.translate(337,174);c.globalAlpha*=form;
    if(normal){
        aura(0,-36,24*hit+1,jade+'90');point(0,-36,16*hit);
        c.restore();return;
    }
    if(id==='moon'){
        const drop=smoothStep((age-65)/205);
        c.save();c.translate(0,-104+drop*116);c.scale(1.6,1);
        aura(0,-48,41,'#5dfaffaa');blade(0,0,pi/2,130);
        path('M0 -14 L-3 -64 L0 -78 L3 -64 Z','#137099','#faffdc');
        c.restore();
    }else if(id==='wing'){
        for(let i=-4;i<=4;i++){
            c.save();c.rotate(i*(.19+release*.18));c.scale(.88,.58+.19*Math.sin(t*5+i));
            path('M0 5 Q-31 -18 0 -61 Q30 -18 0 5','#ff491887','#ffe18b',1.7);c.restore();
        }
    }else if(id==='storm'){
        for(const [i,b] of beats.entries()){
            const u=(age-b+45)/(i===2?442:160);
            if(u<0||u>1)continue;
            c.save();c.globalAlpha*=1-u*u;
            for(const side of [-1,1]){
                c.beginPath();
                for(let j=0;j<=26;j++){
                    const f=j/26;
                    c.lineTo(side*(96*(1-f)+Math.sin(j*17+i+Math.floor(u*5))*7),-181+f*180);
                }
                glow(1.8);
            }
            c.restore();
        }
    }else{
        for(let j=0;j<35;j++){
            const a=j*2.4+t*5,r=67+j%6*9;
            petal(Math.cos(a)*r,Math.sin(a)*26-17-j%5*10-38*release,a*1.5,.4+j%4*.16,j%3?'#ff91b8':'#fff8ef');
        }
    }
    for(let j=0;j<36;j++){
        const f=(j*.618+t*.77+1)%1;
        point(Math.sin(j*43)*116*(.6+f),19-151*f,(1+j%4)*Math.sin(pi*f));
    }
    for(const b of beats){
        const u=(age-b)/410;
        if(u<0||u>=1)continue;
        c.save();c.globalAlpha*=1-u;
        c.beginPath();c.ellipse(0,1,126*Math.sqrt(u),30*Math.sqrt(u),0,0,pi*2);glow(1);
        c.restore();
    }
    aura(0,-36,51*hit+1,jade+'ac');point(0,-36,24*hit);
    c.restore();
}

// Battle coordinates use the target's feet as the origin of the 100-unit figure.
function heroLayer(c,layer,role,element,age,fromX,fromY,toX,toY,height,normal=false){
    if(age< -425||age>660||(normal&&role==='sword'&&layer==='back'))return;
    const unit=height/103;
    const x=337+(fromX-toX)/unit;
    const id=role==='sword'?({fire:'wing',wood:'spring',nature:'spring',thunder:'storm',lightning:'storm'}[element]||'moon'):role;
    const ore=role==='sword'&&({metal:['#ffe487','#a96621'],earth:['#ffcc88','#95532d']})[element];
    const palette=ore||classes[id]?.slice(4)||arts[sources[id]]?.slice(1);
    if(!palette)return;
    c.save();c.translate(toX,toY);c.scale(unit,unit);c.translate(-337,-178);
    c.lineJoin='round';c.lineCap='round';
    const kit=tools(c,...palette);
    kit.normal=normal;
    kit.dy=(fromY-toY)/unit;
    const shadow=(a,b,f)=>root.PixelBattleMotion?.sprite(c,role,f,a,b,100);
    if(classes[id])classAction(c,id,age,null,kit,shadow,x,layer);
    else ascend(c,id,age,x,null,kit,layer);
    c.restore();
}
const petSkills={
    drake_hatchling:['ember'],wyvern:['breath','roar'],elder_dragon:['inferno','roar'],
    dragon_god:['inferno','roar','nova'],scout_drone:['ray'],assault_mech:['volley','cannon'],
    fortress_golem:['cannon','barrier'],genesis_core:['cannon','barrier','genesis'],
    void_gazer:['gaze'],shadow_stalker:['ambush','siphon'],abyss_lord:['wave','prison'],
    chaos_singularity:['wave','prison','collapse']
};
const allySkills={
    rat:['rat','rabbit'],ox:['ox','sheep'],rabbit:['rabbit','sheep'],sheep:['sheep','sheep'],
    rooster:['rooster','tiger'],tiger:['monkey','rat','tiger'],snake:['snake','rabbit','snake'],
    horse:['rat','rat','horse'],monkey:['rat','monkey','monkey'],dog:['ox','dog','tiger','ox'],
    dragon:['dragonStaff','ox','dragon']
};
function companionKey(event){
    const skills=event.kind==='pet'?petSkills:event.kind==='companion'?allySkills:null;
    return skills?.[event.ownerId]?.[event.skillIndex];
}
function follower(c,member,key,elapsed,target,height){
    if(!member.anchor)return false;
    const {x,y,size}=member.anchor;
    const unit=Math.max(.1,height/102);
    c.save();c.lineCap='round';c.lineJoin='round';
    c.translate(target.x,target.y-height*.48);c.scale(unit,unit);
    const bx=(x-target.x)/unit,by=(y-target.y+height*.48)/unit;
    if(member.kind==='pet'){
        c.translate(-360,-132);
        const offsets={scout_drone:[0,.67],genesis_core:[0,.62],void_gazer:[0,.55],fortress_golem:[0,.62],wyvern:[.32,.63],drake_hatchling:[.34,.5]};
        const [dx,dy]=offsets[member.actor.id]||[.28,.58];
        const sx=bx+360+dx*size/unit,sy=by+132-dy*size/unit;
        const age=elapsed*1260-530;
        c.globalAlpha=smoothStep(elapsed*7);
        petArt(c,key,age,sx,sy,bx+360,by+132,beasts[key][2],member.actor.id!=='wyvern');
    }else{
        c.globalAlpha=smoothStep(elapsed*7)*(1-smoothStep((elapsed-.64)/.36));
        zodiacArt(c,key,340+elapsed*1100,0,0,{x:bx,y:by-size*.7/unit,live:true});
    }
    c.restore();
    return true;
}
const conditions={
    burn:['灼傷','焚','#ff9c35','#ba2618'],
    poison:['中毒','毒','#c4ff54','#3a741d'],
    bleed:['流血','血','#ff6274','#961637'],
    curse:['詛咒','咒','#ef91ff','#721589'],
    shield:['護盾','護','#8cecff','#235caa'],
    regen:['再生','生','#75ffc3','#077665'],
    boost:['攻擊提升','攻','#ffe578','#b05b13'],
    evade:['閃避提升','風','#aeffed','#10888c'],
    freeze:['凍結','冰','#b6faff','#316ac2'],
    stun:['暈眩','暈','#ffdf61','#994d14'],
    bind:['禁錮','禁','#ff9cc8','#8a284a'],
    sunder:['防禦降低','破','#ffae65','#9f3822']
};
function condition(c,key,x,index,count,t,cycle,live=false){
    const [,glyph,light,dark]=conditions[key],pi=Math.PI;
    const pulse=Math.pow(Math.max(0,Math.cos(t-3.6-index*.9)),6);
    c.save();c.translate(x,186);c.lineCap='round';c.lineJoin='round';
    function line(w){
        c.strokeStyle=dark;c.lineWidth=w+1.6;c.stroke();
        c.strokeStyle=light;c.lineWidth=w;c.stroke();
    }
    function path(d,fill,edge){
        const q=new Path2D(d);c.fillStyle=fill;c.fill(q);
        if(edge){c.strokeStyle=edge;c.lineWidth=1.1;c.stroke(q)}
    }
    function oval(a,b,r,h,fill){
        c.beginPath();c.ellipse(a,b,r,h,0,0,2*pi);
        if(fill){c.fillStyle=fill;c.fill()}else line(1.4);
    }
    function mist(a,b,r,color){
        const g=c.createRadialGradient(a,b,0,a,b,r);
        g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
        oval(a,b,r,r,g);
    }
    function spark(a,b,s){
        c.save();c.translate(a,b);c.scale(s,s);
        path('M0 -1 Q.1 -.1 .8 0 Q.1 .1 0 1 Q-.1 .1 -.8 0 Q-.1 -.1 0 -1','#fffbd7',light);
        c.restore();
    }
    const phase=j=>(cycle*2+j*.618)%1;
    if(!live){
    const offset=(index-(count-1)/2)*37;
    c.save();c.translate(offset,-143+Math.sin(t)*2);
    mist(0,0,25,light+'82');
    c.rotate(pi/4);c.fillStyle='#17132dea';c.fillRect(-11,-11,22,22);
    c.strokeStyle=light;c.lineWidth=1.3;c.strokeRect(-11,-11,22,22);c.rotate(-pi/4);
    c.fillStyle=light;c.font='bold 15px serif';c.textAlign='center';c.fillText(glyph,0,5);
    c.restore();
    }
    c.globalAlpha=live?(count===1 ? .72 : .56):(count===1?1:.89);

    if(key==='burn'){
        oval(0,-4,59,10,'#a8201355');
        for(let j=-4;j<=4;j++){
            const u=phase(j+5);
            c.save();c.translate(j*12,3-Math.abs(j)*2);
            c.scale(.82,.45+.3*Math.sin(t*3+j*5)+.11*Math.abs(j)+pulse*.33);
            c.rotate(.17*Math.sin(t*2+j));
            mist(0,-18,28,'#ff6600b0');
            path('M0 0 Q-16 -6 -10 -24 L-6 -15 Q3 -29 -3 -46 Q12 -34 7 -17 L13 -24 Q14 -3 0 0','#f53d12dd','#ff9321');
            path('M0 0 Q-10 -4 -3 -17 L0 -12 L4 -28 Q11 -7 0 0','#ffe677');
            c.restore();
            mist(j*13+5*Math.sin(t+j),-12-u*71,4,'#ff7823');
            c.fillStyle='#ffe884';c.fillRect(j*13+5*Math.sin(t+j),-12-u*71,2,3);
        }
    }else if(key==='poison'){
        const y=count===1?-6:-34;
        for(let j=0;j<16;j++){
            const u=phase(j),a=Math.sin(j*9)*53+6*Math.sin(t+j),b=y-u*26;
            mist(a,b,19+5*Math.cos(t+j),j%2?'#82cf309e':'#376404aa');
            if(j%2)continue;
            const r=2+5*Math.sin(pi*u);
            oval(a,b-47*u,r,r,'#406819cb');c.strokeStyle=light;c.lineWidth=1.2;c.stroke();
            oval(a-r*.33,b-47*u-r*.35,.23*r,.23*r,'#f7ffbe');
        }
        c.beginPath();c.ellipse(0,y,63,11,.04,t,t+5.2);line(1.4);
    }else if(key==='bleed'){
        for(let j=0;j<8;j++){
            const u=phase(j);
            c.save();c.translate(44*Math.sin(j*2.4),-82+u*85);
            c.scale(.44+u*.46,.44+u*.46);
            path('M0 -13 C-2 -5 -11 3 0 6 C10 4 3 -5 0 -13','#cd123b','#ff9a91');
            oval(-1,1,1,2,'#ffecbd');c.restore();
        }
        for(let k=-1;k<=1;k++){
            c.beginPath();c.moveTo(-27+k*12,-39);c.quadraticCurveTo(0,-42,13+k*12,-69);line(1+pulse*2);
        }
        oval(0,1,34,4,'#8b173999');
    }else if(key==='curse'&&count>1){
        for(const side of [-1,1]){
            c.save();c.translate(side*55,-82+6*Math.sin(t));c.rotate(.24*side);
            c.fillStyle='#391249';c.fillRect(-7,-14,14,28);c.strokeStyle=light;c.strokeRect(-7,-14,14,28);
            c.fillStyle=light;c.font='13px serif';c.textAlign='center';c.fillText('咒',0,4);c.restore();
        }
    }else if(key==='curse'||key==='bind'){
        for(let i=0;i<2;i++){
            const tilt=i?.39:-.39;
            c.beginPath();c.ellipse(0,-43,66,15,tilt,0,2*pi);
            if(key==='curse'){
                line(1.1);
                for(let k=0;k<3;k++){
                    const a=t+k*2*pi/3;
                    c.save();c.translate(60*Math.cos(a),-43+25*Math.cos(a)*(i?1:-1)+15*Math.sin(a));
                    c.rotate(.22*Math.sin(t+k));c.fillStyle='#391249';c.fillRect(-6,-12,12,24);
                    c.strokeStyle=light;c.strokeRect(-6,-12,12,24);c.fillStyle=light;c.font='11px serif';c.textAlign='center';c.fillText('咒',0,4);c.restore();
                }
            }else{
                c.save();c.translate(0,-43);c.rotate(tilt);
                for(let j=-6;j<=6;j++){c.beginPath();c.ellipse(j*10,10+3*Math.sin(t),7,j%2?2:4,0,0,2*pi);line(1.7)}
                c.restore();
            }
        }
    }else if(key==='shield'){
        mist(0,-46,77,'#51e8ff42');
        c.beginPath();c.ellipse(0,-49,67,65,0,0,pi*2);line(1.5+pulse);
        for(let j=0;j<6;j++){
            const a=j*pi/3+t;
            c.beginPath();c.arc(0,-49,71,a,a+.79);line(1);
            spark(67*Math.cos(a),-49+65*Math.sin(a),3);
        }
    }else if(key==='regen'){
        oval(0,-3,55,10);
        for(let j=0;j<10;j++){
            const u=phase(j);
            c.save();c.translate(51*Math.sin(j*5+t),-u*94);c.rotate(.65*Math.sin(t+j));
            mist(0,0,13,'#52ffadbd');
            path('M0 0 Q-9 -11 5 -15 Q9 -6 0 0','#239665',light);
            c.restore();
        }
        for(let j=-3;j<=3;j++){
            c.save();c.rotate(j*.39);c.scale(1,.72+pulse*.25);
            path('M0 0 Q-19 -12 0 -34 Q19 -12 0 0','#35ffa155',light);c.restore();
        }
    }else if(key==='boost'||key==='sunder'){
        const up=key==='boost';
        for(const s of [-1,1]){
            c.save();c.translate(s*56,-51);c.scale(1,up?1:-1);
            for(let j=0;j<3;j++){
                const u=(cycle+j/3)%1;
                c.save();c.translate(0,42-u*86);c.globalAlpha*=Math.sin(pi*u);
                path('M-10 6 L0 -5 L10 6 L10 0 L0 -13 L-10 0Z',light,dark);c.restore();
            }
            c.restore();
        }
        c.save();c.translate(0,-9);
        if(up)path('M0 -45 L4 -34 L2 -13 L12 -17 L9 -10 L2 -9 L0 1 L-2 -9 L-9 -10 L-12 -17 L-2 -13 L-4 -34Z','#fff5aa',dark);
        else path('M-4 -31 L-20 -25 Q-19 -5 -3 0 L-8 -13 L-2 -17Z M2 -31 L20 -25 Q19 -5 3 0 L0 -11 L6 -17Z','#653833',light);
        c.restore();
    }else if(key==='evade'){
        for(let j=0;j<4;j++){
            const a=t+j*pi/2;
            c.beginPath();c.ellipse(0,-27-j*11,70,16,-.29,a,a+2.3);line(1.6);
            c.beginPath();c.ellipse(0,-30-j*11,67,16,-.29,a+.7,a+2.3);line(.65);
        }
    }else if(key==='freeze'){
        for(let j=-3;j<=3;j++){
            c.save();c.translate(j*13,4);c.rotate(j*.16);c.scale(.86,.43+Math.abs(j)*.22);
            path('M-10 0 L-15 -28 L0 -68 L13 -29 L9 0Z','#438fdabc',light);
            path('M-14 -28 L0 -68 L-3 -19 L-10 0Z','#c7fbff');
            path('M-3 -19 L12 -29 L3 -15 L0 -3Z','#80eaff');c.restore();
        }
        for(let j=0;j<9;j++)spark(Math.cos(j*5)*55,-phase(j)*103,2+j%3);
    }else if(key==='stun'){
        c.beginPath();c.ellipse(0,-109,45,9,.08,0,pi*2);line(1);
        for(let j=0;j<3;j++){
            const a=t*2+j*2*pi/3;
            c.save();c.translate(45*Math.cos(a),-109+9*Math.sin(a));c.rotate(a);
            path('M0 -10 L3 -3 L10 -3 L5 2 L6 9 L0 5 L-6 9 L-5 2 L-10 -3 L-3 -3Z','#ffe24c','#8c4219');c.restore();
        }
    }
    c.restore();
}


const activeStates={fire:'burn',poison:'poison',bleed:'bleed',curse:'curse',shield:'shield',heal:'regen',
    attackUp:'boost',evade:'evade',ice:'freeze',stun:'stun',bind:'bind',defenseDown:'sunder'};
function status(c,key,index,count,size,clock){
    if(!activeStates[key]||index>=2)return false;
    c.save();c.scale(size/106,size/106);c.translate(0,-186);
    condition(c,activeStates[key],0,index,count,clock*2*Math.PI/1.7,clock/1.7,true);
    c.restore();
    return true;
}
root.PixelSpiritArt={condition,conditions,status,beasts,zodiac,classes,refined,sources,arts,tools,ascend,classAction,
    smoothStep,petArt,zodiacArt,heroLayer,companionKey,follower};
})(window);
