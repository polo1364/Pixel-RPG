'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),{chromium}=require('playwright');
const {fresh}=require('./test-pixel-story.cjs');
const out='tmp/set-regalia';
fs.mkdirSync(out,{recursive:true});

async function inspect(){
    const player=gameState.player,e=player.equipment,grade=EquipmentRaritySystem.getGrade('epic');
    const classes=Object.values(PixelCharacterArt.catalog);
    const sets=[...Object.values(EQUIPMENT_SETS),...Object.values(EQUIPMENT_SETS_2),REINCARNATION_SET];
    const gear=Object.keys(PixelRegalia.sets).map(name=>{
        const set=sets.find(s=>s.setName===name);
        const region=REGIONS.find(r=>[EQUIPMENT_SETS[r.lootKey],EQUIPMENT_SETS_2[r.lootKey]].includes(set));
        return Object.fromEntries(set.items.map(piece=>[piece.setPiece,region
            ?createSetEquipmentItem(piece,set,grade,piece.catalogKey,region.name)
            :{...generateReincarnationEquipment(piece.setPiece,()=>.37),id:piece.catalogKey}]));
    });
    const sheets=['pairs','heavy'].map(()=>{
        const cv=document.createElement('canvas');cv.width=1740;cv.height=1845;
        const c=cv.getContext('2d');c.fillStyle='#10212b';c.fillRect(0,0,cv.width,cv.height);
        c.font='bold 22px sans-serif';c.textAlign='center';c.fillStyle='#ffdc9d';
        return c;
    });
    const probe=document.createElement('canvas');probe.width=240;probe.height=145;
    const ctx=probe.getContext('2d');
    const hands=new Set(),names=new Set(),other=new Set(),poses=new Set(),attacks=new Set(),walks=new Set();
    async function draw(fn,images){
        ctx.clearRect(0,0,240,145);
        for(let i=0;i<120;i++){
            if(fn()){images.add(probe.toDataURL());return;}
            await new Promise(r=>setTimeout(r,16));
        }
        throw Error('Pose unavailable: '+player.class);
    }
    for(const [row,role] of PixelRegalia.roles.entries()){
        player.class=classes.find(cls=>cls.id===role).name;
        const y=44+row*200;
        for(const c of sheets)c.fillText(player.class,60,y+104);
        for(const [col,pieces] of gear.entries()){
            const x=210+col*180;
            const {weapon_one_hand:one,weapon_two_hand:two,shield}=pieces;
            for(const item of Object.values(pieces)){
                const skin=PixelRegalia.look(item),path=PixelUIArt.itemPath(item);
                if(skin){
                    if(!path.includes('/set-regalia/')||path!==skin.path)throw Error(item.catalogKey+' '+path);
                    hands.add(path);names.add(skin.name);
                }else if(row)continue;
                else other.add(path);
                const img=new Image();img.src=PixelUIArt.imageURL(path);await img.decode();
            }
            for(const [i,c] of sheets.entries()){
                e.weapon=i?two:one;e.offhand=i?null:shield;
                if(!row)c.fillText(one.setName,x,32);
                if(calculateEquippedSetSlots(e)[one.setName]!==2)throw Error('slot count '+one.setName);
                const img=new Image();await PixelWardrobe.portrait(img,player.class);await img.decode();
                const w=190*img.naturalWidth/img.naturalHeight;
                c.drawImage(img,x-w/2,y,w,190);
                ctx.clearRect(0,0,240,145);ctx.drawImage(img,0,0,100,120);poses.add(probe.toDataURL());
                await draw(()=>PixelWardrobe.walk(ctx,player.class,90,100,'down',0,false),walks);
                await draw(()=>PixelWardrobe.battle(ctx,player.class,role==='sword'?5:3,82,126,94),attacks);
                if(role==='sword'&&one.setName===REINCARNATION_SET.setName){
                    // The blade should extend past the hair throughout the dash, even at landing.
                    for(const pose of [15,16,17]){
                        ctx.clearRect(0,0,240,145);
                        if(!PixelWardrobe.battle(ctx,player.class,pose,120,126,94))throw Error('Missing dash '+pose);
                        const [,,w,h]=PixelEquipmentArt.bodies['sword-battle'][pose];
                        const left=Math.floor(120-47*w/h);
                        const pixels=ctx.getImageData(0,0,left,126).data;
                        if(!pixels.some((v,k)=>k%4===3&&v>128))throw Error('Short dash blade '+pose+' '+i);
                    }
                }
            }
        }
    }
    player.class='護法真君';
    const reused=gear.find(s=>s.shield.setName==='元嬰真君');
    const origins=new Set();
    for(const region of REGIONS.slice(3)){
        e.weapon={...reused.weapon_one_hand,region:region.name};
        e.offhand={...reused.shield,region:region.name};
        const img=new Image();await PixelWardrobe.portrait(img,player.class);await img.decode();
        ctx.clearRect(0,0,240,145);ctx.drawImage(img,0,0,120,145);origins.add(probe.toDataURL());
    }
    e.weapon=gear[1].weapon_one_hand;e.weapon.enhance=15;
    e.offhand=gear[0].shield;e.offhand.enhance=9;
    const mixed=calculateEquippedSetSlots(e);
    if(mixed['破曉劍客']!==1||mixed['初入仙途']!==1)throw Error('mixed set count');
    if(PixelUIArt.itemPath(e.weapon)===PixelUIArt.itemPath({...e.weapon,setName:null,catalogKey:null}))throw Error('normal drop collision');
    PixelJourney.open('character');
    return {counts:[hands,names,other,poses,walks,attacks,origins].map(s=>s.size),images:sheets.map(c=>c.canvas.toDataURL())};
}

