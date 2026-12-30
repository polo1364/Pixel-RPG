/* 行動日誌：每次存檔時比對前後的資源與物品，任何來源的獲得、花費、分解與戰鬥都會記下。 */
(function(root){
    'use strict';
    const KEY='pixel_rpg_activity',UI_KEY='pixel_rpg_activity_ui',KEEP=300;
    const kinds=[['all','全部'],['gain','獲得'],['salvage','分解'],['battle','戰鬥'],['other','其他']];
    const tags={gain:'獲得',salvage:'分解',battle:'戰鬥',other:'其他'};
    const MATERIALS={enhanceStone:'強化石',reforgeStone:'重鑄石',evolutionStone:'進化石',eternalSource:'永恆之源',fragment:'裝備碎片'};
    const CRAFT={herb:'靈草',spirit_stone:'材料靈石',monster_core:'妖丹',rare_herb:'珍草',iron:'玄鐵',rare_metal:'精金'};
    const TYPED={equipment:'裝備碎片',card:'卡牌碎片',companion:'隨從碎片',elemental:'元素碎片',dragon:'龍族碎片',mecha:'機械族碎片',void:'虛空族碎片',reincarnation:'輪迴碎片'};
    const FAMILY={dragon:'龍族碎片',mecha:'機械族碎片',void:'虛空族碎片'};
    const CHALLENGES={tower:'無盡塔',fiveElement:'五行秘境',timeDungeon:'時辰秘境',dungeon:'副本',longform:'續作',heart:'心魔試煉',tribulation:'渡劫'};
    // 其餘 addLog 類型多半是戰鬥過程或介面提示，不進這份日誌。
    const NOTABLE=new Set(['升級','境界','渡劫','悟道','靈根','命格','稱號','任務','商店','使用','裝備','強化','重鑄','重鐄','煉丹','煉器','靈丹','融合','功法','心魔','天賦','星辰','成就','兌換','休息','寵物','隨從','生肖','卡牌','賣出','寶箱','用藥']);
    const IN_BATTLE=new Set(['升級','境界','稱號','成就']);
    const FAILED=/^\s*[❌❓⚠]|不足|不存在|已達|無法|錯誤|失敗：|請先|尚未|沒有/u;

    let entries=[],owner='',baseline=null,notes=[],fights=[],cause='',timer=0,writer=0,serial=0;
    let host,list,toggle,ticker,badge,grow,filter='all',open=false,unseen=0,tickTimer=0,waiting=null;

    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    const phone=()=>document.documentElement.hasAttribute('data-px-phone');
    const compact=()=>phone()||!root.matchMedia('(min-width:901px) and (min-height:561px)').matches;
    const num=v=>Number.isFinite(Number(v))?Number(v):0;
    const identity=()=>gameState?.player?.class?gameState.player.class+'|'+gameState.player.name:'';
    function read(key){try{return JSON.parse(localStorage.getItem(key))||{};}catch{return {};}}
    function write(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{/* 日誌寫不進去時只留在本次旅程。 */}}
    function plain(value){
        let text=String(value??'');
        if(/[<&]/.test(text))text=new DOMParser().parseFromString(text,'text/html').body.textContent;
        return text.replace(/\p{Extended_Pictographic}|[\uFE0F\u200D]/gu,'').replace(/金幣/g,'靈石').replace(/\s+/g,' ').trim();
    }

    /* ---------- 帳目 ---------- */
    function snapshot(){
        const g=gameState,p=g.player,totals=new Map(),things=new Map();
        const total=(name,value)=>totals.set(name,(totals.get(name)||0)+num(value));
        const each=(source,names)=>{for(const [key,value]of Object.entries(source||{}))if(names[key])total(names[key],value);};
        total('靈石',p.gold);total('裝備碎片',p.shards);total('隨從碎片',g.companions?.shards);total('輪迴碎片',g.iteration?.reincarnationShards);
        each(g.materials,MATERIALS);each(p.shardsByType,TYPED);each(g.pets?.shards,FAMILY);each(p.alchemy?.materials,CRAFT);each(p.forging?.materials,CRAFT);
        const grades=root.CultivationCardSystem?.cardGrades||[];
        for(const [key,value]of Object.entries(g.cards?.shards||{}))total((grades.find(x=>x.id===key)?.name||'')+'卡牌碎片',value);
        for(const value of Object.values(g.zodiac?.shards||{}))total('生肖碎片',value);
        const thing=(key,name,count,color)=>{if(!name)return;const old=things.get(key);if(old)old.count+=count;else things.set(key,{name:plain(name),count,color});};
        const gear=item=>{if(!item||typeof item!=='object')return;
            const worn=typeof isPlayerEquipment==='function'&&isPlayerEquipment(item);
            thing(worn?'e:'+item.id:'i:'+item.name,item.name,worn?1:Math.max(1,num(item.quantity||item.count)||1),worn&&typeof getEquipmentRarityColor==='function'?getEquipmentRarityColor(item.rarity):'');};
        // 穿在身上與等待歸還的裝備都算持有，換裝才不會被記成得失。
        (g.inventory||[]).forEach(gear);new Set(Object.values(p.equipment||{})).forEach(gear);(p.pendingEquipmentReturns||[]).forEach(x=>gear(x?.item||x));
        (g.cards?.collection||[]).forEach(c=>thing('c:'+c.uuid,c.name,1,typeof getCardRarityColor==='function'?getCardRarityColor(c.rarity):''));
        (g.pets?.collection||[]).forEach(c=>thing('p:'+c.instanceId,c.name,1,''));
        (g.companions?.owned||[]).forEach(c=>thing('f:'+(c.instanceId||c.uuid||c.id),c.name,1,''));
        const c=p.cultivation||{};
        return {totals,things,level:num(p.level),exp:num(p.exp),next:num(p.expToNext),stage:c.realm+'/'+c.layer,dao:num(c.cultivationExp),iteration:num(g.iteration?.count)};
    }
    function compare(a,b){
        const gains=[],costs=[];
        if(b.level===a.level){if(b.exp>a.exp)gains.push({name:'歷練',count:b.exp-a.exp,tone:'exp'});}
        else if(b.level===a.level+1)gains.push({name:'歷練',count:Math.max(0,a.next-a.exp)+b.exp,tone:'exp'});
        if(a.stage===b.stage&&b.dao>a.dao)gains.push({name:'修為',count:b.dao-a.dao,tone:'exp'});
        for(const name of new Set([...a.totals.keys(),...b.totals.keys()])){
            const d=(b.totals.get(name)||0)-(a.totals.get(name)||0);
            if(d)(d>0?gains:costs).push({name,count:Math.abs(d),tone:name==='靈石'?'gold':name.includes('碎片')?'shard':'material'});
        }
        for(const key of new Set([...a.things.keys(),...b.things.keys()])){
            const x=a.things.get(key),y=b.things.get(key),d=(y?.count||0)-(x?.count||0),known=y||x;
            if(d)(d>0?gains:costs).push({name:known.name,count:Math.abs(d),tone:'item',color:known.color||''});
        }
        const tidy=rows=>rows.filter(r=>Math.floor(r.count)>0).map(r=>({...r,count:Math.floor(r.count)}));
        return {gains:tidy(gains),costs:tidy(costs)};
    }

    /* ---------- 記錄 ---------- */
    function schedule(){if(!timer)timer=setTimeout(flush,0);}
    function note(type,message){
        if(type==='分解'||NOTABLE.has(type)&&(!root.PixelBattle?.active||IN_BATTLE.has(type))){
            const text=plain(message);
            if(!text||FAILED.test(String(message))||/^當前碎片|^=+/.test(text))return;
            // 每日任務每動一步都會回報，只留完成與領取。
            if(type==='任務'&&!/完成|領取|獲得/.test(text))return;
            notes.push({type,text});schedule();
        }
    }
    function because(text){cause=text;}
    function touch(){schedule();}
    function battle(record){
        if(!record)return;const c=record.challenge;
        fights.push({won:record.outcome==='victory',name:plain(record.enemyName),place:c?(CHALLENGES[c.kind]||'試煉')+(c.kind==='tower'?`第 ${c.floor} 層`:''):''});schedule();
    }
    function settled(){return !(root.PixelBattle?.deferring||root.PixelTreasure?.deferring||root.PixelIteration?.deferring);}
    function rebase(){notes=[];fights=[];cause='';baseline=identity()?snapshot():null;}
    function adopt(){
        const id=identity();if(!id)return false;
        if(id!==owner){owner=id;const saved=read(KEY)[id];entries=Array.isArray(saved)?saved.filter(e=>e&&tags[e.kind]):[];serial=entries.reduce((m,e)=>Math.max(m,num(e.id)),0);unseen=0;baseline=null;paint();}
        if(!baseline)baseline=snapshot();
        return true;
    }
    function flush(){
        timer=0;
        // 交易進行到一半時不對帳，等它存檔完成再一起看。
        if(!settled()||root.PixelSlotsUI?.suspended)return;
        const fresh=identity()!==owner;if(!adopt())return;
        const now=snapshot(),diff=compare(baseline,now),reborn=now.iteration>baseline.iteration;
        const texts=notes,bouts=fights,why=cause;baseline=now;notes=[];fights=[];cause='';
        if(fresh)return;
        if(reborn){add({kind:'other',title:`完成第 ${now.iteration} 次迭代`,gains:[],costs:[]});return;}
        const salvaged=texts.filter(t=>t.type==='分解'),others=texts.filter(t=>t.type!=='分解');
        const bout=bouts.at(-1);
        for(const t of salvaged.slice(0,bout?undefined:-1))add({kind:'salvage',title:t.text,gains:[],costs:[]});
        if(bout){
            add({kind:'battle',won:bout.won,title:`${bout.place?bout.place+' · ':''}${bout.won?'戰勝':'敗給'} ${bout.name}`,...diff});
            for(const t of others)add({kind:'other',title:t.text,gains:[],costs:[]});return;
        }
        if(salvaged.length){
            const title=salvaged.at(-1).text.replace(/[，,：:]\s*(共)?(獲得|取得|得到).*$/,'');
            // 被分解的東西已寫在標題，不必再列為失去；一次分解多件時才列出。
            add({kind:'salvage',title,gains:diff.gains,costs:diff.costs.filter(c=>!title.includes(c.name))});
            for(const t of others)add({kind:'other',title:t.text,gains:[],costs:[]});return;
        }
        // 沒有原因的零散變動（例如靜坐累積的修為）不逐筆洗版。
        const moved=diff.gains.length||diff.costs.length,lead=why||others[0]?.text;
        if(moved&&!lead&&!diff.costs.length&&diff.gains.every(g=>g.name==='修為'))return;
        if(moved)add({kind:diff.gains.length?'gain':'other',title:lead||(diff.gains.length?'獲得':'使用'),...diff});
        else if(lead)add({kind:'other',title:lead,gains:[],costs:[]});
        for(const t of why?others:others.slice(1))add({kind:'other',title:t.text,gains:[],costs:[]});
    }
    function add(entry){
        entry={id:++serial,at:Date.now(),...entry};entries.push(entry);if(entries.length>KEEP)entries.splice(0,entries.length-KEEP);
        if(!writer)writer=setTimeout(persist,800);
        if(!open)unseen++;
        paint(entry);tick(entry);
    }
    function persist(){clearTimeout(writer);writer=0;if(!owner)return;const all=read(KEY);all[owner]=entries.slice(-KEEP);write(KEY,all);}

    /* ---------- 畫面 ---------- */
    const clock=at=>{const d=new Date(at),two=n=>String(n).padStart(2,'0');return (d.toDateString()===new Date().toDateString()?'':`${d.getMonth()+1}/${d.getDate()} `)+two(d.getHours())+':'+two(d.getMinutes());};
    function amounts(rows,sign,limit){
        const box=document.createDocumentFragment();
        rows.slice(0,limit).forEach(r=>{const n=el('span','pac-amount',r.tone==='item'?`${sign==='−'?'−':''}${r.name}${r.count>1?` ×${r.count}`:''}`:`${r.name} ${sign}${r.count.toLocaleString('en-US')}`);n.dataset.tone=sign==='−'?'cost':r.tone;if(r.color&&sign!=='−')n.style.setProperty('--pac-rarity',r.color);box.append(n);});
        if(rows.length>limit)box.append(el('span','pac-amount',`等 ${rows.length} 項`));
        return box;
    }
    function row(entry){
        const li=el('li','pac-row');li.dataset.kind=entry.kind;if(entry.kind==='battle')li.dataset.won=String(!!entry.won);
        const head=el('div','pac-line');head.append(el('time','',clock(entry.at)),el('b','pac-tag',tags[entry.kind]),el('span','pac-title',entry.title));li.append(head);
        if(entry.gains?.length||entry.costs?.length){const more=el('div','pac-amounts');more.append(amounts(entry.gains||[],'+',12),amounts(entry.costs||[],'−',8));li.append(more);}
        return li;
    }
    function paint(added){
        if(!host)return;
        badge.hidden=open||!unseen;badge.textContent=unseen>99?'99+':String(unseen);
        toggle.setAttribute('aria-label',open?'收起行動日誌':unseen?`打開行動日誌，${unseen} 則新紀錄`:'打開行動日誌');
        if(!open)return;
        const match=e=>filter==='all'||e.kind===filter;
        if(added&&list.querySelector('.pac-row')){
            if(!match(added))return;
            // 往回翻看舊紀錄時，新的一筆不會把畫面推走。
            const top=list.scrollTop,height=list.scrollHeight;list.prepend(row(added));while(list.childElementCount>KEEP)list.lastChild.remove();
            if(top>4)list.scrollTop=top+list.scrollHeight-height;return;
        }
        const rows=entries.filter(match).reverse().map(row);
        list.replaceChildren(...rows.length?rows:[el('li','pac-empty',entries.length?'這一類還沒有紀錄。':'還沒有紀錄，出門走走吧。')]);
    }
    function tick(entry){
        if(!host||open)return;
        if(root.PixelBattle?.active){waiting=entry;return;}
        const first=(entry.gains||[]).slice(0,3);ticker.replaceChildren();
        if(!first.length||entry.kind!=='gain')ticker.append(el('span','pac-title',entry.title));
        ticker.append(amounts(first,'+',3));if((entry.gains||[]).length>3)ticker.append(el('span','pac-amount',`等 ${entry.gains.length} 項`));
        ticker.dataset.show='true';clearTimeout(tickTimer);tickTimer=setTimeout(()=>{delete ticker.dataset.show;},2800);
    }
    // 結算視窗關閉、看得到地圖後才跳出提示。
    function resume(){const entry=waiting;waiting=null;if(entry)tick(entry);}
    function setOpen(value,remember=true){
        open=value;host.dataset.open=String(open);toggle.setAttribute('aria-expanded',String(open));
        if(open){unseen=0;delete ticker.dataset.show;}else setTall(false);
        if(remember&&!compact())write(UI_KEY,{...read(UI_KEY),open});
        paint();
    }
    // 展開後視窗變高，往下捲就是更早的紀錄。
    function setTall(value){host.dataset.tall=String(value);grow.textContent=value?'縮小':'展開';grow.setAttribute('aria-expanded',String(value));grow.setAttribute('aria-label',value?'縮小日誌':'展開日誌，查看之前的紀錄');}
    function mount(target){
        if(!host){
            host=target;host.classList.add('pac-log');
            toggle=el('button','pac-toggle');toggle.type='button';toggle.setAttribute('aria-controls','pac-window');
            toggle.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18H6zM9 8h6M9 12h6M9 16h4"/></svg><span>日誌</span>';
            // 手機橫式：地名列放不下會換到第二行，日誌鈕跟著整個頂列往下排，才不會蓋住地名。
            const head=document.querySelector('#pixel-world .pw-header');
            if(head&&root.ResizeObserver)new ResizeObserver(()=>host.style.setProperty('--pac-head',(head.offsetHeight+8)+'px')).observe(head);
            badge=el('i','pac-badge');badge.hidden=true;badge.setAttribute('aria-hidden','true');toggle.append(badge);
            toggle.onclick=()=>{setOpen(!open);toggle.blur();};
            ticker=el('div','pac-ticker');ticker.setAttribute('aria-hidden','true');
            const box=el('section','pac-window');box.id='pac-window';box.setAttribute('aria-label','行動日誌');
            const tabs=el('div','pac-tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','日誌分類');
            for(const [key,label]of kinds){const b=el('button','',label);b.type='button';b.dataset.kind=key;b.setAttribute('aria-pressed',String(key===filter));b.onclick=()=>{filter=key;tabs.querySelectorAll('[data-kind]').forEach(n=>n.setAttribute('aria-pressed',String(n===b)));paint();list.scrollTop=0;b.blur();};tabs.append(b);}
            grow=el('button','pac-grow');grow.type='button';grow.onclick=()=>{setTall(host.dataset.tall!=='true');grow.blur();};tabs.append(grow);
            list=el('ol','pac-list');list.tabIndex=0;list.setAttribute('aria-label','行動紀錄，最新在上');
            // 視窗內的滑動與點擊只屬於日誌，不會讓角色走動。
            for(const type of ['pointerdown','wheel','touchstart'])box.addEventListener(type,e=>e.stopPropagation(),{passive:true});
            box.append(tabs,list);host.append(toggle,ticker,box);
            root.addEventListener('pagehide',()=>{if(writer)persist();});
            // 電腦版有空間，預設打開；手機預設只留一顆小鈕。
            setTall(false);setOpen(!compact()&&read(UI_KEY).open!==false,false);
        }
        adopt();paint();
    }
    root.PixelActivity={note,because,touch,battle,rebase,resume,mount,flush,compare,get entries(){return entries.slice();},get open(){return open;}};
})(window);
