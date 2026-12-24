(function(root){
    'use strict';
    const colors={
        metal:['#ffe487','#a96621'],nature:['#91ffaf','#127955'],water:['#72eeff','#245cc3'],
        fire:['#ff993c','#d82815'],earth:['#ffd89a','#91502d'],lightning:['#c2acff','#6634e3'],
        soul:['#ff96d6','#84246f'],void:['#bf8cff','#5022b1'],ice:['#afffff','#3385df'],
        light:['#ffefae','#da9427'],circle:['#b0ffea','#217e89'],impact:['#ffc488','#aa4931'],
        status:['#8cffdf','#0f716a']
    };
    const elements=['metal','nature','water','fire','earth'];
    const aliases={wood:'nature',thunder:'lightning',gold:'metal',soil:'earth'};
    const signs=[['earth',/修煉守護者|土行|厚土|大地|岩|魔像|泰坦/],['lightning',/雷|電/],['ice',/冰|霜|寒/],
        ['fire',/火|焰|炎/],['water',/靈泉|水|浪|洪流|潮/],['nature',/初始守護者|木|藤|毒|葉/],
        ['metal',/金|刃|劍/],['void',/暗影|虛空|混沌/],['soul',/魂|幽|鬼/]];
    const shapes={earth:'shatter',nature:'vine',lightning:'bolt',ice:'crystal',fire:'pillar',
        metal:'slash',water:'wave',void:'portal',soul:'curse'};
    // A few fixed challenges have no monster skill definition.
    function normal(foe,id){
        const name=foe.name||String(id);
        let seed=0;
        for(const ch of name)seed=(Math.imul(seed,31)+ch.codePointAt(0))>>>0;
        const attr=aliases[foe.element]||foe.element;
        const family=signs.find(([,re])=>re.test(name))?.[0]||(Object.hasOwn(colors,attr)?attr:'impact');
        return {key:'normal/monster/'+id,owner:name,ownerId:id,id:'normal',category:'normal',
            name:'普通攻擊',family,shape:shapes[family]||'claw',target:'player',seed,duration:.65};
    }
    function targetFor(e,override){
        if(override==='enemy'||override==='player')return override;
        return e.id==='chain_array'?'player':e.target;
    }
    function profile(e,element,charge=false,target=targetFor(e)){
        const monster=e.category==='monster'||e.key.startsWith('normal/monster/');
        const basic=e.category==='normal',ult=e.category==='ultimate';
        const minor=e.category==='passive'||e.category==='mechanic';
        let family=e.family,shape=e.shape;
        const attr=aliases[element]||element;
        if(monster){
            const owner=e.owner||e.ownerId;
            const sign=signs.find(([,re])=>re.test(owner))?.[0];
            if(e.regionId==='fiveElement'||/^[金木水火土]行/.test(owner))family=sign||family;
            else if(basic||e.regionId==='dungeon')family=sign||family;
            if(basic&&sign)shape=shapes[sign];
            if(!basic){
                if(/萬劍|萬刃|風刃|連爪/.test(e.name))shape='triple';
                else if(/天火|焚世|爆炎|煉獄|火符/.test(e.name))shape='pillar';
                else if(/波動|洪流|海嘯|巨浪|水流|尖嘯/.test(e.name))shape='wave';
                else if(/藤|荊棘|樹根/.test(e.name))shape='vine';
                else if(/崩裂|地裂|震地|踐踏|天崩/.test(e.name))shape='shatter';
                else if(/鎮魂|金印|符文/.test(e.name))shape='seal';
                else if(/汲取|吞噬|吸收/.test(e.name))shape='drain';
                else if(/爪|撕咬/.test(e.name))shape='claw';
                else if(/斬/.test(e.name))shape='slash';
                if(e.regionId==='dungeon')family=signs.find(([,re])=>re.test(e.name))?.[0]||family;
            }
            if(e.template==='charge')shape=charge?'charge':shapes[family]||'cleave';
            else if(e.template==='healEnemy'||e.template==='healing')shape='heal';
            else if(e.template==='enemyShield'||e.template==='counterStance'||e.template==='defense')shape='shield';
            else if(e.template==='revive')shape='rebirth';
            else if(e.template==='enemyBuff')shape='aura';
            else if(e.template==='dotPlayer')shape=family==='fire'?'pillar':'curse';
        }else if(e.id==='hou-tu-zhen-ji')family='earth';
        else if(e.classId&&basic&&colors[attr])family=attr;
        if(e.id==='cloud_canopy'&&target==='player')shape='shield';
        if(e.id==='po-jia-zhou')shape='break';
        if(e.id==='jie-shi-fan-ji')shape='counter';
        if(!colors[family])family='impact';
        const sound=charge?'gather':minor?'seal':shape==='heal'||shape==='rebirth'?'heal':
            shape==='shield'?'ward':family;
        const rate=(monster ? .87 : 1.04)*(ult ? .88 : 1)*(1+((e.seed||0)%11-5)*.017);
        return {monster,basic,minor,ult,family,shape,sound,rate,seed:e.seed||0,
            accent:root.PixelSpiritArt.classes[e.classId]?.[4]||(e.classId?'#94eeff':null)};
    }
    const tau=2*Math.PI,step=x=>Math.max(0,Math.min(1,x));
    function draw(c,p,u,pos,from,height,still,compact){
        const {shape,family,seed,monster,basic,minor,ult,accent}=p.spell;
        const [jade,deep]=colors[family],{glow,point,blade,petal,array,stroke}=root.PixelSpiritArt.tools(c,jade,deep);
        const t=still ? .28 : u,loop=p.persistent,spin=seed%31*.2+t*tau;
        const size=height/100*(compact ? .78 : 1);
        const rise=1-(1-step(t*2.7))**3;
        const fade=loop?1:step((1-t)*2.25);
        c.save();c.translate(pos.x,pos.y);c.scale(size,size);c.lineCap='round';c.lineJoin='round';
        const line=(x,y,x2,y2,w)=>{c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);glow(w)};
        const ring=(r,tilt,color,width)=>{
            c.beginPath();c.ellipse(0,0,r,r*tilt,0,0,tau);stroke(color,width);
        };
        if(loop||minor){
            const r=39+3*Math.sin(spin),charge=shape==='charge';
            c.globalAlpha*=charge ? .86 : .57*fade;
            if(charge)array(0,-2,57,.29,spin*.25);
            else ring(r,.23,jade,1.3);
            for(let i=0;i<5;i++){
                const a=i*tau/5+spin;
                const f=(t*2+i*.4)%1;
                const x=Math.cos(a)*(charge?76-39*f:r),y=Math.sin(a)*9-(charge?32+f*48:3);
                point(x,y,charge?5:2.6);
                if(charge)line(x,y,x*1.13,y+10,1);
            }
            if(loop&&shape!=='charge'){
                if(shape==='shield'){
                    c.beginPath();c.ellipse(0,-41,44,51,0,-1.1,1.1);glow(1.15);
                }
                c.translate(37,-65);c.rotate(Math.PI/4);c.fillStyle=deep;
                c.fillRect(-7,-7,14,14);c.strokeStyle=jade;c.strokeRect(-7,-7,14,14);
                c.rotate(-Math.PI/4);point(0,0,5);
            }
            c.restore();return;
        }
        c.globalAlpha*=fade;
        if(!basic){
            c.save();c.globalAlpha*=.64;
            const r=(ult?76:53)*(.7+.3*rise);
            if(ult||shape==='seal'||shape==='elements'||shape==='rebirth')array(0,-2,r,.25,spin*.22);
            else{
                ring(r,.24,accent||jade,1.15);
                for(let i=0;i<4;i++)point(r*Math.cos(spin+i*tau/4),r*.24*Math.sin(spin+i*tau/4),3);
            }
            c.restore();
        }
        c.translate(0,-46);
        const dir=monster?-1:1;
        const angle=(seed%11-5)*.052;
        if(monster&&!basic&&p.target==='player'&&!still){
            const r=34+26*rise;
            c.save();c.rotate(angle+rise*.44);c.globalAlpha*=.66;
            for(let i=0;i<3;i++){
                c.rotate(tau/3);c.beginPath();c.arc(0,0,r,0,1.23);stroke(jade,1.1);
                point(r,0,4);
            }
            c.restore();
        }
        if(from&&t<.27&&!still&&!basic){
            const f=step(t/.27),x=(from.x-pos.x)/size,y=(from.y-pos.y)/size;
            c.save();c.globalAlpha*=1-f;
            c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x*.5,y*.5-35,0,0);glow(1.1);
            point(x*(1-f),y*(1-f)-70*f*(1-f),6);c.restore();
        }
        function crescent(a,offset,scale){
            c.save();c.rotate(a);c.translate(0,offset);c.scale(scale,scale);
            c.beginPath();c.moveTo(-74,17);c.quadraticCurveTo(-6,-39,77,6);
            c.quadraticCurveTo(-7,-21,-74,17);c.fillStyle=jade+'ba';c.fill();glow(1.2);c.restore();
        }
        function shard(x,y,a,h){
            c.save();c.translate(x,y);c.rotate(a);
            c.beginPath();c.moveTo(-8,0);c.lineTo(-5,-h*.63);c.lineTo(0,-h);c.lineTo(9,-h*.42);c.lineTo(7,0);
            c.fillStyle=deep+'9c';c.fill();stroke(jade,1.5);line(0,-h,3,-h*.35,1);c.restore();
        }
        c.save();c.scale(dir,1);
        if(basic)c.scale(.72,.72);
        switch(shape){
        case 'slash':case 'cleave':case 'cross':case 'triple':case 'claw':case 'counter':
            if(shape==='claw')c.globalAlpha*=.79;
            for(let i=0,n=shape==='triple'||shape==='claw'?3:shape==='cross'||shape==='counter'?2:1;i<n;i++){
                const f=step((t-i*.085)*3.7);
                if(!f)continue;
                crescent(angle+(shape==='claw'?-.8:(i%2?1:-1)*.69),shape==='claw'?i*14-14:15-24*f+i*8,(shape==='cleave'?1.3:shape==='claw' ? .82 : 1)*(.42+.58*f));
            }
            if(shape==='slash')blade(-33+90*rise,22-56*rise,-.56,70);
            if(shape==='counter')ring(42,1,jade,2);
            break;
        case 'pierce':blade(-37+116*rise,-5,angle,111);line(-79,7,62,-2,1.1);break;
        case 'crystal':case 'shatter':case 'break':
            for(let i=-2;i<=2;i++)shard(i*(shape==='break'?12+rise*19:20),45,i*.25,(89-17*Math.abs(i))*rise);
            if(shape==='break')crescent(-.9,0,1);break;
        case 'bolt':
            for(let i=-1;i<=1;i++){
                c.beginPath();c.moveTo(43*i,-99);
                for(let j=1;j<=8;j++)c.lineTo(43*i*(1-j/9)+Math.sin(seed+j*47+Math.floor(t*14))*13,-99+j*17);
                glow(i?1.2:2.5);
            }break;
        case 'pillar':
            for(let i=-3;i<=3;i++){
                const h=rise*(111-Math.abs(i)*18+9*Math.cos(spin+i)),x=i*13;
                c.beginPath();c.moveTo(x-9,40);c.bezierCurveTo(x-29,26,x+18,30-h,x,40-h);
                c.quadraticCurveTo(x+24,25,x+7,40);c.fillStyle=deep+'82';c.fill();stroke(jade,1.8);
            }break;
        case 'vine':case 'leaf':case 'chain':
            for(let side of [-1,1]){
                c.beginPath();
                for(let j=0;j<=28;j++){
                    const f=j/28*rise,x=side*45*Math.cos(f*7+spin*.35),y=45-90*f;
                    c.lineTo(x,y);
                    if(j%5===0&&shape!=='chain')petal(x,y,side*(f+1),.96,jade);
                }glow(1.4);
            }
            if(shape==='chain')for(let i=-3;i<=3;i++){c.save();c.translate(i*13,i*6);c.rotate(.45);ring(9,.52,'#ffe698',2);c.restore()}
            break;
        case 'shield':
            c.beginPath();c.moveTo(-41,-28);c.lineTo(0,-49);c.lineTo(41,-28);
            c.quadraticCurveTo(42,25,0,46);c.quadraticCurveTo(-42,25,-41,-28);
            c.fillStyle=deep+'39';c.fill();glow(1.6);
            for(const side of [-1,1])line(side*35,-24,side*20,6,1.2);
            point(0,-49,9);break;
        case 'heal':case 'rebirth':case 'aura':
            for(let i=-4;i<=4;i++)petal(0,43,i*(.26+rise*.12),2.4+rise*(shape==='rebirth'?2.5:1.2),i%2?jade+'a1':deep+'9f');
            for(let i=0;i<7;i++){
                const x=42*Math.sin(i*13),y=42-107*((t+i/7)%1);
                point(x,y,6);if(shape==='heal')line(x,y+4,x,y+11,1);
            }break;
        case 'elements':
            for(let i=0;i<5;i++){
                const a=spin+i*tau/5,x=51*Math.cos(a),y=45*Math.sin(a);
                c.save();c.translate(x,y);c.rotate(a);c.fillStyle=colors[elements[i]][0];
                c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(14,-4,-16,-27);c.quadraticCurveTo(-13,-7,0,0);c.fill();point(0,0,6);c.restore();
            }break;
        case 'sweep':case 'wave':case 'dispel':
            for(let i=-1;i<=1;i++)crescent((shape==='dispel'?i*2.09:-.23)+t*.45,18*i-12*rise,.93-.1*i);break;
        case 'seal':case 'curse':
            c.rotate(angle);c.translate(0,-20+rise*24);
            c.fillStyle=deep+'ad';c.fillRect(-14,-46,28,66);c.strokeStyle=jade;c.strokeRect(-14,-46,28,66);
            for(let i=0;i<4;i++)line(-8,-37+12*i,8,-32+12*i,1);
            line(0,-38,0,11,1.2);line(-6,4,0,11,1);
            if(shape==='curse')for(let i=0;i<3;i++){c.rotate(tau/3);crescent(0,37,.45)}
            break;
        case 'drain':case 'portal':case 'charge':
            c.rotate(spin);for(let i=0;i<4;i++){c.rotate(tau/4);crescent(.8,31+6*Math.sin(spin),.54)}
            ring(22+9*rise,1,jade,2);break;
        }
        c.restore();
        for(let i=0,n=basic?5:ult?16:9;i<n;i++){
            const a=seed%41+i*2.4,r=(29+i%4*11)*rise;
            point(Math.cos(a)*r,Math.sin(a)*r*.82,2+i%4);
        }
        c.restore();
    }
    root.PixelSpellArt={profile,normal,draw,targetFor};
})(window);
