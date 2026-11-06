(function(root){
    'use strict';
    const D=root.PixelLongformData||(typeof require==='function'?require('./pixel-longform-data.js'):null);
    function decorate(map){
        const e=map.entry,c=D.campaigns.find(c=>c.id===e.campaignId),q=c?.quests.find(q=>q.id===e.questId);
        if(!q)return map;
        map.palette=root.PixelWorldData.PALETTES[e.theme]||map.palette;
        map.portals=[{id:'exit',label:'返回來時所在地',x:16,y:20,target:q.originId}];
        if(e.room>0)map.portals.push({id:'previous-room',label:'返回'+q.rooms[e.room-1],x:4,y:19,target:`longform/${q.id}/${e.room-1}`,door:true});
        if(e.room<q.rooms.length-1)map.portals.push({id:'room',label:'前往'+q.rooms[e.room+1],x:27,y:19,target:`longform/${q.id}/${e.room+1}`,door:true});
        map.tiles[19][27]='floor';map.tiles[20][27]='floor';
        const positions={'record-a':[6,12],'record-b':[25,12],inference:[16,8],decision:[16,12],aftermath:[10,17]};
        map.stations=q.steps.filter(n=>n.mapId===e.id&&!['talk','report'].includes(n.type)&&(n.position||positions[n.targetId])).map(n=>{const position=n.position||positions[n.targetId];return {id:n.targetId,nodeId:n.id,x:position[0],y:position[1],label:n.label,service:'longform'};});
        const added=[...map.stations.filter(s=>s.nodeId.startsWith(q.id+'.deep-')),...q.people.filter(p=>p.x!==undefined||p.y!==undefined).filter(p=>q.steps.some(n=>n.type==='talk'&&n.targetId===p.id&&n.mapId===e.id)).map(p=>({id:p.id,x:p.x??12,y:p.y??10}))];
        if(added.length){
            const queue=[map.spawn],seen=new Set([map.spawn.x+','+map.spawn.y]),floor=(x,y)=>['floor','rug'].includes(map.tiles[y]?.[x]);
            for(let i=0;i<queue.length;i++)for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){const x=queue[i].x+dx,y=queue[i].y+dy,key=x+','+y;if(!seen.has(key)&&floor(x,y)){seen.add(key);queue.push({x,y});}}
            for(const target of added)if(!seen.has(target.x+','+target.y))throw Error(q.id+' 調查位置不可抵達：'+target.id);
        }
        map.landmarks=map.stations.map(s=>({x:s.x,y:s.y,name:s.label}));
        return (root.PixelGatekeepers||(typeof require==='function'?require('./pixel-gatekeepers.js'):null)).attach(map);
    }
    function people(map){const e=map.entry;if(!e.chronicle)return [];const c=D.campaigns.find(c=>c.id===e.campaignId),q=c?.quests.find(q=>q.id===e.questId);if(!q)return [];
        return q.people.filter(p=>q.steps.some(n=>['talk','report'].includes(n.type)&&n.targetId===p.id&&n.mapId===e.id)).map(p=>({id:`${q.id}:${p.id}`,longformTarget:p.id,mapId:e.id,name:p.name,role:'續作事件當事人',x:p.x??12,y:p.y??10,art:`assets/pixel-npcs/guide.png`,lines:[`我在這裡等你核對「${q.title}」的經過。`, '先看清實物，再把確定與尚未確定的事分開記下。']})).map(n=>root.PixelNPCIdentities?root.PixelNPCIdentities.decorate(n):n);
    }
    const api={decorate,people};if(typeof module==='object'&&module.exports)module.exports=api;root.PixelLongformScenes=api;
})(typeof window!=='undefined'?window:globalThis);
