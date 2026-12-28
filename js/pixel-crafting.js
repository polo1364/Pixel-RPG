(function(root){
    'use strict';
    const captureSound=fn=>root.PixelAudio?root.PixelAudio.capture(fn):{value:fn(),sounds:[]};
    const labels={cultivation:'修為',breakthrough:'突破',combat:'戰鬥',marrow:'洗髓',utility:'輔助',weapon:'武器',defense:'防具',accessory:'飾品',artifact:'法寶',catalyst:'突破材料'};
    const materials={herb:'靈草',spirit_stone:'材料靈石',monster_core:'妖丹',rare_herb:'珍草',iron:'玄鐵',rare_metal:'精金'};
    const qualities={supreme:'極品',fine:'上品',good:'良品',common:'普通'};
    const failures={locked:'境界或區域尚未解鎖',recipe_locked:'尚未取得配方',profession_level:'專業等級不足',ap:'體力不足',materials:'材料不足',missing:'找不到配方'};
    let host,notify,kind='alchemy',selected=null,category='all',tier='all',status='all',query='',detail=false,pending=null,receipt=null,busy=false,batch=1;
    const clone=v=>JSON.parse(JSON.stringify(v));
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined){if(['p','dd'].includes(tag)&&(!cls||cls==='pk-outcome'))root.PixelReadability.statsInto(n,text);else n.textContent=text;}return n;};
    function button(text,action,cls=''){const n=el('button',cls,text);n.type='button';n.onclick=e=>{if(!busy&&e.detail<2){notify?.('');action();}};return n;}
    const entries=()=>root.CultivationContent[kind+'Recipes'];
    const state=()=>root.CultivationExpandedUI.ensureState();
    const progress=()=>root.CultivationExpandedUI.getProgress();
    const art=r=>root.PixelUIArt.icon(r.image,r.name[0]);
    function focus(s){host.querySelector(s)?.focus({preventScroll:true});}
    function reset(next){batch=1;kind=next;selected=entries()[0].id;category=tier=status='all';query='';detail=false;pending=receipt=null;}
    function reason(r,s,resources=true,count=1){const gate=root.CultivationSystem.getUnlockStatus(r,progress());if(!gate.unlocked)return gate.reason;if(s[kind].level<r.professionLevel)return `需要${kind==='alchemy'?'丹道':'器道'}等級 ${r.professionLevel}`;if(!s[kind].unlocked.includes(r.id))return '尚未取得配方';if(resources&&s.ap<r.apCost*count)return '體力不足';if(resources&&Object.entries(r.materials).some(([id,n])=>(s[kind].materials[id]||0)<n*count))return '材料不足';return '';}
    const ingredients=r=>Object.entries(r.materials).filter(([,n])=>n>0);
    function batchPicker(r,s){
        const limits=ingredients(r).map(([id,n])=>(s[kind].materials[id]||0)/n);
        const capacity=reason(r,s,false)?0:Math.floor(Math.min(s.ap/r.apCost,...limits));
        const wrap=el('label','pk-batch','製作次數'),picker=el('select');
        picker.setAttribute('aria-label','製作次數');
        for(const count of [1,3,5])picker.append(new Option(count+' 次',count,false,count===batch));
        picker.onchange=()=>{
            batch=Number(picker.value);render();focus('.pk-batch select');
            requestAnimationFrame(()=>host.querySelector('.pk-batch select:focus')?.scrollIntoView({block:'nearest'}));
        };
        wrap.append(picker,el('span','','可製作 '+capacity+' 次'));
        return wrap;
    }
    function outcomeText(r){
        if(kind==='forging')return '成品收錄於器物收藏；再次打造會更新此器方的品質記錄。收藏器物不可穿戴，不提供能力加成。';
        if(r.result.type==='cultivation_exp')return `成功立即增加基礎 ${r.result.amount} 修為，並計入修煉加成；不放入行囊。需渡劫或心魔試煉時保留修為，可到修行境界頁確認後挑戰。`;
        if(r.result.type==='breakthrough_bonus')return '成功後增加突破加成，累計上限為 50%。';
        return '研製消耗材料與體力，取得丹道經驗；此丹方不產出可用丹藥或額外效果。';
    }
    function render(container=host,feedback=notify){host=container;notify=feedback;host.replaceChildren();host.classList.add('pk-crafting');host.dataset.kind=kind;host.dataset.detail=String(detail);const s=state();
        root.PixelAudio?.preloadKiln?.();
        const header=el('header','pk-heading');header.append(el('small','',kind==='alchemy'?'煉丹房 / 蘇青蘅':'煉器坊 / 陸鍛'),el('h3','',kind==='alchemy'?'碧月凝丹':'星火鑄器'),el('p','',`${kind==='alchemy'?'丹道':'器道'} ${s[kind].level} 級 · 累積經驗 ${s[kind].exp} · 體力 ${gameState.player.ap} / ${gameState.player.maxAp||100}`));host.append(header);
        if(receipt){renderReceipt();return;}
        const layout=el('div','pk-layout'),catalog=el('section','pk-catalog');filters(catalog);const list=el('div','pk-recipes');const visible=entries().filter(r=>(category==='all'||r.category===category)&&(tier==='all'||r.tier===Number(tier))&&(!query||r.name.includes(query))&&(status==='all'||status==='ready'&&!reason(r,s)||status==='locked'&&!!reason(r,s,false)));
        catalog.append(el('p','pk-count',`${visible.length} / ${entries().length} 張配方`));for(const r of visible){const b=button('',()=>{batch=1;selected=r.id;detail=true;render();focus('.pk-bench');});b.dataset.recipe=r.id;b.setAttribute('aria-pressed',String(selected===r.id));b.append(art(r),el('strong','',r.name),el('small','',`${labels[r.category]} · ${r.tier} 階`),el('span','',reason(r,s)||'可製作'));list.append(b);}if(!visible.length)list.append(el('p','','沒有符合條件的配方。'));catalog.append(list);layout.append(catalog);
        const bench=el('section','pk-bench');bench.tabIndex=-1;bench.append(button('返回配方目錄',()=>{detail=false;render();focus('[data-recipe="'+selected+'"]');},'pk-back'));const r=entries().find(e=>e.id===selected);bench.append(art(r),el('small','pk-seal',`${labels[r.category]} / ${r.tier} 階`),el('h3','',r.name),el('p','pk-source',r.source));
        const rule=el('div','pk-rule');rule.append(root.PixelReadability.statsInto(el('strong'),`成功率 ${Math.round(root.CultivationSystem.resolveCraftRoll(r,{rng:()=>1,successBonus:root.ClassTalentSystems?.craft(gameState)}).successRate*100)}%`),root.PixelReadability.statsInto(el('span'),`消耗體力 ${r.apCost*batch}${s.ap<r.apCost*batch?"（缺 "+(r.apCost*batch-s.ap)+"）":""}`),root.PixelReadability.statsInto(el('span'),`每次經驗：成功 +${10*r.tier} / 失敗 +${3*r.tier}`));bench.append(batchPicker(r,s),rule);
        const tray=el('dl','pk-materials');for(const [id,n] of ingredients(r)){
            const have=s[kind].materials[id]||0,need=n*batch,row=el('div');
            row.dataset.enough=String(have>=need);
            row.append(el('dt','',materials[id]||id),el('dd','',have+' / '+need));
            if(have<need)row.append(el('small','','缺 '+(need-have)));
            tray.append(row);
        }bench.append(tray,el('p','pk-outcome',outcomeText(r)));
        if(kind==='forging'){const record=s.artifacts[r.id];const box=el('div','pk-record'),quality=el('p');if(record)quality.append(root.PixelReadability.rarity(qualities[record.quality]||record.quality,record.quality),document.createTextNode(` · ${new Date(record.createdAt).toLocaleString('zh-TW')}`));else quality.textContent='尚未打造';box.append(el('strong','','此器方的成品記錄'),quality);const stats=Object.entries(r.result.baseStats||{}).filter(([,v])=>v).map(([k,v])=>`${{atk:'攻擊',def:'防禦',hp:'氣血'}[k]||k} ${v}`).join('、');if(stats)box.append(root.PixelReadability.statsInto(el('small'),`配方基礎數值：${stats}（目前未套用角色）`));bench.append(box);}
        const why=reason(r,s,true,batch);if(why)bench.append(el('p','pk-warning',why));const start=button(kind==='alchemy'?'核對煉製':'核對打造',prepare,'pj-primary pk-start');start.disabled=!!why;bench.append(start);
        const rules=el('details','pk-notes');rules.append(el('summary','','煉製規則與材料來源'),el('p','','成功後品質：極品 5%、上品 15%、良品 35%、普通 45%。失敗仍消耗全部材料，體力退還一半。'),el('p','','材料可由戰鬥掉落及百煉材料箱取得。丹房與鍛爐各自保存材料；材料靈石與購物用靈石分開計算。'),el('p','','製作經驗僅累積，不會自動提升專業等級；品質不影響效果倍率。配方需符合境界、區域與專業等級。'));bench.append(rules);layout.append(bench);host.append(layout);if(pending)confirmation(r);
    }
    function filters(parent){const filters=el('div','pk-filters');for(const [key,label,values,current]of [['category','種類',[['all','全部種類'],...Object.keys(labels).filter(k=>entries().some(r=>r.category===k)).map(k=>[k,labels[k]])],category],['tier','品階',[['all','全部品階'],...[1,2,3,4,5].map(n=>[String(n),n+' 階'])],tier],['status','狀態',[['all','全部狀態'],['ready','可製作'],['locked','未解鎖']],status]]){const wrap=el('label','',label),select=el('select');select.setAttribute('aria-label',label);for(const[v,t]of values){const o=el('option','',t);o.value=v;select.append(o);}select.value=current;select.onchange=()=>{if(key==='category')category=select.value;if(key==='tier')tier=select.value;if(key==='status')status=select.value;render();focus('select[aria-label="'+label+'"]');};wrap.append(select);filters.append(wrap);}const search=el('input');search.type='search';search.placeholder='搜尋配方名稱';search.setAttribute('aria-label','搜尋配方名稱');search.value=query;search.oninput=()=>{query=search.value;render();focus('input');};filters.append(search);parent.append(filters);}
    // HP/AP recovery may continue in menus. Resource sufficiency is checked again at execution.
    const signature=()=>JSON.stringify({profession:gameState.player[kind],canonical:gameState.player.cultivationSystem?.[kind],artifacts:gameState.player.cultivationSystem?.artifacts,realm:progress().realm,region:progress().region,class:gameState.player.class});
    function prepare(){const r=entries().find(r=>r.id===selected),why=reason(r,state(),true,batch);if(why){render();notify(why);return;}pending={id:r.id,count:batch,signature:signature()};render();focus('.pk-confirm button');}
    function confirmation(r){host.querySelectorAll('button,input,select').forEach(n=>n.disabled=true);const box=el('section','pk-confirm');box.setAttribute('aria-label','製作確認');box.append(el('h4','',`確認${kind==='alchemy'?'煉製':'打造'} ${r.name}`),el('p','',`共 ${pending.count} 次 · ${pending.count*r.apCost} 體力 · ${ingredients(r).map(([id,n])=>materials[id]+" ×"+n*pending.count).join("、")}。逐次判定，失敗也會消耗，結果立即保存。${kind==="forging"&&pending.count>1?"只保留最後一次成功的品質。":""}`),el('p','',outcomeText(r)),button('確認製作',execute,'pj-primary'),button('取消',()=>{pending=null;render();focus('.pk-start');}));host.append(box);box.scrollIntoView({block:'nearest'});}
    function execute(){if(busy||!pending)return;const action=pending;pending=null;if(root.PixelBattle?.active||isBattleInProgress){render();notify('戰鬥或結算期間不能製作。');return;}const r=entries().find(r=>r.id===action.id),s=state();if(signature()!==action.signature){render();notify('材料、配方或角色條件已改變，請重新核對。');return;}const why=reason(r,s,true,action.count);if(why){render();notify(why);return;}const before=clone(gameState),save=root.saveGame;busy=true;
        try{
            root.saveGame=()=>{};
            const sound=captureSound(()=>{
                const rolls=[];
                for(let i=0;i<action.count;i++){
                    const result=root.CultivationExpandedUI.craftItem(kind,r.id,{native:true});
                    if(!result?.ok)throw Error(failures[result?.reason]||'製作未完成。');
                    rolls.push(result.roll);
                }
                root.saveGame=save;
                if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('存檔失敗，本次材料、體力、經驗與效果已還原。');
                return rolls;
            });
            const rolls=sound.value,wins=rolls.filter(x=>x.success);
            receipt={recipe:r,rolls,wins,exp:(wins.length*10+(rolls.length-wins.length)*3)*r.tier};
            root.PixelAudio?.release(sound,wins.length?'craft_success':'craft_fail');
        }
        catch(error){gameState=before;recalculateStats();updateUI();notify(error.message);}finally{root.saveGame=save;busy=false;render();host.scrollTop=0;focus(receipt?'.pk-receipt button':'.pk-start');}
    }
    function furnace(r,wins){
        const stage=el('div','pk-furnace'),supreme=wins.some(x=>x.quality==='supreme');
        stage.setAttribute('aria-hidden','true');
        stage.dataset.grade=supreme?'supreme':wins.length?'success':'fail';
        const cue=!wins.length?'fizzle':supreme?'supreme':kind==='alchemy'?'elixir':'relic';
        const reveal=()=>root.PixelAudio?.play('kiln_'+cue);
        if(wins.length)stage.append(art(r));
        if(receipt.shown)return stage;
        receipt.shown=true;
        if(root.PixelSettings?.reducedMotion()){reveal();return stage;}
        stage.classList.add('pk-lit');
        for(const [id] of ingredients(r))stage.append(el('i','',materials[id]));
        stage.append(el('b','pk-flare'));
        stage.querySelector('.pk-flare').addEventListener('animationstart',()=>{
            if(stage.isConnected)reveal();
        },{once:true});
        root.PixelAudio?.play(kind==='alchemy'?'kiln_brew':'kiln_fire');
        return stage;
    }
    function renderReceipt(){
        const {recipe:r,wins,rolls,exp}=receipt,count=rolls.length;
        const box=el('section','pk-receipt'),title=el('h3');
        const cost=el('p','','已消耗體力 '+r.apCost*count+'，'+ingredients(r).map(([id,n])=>materials[id]+' ×'+n*count).join('、')+'。');
        cost.classList.add('px-cost');
        box.append(furnace(r,wins),el('small','','製作結果 / 已保存'),title);
        if(count>1){
            title.textContent=r.name+' · 成功 '+wins.length+' / '+count;
            const row=el('div','pk-rolls');
            for(const roll of rolls)row.append(roll.success?root.PixelReadability.rarity(qualities[roll.quality],roll.quality):el('span','','未成'));
            box.append(row);
            if(wins.length&&kind==='forging')box.append(el('p','','收藏更新為最後成功的品質 · '+qualities[wins[wins.length-1].quality]));
        }else if(wins.length)title.append(document.createTextNode(r.name+' · '),root.PixelReadability.rarity(qualities[wins[0].quality],wins[0].quality));
        else title.textContent='爐火未成';
        box.append(cost,root.PixelReadability.statsInto(el('strong'),'專業經驗 +'+exp),el('p','',wins.length?outcomeText(r):'本次沒有成品，材料與體力已消耗。'),button('返回製作台',()=>{receipt=null;batch=1;render();focus('.pk-start');},'pj-primary'));
        host.append(box);
    }
    function handleKey(e){if(e.altKey||e.ctrlKey||e.metaKey)return;const step={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];if(!step)return;const group=document.activeElement?.closest('.pk-recipes,.pk-confirm');if(!group)return;const buttons=[...group.querySelectorAll('button:enabled')],i=buttons.indexOf(document.activeElement);if(i<0)return;e.preventDefault();buttons[(i+step+buttons.length)%buttons.length]?.focus();}
    root.PixelCrafting={reset,render,handleKey};
})(window);
