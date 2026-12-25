(function(root){
    'use strict';
    const pages={overview:'碎片帳冊',vault:'神秘商店',equipment:'裝備貨架',recovery:'回復補給',buff:'增益靈丹',exp:'歷練書',special:'珍品貨單',cards:'卡牌兌換',exchange:'輪迴兌換'};
    const clone=v=>JSON.parse(JSON.stringify(v));
    let host,notify,page='overview',grade='common',query='',pending=null,receipt=null,busy=false;
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    function button(text,action,cls=''){const b=el('button',cls,text);b.type='button';b.onclick=e=>{if(!busy&&e.detail<2){notify?.('');action();}};return b;}
    function focus(selector){const n=host.querySelector(selector);n?.focus({preventScroll:true});if(n?.closest('.ps-tabs'))n.scrollIntoView({block:'nearest',inline:'nearest'});}
    function reset(start='overview'){page=Object.hasOwn(pages,start)?start:'overview';grade=root.CultivationCardSystem.cardGrades[0].id;query='';pending=null;receipt=null;}
    function go(next){if(next==='vault'&&page!==next)root.PixelAudio?.play('trade_open');page=next;pending=null;receipt=null;render();host.scrollTop=0;focus('.ps-tabs [aria-current=page]');}
    function atlas(sheet,index){const frame=el('span','ps-art-atlas');frame.setAttribute('aria-hidden','true');const img=el('img');img.alt='';img.src=`assets/shops/${sheet}.webp`;img.style.left=`-${index%4*100}%`;img.style.top=`-${Math.floor(index/4)*100}%`;frame.append(img);return frame;}
    function art(offer){
        if(offer.kind==='cards')return root.PixelUIArt.icon(root.PixelUIArt.cardPath(offer.item),'卡','ps-card-art');
        if(offer.kind==='exchange')return root.PixelUIArt.icon(root.PixelUIArt.itemPath({...offer.item,setName:REINCARNATION_SET.setName,isReincarnation:true}),'裝');
        if(offer.kind==='equipment')return atlas('shop-collectibles',3+offer.index);
        if(offer.kind==='special')return offer.item.id==='bag_expand'?root.PixelUIArt.icon(root.PixelUIArt.itemPath({type:'bag_expand'}),'券'):atlas('shop-collectibles',offer.item.id==='set_box'?9:10);
        if(offer.kind==='buff')return atlas('shop-consumables-b',7+offer.index);
        if(offer.kind==='exp')return atlas('shop-collectibles',offer.index);
        return root.PixelUIArt.icon(root.PixelUIArt.itemPath({...offer.item,type:offer.item.type==='both'?'both_percent':offer.item.type}),'藥');
    }
    // The Taiwan day fixes the stock without consuming combat or loot randomness.
    const stockDay=()=>Math.floor((Date.now()+8*3600000)/86400000);
    function dailyStock(){
        const day=stockDay(),context=getPlayerEquipmentDropContext(),region=REGIONS[context.regionIndex];
        const pools=root.EquipmentHandSystem.REGIONAL_ITEMS[getRegionLootKey(region)];
        if(!pools)return [];
        const prices=getShardShopCatalog().equipment;
        let seed=Math.imul(day,0x9e3779b1);
        const rng=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
        return ['oneHand','twoHand','shields'].map((pool,i)=>{
            const category=['one_hand','two_hand','shield'][i],names=pools[pool];
            const pick=prices[1+i+Math.floor(rng()*3)];
            const loot={name:names[Math.floor(rng()*names.length)],category,type:i===2?'shield':'weapon',handedness:i===2?'off_hand':category};
            const item=createWeightedRegularEquipment(region,pick.rarity,rng,loot,context);
            item.handedness=loot.handedness;
            const desc=getEquipmentRarityLabel(item.rarity)+' · '+getEquipmentSlotLabel(item.type,item)+' · 今日限購 1 件';
            return {kind:'vault',day,id:'vault_'+pool,item,name:item.name,desc,price:pick.price,currency:'裝備碎片'};
        });
    }
    function statLines(item){
        const parsed=new DOMParser().parseFromString(formatItemStats(item,null),'text/html');
        parsed.querySelectorAll('br').forEach(n=>n.replaceWith('\n'));
        return parsed.body.textContent.split('\n').map(line=>line.trim()).filter(Boolean);
    }
    function fitting(item){
        const box=el('details','ps-fitting'),img=el('img');
        const equipped=item.type==='shield'?root.EquipmentHandSystem.getOffhandProjection(gameState.player.equipment):gameState.player.equipment.weapon;
        box.append(el('summary','','試穿與屬性比較'));
        img.alt='試穿 '+item.name;

        box.ontoggle=()=>{
            if(box.open&&!img.hasAttribute('src')){
                box.querySelector('summary').after(img);
                img.src=root.PixelCharacterArt.get(gameState.player.class).creationPortrait;
                root.PixelWardrobe.preview(img,gameState.player.class,item);
            }
        };
        for(const [label,gear] of [['今日珍品',item],['目前穿戴',equipped]]){
            if(!gear)continue;
            box.append(el('strong','',label+' · '+gear.name+' +'+(gear.enhance||0)),el('p','',statLines(gear).join(' · ')));
        }
        if(item.handedness==='two_hand'||item.type==='shield'&&root.EquipmentHandSystem.isTwoHanded(gameState.player.equipment.weapon))
            box.append(el('small','','雙手武器與盾牌不能同時裝備。'));
        return box;
    }
    function offers(){
        if(page==='vault')return dailyStock();
        if(page==='cards')return getCultivationCardTemplates().map(item=>({kind:'cards',id:item.id,item,name:item.name,price:getShardAmount(grade)*5,currency:`${getCardRarityLabel(grade)}卡牌碎片`,grade,desc:item.description})).filter(o=>!query||`${o.name} ${o.item.school} ${o.desc}`.includes(query));
        if(page==='exchange')return REINCARNATION_SET.items.map(item=>({kind:'exchange',id:item.setPiece,item,name:item.name,price:100,currency:'輪迴碎片',desc:`基礎攻擊 ${item.baseAtk} · 防禦 ${item.baseDef} · 氣血 ${item.baseHp}；成品依原等級、境界與詞條規則生成。`}));
        return (getShardShopCatalog()[page]||[]).map((item,index)=>({kind:page,id:item.id||String(index),index,item,name:page==='equipment'?getEquipmentRarityLabel(item.rarity)+'裝備':item.name,price:item.price,currency:'裝備碎片',desc:page==='equipment'?'隨機取得一件符合目前區域與境界的裝備。':item.desc}));
    }
    function balance(offer){return offer.kind==='cards'?(gameState.cards.shards[offer.grade]||0):offer.kind==='exchange'?(gameState.iteration.reincarnationShards||0):gameState.player.shards;}
    function boughtToday(offer){const entry=gameState.player.shopPurchases?.['special_'+offer.id];return entry&&new Date(entry.lastReset).setHours(0,0,0,0)>=new Date().setHours(0,0,0,0)?Math.max(0,Math.floor(Number(entry.count)||0)):0;}
    function owned(item){return (gameState.iteration.reincarnationEquipment||[]).some(i=>i.setPiece===item.setPiece||i.catalogKey===item.catalogKey);}
    function reason(offer){
        if(offer.kind==='vault'){
            if(offer.day!==stockDay())return '貨單已換日，請重新核對';
            if(gameState.player.shopPurchases?.[offer.id]===offer.day)return '今日已售罄';
            if(gameState.inventory.length>=gameState.maxInventory)return '行囊已滿';
        }
        if(offer.kind==='exchange'&&owned(offer.item))return '已收集';
        if(offer.kind==='cards'&&gameState.cards.collection.some(c=>c.id===offer.id&&c.rarity===offer.grade))return '已擁有此品階';
        if(offer.kind==='special'&&offer.item.limit&&boughtToday(offer)>=offer.item.limit)return '今日已售罄';
        if(balance(offer)<offer.price)return '碎片不足';
        return '';
    }
    // Passive recovery does not change prices or transaction eligibility.
    const signature=()=>{const {hp,ap,...player}=gameState.player;return JSON.stringify({player,inventory:gameState.inventory,maxInventory:gameState.maxInventory,autoEquipment:gameState.autoEquipment,cards:gameState.cards,iteration:gameState.iteration,region:gameState.region});};
    function render(container=host,feedback=notify){
        host=container;notify=feedback;host.replaceChildren();host.classList.add('ps-market');
        root.PixelAudio?.preloadTrades?.();
        if(page==='vault'){
            const hero=el('header','ps-vault');
            hero.append(el('small','','青雲商集 ／ 神秘商店'),el('h3','','月下秘藏'),el('p','',`${root.PixelCountdown.until(root.PixelCountdown.nextDay())}換上新貨`));
            host.append(hero);
        }else{
            const header=el('header','ps-heading');header.append(root.PixelUIArt.icon('assets/ui-icons/exchange.png','兌'),el('div'));header.lastChild.append(el('small','','青雲商集 / 碎片交易'),el('h3','','碎玉成珍'),el('p','','分清來處，按類兌換。各種碎片獨立記帳。'));host.append(header);
        }
        if(receipt){showReceipt();return;}
        const nav=el('nav','ps-tabs');nav.setAttribute('aria-label','碎片商集分類');for(const [key,label]of Object.entries(pages)){const b=button(label,()=>go(key));b.dataset.market=key;if(page===key)b.setAttribute('aria-current','page');nav.append(b);}host.append(nav);
        if(page==='overview'){overview();return;}
        const wallet=el('div','ps-wallet');wallet.append(el('strong','',page==='cards'?`${getCardRarityLabel(grade)}卡牌碎片 ${gameState.cards.shards[grade]||0}`:page==='exchange'?`輪迴碎片 ${gameState.iteration.reincarnationShards||0}`:`裝備碎片 ${gameState.player.shards}`),el('span','',`行囊 ${gameState.inventory.length} / ${gameState.maxInventory}`));host.append(wallet);
        if(['recovery','buff','exp'].includes(page))host.append(el('p','ps-warning','購買後立即生效，不會放入行囊。滿氣血／體力仍可購買，增益可疊加。'));
        if(['equipment','special','exchange','vault'].includes(page))host.append(el('p','ps-help','裝備入袋時會套用你的自動整備規則，可能立即穿戴或分解；無法容納時不扣款。'));
        if(page==='cards')cardFilters();
        if(page==='exchange')collection();
        const shelf=el('div','ps-shelf');for(const offer of offers()){
            const row=el('article','ps-offer');row.dataset.offer=offer.id;row.append(offer.kind==='vault'?root.PixelUIArt.icon(root.ItemCardUI.expandedEquipmentArtByName[offer.item.baseName]||root.PixelUIArt.itemPath(offer.item),'器'):art(offer));const copy=el('div','ps-copy');copy.append(el('h4','',offer.name),el('p','',offer.desc));if(offer.kind==='cards')copy.append(el('small','',`${getCardRarityLabel(grade)} · ${offer.item.school||offer.item.series} · ${offer.item.behavior||offer.item.type}`));
            if(offer.kind==='special'&&offer.item.limit)copy.append(el('small','',`每日 ${offer.item.limit} 次 · 今日已購 ${boughtToday(offer)} 次`));if(offer.kind==='exchange')copy.append(el('small','',owned(offer.item)?'名錄已收集，不能重複兌換':'名錄尚未收集'));
            if(offer.kind==='vault'){
                row.classList.add('ps-relic');
                row.style.setProperty('--quality',root.EquipmentRaritySystem.getGrade(offer.item.rarity).color);
                copy.append(el('p','ps-bonuses',statLines(offer.item).slice(0,3).join(' · ')),fitting(offer.item));
            }
            const trade=el('div','ps-trade'),blocked=reason(offer);trade.append(el('strong','',`${offer.price} ${offer.currency}`));const buy=button(blocked||'核對交易',()=>{pending={offer,signature:signature()};render();focus('.ps-confirm button');},'pj-primary');buy.disabled=!!blocked;trade.append(buy);row.append(copy,trade);shelf.append(row);
        }if(!shelf.children.length)shelf.append(el('p','','沒有符合的貨品。'));host.append(shelf);if(pending)confirmation();
    }
    function cardFilters(){const filters=el('div','ps-filters'),select=el('select');select.setAttribute('aria-label','卡牌品階');for(const g of root.CultivationCardSystem.cardGrades){const o=el('option','',g.label);o.value=g.id;o.selected=g.id===grade;select.append(o);}select.onchange=()=>{grade=select.value;render();focus('.ps-filters select');};const search=el('input');search.type='search';search.placeholder='搜尋卡名或流派';search.setAttribute('aria-label','搜尋兌換卡牌');search.value=query;search.onchange=()=>{query=search.value.trim();render();focus('.ps-filters input');};filters.append(select,search);host.append(filters);}
    function collection(){const box=el('details','ps-collection');box.append(el('summary','',`輪迴仙途名錄 · 已收集 ${REINCARNATION_SET.items.filter(owned).length} / ${REINCARNATION_SET.items.length} · 穿戴計數 ${countEquippedReincarnationSet()}`));const equipped=Object.values(gameState.player.equipment).filter(Boolean);for(const item of REINCARNATION_SET.items)box.append(el('p','',`${owned(item)?'已收集':'未收集'} · ${item.name}${equipped.some(e=>e.setName===REINCARNATION_SET.setName&&e.setPiece===item.setPiece)?' · 穿戴中':''}`));
        const labels={atkPercent:'攻擊%',armorPenBonus:'穿透%',bossDmgBonus:'首領傷害%',critBonus:'暴擊%',critDmgBonus:'暴傷%'};for(const [count,effect]of Object.entries(SET_EFFECTS['輪迴仙途']||{})){const parts=Object.entries(labels).filter(([key])=>effect[key]).map(([key,label])=>`${label} +${effect[key]}`);if(effect.specialEffect)parts.push(({dimension_shatter:'次元破碎（15% 真實傷害）',ultimate_annihilation:'終極湮滅（首領 30% 最大氣血）'})[effect.specialEffect]||effect.specialEffect);box.append(el('p','',`${count} 件 · ${countEquippedReincarnationSet()>=Number(count)?'已啟用':'未啟用'} · ${effect.name||''} ${parts.join('、')}`));}box.append(el('p','','集齊全套可領取一次成就獎勵：100,000 靈石、50 迭代點數。收藏記錄不代表裝備仍在行囊。'));host.append(box);
    }
    function overview(){const data=getShardOverviewData();const groups=[['通用與回收',[]],['養成碎片',[]],['特殊兌換',[]],['無盡庫（獨立持有）',[]]];
        const add=(group,key,name,amount,use,path,destination)=>groups[group][1].push({key,name,amount,use,path,destination});
        add(0,'equipment','裝備碎片',data.equipment,'碎片商店、強化與奇物交易','assets/items/equipment-fragment.webp','equipment');add(0,'material','材料碎片',gameState.materials.fragment||0,'自動／批量分解回收，與裝備碎片分開保存','assets/items/equipment-fragment.webp');
        add(1,'companion','旅伴碎片',data.companion,'旅伴行裝升級','assets/items/companion-shard.webp','companions');for(const [key,amount]of Object.entries({...gameState.cards.shards,...data.cards}))add(1,'card-'+key,getCardRarityLabel(key)+'卡牌碎片',amount,'同品階卡牌升級及兌換','assets/items/card-shard.webp','cards');
        for(const [key,name]of [['dragon','龍族'],['mecha','機關族'],['void','虛空族']])add(1,key,name+'碎片',data.pets[key],'靈獸進化與覺醒',`assets/items/${key}-shard.webp`,'pets');
        add(2,'reincarnation','輪迴碎片',data.reincarnation,'100 枚兌換一件輪迴仙途裝備','assets/items/reincarnation-shard.webp','exchange');for(const [key,name]of [['metal','金'],['wood','木'],['water','水'],['fire','火'],['earth','土']])add(2,key,name+'行精華',data.zodiac[key],'五行套裝兌換仍待秘境批次接入','assets/items/elemental-shard.webp');
        const labels={equipment:'裝備',card:'卡牌',companion:'旅伴',elemental:'元素',dragon:'龍族',mecha:'機關族',void:'虛空族',reincarnation:'輪迴'};for(const [key,amount]of Object.entries(data.typed))add(3,'typed-'+key,labels[key]+'碎片',amount,'獨立保存的碎片',key==='equipment'?'assets/items/equipment-fragment.webp':`assets/items/${({elemental:'elemental',card:'card',companion:'companion',dragon:'dragon',mecha:'mecha',void:'void',reincarnation:'reincarnation'})[key]}-shard.webp`);
        for(const [title,rows]of groups){const section=el('section','ps-ledger');section.append(el('h4','',title));for(const r of rows){const row=el('div','ps-resource');row.dataset.resource=r.key;const copy=el('div');copy.append(el('strong','',r.name),el('small','',r.use));const picture=root.PixelUIArt.icon(r.path,'碎');if(['metal','wood','water','fire','earth'].includes(r.key)){picture.replaceChildren();picture.classList.add('ps-element-art');picture.style.backgroundImage=`url(assets/five-elements/${r.key}-atlas.png)`;}row.append(picture,copy,el('b','',Number(r.amount||0).toLocaleString()));if(r.destination)row.append(button('前往',()=>['companions','pets'].includes(r.destination)?root.PixelJourney.open(r.destination):go(r.destination)));section.append(row);}host.append(section);}
    }
    function confirmation(){const offer=pending.offer;host.querySelectorAll('button,input,select').forEach(n=>n.disabled=true);const box=el('section','ps-confirm');box.setAttribute('aria-label','碎片交易確認');box.append(el('h4','','核對交易'),el('p','',`${offer.name} × 1：支付 ${offer.price} ${offer.currency}，持有 ${balance(offer)}，交易後 ${balance(offer)-offer.price}。`),el('p','',(['recovery','buff','exp'].includes(offer.kind)?'確認後立即生效。':offer.kind==='cards'?'兌換後加入卡牌收藏。':'取得裝備並依自動整備設定處理。')+'完成後保存。'),button('確認交易',execute,'pj-primary'),button('取消',()=>{pending=null;render();focus('.ps-tabs [aria-current=page]');}));host.append(box);box.scrollIntoView({block:'nearest'});}
    function execute(){if(busy||!pending)return;const action=pending;pending=null;const offer=action.offer;if(root.PixelBattle?.active||isBattleInProgress){render();notify('戰鬥或結算中無法交易。');return;}if(action.signature!==signature()){render();notify('持有量、裝備或角色狀態已改變，請重新核對交易。');return;}const blocked=reason(offer);if(blocked){render();notify(blocked);return;}
        const before=clone(gameState),save=root.saveGame;busy=true;try{root.saveGame=()=>{};let result;
            if(offer.kind==='vault'){
                const item={...offer.item,id:createGeneratedEquipmentId()};
                result=buyEquipment(item.rarity,offer.price,item);
                if(result){
                    gameState.player.shopPurchases ||= {};
                    gameState.player.shopPurchases[offer.id]=offer.day;
                }
            }else if(offer.kind==='equipment')result=buyEquipment(offer.item.rarity,offer.price);else if(offer.kind==='special')result=buySpecialItem(offer.id);else if(offer.kind==='exchange')result=exchangeShardForEquipment(offer.id,{keepModal:true});else if(offer.kind==='cards')result=buyCardWithShards(offer.id,offer.grade,offer.price,{keepShop:true});else result=buyConsumable(offer.item);
            if(!result)throw Error('交易未完成，未扣款。請檢查行囊空間與購買條件。');root.saveGame=save;if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('存檔失敗，本次交易、碎片、每日次數與獎勵已還原。');
            if(offer.kind==='vault')root.PixelAudio?.play('trade_sale');
            const priorIds=new Set([...before.inventory,...Object.values(before.player.equipment)].filter(Boolean).map(i=>String(i.id)));const received=[...gameState.inventory,...Object.values(gameState.player.equipment)].filter(i=>i&&!priorIds.has(String(i.id)));
            receipt={name:offer.name,price:offer.price,currency:offer.currency,balance:balance(offer),items:received,hp:gameState.player.hp-before.player.hp,ap:gameState.player.ap-before.player.ap,level:gameState.player.level-before.player.level,salvaged:(gameState.autoEquipment?.stats?.autoSalvaged||0)-(before.autoEquipment?.stats?.autoSalvaged||0),gold:gameState.player.gold-before.player.gold,ip:gameState.iteration.availableIP-before.iteration.availableIP,kind:offer.kind};
        }catch(error){gameState=before;recalculateStats();updateUI();notify(error.message);}finally{root.saveGame=save;busy=false;render();host.scrollTop=0;focus(receipt?'.ps-receipt button':'.ps-tabs [aria-current=page]');}
    }
    function showReceipt(){const r=receipt,box=el('section','ps-receipt');box.append(el('small','','交易收據 / 已保存'),el('h3','',r.name),el('p','',`已付 ${r.price} ${r.currency} · 餘額 ${r.balance}`));for(const item of r.items){const row=el('div','ps-resource');row.append(root.PixelUIArt.icon(root.PixelUIArt.itemPath(item),'物'),el('strong','',item.name));box.append(row);}if(r.kind==='cards')box.append(el('p','','卡牌已加入收藏，可至卡牌冊裝配。'));if(['recovery','buff','exp'].includes(r.kind))box.append(el('p','',`已立即生效 · 氣血 +${r.hp} · 體力 +${r.ap} · 等級 +${r.level}`));if(r.salvaged)box.append(el('p','',`依自動整備分解 ${r.salvaged} 件，材料已記入原材料庫。`));if(r.gold||r.ip)box.append(el('p','',`本次額外獲得靈石 ${r.gold}、迭代點數 ${r.ip}。`));box.append(button('返回貨單',()=>{receipt=null;render();focus('.ps-tabs [aria-current=page]');},'pj-primary'));host.append(box);}
    function handleKey(e){if(e.altKey||e.ctrlKey||e.metaKey||['INPUT','SELECT'].includes(document.activeElement?.tagName))return;const step={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];if(!step)return;const group=document.activeElement?.closest('.ps-tabs,.ps-shelf,.ps-confirm,.ps-receipt,.ps-ledger');if(!group)return;const nodes=[...group.querySelectorAll('button:enabled')],index=nodes.indexOf(document.activeElement);if(index<0)return;e.preventDefault();nodes[(index+step+nodes.length)%nodes.length]?.focus();}
    root.PixelShardMarket={reset,render,handleKey};
})(window);
