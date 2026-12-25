(function(root){
    'use strict';
    const types={weapon:'武器',armor:'防具',accessory:'飾品',one_hand:'單手武器',two_hand:'雙手武器',shield:'盾牌',earring:'耳環'};
    const pools={weapon:['weapon','one_hand','two_hand'],armor:['armor','shield'],accessory:['accessory','earring']};
    const poolNames={weapon:'不限手別',armor:'防具隨機',accessory:'飾品隨機'};
    let host,notify,page='curios',type='weapon',pending=null,receipt=null,busy=false,filter='all',selected=null,revealPending=false;
    const clone=value=>JSON.parse(JSON.stringify(value));
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    function button(text,action,cls=''){const n=el('button',cls,text);n.type='button';n.onclick=e=>{if(!busy&&e.detail<2){notify?.('');action();}};return n;}
    function focus(selector){host.querySelector(selector)?.focus({preventScroll:true});}
    function reset(next='curios'){page=next;type='weapon';pending=null;receipt=null;revealPending=false;filter='all';selected=REINCARNATION_SET.items[0].setPiece;}
    function symbol(index){const n=el('span','pcu-symbol');n.setAttribute('aria-hidden','true');const img=el('img');img.alt='';img.src='assets/gambler/gambler-symbols-atlas.webp';img.style.left=`-${index%4*100}%`;img.style.top=`-${Math.floor(index/4)*100}%`;n.append(img);return n;}
    function equipmentArt(item){return root.PixelUIArt.icon(root.PixelUIArt.itemPath(item),'器');}
    function caption(parent,small,title,description){parent.append(el('small','pcu-kicker',small),el('h3','',title),el('p','',description));}
    function render(container=host,feedback=notify){host=container;notify=feedback;host.replaceChildren();host.classList.add('pcu-curios');if(page==='sets'){sets();return;}if(receipt){result();return;}if(root.PixelLife.curiosAccess()){pending=null;whereabouts();return;}gamble();}
    const fingerprint=()=>JSON.stringify({curiosDay:root.PixelLife.curiosVisit().day,gambler:gameState.gambler,shards:gameState.player.shards,inventory:gameState.inventory,equipment:gameState.player.equipment,class:gameState.player.class,level:gameState.player.level,realm:gameState.player.cultivation?.realm,region:gameState.region,maxInventory:gameState.maxInventory,auto:gameState.autoEquipment});
    function blocked(){const away=root.PixelLife.curiosAccess();if(away)return away;if(gamblerRollInProgress)return '目前仍有抽取在結算';if(gameState.inventory.length>=gameState.maxInventory)return '行囊已滿，請先整理';const q=getGamblerQuote();return gameState.player.shards<q.price?'裝備碎片不足':'';}
    function whereabouts(){
        const visit=root.PixelLife.curiosVisit(),heading=el('header','pcu-set-heading');
        caption(heading,'雲遊行蹤 / 今日公告',`奇物商人在${visit.name}`,`${root.PixelCountdown.until(root.PixelCountdown.nextDay())}啟程，前往另一處地圖；在那之前都會留在此地。`);
        const note=el('section','pcu-order');note.append(el('p','','請前往公告地圖並走到商人身邊，交談後可從武器、防具、飾品三類抽取。尚未解鎖的區域仍須符合原本進入條件。'),button('返回地圖',()=>root.PixelJourney.close(),'pj-primary'));host.append(heading,note);
    }
    function counter(group){
        const panel=el('section','pcu-counter'),choices=el('div','pcu-pools');
        choices.setAttribute('aria-label','指定抽取範圍');
        for(const id of pools[group]){
            const b=button(poolNames[id]||types[id],()=>{type=id;render();focus('[data-pool="'+id+'"]');});
            b.dataset.pool=id;b.setAttribute('aria-pressed',String(type===id));choices.append(b);
        }
        const eq=gameState.player.equipment,wear=el('div','pcu-wear');
        const slots=type==='armor'?['head','chest','gloves','legs','feet']:type==='accessory'?['ring','necklace','earring']:
            type==='earring'?['earring']:type==='shield'?['offhand']:['weapon'];
        wear.append(el('small','','目前穿戴'));
        const equipped=[];
        for(const slot of slots){
            const item=slot==='offhand'?root.EquipmentHandSystem.getOffhandProjection(eq):eq[slot],row=el('span','pcu-slot');
            if(item){equipped.push(item);row.append(equipmentArt(item));}
            row.append(el('span','',item?item.name+' +'+(item.enhance||0):getEquipmentSlotLabel(slot==='offhand'?'shield':slot)+'空位'));
            wear.append(row);
        }
        panel.append(choices,wear);
        if(equipped.length){
            const compare=el('details','pcu-compare');
            compare.append(el('summary','','查看目前裝備屬性'));
            for(const item of equipped){
                compare.append(el('strong','',item.name+' +'+(item.enhance||0)));
                stats(compare,item);
            }
            panel.append(compare);
        }
        if(type==='two_hand'||type==='shield'&&root.EquipmentHandSystem.isTwoHanded(eq.weapon))
            panel.append(el('small','','雙手武器佔用主副手，無法同時裝備盾牌。'));
        host.append(panel);
    }
    function gamble(){
        root.PixelAudio?.preloadDraw?.();
        const hero=el('header','pcu-hero');caption(hero,root.PixelLife.curiosVisit().name+' / 奇物商人','問玉齋','選定種類，開封鑑寶。');host.append(hero);
        const q=getGamblerQuote(),wallet=el('div','pcu-wallet');wallet.append(symbol(10),el('strong','',`裝備碎片 ${gameState.player.shards}`),el('span','',q.isFree?'免費機會可用':`${root.PixelCountdown.until(Date.now()+q.remaining)}可免費一次`));host.append(wallet);
        const group=Object.keys(pools).find(key=>pools[key].includes(type));
        const picks=el('div','pcu-types');picks.setAttribute('aria-label','選擇抽取類型');for(const id of Object.keys(pools)){const n=button(types[id],()=>{type=id;render();focus('[data-curio-type="'+id+'"]');});n.dataset.curioType=id;n.setAttribute('aria-pressed',String(group===id));n.prepend(symbol({weapon:0,armor:1,accessory:2}[id]));picks.append(n);}host.append(picks);
        counter(group);
        const order=el('section','pcu-order');order.append(el('h4','',`${types[type]} · ${q.isFree?'本次免費':'200 裝備碎片'}`),el('p','','首次免費；使用後每 72 小時恢復一次，不累積次數。行囊必須有空位，取得裝備仍會套用自動整備規則。'));
        const reason=blocked();if(reason)order.append(el('p','pcu-warning',reason));
        else order.append(el('small','pcu-balance',`抽後剩餘 ${gameState.player.shards-q.price} 碎片 · 行囊空位 ${gameState.maxInventory-gameState.inventory.length}`));
        const start=button('核對抽取',prepare,'pj-primary');start.disabled=!!reason;order.append(start);host.append(order);
        const odds=el('details','pcu-odds');odds.append(el('summary','','查看原抽選機率與規則'));const table=el('table'),heading=el('tr');for(const name of ['最低品階','抽選機率','額外詞綴觸發'])heading.append(el('th','',name));const thead=el('thead');thead.append(heading);table.append(thead);const tbody=el('tbody');for(const [quality,weight]of Object.entries(qualityWeights)){const row=el('tr');row.append(el('th','',getEquipmentRarityLabel(quality)),el('td','',weight+'%'),el('td','',Math.round(affixChance[quality]*100)+'%'));tbody.append(row);}table.append(tbody);odds.append(table,el('p','','先抽最低品階，再按角色境界生成成品，因此表格不是成品的最終分布。額外詞綴觸發會依原流程再次生成詞綴；未觸發不代表成品完全沒有詞綴。'));host.append(odds);
        ledger();if(pending)confirmation();
    }
    function ledger(){const s=getGamblerState(),box=el('details','pcu-history');box.append(el('summary','',`鑑寶紀錄 · ${s.totalRolls} 次 · 已花費 ${s.totalFragmentsSpent} 裝備碎片`));const counts=el('dl','pcu-counts');for(const [key,value]of Object.entries(s.qualityCount||{})){const row=el('div');row.append(el('dt','',getEquipmentRarityLabel(key)),el('dd','',value));counts.append(row);}box.append(counts,el('p','',`額外詞綴觸發 ${s.affixCount} 次`));for(const [label,item]of [['上次獲得',s.lastRoll],[`最高品階紀錄（${getEquipmentRarityLabel('mythic')}以上）`,s.bestRoll]]){if(!item)continue;const row=el('div','pcu-record');row.append(equipmentArt(item),el('div'));row.lastChild.append(el('small','',label),el('strong','',item.name),el('span','',getEquipmentRarityLabel(item.rarity)));box.append(row);}host.append(box);}
    function prepare(){const reason=blocked();if(reason){render();notify(reason);return;}pending={type,slip:2,signature:fingerprint(),price:getGamblerQuote().price};render();focus('.pcu-confirm .pj-primary');}
    const seals=['金','木','水','火','土'];
    function confirmation(){
        host.querySelectorAll('button').forEach(n=>n.disabled=true);
        const box=el('section','pcu-confirm'),row=el('nav','pcu-selections');
        row.setAttribute('aria-label','選擇五行封箋');
        box.setAttribute('aria-label','奇物抽取確認');
        const price=pending.price===0?'使用一次免費機會':'支付 '+pending.price+' 裝備碎片';
        box.append(el('h4','','確認本次抽取'),el('p','',types[pending.type]+' × 1 · '+price+'。選籤只影響演出，確認後隨機抽取並保存。'));
        seals.forEach((seal,i)=>{
            const pick=button('',()=>{
                pending.slip=i;
                [...row.children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
            });
            pick.setAttribute('aria-pressed',String(i===pending.slip));
            pick.setAttribute('aria-label',seal+'籤');
            pick.style.setProperty('--index',i);
            pick.append(el('b','',seal),el('small','','問玉'));
            row.append(pick);
        });
        box.append(row,button('確認抽取',execute,'pj-primary'),button('取消',()=>{pending=null;render();focus('.pcu-order button');}));
        host.append(box);box.scrollIntoView({block:'nearest'});
    }
    function execute(){if(busy||!pending)return;const action=pending;pending=null;
        // A double tap must not let its second click skip the reveal that replaces this button.
        const guard=event=>{document.removeEventListener('click',guard,true);if(event.detail>1){event.preventDefault();event.stopImmediatePropagation();}};document.addEventListener('click',guard,true);if(root.PixelBattle?.active||isBattleInProgress){render();notify('戰鬥或結算期間不能抽取。');return;}if(action.signature!==fingerprint()||action.price!==getGamblerQuote().price){render();notify('持有量、抽取條件或免費機會已改變，請重新核對。');return;}const reason=blocked();if(reason){render();notify(reason);return;}
        const before=clone(gameState),save=root.saveGame;busy=true;try{root.saveGame=()=>{};const outcome=performGamble({type:action.type,immediate:true});if(!outcome?.ok)throw Error(outcome?.reason||'本次抽取未完成。');root.saveGame=save;if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('存檔失敗，本次碎片、免費機會、裝備與統計已還原。');const item=outcome.equipment;receipt={slip:action.slip,item:clone(item),price:action.price,hasAffix:outcome.hasAffix,disposition:Object.values(gameState.player.equipment).some(i=>i?.id===item.id)?'已自動穿戴':gameState.inventory.some(i=>i.id===item.id)?'已放入行囊':'已依自動整備處理',stones:(gameState.materials.enhanceStone||0)-(before.materials.enhanceStone||0),fragments:(gameState.materials.fragment||0)-(before.materials.fragment||0)};
            receipt.previous=before.player.equipment[item.type==='shield'?'offhand':item.type];
            revealPending=true;
        }catch(error){gameState=before;recalculateStats();updateUI();notify(error.message);}finally{root.saveGame=save;setGamblerRollLocked(false);busy=false;render();host.scrollTop=0;focus(receipt?'.pcu-skip-reveal:not([hidden]),.pcu-result-actions button':'.pcu-order button');}
    }
    function statText(text){const node=root.PixelReadability.stats(text);node.classList.add('pcu-stats');return node;}
    function stats(parent,item){const parsed=new DOMParser().parseFromString(formatItemStats(item,null),'text/html');parsed.querySelectorAll('br').forEach(n=>n.replaceWith('\n'));parent.append(statText(parsed.body.textContent));}
    // The appraisal is presentation only: the item is already saved before it starts.
    // CSS owns its finite lifetime, so closing the page never leaves a settlement timer.
    function revealStage(item,grade,animate){
        const stage=el('div','pcu-reveal-stage'+(animate?' is-revealing':''));
        stage.dataset.phase=animate?'drawing':'settled';
        stage.setAttribute('aria-hidden','true');stage.dataset.grade=grade.id;
        stage.dataset.tier=grade.rank<4?'plain':grade.rank<7?'fine':'rare';
        stage.style.setProperty('--pcu-grade',grade.color);
        stage.append(el('span','pcu-reveal-label','問玉齋 · 鑑器臺'),el('span','pcu-stage-inscription','一器一緣'),el('span','pcu-stage-rule'),el('span','pcu-ink-bloom'),el('span','pcu-reveal-frame'),el('span','pcu-reveal-echo'),el('span','pcu-reveal-shadow'));
        const engraving=el('div','pcu-reveal-engraving'),fan=el('div','pcu-reveal-fan');
        for(let i=0;i<8;i++){const mark=el('i');mark.style.setProperty('--pcu-angle',i*45+'deg');engraving.append(mark);}
        for(let i=0;i<6;i++){const leaf=el('i');leaf.style.setProperty('--pcu-angle',(i-2.5)*20+'deg');fan.append(leaf);}
        stage.append(engraving,fan);
        const draw=el('div','pcu-draw-orbit');
        for(let i=0;i<5;i++){
            const slip=el('span','pcu-draw-slip'+(i===receipt.slip?' is-chosen':''));slip.style.setProperty('--pcu-slip',i-2);
            for(let step=0;step<3;step++){
                const angle=i/5*Math.PI*2+step*Math.PI*.8;
                slip.style.setProperty('--pcu-x'+step,Math.sin(angle).toFixed(3));
                slip.style.setProperty('--pcu-y'+step,(Math.cos(angle)*24).toFixed(1)+'px');
                slip.style.setProperty('--pcu-scale'+step,(.78+(Math.cos(angle)+1)*.14).toFixed(3));
                slip.style.setProperty('--pcu-depth'+step,Math.round((Math.cos(angle)+1)*5));
            }
            slip.append(el('small','','問玉封箋'),el('b','',seals[i]),el('i',''),el('span','pcu-slip-number',['壹','貳','參','肆','伍'][i]));draw.append(slip);
        }
        stage.append(draw,el('span','pcu-draw-caption','封箋尋緣'),el('span','pcu-choice-caption',seals[receipt.slip]+'籤 · 開封'));
        if(animate){
            const circle=el('div','pcu-circle');
            for(let i=0;i<12;i++){
                const rune=el('i','',Array.from('乾坤震巽坎離艮兌日月星辰')[i]);
                rune.style.setProperty('--a',i*30+'deg');circle.append(rune);
            }
            stage.append(circle,el('div','pcu-flare'));
            if(grade.rank>=7)stage.append(el('div','pcu-dragon'),el('div','pcu-thunder'));
            const readout=el('div','pcu-insight'),set=root.PixelRegalia?.setName(item);
            readout.append(el('strong','',item.name));
            if(set){
                const crest=el('b','',set);
                crest.style.color=root.PixelRegalia.accent(item);readout.append(crest);
            }
            root.ItemCardUI.equipmentStats(item).forEach((stat,i)=>{
                const line=el('span','',stat.label+' '+stat.value);
                line.style.setProperty('--i',i);readout.append(line);
            });
            stage.append(readout);
        }
        const art=el('div','pcu-reveal-item');art.append(equipmentArt(item));stage.append(art);
        const motes=el('div','pcu-reveal-motes'),count=grade.rank<4?8:grade.rank<7?12:16;
        for(let i=0;i<count;i++){
            const mote=el('i','pcu-reveal-mote'),angle=i/count*Math.PI*2,distance=78+(i%3)*18;
            mote.style.setProperty('--pcu-x',Math.round(Math.cos(angle)*distance)+'px');
            mote.style.setProperty('--pcu-y',Math.round(Math.sin(angle)*distance*.75)+'px');
            mote.style.setProperty('--pcu-lag',(i%4)*35+'ms');motes.append(mote);
        }
        stage.append(motes,el('span','pcu-reveal-seal',grade.label),el('span','pcu-reveal-foot',grade.label+' · 器成'));
        stage.append(el('span','pcu-reveal-wrap pcu-wrap-left'),el('span','pcu-reveal-wrap pcu-wrap-right'),el('span','pcu-reveal-knot','鑑'));
        return stage;
    }
    function result(){
        const r=receipt,grade=root.EquipmentRaritySystem.getGrade(r.item.rarity),animating=revealPending&&!(root.PixelSettings?.reducedMotion()??root.matchMedia('(prefers-reduced-motion: reduce)').matches),box=el('section','pcu-result pcu-appraisal'+(animating?' is-appraising':''));
        revealPending=false;
        const heading=el('header','pcu-result-heading');caption(heading,'鑑寶收據 / 已保存',r.item.name,`${getEquipmentRarityLabel(r.item.rarity)} · ${getEquipmentSlotLabel(r.item.type,r.item)} · ${r.price?'支出 '+r.price+' 裝備碎片':'本次免費'}`);
        const body=el('div','pcu-result-body'),details=el('div','pcu-result-details');
        details.append(root.PixelReadability.rarity(grade.label,grade.id),el('strong','pcu-disposition',r.disposition));stats(details,r.item);
        if(r.previous){
            const comparison=el('details','pcu-compare');
            comparison.append(el('summary','','抽取前穿戴 · '+r.previous.name+' +'+(r.previous.enhance||0)));
            stats(comparison,r.previous);details.append(comparison);
        }
        if(r.stones||r.fragments)details.append(statText(`自動回收：強化石 +${r.stones}、材料碎片 +${r.fragments}`));
        const stage=revealStage(r.item,grade,animating);body.append(stage,details);
        const actions=el('div','pcu-result-actions');actions.append(button('返回奇物商人',()=>{receipt=null;render();host.scrollTop=0;focus('[data-pool="'+type+'"]');},'pj-primary'),button('整理裝備',()=>root.PixelJourney.open('character')));
        let armCompletion;
        if(animating){
            let finished=false;
            const finish=()=>{
                if(finished)return;finished=true;
                const restoreFocus=document.activeElement===skip;
                box.classList.remove('is-appraising');stage.classList.remove('is-revealing');stage.dataset.phase='settled';skip.hidden=true;
                if(box.isConnected){host.scrollTop=0;if(restoreFocus)focus('.pcu-result-actions button');}
            };
            const skip=button('跳過演出',()=>{root.PixelAudio?.stopDraw?.();finish();},'pcu-skip-reveal');
            // Paged layouts may re-parent the stage, which cancels and restarts its CSS animation; only a real end (or a detached stage) settles.
            const complete=event=>{if(event.target!==stage||event.animationName!=='pcu-appraisal-complete')return;if(event.type==='animationcancel'&&stage.isConnected)armCompletion?.();else {if(!stage.isConnected&&!finished)root.PixelAudio?.stopDraw?.();finish();}};
            stage.addEventListener('animationend',complete);stage.addEventListener('animationcancel',complete);
            armCompletion=()=>{
                const animation=stage.getAnimations().find(a=>a.animationName==='pcu-appraisal-complete');
                // Cancellation before the first painted frame need not emit animationcancel.
                if(animation)animation.finished.then(finish,()=>{if(!finished&&stage.isConnected)armCompletion();else finish();});else finish();
            };
            const cues=new Set();
            stage.addEventListener('animationstart',event=>{
                const cue={'pcu-draw-gather':'draw_shuffle','pcu-charge':'draw_charge','pcu-unseal':'draw_break',
                    'pcu-item-emerge':grade.rank>=7?'draw_rare':'draw_jade'}[event.animationName];
                if(!cue||cues.has(cue)||finished||!stage.isConnected)return;
                cues.add(cue);root.PixelAudio?.play(cue);
            });
            // Separate from the aria-hidden stage, so keyboard and touch can skip it.
            box.append(skip);
        }
        box.append(heading,body,actions);host.append(box);armCompletion?.();
    }
    function collected(item){return (gameState.iteration.reincarnationEquipment||[]).some(i=>i.setPiece===item.setPiece||i.catalogKey===item.catalogKey);}
    function worn(item){return Object.values(gameState.player.equipment).some(i=>i&&i.setName===REINCARNATION_SET.setName&&i.setPiece===item.setPiece);}
    function setArt(item){return equipmentArt({...item,isReincarnation:true,setName:REINCARNATION_SET.setName});}
    function sets(){
        const head=el('header','pcu-set-heading');caption(head,'青雲城 / 套裝收藏商','輪迴仙途收藏冊','收集記錄與目前持有分開呈現。名錄保留後，遺失或分解的部位也不能再次兌換。');host.append(head);
        const collection=REINCARNATION_SET.items,count=collection.filter(collected).length,meter=el('div','pcu-collection-count');meter.append(symbol(13),el('strong','',`${count} / ${collection.length} 部位已收集`),el('span','',`穿戴計數 ${countEquippedReincarnationSet()} · 輪迴碎片 ${gameState.iteration.reincarnationShards||0}`));host.append(meter);
        const filters=el('nav','pcu-set-filters');for(const [key,label]of [['all','全部'],['owned','已收集'],['missing','未收集'],['equipped','穿戴中']]){const b=button(label,()=>{filter=key;render();focus('[data-set-filter="'+key+'"]');});b.dataset.setFilter=key;b.setAttribute('aria-pressed',String(key===filter));filters.append(b);}host.append(filters);
        const grid=el('div','pcu-cabinet');for(const item of collection.filter(i=>filter==='all'||filter==='owned'&&collected(i)||filter==='missing'&&!collected(i)||filter==='equipped'&&worn(i))){const b=button('',()=>{selected=item.setPiece;render();focus('.pcu-piece-detail button');});b.dataset.setPiece=item.setPiece;b.setAttribute('aria-label',item.name);b.setAttribute('aria-pressed',String(selected===item.setPiece));b.append(setArt(item),el('strong','',item.name),el('small','',worn(item)?'穿戴中':collected(item)?'已收集':'未收集'));grid.append(b);}if(!grid.children.length)grid.append(el('p','','此分類尚無部位。'));host.append(grid);
        const item=collection.find(i=>i.setPiece===selected);if(item){const detail=el('section','pcu-piece-detail');detail.append(setArt(item),el('h4','',item.name),el('p','',`${getEquipmentSlotLabel(item.type,item)} · ${collected(item)?'已收集':'未收集'} · 套裝計數 ${item.setSlotValue||1}`));const actual=[...Object.values(gameState.player.equipment),...gameState.inventory].filter(i=>i&&i.setName===REINCARNATION_SET.setName&&i.setPiece===item.setPiece);detail.append(el('p','',`目前持有 ${actual.length} 件${worn(item)?'（包含穿戴中）':''}`));if(actual.length)stats(detail,actual[0]);else{const scale=1+gameState.player.level*.02;detail.append(statText(`等級基準：攻擊 ${Math.floor(item.baseAtk*scale)}、防禦 ${Math.floor(item.baseDef*scale)}、氣血 ${Math.floor(item.baseHp*scale)}。實際成品另按境界品階與詞條生成。`));}
            const exchange=button(collected(item)?'查看輪迴兌換貨單':'前往兌換 · 100 輪迴碎片',()=>{root.PixelJourney.open('shards');root.PixelShardMarket.reset('exchange');root.PixelJourney.refresh();});detail.append(exchange,button('整理穿戴裝備',()=>root.PixelJourney.open('character')));host.append(detail);}
        const effects=el('section','pcu-set-effects');effects.append(el('h4','','套裝效果'));const labels={atkPercent:'攻擊',armorPenBonus:'穿透',bossDmgBonus:'首領傷害',critBonus:'暴擊',critDmgBonus:'暴擊傷害'};for(const [count,effect]of Object.entries(SET_EFFECTS['輪迴仙途']||{})){const row=el('article');row.dataset.setCount=count;row.dataset.active=String(countEquippedReincarnationSet()>=Number(count));row.append(el('strong','',`${count} 件 · ${effect.name||''} · ${row.dataset.active==='true'?'已啟用':'未啟用'}`));const text=Object.entries(labels).filter(([key])=>effect[key]).map(([key,label])=>`${label} +${effect[key]}%`);if(effect.specialEffect)text.push(({dimension_shatter:'次元破碎：15% 真實傷害',ultimate_annihilation:'終極湮滅：首領 30% 最大氣血'})[effect.specialEffect]||effect.specialEffect);row.append(statText(text.join('、')));effects.append(row);}host.append(effects,el('p','pcu-help',`全套成就：100,000 靈石＋50 迭代點數，原流程自動結算一次。${gameState.achievements.includes('reincarnation_set_complete')?'已領取，這裡不重複發獎。':'尚未領取；收藏冊不另外結算。'}`));
    }
    function handleKey(e){if(e.altKey||e.ctrlKey||e.metaKey)return;const step={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];if(!step)return;const group=document.activeElement?.closest('.pcu-types,.pcu-pools,.pcu-confirm,.pcu-result,.pcu-cabinet,.pcu-set-filters,.pcu-piece-detail');if(!group)return;const nodes=[...group.querySelectorAll('button:enabled')].filter(n=>n.getClientRects().length&&getComputedStyle(n).visibility!=='hidden'),index=nodes.indexOf(document.activeElement);if(index<0)return;e.preventDefault();nodes[(index+step+nodes.length)%nodes.length]?.focus();}
    root.PixelCurios={reset,render,handleKey};
})(window);
