(function(root){
    'use strict';
    let host,notify,filter='all',busy=false,pending=null,ready=false,timer;
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    function button(text,action,cls=''){const b=el('button',cls,text);b.type='button';b.onclick=e=>{if(!busy&&e.detail<2)action();};return b;}
    const live=()=>root.PixelJourney?.active&&document.getElementById('pj-panel')?.dataset.screen==='daily';
    const currentDay=()=>gameState.dailyQuests&&new Date(gameState.dailyQuests.lastReset).setHours(0,0,0,0)>=new Date().setHours(0,0,0,0);
    const rewards=r=>[r.gold&&`靈石 ${r.gold}`,r.shards&&`碎片 ${r.shards}`,r.exp&&`歷練 ${r.exp}`].filter(Boolean).join(' · ');
    function rewardImages(reward){const row=el('div','pq-rewards pu-resources');for(const [key,label]of [['gold','靈石'],['shards','碎片'],['exp','歷練']]){if(!reward[key])continue;const entry=el('span','pu-resource');entry.append(key==='exp'?root.PixelUIArt.atlas('daily-quest',3,'歷'):root.PixelUIArt.icon(root.PixelUIArt.resourcePath(key),label),el('span','',`${label} ${reward[key]}`));row.append(entry);}return row;}
    function reset(){filter='all';pending=null;ready=false;clearTimeout(timer);}
    // Original commands may save more than once (level-up, titles, milestones).
    // Commit the entire operation once, or restore its full in-memory snapshot.
    function transaction(action){if(busy||root.PixelBattle?.active||isBattleInProgress)return {ok:false,message:'戰鬥或結算中無法操作委託。'};
        const before=JSON.parse(JSON.stringify(gameState)),save=root.saveGame;busy=true;
        try{root.saveGame=()=>{};const perform=()=>{action();root.saveGame=save;if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('存檔失敗，已還原委託與資源。請重試或匯出備份。');};const sound=root.PixelAudio?root.PixelAudio.capture(perform):{value:perform()};root.PixelAudio?.release(sound);return {ok:true,message:'委託記錄已保存。'};}
        catch(error){gameState=before;recalculateStats();updateUI();return {ok:false,message:error.message};}
        finally{root.saveGame=save;busy=false;}
    }
    function prepare(){const d=gameState.dailyQuests,owed=d&&((d.completed?.length>=3&&!d.rewardsClaimed?.three)||(d.completed?.length>=5&&!d.rewardsClaimed?.five));if(currentDay()&&d.quests?.length&&d.refreshCount!==undefined&&!owed)return {ok:true};
        return transaction(()=>{checkDailyQuestReset();const daily=gameState.dailyQuests;if(!daily.quests?.length)daily.quests=generateDailyQuests();if(daily.refreshCount===undefined)daily.refreshCount=3;checkQuestMilestones();});
    }
    function schedule(){clearTimeout(timer);const midnight=new Date();midnight.setDate(midnight.getDate()+1);midnight.setHours(0,0,0,0);timer=setTimeout(()=>{if(live()){pending=null;ready=false;render();notify('新的一天，委託已重新核對。');}},Math.max(50,midnight.getTime()-Date.now()+25));}
    function render(container=host,feedback=notify){host=container;notify=feedback;host.replaceChildren();host.classList.add('pq-board');
        if(!ready||!currentDay()){pending=null;const result=prepare();ready=result.ok;if(!ready){host.append(el('h3','','委託記錄尚未保存'),el('p','',result.message),button('重新讀取委託',()=>render(),'pj-primary'));return;}}
        schedule();const d=gameState.dailyQuests,head=el('header','pq-heading'),title=el('div');title.append(el('small','','行旅公榜 / 每日五件'),el('h3','','今日委託'));const date=new Date(d.lastReset);head.append(root.PixelUIArt.hero('daily-quests'),title,el('p','',`${date.getMonth()+1} 月 ${date.getDate()} 日\n每日午夜更新`));host.append(head);
        const summary=el('section','pq-ledger');summary.append(el('strong','',`今日交付 ${d.completed.length} / 5`),el('span','',`可更新 ${d.refreshCount} / 3 次`),el('span','',`累計交付 ${d.totalCompleted||0} 件`));const stamps=el('div','pq-stamps');for(let i=0;i<5;i++)stamps.append(el('span',i<d.completed.length?'is-done':'',i<d.completed.length?'結':'待'));summary.append(stamps);host.append(summary);
        const bonus=el('details','pq-bonus');bonus.open=innerWidth>700&&innerHeight>520;bonus.append(el('summary','','每日加賞 · 交付三件／五件'));
        const milestones=el('div','pq-milestones');for(const [key,count,reward]of [['three',3,{gold:200,shards:3}],['five',5,{gold:500,shards:10,exp:500}]]){const line=el('div',d.rewardsClaimed[key]?'is-done':'');line.append(el('strong','',`交付 ${count} 件`),rewardImages(reward),el('small','',d.rewardsClaimed[key]?'已自動領取':'達成時自動領取'));milestones.append(line);}bonus.append(milestones);host.append(bonus);
        const nav=el('nav','pq-filters');nav.setAttribute('aria-label','委託狀態');for(const [key,label]of Object.entries({all:'全部',open:'待接取',active:'進行中',reward:'可領獎',done:'已交付'})){const b=button(label,()=>{filter=key;pending=null;render();host.querySelector('.pq-filters [aria-current]')?.focus();});if(key===filter)b.setAttribute('aria-current','page');nav.append(b);}host.append(nav);
        const list=el('section','pq-notices');list.setAttribute('aria-label','每日委託列表');let shown=0;
        for(const [index,q]of d.quests.entries()){const done=d.completed.includes(q.id),state=done?'done':!q.accepted?'open':q.progress>=q.target?'reward':'active';if(filter!=='all'&&filter!==state)continue;shown++;
            const card=el('article','pq-notice '+(done?'is-done':''));card.dataset.quest=q.id;const header=el('header'),copy=el('div');copy.append(el('small','',`第 ${index+1} 號 · ${getDifficultyText(q.difficulty)}`),el('h4','',q.name));header.append(root.PixelUIArt.questBadge(q),copy,el('span','pq-seal',{done:'已交付',open:'待接取',reward:'可領獎',active:'進行中'}[state]));card.append(header,el('p','pq-objective',q.desc));
            if(q.type==='feed_pet')card.append(el('small','pq-help','靈獸獲得經驗時累計；可攜帶靈獸參與戰鬥。'));
            if(q.type==='endless_floors')card.append(el('small','pq-help','可從行旅選單 → 探索挑戰 → 無盡塔推進；未接取的委託可使用今日次數更新。'));
            const progress=el('progress');progress.max=q.target;progress.value=q.progress||0;progress.setAttribute('aria-label',q.name+'進度');card.append(progress,el('small','pq-progress',`${q.progress||0} / ${q.target}${!q.accepted&&!done?' · 接取前進度仍保留':''}`),rewardImages(q.rewards));
            const actions=el('div','pq-actions'),reason=getQuestRequirement(q);if(reason&&!done)card.append(el('small','pq-locked',reason));
            if(state==='open'){const accept=button('接取委託',()=>act('accept',q.id,d.lastReset),'pj-primary');accept.disabled=!!reason;actions.append(accept);const refresh=button('更新委託',()=>confirm('refresh',q.id,d.lastReset));refresh.disabled=d.refreshCount<=0;actions.append(refresh);}
            else if(state==='reward')actions.append(button('領取報酬',()=>confirm('claim',q.id,d.lastReset),'pj-primary'));
            else actions.append(el('span','',done?'報酬已存入行囊':'達成目標後回此交付'));
            card.append(actions);list.append(card);
        }
        if(!shown)list.append(el('p','pq-empty','目前沒有此狀態的委託。'));host.append(list,el('p','pq-footnote','未接取的委託可更新；接取後保留至當日結束。更新依原任務池抽選，可能抽到同一件。'));
        if(pending)confirmation();
    }
    function confirm(kind,id,day){pending={kind,id,day};render();host.querySelector('.pq-confirm button')?.focus();}
    function confirmation(){const q=gameState.dailyQuests.quests.find(q=>q.id===pending.id);if(!q){pending=null;return;}const box=el('section','pq-confirm');box.setAttribute('aria-label','委託確認');box.append(el('h4','',pending.kind==='claim'?'交付委託':'更新這張委託？'),el('p','',pending.kind==='claim'?`${q.name}\n${rewards(q.rewards)}\n達成三件、五件時，額外報酬會一起入帳。`:'消耗 1 次今日更新次數，這張委託的進度將清除。'));
        const token={...pending};box.append(button(pending.kind==='claim'?'確認領取':'確認更新',()=>act(token.kind,token.id,token.day),'pj-primary'),button('取消',()=>{pending=null;render();host.querySelector('.pq-filters [aria-current]')?.focus();}));host.querySelectorAll('button').forEach(b=>b.disabled=true);host.append(box);box.scrollIntoView({block:'nearest'});
    }
    function act(kind,id,day){if(!currentDay()||gameState.dailyQuests.lastReset!==day){pending=null;ready=false;render();notify('委託已跨日更新，請重新選擇。');return;}
        const result=transaction(()=>{const d=gameState.dailyQuests,q=d.quests.find(q=>q.id===id);if(!q||d.completed.includes(id))throw Error('這件委託已交付或已更新。');
            if(kind==='accept'){if(q.accepted||!canCompleteQuest(q))throw Error('目前無法接取此委託。');acceptQuest(id);}
            else if(kind==='refresh'){if(q.accepted||d.refreshCount<=0)throw Error('沒有可用更新次數，或此委託已接取。');refreshQuest(id);}
            else{if(!q.accepted||q.progress<q.target)throw Error('請先接取並達成委託目標。');claimQuestReward(id);}
        });pending=null;render();notify(result.ok?{accept:'已接取委託並保存。',refresh:'委託已更新並保存。',claim:'報酬已領取並保存。'}[kind]:result.message);host.querySelector('.pq-filters [aria-current]')?.focus();
    }
    function handleKey(event){const step={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[event.key];if(!step||event.altKey||event.ctrlKey||event.metaKey)return;const group=document.activeElement?.closest('.pq-filters,.pq-notices,.pq-confirm');if(!group)return;const items=[...group.querySelectorAll('button:enabled')],i=items.indexOf(document.activeElement);if(i<0)return;event.preventDefault();items[(i+step+items.length)%items.length]?.focus();}
    root.addEventListener('focus',()=>{if(live()&&!currentDay()){ready=false;pending=null;render();}});
    root.PixelDaily={reset,render,handleKey};
})(window);
