(function(root){
    'use strict';
    // Presentation only: retain the actual controls and their existing event handlers.
    const roots='.pj-content,.pxs-content,#pl-body,#pw-dialog-body,#ps-slots,.po-creation-layout,.creation-skill-layout,#pvp-info-body,.pb-status-body,#pb-affix-info>ul,.pb-outcome,#how-to-play-content';
    const records=new Map(),positions=new Map(),openDetails=new WeakSet();let working=false,queued=false;
    const bodySlotOrder=['head','earring','chest','necklace','weapon','offhand','gloves','ring','legs','feet'];
    const node=(tag,cls,text)=>{const n=document.createElement(tag);n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    const visible=n=>!!n.getClientRects().length&&!n.hidden;
    const mobile=()=>root.matchMedia('(max-width:700px), (max-width:1000px) and (max-height:500px)').matches;
    // clientWidth rounds up, and a column wider than a fractional frame spills past its edge.
    const flowWidth=frame=>Math.min(frame.clientWidth,Math.floor(frame.getBoundingClientRect().width)||frame.clientWidth);
    function button(text,fn){const b=node('button','pvp-button',text);b.type='button';b.onclick=fn;return b;}
    function keyFor(host,suffix){const panel=host.closest('dialog');return `${panel?.id||'page'}:${panel?.dataset.screen||panel?.querySelector('h1,h2')?.textContent||''}:${suffix}`;}
    function stateFor(key){if(!positions.has(key))positions.set(key,{page:0,selected:''});return positions.get(key);}
    function pager(rec,label){
        const nav=node('nav','pvp-pager');nav.setAttribute('aria-label',label+'分頁');
        const prev=button('',()=>turn(rec,-1)),count=node('span','pvp-count'),next=button('',()=>turn(rec,1));
        prev.append('← ',node('span','pvp-pager-word','上一頁'));next.append(node('span','pvp-pager-word','下一頁'),' →');
        const pips=node('span','pvp-pips');pips.setAttribute('role','group');pips.setAttribute('aria-label',label+'頁碼');
        count.setAttribute('aria-live','polite');nav.append(prev,count,pips,next);rec.nav=nav;rec.prev=prev;rec.next=next;rec.count=count;rec.pips=pips;return nav;
    }
    // Long catalogues show the ends and the neighbours of the current page.
    function pipList(page,pages){
        if(pages<=7)return Array.from({length:pages},(_,i)=>i);
        const keep=new Set([0,pages-1,page-1,page,page+1]),list=[];
        for(let i=0;i<pages;i++)if(keep.has(i)){if(list.length&&i-list[list.length-1]>1)list.push(-1);list.push(i);}
        return list;
    }
    function paintPips(rec){
        const list=pipList(rec.state.page,rec.pages),signature=list.join()+':'+rec.state.page;
        if(rec.pips.dataset.signature===signature)return;
        const refocus=rec.pips.contains(document.activeElement);rec.pips.dataset.signature=signature;rec.pips.replaceChildren();
        for(const page of list){
            if(page<0){rec.pips.append(node('span','pvp-pip-gap','…'));continue;}
            const pip=button(String(page+1),()=>{rec.state.page=page;paint(rec);});pip.className='pvp-pip';pip.dataset.page=String(page);pip.setAttribute('aria-label',`第 ${page+1} 頁`);
            if(page===rec.state.page)pip.setAttribute('aria-current','page');rec.pips.append(pip);
        }
        if(refocus)rec.pips.querySelector('[aria-current]')?.focus({preventScroll:true});
    }
    function turn(rec,delta){rec.state.page=Math.max(0,Math.min(rec.pages-1,rec.state.page+delta));paint(rec);}
    function paint(rec){
        rec.state.page=Math.max(0,Math.min(rec.pages-1,rec.state.page));
        if(rec.kind==='grid')rec.items.forEach((n,i)=>n.classList.toggle('pvp-page-hidden',Math.floor(i/rec.size)!==rec.state.page));
        else rec.viewport.scrollLeft=rec.state.page*(rec.width+24);
        rec.count.textContent=`${rec.pages?rec.state.page+1:0} / ${rec.pages} 頁`;
        paintPips(rec);rec.nav.classList.toggle('pvp-one-page',rec.pages<=1);
        rec.prev.disabled=rec.state.page===0;rec.next.disabled=rec.state.page>=rec.pages-1;
        rec.host.dataset.pvpPage=String(rec.state.page+1);rec.host.dataset.pvpPages=String(rec.pages);
    }
    function restore(rec){
        if(rec.sizedDialog){rec.sizedDialog.classList.remove('pvp-fit-content');rec.sizedDialog.style.removeProperty('--pvp-content-height');}
        if(rec.source)rec.source.style.columnWidth='auto';
        for(const child of rec.original)if(rec.host.contains(child))rec.host.insertBefore(child,rec.frame);
        resize.unobserve(rec.frame);rec.frame.remove();rec.nav?.remove();rec.tools?.remove();rec.dock?.remove();
        rec.host.classList.remove('pvp-host','pvp-grid-host','pvp-flow-host','pvp-detail-scroll');delete rec.host.dataset.pvpPage;delete rec.host.dataset.pvpPages;
        for(const n of rec.host.querySelectorAll('.pvp-page-hidden,.pvp-linear,.pvp-open,.pvp-wrap,.pvp-compact-nav,.pvp-original-nav'))n.classList.remove('pvp-page-hidden','pvp-linear','pvp-open','pvp-wrap','pvp-compact-nav','pvp-original-nav');
    }
    // Tabs stay real buttons; a bar too long for the window scrolls sideways.
    function revealTab(nav){nav.querySelector('[aria-current]:not([aria-current=false]),[aria-pressed=true],.active')?.scrollIntoView({block:'nearest',inline:'center'});}
    function prepareFlow(source){
        // Read layout before writing classes: large catalogues must not force a
        // full reflow for every card or decorated text span.
        const plans=[...source.querySelectorAll('div,section,article,aside,nav,header,ul,ol,dl,figure,details')].filter(n=>!n.closest('svg,.pj-art,.pl-portrait-crop,.pw-world-art,.pw-teleport-map')).map(n=>{
            const style=getComputedStyle(n),children=[...n.children];
            const statLayout=n.closest('.pj-identity')||n.matches('.pj-core-stats,.pj-stat-rows,.pj-stat-row,.pj-attributes-heading,.ptr-discovery,.ps-resource,.px-entry-head,.px-facts,.px-progress,.ph-rack,.ph-series-row,.pm-method,.pm-stages,.po-walk-preview,.class-choice-stats,.class-choice-combat-summary');
            // Page the outer document, not the icon/label, filter and resource
            // rows inside it. Flattening those rows wastes most of each page.
            const wrap=style.display==='flex'&&style.flexDirection==='row';
            const compact=n.matches('.pa-heading,.pa-rules,.pa-rule,.pa-grades,.pa-ledger,.pq-milestones,.pq-milestones>div,.pn-points,.pm-effects,.pd-quality,.pd-bonuses,.tw-stats,.pe5-stats,.pv-stats,.px-filters,.ph-filters,.psu-health,.psu-control,.psu-threshold-value')||!children.length;
            const collection=n.matches('.pv-altar,.pe-node-row,.pg-primary,.pmount-cards,.ps-shelf,.pc-shards,.pc-resonances');
            const catalog=!n.matches('nav')&&(children.length>=4||collection&&children.length>=2)&&(children.every(child=>child.matches('button,article,.pc-slot'))||n.matches('.pc-shards,.pc-resonances'));
            return {n,children,wrap,open:/auto|scroll/.test(style.overflowY)||parseFloat(style.maxHeight)>0,linear:!statLayout&&!wrap&&!compact&&['grid','flex'].includes(style.display)&&!n.matches('nav,.pj-item-actions,.ptr-actions,.pl-dialogue-scene,.pj-art,.pl-portrait'),catalog};
        });
        for(const {n,children,open,linear,catalog,wrap} of plans){
            if(open)n.classList.add('pvp-open');if(linear)n.classList.add('pvp-linear');
            if(wrap)n.classList.add('pvp-wrap');
            if(catalog){n.classList.add('pvp-catalog');children.forEach(child=>child.classList.add('pvp-tile'));}
        }
    }
    function flow(host,key,label='內容',options={}){
        const original=[...host.childNodes],frame=node('div','pvp-frame'),source=node('div','pvp-flow'),tools=node('div','pvp-tools'),dock=node('div','pvp-dock');
        const rec={host,key,kind:'flow',original,frame,viewport:frame,source,tools,dock,state:stateFor(key),pages:1};
        for(const child of original){
            if(child.nodeType!==1){source.append(child);continue;}
            if(child.matches(options.pin||':scope>nav')){
                tools.append(child);
            }else if(options.dock&&child.matches(options.dock))dock.append(child);
            else source.append(child);
        }
        source.style.display='none';
        host.classList.add('pvp-host','pvp-flow-host');frame.append(source);if(tools.children.length)host.append(tools);host.append(frame,pager(rec,label));if(dock.children.length)host.append(dock);
        prepareFlow(source);
        const width=flowWidth(frame);source.style.width=width+'px';source.style.height='auto';source.style.columnWidth='auto';source.style.display='';
        records.set(host,rec);resize.observe(frame);fit(rec);tools.querySelectorAll('nav').forEach(revealTab);return rec;
    }
    function detailScroll(host,dockSelector='.pj-item-actions,button.pj-primary,.pj-confirm'){
        const original=[...host.childNodes],frame=node('div','pvp-detail-body'),tools=node('div','pvp-tools'),dock=node('div','pvp-dock');
        for(const child of original){
            if(child.nodeType===1&&child.matches('.pj-back,.pj-bag-return,.ped-back-overview,.pj-inspect-reset'))tools.append(child);
            else if(child.nodeType===1&&child.matches(dockSelector))dock.append(child);
            else frame.append(child);
        }
        host.classList.add('pvp-host','pvp-detail-scroll');
        if(tools.children.length)host.append(tools);host.append(frame);if(dock.children.length)host.append(dock);
        records.set(host,{host,kind:'scroll',original,frame,tools,dock});
    }
    function grid(host,key,label='清單'){
        const original=[...host.childNodes],frame=node('div','pvp-frame pvp-grid');frame.append(...original);
        const rec={host,key,kind:'grid',original,frame,state:stateFor(key),pages:1,items:[],size:1};
        host.classList.add('pvp-host','pvp-grid-host');host.append(frame,pager(rec,label));records.set(host,rec);resize.observe(frame);fit(rec);return rec;
    }
    function fit(rec){
        if(rec.kind==='scroll')return;
        if(!visible(rec.host))return;
        if(rec.kind==='grid'){
            const all=[...rec.frame.children];all.forEach(n=>n.classList.remove('pvp-page-hidden'));
            rec.items=all.filter(n=>!n.hidden&&getComputedStyle(n).display!=='none');
            const bag=rec.host.matches('.pj-bag-grid'),roster=rec.host.id==='class-selection';
            const rect=rec.frame.getBoundingClientRect(),bodySlots=rec.host.matches('.pj-slots')&&rect.width>=520&&rect.height>=300;
            const rowsOnly=rec.host.matches('.pj-reading-list');
            const singleRoster=roster&&root.matchMedia('(min-width:1001px) and (min-height:561px)').matches;
            const columns=singleRoster?1:rowsOnly?1:rec.host.matches('.px-index')?(rect.width>=300&&rect.width<380?2:1):roster?3:bodySlots?3:rec.host.matches('.pj-slots')?Math.min(2,Math.max(1,Math.floor((rect.width+8)/128))):Math.max(1,Math.floor((rect.width+8)/(bag?(mobile()?88:104):mobile()?120:rec.host.matches('.pj-shop-shelves')?176:145)));
            const height=rowsOnly?64:rec.host.matches('.px-index')?50:rec.host.matches('.pj-shop-shelves')&&!mobile()?148:singleRoster?54:roster?84:rec.host.matches('.pk-recipes')?(innerHeight<=500?56:130):bag?104:rec.host.matches('.pj-slots')?112:100;
            // 上下捲動：所有項目都排進格線，不再切頁。
            const needed=Math.max(1,Math.ceil(rec.items.length/columns)),room=Math.max(1,Math.floor((rect.height+8)/(height+8))),fits=!bodySlots&&needed<=room;
            // 放得下時維持原本撐滿的格線；放不下才改成固定列高並捲動。
            const rows=bodySlots?5:fits?(roster?needed:room):needed;rec.frame.classList.toggle('pvp-fits',fits);rec.pageStep=columns*room;
            rec.frame.classList.toggle('pvp-body-slots',bodySlots);
            rec.size=Math.max(bodySlots?10:columns*rows,rec.items.length,1);rec.frame.style.setProperty('--pvp-cols',columns);rec.frame.style.setProperty('--pvp-rows',rows);rec.frame.style.setProperty('--pvp-row-h',height+'px');
            rec.pages=Math.max(1,Math.ceil(rec.items.length/rec.size));
            rec.nav.classList.add('pvp-single-page');
            const selected=rec.items.find(n=>n.getAttribute('aria-pressed')==='true');
            const id=selected?(Object.values(selected.dataset).join(':')||selected.textContent):'';
            if(id&&id!==rec.state.selected){rec.state.selected=id;rec.reveal=selected;}
        }else{
            fitContentDialog(rec);
            rec.width=flowWidth(rec.frame);const height=rec.frame.clientHeight;
            if(rec.width<=0||height<=0)return;
            // 上下捲動：內容是一份直向文件，由外框捲動。
            rec.source.style.width=rec.width+'px';rec.source.style.height='auto';rec.source.style.columnWidth='auto';rec.pages=1;
            if(rec.pages===1){
                rec.nav.classList.add('pvp-single-page');
                if(rec.sizedDialog){
                    const top=rec.source.getBoundingClientRect().top;
                    const bottom=Math.max(top,...[...rec.source.children].filter(visible).map(n=>n.getBoundingClientRect().bottom));
                    const height=rec.sizedDialog.getBoundingClientRect().height;
                    const chrome=height-rec.frame.clientHeight;
                    rec.sizedDialog.style.setProperty('--pvp-content-height',Math.min(height,chrome+Math.max(80,Math.ceil(bottom-top)+8))+'px');
                }
            }
        }
        paint(rec);
        // 重新繪製後回到原本的捲動位置；新選取的項目捲進畫面。
        if(!rec.scrollBound){rec.scrollBound=true;rec.frame.addEventListener('scroll',()=>{if(rec.frame.clientHeight)rec.state.scroll=rec.frame.scrollTop;},{passive:true});}
        // 外框被隱藏再顯示（例如手機看完詳情返回）會歸零，這裡補回去。
        if(rec.frame.clientHeight&&Math.abs(rec.frame.scrollTop-(rec.state.scroll||0))>1)rec.frame.scrollTop=rec.state.scroll||0;
        if(rec.reveal){const item=rec.reveal;rec.reveal=null;if(item.isConnected)item.scrollIntoView({block:'nearest'});}
    }
    function fitContentDialog(rec){
        // Only a page's main flow controls the window size. Item details share
        // their window with a list and must not shrink that list's available space.
        if(!rec.host.matches('.pj-content,.pxs-content,#pl-body,#pw-dialog-body,#pvp-info-body,.pb-status-body,#pb-affix-info>ul,#how-to-play-content'))return;
        const dialog=rec.host.closest('dialog')||rec.host.closest('.modal-content');if(!dialog)return;
        rec.sizedDialog=dialog;dialog.classList.remove('pvp-fit-content');rec.nav.classList.remove('pvp-single-page');
        const limit=dialog.getBoundingClientRect().height;
        rec.source.style.width=flowWidth(rec.frame)+'px';rec.source.style.height='auto';rec.source.style.columnWidth='auto';
        const needed=Math.ceil(Math.max(rec.source.getBoundingClientRect().height,rec.source.scrollHeight))+8;
        rec.nav.classList.toggle('pvp-single-page',needed<=rec.frame.clientHeight);
        const chrome=dialog.getBoundingClientRect().height-rec.frame.clientHeight;
        dialog.style.setProperty('--pvp-content-height',Math.min(limit,chrome+Math.max(80,needed))+'px');
        dialog.classList.add('pvp-fit-content');
    }
    function activeFilter(host){return [...host.querySelectorAll('nav [aria-pressed=true],nav [aria-current]')].map(n=>n.textContent.trim()).join('|');}
    function sections(host,items,labels,key,first=0){
        const state=stateFor(key),nav=node('nav','pvp-section-tabs');nav.setAttribute('aria-label','內容分類');
        const select=index=>{state.section=index;host.dataset.pvpSection=String(index);items.forEach((item,i)=>item.classList.toggle('pvp-section-hidden',i!==index));[...nav.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));fitAll();};
        labels.forEach((label,i)=>nav.append(button(label,()=>select(i))));host.prepend(nav);select(state.section||first);
    }
    function info(title,fill){
        let dialog=document.getElementById('pvp-info');if(!dialog){dialog=node('dialog','pvp-dialog');dialog.id='pvp-info';const title=node('h2','','出生技能說明'),body=node('div');body.id='pvp-info-body';dialog.append(title,body,button('返回方案',()=>dialog.close()));document.body.append(dialog);}
        delete dialog.dataset.content;
        dialog.querySelector('h2').textContent=title;dialog.querySelector('h2').id='pvp-info-title';dialog.setAttribute('aria-labelledby','pvp-info-title');dialog.querySelector(':scope>button').textContent='返回';
        const body=dialog.querySelector('#pvp-info-body');body.replaceChildren();fill(body,dialog);
        if(!dialog.open)dialog.showModal();schedule(body);
    }
    function explainSkills(option){
        info('出生技能說明',(body,dialog)=>{
            dialog.dataset.content='birth-skills';
            let index=0;
            for(const row of option.querySelectorAll('.creation-skill-row')){
                const card=node('section','pvp-birth-skill'),heading=node('div','pvp-birth-skill-heading');
                heading.append(node('span','pvp-birth-skill-number',String(++index).padStart(2,'0')),node('h3','',row.querySelector('b').textContent));
                card.append(heading,node('p','',row.querySelector('small').textContent));body.append(card);
            }
        });
    }
    // 戰鬥畫面剛打開的一瞬間不接受「技能與狀態」「交戰紀錄」的點擊：連點「確認挑戰」時第二下會落在剛出現的按鈕上，誤開視窗並讓戰鬥暫停。
    // 判斷方式：連點的第二下（detail≥2），或觸控在開啟後 0.4 秒內的點擊。用事件自己的時間戳，不受遊戲計時影響。
    let battleOpenedAt=-1e9;const justOpened=e=>!!e&&(e.detail>=2||e.pointerType==='touch'&&e.timeStamp-battleOpenedAt<400);
    function battleTools(preparing=false){
        const panel=document.getElementById('pb-screen');if(!panel||(!preparing&&!panel.open))return;panel.classList.add('pvp-battle');
        let bar=panel.querySelector('.pvp-battle-tools');
        if(!bar){bar=node('nav','pvp-battle-tools');const select=node('select');select.setAttribute('aria-label','查看戰鬥對象');
            const details=button('技能與狀態',e=>{if(justOpened(e))return;const cards=[...panel.querySelectorAll('.pb-floating-card')],card=cards[Number(select.value)];if(!card)return;info(card.querySelector('h2').textContent+' · 當前狀態',(body,dialog)=>{body.append(node('p','',card.querySelector('.pb-hp-text').textContent));const controls=[...card.querySelectorAll('button:not(.pb-live-status)')].filter(n=>!n.hidden);for(const control of controls){const b=button(control.getAttribute('aria-label')||control.title||control.textContent,()=>{dialog.close();control.click();});body.append(b);}if(!controls.length)body.append(node('p','','目前沒有額外技能或效果。'));});});
            const log=button('交戰紀錄',e=>justOpened(e)||info('交戰紀錄 · 開啟時的紀錄',body=>{body.append(node('p','',panel.querySelector('.pb-enemy-details').textContent));const list=node('ol');for(const item of [...panel.querySelectorAll('#pb-combat-log>li')].reverse())list.append(item.cloneNode(true));body.append(list);}));
            bar.append(select,details,log);panel.querySelector('.pb-header').after(bar);select.onchange=()=>battleTools();
        }
        const cards=[...panel.querySelectorAll('.pb-floating-card')],select=bar.querySelector('select'),previous=select.value;
        if(select.children.length!==cards.length){select.replaceChildren();cards.forEach((card,i)=>{const o=node('option','',(card.querySelector('.pb-name-base')||card.querySelector('h2'))?.textContent||'戰鬥對象');o.value=String(i);select.append(o);});select.value=Number(previous)<cards.length?previous||'0':'0';}
        cards.forEach((card,i)=>{const label=(card.querySelector('.pb-name-base')||card.querySelector('h2'))?.textContent||'戰鬥對象';if(select.children[i].textContent!==label)select.children[i].textContent=label;});
        cards.forEach((card,i)=>card.classList.toggle('pvp-actor-hidden',!card.matches('.pb-player-card')&&i!==Number(select.value)));
        bar.querySelector('button').disabled=panel.dataset.phase!=='combat';select.disabled=panel.dataset.phase!=='combat';
    }
    function enhance(host){
        const dialog=host.closest('dialog,.screen-overlay,#how-to-play-modal');if(!dialog||(dialog.tagName==='DIALOG'?!dialog.open:!visible(dialog)))return;
        if(!dialog.classList.contains('pvp-dialog'))dialog.classList.add('pvp-dialog');
        // The chest stage lays itself out on one screen.
        if(host.querySelector(':scope>.pcs-stage'))return;
        // The talent graph uses its own scrolling pane with fixed controls.
        if(host.querySelector(':scope > .ct-scroll'))return;
        const screen=dialog.dataset.screen,base=keyFor(host,activeFilter(host));
        if(host.id==='how-to-play-content'){
            flow(host,base+':help:'+host.querySelector('.how-to-play-panel:not([style*="none"])')?.id,'說明');
        }else if(host.matches('.po-creation-layout')){
            const difficulty=document.getElementById('px-creation-difficulty');if(!difficulty)return;host.append(difficulty);
            const identity=host.querySelector('.po-identity'),preview=host.querySelector('.po-class-preview');
            sections(host,[identity,preview,difficulty],['名號與職業','職業詳情','遊戲難度'],base+':creation',root.matchMedia('(min-width:1001px) and (min-height:561px)').matches?1:0);
            grid(host.querySelector('#class-selection'),base+':classes','職業');flow(preview,base+':class-info','職業詳情');flow(difficulty,base+':difficulty','難度說明');
        }else if(host.matches('.creation-skill-layout')){
            // Three alternatives belong in one comparison, not a paged document.
            [...host.querySelectorAll('.creation-skill-option,.creation-skill-option-placeholder')].forEach((option,index)=>{
                option.style.setProperty('--pvp-skill-choice',index+1);
                if(!option.matches('.creation-skill-option')){
                    if(!option.previousElementSibling?.matches('.creation-skill-option-placeholder')){
                        const generate=button('生成這組招式',()=>document.getElementById('randomize-skills-btn').click());
                        option.querySelector('span')?.replaceWith(generate);
                    }
                    return;
                }
                const info=button('查看三式說明',()=>explainSkills(option));info.classList.add('pvp-skill-info');
                info.style.setProperty('--pvp-skill-choice',index+1);option.after(info);
            });
        }else if(host.id==='ps-slots'){
            const list=host.querySelector('.ps-grid'),actions=host.querySelector('.ps-actions');
            const close=[...actions.children].find(n=>n.textContent==='關閉');if(close){close.classList.add('pvp-slots-close');host.append(close);}
            sections(host,[list,actions],['九職業名冊','備份與恢復'],base+':slots');grid(list,base+':roster','角色');flow(actions,base+':backups','備份操作');
        }else if(host.id==='pw-dialog-body'&&host.querySelector('.pw-menu-sections,.pw-localmap')){
            // The travel menu holds at most nine entries: its own list scrolls, while search and tabs stay put.
        }else if(host.id==='pw-dialog-body'&&host.querySelector('.pw-world-art,.pw-teleport-map')){
            const map=host.querySelector('.pw-world-art,.pw-teleport-map'),layout=map.closest('.pw-atlas-layout,.pw-teleport-atlas'),detail=host.querySelector('.pw-world-detail,.pw-teleport-detail');
            layout.classList.add('pvp-map-layout');const chart=layout.firstElementChild;
            let picker=chart.querySelector('.pvp-map-picker');if(!picker){picker=node('select','pvp-map-picker');picker.setAttribute('aria-label','選擇地點');const empty=node('option','','選擇地點查看路線');empty.value='';picker.append(empty);for(const [i,pin]of [...map.querySelectorAll('button')].entries()){const o=node('option','',pin.textContent);o.value=String(i);o.disabled=pin.disabled;picker.append(o);}picker.onchange=()=>{const pin=map.querySelectorAll('button')[Number(picker.value)];if(picker.value!==''&&pin)pin.click();};chart.prepend(picker);}
            if(!map.dataset.pvpPinned){map.dataset.pvpPinned='1';stateFor(base+':map').section=0;map.addEventListener('click',e=>{if(!e.target.closest('button'))return;stateFor(base+':map').section=1;schedule(host);});}
            sections(host,[chart,detail],['全圖與地點','路線與詳情'],base+':map');flow(detail,base+':map-detail','地點詳情');
        }else if(host.matches('.pj-content')&&screen==='codex'&&host.querySelector('.px-monster-body>.px-index')){
            // The index pages beside its entry, so choosing a monster never changes page.
            host.classList.add('pvp-codex-split');
            const tools=node('div','pvp-tools pvp-codex-tools'),tabs=host.querySelector(':scope>nav');if(tabs){host.prepend(tools);tools.append(tabs);revealTab(tabs);}
            grid(host.querySelector('.px-index'),base+':monsters','妖獸');
            flow(host.querySelector('.px-entry'),base+':monster:'+host.querySelector('.px-entry h3')?.textContent,'條目內容');
        }else if(host.matches('.pj-content')&&['alchemy','forging'].includes(screen)&&host.querySelector('.pk-layout')){
            host.classList.add('pvp-crafting');
            grid(host.querySelector('.pk-recipes'),base+':recipes','配方');
            flow(host.querySelector('.pk-bench'),base+':recipe:'+host.querySelector('.pk-bench h3')?.textContent,'配方詳情',{pin:'.pk-back',dock:'.pk-start,.pk-confirm'});
        }else if(host.matches('.pj-content')&&['bag','shop','character','skills'].includes(screen)){
            host.classList.add('pvp-workbench');const workspace=host.querySelector('.pj-workspace');if(!workspace)return;
            const list=workspace.querySelector('.pj-list'),detail=workspace.querySelector('.pj-detail');
            if(!detail.childNodes.length)detail.append(node('p','pvp-empty-detail','選擇清單中的項目，即可查看詳情與操作。'));
            if(screen==='bag'){
                const tools=host.querySelector('.pj-inventory-tools');workspace.before(tools);
                const loadout=workspace.querySelector('.pj-bag-loadout');loadout.classList.add('pvp-bag-loadout');
                if(!tools.querySelector('.pvp-equipment-link')){const link=button('已穿戴裝備',()=>root.PixelJourney.open('character'));link.classList.add('pvp-equipment-link');tools.append(link);}
                grid(list,base+(list.matches('.pj-reading-list')?':rows':':items'),'行囊');
            }else if(screen==='character'){
                const slots=list.querySelector('.pj-slots'),hero=slots.querySelector(':scope>.pj-hero');
                // The character summary spans a whole row and is not an item.
                // Keep it outside the ten paginated equipment slots.
                if(hero){slots.before(hero);slots.style.setProperty('--pvp-portrait','url('+JSON.stringify(hero.querySelector('img').src)+')');}
                for(const slot of bodySlotOrder){const item=slots.querySelector('[data-equipment-slot="'+slot+'"]');if(item)slots.append(item);}
                grid(slots,base+':slots','裝備部位');
            }
            else grid(list,base+':items',screen==='shop'?'商品':'技能');
            detailScroll(detail);
            if(mobile()&&openDetails.has(dialog)){dialog.classList.add('pj-detail-open');openDetails.delete(dialog);if(!detail.contains(document.activeElement)){detail.tabIndex=-1;detail.focus({preventScroll:true});}}
            if(!detail.querySelector('.pvp-return')){const back=button('← 返回清單',()=>{dialog.classList.remove('pj-detail-open');fitAll();list.querySelector('[aria-pressed=true]:not(.pvp-page-hidden)')?.focus({preventScroll:true});});back.classList.add('pvp-return');(detail.querySelector('.pvp-tools')||detail).prepend(back);}
        }else if(screen==='reward'&&host.matches('.pj-content')){
            detailScroll(host,'button');
        }else if(host.matches('.ptr-ledger')){
            const book=host.querySelector('.ptr-book');
            flow(host,base+':'+(book?.dataset.receipt||'ledger')+':'+(book?.dataset.state||''),'尋寶內容',{pin:'.ptr-heading'});
        }else flow(host,base,'內容',{pin:'nav',dock:screen==='reward'?'button':'button.pj-primary'});
    }
    function teardown(host){
        for(const [element,rec] of records)if(!element.isConnected){resize.unobserve(rec.frame);records.delete(element);}
        for(const [element,rec] of [...records].reverse())if(element===host||host.contains(element)){restore(rec);records.delete(element);}
        host.classList.remove('pvp-workbench','pvp-crafting','pvp-codex-split');host.querySelector(':scope>.pvp-codex-tools')?.replaceWith(...host.querySelector(':scope>.pvp-codex-tools').children);
        host.querySelectorAll('.pvp-return,.pvp-select,.pvp-section-tabs,.pvp-skill-info').forEach(n=>n.remove());
        host.querySelectorAll('.pvp-catalog,.pvp-tile,.pvp-longtile').forEach(n=>n.classList.remove('pvp-catalog','pvp-tile','pvp-longtile'));
    }
    function refresh(host){
        if(working)return;
        // The observer schedules these again on opening or unhiding.
        if(host.closest('#pb-screen')&&(host.hidden||host.closest('dialog:not([open])')))return;
        working=true;observer.disconnect();const focused=document.activeElement;
        try{teardown(host);enhance(host);for(const rec of records.values())if(rec.host===host||host.contains(rec.host))fit(rec);if(focused!==document.body&&focused?.isConnected&&focused.checkVisibility())focused.focus({preventScroll:true});}finally{observer.observe(document.body,watch);working=false;}
    }
    function fitAll(){if(working)return;working=true;observer.disconnect();try{for(const rec of records.values())if(rec.host.isConnected)fit(rec);}finally{observer.observe(document.body,watch);working=false;}}
    const pending=new Set(),watch={childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['hidden','open','data-detail','data-screen','data-phase']};
    function schedule(host){pending.add(host);if(queued)return;queued=true;queueMicrotask(()=>{queued=false;for(const host of pending)if(host.isConnected)refresh(host);pending.clear();});}
    const observer=new MutationObserver(changes=>{
        for(const change of changes){
            const target=change.target.nodeType===1?change.target:change.target.parentElement;
            if(target?.closest('.pvp-pager'))continue;
            // Atlas fallbacks are hidden one image at a time as assets load.
            // Their boxes are fixed; rebuilding a 156-card list for each load
            // causes seconds of unnecessary layout and loses keyboard focus.
            if(change.attributeName==='hidden'&&target?.closest('.pj-art,.pu-atlas,.pu-hero,.pl-portrait'))continue;
            if(target?.id==='pb-screen'&&['open','data-phase'].includes(change.attributeName))battleTools();
            const host=target?.closest(roots);if(host)schedule(host);
            // Notices arrive after conversation rendering and occupy real space.
            // Refit the body when header/footer content changes as well.
            else if(target?.closest('#pl-feedback,.pj-notice'))target.closest('dialog')?.querySelectorAll(roots).forEach(schedule);
            for(const n of change.addedNodes||[])if(n.nodeType===1){if(n.matches(roots))schedule(n);n.querySelectorAll?.(roots).forEach(schedule);if(n.matches('#pb-screen,.pb-extra-hud'))battleTools();}
            if(change.attributeName==='open'&&target.matches('dialog')){if(target.matches(roots))schedule(target);target.querySelectorAll(roots).forEach(schedule);}
        }
    });
    let fitting=false;
    function scheduleFit(){if(fitting)return;fitting=true;requestAnimationFrame(()=>{fitting=false;fitAll();});}
    const resize=new ResizeObserver(scheduleFit);
    document.addEventListener('click',event=>{
        if(!mobile())return;
        // The slot shortcut inside the effects sheet goes back to the worn-slot list.
        const toSlots=event.target.closest('#pj-panel .ped-jump-slots');if(toSlots){toSlots.closest('#pj-panel').classList.remove('pj-detail-open');scheduleFit();return;}
        const item=event.target.closest('.pj-bag-grid [data-item-id],.pj-slots [data-equipment-slot],.pj-expand-bag,.pj-skills .pj-skill-choice,.pj-list [data-shop-index],.ped-jump-effects,.ped-back-overview');
        const dialog=item?.closest('#pj-panel');if(dialog)openDetails.add(dialog);
        // The effects shortcut re-renders nothing, so open the detail sheet directly.
        if(dialog&&item.matches('.ped-jump-effects')){dialog.classList.add('pj-detail-open');openDetails.delete(dialog);scheduleFit();}
    },true);
    document.addEventListener('keydown',event=>{
        if(event.altKey||event.ctrlKey||event.metaKey||event.target.matches('input,select,textarea'))return;
        for(const rec of records.values())if(rec.kind==='grid'&&rec.frame.contains(event.target)){
            const body=rec.frame.classList.contains('pvp-body-slots'),items=body?bodySlotOrder.map(slot=>rec.items.find(n=>n.dataset.equipmentSlot===slot)):rec.items;
            const current=items.findIndex(n=>n===event.target||n?.contains(event.target)),layout=getComputedStyle(rec.frame),columns=layout.display==='grid'&&layout.gridTemplateColumns.split(' ').length||Number(rec.frame.style.getPropertyValue('--pvp-cols'))||1; // styles may override the planned column count
            const steps=body?{ArrowLeft:current%2?-1:0,ArrowRight:current%2?0:1,ArrowUp:current>=2?-2:0,ArrowDown:current<8?2:0}:{ArrowLeft:-1,ArrowRight:1,ArrowUp:-columns,ArrowDown:columns};
            const step={...steps,PageUp:-(rec.pageStep||rec.size),PageDown:rec.pageStep||rec.size}[event.key];
            if(current<0||step===undefined)return;let index=Math.max(0,Math.min(items.length-1,current+step));
            // Empty slots cannot take focus; stop on the nearest real entry instead of dropping focus.
            const focusable=n=>n?.matches?.('button:not(:disabled),a[href],[tabindex]:not([tabindex="-1"])');while(index!==current&&!focusable(items[index]))index+=index>current?-1:1;const item=items[index];
            event.preventDefault();event.stopImmediatePropagation();item.focus({preventScroll:true});item.scrollIntoView({block:event.key.startsWith('Page')?'start':'nearest'});return;
        }
    },true);
    document.addEventListener('focusin',event=>{
        for(const rec of records.values())if(rec.kind==='flow'&&rec.source.contains(event.target)&&visible(event.target)&&visible(rec.host)){
            const rect=event.target.getBoundingClientRect(),frame=rec.frame.getBoundingClientRect();
            // Mouse focus must not move a control between pointerdown and click.
            if(rect.left>=frame.left&&rect.right<=frame.right)return;
            const page=Math.floor((rect.left-frame.left+rec.frame.scrollLeft+1)/(rec.width+24));
            if(page!==rec.state.page){rec.state.page=Math.max(0,page);paint(rec);}
        }
    });
    root.addEventListener('resize',scheduleFit);document.addEventListener('load',event=>{if(event.target.tagName==='IMG'&&event.target.closest(roots))scheduleFit();},true);
    document.addEventListener('DOMContentLoaded',()=>{
        observer.observe(document.body,watch);document.querySelectorAll(roots).forEach(schedule);
        const entryObserver=new MutationObserver(changes=>{for(const change of changes)change.target.querySelectorAll(roots).forEach(schedule);});
        document.querySelectorAll('#character-creation,#skill-selection').forEach(n=>entryObserver.observe(n,{attributes:true,attributeFilter:['style']}));
        const help=document.getElementById('how-to-play-modal');if(help){
            const helpObserver=new MutationObserver(()=>schedule(help.querySelector('#how-to-play-content')));
            helpObserver.observe(help,{attributes:true,attributeFilter:['class']});help.querySelectorAll('.how-to-play-panel').forEach(n=>helpObserver.observe(n,{attributes:true,attributeFilter:['style']}));
        }
    });
    root.PixelPages={refresh,fit:fitAll,prepareBattle:()=>{battleOpenedAt=new Event('open').timeStamp;battleTools(true);}};
})(window);
