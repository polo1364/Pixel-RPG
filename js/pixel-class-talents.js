(function(root){
    'use strict';
    const trees = {attack:'攻擊', defense:'防禦', support:'輔助'};
    const focusId = 'attack-07', scholarId = 'support-11';
    const el = (tag, cls, text) => {
        const n = document.createElement(tag);
        if(cls)n.className=cls;
        if(text!==undefined)n.textContent=text;
        return n;
    };
    function image(src){
        const n=el('img'); n.alt=''; n.src=src; return n;
    }
    function button(text, action, cls, disabled=false){
        const n=el('button',cls,text);
        n.type='button'; n.disabled=disabled;
        n.onclick=e=>{if(e.detail<2)action();};
        return n;
    }
    const sum=ranks=>Object.values(ranks).reduce((a,b)=>a+b,0);
    const pos=n=>13+12.5*n.x;

    function open(host,notify,back){
        const api=root.ClassTalents;
        const nodes=api.getNodes(gameState), byId=new Map(nodes.map(n=>[n.id,n]));
        const panel=host.closest('dialog'), title=panel.querySelector('#pj-title');
        const art=root.PixelCharacterArt.get(gameState.player.class);
        const playerState=gameState;
        const state=()=>api.ensure(playerState);
        const fresh=()=>({ranks:{...state().ranks},focusSlot:state().focusSlot});
        let draft=fresh(), tree='attack', selected=nodes.find(n=>n.tree===tree), pending=null;
        let scroll=0, busy=false;
        const rank=n=>draft.ranks[n.id]||0;
        const invested=key=>nodes.filter(n=>n.tree===key).reduce((s,n)=>s+rank(n),0);
        const dirty=()=>sum(draft.ranks)!==sum(state().ranks)||draft.focusSlot!==state().focusSlot;
        const activeSlots=()=>api.skills(gameState).slice(0,3).map(id=>api.skill(id));
        const choices=n=>n.choiceGroup?nodes.filter(v=>v.choiceGroup===n.choiceGroup):[n];
        const currentTitle=title.textContent;
        title.textContent='職業天賦';
        host.dataset.kind='classTalents';
        host.scrollTop=0;

        function save(action){
            if(busy)return;
            if(gameState!==playerState){notify('角色已變更，請重新開啟職業天賦。');return;}
            busy=true;
            try{
                const result=action();
                if(result.ok){
                    draft=fresh();
                    pending=state().ranks[scholarId]&&!state().passiveId?'passive':null;
                }
                render();
                notify(result.reason||(result.ok?'職業天賦已保存。':'操作未完成。'));
            }finally{busy=false;}
        }
        function ask(message,action,label='確認'){
            pending={message,action,label};
            render();
        }
        function change(n,delta,slot){
            if(n.id===focusId&&delta>0&&slot===undefined&&(!rank(n)||activeSlots()[draft.focusSlot]?.type!=='active')){
                pending='focusAdd'; render(); return;
            }
            const test=api.check(gameState,slot===undefined?draft:{...draft,focusSlot:slot},n.id,delta);
            if(!test.ok){notify(test.reason);return;}
            const apply=()=>{draft=test.draft; selected=n; pending=null; render();};
            const removed=(test.removed||[]).filter(id=>id!==n.id);
            if(removed.length){
                const list=removed.map(id=>byId.get(id).name+' ×'+draft.ranks[id]).join('、');
                ask('將一併撤回草稿中的 '+list+'。點數會退回，是否繼續？',apply);
            }else apply();
        }
        function reset(){
            const saved=state(), after=api.preview(gameState,{ranks:{},focusSlot:null});
            const size=gameState.maxInventory-(saved.ranks['support-13']||0)*2;
            const fee=api.cost(gameState);
            ask('退還 '+sum(saved.ranks)+' 點，'+(fee?'花費 '+fee+' 靈石':'本次免費')+'。背包容量 '+gameState.maxInventory+' → '+size+'，氣血上限 '+gameState.player.maxHp+' → '+after.maxHp+'，不補血。精研和第四欄停用，原技能保留。',()=>{
                if(api.cost(gameState)!==fee){pending=null;render();notify('費用已改變，請重試。');return;}
                save(()=>api.reset(gameState));
            },'確認洗點');
        }
        function task(area){
            const cancel=()=>{pending=null;render();};
            if(pending==='passive'){
                area.append(el('strong','','第四欄 · 被動限定'));
                if(state().passiveId){
                    area.append(el('span','',root.SharedSkillSystem.getScaledSkill(state().passiveId,gameState.player.level).description));
                    const scrollItem=api.scroll(gameState);
                    area.append(button(scrollItem?'重抽被動':'缺少重置籙',()=>ask('消耗一張重置籙，隨機替換第四欄被動技能？',()=>save(()=>api.reroll(gameState)),'確認重抽'),'',!scrollItem||dirty()||!!api.blocked(gameState)));
                }else{
                    for(const id of state().passiveOffers){
                        const info=root.SharedSkillSystem.getScaledSkill(id,gameState.player.level);
                        area.append(button(info.description,()=>ask('第四欄選擇「'+info.name+'」？',()=>save(()=>api.choosePassive(gameState,id))),'ct-offer',dirty()||!!api.blocked(gameState)));
                    }
                }
            }else if(pending==='focusAdd'||pending==='focus'){
                area.append(el('strong','','技能精研 · 選擇主動技'));
                activeSlots().forEach((skill,i)=>{
                    if(skill?.type==='active')area.append(button('第 '+(i+1)+' 欄 · '+skill.name,()=>{
                        if(pending==='focusAdd')change(selected,1,i);
                        else {draft.focusSlot=i; cancel();}
                    }));
                });
            }else{
                area.append(el('span','',pending.message),button(pending.label,pending.action,'pj-primary'));
            }
            area.append(button('返回',cancel));
        }
        function info(n){
            const card=el('div','ct-card'), slots=activeSlots(), focus=n.id===focusId;
            let slot=draft.focusSlot;
            if(focus&&slots[slot]?.type!=='active')slot=slots.findIndex(s=>s?.type==='active');
            const add=api.check(gameState,focus?{...draft,focusSlot:slot}:draft,n.id,1);
            const saved=state().ranks[n.id]||0;
            let reason=api.blocked(gameState)||(focus&&slot<0?'前三欄未配置主動技':add.reason);
            const text=el('div','ct-copy');
            const effect=n.effect.replace(/，(?:介面須預告|細則見第 8\.1 節)$/,'');
            text.append(el('strong','',n.name+'  '+saved+(saved!==rank(n)?' → '+rank(n):'')+'/'+n.maxRank),el('span','',effect));
            if(n.tree==='attack'&&(n.key==='e'||api.attackBonus(draft.ranks)>0)){
                text.append(el('small','','攻擊樹第 51 點起，每點直接傷害 +1%（目前 +'+api.attackBonus(draft.ranks)+'%）'));
            }
            if(effect.includes('格擋')&&!(gameState.player.blockReduction>0))
                text.append(el('small','','目前格擋減傷為 0%，格擋不會減傷。可裝備盾牌提升。'));
            if(focus&&rank(n)){
                const current=slots[draft.focusSlot];
                text.append(el('span','',current?.type==='active'?'精研第 '+(draft.focusSlot+1)+' 欄 · '+current.name:'目標非主動技，精研暫停'));
            }
            if(reason)text.append(el('small','',rank(n)>saved&&rank(n)===n.maxRank?'草稿已滿階，確認後生效':reason));
            else if(add.ok){
                const before=api.preview(gameState,draft),after=api.preview(gameState,add.draft);
                const stats={atk:'攻擊',def:'防禦',maxHp:'氣血',speed:'速度',crit:'暴擊',critDmg:'暴傷',armorPen:'穿甲',bossDmg:'魔尊傷害',dmgRed:'減傷',blockChance:'格擋',ignoreDefense:'無視防禦',expBonus:'歷練',goldBonus:'靈石',comboRate:'連擊',accuracy:'命中',eliteDmg:'精英傷害',dropBonus:'掉落',debuffResistance:'減益抗性',dotDamageReduction:'持續傷害減免'};
                const changes=Object.keys(stats).filter(k=>Number.isFinite(before[k])&&before[k]!==after[k]).map(k=>stats[k]+' '+Number(before[k].toFixed(2))+' → '+Number(after[k].toFixed(2)));
                if(changes.length)text.append(el('small','','再加 1 階：'+changes.join('、')));
                else if(/^(attack-(01|03|04|05|06|08|10|12|14)|defense-(01|02|03|06|08|10)|support-0[1235])$/.test(n.id))
                    text.append(el('small','','目前數值不變（已達上限或取整）'));
            }
            const controls=el('div','ct-controls');
            if(focus&&rank(n)&&slot>=0&&slots[draft.focusSlot]?.type!=='active')controls.append(button('改選',()=>{pending='focus';render();},'',!!api.blocked(gameState)));
            const minus=button('−',()=>change(n,-1),'ct-minus',rank(n)<=saved||!!api.blocked(gameState));
            const plus=button('+',()=>change(n,1),'ct-plus',!add.ok||!!reason);
            minus.setAttribute('aria-label','撤回一階'+n.name);
            plus.setAttribute('aria-label','投入一階'+n.name);
            controls.append(minus,plus);
            card.append(image(n.icon),text,controls);
            return card;
        }
        function branch(key){
            const list=nodes.filter(n=>n.tree===key);
            const branch=el('section','ct-branch');
            branch.dataset.tree=key;
            if(tree===key)branch.classList.add('ct-current');
            const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
            svg.setAttribute('viewBox','0 0 100 1100');svg.setAttribute('preserveAspectRatio','none');
            svg.setAttribute('aria-hidden','true');
            branch.append(svg);
            for(let i=1;i<=11;i++){
                const row=el('span','ct-index',i===11?'終':i);
                row.style.top=(i-.5)/11*100+'%'; branch.append(row);
            }
            for(const n of list){
                for(const id of n.parents){
                    const p=byId.get(id),path=document.createElementNS(svg.namespaceURI,'path');
                    const start=(p.row-1)*100+84,end=(n.row-1)*100+14;
                    const mid=(start+end)/2;
                    path.setAttribute('d','M'+pos(p)+' '+start+' C'+pos(p)+' '+mid+' '+pos(n)+' '+mid+' '+pos(n)+' '+end+' m-1.25 -4 l1.25 4 l1.25 -4');
                    if(rank(n)&&choices(p).some(rank))path.classList.add('ct-lit');
                    svg.append(path);
                }
                const node=button('',()=>{
                    tree=key;selected=n;render();
                    host.querySelector('.ct-scroll [aria-pressed=true]').focus({preventScroll:true});
                },'ct-node');
                node.dataset.node=n.id;
                node.style.top=(n.row-.5)/11*100+'%'; node.style.left=pos(n)+'%';
                node.setAttribute('aria-pressed',String(n===selected));
                node.setAttribute('aria-label',n.name+' '+rank(n)+'/'+n.maxRank);
                if(rank(n)!==(state().ranks[n.id]||0))node.classList.add('ct-draft');
                else if(rank(n)===n.maxRank)node.classList.add('ct-full');
                else if(!rank(n)){
                    const reason=api.check(gameState,draft,n.id,1).reason;
                    if(reason&&reason!=='可用點數不足')node.classList.add('ct-locked');
                }
                node.append(image(n.icon),el('b','',rank(n)+'/'+n.maxRank),el('span','',n.name));
                if(n.choiceGroup){
                    const pair=choices(n);
                    if(n===pair[0]){
                        const pairBox=el('div','ct-pair','或');
                        pairBox.style.top=node.style.top;
                        pairBox.style.left=(pos(pair[0])+pos(pair[1]))/2+'%';
                        pairBox.style.width=(Math.abs(pos(pair[1])-pos(pair[0]))+22)+'%';
                        branch.append(pairBox);
                    }
                }
                branch.append(node);
            }
            return branch;
        }
        function render(){
            notify('');
            const old=host.querySelector('.ct-scroll');
            if(old)scroll=old.scrollTop;
            host.replaceChildren();
            const saved=state(), lock=api.blocked(gameState), head=el('div','ct-head');
            head.append(image(art.portrait),el('strong','',art.name+'  Lv.'+gameState.player.level),
                button('天賦命盤',()=>{title.textContent=currentTitle;back();}),
                el('strong','ct-remain','剩餘 '+(saved.peakLevel-sum(draft.ranks))+' / '+saved.peakLevel));
            const tabs=el('div','ct-tabs'), scroller=el('div','ct-scroll');
            for(const [key,name] of Object.entries(trees)){
                const tab=button('',()=>{tree=key;selected=nodes.find(n=>n.tree===key);render();host.querySelector('.ct-scroll').scrollTop=0;});
                tab.dataset.tree=key;
                tab.setAttribute('aria-current',tree===key?'page':'false');
                tab.append(el('strong','',name),el('span','',api.routeName(gameState,key)),el('b','',invested(key)+' 點'));
                tabs.append(tab);scroller.append(branch(key));
            }
            const area=el('div','ct-area');
            if(pending)task(area);else choices(selected).forEach(n=>area.append(info(n)));
            const footer=el('div','ct-actions');
            const block=api.resetBlock(gameState);
            if(saved.ranks[scholarId])footer.append(button('第四欄',()=>{pending='passive';render();},'',!!pending||dirty()));
            const fee=api.cost(gameState);
            const respec=button('洗點',()=>block?notify(block):reset(),'',!!pending||dirty()||!!lock);
            respec.title=block||(fee?'花費 '+fee+' 靈石':'首次免費');
            footer.append(respec,
                button('取消草稿',()=>{draft=fresh();render();},'',!!pending||!dirty()),
                button('確認配點',()=>save(()=>api.commit(gameState,draft)),'pj-primary',!!pending||!!lock||!dirty()));
            host.append(head,tabs,scroller,area,footer);
            head.inert=tabs.inert=scroller.inert=!!pending;
            scroller.scrollTop=scroll;
            if(lock||saved.notice){notify(lock||saved.notice);if(!lock)api.acknowledge(gameState);}
            // The comparison pane or a save notice can reduce the visible tree height.
            requestAnimationFrame(()=>{
                if(!scroller.isConnected)return;
                const active=scroller.querySelector('[aria-pressed=true]');
                const bottom=active.getBoundingClientRect().bottom-scroller.getBoundingClientRect().bottom;
                if(bottom>0)scroller.scrollTop+=bottom+5;
            });
        }
        render();
    }
    root.PixelClassTalents={open};
})(window);
