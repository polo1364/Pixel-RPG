(function(root){
    'use strict';
    const types=new Set(['weapon','shield','head','chest','gloves','legs','feet','ring','necklace','earring','armor','accessory']);
    // Match the native equipment formatter; totals still come from its shared enhancement helper.
    const stats=[
        ['atk','攻擊','','attack'],['def','防禦','','defense'],['hp','生命','','recovery'],
        ['speed','速度','','special'],['comboRate','連擊率','%','attack'],['crit','暴擊率','%','attack'],
        ['critDmg','暴擊傷害','%','attack'],['dmgRed','減傷','%','defense'],['lifeSteal','吸血','%','recovery'],
        ['armorPen','無視防禦','%','attack'],['accuracy','命中率','%','attack'],['blockChance','格擋率','%','defense'],
        ['blockReduction','格擋減傷','%','defense'],['bossDmg','對魔尊傷害','%','attack'],
        ['hpRegen','生命回復','%','recovery'],['expBonus','歷練加成','%','special'],['luck','幸運值','%','special'],['goldBonus','金幣加成','%','special'],
        ['dodge','閃避率','%','defense'],['monsterDmg','普通怪傷害','%','attack'],['eliteDmg','精英傷害','%','attack'],
        ['regionDmg','區域傷害','%','attack'],['ignoreDefense','額外無視防禦','%','attack'],['shardBonus','碎片加成','%','special'],['salvageBonus','分解加成','%','special']
    ];
    const kinds={neutral:'基礎',attack:'攻擊',defense:'防禦',recovery:'恢復',special:'特殊'};
    const positions={prefix:'前綴',infix:'特殊',suffix:'後綴'};
    function node(tag,cls,text){const n=document.createElement(tag);n.className=cls;if(text!=null)n.textContent=String(text);return n;}
    function section(title){const n=node('section','ped-section');n.append(node('h4','',title));return n;}
    function number(value,suffix){return (suffix?value.toFixed(1).replace(/\.0$/,''):String(Math.round(value)))+suffix;}
    function highlight(parent,text){
        const value=String(text??'');let start=0;
        for(const match of value.matchAll(/[+-]?\d+(?:\.\d+)?(?:%|秒|回合|層|次)?/g)){
            parent.append(document.createTextNode(value.slice(start,match.index)),node('strong','ped-number',match[0]));start=match.index+match[0].length;
        }
        parent.append(document.createTextNode(value.slice(start)));
    }
    function affixes(item){
        const entries=[],seen=new Set(),stored=item.equipmentAffix||{};
        function add(position,values){
            for(const affix of Array.isArray(values)?values:[values]){
                if(!affix||typeof affix!=='object')continue;
                const key=position+':'+(affix.id||JSON.stringify([affix.name,affix.description||affix.desc,affix.effect]));
                if(seen.has(key))continue;seen.add(key);entries.push({position,affix});
            }
        }
        if(stored.type==='special')add('infix',stored.data);
        for(const position of Object.keys(positions))add(position,stored[position]);
        for(const[field,position]of [['prefixAffix','prefix'],['specialAffix','infix'],['suffixAffix','suffix']])add(position,item[field]);
        return entries;
    }
    function affixKind(affix,position){
        const effect=affix.effect||{};
        if(['healPercent','regenPercent','regenMana','autoHeal','revivePercent','lifeSteal','potionBonus'].some(key=>effect[key]))return 'recovery';
        if(position==='prefix')return 'attack';
        if(position==='suffix')return 'defense';
        return 'special';
    }
    function effectCard(title,label,description,kind,quality){
        const card=node('article','ped-effect');card.dataset.kind=kind;
        const head=node('div','ped-effect-head');head.append(node('span','ped-position',label),node('strong','ped-affix-name',title));
        card.append(head,node('small','ped-kind',kinds[kind]));
        if(quality)head.append(node('small','ped-quality','詞條 · '+quality));
        const p=node('p','ped-description');highlight(p,description);card.append(p);return card;
    }
    function render(item,options={}){
        if(!item||!types.has(item.type))return null;
        // px-copy prevents the generic text-color observer from recoloring these explicit semantic groups.
        const box=node('div','ped-details px-copy'),base=section('基礎屬性'),extra=section('附加屬性');
        for(const[key,label,suffix,kind]of options.effectsOnly?[]:stats){
            if(!Number.isFinite(item[key])||item[key]===0)continue;
            const value=getEquipmentModalStatTotal(item,key),main=['atk','def','hp'].includes(key);
            const row=node('div','ped-stat');row.dataset.stat=key;row.dataset.kind=main?'neutral':kind;
            row.append(node('span','ped-stat-label',label));
            const amount=node('strong','ped-value',(value.total>0?'+':'')+number(value.total,suffix));row.append(amount);
            if(value.bonus>0)row.append(node('small','ped-breakdown',`基礎 ${number(value.base,suffix)} ＋ 強化 ${number(value.bonus,suffix)}`));
            (main?base:extra).append(row);
        }
        if(base.children.length>1)box.append(base);
        if(extra.children.length>1)box.append(extra);
        const entries=affixes(item);
        if(entries.length){
            const effects=section('效果詞綴');
            for(const{position,affix}of entries){
                const key=getEquipmentAffixRarity(affix),quality=Object.hasOwn(EQUIPMENT_AFFIX_RARITIES,key)?EQUIPMENT_AFFIX_RARITIES[key].label:EQUIPMENT_AFFIX_RARITIES.common.label;
                effects.append(effectCard(affix.name||'未命名詞綴',positions[position],affix.description||affix.desc||'此詞綴尚無效果說明。',affixKind(affix,position),quality));
            }
            box.append(effects);
        }
        const element=root.EquipmentElementSystem?.ELEMENTS[item.element];
        if(element){
            const elements=section('元素效果');
            const category=root.EquipmentElementSystem.getCategory(item.type);
            const talent=category==='weapon'?'attack-15':['armor','shield'].includes(category)?'defense-15':null;
            const bonus=talent&&root.ClassTalents?.rank(gameState,talent);
            const note=bonus?`（基礎值，生效時${category==='weapon'?'元鋒':'元甲'} +${bonus*10}%）`:'';
            elements.append(effectCard(element.name,'元素',getEquipmentElementEffectDescription(item)+note,'special'));box.append(elements);
        }
        if(!options.effectsOnly&&item.setName)box.append(renderSets(item.setName));
        if(!box.children.length)box.append(node('p','ped-empty','此裝備沒有額外屬性。'));
        return box;
    }
    const slotLabels={weapon:'主手',offhand:'副手',head:'頭冠',chest:'護甲',legs:'護腿',feet:'鞋履',gloves:'手套',ring:'戒指',necklace:'項鍊',earring:'耳飾'};
    const setStats={atkPercent:'攻擊',defPercent:'防禦',hpPercent:'最大氣血',critBonus:'暴擊率',critDmgBonus:'暴擊傷害',dmgRedBonus:'減傷',lifeStealBonus:'吸血',armorPenBonus:'無視防禦',bossDmgBonus:'首領傷害',hpRegenBonus:'氣血回復',expBonusBonus:'歷練加成',reflectBonus:'反傷',blockChanceBonus:'格擋率',blockReductionBonus:'格擋減傷',allStatsBonus:'攻擊／防禦／氣血'};
    // Descriptions follow the production on-hit / incoming-damage handlers in game.js.
    const setSpecial={
        kill_heal_10:'擊殺敵人時回復最大氣血的 10%。',
        crit_chain:'暴擊時有 60% 機率追加本次傷害的 100%。',
        perfect_crit_chain:'暴擊時有 80% 機率追加本次傷害的 150%。',
        enhanced_crit_chain:'暴擊時有 75% 機率追加本次傷害的 200%。',
        life_surge:'攻擊後回復本次傷害的 25% 氣血。',
        immortal_pulse:'受到攻擊後回復最大氣血的 5%。',
        counter_heal:'受擊時有 50% 機率以攻擊力的 150% 反擊，並回復等量氣血。',
        shield_barrier:'受擊時有 35% 機率抵消本次傷害。',
        fortress_counter:'受擊時有 60% 機率以防禦力的 200% 反擊。',
        ultimate_fortress:'受到致命傷害時保留 30% 最大氣血，觸發後消耗本次保命效果。',
        armor_shatter:'攻擊時有 50% 機率降低敵人防禦 60%，持續 3 回合。',
        quantum_collapse:'攻擊時有 40% 機率追加本次傷害的 400%，並降低敵人防禦 50%，持續 2 回合。',
        quantum_supremacy:'攻擊時有 30% 機率追加本次傷害的 700%，並降低敵人全屬性 40%，持續 3 回合。',
        true_damage:'攻擊時有 25% 機率造成敵人最大氣血 300% 的真實傷害。'
    };
    const pendingSpecial={dimension_shatter:'次元破碎',ultimate_annihilation:'終極湮滅'};
    // Phone comparison: the worn item on the left, the inspected one on the right, one row per
    // attribute so both numbers line up. The desktop keeps the full single-column sheet.
    function compare(item,equipped,slotLabel,icon,name){
        const box=node('div','ped-versus px-copy'),gear=[equipped,item];
        const pair=(cls,left,right)=>{for(const [side,n] of [['worn',left],['next',right]]){n.classList.add('ped-vs-cell',cls);n.dataset.side=side;box.append(n);}};
        const head=(gearItem,caption)=>{
            const n=node('header','');if(!gearItem){n.append(node('small','',caption),node('strong','ped-vs-none','未裝備'));return n;}
            const grade=root.EquipmentRaritySystem.getGrade(gearItem.rarity),copy=node('div','ped-vs-title');n.style.setProperty('--item-rarity',grade.color);
            copy.append(node('small','',caption+' · '+grade.label+(gearItem.enhance>0?' +'+gearItem.enhance:'')),node(gearItem===item?'h3':'strong','',name(gearItem)));
            n.append(icon(gearItem),copy);return n;
        };
        pair('ped-vs-head',head(equipped,'目前'+slotLabel),head(item,'這件裝備'));
        const total=(gearItem,key)=>gearItem&&Number.isFinite(gearItem[key])&&gearItem[key]!==0?getEquipmentModalStatTotal(gearItem,key).total:0;
        for(const[key,label,suffix]of stats){
            const [a,b]=gear.map(g=>total(g,key));if(!a&&!b)continue;
            const cell=value=>{const n=node('div','');n.dataset.stat=key;n.append(node('span','',label),node('strong','ped-value',value?(value>0?'+':'')+number(value,suffix):'—'));return n;};
            const left=cell(a),right=cell(b),delta=Math.round((b-a)*10)/10;
            if(delta&&number(a,suffix)!==number(b,suffix)&&parseFloat(number(Math.abs(delta),suffix))){const d=node('em','ped-vs-delta',(delta>0?'▲':'▼')+number(Math.abs(delta),suffix));d.dataset.trend=delta>0?'up':'down';d.setAttribute('aria-label',(delta>0?'增加 ':'減少 ')+number(Math.abs(delta),suffix));right.append(d);}
            pair('ped-vs-stat',left,right);
        }
        const effects=gearItem=>{
            const n=node('div','');if(!gearItem)return n;
            const line=(label,title,text)=>{const p=node('p','');p.append(node('b','',label+' · '+title));if(text){p.append(document.createTextNode(' '));highlight(p,text);}n.append(p);};
            for(const{position,affix}of affixes(gearItem))line(positions[position],affix.name||'未命名詞綴',affix.description||affix.desc);
            const element=root.EquipmentElementSystem?.ELEMENTS[gearItem.element];if(element)line('元素',element.name,getEquipmentElementEffectDescription(gearItem));
            if(gearItem.setName)line('套裝',gearItem.setName,`已穿 ${calculateEquippedSetSlots(gameState.player.equipment)[gearItem.setName]||0} 件`);
            return n;
        };
        const left=effects(equipped),right=effects(item);
        if(left.children.length||right.children.length){for(const n of [left,right])if(!n.children.length)n.append(node('p','ped-vs-none','無特殊效果'));pair('ped-vs-effects',left,right);}
        if(item.setName){const more=node('details','ped-vs-set');more.append(node('summary','','查看套裝各階效果'),renderSets(item.setName));box.append(more);}
        return box;
    }
    function worn(){const duplicate=createEquipmentDeduper();return Object.entries(gameState.player.equipment||{}).filter(([,item])=>item&&!duplicate(item));}
    function pips(state){
        const bar=node('div','ped-set-pips');bar.setAttribute('role','img');bar.setAttribute('aria-label',`已穿 ${state.shown} / ${state.max} 件`);
        for(let i=1;i<=state.max;i++){const pip=node('i','');pip.dataset.on=String(i<=state.count);if(SET_BONUS_THRESHOLDS.includes(i))pip.dataset.step=String(i);bar.append(pip);}return bar;
    }
    function renderSets(onlyName){
        const box=node('section','ped-sets'),counts=calculateEquippedSetSlots(gameState.player.equipment);
        const names=onlyName?[onlyName]:Object.keys(counts);
        if(!names.length){box.append(node('p','ped-empty','尚未穿戴套裝。集齊同系列裝備後，可在這裡查看件數與效果。'));return box;}
        for(const name of names){
            const count=counts[name]||0,registered=Object.hasOwn(SET_EFFECTS,name)?SET_EFFECTS[name]:null;
            const zodiac=Object.values(ZODIAC_SETS).find(set=>set.name===name||set.fullName===name);
            const definition=registered||zodiac?.bonuses,card=node('article','ped-set');card.dataset.setName=name;
            const head=node('div','ped-set-head');head.append(node('h4','',name),node('strong','ped-set-count',`${count} / ${SET_BONUS_THRESHOLDS[2]} 件`));card.append(head);
            const state=root.PixelRegalia?.setState(name);
            if(state){card.style.setProperty('--set-color',state.color);card.append(pips(state),node('p','ped-set-next',state.next?`再穿 ${state.next-count} 件啟動「${state.next} 件」效果`:'整套湊齊，全部效果已達成'));}
            const parts=root.PixelRegalia?.pieces(name)||[];
            if(parts.length){const grid=node('ul','ped-set-pieces');for(const part of parts){const li=node('li','');li.dataset.state=part.state;const copy=node('span','');copy.append(node('b','',(slotLabels[part.slot]||part.slot)+(part.double?'（算兩件）':'')),node('small','',{worn:'✓ 已穿',bag:'在行囊',missing:'未取得'}[part.state]));li.title=part.piece.name;li.append(root.PixelUIArt.icon(root.PixelUIArt.itemPath(part.piece),(slotLabels[part.slot]||'套').slice(0,1)),copy);grid.append(li);}card.append(grid);}
            if(!definition){card.append(node('p','ped-empty','此套裝尚無可用的效果資料。'));box.append(card);continue;}
            for(const threshold of SET_BONUS_THRESHOLDS){
                const effect=definition[threshold];if(!effect)continue;
                const met=count>=threshold,row=node('div','ped-set-tier');row.dataset.threshold=String(threshold);row.dataset.active=String(met&&!!registered);
                const title=node('div','ped-tier-title');title.append(node('strong','',`${threshold} 件${effect.name?' · '+effect.name:''}`),node('span','ped-tier-state',met?(registered?'已啟用':'件數已達 · 未啟用'):`還差 ${threshold-count} 件`));row.append(title);
                const description=node('p','');
                if(registered){const lines=Object.entries(setStats).filter(([key])=>Number.isFinite(effect[key])&&effect[key]!==0).map(([key,label])=>`${label} ${effect[key]>0?'+':''}${effect[key]}%`);highlight(description,lines.join(' · '));}
                else highlight(description,effect.desc||'尚無效果說明');
                row.append(description);
                if(effect.specialEffect){const special=node('p','ped-set-special');highlight(special,setSpecial[effect.specialEffect]||`${pendingSpecial[effect.specialEffect]||effect.name||'特殊效果'}：尚未接入戰鬥。`);row.append(special);}
                card.append(row);
            }
            if(!registered)card.append(node('p','ped-set-note','此系列的專屬套裝加成尚未接入戰鬥；單件屬性仍保留。'));
            box.append(card);
        }
        if(names.some(name=>(counts[name]||0)>=SET_BONUS_THRESHOLDS[2])){
            const twoHand=root.EquipmentHandSystem.isTwoHanded(gameState.player.equipment.weapon);
            box.append(effectCard('九件共通加成',twoHand?'雙手攻勢':'單手守勢',twoHand?'攻擊 +15% · 暴擊傷害 +25%':'格擋率 +10% · 格擋減傷 +15%','special'));
        }
        box.append(node('p','ped-set-note','各門檻效果累加；套裝件數依裝備的計件規則，雙手武器不重複列出。'));
        return box;
    }
    function renderLoadout(){
        const box=node('section','ped-loadout px-copy'),items=worn(),tabs=node('nav','ped-overview-tabs'),body=node('div','ped-overview-body');tabs.setAttribute('aria-label','穿戴效果分類');
        const heading=node('header','ped-overview-heading');heading.append(node('small','','目前穿戴'),node('h3','','裝備效果總覽'),node('p','',`${items.length} 件裝備 · 選擇部位查看單件效果與換裝`));box.append(heading);
        const active=Object.keys(calculateEquippedSetSlots(gameState.player.equipment)).map(name=>root.PixelRegalia?.setState(name)).filter(Boolean).sort((a,b)=>b.count-a.count);
        for(const state of active){const b=node('button','ped-set-strip');b.type='button';b.style.setProperty('--set-color',state.color);b.append(node('strong','',state.name+'套裝'),node('span','',`${state.shown} / ${state.max} 件`),pips(state),node('small','',state.next?`再 ${state.next-state.count} 件啟動下一階`:'整套湊齊'));b.onclick=()=>{show('sets');root.requestAnimationFrame(()=>body.scrollIntoView({block:'start'}));};box.append(b);}
        box.append(tabs,body);
        function show(view){
            tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.effectView===view)));body.replaceChildren();
            if(view==='attributes'){
                body.append(node('p','ped-overview-note','裝備本身的加成（含強化）。詞綴與套裝分頁列出，上方數值為角色目前屬性。'));
                const table=node('div','ped-loadout-stats');
                for(const[key,label,suffix,kind]of stats){
                    const sources=items.map(([slot,item])=>({slot,item,value:Number(getEnhancedStats(item)[key])||0})).filter(source=>source.value!==0);if(!sources.length)continue;
                    const row=node('details','ped-total');row.dataset.stat=key;row.dataset.kind=kind;
                    const summary=node('summary','');summary.append(node('span','',label),node('strong','ped-value',number(sources.reduce((sum,source)=>sum+source.value,0),suffix)));
                    row.append(summary);for(const source of sources){const line=node('div','ped-source');line.append(node('span','',`${slotLabels[source.slot]||source.slot} · ${source.item.baseName||source.item.name}`),node('b','',`${source.value>0?'+':''}${number(source.value,suffix)}`));row.append(line);}table.append(row);
                }
                body.append(table.children.length?table:node('p','ped-empty','尚無裝備屬性加成。'));
            }else if(view==='affixes'){
                body.append(node('p','ped-overview-note','按來源裝備排列，保留觸發條件、機率與持續時間；與裝備本身的屬性分開列出。'));
                let count=0;for(const[slot,item]of items){if(!affixes(item).length&&!root.EquipmentElementSystem?.ELEMENTS[item.element])continue;
                    const group=node('details','ped-worn-effects');group.open=true;const summary=node('summary','');summary.append(node('span','',slotLabels[slot]||slot),node('strong','',item.baseName||item.name));group.append(summary,render(item,{effectsOnly:true}));body.append(group);count++;
                }
                if(!count)body.append(node('p','ped-empty','目前穿戴的裝備沒有詞綴或元素效果。'));
            }else body.append(renderSets());
        }
        for(const[id,label]of [['attributes','屬性加成'],['affixes','詞綴效果'],['sets','套裝效果']]){const b=node('button','',label);b.type='button';b.dataset.effectView=id;b.onclick=()=>show(id);tabs.append(b);}
        show('attributes');return box;
    }
    function handleKey(event){
        const tabs=document.activeElement?.closest('.ped-overview-tabs');
        if(!tabs||event.altKey||event.ctrlKey||event.metaKey||!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;
        const buttons=[...tabs.children],index=buttons.indexOf(document.activeElement);if(index<0)return;event.preventDefault();
        const next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;
        buttons[next].focus();buttons[next].click();
    }
    root.PixelEquipmentDetails={render,compare,renderLoadout,handleKey};
})(window);
