(function(root){
    'use strict';
    let arena=null,player=null,foes=[],models=[],mounts=[],summaries=[],dialog=null,selected=null,context={};
    const narrow=matchMedia('(max-width:700px)');
    const node=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls||'';if(text!==undefined)n.textContent=text;return n;};
    const paths={sword:'M5 19l4-4m-5 0l5 5M8 13L18 3h3v3L11 16z',shield:'M12 2l8 3v6c0 5-8 10-8 10S4 16 4 11V5z M12 6v11 M8 10h8',heal:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',blood:'M12 2S4 11 4 15a8 8 0 0016 0c0-4-8-13-8-13z',poison:'M5 13a8 8 0 1114 0l-3 2v5H8v-5z M8 9h1 M15 9h1 M11 17v3 M14 17v3',fire:'M13 2c2 6-3 6 1 10 2-2 3-3 4-5 8 12-2 17-8 14C0 17 9 10 8 6c2 1 3 3 3 5 3-3 3-6 2-9z',ice:'M12 2v20 M3 7l18 10 M3 17L21 7 M8 4l4 4 4-4 M8 20l4-4 4 4',speed:'M14 2L4 14h7l-1 8L21 9h-8z',star:'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z'};
    function icon(key){const box=node('span','pb-skill-icon');box.setAttribute('aria-hidden','true');const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 24 24');const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',paths[key]||paths.star);svg.append(path);box.append(svg);return box;}
    function ensureDialog(){
        if(dialog)return;dialog=node('dialog','pb-status-info');dialog.id='pb-status-info';dialog.setAttribute('aria-labelledby','pb-status-title');
        const title=node('h2','');title.id='pb-status-title';title.tabIndex=-1;const body=node('div','pb-status-body'),close=node('button','','返回戰鬥');close.type='button';close.onclick=()=>dialog.close();dialog.append(title,body,close);
        dialog.addEventListener('keydown',e=>e.stopPropagation());dialog.addEventListener('close',()=>{if(!dialog.open)selected=null;});arena.closest('#pb-screen').append(dialog);
    }
    function explain(open=false){
        if(!selected||!dialog)return;const model=models[selected.index];if(!model){dialog.close();return;}
        const rows=selected.group==='skill'?model.skills:selected.group==='all'?model.statuses:model.statuses.filter(row=>row.kind===selected.group),chosen=rows.find(row=>row.id===selected.id),ordered=chosen?[chosen,...rows.filter(row=>row!==chosen)]:rows;
        dialog.querySelector('h2').textContent=(selected.index===0?'角色':'怪物')+' · '+(selected.group==='skill'?'技能與冷卻':'狀態詳情');
        const body=dialog.querySelector('.pb-status-body');body.replaceChildren();
        if(selected.id&&!chosen)body.append(node('p','pb-effect-ended','此效果已結束。'));
        for(const row of ordered){const entry=node('section','pb-status-detail');entry.dataset.kind=row.kind;entry.append(node('strong','',row.name),node('p','',row.label+(row.kind==='skill'?'':` · ${row.stacks} 層`)));
            if(row.description)entry.append(node('p','',row.description));entry.append(node('small','',row.detail));
            if(row.layers?.length>1){const list=node('ol','');row.layers.forEach((layer,i)=>list.append(node('li','',`第 ${i+1} 組：${layer.remaining===null?'依條件持續':`剩 ${layer.remaining} ${row.unit==='round'?'回合':row.unit==='hit'?'次受擊':row.unit==='battle'?'戰':row.unit==='trigger'?'次觸發':'次自身出手'}`} · ${layer.stacks} 層`)));entry.append(list);}
            body.append(entry);
        }
        if(!rows.length&&!selected.id)body.append(node('p','','目前沒有此類效果。'));
        if(open){dialog.showModal();dialog.querySelector('h2').focus();dialog.scrollTop=0;}
    }
    function openDetails(index,group,id){ensureDialog();selected={index,group,id};explain(true);}
    function renderRows(host,rows,index,group,limit){
        const visible=rows.slice(0,limit),keys=new Set(visible.map(row=>row.id));if(rows.length>limit)keys.add('more');
        for(const child of [...host.children])if(!keys.has(child.dataset.key))child.remove();
        for(const row of visible){let b=[...host.children].find(n=>n.dataset.key===row.id);if(!b){b=node('button','pb-combat-token');b.type='button';b.dataset.key=row.id;b.setAttribute('aria-haspopup','dialog');b.onclick=()=>openDetails(index,group,row.id);b.append(icon(row.icon),node('span','pb-token-name'),node('span','pb-token-count'),node('span','pb-token-stacks'));host.append(b);}
            // The toolbar reads these nodes even when the details panel is closed.
            // Keep unchanged tokens intact when only the other actor took a hit.
            const title=`${row.name} · ${row.label}${row.kind==='skill'?'':' · '+row.stacks+'層'}\n${row.detail}`;
            if(b.title===title&&b.dataset.state===(row.state||row.kind)&&b.dataset.remaining===String(row.remaining??''))continue;
            b.dataset.state=row.state||row.kind;b.dataset.kind=row.kind;b.dataset.remaining=String(row.remaining??'');b.dataset.stacks=String(row.stacks||'');b.querySelector('.pb-token-name').textContent=row.name;b.querySelector('.pb-token-count').textContent=row.label;
            const stacks=b.querySelector('.pb-token-stacks');stacks.textContent=row.kind==='skill'?'':`×${row.stacks}`;stacks.hidden=row.kind==='skill';b.title=title;b.setAttribute('aria-label',title);
        }
        if(rows.length>limit){let more=host.querySelector('[data-key="more"]');if(!more){more=node('button','pb-combat-more');more.type='button';more.dataset.key='more';more.setAttribute('aria-haspopup','dialog');more.onclick=()=>openDetails(index,group);host.append(more);}more.textContent=`＋${rows.length-limit}`;more.setAttribute('aria-label',`查看其餘 ${rows.length-limit} 個${group==='skill'?'技能':'狀態'}`);host.append(more);}
    }
    function renderSummary(button,rows){
        button.hidden=!rows.length;
        if(!rows.length){button.replaceChildren();return;}
        const ordered=[...rows.filter(r=>r.kind==='debuff'),...rows.filter(r=>r.kind!=='debuff')];
        const limit=narrow.matches?2:3;
        const label=ordered.map(r=>r.name+(r.stacks>1?'×'+r.stacks:'')+' · '+r.label).join('、');
        // 詳細內容由提示框顯示（pixel-battle-hud.js），這裡不再放瀏覽器內建的 title。
        if(button.dataset.summary===label&&button.childElementCount&&button.dataset.limit===String(limit))return;
        button.dataset.summary=label;button.dataset.limit=limit;button.setAttribute('aria-label','查看狀態：'+label);
        button.replaceChildren();
        for(const row of ordered.slice(0,limit)){
            const tag=node('span','pb-status-tag',row.name+(row.stacks>1?'×'+row.stacks:''));
            tag.dataset.kind=row.kind;tag.dataset.name=row.name;tag.dataset.label=row.label||'';tag.dataset.desc=row.description||'';tag.dataset.detail=row.detail||'';
            tag.style.setProperty('--status-color',root.PixelConditionVfx?.statusColor(row)||'currentColor');
            button.append(tag);
        }
        if(ordered.length>limit)button.append(node('span','pb-status-more','＋'+(ordered.length-limit)));
    }
    function render(){
        mounts.forEach((mount,index)=>{const model=models[index];if(!model)return;const multi=foes.length>1;
            for(const group of ['skill','buff','debuff']){const rows=group==='skill'?model.skills:model.statuses.filter(row=>row.kind===group),section=mount.querySelector('[data-group="'+group+'"]');section.hidden=!rows.length;renderRows(section.querySelector('.pb-token-list'),rows,index,group,group==='skill'?(multi&&index>0?1:3):(narrow.matches||multi?1:2));}
            renderSummary(summaries[index],model.statuses);
            mount.querySelector('.pb-no-effects').hidden=model.statuses.length>0;
        });
        if(dialog?.open)explain();
    }
    function refresh(value,foe,info={}){
        if(!arena||root.PixelBattle?.phase!=='combat')return;player=value;if(foe)foes[0]=foe;context={...info};
        const current=root.PixelBattleStatus.snapshot(player,foes[0]||{});models=[current.player,current.enemy,...foes.slice(1).map(e=>root.PixelBattleStatus.snapshot(player,e).enemy)];
        root.PixelConditionVfx?.sync(models);render();
    }
    function start(host,value,enemies){
        stop();arena=host;player=value;foes=enemies.slice();arena.dataset.statusHud='true';
        const cards=[host.querySelector('.pb-player-card'),host.querySelector('.pb-enemy-card'),...host.querySelectorAll('.pb-extra-hud')];
        mounts=cards.map((card,index)=>{const mount=node('div','pb-combat-details');for(const [group,label] of [['skill','技能 · 自動施放'],['buff','增益'],['debuff','減益']]){const section=node('section','pb-combat-group');section.dataset.group=group;section.append(node('h3','',label),node('div','pb-token-list'));mount.append(section);}mount.append(node('small','pb-no-effects','目前無增減益'));const summary=node('button','pb-live-status');
            summary.type='button';summary.hidden=true;summary.setAttribute('aria-haspopup','dialog');
            summary.onclick=()=>openDetails(index,'all');
            summaries.push(summary);card.append(summary,mount);return mount;});refresh(value,foes[0]);
    }
    function stop(){if(dialog?.open)dialog.close();selected=null;summaries.forEach(n=>n.remove());summaries=[];mounts.forEach(m=>m.remove());mounts=[];if(arena)delete arena.dataset.statusHud;arena=null;models=[];foes=[];player=null;context={};}
    narrow.addEventListener('change',()=>{if(arena)render();});
    root.PixelBattleStatusUI={start,refresh,stop,get snapshot(){return {context:{...context},actors:structuredClone(models)};}};
})(window);
