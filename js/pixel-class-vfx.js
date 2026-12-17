(function(root){
    'use strict';
    // Timings are offsets from the existing contact, never extra combat actions.
    const beats={
        guardian:[0,175],iron:[0,205],chain:[0,115,240],
        berserker:[0,160],shadow:[0,95,190],sword:[0,135,255],
        dao:[0,185],spirit:[0,125,250],cloud:[0,145,265]
    };
    const tau=Math.PI*2;
    const clamp=t=>Math.min(1,Math.max(0,t));
    function ring(c,r,n=0){
        c.beginPath();
        if(n){
            for(let i=0;i<n;i++)c.lineTo(Math.cos(i*tau/n)*r,Math.sin(i*tau/n)*r);
            c.closePath();
        }else c.arc(0,0,r,0,tau);
        c.stroke();
    }
    function signature(c,id,t,i,color){
        const r=.23+.42*t;
        c.strokeStyle=color;c.fillStyle=color;c.lineWidth=.025;
        if(id==='guardian'){
            c.rotate(Math.PI/6);
            ring(c,r,6);ring(c,r*.82,6);
            for(let j=0;j<6;j++){c.rotate(tau/6);c.fillRect(r-.04,-.025,.11,.05)}
        }else if(id==='iron'){
            for(let j=-2;j<=2;j++){
                const h=(1-Math.abs(j)*.26)*r*1.8;
                const x=j*.19,y=.44-h;
                c.beginPath();c.moveTo(x,y-.05);c.lineTo(x+.087,y+.05);
                c.lineTo(x+.087,.35);c.lineTo(x,.47);c.lineTo(x-.087,.35);
                c.lineTo(x-.087,y+.05);c.closePath();
                c.fillStyle=color+'42';c.fill();c.strokeStyle='#fff2c2';c.lineWidth=.012;c.stroke();
                c.beginPath();c.moveTo(x-.087,y+.05);c.lineTo(x,y+.14);
                c.lineTo(x+.087,y+.05);c.moveTo(x,y+.14);c.lineTo(x,.47);
                c.strokeStyle=color;c.stroke();
            }
        }else if(id==='chain'){
            c.rotate(i*1.05-.55);
            for(let j=-4;j<=4;j++){
                c.beginPath();c.ellipse(j*.15,0,.105,j%2 ? .035:.066,0,0,tau);c.stroke();
            }
        }else if(id==='spirit'){
            c.rotate(t+i);ring(c,r,3);c.rotate(Math.PI);ring(c,r,3);ring(c,r);
            for(let j=0;j<6;j++){c.rotate(tau/6);c.fillRect(r-.03,-.03,.06,.06)}
        }else if(id==='dao'){
            c.rotate(t*2+i*Math.PI);
            ring(c,r);
            c.beginPath();c.arc(0,-r/2,r/2,-Math.PI/2,Math.PI/2);
            c.arc(0,r/2,r/2,-Math.PI/2,Math.PI/2,true);c.stroke();
            for(const y of [-r/2,r/2]){c.beginPath();c.arc(0,y,.045,0,tau);c.fill()}
        }else if(id==='cloud'){
            c.rotate(i*.84+t*1.8);c.scale(1,.5);
            for(let j=0;j<3;j++){
                c.rotate(tau/3);c.beginPath();c.arc(0,0,r+.12,0,1.65);
                c.quadraticCurveTo(-r,.55,-r*.48,.17);c.stroke();
            }
        }else{
            const heavy=id==='berserker',blade=id==='sword';
            c.rotate(heavy?(i?1.15:-.85):blade?[-.68,.68,-1.38][i]:[.55,-.55,0][i]);
            c.scale(.58+t*.52,heavy?2.1:blade?1:.72);
            c.beginPath();c.moveTo(-.92,.04);
            c.quadraticCurveTo(.08,-.29,.92,.01);c.quadraticCurveTo(.15,-.06,-.92,.04);c.fill();
            c.strokeStyle='#fff9de';c.stroke();
            if(heavy)for(let j=-2;j<=2;j++)c.fillRect(j*.15,-.15,.045,-(3-Math.abs(j))*.055);
            if(blade){c.fillRect(-.55,-.29,.036,.35);c.fillRect(-.78,-.14,.26,.048)}
        }
    }
    // Reuse the same high-resolution blade edge under each pose transform.
    const edges=new Map();
    function bladeEdge(color,r,thickness){
        const key=color+':'+r+':'+thickness.toFixed(4);
        if(edges.has(key))return edges.get(key);
        const cv=document.createElement('canvas');cv.width=768;cv.height=1536;
        const c=cv.getContext('2d');
        c.translate(440,768);c.scale(768,768);
        const edge=c.createLinearGradient(0,-r,0,r);
        edge.addColorStop(0,color+'00');edge.addColorStop(.3,color);
        edge.addColorStop(.53,'#fffce7');edge.addColorStop(.72,color);edge.addColorStop(1,color+'00');
        c.fillStyle=edge;
        c.beginPath();c.moveTo(-r*.57,-r);
        c.bezierCurveTo(r*.5,-r*.46,r*.5,r*.48,-r*.57,r);
        c.bezierCurveTo(r*.5-thickness,r*.45,r*.5-thickness,-r*.45,-r*.57,-r);c.fill();
        c.strokeStyle=edge;c.lineWidth=.012;c.stroke();
        if(edges.size>=3)edges.delete(edges.keys().next().value);
        edges.set(key,cv);
        return cv;
    }
    function prepareWeapon(id,color,weapon){
        const n=Math.min(15,Math.max(0,Number(weapon?.enhance)||0));
        const thickness=.17*(weapon?.handedness==='two_hand'?1.3:1)*(1+n*.014);
        if(id==='guardian'){bladeEdge(color,.67,thickness);bladeEdge(color,.58,.035);}
        if(id==='berserker')bladeEdge(color,.83,thickness);
    }
    // The trail follows the sampled animation clock, including hit stop. No damage events.
    function weaponTrail(c,id,color,move,age,from,to,h,weapon){
        if(!beats[id]||move.command.kind!=='attack'||move.contact<200||age< -245||age>180)return;
        if(age>=0&&(!move.resolved||!move.hurtEnemy))return;
        const n=Math.min(15,Math.max(0,Number(weapon?.enhance)||0));
        const heavy=weapon?.handedness==='two_hand';
        const t=clamp(1+age/245),fade=clamp(t*4)*(1-clamp(age/180));
        const travel=t*t*(3-2*t);
        const x0=from.x+h*.29,y0=from.y-h*.57;
        const dx=(to.x-x0)/h,dy=(to.y-h*.48-y0)/h;
        const x=dx*travel,y=dy*travel;
        const width=(heavy?1.3:1)*(1+n*.014);
        c.save();c.translate(x0,y0);c.scale(h,h);
        c.globalAlpha=fade*(.8+n*.012);c.lineCap='round';c.lineJoin='round';
        // Layer a translucent colored edge and a fine hot core on the same path.
        function trace(w){
            c.strokeStyle=color+'54';c.lineWidth=w*width*2.1;c.stroke();
            c.strokeStyle=color;c.lineWidth=w*width;c.stroke();
            c.strokeStyle='#fffbe4';c.lineWidth=w*.31;c.stroke();
        }
        function shard(a,b,theta,len,r){
            c.save();c.translate(a,b);c.rotate(theta);
            c.beginPath();c.moveTo(0,0);c.lineTo(-len*.75,r);c.lineTo(-len,0);c.lineTo(-len*.75,-r);c.closePath();
            c.fillStyle=color;c.fill();
            c.beginPath();c.moveTo(0,0);c.lineTo(-len*.88,0);
            c.strokeStyle='#fffde5';c.lineWidth=.012;c.stroke();c.restore();
        }
        function crescent(r,thickness){
            c.drawImage(bladeEdge(color,r,thickness),-440/768,-1,1,2);
        }
        if(id==='guardian'){
            // A rising half-moon with a second fine rim.
            c.translate(x,y);c.rotate(-.85+travel*1.13);
            crescent(.67,.17*width);c.translate(.084,0);crescent(.58,.035);
            for(let i=-3;i<=3;i++)shard(.16-i*i*.022,i*.114,Math.PI+i*.12,.06,.022);
        }else if(id==='iron'){
            // Descending weight, then a fracture spreading across the floor.
            const drop=.85*(1-travel);
            for(let i=-2;i<=2;i++){
                const a=x+i*.077;
                shard(a,y-drop,1.31,.76-Math.abs(i)*.15,.046*width);
            }
            c.save();c.translate(x,y-drop);c.rotate(-.24);
            c.beginPath();c.moveTo(-.23,-.1);c.lineTo(0,-.04);c.lineTo(.23,-.1);
            c.lineTo(.29,.06);c.lineTo(0,.17);c.lineTo(-.29,.06);c.closePath();
            c.fillStyle=color+'ad';c.fill();trace(.023);
            c.rotate(Math.PI/4);c.strokeStyle='#fff7be';c.lineWidth=.018;ring(c,.126,4);ring(c,.069,4);c.restore();
            if(age>=0)for(const side of [-1,1]){
                c.beginPath();c.moveTo(x,y+.04);c.lineTo(x+side*.17,y+.39);
                c.lineTo(x+side*.38,y+.34);c.lineTo(x+side*(.42+age*.002),y+.46);trace(.028);
            }
        }else if(id==='chain'){
            const bend=.24*Math.sin(t*Math.PI);
            const links=Math.min(18,Math.max(3,Math.ceil(Math.hypot(x,y)*7)));
            c.beginPath();
            for(let i=0;i<links;i++){
                const u=(i+.5)/links,a=x*u,b=y*u-bend*Math.sin(Math.PI*u);
                const rot=Math.atan2(y-bend*Math.PI*Math.cos(Math.PI*u),x);
                c.moveTo(a+.09*Math.cos(rot),b+.09*Math.sin(rot));
                c.ellipse(a,b,.09,i%2?.025:.052,rot,0,tau);
            }
            trace(.018);c.translate(x,y);c.rotate(t*4);c.strokeStyle=color;c.lineWidth=.04;ring(c,.115,6);
            for(let i=0;i<6;i++){c.rotate(tau/6);shard(.18,0,0,.16,.045);}
        }else if(id==='berserker'){
            // Opposed axe arcs and torn flame tips.
            c.translate(x,y);c.rotate(.95*(1-travel));
            for(const side of [-1,1]){
                c.save();c.rotate(side*.93);crescent(.83,.17*width);c.restore();
                for(let i=0;i<5;i++)shard(-.12-i*.11,side*(.15+i*.09),side*2.75,.22,.039);
            }
        }else if(id==='shadow'){
            for(let i=-1;i<=1;i++){
                const offset=i*(.25-.18*travel);
                c.beginPath();c.moveTo(x-.72,y+offset+i*.18);
                c.lineTo(x+.14,y+offset-i*.11);trace(.019);
                shard(x+.16,y+offset-i*.12,-i*.32,.29,.045);
            }
        }else if(id==='spirit'){
            // Three stars orbit a common axis and converge at contact.
            for(let i=0;i<3;i++){
                const theta=t*5+i*tau/3,r=.31*(1-travel);
                const a=x+r*Math.cos(theta),b=y+r*Math.sin(theta);
                c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(x*.48,y*.5+.4*Math.sin(theta-1),a,b);trace(.018);
                c.beginPath();c.arc(a,b,.063,0,tau);c.fillStyle='#fffce4';c.fill();trace(.024);
            }
        }else if(id==='dao'){
            c.translate(x,y);c.rotate(t*4);
            c.beginPath();c.arc(0,0,.24,0,tau);trace(.02);
            for(const side of [-1,1]){
                c.rotate(Math.PI);
                c.beginPath();c.arc(0,-.12,.12,-Math.PI/2,Math.PI/2);trace(.022);
                c.fillStyle=side===1?color:'#fff9ce';c.fillRect(-.031,-.15,.062,.062);
                c.beginPath();c.rect(-.06,.31,.12,.24);c.moveTo(-.035,.38);c.lineTo(.035,.47);trace(.018);
            }
        }else if(id==='cloud'){
            for(let i=-1;i<=1;i++){
                const b=y+i*.14;
                c.beginPath();c.moveTo(x-.87,b+.13);c.bezierCurveTo(x-.47,b-.3,x+.32,b-.12,x,b+.04);
                c.quadraticCurveTo(x-.16,b+.11,x-.14,b-.015);trace(.023);
                shard(x-.17,b-.1,-.36,.27,.055);
            }
        }else if(id==='sword'){
            for(let i=-1;i<=1;i++){
                const a=x-i*i*.15,b=y+i*(.31-.18*travel),angle=-i*.31;
                shard(a+.22,b,angle,.69,.045);
                c.save();c.translate(a+.22,b);c.rotate(angle);
                c.fillStyle=color;c.fillRect(-.77,-.016,.2,.032);
                for(const side of [-1,1])shard(-.46,side*.115,side*.82,.17,.042);
                c.translate(-.57,0);c.strokeStyle='#fffde4';c.lineWidth=.012;ring(c,.063,4);
                c.beginPath();c.moveTo(-.21,0);c.quadraticCurveTo(-.4,.1,-.61,.08);trace(.014);c.restore();
            }
        }
        c.restore();
        if(n>=3){
            c.save();c.translate(x0+x*h,y0+y*h);c.scale(h,h);c.globalAlpha=fade;
            for(let i=0;i<Math.floor(n/2);i++){
                const theta=i*2.4+t*3,d=.18+.06*(i%4);
                c.fillStyle=i%2?color:'#fff7bf';c.fillRect(Math.cos(theta)*d,Math.sin(theta)*d,.021,.021);
            }
            c.restore();
        }
    }
    function followUp(id,age){
        const hits=beats[id];
        if(!hits||age<=0)return null;
        const last=hits[hits.length-1];
        if(age>last+300)return null;
        const next=hits.find(ms=>ms>age);
        const windup=next!==undefined&&next-age<50;
        return {last,windup,pull:next===undefined?0:Math.sin(Math.PI*clamp((next-age)/85))};
    }
    function combo(c,id,color,move,age,x,y,h,self){
        if(!beats[id]||age<0||age>610||!move.resolved||(!self&&!move.hurtEnemy))return;
        const ultimate=move.command.kind==='ultimate';
        const sequence=ultimate&&['berserker','sword'].includes(id)?[0]:beats[id];
        c.save();c.translate(x,y-h*.49);
        const scale=h*(ultimate?1.14:.84);
        c.scale(scale,scale);c.shadowColor=color;c.shadowBlur=5;
        for(let i=0;i<sequence.length;i++){
            const t=(age-sequence[i])/(ultimate?340:245);
            if(t<0||t>=1)continue;
            c.save();c.globalAlpha=(1-t*t)*.94;
            if(!self)c.translate((i%2?1:-1)*.065,i===1?-.08:.02);
            signature(c,id,t,i,color);
            c.restore();
            c.save();c.globalAlpha=1-t;c.rotate(i*1.42);
            for(let j=0;j<10;j++){
                c.rotate(tau/10);c.fillStyle=j%2?color:'#fffbe1';
                const d=.12+(j%3*.11+.37)*Math.sqrt(t);
                c.fillRect(d,-.011,(1-t)*.15,.022);
            }
            c.restore();
        }
        c.restore();
    }
    function cutin(c,img,color,role,title,age,w,h,top){
        if(age>=-135||age< -870)return;
        const t=(age+870)/735,fade=clamp(t*6)*clamp((1-t)*5);
        const band=Math.min(190,(h-top)*.76,w*.36);
        if(band<34)return;
        c.save();c.globalAlpha=fade*.42;c.fillStyle='#010714';c.fillRect(0,0,w,h);
        c.globalAlpha=fade;c.translate((fade-1)*w*.22,top+(h-top-band)*.38);
        c.transform(1,-band*.09/w,0,1,0,band*.05);
        c.beginPath();c.rect(0,0,w,band);c.clip();
        const bg=c.createLinearGradient(0,0,w,0);
        bg.addColorStop(0,'#071018');bg.addColorStop(.28,color);bg.addColorStop(.56,'#101628');bg.addColorStop(1,'#070d18');
        c.fillStyle=bg;c.fillRect(0,0,w,band);
        c.fillStyle='#030e2399';c.fillRect(0,0,w,band);
        for(let j=0;j<30;j++){
            c.fillStyle=j%3?color+'50':'#fffad64a';
            c.fillRect(w*((j*.618+t*.7)%1-.2),band*((j*17)%31)/31,w*(.09+j%4*.05),1+j%3);
        }
        const compact=w<600;
        const cx=w*(compact ? .24:.29),tx=w*(compact ? .74:.71);
        c.save();c.translate(cx,band*.63);c.scale(band,band);c.rotate(t*.55);
        c.strokeStyle=color;c.lineWidth=.009;ring(c,.63);ring(c,.56,8);ring(c,.5,4);c.restore();
        if(img?.naturalWidth){
            const ph=band*2.32,pw=ph*img.naturalWidth/img.naturalHeight;
            c.drawImage(img,cx-pw/2+w*.035*(t-.5),-band*.055,pw,ph);
        }
        c.fillStyle=color;c.fillRect(0,0,w,3);c.fillRect(0,band-3,w,3);
        c.textAlign='center';c.textBaseline='middle';c.shadowColor='#020618';c.shadowBlur=6;
        c.font='bold '+Math.max(12,band*.13)+'px system-ui';
        c.fillText(role+'　／　絕招',tx,band*.27,w*.42);
        c.font='900 '+Math.min(band*.37,w*.1)+'px "Microsoft JhengHei",serif';
        c.lineWidth=3;c.strokeStyle='#0c1123';c.strokeText(title,tx,band*.61,w*.44);
        c.fillStyle='#fff5ce';c.fillText(title,tx,band*.61,w*.44);
        c.restore();
    }
    // The equipment portrait is already loaded in battle. Keep the canvas cut-in as fallback.
    function reveal(panel,role,id,title,contact){
        const portrait=root.PixelWardrobe?.cutin(role);
        const src=portrait?.naturalWidth?portrait.src:root.PixelCharacterArt?.get(role)?.creationPortrait;
        if(!src||!panel.animate)return false;
        const scene=document.createElement('div'),image=new Image(),label=document.createElement('div');
        scene.className='atb-reveal';
        scene.setAttribute('aria-hidden','true');
        scene.style.setProperty('--aura',root.PixelBattleMotion.colors[id]||'#ffda82');
        image.src=src;image.alt='';
        const heading=document.createElement('strong');
        heading.textContent=title;
        label.append(role+'　／　絕招',heading);
        const wheel=document.createElement('canvas');
        wheel.width=wheel.height=512;
        const c=wheel.getContext('2d',{willReadFrequently:true});
        c.translate(256,256);c.scale(218,218);
        c.strokeStyle='#fff4cb';c.lineWidth=.009;
        ring(c,1);ring(c,.96,12);
        signature(c,id,.8,0,root.PixelBattleMotion.colors[id]);
        scene.append(wheel,image,label);panel.append(scene);
        const duration=contact-85;
        const tracks=[
            wheel.animate([{transform:'rotate(-36deg)'},{transform:'rotate(30deg)'}],duration),
            image.animate([{transform:'translateX(-24%) scale(.93)'},{transform:'translateX(0) scale(1.08)'}],{duration,easing:'ease-out'}),
            label.animate([{transform:'translateX(30%)'},{transform:'translateX(0)'}],{duration:300,easing:'ease-out'}),
            scene.animate([{opacity:0},{opacity:1,offset:.17},{opacity:1,offset:.79},{opacity:0}],{duration,fill:'forwards'}),
        ];
        for(const track of tracks)track.pause();
        return age=>{
            if(age>=duration){scene.remove();return false;}
            for(const track of tracks)track.currentTime=age;
            return true;
        };
    }
    root.PixelClassVfx={reveal,cutin,combo,followUp,weaponTrail,prepareWeapon};
})(window);

