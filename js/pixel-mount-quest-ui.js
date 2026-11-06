(function(root){
    'use strict';
    const button=(label,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b;};
    function near(npcId,mapId){
        const w=root.PixelWorld?.getSnapshot();if(!w?.active || w.mapId!==mapId)return false;
        const npc=root.PixelLife.npcs(mapId).find(n=>n.id===npcId);
        return !!npc && Math.hypot(w.position.x-(npc.x+.5)*32,w.position.y-(npc.y+.5)*32)<58;
    }
    function offer(npc,actions,ui){
        const w=root.PixelWorld.getSnapshot();
        for(const m of root.PixelMounts.getSnapshot(gameState,w.mapKind).available){
            const node=m.node;if(!m.accepted || m.owned || node?.type!=='talk' || node.npcId!==npc.id || node.mapId!==w.mapId)continue;
            actions.append(button('坐騎任務 · '+m.questTitle,()=>{
                if(!near(npc.id,node.mapId))return;
                let index=0,choice=null;
                function render(){
                    ui.label.textContent=(choice===null?npc.name:'你')+' · '+m.questTitle;
                    ui.label.dataset.kind=choice===null?'dialogue':'decision';
                    root.PixelReadability.textInto(ui.text,choice===null?node.lines[index]:node.choices[choice].reply,{kind:choice===null?'dialogue':'decision'});
                    actions.replaceChildren();
                    if(index<node.lines.length-1 && choice===null)actions.append(button('繼續',()=>{index++;render();}));
                    else if(node.choices && choice===null)node.choices.forEach((c,i)=>actions.append(button(c.label,()=>{choice=i;render();})));
                    else actions.append(button('確認並保存任務進度',()=>{
                        const result=root.PixelMounts.perform('talk',m.id,{npcId:npc.id,mapId:node.mapId,step:m.quest.step,choice});
                        document.getElementById('pl-feedback').textContent=result.message;
                        if(!result.ok)return;
                        ui.label.textContent='坐騎任務 · 行旅記事';ui.label.dataset.kind='receipt';
                        root.PixelReadability.textInto(ui.text,result.message,{kind:'receipt'});
                        actions.replaceChildren(button('查看坐騎任務',()=>root.PixelJourney.open('mounts')),button('再聊別的',ui.back));actions.firstChild.focus({preventScroll:true});
                    }));
                    actions.append(button('稍後再談',ui.back));actions.firstChild.focus({preventScroll:true});
                }
                render();
            }));
        }
    }
    root.PixelMountQuestUI={near,offer};
})(window);
