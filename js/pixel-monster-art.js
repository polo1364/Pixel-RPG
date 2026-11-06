(function(root){
    'use strict';
    const records=root.PixelMonsterArtData.records;
    const byId=new Map(records.map(r=>[r.id,r])),byName=new Map(),byBinding=new Map();
    const key=(...values)=>JSON.stringify(values);
    const bindingKey=b=>b.kind==='dungeon'?key('dungeon',b.dungeonId,b.difficulty):b.kind==='time'?key('time',b.cycle):b.kind==='tribulation'?key('tribulation',b.realmId):b.kind==='heart'?key('heart',b.dominant):b.kind==='tower'?key('tower',b.typeName,b.rank):b.kind==='longform'?key('longform',b.campaignId,b.questId,b.nodeId):b.kind==='special'?key('special',b.enemyId):null;
    for(const r of records){byName.set(key(r.groupId,r.name),r);for(const b of r.bindings){const k=bindingKey(b);if(k){if(byBinding.has(k))throw Error('Duplicate monster art binding: '+k);byBinding.set(k,r);}}}
    const towerTypes={'⚔️':'劍士','🛡️':'騎士','🗡️':'刺客','🔮':'法師','💥':'狂戰士'};
    const get=id=>byId.get(id)||null;
    function resolve(enemy={},challenge){
        const c=challenge||{};
        if(c.kind==='dungeon')return byBinding.get(key('dungeon',c.dungeonId,c.difficulty))||null;
        if(c.kind==='timeDungeon')return byBinding.get(key('time',c.dungeonId))||null;
        if(c.kind==='tribulation')return byBinding.get(key('tribulation',c.currentRealm))||null;
        if(c.kind==='heart')return byBinding.get(key('heart',c.dominant))||byName.get(key('heart',enemy.baseName||enemy.name))||null;
        if(c.kind==='fiveElement'){
            const floor=typeof ZODIAC_DUNGEONS!=='undefined'?ZODIAC_DUNGEONS[c.realmId]?.constellations[c.constellationId]?.floors[c.floorIndex]:null;
            return byName.get(key('element-'+c.realmId,floor?.enemy.name||enemy.baseName||enemy.name))||null;
        }
        if(c.kind==='tower')return byBinding.get(key('tower',towerTypes[enemy.icon],c.floor%10===0?'boss':c.floor%5===0?'elite':'normal'))||null;
        if(c.kind==='longform')return byBinding.get(key('longform',c.campaignId,c.questId,c.nodeId))||null;
        if(c.kind)return null;
        const identified=get(enemy.catalogId)||get(enemy.id);if(identified)return identified;
        // Legacy saved encounters may predate catalog ids; resolve only exact names.
        for(const name of [enemy.baseName,enemy.catalogMonsterName,enemy.cleanDisplayName,enemy.name]){
            if(!name)continue;
            const r=records.find(r=>(r.regionId||r.groupId==='special')&&r.name===name);if(r)return r;
            const catalog=root.RegionMonsterCatalog;
            const legacy=catalog?.getById(catalog.getLegacyNameMap()[name]);if(legacy)return get(legacy.id);
        }
        return null;
    }
    function crop(img,r){
        const b=r.bounds;img.style.setProperty('--monster-width',512/b.width*100+'%');img.style.setProperty('--monster-height',512/b.height*100+'%');
        img.style.setProperty('--monster-left',-b.left/b.width*100+'%');img.style.setProperty('--monster-top',-b.top/b.height*100+'%');
    }
    function clear(ui){ui.figure.classList.remove('pb-pixel-monster');delete ui.figure.dataset.monsterId;}
    function apply(ui,enemy,challenge){
        const r=resolve(enemy,challenge);if(!r)return null;
        ui.figure.classList.remove('pb-dungeon-art','pb-time-art','pb-element-art');ui.figure.classList.add('pb-pixel-monster');ui.figure.dataset.monsterId=r.id;
        ui.enemyImage.style.left='';ui.enemyImage.style.top='';crop(ui.enemyImage,r);ui.enemyImage.src=r.file;ui.enemyImage.hidden=false;return r;
    }
    function icon(r,className=''){
        const frame=document.createElement('span');frame.className='px-monster-icon '+className;frame.setAttribute('aria-hidden','true');
        const box=document.createElement('span'),img=document.createElement('img'),b=r.bounds,max=Math.max(b.width,b.height);box.className='px-monster-crop';box.style.width=b.width/max*90+'%';box.style.height=b.height/max*90+'%';
        img.alt='';img.src=r.file;crop(img,r);box.append(img);frame.append(box);return frame;
    }
    function layout(figure,r,anchor,w,h,actorHeight){
        const scale=actorHeight/48/4,b=r.bounds;
        figure.style.width=b.width*scale+'px';figure.style.height=b.height*scale+'px';
        figure.style.left=(anchor.x*w-(r.foot.x-b.left)*scale)+'px';figure.style.top=(anchor.y*h-(r.foot.y-b.top)*scale)+'px';
    }
    root.PixelMonsterArt=Object.freeze({get,resolve,apply,clear,icon,layout,records});
})(window);
