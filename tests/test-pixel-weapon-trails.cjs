'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs'),{field}=require('./pixel-encounter-helpers.cjs');
const out='tmp/set-regalia';
fs.mkdirSync(out,{recursive:true});
async function gallery(){
    const cv=document.createElement('canvas');cv.width=1260;cv.height=840;
    const c=cv.getContext('2d'),classes=Object.values(PixelCharacterArt.catalog);
    const p=gameState.player,profiles=new Set(),frames=new Set();
    const sample=document.createElement('canvas');sample.width=420;sample.height=280;
    const g=sample.getContext('2d');
    const attack={command:{kind:'attack'},contact:425,resolved:false};
    const from={x:98,y:232},to={x:322,y:220};
    for(const [i,id] of PixelRegalia.roles.entries()){
        p.class=classes.find(a=>a.id===id).name;
        const name=Object.keys(PixelRegalia.sets)[i];
        p.equipment.weapon={setName:name,type:'weapon',handedness:'one_hand',enhance:9};
        p.equipment.offhand={setName:name,type:'shield',enhance:6};
        const tint=PixelRegalia.accent(p.equipment.weapon);
        const trail=(age,color,move=attack,weapon={})=>PixelClassVfx.weaponTrail(g,id,color,move,age,from,to,146,weapon);
        g.clearRect(0,0,420,280);
        const blank=sample.toDataURL();
        trail(-270,tint);trail(10,tint,{...attack,resolved:true,hurtEnemy:false});
        trail(-60,tint,{...attack,command:{kind:'skill'}});
        if(blank!==sample.toDataURL())throw Error('out-of-window trail '+id);
        trail(-60,'#89dfff');const first=sample.toDataURL();profiles.add(first);
        g.clearRect(0,0,420,280);trail(-115,'#89dfff');
        if(blank===first||first===sample.toDataURL())throw Error('empty or static trail '+id);
        g.clearRect(0,0,420,280);trail(-60,'#89dfff',attack,{enhance:15});
        if(first===sample.toDataURL())throw Error('enhancement '+id);
        g.fillStyle=i%2?'#122433':'#0e1e2c';g.fillRect(0,0,420,280);
        g.fillStyle='#f5d499';g.font='bold 21px sans-serif';g.fillText(p.class,24,36);
        g.fillStyle='#b7cfdb';g.font='17px sans-serif';g.fillText(name,307,35);
        for(let n=0;n<120;n++){
            if(PixelWardrobe.battle(g,p.class,id==='sword'?5:3,from.x,from.y,146))break;
            if(n===119)throw Error('loading '+id);
            await new Promise(r=>setTimeout(r,20));
        }
        trail(-65,tint,attack,p.equipment.weapon);
        frames.add(sample.toDataURL());c.drawImage(sample,i%3*420,Math.floor(i/3)*280);
    }
    return {pic:cv.toDataURL(),shapes:profiles.size,frames:frames.size};
}
(async()=>{
    const b=await chromium.launch(),errors=[];
    try{
        const p=await b.newPage({viewport:{width:1440,height:900}});
        p.on('pageerror',e=>errors.push(e.message));
        p.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
        await fresh(p,'劍仙真君');await p.clock.resume();
        const {pic,shapes,frames}=await p.evaluate(gallery);
        assert.equal(shapes,9);assert.equal(frames,9);
        fs.writeFileSync(out+'/trails.png',Buffer.from(pic.split(',')[1],'base64'));
        await field(p);
        await p.evaluate(()=>{
            const original=PixelClassVfx.weaponTrail;
            window.trails=[];
            PixelClassVfx.weaponTrail=(...args)=>{
                const [,id,color,move,age,,,,weapon]=args;
                if(move.command.kind==='attack')trails.push({id,color,age,enhance:weapon?.enhance});
                return original(...args);
            };
            const e=gameState.player.equipment;
            e.weapon=generateReincarnationEquipment('weapon_one_hand');e.weapon.enhance=9;
            e.offhand=generateReincarnationEquipment('shield');e.offhand.enhance=6;
            gameState.player.ap=50;gameState.player.hp=gameState.player.maxHp=1e6;
            if(!PixelBattle.encounter())throw Error('encounter');
        });
        await p.click('[data-command=attack]');
        await p.waitForFunction(()=>trails.some(t=>t.age>=0),null,{timeout:7000});
        const result=await p.evaluate(()=>trails.some(t=>t.age<0&&t.age>-245&&t.id==='sword'&&t.enhance===9&&t.color==='#fff1a3'));
        assert(result);assert.deepEqual(errors,[]);
        console.log('PASS nine distinct animated trails, enhancement, actual attack and set color');
    }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
