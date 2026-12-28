(function(root){
    'use strict';
    const S=root.PixelStorySystem;
    let host,notify,conversation=null,busy=false,selectedChapter=null,npcChapter=false;
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined){if(tag==='p'&&cls==='pst-prose')root.PixelReadability.textInto(n,text,{kind:'narrative'});else n.textContent=text;}return n;};
    function button(text,fn,cls=''){const b=el('button',cls,text);b.type='button';b.onclick=e=>{if(!busy&&e.detail<2)fn();};return b;}
    function reset(){conversation=null;selectedChapter=null;npcChapter=false;}
    function ambientLines(n){
        const v=S.view(gameState);
        if(!v?.route.finale||v.locked||!(v.complete||v.started&&v.step>=4))return n.lines;
        if(n.id==='treekeeper')return ['古樹重新有了靈光，村民的氣力也留住了。這次不再是用人的命數換樹亮起來。','我會把回光後的變化繼續記下。你若往遠處去，也請平安回來。'];
        if(n.id==='elder')return ['古樹回光了，村裡也沒有再被抽走氣力。這份改變，我們會一起照看。','想歇腳便回來，想遠行也有路。村裡的補給與生活照常，不必為守住此地永遠留下。'];
        if(n.id==='lusheng'&&v.route.id==='chain')return ['鎮魂刑鏈已解，我如今能自己決定何時渡河。今天我想再看看這盞燈。','請把我的名字留下，也把自由去留的路留給後來的人。'];
        return n.lines;
    }
    function selectChapter(id){selectedChapter=id;conversation=null;render();}
    const mapNames={village:'青禾村',town:'青雲城',azure_foothills:'青雲山麓'};
    const chapterNames={ch00:'青禾村序章',ch01:'青雲山麓篇',ch02:'玄石洞窟篇',ch03:'赤霞古林篇',ch04:'幽冥深淵篇',ch05:'蒼穹天域篇',ch06:'萬劫仙墟篇',ch07:'星河古道篇',ch08:'太虛仙庭篇',ch09:'九霄神域篇',ch10:'混沌界海終章'};
    const chapterLabel=r=>chapterNames[r.chapterId.split('.')[1]];
    const chapterOffer=r=>({ch00:'談談序章',ch01:'談談山麓篇',ch02:'談談洞窟篇',ch03:'談談古林篇',ch04:'談談深淵篇',ch05:'談談天域篇',ch06:'談談仙墟篇',ch07:'談談星河篇',ch08:'談談仙庭篇',ch09:'談談九霄篇',ch10:'談談界海終章'})[r.chapterId.split('.')[1]];
    function npc(id,mapId='village'){return root.PixelLife.npcs(root.PixelNPCData.location(id,mapId)).find(n=>n.id===id);}
    // Always show the in-game place name; raw map IDs (e.g. blackstone_cavern) must never reach the tracker.
    function whereabouts(id,mapId){const actual=root.PixelNPCData.location(id,mapId);return mapNames[actual]||root.PixelWorldData.createCatalog(root.PixelWorldBridge.sources()).get(actual)?.name||mapNames[mapId]||'';}
    function objective(v){return v.locked?'完成前一章後可接取':v.complete?(v.route.finale?'本線故事已完結':'本章已完成'):!v.started?`${whereabouts(v.route.start,v.route.mapId)} · 找${npc(v.route.start,v.route.mapId).name}談談`:v.step===v.route.steps.length?`${whereabouts(v.route.start,v.route.mapId)} · 向${npc(v.route.start,v.route.mapId).name}回報`:v.route.steps[v.step].label+(v.route.steps[v.step].npc?' · '+whereabouts(v.route.steps[v.step].npc,v.targetMap):'');}
    // When the next story map is still level-locked, say so in the tracker instead of letting the player discover it at the road's end.
    function gate(v){
        if(!v||v.locked||v.complete)return '';
        const step=v.started&&v.step<v.route.steps.length?v.route.steps[v.step]:null,who=!v.started||!step?v.route.start:step.npc;
        const mapId=who?root.PixelNPCData.location(who,who===v.route.start?v.route.mapId:v.targetMap):(step?.regionId||v.targetMap);
        try{const D=root.PixelWorldData,B=root.PixelWorldBridge,entry=D.createCatalog(B.sources()).get(mapId),status=entry&&D.checkAccess(entry,gameState,B.context());
            const need=status&&!status.allowed&&/需要等級\s*(\d+)/.exec(status.reason);return need?`（需 Lv${need[1]}，目前 Lv${gameState.player.level}：先在已開放的野外歷練）`:'';}catch(_){return '';}
    }
    function refreshTracker(){const n=document.getElementById('pw-story');if(!n)return;const v=S.view(gameState);n.hidden=!v;if(v){n.textContent='主線 · '+objective(v)+gate(v);n.title=n.textContent;n.onclick=()=>root.PixelJourney.open('story');}const hint=document.getElementById('pw-tutorial'),tip=S.nextTutorial(gameState);if(hint){hint.hidden=!tip;hint.textContent=tip?'遊玩提示 · '+tip.title:'';hint.title=hint.textContent;hint.onclick=()=>{root.PixelJourney.open('story');host?.querySelector('.pst-tutorial')?.scrollIntoView({block:'start'});};}}
    function nearby(id,mapId){const w=root.PixelWorld?.getSnapshot(),n=npc(id,mapId);return !!(n&&w?.active&&w.mapId===root.PixelNPCData.location(id,mapId)&&Math.hypot(w.position.x-(n.x+.5)*32,w.position.y-(n.y+.5)*32)<58);}
    function allowed(){return !root.PixelBattle?.active&&!isBattleInProgress&&!gameState.endlessMode?.active;}
    function actionFor(id){const v=S.view(gameState);return v&&!v.complete&&!v.locked&&v.target===id?{chapterId:v.route.chapterId,type:!v.started?'accept':v.step===v.route.steps.length?'claim':'talk',npcId:id,mapId:v.targetMap,step:v.step}:null;}
    function offer(n,actions){const a=actionFor(n.id);if(!a||!nearby(n.id,a.mapId))return;const v=S.view(gameState);actions.append(button('主線 · '+(a.type==='accept'?'! 可接取 · ':a.type==='claim'?'? 可回報 · ':'')+(chapterOffer(v.route)+' · ')+v.route.title,()=>openNPC(n.id)));}
    function openNPC(id){const action=actionFor(id);if(!action||!allowed()||!nearby(id,action.mapId))return;const open=()=>root.PixelJourney.open('story');if((root.PixelServiceAccess?root.PixelServiceAccess.withContinuation('story',open):open())===false)return;const v=S.view(gameState);selectedChapter=v.route.chapterId;npcChapter=true;conversation={action,index:0,choice:null,lines:action.type==='accept'?v.route.intro:action.type==='claim'?v.route.ending:v.route.steps[v.step].lines};render();}
    function render(container=host,feedback=notify){host=container;notify=feedback;host.replaceChildren();host.classList.add('pst-journal');const v=S.view(gameState,selectedChapter);if(!v){host.append(el('p','','尚未建立角色。'));return;}const r=v.route,head=el('header','pst-heading');head.append(el('small','','山海行記 / 個人見聞'),el('h3','',r.title),el('p','',`${r.className} · ${chapterLabel(r)}`));host.append(head);const chapters=el('nav','pst-chapters');if(root.PixelStoryData.chaptersFor(gameState.player.class).length>3)chapters.classList.add('pst-chapters-many');for(const item of root.PixelStoryData.chaptersFor(gameState.player.class).filter(item=>!npcChapter||item.chapterId===r.chapterId)){const itemView=S.view(gameState,item.chapterId),b=button(chapterLabel(item)+(itemView.complete?' · 已完成':itemView.locked?' · 未開放':''),()=>selectChapter(item.chapterId));b.dataset.chapter=item.chapterId;b.setAttribute('aria-current',item.chapterId===r.chapterId?'page':'false');chapters.append(b);}host.append(chapters);
        const spread=el('div','pst-spread'),ledger=el('aside','pst-ledger');ledger.append(el('span','pst-seal',({ch00:'序',ch01:'壹',ch02:'貳',ch03:'參',ch04:'肆',ch05:'伍',ch06:'陸',ch07:'柒',ch08:'捌',ch09:'玖',ch10:'終'})[r.chapterId.split('.')[1]]),el('h4','','行旅目標'),el('p','pst-current',objective(v)));const list=el('ol','pst-steps');list.append(el('li',v.started||v.complete?'is-done':'is-current',`與${npc(r.start,r.mapId).name}交談，決定如何追查`));r.steps.forEach((s,i)=>list.append(el('li',v.complete||v.step>i?'is-done':v.started&&v.step===i?'is-current':'',s.label)));list.append(el('li',v.complete?'is-done':v.started&&v.step===r.steps.length?'is-current':'',`回${whereabouts(r.start,r.mapId)}向${npc(r.start,r.mapId).name}回報`));ledger.append(list);spread.append(ledger);
        const page=el('section','pst-page');if(conversation)renderConversation(page,v);else{
            page.append(el('small','pst-eyebrow',v.complete?'已收入見聞錄':v.started?'此刻的線索':'未展開的故事'),el('h4','',v.complete?r.memento:r.title));
            const n=npc(r.start,r.mapId);page.append(root.PixelReadability.label('見聞錄','narrative'),root.PixelUIArt.portrait(n));page.append(el('p','pst-prose',v.complete?(r.finale?r.epilogue:r.ending[r.ending.length-1]):v.started?'古樹失去靈光後，每個人記得的細節都不一樣。循著眼前的線索，親自去見記得它的人。':r.intro[0]));
            if(v.complete){page.append(el('p','pst-memento',`已領紀念物：${r.memento}。收入見聞錄，不占行囊空間。`));const next=root.PixelStoryData.chaptersFor(gameState.player.class).find(n=>n.prerequisite===r.chapterId);if(next){if(!npcChapter)page.append(button('查看下一章 · '+next.title,()=>selectChapter(next.chapterId),'pj-primary'));}else if(r.finale){const ending=el('section','pst-ending');ending.append(el('h4','','個人結局 · '+r.title));for(const line of r.ending)ending.append(el('p','pst-prose',line));ending.append(el('p','pst-note','本線故事已完結。各章見聞與個人結局已收入此冊。'));page.append(ending);}else page.append(el('p','pst-note',`下一章「${r.next}」尚未開放。`));}
            else if(v.locked)page.append(el('p','pst-note','請先完成並回報前一章。這只影響故事接取，不限制原有地圖、商店或成長功能。'));
            page.append(el('p','pst-note','戰鬥取得戰利品；章節回報領取補給與個人紀念物。'));
            if(v.started&&Number.isInteger(v.record.choice)){const details=el('details','pst-recollection');details.append(el('summary','','回看當時的選擇'),el('p','',r.choices[v.record.choice]?.[0]||''),el('p','',r.choices[v.record.choice]?.[1]||''));page.append(details);}
        }renderReward(page,v);renderTutorial(page,v);spread.append(page);host.append(spread);const footer=el('nav','pst-footer');footer.append(button('返回地圖',()=>root.PixelJourney.close()),button('查看行囊',()=>root.PixelJourney.open('bag')));host.append(footer);refreshTracker();if(conversation)host.querySelector('.pst-dialogue-actions button')?.focus();}
    function renderReward(page,v){const box=el('section','pst-reward'),claimed=!!v.story.rewardClaims[v.route.chapterId];box.append(el('h4','','章節報酬 · '+(claimed?'已領取':v.complete?'待補領':'回報時領取')),el('p','',S.rewardText(v.route.reward)));if(v.complete&&!claimed)box.append(button('補領本章報酬',()=>claimReward(v.route.chapterId),'pj-primary'));box.append(el('small','','每角色每章一次；戰鬥戰利品另於戰後結算。'));page.append(box);}
    function tutorialText(t){return t.mobileText&&matchMedia('(pointer: coarse)').matches?t.mobileText||t.text:t.text;}
    function openTutorialScreen(screen){return screen==='atlas'?root.PixelLife.open('atlas'):root.PixelJourney.open(screen);}
    function tutorialAction(v,t,screen){if(busy||!allowed()||v.locked)return;const before=JSON.stringify(gameState);busy=true;let failure=null;
        try{if(!v.story.tutorialRead[v.route.chapterId+':'+t.id]){if(!S.readTutorial(gameState,v.route.chapterId,t.id))throw Error('教學狀態已改變，請重試。');if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('存檔失敗，教學記錄已還原，可以重試。');}}
        catch(e){gameState=JSON.parse(before);failure=e.message;}finally{busy=false;}
        if(failure){render();notify(failure);return;}if(screen)openTutorialScreen(screen);else render();refreshTracker();
    }
    function renderTutorial(page,v){const box=el('section','pst-tutorial'),tip=S.nextTutorial(gameState,v.route.chapterId);box.append(el('h4','','行旅教學'));if(tip){box.dataset.tutorial=tip.id;box.append(el('strong','',tip.title),el('p','',tutorialText(tip)));const actions=el('div','pst-tip-actions');if(tip.screen)actions.append(button('查看相關功能',()=>tutorialAction(v,tip,tip.screen)));actions.append(button('稍後再看',()=>tutorialAction(v,tip)),button('已了解',()=>tutorialAction(v,tip)));box.append(actions);}else box.append(el('p','',v.locked?'完成前章後提供本章引導。':'本階段提示已看過，可在下方重看。'));
        const archive=el('details','pst-tip-archive');archive.append(el('summary','','重看本章教學'));for(const t of v.route.tutorials){const item=el('details');item.append(el('summary','',t.title),el('p','',tutorialText(t)));if(t.screen&&!v.locked)item.append(button('查看相關功能',()=>tutorialAction(v,t,t.screen)));archive.append(item);}box.append(archive);page.append(box);}
    function claimReward(chapterId){if(busy||!allowed())return;root.PixelWorld.capturePosition();const before=JSON.stringify(gameState);busy=true;let message;
        try{if(!S.grantReward(gameState,chapterId,createStarterPackConsumable))throw Error('報酬尚不可領、已領取，或行囊空間不足；待領報酬仍保留。');root.PixelActivity?.because('領取章節報酬');if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('存檔失敗，報酬與領取記錄已還原，可以重試。');message='本章報酬已領取：'+S.rewardText(S.view(gameState,chapterId).route.reward);root.playSound?.('quest_complete');}
        catch(e){gameState=JSON.parse(before);message=e.message;}finally{busy=false;render();notify(message);}
    }
    function renderConversation(page,v){const c=conversation,n=npc(c.action.npcId,c.action.mapId);page.append(el('small','pst-eyebrow',c.action.type==='claim'?'章節回報':c.action.type==='accept'?'故事啟程':'調查見聞'),el('h4','',n.name+' · '+n.role),root.PixelUIArt.portrait(n));const text=c.choice!==null?v.route.choices[c.choice][1]:c.lines[c.index],kind=c.choice!==null?'decision':c.action.type==='talk'?'evidence':'dialogue';page.append(root.PixelReadability.label(c.choice!==null?'你':n.name,kind));const prose=root.PixelReadability.prose(text,{kind});prose.classList.add('pst-prose');page.append(prose);const actions=el('div','pst-dialogue-actions');
        if(c.choice!==null)actions.append(button('接受委託並保存',()=>execute({...c.action,choice:c.choice}),'pj-primary'));
        else if(c.index<c.lines.length-1)actions.append(button('繼續',()=>{c.index++;render();}));
        else if(c.action.type==='accept')v.route.choices.forEach(([label],i)=>actions.append(button(label,()=>{c.choice=i;render();})));
        else actions.append(button(c.action.type==='claim'?'回報並領取紀念物':v.route.steps[c.action.step]?.confirmLabel||'記下線索並保存',()=>execute(c.action),'pj-primary'));
        actions.append(button('暫別，稍後再談',()=>{conversation=null;render();}));page.append(actions);
    }
    function execute(action){if(busy||!allowed())return;const current=actionFor(action.npcId);if(!nearby(action.npcId,action.mapId)||!current||current.type!==action.type||current.chapterId!==action.chapterId||current.step!==action.step||current.mapId!==action.mapId){conversation=null;render();notify('人物位置或任務狀態已改變，請重新交談。');return;}
        root.PixelWorld.capturePosition();const before=JSON.stringify(gameState);busy=true;let message;
        try{if(!S.apply(gameState,action))throw Error('目標狀態已改變，請重新交談。');if(action.type==='claim'&&!S.grantReward(gameState,action.chapterId,createStarterPackConsumable))throw Error('行囊空間不足，章節與完整報酬仍待回報；請整理後重試。');root.PixelActivity?.because({accept:'接下主線任務',claim:'完成主線章節'}[action.type]||'主線有新進展');if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('存檔失敗，進度、紀念物與報酬已還原，可以重試。');conversation=null;message=action.type==='claim'?'本章已完成，紀念物已收入見聞錄。報酬：'+S.rewardText(S.view(gameState,action.chapterId).route.reward):'任務進度已保存。';if(action.type==='claim'||action.type==='accept')root.playSound?.(action.type==='claim'?'quest_complete':'ui_confirm');}
        catch(e){gameState=JSON.parse(before);message=e.message;}
        finally{busy=false;render();notify(message);}
    }
    function victory(record){const v=S.view(gameState);if(!v)return false;return S.apply(gameState,{type:'victory',chapterId:v.route.chapterId,regionId:record.regionId,challenge:record.challenge});}
    function handleKey(e){if(e.altKey||e.ctrlKey||e.metaKey)return;const step={ArrowUp:-1,ArrowDown:1,ArrowLeft:-1,ArrowRight:1}[e.key],group=document.activeElement?.closest('.pst-dialogue-actions,.pst-footer,.pst-chapters');if(!step||!group)return;const list=[...group.querySelectorAll('button:enabled')],i=list.indexOf(document.activeElement);e.preventDefault();list[(i+step+list.length)%list.length]?.focus();}
    root.PixelStory={reset,selectChapter,render,offer,openNPC,victory,refreshTracker,handleKey,ambientLines};
})(window);
