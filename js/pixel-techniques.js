(function(root){
    'use strict';
    const categories={sword:'劍道',heavy:'重兵',body:'煉體',guard:'守禦',elements:'五行',agility:'身法',beast:'御獸',soul:'神魂'};
    const stats={atk:'攻擊',def:'防禦',hp:'氣血',crit:'暴擊率',critDmg:'暴擊傷害',armorPen:'穿透',dmgRed:'減傷',blockChance:'格擋率',skillDamage:'技能傷害',speed:'速度',dodge:'閃避率',petDamage:'靈獸傷害',petCooldown:'靈獸冷卻',accuracy:'命中率'};
    const inactive=new Set(['blockChance','speed','petDamage','petCooldown','skillDamage']);
    // 結算時這些屬性會再乘上修行成長倍率，效果表要顯示實際生效的數字。
    const scaled=new Set(['atk','def','hp','crit','critDmg','armorPen','dodge','accuracy','dmgRed']);
    const shown=(k,v)=>Math.round(v*(scaled.has(k)?PLAYER_PROGRESSION_BALANCE.cultivationCombatScale:1)*100)/100;
    const failures={missing:'找不到功法',locked:'境界或區域尚未符合',points:'功法點數不足',milestone:'缺少突破材料',max_level:'已修至第十層',primary_limit:'最多主修三門，請先取消其中一門'};
    let host,notify,selected=null,category='all',tier='all',status='all',query='',detail=false,pending=null,busy=false;
    const entries=()=>root.CultivationContent.techniques;
    const system=()=>root.CultivationSystem;
    const state=()=>system().migrateLegacyPlayer(gameState.player).state;
    const progress=()=>root.CultivationExpandedUI.getProgress();
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    function button(text,action,cls=''){const n=el('button',cls,text);n.type='button';n.onclick=e=>{if(!busy&&e.detail<2){notify('');action();}};return n;}
    const art=e=>root.PixelUIArt.icon(e.image,e.name[0]);
    const level=(s,e)=>s.techniqueLevels[e.id]||0;
    const unlock=e=>system().getUnlockStatus(e,progress());
    function quote(e,s){return system().upgradeTechnique(s,e.id,progress());}
    function reset(){selected=null;category=tier=status='all';query='';detail=false;pending=null;}
    function signature(){const s=state();return JSON.stringify([gameState.player.class,s.techniqueLevels,s.primaryTechniques,s.cultivationPoints,progress()]);}
    function select(id){selected=id;detail=true;render();const cover=host.querySelector('.pg-cover');
        requestAnimationFrame(()=>{
            host.querySelector('.pg-books [aria-pressed=true]')?.scrollIntoView({block:'nearest'});
            cover?.scrollIntoView({block:'start'});
        });
        host.querySelector('.pg-study:enabled,.pg-back')?.focus({preventScroll:true});}
    function selectFilter(title,key,values){const label=el('label','',title),n=el('select');n.setAttribute('aria-label',title);for(const[v,text]of values){const o=el('option','',text);o.value=v;n.append(o);}n.value={category,tier,status}[key];n.onchange=()=>{if(key==='category')category=n.value;if(key==='tier')tier=n.value;if(key==='status')status=n.value;render();host.querySelector(`[aria-label="${title}"]`)?.focus();};label.append(n);return label;}
    function render(container=host,feedback=notify){host=container;notify=feedback;host.replaceChildren();host.classList.add('pg-techniques');host.classList.toggle('pg-reading',detail);const s=state();
        root.PixelAudio?.preloadStudy?.();
        const top=el('section','pg-top'),heading=el('div','pg-scroll');heading.append(el('small','','藏經研習 / 以學入道'),el('h3','','功法閣 · 藏經樓'),el('p','',`功法點數 ${s.cultivationPoints} · 已學 ${Object.values(s.techniqueLevels).filter(n=>n>0).length} / ${entries().length} 門`));top.append(heading);
        const slots=el('div','pg-primary');for(let i=0;i<3;i++){const e=entries().find(e=>e.id===s.primaryTechniques[i]),b=button('',()=>{if(e)select(e.id);else{detail=false;category=tier='all';query='';status='learned';render();host.querySelector('.pg-filters select')?.focus();}});b.dataset.primarySlot=i;b.append(el('small','',`主修 ${i+1}`));if(e)b.append(art(e),el('strong','',e.name));else b.append(el('span','pg-empty-seal','待'),el('strong','','尚未選定'));slots.append(b);}top.append(slots);host.append(top);
        const filters=el('div','pg-filters');filters.append(selectFilter('流派','category',[['all','全部流派'],...Object.entries(categories)]),selectFilter('品階','tier',[['all','全部品階'],...[1,2,3,4,5].map(n=>[String(n),`${n} 階`])]),selectFilter('狀態','status',[['all','全部功法'],['available','已開放'],['ready','可研習'],['learned','已學'],['primary','主修'],['locked','尚未開放']]));const search=el('input');search.type='search';search.placeholder='搜尋功法';search.value=query;search.setAttribute('aria-label','搜尋功法');search.oninput=()=>{const pos=search.selectionStart;query=search.value;render();const n=host.querySelector('input');n.focus();try{n.setSelectionRange(pos,pos);}catch{}};filters.append(search);host.append(filters);
        const body=el('div','pg-library'),shelf=el('section','pg-shelf');const visible=entries().filter(e=>{const l=level(s,e),u=unlock(e).unlocked;return(category==='all'||e.category===category)&&(tier==='all'||e.tier===Number(tier))&&(status==='all'||status==='available'&&u||status==='ready'&&quote(e,s).ok||status==='locked'&&!u||status==='learned'&&l>0||status==='primary'&&s.primaryTechniques.includes(e.id))&&e.name.includes(query.trim());});
        shelf.append(el('p','pg-count',`${visible.length} 卷 · 選取書卷查看修行內容`));const list=el('div','pg-books');for(const e of visible){const b=button('',()=>select(e.id));b.dataset.technique=e.id;b.setAttribute('aria-pressed',String(selected===e.id));b.append(art(e),el('strong','',e.name),el('small','',`${categories[e.category]} · ${e.tier} 階`),el('span','pg-book-level',`${level(s,e)} / 10 層`));if(!unlock(e).unlocked)b.append(el('span','pg-lock','未開放'));if(s.primaryTechniques.includes(e.id))b.append(el('span','pg-primary-mark','主修'));list.append(b);}if(!visible.length)list.append(el('p','pg-no-results','沒有符合篩選的功法。'));shelf.append(list);body.append(shelf);
        const book=el('section','pg-book');const e=entries().find(e=>e.id===selected);if(e)renderBook(book,e,s);else book.append(el('div','pg-book-emblem','卷'),el('h3','','展卷研習'),el('p','','選擇一門功法，查看現有加成、下一層效果與研習花費。'),el('p','pg-note','已學功法的數值加成常駐生效。主修可記錄三門，目前不提供額外戰鬥效果。'));body.append(book);host.append(body);if(pending)confirmation();
    }
    function effectTable(e,current){const table=el('table','pg-effects'),head=el('tr');['修行所得','目前','下一層'].forEach(t=>head.append(el('th','',t)));table.append(head);const now=e.effects.find(v=>v.level===current)?.bonus||{},next=e.effects.find(v=>v.level===current+1)?.bonus||{};for(const k of Object.keys(e.effects[0].bonus)){const row=el('tr'),unit=['atk','def','hp','speed'].includes(k)?'':'%';if(inactive.has(k))row.className='pg-inactive';row.append(el('th','',stats[k]),el('td','',current?`+${shown(k,now[k])}${unit}`:'—'),el('td','',current<10?`+${shown(k,next[k])}${unit}`:'圓滿'));table.append(row);}return table;}
    function catalyst(e,current){return e.breakthroughCatalysts[[3,6,9].indexOf(current)]||null;}
    const catalystEntry=id=>root.CultivationContent.forgingRecipes.find(e=>e.id===id);
    const catalystSource={cf_catalyst_1_minor:'擊敗第 1–3 區魔尊掉落',cf_catalyst_2_major:'擊敗第 4–6 區魔尊掉落',cf_catalyst_3_perfect:'擊敗第 7 區以後的魔尊掉落'};
    const accuracyCap=35;
    function forecast(e,l,s){
        const goal=[4,7,10].find(n=>n>l);
        const points=e.costs.slice(l,goal).reduce((sum,v)=>sum+v,0);
        const id=catalyst(e,goal-1),held=progress().catalysts[id]||0;
        const box=el('section','pg-plan');
        box.append(el('strong','','修至第 '+goal+' 層 · 共需 '+points+' 點'),
            el('p','',points>s.cultivationPoints?'尚缺 '+(points-s.cultivationPoints)+' 功法點':'功法點數足夠'));
        if(id)box.append(el('p','',(catalystEntry(id)?.name||id)+' × 1 · '+(held?'已備妥':'尚缺 1 份（'+catalystSource[id]+'）')));
        return box;
    }
    function renderBook(book,e,s){const l=level(s,e),u=unlock(e),q=quote(e,s),primary=s.primaryTechniques.includes(e.id);book.append(button('‹ 返回書架',()=>{detail=false;render();host.querySelector(`[data-technique="${e.id}"]`)?.focus({preventScroll:true});},'pg-back'));const cover=el('header','pg-cover');cover.append(art(e));const copy=el('div');copy.append(el('small','',`${categories[e.category]} · ${e.tier} 階`),el('h3','',e.name),el('p','',`第 ${l} 層 / 十層圓滿`));cover.append(copy);book.append(cover);
        const steps=el('ol','pg-layers');for(let i=1;i<=10;i++){const n=el('li',i<=l?'is-learned':'',String(i));if(i===l)n.setAttribute('aria-current','step');steps.append(n);}book.append(steps,effectTable(e,l),el('p','pg-note','數值已含修行成長倍率；最終屬性仍受各項上限限制。'));const missing=Object.keys(e.effects[0].bonus).filter(k=>inactive.has(k));if(missing.length)book.append(el('p','pg-warning',`此功法的${missing.map(k=>stats[k]).join('、')}目前尚未生效；研習仍會消耗點數。`));if('accuracy' in e.effects[0].bonus){const total=Math.round((Number(gameState.player.accuracy)||0)*100)/100;book.append(el('p',total>=accuracyCap?'pg-warning':'pg-note',`命中率戰鬥中最多只算 ${accuracyCap}%，目前合計 ${total}%${total>=accuracyCap?'，已達上限，再升的命中率無效':''}。`));}book.append(el('p','pg-note','已學數值常駐生效，不需設為主修。主修的額外里程碑效果尚未開放。'));
        const realm=CULTIVATION_REALMS.find(r=>r.id===e.realm);book.append(el('p','pg-gate',`研習資格：${realm?.name||e.realm} · 區域 ${e.region+1}`));if(!u.unlocked)book.append(el('p','pg-warning',u.reason));
        if(l<10){const price=el('section','pg-price');price.append(el('strong','',`${e.costs[l]} 功法點數`),el('span','',`持有 ${s.cultivationPoints}`));const id=catalyst(e,l);if(id){const material=catalystEntry(id),line=el('div','pg-catalyst');if(material)line.append(art(material));line.append(el('span','',`${material?.name||id} × 1 · 持有 ${progress().catalysts[id]||0}`));price.append(line);}book.append(price,forecast(e,l,s));}
        if(!q.ok)book.append(el('p','pg-warning',failures[q.reason]||'暫時不能研習'));const study=button(l?'研習下一層':'研習第一層',()=>prepare('upgrade',e),'pj-primary pg-study');study.disabled=!q.ok;book.append(study);const primaryQuote=system().setPrimaryTechnique(s,e.id,!primary),mark=button(primary?'取消主修':'設為主修',()=>prepare('primary',e),'pg-mark');mark.disabled=!primaryQuote.ok;book.append(mark);if(l>0&&!primaryQuote.ok)book.append(el('p','pg-note',failures[primaryQuote.reason]));
        const notes=el('details','pg-rules');notes.append(el('summary','','研習規則與突破材料'),el('p','','第三、六、九層修滿後，研習下一層各需對應突破材料一份，擊敗區域魔尊掉落。每次只升一層；每層費用為 50 × 品階 × 層數。功法點數來自修行升層、跨境、渡劫成功與擊敗區域魔尊（每次 30 點）。主修設定不消耗點數。'));book.append(notes);
    }
    function prepare(kind,e){pending={kind,id:e.id,enabled:!state().primaryTechniques.includes(e.id),signature:signature()};render();host.querySelector('.pg-confirm button')?.focus();}
    function confirmation(){host.querySelectorAll('button,input,select').forEach(n=>n.disabled=true);const e=entries().find(e=>e.id===pending.id),s=state(),l=level(s,e),box=el('section','pg-confirm');box.append(el('h3','',pending.kind==='upgrade'?`研習 ${e.name} 第 ${l+1} 層`:`${pending.enabled?'設為':'取消'}主修 · ${e.name}`));const id=catalyst(e,l);box.append(el('p','',pending.kind==='upgrade'?`消耗 ${e.costs[l]} 功法點數${id?`、${catalystEntry(id)?.name||id} × 1`:''}${'accuracy' in e.effects[0].bonus&&(Number(gameState.player.accuracy)||0)>=accuracyCap?'命中率已達上限，這一層的命中率不會生效。':''}，完成後保存。`:'不消耗點數；目前主修只記錄配置，不增加額外戰鬥效果。'),button(pending.kind==='upgrade'?'確認研習':'確認設定',execute,'pj-primary'),button('取消',()=>{pending=null;render();}));host.append(box);box.scrollIntoView({block:'nearest'});}
    function execute(){if(busy||!pending)return;const action=pending;pending=null;if(root.PixelBattle?.active||isBattleInProgress){render();notify('戰鬥或結算期間不能研習或切換主修。');return;}if(action.signature!==signature()){render();notify('功法、材料或角色條件已改變，請重新確認。');return;}const before=JSON.stringify(gameState),save=root.saveGame;busy=true;let message='',saved=false;try{root.saveGame=()=>{};const result=action.kind==='upgrade'?root.CultivationExpandedUI.upgrade(action.id,{native:true}):root.CultivationExpandedUI.togglePrimary(action.id,action.enabled,{native:true});if(!result?.ok)throw Error(failures[result?.reason]||'本次操作未完成。');root.saveGame=save;if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('存檔失敗，功法、主修、點數與突破材料已還原。');saved=true;message=action.kind==='upgrade'?`已修至第 ${state().techniqueLevels[action.id]} 層，進度已保存。`:'主修配置已保存。';}catch(error){gameState=JSON.parse(before);recalculateStats();updateUI();message=error.message;}finally{root.saveGame=save;busy=false;render();notify(message);
        if(saved){
            const study=action.kind==='upgrade';
            root.PixelAudio?.play(study?'study_scroll':'study_seal');
            const target=host.querySelector(study?'.pg-layers [aria-current]':'.pg-mark');
            target?.classList.add(study?'pg-rise':'pg-stamp');
            requestAnimationFrame(()=>target?.scrollIntoView({block:'center'}));
        }
        host.querySelector('.pg-study:enabled,.pg-mark:enabled,.pg-back')?.focus({preventScroll:true});}}
    function handleKey(e){if(e.altKey||e.ctrlKey||e.metaKey)return;const group=document.activeElement?.closest('.pg-books,.pg-primary,.pg-confirm'),step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];if(!group||!step)return;const nodes=[...group.querySelectorAll('button:enabled')],i=nodes.indexOf(document.activeElement);if(i<0)return;e.preventDefault();nodes[(i+step+nodes.length)%nodes.length]?.focus();}
    root.PixelTechniques={reset,render,handleKey};
})(window);