(async()=>{
    const b=await chromium.launch(),errors=[];
    try{
        const p=await b.newPage({viewport:{width:1440,height:900}});
        p.on('pageerror',e=>errors.push(e.message));
        p.on('response',r=>{if(r.status()>=400)errors.push(r.url());});
        await fresh(p);await p.clock.resume();
        const {counts,images}=await p.evaluate(inspect);
        console.log(counts);
        for(const [i,name] of ['pairs','heavy'].entries()){
            fs.writeFileSync(out+'/'+name+'.png',Buffer.from(images[i].split(',')[1],'base64'));
        }
        assert.deepEqual(counts,[243,243,72,162,162,162,7]);
        for(const [width,height] of [[1440,900],[390,844],[844,390]]){
            await p.setViewportSize({width,height});
            await p.evaluate(()=>PixelJourney.refresh());
            await p.waitForSelector('.pj-loadout img[data-wardrobe]',{state:'attached'});
            await p.waitForSelector('.pj-slots .pj-set-origin.has-art',{state:'attached'});
            await p.waitForTimeout(200);
            assert.equal(await p.locator('.pj-slots .pj-set-origin').count(),2);
            assert.equal(await p.locator('[data-equipment-slot=weapon] strong').textContent(),'破曉護法刀');
            assert.equal(await p.locator('[data-equipment-slot=offhand] strong').textContent(),'白梅鎮山圓盾');
            await p.screenshot({path:out+'/mixed-'+width+'.png'});
        }
        await p.evaluate(()=>{PixelJourney.close();saveGame();});
        await p.reload();await p.click('#load-game-btn');
        await require('./pixel-service-test-helpers.cjs').worldReady(p);
        const after=await p.evaluate(()=>{
            const e=gameState.player.equipment;
            const mixed=[PixelRegalia.look(e.weapon).name,e.weapon.enhance,PixelRegalia.look(e.offhand).name,e.offhand.enhance];
            const two=generateReincarnationEquipment('weapon_two_hand',()=>.37);
            gameState.inventory.push(two);equipIntoSlot(two,'weapon');
            return {mixed,off:e.offhand,heavy:PixelUIArt.itemPath(e.weapon),count:calculateEquippedSetSlots(e)['輪迴仙途']};
        });
        assert.deepEqual(after.mixed,['破曉護法刀',15,'白梅鎮山圓盾',9]);
        assert.equal(after.off,null);
        assert(after.heavy.endsWith('/reincarnation-path/guardian-heavy.webp'));
        assert.equal(after.count,2);
        assert.deepEqual(errors,[]);
    }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
