(function(root){
    'use strict';
    const S=root.PixelLongformSystem;
    let host,notify,selected=null,volume=1,conversation=null,busy=false,npcQuest=false;
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    function storyText(text,kind='narrative',emphasis){const p=root.PixelReadability?root.PixelReadability.prose(text,{kind,emphasis}):el('p','',text);p.classList.add('plf-prose');return p;}
    function button(label,fn,cls=''){const n=el('button',cls,label);n.type='button';n.onclick=e=>{if(!busy&&e.detail<2)fn();};return n;}
    function reset(){const c=S.campaign(gameState),q=S.view(gameState)?.quest||c?.quests.find(q=>q.kind==='side'&&!S.view(gameState,q.id).complete)||c?.quests.find(q=>q.id.endsWith('.v12.m05'));selected=q?.id||null;volume=q?.volume||1;conversation=null;npcQuest=false;}
    function blocked(){return !!root.PixelBattle?.active||isBattleInProgress||!!gameState.endlessMode?.active;}
    function nearNPC(id,mapId){const w=root.PixelWorld?.getSnapshot(),actual=root.PixelNPCData.location(id,mapId),n=root.PixelLife.npcs(actual).find(n=>n.id===id);return !!w?.active&&w.mapId===actual&&!!n&&Math.hypot(w.position.x-(n.x+.5)*32,w.position.y-(n.y+.5)*32)<58;}
    function nearNode(v){const w=root.PixelWorld?.getSnapshot(),n=v?.node;if(!w?.active||!n||w.mapId!==n.mapId)return false;
        if(['talk','report'].includes(n.type))return nearNPC(`${v.quest.id}:${n.targetId}`,n.mapId);
        const c=root.PixelWorldData.createCatalog(root.PixelWorldBridge.sources()),m=root.PixelWorldData.makeMap(c.get(w.mapId),c),s=m.stations.find(s=>s.nodeId===n.id);
        return !!s&&Math.hypot(w.position.x-(s.x+.5)*32,w.position.y-(s.y+.5)*32)<58;
    }
    function current(){const c=S.campaign(gameState),list=c?.quests.filter(q=>q.volume===volume)||[],q=list.find(q=>!S.view(gameState,q.id).complete)||list[0];return (selected?S.view(gameState,selected):null)||(q?S.view(gameState,q.id):null);}
    function nearbyContact(v){return S.contacts(gameState,v.quest.id).find(p=>(!p.gate||root.PixelGatekeepers.unlocked(gameState,p.npcId))&&nearNPC(p.npcId,p.mapId));}
    function openQuest(id,fromNPC=false){const v=S.view(gameState,id);if(!v)return false;const show=()=>root.PixelJourney.open('longform');if((fromNPC&&nearbyContact(v)?root.PixelServiceAccess.withContinuation('longform',show):show())===false)return false;selected=id;volume=v.quest.volume;npcQuest=fromNPC;render();return true;}
    function openAtPortal(){const c=S.campaign(gameState),w=root.PixelWorld.getSnapshot(),catalog=root.PixelWorldData.createCatalog(root.PixelWorldBridge.sources()),map=root.PixelWorldData.makeMap(catalog.get(w.mapId),catalog),portal=map.portals.find(p=>p.group==='longform');if(!portal||!root.PixelGatekeepers.unlocked(gameState,portal.guardId)||Math.hypot(w.position.x-(portal.x+.5)*32,w.position.y-(portal.y+.5)*32)>=72)return false;if(root.PixelServiceAccess.withContinuation('longform',()=>root.PixelJourney.open('longform'))===false)return false;if(c){const local=q=>q.originId===w.mapId||c.volumes[q.volume-1].regionId===w.mapId;const q=c.quests.find(q=>local(q)&&!S.view(gameState,q.id).complete)||c.quests.find(local);if(q){volume=q.volume;selected=q.id;render();}}}
    function transaction(fn){if(busy||blocked())return false;root.PixelWorld.capturePosition();const before=JSON.stringify(gameState);busy=true;
        try{if(!fn())throw Error('任務或位置已改變，請重新確認。');if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('存檔失敗，進度已還原，可以重試。');conversation=null;notify?.('續作進度已保存。');return true;}
        catch(e){gameState=JSON.parse(before);notify?.(e.message);return false;}
        finally{busy=false;render();refreshTracker();}
    }
    function confirm(event){const v=current();if(!v)return false;
        if(event.type==='accept'){const contact=nearbyContact(v);if(!contact||contact.npcId!==event.npcId||contact.mapId!==event.mapId)return false;}
        else if(!nearNode(v)||v.node?.id!==event.nodeId)return false;
        return transaction(()=>S.apply(gameState,event));
    }
    function offer(npc,actions){const c=S.campaign(gameState);if(!c||blocked())return;
        for(const q of c.quests){const v=S.view(gameState,q.id);if(v.locked||v.complete||v.error||v.accepted)continue;
            const contact=S.contacts(gameState,q.id).find(p=>p.npcId===npc.id&&nearNPC(p.npcId,p.mapId)&&(!p.gate||root.PixelGatekeepers.unlocked(gameState,p.npcId)));
            if(contact)actions.append(button('續作 · '+(q.kind==='main'?'主線':'支線')+' · '+q.title+' · ! 可接取',()=>openQuest(q.id,true)));
        }
        if(!npc.longformTarget)return;const w=root.PixelWorld.getSnapshot(),e=root.PixelLongformData.scene(w.mapId),v=e&&S.view(gameState,e.questId);
        if(v?.accepted&&!v.complete&&v.node?.targetId===npc.longformTarget&&v.node.mapId===w.mapId)actions.append(button('續作 · '+v.node.label+' · '+(v.quest.kind==='main'?'主線':'支線')+(v.node.type==='report'?' ? 可回報':''),()=>openNode(v.quest.id)));
    }
    function refreshTracker(){const c=S.campaign(gameState),n=document.getElementById('pw-story');if(!c||!n)return;
        const inMap=root.PixelLongformData.scene(root.PixelWorld?.getSnapshot()?.mapId),candidates=c.quests.filter(q=>{const v=S.view(gameState,q.id);return v.accepted&&!v.complete;}),q=candidates.find(q=>q.id===inMap?.questId)||candidates[0];
        if(q){const v=S.view(gameState,q.id);n.hidden=false;n.textContent='續作 · '+(v.error||v.node?.label||'進度待確認');n.onclick=()=>openQuest(q.id);}
    }
    function ambientLines(npc){if(!npc.longformTarget)return null;const entry=root.PixelLongformData.scene(npc.mapId),v=entry&&S.view(gameState,entry.questId);if(!v?.accepted)return null;
        const decision=v.quest.steps.find(n=>n.id===v.quest.decisionId),chosen=decision?.options.find(o=>o.id===v.record.choices?.[decision.id]);
        if(chosen)return [chosen.aftermath,v.complete?'記事已留好；有未說清的地方，當事人仍可追問。':'接下來仍要核對現場與回報。'];
        const prior=S.priorOutcome(gameState,v.quest.id);return prior?[`上一次「${prior.title}」留下的處理記錄也送到了這裡。`,prior.aftermath,...npc.lines]:null;
    }
    function openNode(id){const v=S.view(gameState,id);if(blocked()||!v?.accepted||v.complete||!nearNode(v))return false;
        if(root.PixelServiceAccess.withContinuation('longform',()=>root.PixelJourney.open('longform'))===false)return false;selected=id;volume=v.quest.volume;npcQuest=true;conversation={questId:id,nodeId:v.node.id,index:0};render();return true;
    }
    function interact(station){const w=root.PixelWorld.getSnapshot(),entry=root.PixelLongformData.scene(w.mapId);if(entry)return openNode(entry.questId);return false;}
    function entryNearby(){const w=root.PixelWorld?.getSnapshot(),v=current();if(!w?.active||!v||(w.mapId!=='town'&&w.mapId!==v.quest.originId&&w.mapId!==v.campaign.volumes[v.quest.volume-1].regionId))return false;const c=root.PixelWorldData.createCatalog(root.PixelWorldBridge.sources()),m=root.PixelWorldData.makeMap(c.get(w.mapId),c),p=m.portals.find(p=>p.group==='longform');
        return !!p&&root.PixelGatekeepers.unlocked(gameState,p.guardId)&&Math.hypot(w.position.x-(p.x+.5)*32,w.position.y-(p.y+.5)*32)<72;
    }
    function enter(){const v=current();if(blocked()||!v?.accepted||v.locked||!entryNearby())return false;root.PixelJourney.close();return root.PixelWorld.visitLongform(v.quest.id,0);}
    function render(container=host,feedback=notify){if(!container)return;host=container;notify=feedback;host.replaceChildren();host.classList.add('plf-journal');const c=S.campaign(gameState);if(!c){host.append(el('p','','請先建立角色。'));return;}
        const head=el('header','plf-heading');head.append(el('small','','原篇之後 / 職業續作'),el('h3','',c.className+' · 新約之後'));host.append(head);
        if(!npcQuest){const nav=el('nav','plf-volumes');nav.setAttribute('aria-label','續作卷目');for(const vol of c.volumes){const b=button(`第${vol.number}卷 · ${vol.title}${vol.status==='outline'?' · 大綱':''}`,()=>{volume=vol.number;selected=null;conversation=null;render();});b.setAttribute('aria-current',volume===vol.number?'page':'false');nav.append(b);}host.append(nav);}
        const vol=c.volumes.find(v=>v.number===volume);host.append(el('p','plf-context',vol.place+' · '+vol.title));
        if(!S.unlocked(gameState)){host.append(el('p','plf-note','完成原篇混沌界海終章並回報後，才能接取續作。原篇進度與結局保持不變。'));return;}
        if(vol.status==='outline'){host.append(el('p','plf-note','本卷尚未開放。'));return;}
        const list=el('nav','plf-quests');list.setAttribute('aria-label','主線與專屬支線');for(const q of c.quests.filter(q=>q.volume===volume&&(!npcQuest||q.id===selected))){const v=S.view(gameState,q.id),b=button(`${q.kind==='main'?'主線':'專屬支線'} · ${q.title}${v.complete?' · 已結案':v.locked?' · 未開放':''}`,()=>{selected=q.id;conversation=null;render();});b.dataset.quest=q.id;b.setAttribute('aria-current',current()?.quest.id===q.id?'page':'false');list.append(b);}host.append(list);
        const v=current();if(!v)return;const page=el('section','plf-page');page.append(el('h4','',v.quest.title));host.append(page);
        if(v.accepted&&!v.complete&&!v.error)page.append(el('p','plf-note',`目前事件 ${v.step+1}/${v.quest.steps.length}`));
        if(conversation&&conversation.questId===v.quest.id&&conversation.nodeId===v.node?.id){renderConversation(page,v);}
        else if(v.complete){const decision=v.quest.steps.find(s=>s.id===v.quest.decisionId),chosen=decision?.options.find(o=>o.id===v.record.choices?.[decision.id]);page.append(storyText(chosen?.aftermath||'本案已結。','receipt'),el('p','plf-memento','已收錄 · '+v.quest.memento));for(const line of v.quest.continuation)page.append(storyText(line,'receipt'));}
        else if(v.error)page.append(el('p','plf-note',v.error));
        else if(v.locked)page.append(el('p','plf-note','先完成前置主線。本卷支線不阻擋主線，可稍後補解。'));
        else if(!v.accepted){for(const line of v.quest.intro)page.append(storyText(line));const n=root.PixelLife.npcs(root.PixelNPCData.location(c.start,c.startMap)).find(n=>n.id===c.start);const b=button('接受續作委託並保存',()=>{const contact=nearbyContact(v);if(contact)confirm({type:'accept',questId:v.quest.id,...contact});},'pj-primary');b.disabled=!nearbyContact(v);page.append(el('p','plf-note',`前往青雲城找${n?.name||'本職業聯絡人'}，或和本卷所在地的續作法陣守門人交談後接取。`),b);}
        else {page.append(el('p','plf-current','目前目標 · '+v.node.label),el('p','plf-note','目標所在地：'+root.PixelLongformData.scene(v.node.mapId).name));
            const b=button('進入本案接應屋',enter,'pj-primary');b.disabled=!entryNearby();page.append(b,el('p','plf-note','青雲城與本卷所在地都有續作法陣。先和守門人交談啟用，再靠近法陣選擇案件。'));
        }
        const evidence=el('section','plf-evidence');evidence.append(el('h4','','證物記事'));for(const item of v.quest.evidence)if(v.record.evidence?.[item.id])evidence.append(el('h5','',item.title),storyText(item.text,'evidence',item.emphasis));host.append(evidence);
        const people=el('details','plf-people');people.append(el('summary','','人物記事'));
        for(const p of v.quest.people){const talk=v.quest.steps.find((n,index)=>n.type==='talk'&&n.targetId===p.id&&(v.record.events?.[n.id]===true||(!n.id.startsWith(v.quest.id+'.deep-')&&index<v.step)));
            if(!talk)continue;
            const article=el('article');article.append(el('h5','',p.name),storyText(talk.lines.join('\n'),'dialogue',talk.emphasis));people.append(article);
        }
        host.append(people,button('返回地圖',()=>root.PixelJourney.close()));
        if(v.complete){
            const added=v.quest.steps.filter(n=>n.id.startsWith(v.quest.id+'.deep-'));
            if(added.length){
                const archive=el('details','plf-people plf-added-notes'),decision=v.quest.steps.find(n=>n.id===v.quest.decisionId),chosen=decision?.options.find(o=>o.id===v.record.choices?.[decision.id]);
                archive.append(el('summary','','補充訪談與現場記事'));
                if(chosen)archive.append(el('p','plf-note','當時的決定 · '+chosen.label));
                for(const n of added){const article=el('article');article.append(el('h5','',n.label));for(const line of [...n.lines,...(n.linesByChoice?.[chosen?.id]||[])])article.append(storyText(line,n.type==='inspect'||n.type==='deduce'?'evidence':'narrative',n.emphasis));archive.append(article);}
                page.append(archive);
            }
        }
        if(v.complete&&v.quest.id.endsWith('.v12.m05')){
            const epilogue=el('details','plf-people');epilogue.append(el('summary','','十二卷留下的決定'));
            for(const q of c.quests.filter(q=>q.kind==='main'&&q.id.endsWith('.m05'))){const record=S.view(gameState,q.id).record,decision=q.steps.find(n=>n.id===q.decisionId),chosen=decision.options.find(o=>o.id===record.choices?.[decision.id]);if(chosen){const article=el('article');article.append(el('h5','',`第${q.volume}卷 · ${q.title}`),el('p','plf-prose',chosen.aftermath));epilogue.append(article);}}
            host.append(epilogue);
        }
    }
    function renderConversation(page,v){const n=v.node,c=conversation,lines=S.lines(gameState,v.quest.id),actions=el('div','plf-actions');
        const R=root.PixelReadability,kind=['inspect','deduce'].includes(n.type)?'evidence':['choice','battle'].includes(n.type)?'decision':n.type==='talk'?'dialogue':'narrative';
        const speaker=v.quest.people.find(p=>p.id===n.targetId)?.name||({inspect:'證物調查',deduce:'線索推理',choice:'關鍵抉擇',battle:'劇情交鋒',event:'現場後續',report:'結案記事'}[n.type]||'見聞');
        if(R)page.append(R.label(speaker,kind));
        page.append(storyText(lines[c.index]||lines[0],kind,n.emphasis));
        const event={questId:v.quest.id,nodeId:n.id,type:n.type,targetId:n.targetId,mapId:n.mapId};
        if(c.index<lines.length-1)actions.append(button('繼續',()=>{c.index++;render();}));
        else if(n.type==='deduce'){for(const option of n.options)actions.append(button(option.label,()=>{if(!nearNode(v))return;if(option.id!==n.answer){notify(n.hint);return;}confirm({...event,answer:option.id});}));}
        else if(n.type==='choice'){for(const option of n.options)actions.append(button(option.label,()=>confirm({...event,choice:option.id})));}
        else if(n.type==='battle')actions.append(button('開始劇情交鋒',()=>startBattle(v),'pj-primary'));
        else actions.append(button(n.type==='report'?'結案並收錄記事':'確認記錄並保存',()=>confirm(event),'pj-primary'));
        actions.append(button('稍後再處理',()=>{conversation=null;render();}));page.append(actions);
    }
    function validChallenge(c){const v=S.view(gameState,c?.questId),n=v?.quest.steps.find(n=>n.id===c.nodeId),receipt=S.record(gameState).receipts?.[c?.receiptId];
        return c?.kind==='longform'&&typeof c.receiptId==='string'&&!!c.receiptId&&!!v?.accepted&&!v.locked&&n?.type==='battle'&&n.mapId===c.mapId&&n.targetId===c.targetId&&v.campaign.id===c.campaignId&&
            (c.regionIndex===undefined||(Number.isInteger(c.regionIndex)&&c.regionIndex>=0&&c.regionIndex<REGIONS.length&&c.regionIndex<=v.quest.volume-1))&&
            ((!v.complete&&v.node?.id===n.id&&!receipt)||(receipt?.questId===c.questId&&receipt.nodeId===n.id));
    }
    function startBattle(v){if(busy||blocked()||!nearNode(v)||gameState.player.hp<=0)return false;const before=JSON.stringify(gameState),n=v.node;
        // Retained sequel progress remains playable after iteration resets the player's level.
        let regionIndex=0;for(let i=0;i<=Math.min(v.quest.volume-1,REGIONS.length-1);i++)if(isRuntimeRegionUnlocked(i))regionIndex=i;
        const originRegion=gameState.region;let enemy;
        try{gameState.region=regionIndex;enemy=generateEnemy(REGIONS[regionIndex],false,true);}
        catch(e){notify?.('交鋒尚未開始：'+e.message);return false;}
        finally{gameState.region=originRegion;}
        enemy.name=n.enemyName;enemy.baseName=n.enemyName;enemy.cleanDisplayName=n.enemyName;
        const c={kind:'longform',campaignId:v.campaign.id,questId:v.quest.id,nodeId:n.id,mapId:n.mapId,targetId:n.targetId,regionIndex,receiptId:root.crypto.randomUUID()};
        if(!root.PixelBattle.challenge(enemy,c,before)){notify('戰鬥尚未開始，進度已還原；可以重試。');return false;}return true;
    }
    function settle(outcome,c,enemy,stats){if(!validChallenge(c)||S.record(gameState).receipts?.[c.receiptId])throw Error('續作戰鬥事件與目前進度不符。');
        if(outcome==='victory'){
            const before=JSON.stringify(gameState),region=gameState.region,progress=gameState.battleProgress,zodiac=gameState.currentZodiacFloor;
            try{
                if(!S.apply(gameState,{...c,type:'battle',challengeKind:'longform',outcome}))throw Error('續作戰鬥無法推進。');
                gameState.region=c.regionIndex??0;gameState.currentZodiacFloor=null;
                victory(enemy,stats);
            }catch(e){gameState=JSON.parse(before);throw e;}
            finally{gameState.region=region;gameState.battleProgress=progress;gameState.currentZodiacFloor=zodiac;}
            return {title:'調查現場已守住',message:'戰利品已收妥。請返回當事人處回報。'};
        }
        gameState.player.hp=Math.max(1,Math.ceil(gameState.player.maxHp*.1));return {title:'暫退調查現場',message:'已保留調查與證物進度，恢復少量氣血；可返回青禾村休息，再來重試。'};
    }
    function handleKey(e){const group=document.activeElement?.closest('.plf-actions,.plf-quests,.plf-volumes'),delta={ArrowUp:-1,ArrowLeft:-1,ArrowDown:1,ArrowRight:1}[e.key];if(!group||!delta||e.altKey||e.ctrlKey||e.metaKey)return;const list=[...group.querySelectorAll('button:enabled')],i=list.indexOf(document.activeElement);if(i<0||!list.length)return;e.preventDefault();list[(i+delta+list.length)%list.length].focus();}
    root.PixelLongform={reset,render,offer,ambientLines,refreshTracker,interact,enter,openNode,openAtPortal,openQuest,validChallenge,startBattle,settle,handleKey};
})(window);
