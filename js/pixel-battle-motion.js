(function(root){
    'use strict';
    // Sheet and first row. Weapons are painted directly into the eight poses.
    const heroes={guardian:[0,0],iron:[0,2],berserker:[1,0],chain:[1,2],
        shadow:[2,0],spirit:[2,2],dao:[3,0],cloud:[3,2]};
    // Bound decoded atlas memory when travelling through many encounters.
    const sheets=new Map();
    const detailed=()=>root.PixelSettings?.renderRatio?.(1,1)!==1;
    function texture(name){
        const img=new Image(),base='assets/battles/atb/';
        const fallback=()=>{img.onerror=null;img.src=base+name+'.png';};
        if(!detailed())fallback();
        else{img.onerror=fallback;img.src=base+'2x/'+name+'.webp';}
        return img;
    }
    function sheet(index){
        const key=detailed()?index:~index;
        let img=sheets.get(key);
        if(img)sheets.delete(key);
        else{
            const name='motion-'+index;
            if(key>=0&&root.createImageBitmap){
                // Decode motion sheets off the animation thread, before the first
                // idle pose needs to copy pixels into its own layers.
                const pending={};
                img=pending;
                pending.ready=fetch('assets/battles/atb/2x/'+name+'.webp').then(response=>{
                    if(!response.ok)throw Error('Missing motion sheet');
                    return response.blob();
                }).then(blob=>root.createImageBitmap(blob)).then(bitmap=>{
                    if(sheets.get(key)===pending)sheets.set(key,bitmap);
                    else bitmap.close();
                }).catch(()=>{if(sheets.get(key)===pending)sheets.set(key,texture(name));});
            }else img=texture(name);
            if(sheets.size>=10)sheets.delete(sheets.keys().next().value);
        }
        sheets.set(key,img);
        return img;
    }
    function preloadRegionBoss(foe){
        const pose=root.PixelEnemyPoses?.[foe];
        if(!pose)return;
        const atlas=sheet(pose[0]),index=detailed()?pose[0]:~pose[0];
        if(!root.PixelMonsterIdle?.prepare)return;
        // Cut the first idle pose when the region sheet arrives. The encounter
        // can still construct it on demand if the player arrives immediately.
        Promise.resolve(atlas.ready).then(()=>{
            const img=sheets.get(index);
            if(img?.width&&img.complete!==false&&!root.PixelSettings?.reducedMotion()){
                root.PixelMonsterIdle.prepare(foe,0,img,0,pose[1]*256);
            }
        });
    }
    // A 2048px sheet holds sixteen poses. Drawing a pose from it for the first time copies
    // all 16 MB to the GPU, on the frame a hit also resolves a turn. Cut this monster's
    // poses out beforehand, one per idle period, so a new pose only copies its own 1 MB.
    const cells=new WeakMap();
    function cut(index,row){
        const img=sheets.get(index);
        if(!root.ImageBitmap||!(img instanceof root.ImageBitmap)||!root.requestIdleCallback)return;
        const size=img.width/4;
        let ready=cells.get(img);
        if(!ready)cells.set(img,ready=new Map());
        function next(frame){
            if(frame>7||sheets.get(index)!==img)return;
            const key=row*4+frame;
            if(ready.has(key))return next(frame+1);
            root.createImageBitmap(img,frame%4*size,(row+Math.floor(frame/4))*size,size,size).then(cell=>{
                ready.set(key,cell);
                root.requestIdleCallback(()=>next(frame+1));
            }).catch(()=>{});
        }
        root.requestIdleCallback(()=>next(0));
    }
    function preload(id,foe){
        if(heroes[id])sheet(heroes[id][0]);
        for(const key of [foe,foe+'-awakened']){
            const row=root.PixelEnemyPoses?.[key];
            if(!row)continue;
            const atlas=sheet(row[0]);
            Promise.resolve(atlas.ready).then(()=>cut(detailed()?row[0]:~row[0],row[1]));
            if(key===foe||!root.requestIdleCallback||!root.PixelMonsterIdle?.prepare)continue;
            // Pre-cut the awakened idle and charge layers before the half-HP hit.
            const index=detailed()?row[0]:~row[0];
            function warm(frame){
                const img=sheets.get(index);
                if(!img?.width||img.complete===false||root.PixelSettings?.reducedMotion())return;
                root.PixelMonsterIdle.prepare(key,frame,img,frame*256,row[1]*256);
                if(!frame)root.requestIdleCallback(()=>warm(1));
            }
            Promise.resolve(atlas.ready).then(()=>root.requestIdleCallback(()=>warm(0)));
        }
    }
    function sprite(ctx,id,frame,x,y,height,idleTime){
        const pose=heroes[id]||root.PixelEnemyPoses?.[id];
        if(!pose)return false;
        const img=sheet(pose[0]);
        const width=img.naturalWidth??img.width;
        if(!width||img.complete===false)return false;
        if(Number.isFinite(idleTime)&&frame<2&&!heroes[id]&&root.PixelMonsterIdle){
            root.PixelMonsterIdle.draw(ctx,id,frame,img,frame*256,pose[1]*256,x,y,height,idleTime);
            return true;
        }
        // The airborne sword turns horizontal on release. Its centre moves from
        // y=135 to 186 in the 256px cell; keep it on the same flight path.
        const pivotY=id==='void-court-runaway-sword'&&frame===2?228+51:228;
        const k=height/182,cell=width/4;
        const single=cells.get(img)?.get(pose[1]*4+frame);
        if(single){
            ctx.drawImage(single,x-128*k,y-pivotY*k,256*k,256*k);
            return true;
        }
        ctx.drawImage(img,frame%4*cell,(pose[1]+Math.floor(frame/4))*cell,cell,cell,x-128*k,y-pivotY*k,256*k,256*k);
        return true;
    }
    function family(name){
        if(name==='界外邪靈'||name==='古神碎影')return 'wraith';
        if(name==='無面旅者'||name==='混沌潮主'||name==='界海守墓人'||name==='混沌祖龍')return 'ranged';
        if(name==='混沌幼獸'||name==='斷界寄生體')return 'beast';
        if(name==='海眼巨魷'||name==='混沌霧妖'||name==='太古殘骨')return 'whale';
        if(name==='邪神眷屬')return 'fighter';
        if(name==='古神戰骸')return 'heavy';
        if(name==='九霄應龍'||name==='法則光靈'||name==='天罰化身')return 'wraith';
        if(name==='雲龍使徒'||name==='神律執行者')return 'ranged';
        if(name==='天罰靈槍')return 'shard';
        if(name==='九霄羽衛')return 'wing';
        if(name==='雷部龍裔')return 'beast';
        if(name==='九霄神卒'||name==='金鱗龍將')return 'fighter';
        if(name==='神域玄龜'||name==='神紋戰偶'||name==='九霄神衛')return 'heavy';
        if(name==='仙庭遺皇'||name==='靈寶殘片'||name==='仙庭遺侍')return 'wraith';
        if(name==='仙庭執法使'||name==='失序丹爐')return 'ranged';
        if(name==='失控飛劍')return 'shard';
        if(name==='太虛法衛'||name==='玄穹天將'||name==='太虛鎮界將')return 'heavy';
        if(name==='仙庭殘兵'||name==='玉階仙傀'||name==='天庭巡卒'||name==='雲闕劍侍')return 'fighter';
        if(name==='吞星天獸')return 'ranged';
        if(name==='斷界行者'||name==='星河擺渡使')return 'wraith';
        if(name==='銀河鯨影')return 'whale';
        if(name==='幽空渡鴉')return 'wing';
        if(name==='星砂靈獸'||name==='流星獵犬'||name==='璇璣星獸')return 'beast';
        if(name==='星門守將'||name==='星塵傀儡')return 'heavy';
        if(name==='星軌巡衛'||name==='虛空掠奪者'||name==='虛空旅蟲')return 'fighter';
        if(name==='萬劫古尊')return 'ranged';
        if(name==='劫火殘焰'||name==='斷碑殘靈'||name==='墜仙殘魂')return 'wraith';
        if(name==='雷劫碎片'||name==='破碎仙兵')return 'shard';
        if(name==='劫雷石獸')return 'beast';
        if(name==='墮落真仙'||name==='萬劫焰靈')return 'fighter';
        if(name==='流雲風靈')return 'wind';
        if(name==='天罡風伯')return 'ranged';
        if(name==='浮空靈鯨')return 'whale';
        if(name==='星風飛梭')return 'skiff';
        if(name==='天域雲鹿')return 'beast';
        if(name==='鎖魂骨犬')return 'beast';
        if(name==='奪魂鬼將'||name==='冥土屍將')return 'heavy';
        if(name==='斷魂無常')return 'fighter';
        if(name==='亡骨巫師'||name==='幽冥判官')return 'ranged';
        if(name==='幽冥帝魄'||name==='噬魂鬼火'||name==='幽火遊魂')return 'wraith';
        if(/^(玄石妖狼|斷層巨蜥|晶洞岩蛛|地脈龍獸)$/.test(name))return 'beast';
        if(name==='黑曜泥靈')return 'slime';
        if(name==='流寇箭手'||name==='毒火祭司')return 'ranged';
        if(name==='赤羽妖侯')return 'wing';
        if(name==='赤霞樹妖'||name==='古樹寄生妖')return 'heavy';
        if(name==='炎甲蜥')return 'beast';
        if(name==='古松樹靈'||name==='黑風寨主')return 'heavy';
        if(name==='青角山君'||name==='靈草山兔')return 'beast';
        if(/鳥|蝠|鷹|鴉|鳳|雀|鶴|蜂|蝶|翼|禽|鵬/.test(name))return 'wing';
        if(/魂|幽|靈|鬼|幻|妖火|法師|祭司|仙|巫/.test(name))return 'spirit';
        if(/石|岩|甲|龜|傀|盾|巨|衛|守|將|王/.test(name))return 'heavy';
        if(/鼠|狼|虎|狐|犬|豹|獸|猴|猿|兔|蛛|蛇|蜥|龍|獅/.test(name))return 'beast';
        return 'fighter';
    }
    const melee=new Set(['po-jun-jian-jue','kai-shan-zhan','zhui-hun-ci','san-cai-lian-zhan','zhu-xie-yi-ji','xue-sha-zhan','jie-shi-fan-ji']);
    const support=new Set(['hui-chun-shu','jin-gang-hu-ti','qing-xin-jue','xuan-jia-fan-zhen','ji-feng-bu','ning-shen-jue','ni-ming-jue']);
    const colors={guardian:'#5affe3',iron:'#ffbb53',chain:'#63e3fb',shadow:'#cb89ff',berserker:'#ff5841',dao:'#80ffbd',cloud:'#92dfff',spirit:'#698fff',sword:'#ffdb71'};
    const elements={'lie-yan-jian-qi':'#ff6726','han-shuang-feng-mai':'#75faff','jing-lei-jue':'#b88aff','qing-mu-chan-shen':'#72ff78','hou-tu-zhen-ji':'#ffb14f','xue-sha-zhan':'#ff335e','hui-chun-shu':'#65ffaf','qing-xin-jue':'#5dfecd'};
    // Wind-up, release and recovery are measured from the resolver's contact frame.
    // [forward reach, lift, retreat, cast-frame switch in ms, recovery in ms]
    const casting={
        guardian:[.08,.025,.045,145,280], iron:[.03,0,.025,95,385],
        chain:[.13,.04,.07,190,320], berserker:[.17,.14,.07,110,365],
        shadow:[.19,.07,.12,75,215], sword:[.12,.105,.04,135,300],
        dao:[.02,.19,.06,210,410], spirit:[.055,.14,.035,245,370],
        cloud:[.09,.22,.08,180,445]
    };
    const kinds={
        'po-jun-jian-jue':'metal','kai-shan-zhan':'earth','zhui-hun-ci':'shadow',
        'san-cai-lian-zhan':'metal','zhu-xie-yi-ji':'metal','xue-sha-zhan':'blood',
        'lie-yan-jian-qi':'fire','han-shuang-feng-mai':'water','jing-lei-jue':'bolt',
        'qing-mu-chan-shen':'wood','hou-tu-zhen-ji':'earth','hui-chun-shu':'wood',
        'jin-gang-hu-ti':'metal','qing-xin-jue':'water','xuan-jia-fan-zhen':'earth',
        'ji-feng-bu':'water','ning-shen-jue':'shadow','po-jia-zhou':'fire',
        'zhen-hun-yin':'shadow','qu-san-jue':'water','ni-ming-jue':'blood',
        'jie-shi-fan-ji':'metal','tai-xu-gui-yi':'shadow'
    };
    const five=['metal','wood','water','fire','earth'];
    const palette={metal:'#ffe18a',wood:'#7affaa',water:'#72ecff',fire:'#ff823e',earth:'#e9ae64',shadow:'#b295ff',blood:'#ff487e',bolt:'#daafff'};
    const tau=Math.PI*2;
    function burst(c,key,age,x,y,height){
        if(age<0||age>=430)return;
        const t=age/430,r=.1+.53*(1-(1-t)**3);
        c.save();c.translate(x,y-height*.48);c.scale(height,height);
        c.globalAlpha=Math.min(1,(1-t)*2);c.lineWidth=.014;
        for(let i=0;i<10;i++){
            const type=key==='wu-xing-lun-zhuan'?five[i%5]:kinds[key];
            const angle=tau*i/10+.3,dx=Math.cos(angle)*r,dy=Math.sin(angle)*r;
            c.save();
            c.fillStyle=palette[type];c.strokeStyle='#fff6da';
            if(type==='bolt'){
                c.rotate(angle);c.beginPath();c.moveTo(.04,0);c.lineTo(r*.6,-.09);
                c.lineTo(r*.51,.04);c.lineTo(r,0);c.strokeStyle=palette.bolt;c.stroke();
            }else if(type==='earth'){
                c.translate(dx,.38-Math.abs(dy)-.46*Math.sin(t*Math.PI));c.rotate(i+t*5);
                c.fillRect(-.048,-.048,.096,.096);c.fillStyle='#fff2be';c.fillRect(-.048,-.048,.096,.02);
            }else{
                c.translate(dx,dy-(type==='fire'||type==='blood' ? .46*t : 0));
                c.rotate(type==='fire'?-1.57+.25*Math.sin(i+t*8):angle+(type==='wood'?t*4:0));
                if(type==='wood'||type==='blood'){
                    c.beginPath();c.ellipse(0,0,.09,.036,0,0,tau);c.fill();
                    c.fillStyle='#ecffdf';c.fillRect(-.075,0,.14,.009);
                }else{
                    const length=type==='metal' ? .24 : type==='water' ? .155 : .12;
                    c.beginPath();c.moveTo(-length,0);c.lineTo(0,-.04);c.lineTo(.085,0);c.lineTo(0,.04);c.closePath();c.fill();
                    c.beginPath();c.moveTo(-length*.65,0);c.lineTo(.06,0);c.stroke();
                }
            }
            c.restore();
        }
        c.restore();
    }
    function threat(c,x,y,h,phase,boss){
        c.save();c.translate(x,y);c.scale(h,h*.34);
        c.strokeStyle=boss?'#ff5473':'#ffb452';c.fillStyle=boss?'#ff355333':'#ff982825';
        c.lineWidth=.024;c.beginPath();c.arc(0,0,.63,0,tau);c.fill();c.stroke();
        c.beginPath();c.arc(0,0,.63+.32*(1-phase),0,tau);c.stroke();
        c.fillStyle='#ffe6a3';
        for(let i=0;i<8;i++){c.rotate(tau/8);c.fillRect(.54,-.022,.16,.044)}
        c.restore();
    }
    function spell(ctx,id,command,age,x,y,tx,ty,h){
        const ult=command.kind==='ultimate',key=command.skill?.id;
        if(!ult&&!key||age>420)return;
        const self=ult?!command.offensive:support.has(key);
        const color=elements[key]||colors[id]||'#ffdc75';
        const t=Math.min(1,Math.max(0,1+age/(ult?790:410))),out=Math.max(0,age/420);
        const radius=h*(ult ? .55:.4)*(.45+.55*t+.35*out);
        ctx.save();ctx.globalCompositeOperation='lighter';
        ctx.globalAlpha=(1-out)*t*.82;ctx.strokeStyle=color;ctx.fillStyle='#fffbce';
        ctx.shadowColor=color;ctx.shadowBlur=7;ctx.lineWidth=Math.max(1,h*.013);
        ctx.save();ctx.translate(x,y);ctx.scale(1,.29);ctx.rotate(t*2+out);
        for(const size of [radius,radius*.83]){
            ctx.beginPath();ctx.arc(0,0,size,0,Math.PI*2);ctx.stroke();
        }
        for(let i=0;i<12;i++){
            ctx.rotate(Math.PI/6);
            ctx.fillRect(radius*.86,-2,radius*.12,4);
            if(ult&&i%2===0)ctx.strokeRect(radius*.54,-radius*.12,radius*.24,radius*.24);
        }
        ctx.restore();
        const close=melee.has(key)||ult&&['shadow','berserker'].includes(id);
        if(close&&age>=-105&&age<215){
            const swing=(age+105)/320;
            ctx.save();ctx.translate(tx,ty-h*.5);ctx.rotate(-1.1+swing*2.2);
            ctx.globalAlpha=Math.sin(swing*Math.PI);
            ctx.beginPath();ctx.moveTo(-h*.62,-h*.55);
            ctx.quadraticCurveTo(h*.7,0,-h*.5,h*.54);
            ctx.quadraticCurveTo(h*.43,0,-h*.62,-h*.55);
            ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#fff5ce';ctx.stroke();
            ctx.restore();
        }
        if(!self&&!close&&age>=-240&&age<=0){
            const u=1+age/240;
            for(let j=0;j<3;j++){
                ctx.beginPath();
                for(let i=0;i<=16;i++){
                    const v=Math.max(0,u-i*.012);
                    ctx.lineTo(x+(tx-x)*v,y-h*.56+(ty-y)*v-Math.sin(v*Math.PI)*h*(.36-j*.25));
                }
                ctx.stroke();
                const fx=x+(tx-x)*u,fy=y-h*.56+(ty-y)*u-Math.sin(u*Math.PI)*h*(.36-j*.25);
                ctx.save();ctx.translate(fx,fy);ctx.rotate(-.25);
                ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-h*.19,0);
                ctx.lineTo(0,-h*.05);ctx.lineTo(h*.09,0);ctx.lineTo(0,h*.05);ctx.fill();
                ctx.fillStyle='#fff9ce';ctx.fillRect(-h*.06,-h*.012,h*.11,h*.024);ctx.restore();
            }
        }
        const cx=self?x:tx,cy=self?y:ty;
        if(age>=0&&self)for(let i=0;i<(ult?18:10);i++){
            const angle=i*2.4,r=h*(.16+out*.58);
            const sx=cx+Math.cos(angle)*r,sy=cy-h*.5+(self?-out*h*.48:Math.sin(angle)*r);
            ctx.fillStyle=i%2?color:'#fffde0';
            ctx.fillRect(sx,sy,h*.025,h*(self ? .09:.025));
        }
        ctx.restore();
    }
    root.PixelBattleMotion={detailed,texture,preload,preloadRegionBoss,sprite,family,melee,spell,colors,support,casting,burst,threat};
})(window);
