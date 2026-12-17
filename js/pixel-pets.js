(function(root){
    'use strict';
    const pages={sanctuary:'靈獸苑',eggs:'孵化巢',lineage:'蛻變圖譜'};
    const families={dragon:'龍族',mecha:'機械族',void:'虛空族'};
    let host,notify,page='sanctuary',selected=null,family='dragon',busy=false;
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    function button(text,action,cls=''){const b=el('button',cls,text);b.type='button';b.onclick=e=>{if(e.detail<2&&!busy)action();};return b;}
    function state(){initPetSystem();return gameState.pets;}
    function pet(id){return state().collection.find(p=>p.instanceId===id);}
    function art(id,cls=''){const img=el('img','pp-art '+cls);img.alt='';img.decoding='async';if(PETS[id])img.src=root.PixelUIArt.imageURL(`assets/pets/${id}.webp`);return img;}
    function focus(selector){host.querySelector(selector)?.focus({preventScroll:true});}
    function reset(){page='sanctuary';selected=null;family='dragon';}
    function change(next){page=next;notify('');render();focus('.pp-tabs [aria-current]');}
    function render(container=host,feedback=notify){
        host=container;notify=feedback;state();host.replaceChildren();host.scrollTop=0;host.classList.add('pp-sanctuary');
        const head=el('header','pp-heading'),copy=el('div');copy.append(el('small','','三族靈契 / 伴行山海'),el('h3','','山海獸苑'));head.append(copy,el('span','',`${state().collection.length} 隻靈獸 · ${state().eggs.length} 枚靈獸蛋`));host.append(head);
        const nav=el('nav','pp-tabs');nav.setAttribute('aria-label','靈獸分頁');for(const [key,label]of Object.entries(pages)){const b=button(label,()=>change(key));if(page===key)b.setAttribute('aria-current','page');nav.append(b);}host.append(nav);
        const body=el('section','pp-page');host.append(body);if(page==='eggs')eggs(body);else if(page==='lineage')lineage(body);else sanctuary(body);
    }
    function skills(parent,values){const list=el('section','pp-skills');for(const skill of values||[]){const item=el('article');item.append(el('h4','',skill.name),el('small','',`原觸發機率 ${Math.round(skill.chance*100)}%`),el('p','',skill.description));list.append(item);}parent.append(list);}
    function sanctuary(body){
        const pets=state().collection;if(!pets.length){const empty=el('div','pp-empty');empty.append(el('strong','','尚無靈獸相伴'),el('p','','在野外戰鬥取得靈獸蛋後，可到孵化巢迎接新的夥伴。'),button('前往孵化巢',()=>change('eggs'),'pj-primary'));body.append(empty);return;}
        if(!pet(selected))selected=pet(state().equipped)?.instanceId||pets[0].instanceId;
        const list=el('nav','pp-pet-list');list.setAttribute('aria-label','持有靈獸');for(const p of pets){const b=button('',()=>{selected=p.instanceId;render();const n=host.querySelector('.pp-pet-list [aria-pressed=true]');n?.focus({preventScroll:true});n?.scrollIntoView({block:'nearest',inline:'nearest'});},'pp-pet-chip'),copy=el('span');b.dataset.pet=p.instanceId;b.setAttribute('aria-pressed',String(selected===p.instanceId));copy.append(el('strong','',p.name),el('small','',`Lv.${p.level} · ${state().equipped===p.instanceId?'出戰中':'休息中'}`));b.append(art(p.baseId),copy);list.append(b);}body.append(list);
        const p=pet(selected),data=PETS[p.baseId],scene=el('div','pp-habitat');scene.dataset.family=p.family;
        const portrait=el('figure','pp-stage'),caption=el('figcaption');caption.append(el('small','',`${families[p.family]||p.family} · ${getPetStageLabel(p.stage)}`),el('h3','',p.name));portrait.append(root.PixelFollowers.portrait(art(p.baseId),p.baseId),caption);scene.append(portrait);
        const info=el('div','pp-profile');info.append(el('p','',data?.description||''));const stats=el('dl','pp-vitals');for(const [label,value]of [['攻擊',p.stats.atk],['防禦',p.stats.def],['氣血',`${p.stats.hp} / ${p.stats.maxHp}`]]){const cell=el('div');cell.append(el('dt','',label),el('dd','',typeof value==='number'?Number(value.toFixed(2)):value));stats.append(cell);}info.append(stats);
        const growth=el('section','pp-growth'),meter=el('progress');meter.max=p.expToNext||100;meter.value=p.level>=100?meter.max:p.exp||0;meter.setAttribute('aria-label',p.name+'經驗');growth.append(el('strong','',`等級 ${p.level} / 100`),el('span','',p.level>=100?'已達等級上限':`經驗 ${p.exp} / ${p.expToNext}`),meter,el('small','','出戰行動與離線修行可獲得經驗。'));info.append(growth);
        const actions=el('div','pp-actions'),active=state().equipped===p.instanceId;actions.append(button(active?'收回休息':'攜帶出戰',()=>perform(active?'rest':'equip',p.instanceId),'pj-primary'));info.append(actions);
        transformation(info,p);const salvage=button('分解靈獸',()=>confirm(info,`分解「${p.name}」Lv.${p.level}，取得 ${10+Math.floor((p.level-1)*2)} 個${families[p.family]}碎片。${active?'此靈獸正在出戰，分解後會自動卸下。':''}成長進度無法保留。`,()=>perform('salvage',p.instanceId,false)),'pp-salvage');info.append(salvage);scene.append(info);body.append(scene);skills(body,p.skills);
    }
    function requirements(p,route){
        const m=route.materials,items=[{label:'等級',have:p.level,need:route.requiredLevel}];
        if(m.evolutionStone!==undefined)items.push({label:'進化石',have:gameState.materials.evolutionStone||0,need:m.evolutionStone});
        if(m.eternalSource!==undefined)items.push({label:'永恆之源',art:root.PixelUIArt.resourcePath('eternalSource'),have:gameState.materials.eternalSource||0,need:m.eternalSource});
        items.push({label:`${families[p.family]}碎片`,art:root.PixelUIArt.resourcePath(p.family+'Shard'),have:state().shards[p.family]||0,need:m.petShards});return items;
    }
    function transformation(parent,p){
        const route=p.evolution||p.awakening,kind=p.evolution?'evolve':'awaken',label=p.evolution?'進化':'覺醒',box=el('section','pp-transform');
        if(!route){box.append(el('strong','','已達最終形態'),button('查看三族蛻變',()=>{family=p.family;change('lineage');}));parent.append(box);return;}
        const next=PETS[route.nextStage];box.append(el('h4','',`${label} → ${next?.name||'形態資料異常'}`));const list=el('ul','pp-requirements');const values=requirements(p,route);for(const v of values){const item=el('li',v.have>=v.need?'is-ready':'is-missing',`${v.label}　${v.have} / ${v.need}`);if(v.art)item.prepend(root.PixelUIArt.icon(v.art,v.label));list.append(item);}box.append(list);
        const action=button(label,()=>confirm(box,`將「${p.name}」${label}為「${next.name}」，消耗${values.slice(1).map(v=>`${v.need} ${v.label}`).join('、')}。保留等級與經驗。`,()=>perform(kind,p.instanceId,false)),'pj-primary');action.disabled=!next||values.some(v=>v.have<v.need);box.append(action,button('查看蛻變路線',()=>{family=p.family;change('lineage');}));parent.append(box);
    }
    function eggs(body){
        body.append(el('p','pp-intro','每枚靈獸蛋可孵化一隻該族初階靈獸，不額外消耗材料。'));
        const grid=el('div','pp-nests');for(const [key,label]of Object.entries(families)){const eggs=state().eggs.filter(e=>e.family===key),nest=el('article','pp-nest');nest.dataset.family=key;const glyph=root.PixelUIArt.icon('assets/items/spirit-beast-egg.webp','蛋','pu-egg');nest.append(glyph,el('h3','',label+'靈獸蛋'),el('strong','',`持有 ${eggs.length} 枚`));
            if(!eggs.length)nest.append(el('p','','野外戰鬥有機會取得。'));
            for(const egg of eggs){const row=el('div','pp-egg-row'),date=Number(egg.obtainedAt);row.append(el('small','',Number.isFinite(date)&&date>0?new Date(date).toLocaleDateString('zh-TW'):'已持有靈獸蛋'),button('孵化',()=>confirm(nest,`孵化一枚${label}靈獸蛋。`,()=>perform('hatch',egg,false)),'pj-primary'));nest.append(row);}grid.append(nest);}body.append(grid);
        if(state().eggs.some(e=>!families[e.family]))body.append(el('p','pp-warning','部分靈獸蛋族別無法辨識，已保留原資料，暫時無法孵化。'));
    }
    function lineage(body){
        const filters=el('nav','pp-families');filters.setAttribute('aria-label','靈獸族別');for(const [key,label]of Object.entries(families)){const b=button(label,()=>{family=key;render();focus('.pp-families [aria-pressed=true]');});b.setAttribute('aria-pressed',String(family===key));filters.append(b);}body.append(filters);
        const stock=el('div','pp-materials');stock.append(el('span','',`進化石 ${gameState.materials.evolutionStone||0}`),el('span','',`永恆之源 ${gameState.materials.eternalSource||0}`),el('span','',`${families[family]}碎片 ${state().shards[family]||0}`));body.append(stock);
        const path=el('div','pp-lineage');for(const data of Object.values(PETS).filter(p=>p.family===family).sort((a,b)=>a.stage-b.stage)){const card=el('article','pp-form');card.dataset.form=data.id;card.append(art(data.id),el('small','',getPetStageLabel(data.stage)),el('h3','',data.name),el('p','',data.description));const route=data.evolution||data.awakening;
            if(route){const cost=route.materials;card.append(el('p','pp-route',`${data.evolution?'進化':'覺醒'}：Lv.${route.requiredLevel}\n${cost.evolutionStone!==undefined?`進化石 ${cost.evolutionStone}`:`永恆之源 ${cost.eternalSource}`} · ${families[family]}碎片 ${cost.petShards}`));}else card.append(el('p','pp-route','最終形態'));
            card.append(el('small','',gameState.codex?.pets?.[data.id]?.obtained?'已收錄':'尚未收錄'));skills(card,data.skills);path.append(card);}body.append(path,el('p','pp-intro','此頁供查閱形態與條件；實際進化、覺醒請在靈獸苑選擇持有的靈獸。'));
    }
    function confirm(parent,text,action){
        host.querySelector('.pp-confirm')?.remove();const box=el('section','pp-confirm');box.setAttribute('aria-label','靈獸操作確認');box.append(el('p','',text));const yes=button('確認執行',()=>{yes.disabled=true;const result=action();box.replaceChildren(el('p','',result.message));if(result.ok&&result.petId)box.append(art(result.petId,'pp-result-art'));box.append(button(result.ok?'完成':'返回重試',()=>{render();focus('.pp-tabs [aria-current]');}));host.querySelectorAll('button').forEach(b=>{if(!box.contains(b))b.disabled=true;});box.querySelector('button').focus();},'pj-primary');box.append(yes,button('取消',()=>{box.remove();focus('.pp-tabs [aria-current]');}));parent.append(box);yes.focus();
    }
    // Original synchronous commands own all costs/rewards; save once or restore the entire snapshot.
    function perform(kind,id,redraw=true){
        if(busy||root.PixelBattle?.active||isBattleInProgress)return {ok:false,message:'戰鬥或結算中無法變更靈獸。'};
        const before=JSON.parse(JSON.stringify(gameState)),save=root.saveGame;let ok=false,message='',petId=null;busy=true;
        try{
            root.saveGame=()=>{};let changed=false;
            if(kind==='hatch'){const index=state().eggs.indexOf(id);if(index<0||!families[id.family])throw Error('靈獸蛋已變更，請返回孵化巢重新選擇。');changed=hatchPetEgg(index);if(changed){const p=state().collection.at(-1);selected=p.instanceId;petId=p.baseId;message=`孵化成功：${p.name}。可到靈獸苑攜帶出戰。`;}}
            else{const p=pet(id);if(!p)throw Error('靈獸資料已變更，請重新選擇。');
                if(kind==='equip'){changed=equipPet(id);message='靈獸已出戰。';}
                else if(kind==='rest'){if(state().equipped!==id)throw Error('出戰靈獸已變更。');changed=unequipPet();message='靈獸已返回獸苑休息。';}
                else if(kind==='salvage'){changed=salvagePet(id);message='靈獸已分解，族別碎片已保存。';}
                else if(kind==='evolve'||kind==='awaken'){const route=kind==='evolve'?p.evolution:p.awakening;if(!route||!PETS[route.nextStage]||requirements(p,route).some(v=>v.have<v.need))throw Error('等級、材料不足，或形態資料已變更。');changed=kind==='evolve'?evolvePet(id):awakenPet(id);if(changed){petId=p.baseId;message=`${kind==='evolve'?'進化':'覺醒'}完成：${p.name}，等級與經驗已保留。`;}}
            }
            if(!changed)throw Error('操作未完成，資料已保留。');updateUI();root.saveGame=save;if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('存檔失敗，已還原靈獸、蛋與材料，請重試或匯出備份。');ok=true;
        }catch(error){gameState=before;updateUI();message=error.message;petId=null;}
        finally{root.saveGame=save;busy=false;}
        if(redraw){render();focus('.pp-pet-list [aria-pressed=true], .pp-tabs [aria-current]');}notify(message);return {ok,message,petId};
    }
    function handleKey(event){const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[event.key];if(!step||event.altKey||event.ctrlKey||event.metaKey)return;const group=document.activeElement?.closest('.pp-tabs,.pp-pet-list,.pp-families,.pp-actions,.pp-transform,.pp-nest,.pp-confirm');if(!group)return;const items=[...group.querySelectorAll('button:enabled')].filter(b=>b.getClientRects().length),index=items.indexOf(document.activeElement);if(index<0)return;event.preventDefault();items[(index+step+items.length)%items.length]?.focus();}
    root.PixelPets={reset,render,handleKey};
})(window);
