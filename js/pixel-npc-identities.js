(function(root){
    'use strict';
    const roster=root.PixelNPCIdentityRoster||(typeof require==='function'?require('../art-source/npc-overhaul/people.json'):null);
    const people=roster?.people||[], byId=new Map(people.map(p=>[p.characterId,p])),aliases=new Map();
    for(const p of people)for(const alias of p.aliases)aliases.set(alias,p.characterId);
    function stableId(value){let hash=2166136261;for(const ch of value){hash^=ch.charCodeAt(0);hash=Math.imul(hash,16777619);}return 'person-'+(hash>>>0).toString(36);}
    function sourceKey(npc){
        // A traveling tower guide keeps one identity across unbounded floor IDs.
        if(npc.id?.startsWith('gatekeeper:endless/'))return 'tower-gate:'+npc.gatePortal;
        if(npc.id?.startsWith('gatekeeper:')&&npc.guardianFamily)return npc.guardianFamily;
        return npc.id;
    }
    function characterId(npc){return npc.characterId||aliases.get(sourceKey(npc))||stableId(sourceKey(npc));}
    function profile(npc){return byId.get(characterId(npc))||null;}
    function spriteCrop(npc,width,height){
        const frame=npc.spriteFrame;if(!frame)return null;
        const rect=frame.rect||{x:frame.column/frame.columns,y:frame.row/frame.rows,width:1/frame.columns,height:1/frame.rows};
        function pixels(value){if(!value||!['x','y','width','height'].every(k=>Number.isFinite(value[k]))||value.x<0||value.y<0||value.width<=0||value.height<=0||value.x+value.width>1.000001||value.y+value.height>1.000001)return null;
            const x=Math.round(value.x*width),y=Math.round(value.y*height);return {x,y,width:Math.round((value.x+value.width)*width)-x,height:Math.round((value.y+value.height)*height)-y};}
        const source=pixels(rect),bounds=frame.bounds?pixels(frame.bounds):null;
        if(!source||source.width<=0||source.height<=0||frame.bounds&&!bounds)return null;
        if(bounds&&(bounds.x<source.x||bounds.y<source.y||bounds.x+bounds.width>source.x+source.width||bounds.y+bounds.height>source.y+source.height))return null;
        return {source,bounds};
    }
    function decorate(npc){
        if(npc.species&&!['boy','girl','little-child','young-herbalist'].includes(npc.species))return npc;
        const person=profile(npc),id=characterId(npc);
        return {...npc,...(npc.gatePortal&&person?{name:person.name}:{}),characterId:id,identityStatus:person?'registered':'unregistered',
            art:person?.spriteStatus==='ready'?(person.spriteAtlas||person.sprite):npc.art,
            ...(person?.spriteStatus==='ready'&&person.spriteAtlas?{spriteAtlas:person.spriteAtlas,spriteFrame:person.spriteFrame}:{}),
            individualArt:person?.spriteAtlas||person?.sprite||`assets/pixel-npcs/individual/${id}.png`,
            mediaStatus:person?{sprite:person.spriteStatus,voice:person.voiceStatus}:{sprite:'pending',voice:'pending'}};
    }
    const api={people,byId,aliases,stableId,sourceKey,characterId,profile,decorate,spriteCrop};
    if(typeof module==='object'&&module.exports)module.exports=api;root.PixelNPCIdentities=api;
})(typeof window!=='undefined'?window:globalThis);
