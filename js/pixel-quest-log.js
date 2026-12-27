(function(root){
    'use strict';
    let filter='all';
    function collect(state,now=Date.now()){
        const tasks=[],catalog=root.PixelWorldBridge&&root.PixelWorldData?.createCatalog(root.PixelWorldBridge.sources());
        const place=id=>root.PixelLongformData?.scene(id)?.name||catalog?.get(id)?.name||id;
        const contact=(id,mapId)=>{const map=root.PixelNPCData?.location(id,mapId)||mapId,npc=root.PixelLife?.npcs(map).find(n=>n.id===id);return `${place(map)} · ${npc?.name||id}`;};
        const story=root.PixelStorySystem;
        for(const chapter of root.PixelStoryData?.chaptersFor(state.player?.class)||[]){
            const v=story.view(state,chapter.chapterId);if(!v.started||v.complete||v.locked)continue;
            const ready=v.step===chapter.steps.length,step=chapter.steps[v.step];
            tasks.push({id:chapter.chapterId,kind:'main',source:'章節主線',title:chapter.title,status:ready?'可回報':'進行中',
                objectives:[ready?`向 ${contact(chapter.start,chapter.mapId)} 回報`:step.label+(v.target?` · ${contact(v.target,v.targetMap)}`:` · ${place(step.regionId||v.targetMap)}`)],
                progress:v.step,max:chapter.steps.length,page:'story'});
        }
        const side=root.PixelSidequestSystem,v=side?.view(state);
        if(v?.accepted&&!v.complete){
            const objectives=v.resolved?[`向 ${contact('innkeeper',side.people.innkeeper)} 回報`]:v.clues.length===2?[`找 ${contact('shortweight-vendor',side.people['shortweight-vendor'])} 對質`]:Object.keys(side.clues).filter(id=>!v.clues.includes(id)).map(id=>`找 ${contact(id,side.people[id])} 核對${side.clues[id].name}`);
            tasks.push({id:side.id,kind:'side',source:'街巷支線',title:side.title,status:v.resolved?'可回報':'進行中',objectives,progress:v.clues.length+(v.resolved?1:0),max:3,page:'sidequests'});
        }
        tasks.push(...root.PixelWeatherQuests?.tasks(state)||[]);
        const long=root.PixelLongformSystem,c=long?.campaign(state);
        for(const q of c?.quests||[]){
            const v=long.view(state,q.id);if(!v.accepted||v.complete||v.locked)continue;
            const npc=q.people.find(p=>p.id===v.node?.targetId),where=v.node&&place(v.node.mapId);
            tasks.push({id:q.id,kind:q.kind,source:`職業續作 · 第 ${q.volume} 卷`,title:q.title,status:v.error?'進度待確認':v.node?.type==='report'?'可回報':'進行中',
                objectives:[v.error||`${v.node.label} · ${where}${npc?' · '+npc.name:''}`],progress:v.step,max:q.steps.length,page:'longform'});
        }
        const daily=state.dailyQuests;
        if(daily&&new Date(daily.lastReset).toDateString()===new Date(now).toDateString())for(const q of daily.quests||[]){
            if(!q.accepted||daily.completed?.includes(q.id))continue;
            const progress=Math.max(0,Math.min(q.target,q.progress||0)),ready=progress>=q.target;
            tasks.push({id:q.id,kind:'side',source:'每日委託',title:q.name,status:ready?'可領獎':'進行中',objectives:[ready?'回每日委託板領取報酬':q.desc],progress,max:q.target,page:'daily'});
        }
        for(const m of root.PixelMounts?.getSnapshot(state,null).available || []) {
            if(m.temporary || !m.accepted || m.owned)continue;
            tasks.push({id:'mount/'+m.id,kind:'side',source:'坐騎委託',title:m.questTitle,status:m.ready?'可領獎':'進行中',
                objectives:[m.objective],progress:m.progress,max:m.total,page:'mounts'});
        }
        return tasks.sort((a,b)=>(a.status==='進行中'?1:0)-(b.status==='進行中'?1:0));
    }
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    const button=(text,fn)=>{const b=el('button','',text);b.type='button';b.onclick=fn;return b;};
    function details(task){
        if(task.page==='longform')root.PixelLongform.openQuest(task.id,true);
        else {root.PixelJourney.open(task.page);if(task.page==='story')root.PixelStory.selectChapter(task.id);}
    }
    function reset(){filter='all';}
    function render(host){
        const tasks=collect(gameState),counts={main:tasks.filter(t=>t.kind==='main').length,side:tasks.filter(t=>t.kind==='side').length};
        host.replaceChildren();host.classList.add('pql-log');
        const head=el('header','pql-heading');head.append(el('small','','行旅目標 / 目前已接任務'),el('h3','','正在進行的任務'),el('p','',`主線 ${counts.main} 件 · 支線 ${counts.side} 件`));host.append(head);
        const nav=el('nav','pql-filters');nav.setAttribute('aria-label','任務類型');
        for(const [key,label]of Object.entries({all:`全部 ${tasks.length}`,main:`主線 ${counts.main}`,side:`支線 ${counts.side}`})){
            const b=button(label,()=>{filter=key;render(host);host.querySelector('.pql-filters [aria-pressed=true]')?.focus();});b.dataset.questFilter=key;b.setAttribute('aria-pressed',String(filter===key));nav.append(b);
        }
        nav.append(button('更新列表',()=>render(host)));host.append(nav);
        const columns=el('div','pql-columns');columns.dataset.filter=filter;
        for(const [kind,label]of [['main','主線任務'],['side','支線任務']]){
            if(filter!=='all'&&filter!==kind)continue;
            const section=el('section','pql-group');section.dataset.kind=kind;section.setAttribute('aria-label',label);
            section.append(el('h4','',`${label} · ${counts[kind]}`));
            const group=tasks.filter(t=>t.kind===kind);
            if(!group.length)section.append(el('p','pql-empty',`目前沒有已接取的${kind==='main'?'主線':'支線'}任務。可找頭上${kind==='main'?'金色':'藍色'} ! 的 NPC 接取${kind==='side'?'，或查看每日委託':''}。`));
            for(const task of group){
                const card=el('article','pql-card');card.dataset.questId=task.id;card.dataset.source=task.page;
                const heading=el('header'),type=el('span','pql-kind',kind==='main'?'主線':'支線'),status=el('span','pql-status',task.status);status.dataset.ready=String(['可回報','可領獎'].includes(task.status));heading.append(type,status);
                card.append(heading,el('small','pql-source',task.source),el('h5','',task.title),el('strong','pql-next','下一步'));
                const objectives=el('ul','pql-objectives');for(const line of task.objectives)objectives.append(el('li','',line));card.append(objectives);
                const progress=el('progress');progress.max=task.max;progress.value=task.progress;progress.setAttribute('aria-label',task.title+'進度');
                card.append(progress,el('small','pql-progress',`目標進度 ${task.progress} / ${task.max}`),button('查看任務詳情',()=>details(task)));section.append(card);
            }
            columns.append(section);
        }
        host.append(columns);host.scrollTop=0;
    }
    const api={collect,reset,render};root.PixelQuestLog=api;
    if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
