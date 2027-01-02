(function(root){
    'use strict';
    const categories={combat:'戰鬥',technique:'功法',alchemy:'丹道',forging:'器道'};
    const names={atk:'攻擊',def:'防禦',hp:'氣血',armorPen:'穿透',dmgRed:'減傷',critDmg:'暴擊傷害',skillDamage:'技能傷害',techniqueEfficiency:'功法效率',alchemyEfficiency:'煉丹效率',forgingEfficiency:'鍛造效率',alchemySuccessRate:'煉丹成功率',forgingSuccessRate:'鍛造成功率'};
    const errors={missing:'找不到節點',locked:'境界或區域尚未符合',learned:'已領悟此節點',points:'悟道點數不足',prerequisite:'需先領悟同系前一層任兩點'};
    let host,notify,mode='nodes',category='combat',selected=null,pathId='sword',pending=null,busy=false;
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    function button(text,action,cls=''){const n=el('button',cls,text);n.type='button';n.onclick=e=>{if(!busy&&e.detail<2){notify('');action();}};return n;}
    function state(){const s=root.CultivationSystem.migrateLegacyPlayer(gameState.player).state;s.enlightenment.points=Math.max(s.enlightenment.points,Math.max(0,Math.floor(Number(gameState.player.enlightenment?.points)||0)));return s;}
    const nodes=()=>root.CultivationContent.enlightenmentNodes;
    const progress=()=>root.CultivationExpandedUI.getProgress();
    const quote=n=>root.CultivationSystem.learnNode(state(),n.id,progress());
    const pathLevel=id=>gameState.player.enlightenment?.paths?.[id]??0;
    const currentEffect=(path,l)=>path.effects.filter(e=>e.level<=l).at(-1)?.bonus||{};
    // 結算時這些屬性會再乘修行成長倍率，表上顯示實際生效的數字。
    const scaledStats=['atk','def','hp','critDmg','armorPen','dmgRed'];
    // 像素版沒有任何地方讀取的道途數值。
    const idleStats=['skillDamage','alchemyEfficiency','forgingEfficiency','alchemySuccessRate'];
    function formatBonus(k,v){const fractional=['skillDamage','alchemyEfficiency','forgingEfficiency','alchemySuccessRate','forgingSuccessRate'].includes(k),unit=['atk','def','hp'].includes(k)?'':'%',scale=scaledStats.includes(k)?PLAYER_PROGRESSION_BALANCE.cultivationCombatScale:1;return `+${Number(((v||0)*(fractional?100:1)*scale).toFixed(2))}${unit}`;}
    function pathArt(id){const n=el('span','pe-path-art'),i=8+Object.keys(ENLIGHTENMENT_PATHS).indexOf(id);n.style.backgroundImage='url("assets/cultivation/technique-enlightenment-atlas.webp")';n.style.backgroundPosition=`${i%4*100/3}% ${Math.floor(i/4)*100/3}%`;n.setAttribute('aria-hidden','true');return n;}
    function reset(){mode='nodes';category='combat';selected=null;pathId='sword';pending=null;}
    function signature(){return JSON.stringify([gameState.player.class,state().enlightenment,gameState.player.enlightenment?.paths,progress().realm,progress().region]);}
    function pathReason(path){const l=pathLevel(path.id);return !Number.isInteger(l)||l<0||l>path.maxLevel?'道途層數無效，請載入有效存檔。':l>=path.maxLevel?'已達二十層圓滿':state().enlightenment.points<path.costs[l]?`還需 ${path.costs[l]-state().enlightenment.points} 悟道點`:'';}
    function render(container=host,feedback=notify){host=container;notify=feedback;host.replaceChildren();host.classList.add('pe-enlightenment');root.PixelAudio?.preloadStudy?.();const s=state(),top=el('header','pe-header');top.append(el('small','','觀心悟道 / 一念一程'),el('h3','','悟道堂 · 星蓮臺'),el('strong','pe-points',`悟道點數 ${s.enlightenment.points}`),el('small','pe-source','戰鬥勝利可得：該場歷練的一成'));host.append(top);
        const tabs=el('nav','pe-tabs');for(const[id,label]of [['nodes','四系節點'],['paths','五條道途']]){const b=button(label,()=>{mode=id;selected=null;render();host.querySelector('.pe-tabs [aria-current=page]')?.focus();});b.setAttribute('aria-current',mode===id?'page':'false');tabs.append(b);}host.append(tabs);
        if(mode==='nodes')renderNodes(s);else renderPaths();if(pending)confirmation();
    }
    function starMap(s){
        const map=el('nav','pe-stars');
        map.setAttribute('aria-label','跳至悟道層級');
        for(let layer=1;layer<=5;layer++){
            const count=nodes().filter(n=>n.category===category&&n.layer===layer&&s.enlightenment.learned.includes(n.id)).length;
            const jump=button('',()=>{
                const row=host.querySelector('[data-layer="'+layer+'"]');
                row.scrollIntoView({block:'center'});
                (row.querySelector('[data-state=available]')||row.querySelector('button'))?.focus({preventScroll:true});
            });
            jump.dataset.lit=count;
            jump.append(el('span','','第 '+layer+' 層'),el('strong','','◆'.repeat(count)+'◇'.repeat(3-count)));
            jump.setAttribute('aria-label','第 '+layer+' 層 已悟 '+count+' 點');
            map.append(jump);
        }
        return map;
    }
    function renderNodes(s){const nav=el('nav','pe-schools');for(const[id,label]of Object.entries(categories)){const b=button('',()=>{category=id;selected=null;render();host.querySelector(`[data-school="${id}"]`)?.focus();});b.dataset.school=id;b.setAttribute('aria-pressed',String(category===id));const n=nodes().find(n=>n.category===id);b.append(root.PixelUIArt.icon(n.image,label[0]),el('strong','',label),el('small','',`${nodes().filter(n=>n.category===id&&s.enlightenment.learned.includes(n.id)).length} / 15`));nav.append(b);}host.append(nav,el('p','pe-warning','節點目前只保存領悟紀錄，表列加成尚未生效；領悟仍會消耗悟道點。'));
        const chart=el('div','pe-chart');chart.append(starMap(s));host.append(chart);
        const layout=el('div','pe-layout'),tree=el('section','pe-tree');tree.setAttribute('aria-label',`${categories[category]}悟道節點`);
        for(let l=1;l<=5;l++){const layerNodes=nodes().filter(n=>n.category===category&&n.layer===l),layer=el('section','pe-layer');layer.dataset.layer=l;const learned=layerNodes.filter(n=>s.enlightenment.learned.includes(n.id)).length;layer.append(el('h4','',`第 ${l} 層 · 已悟 ${learned} / 3`));if(l>1){const count=nodes().filter(n=>n.category===category&&n.layer===l-1&&s.enlightenment.learned.includes(n.id)).length;layer.append(el('p','pe-prerequisite',`前層任兩點 · ${count} / 2${count>=2?' 已符合':''}`));}
            const row=el('div','pe-node-row');for(const n of layerNodes){const q=quote(n),known=s.enlightenment.learned.includes(n.id),b=button('',()=>{selected=n.id;render();host.querySelector('.pe-detail')?.scrollIntoView({block:'nearest'});host.querySelector('.pe-learn:enabled,.pe-detail h3')?.focus({preventScroll:true});});b.dataset.node=n.id;b.dataset.state=known?'learned':q.ok?'available':'locked';b.setAttribute('aria-pressed',String(selected===n.id));b.append(root.PixelUIArt.icon(n.image,n.name[0]),el('strong','',n.name),el('small','',known?'已領悟':q.ok?`${n.cost} 點 · 可領悟`:errors[q.reason]));row.append(b);}layer.append(row);tree.append(layer);}layout.append(tree);
        const detail=el('aside','pe-detail'),n=nodes().find(n=>n.id===selected);if(n){const title=el('h3','',n.name);title.tabIndex=-1;detail.append(root.PixelUIArt.icon(n.image,n.name[0]),title,el('p','',`${categories[n.category]} · 第 ${n.layer} 層`),el('p','pe-rule',Object.entries(n.bonus).map(([k,v])=>`${names[k]||k} +${v}（尚未生效）`).join('、')));const previous=nodes().filter(v=>v.category===category&&v.layer===n.layer-1);
            const needed=2-previous.filter(v=>s.enlightenment.learned.includes(v.id)).length;
            if(previous.length&&needed>0){
                detail.append(button('前往第 '+(n.layer-1)+' 層 · 尚需領悟 '+needed+' 點',()=>{
                    host.querySelectorAll('.pe-stars button')[n.layer-2].click();
                },'pe-jump'));
            }
            const gate=root.CultivationSystem.getUnlockStatus(n,progress()),realm=CULTIVATION_REALMS.find(r=>r.id===n.realm);detail.append(el('p','pe-rule',`境界：${realm?.name||n.realm}\n區域：${n.region+1}\n${n.layer===1?'第一層無節點前置':'需同系前一層任兩點'}`));if(!gate.unlocked)detail.append(el('p','pe-warning',gate.reason));const q=quote(n);detail.append(el('strong','pe-cost',`領悟消耗 ${n.cost} 點`));if(!q.ok)detail.append(el('p','pe-warning',errors[q.reason]));const b=button('領悟此節點',()=>prepare('node',n.id),'pj-primary pe-learn');b.disabled=!q.ok;detail.append(b);}else detail.append(el('div','pe-seal','悟'),el('h3','','觀照道圖'),el('p','pe-rule','每系五層，每層三點。先領悟前層任兩點，才可進入下一層；需符合境界、區域與點數條件。'),el('p','pe-rule','選擇節點查看資格與花費。已領悟節點不能重複扣點。'));layout.append(detail);host.append(layout);
    }
    function renderPaths(){const nav=el('nav','pe-paths');for(const p of Object.values(ENLIGHTENMENT_PATHS)){const b=button('',()=>{pathId=p.id;render();host.querySelector(`[data-path="${p.id}"]`)?.focus({preventScroll:true});});b.dataset.path=p.id;b.setAttribute('aria-pressed',String(p.id===pathId));b.append(pathArt(p.id),el('strong','',p.name),el('small','',`${pathLevel(p.id)} / 20 層`));nav.append(b);}host.append(nav);
        const p=ENLIGHTENMENT_PATHS[pathId],l=pathLevel(pathId),body=el('section','pe-path-body'),identity=el('header','pe-path-identity');identity.append(pathArt(p.id),el('h3','',`${p.name} · 第 ${l} 層`),el('p','',p.description));body.append(identity);
        const road=el('ol','pe-road');for(let i=1;i<=20;i++){const n=el('li',i<=l?'is-learned':'',String(i));if(i===l)n.setAttribute('aria-current','step');road.append(n);}body.append(road);
        const goal=p.effects.find(e=>e.level>l);
        if(goal){
            const cost=p.costs.slice(l,goal.level).reduce((sum,v)=>sum+v,0);
            const gap=cost-state().enlightenment.points;
            body.append(el('p','pe-goal','下一個效果層 · 第 '+goal.level+' 層，累計需 '+cost+' 點'+(gap>0?'，尚缺 '+gap+' 點':'，點數足夠')));
        }
        const now=currentEffect(p,l),next=currentEffect(p,Math.min(20,l+1)),table=el('table','pe-effects'),heading=el('tr');['道途數值','目前','下一層'].forEach(t=>heading.append(el('th','',t)));table.append(heading);for(const k of new Set([...Object.keys(now),...Object.keys(next)])){const fmt=v=>formatBonus(k,v);const tr=el('tr');tr.append(el('th','',(names[k]||k)+(idleStats.includes(k)?'（尚未生效）':'')),el('td','',fmt(now[k])),el('td','',l>=20?'圓滿':fmt(next[k])));table.append(tr);}body.append(table,el('p','pe-rule','數值已含修行成長倍率；最終屬性仍受各項上限限制。未到下一個效果層數時，升層不增加表列數值。'));
        body.append(el('p','pe-warning',pathId==='alchemy'?'丹道的煉丹效率與煉丹成功率目前都不生效；升層仍會消耗悟道點。':pathId==='forging'?'器道的鍛造成功率只用在法寶煉製；鍛造效率不生效。':pathId==='magic'?'法道技能傷害與特殊效果不生效；暴擊傷害加成有效。':'額外特殊效果不生效。'));
        const milestones=el('details','pe-milestones');milestones.append(el('summary','','查看效果層數'));for(const e of p.effects)milestones.append(el('p','pe-rule',`第 ${e.level} 層：${Object.entries(e.bonus).map(([k,v])=>`${names[k]||k} ${formatBonus(k,v)}${k==='skillDamage'?'（尚未生效）':''}`).join('、')}`));body.append(milestones);
        if(l<20)body.append(el('strong','pe-cost',`下一層消耗 ${p.costs[l]} 悟道點`));const reason=pathReason(p);if(reason)body.append(el('p','pe-warning',reason));const b=button('領悟下一層',()=>prepare('path',p.id),'pj-primary pe-learn');b.disabled=!!reason;body.append(b);host.append(body);
    }
    function prepare(kind,id){pending={kind,id,signature:signature()};render();host.querySelector('.pe-confirm button')?.focus();}
    function confirmation(){host.querySelectorAll('button').forEach(n=>n.disabled=true);const n=pending.kind==='node'?nodes().find(n=>n.id===pending.id):ENLIGHTENMENT_PATHS[pending.id],cost=pending.kind==='node'?n.cost:n.costs[pathLevel(n.id)],box=el('section','pe-confirm');box.append(el('h3','',`確認領悟 · ${n.name}`),el('p','',`消耗 ${cost} 悟道點，完成後保存。`));if(pending.kind==='node')box.append(el('p','pe-warning','此節點目前只增加領悟紀錄，表列加成尚未生效。'));box.append(button('確認領悟',execute,'pj-primary'),button('取消',()=>{pending=null;render();}));host.append(box);box.scrollIntoView({block:'nearest'});}
    function execute(){if(busy||!pending)return;const a=pending;pending=null;if(root.PixelBattle?.active||isBattleInProgress){render();notify('戰鬥或結算期間不能領悟。');return;}if(a.signature!==signature()){render();notify('悟道點數、前置或角色條件已改變，請重新確認。');return;}const before=JSON.stringify(gameState),save=root.saveGame;busy=true;let message='',saved=false;try{root.saveGame=()=>{};if(a.kind==='node'){const r=root.CultivationExpandedUI.learn(a.id,{native:true});if(!r?.ok)throw Error(errors[r?.reason]||'未完成領悟。');}else{const p=ENLIGHTENMENT_PATHS[a.id],reason=pathReason(p);if(reason)throw Error(reason);gameState.player.enlightenment ||= {points:0,paths:{}};gameState.player.enlightenment.paths ||= {};if(!enlightenPath(a.id,{native:true}))throw Error('道途領悟未完成。');}root.saveGame=save;if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('存檔失敗，悟道點數、節點與道途已還原。');saved=true;message='領悟進度已保存。';addLog('悟道',a.kind==='node'?`已領悟 ${nodes().find(n=>n.id===a.id).name} 節點。`:`${ENLIGHTENMENT_PATHS[a.id].name} 已達第 ${pathLevel(a.id)} 層。`);}catch(e){gameState=JSON.parse(before);recalculateStats();updateUI();message=e.message;}finally{root.saveGame=save;busy=false;render();notify(message);
        if(saved){
            const node=a.kind==='node';
            root.PixelAudio?.play(node?'study_star':'study_lotus');
            const target=host.querySelector(node?'.pe-node-row [aria-pressed=true]':'.pe-road [aria-current]');
            target?.classList.add(node?'pe-light':'pe-bloom');
            requestAnimationFrame(()=>target?.scrollIntoView({block:'nearest'}));
        }
        host.querySelector('.pe-learn:enabled,.pe-tabs [aria-current=page]')?.focus({preventScroll:true});}}
    function handleKey(e){if(e.altKey||e.ctrlKey||e.metaKey)return;const group=document.activeElement?.closest('.pe-tabs,.pe-schools,.pe-stars,.pe-node-row,.pe-paths,.pe-confirm'),step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-1,ArrowDown:1}[e.key];if(!group||!step)return;const ns=[...group.querySelectorAll('button:enabled')],i=ns.indexOf(document.activeElement);if(i<0)return;e.preventDefault();ns[(i+step+ns.length)%ns.length]?.focus();}
    root.PixelEnlightenment={reset,render,handleKey};
})(window);
