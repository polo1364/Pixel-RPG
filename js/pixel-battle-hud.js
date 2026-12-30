// 戰鬥主畫面的新版面輔助：中央回合區與行動軌、訊息框、頭像、狀態／詞綴提示框。
// 只讀既有戰鬥介面的內容來顯示，不改戰鬥規則與結算；樣式在 css/pixel-battle-hud.css。
(function(root){
    'use strict';
    let panel=null,round,place,turn,track,meTok,foeTok,msg,lines,now,tip,foeBar,pick,meRow,queued=false,ticking=false,touch=false,tipFor=null;
    const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    const set=(n,text)=>{if(n.textContent!==text)n.textContent=text;};
    const combat=()=>!!panel&&panel.open&&panel.dataset.phase==='combat';
    const kinds={buff:'增益',debuff:'減益',attack:'攻擊詞綴',defense:'防禦詞綴',recovery:'恢復詞綴',special:'特殊詞綴'};
    function build(){
        round=node('div','pbh-round');round.setAttribute('aria-hidden','true');
        place=node('small');turn=node('strong');track=node('div','pbh-track');
        foeTok=node('span','pbh-tok pbh-tok-foe','敵');meTok=node('span','pbh-tok','我');
        track.append(node('i'),foeTok,meTok);round.append(place,turn,track);
        msg=node('div','pbh-msg');msg.setAttribute('aria-hidden','true');lines=node('ol');now=node('p','pbh-now');msg.append(lines,now);
        tip=node('div','pbh-tip');tip.hidden=true;tip.setAttribute('role','tooltip');
        panel.append(round,msg,tip);
        foeBar=node('nav','pbh-foes');foeBar.setAttribute('aria-label','切換敵人面板');foeBar.hidden=true;
        pick=node('span','pbh-pick','▼');pick.setAttribute('aria-hidden','true');pick.hidden=true;
    }
    // 把紀錄裡的數字標出來，一眼看到傷害量。
    // 紀錄每行開頭的「戰鬥 · 」之類分類字在這裡用不到；存檔通知不算戰況。
    const clean=li=>li.textContent.replace(/\s+/g,' ').trim().replace(/^[^\s·：:]{1,4} · /,'');
    function logLine(source){
        const li=node('li'),text=clean(source);
        text.split(/(\d[\d,]*(?:\.\d+)?%?)/).forEach((part,i)=>{if(part)li.append(i%2?node('b','',part):part);});
        li.dataset.text=text;li.dataset.tone=source.dataset.tone||'';return li;
    }
    function face(card,src,fallback){
        let box=card.querySelector(':scope>.pbh-face');
        if(!box){box=node('span','pbh-face');box.setAttribute('aria-hidden','true');box.append(node('span'));card.append(box);}
        const inner=box.firstChild,key=src||'text:'+(fallback||'');
        if(box.dataset.key===key)return;
        box.dataset.key=key;inner.replaceChildren();
        if(src){const img=new Image();img.alt='';img.onerror=()=>{inner.replaceChildren(fallback||'');};img.src=src;inner.append(img);}
        else inner.textContent=fallback||'';
        card.classList.toggle('pbh-noface',!src&&!fallback);
    }
    function sync(){
        queued=false;
        const ui=root.PixelBattle?.controls;
        if(panel&&panel.open&&panel.dataset.phase==='result')syncResult(panel.querySelector(':scope>.pb-arena'));
        if(!panel||!ui||panel.dataset.phase!=='combat'){hideTip();return;}
        if(!round)build();
        // 回合區：上面一行是地點與輪次，下面一行是現在輪到誰
        const status=ui.status.textContent.trim(),match=status.match(/^(第\s*\d+\s*輪)\s*·\s*(.+)$/);
        const where=ui.location.textContent.replace(/^.*\/\s*/,'').replace(/\s*·\s*/g,' ').trim();
        set(place,match?where+' · '+match[1].replace(/\s+/g,' '):where);
        set(turn,match?match[2]:status);
        const who=/輪到你/.test(status)?'me':ui.arena.dataset.actor==='enemy'||/魔尊現身/.test(status)?'foe':'';
        if(round.dataset.turn!==who)round.dataset.turn=who;
        const atb=!!panel.querySelector(':scope>.atb-actions');
        if(track.hidden===atb)track.hidden=!atb;
        // 訊息框：最近兩句交戰紀錄＋目前提示
        const recent=[...ui.log.children].filter(li=>!/^\s*系統\s*·/.test(li.textContent)).slice(-2),old=[...lines.children];
        if(recent.length!==old.length||recent.some((li,i)=>old[i].dataset.text!==clean(li)))lines.replaceChildren(...recent.map(logLine));
        set(now,ui.note.textContent.trim());
        // 頭像與職業牌
        const p=typeof gameState==='undefined'?null:gameState?.player;
        if(p){
            face(ui.playerCard,(typeof PixelCharacterArt==='undefined'?null:PixelCharacterArt.get(p.class))?.portrait||'',p.class?.[0]);
            const kind=ui.playerCard.querySelector('.pb-kind');
            if(kind&&kind.dataset.class!==p.class)kind.dataset.class=p.class;
        }
        const art=ui.enemyImage,shown=art&&!art.hidden&&art.getAttribute('src');
        face(ui.enemyCard,shown?art.getAttribute('src'):'',ui.figure.dataset.fallback||'妖');
        ui.arena.querySelectorAll('.pb-extra-hud').forEach(card=>face(card,'',card.querySelector('.pb-name-base')?.textContent?.[0]||'妖'));
        // 多隻敵人時，沒選到敵人就顯示第一隻
        const select=panel.querySelector(':scope>.pvp-battle-tools>select'),foe=!select||select.value==='0'?'main':'picked';
        if(panel.dataset.pbhFoe!==foe)panel.dataset.pbhFoe=foe;
        syncFoes(ui);
        if(tipFor&&!tipFor.isConnected)hideTip();
        if(!ticking){ticking=true;requestAnimationFrame(tick);}
    }
    // ── 結算畫面：把場景交給整個畫面當背景，並在所得下面放一列角色氣血 ──
    function syncResult(arena){
        if(!arena)return;
        let scene=arena.style.backgroundImage;
        const r=typeof gameState==='undefined'?null:gameState?.pixelBattle,bg=root.PixelBattleBackgrounds;
        if(!scene&&r&&bg){try{scene='url("'+bg.path(bg.select(r.regionId,r.challenge))+'")';}catch(e){scene='';}}
        // 樣式檔在 css/ 底下，相對路徑要先換成完整網址才找得到圖
        const file=scene&&scene.match(/url\(["']?([^"')]+)["']?\)/);if(file)scene='url("'+new URL(file[1],document.baseURI).href+'")';
        if(scene&&panel.style.getPropertyValue('--pbh-scene')!==scene)panel.style.setProperty('--pbh-scene',scene);
        const p=typeof gameState==='undefined'?null:gameState?.player;if(!p)return;
        if(!meRow){meRow=node('div','pbh-me');meRow.setAttribute('aria-hidden','true');const box=node('span'),img=new Image();img.alt='';box.append(img);const bar=node('div');bar.append(node('i'),node('em'));meRow.append(box,node('p'),bar);meRow.children[1].append(node('span'),node('b'));}
        if(meRow.parentNode!==arena)arena.append(meRow);
        const src=(typeof PixelCharacterArt==='undefined'?null:PixelCharacterArt.get(p.class))?.portrait||'',img=meRow.firstChild.firstChild;
        if(img.getAttribute('src')!==src){if(src)img.src=src;else img.removeAttribute('src');}
        const max=Math.max(1,Math.floor(p.maxHp)||1),hp=Math.max(0,Math.min(max,Math.floor(p.hp)||0)),name=meRow.children[1],bar=meRow.lastChild;
        set(name.firstChild,p.name||'');set(name.lastChild,'Lv.'+(p.level||1));
        const width=(hp/max*100).toFixed(1)+'%';if(bar.firstChild.style.width!==width)bar.firstChild.style.width=width;
        set(bar.lastChild,'氣血 '+hp.toLocaleString('en-US')+' / '+max.toLocaleString('en-US'));
    }
    // ── 多隻敵人：右上面板下方一排小血條，點小血條或直接點場上的怪物都能切換面板 ──
    const foeCards=ui=>[ui.enemyCard,...ui.arena.querySelectorAll('.pb-extra-hud')];
    const shownFoe=ui=>foeCards(ui).find(card=>!card.classList.contains('pvp-actor-hidden'))||ui.enemyCard;
    function pickFoe(card){
        const select=panel.querySelector(':scope>.pvp-battle-tools>select'),index=[...panel.querySelectorAll('.pb-floating-card')].indexOf(card);
        if(!select||select.disabled||index<0||select.value===String(index))return;
        select.value=String(index);select.dispatchEvent(new Event('change'));
    }
    function syncFoes(ui){
        const cards=foeCards(ui),many=cards.length>1;
        if(foeBar.parentNode!==ui.arena)ui.arena.append(foeBar,pick);
        if(foeBar.hidden===many)foeBar.hidden=!many;
        if(!many){pick.hidden=true;return;}
        const current=shownFoe(ui);
        while(foeBar.children.length>cards.length)foeBar.lastChild.remove();
        cards.forEach((card,i)=>{
            let chip=foeBar.children[i];
            if(!chip){chip=node('button','pbh-foe');chip.type='button';chip.append(node('b','',String(i+1)),node('span'),node('i'));chip.lastChild.append(node('u'));chip.onclick=()=>pickFoe(foeCards(root.PixelBattle.controls)[i]);foeBar.append(chip);}
            const name=(card.querySelector('.pb-name-base')||card.querySelector('h2'))?.textContent||'敵人',hp=Math.max(0,Math.min(100,Number(card.querySelector('.pb-enemy-hp')?.value)||0));
            set(chip.children[1],name);
            const width=hp.toFixed(1)+'%',fill=chip.lastChild.firstChild;if(fill.style.width!==width)fill.style.width=width;
            const state=hp<=0?'down':hp<=25?'danger':'';if(chip.dataset.state!==state)chip.dataset.state=state;
            const on=String(card===current);if(chip.getAttribute('aria-pressed')!==on)chip.setAttribute('aria-pressed',on);
            const label=`第 ${i+1} 隻 ${name}，${card.querySelector('.pb-hp-text')?.textContent||''}`;if(chip.getAttribute('aria-label')!==label)chip.setAttribute('aria-label',label);
        });
        // 貼在目前面板的正下方，寬度跟面板一樣
        const top=current.offsetTop+current.offsetHeight+4+'px',left=current.offsetLeft+'px',width=current.offsetWidth+'px';
        if(foeBar.dataset.at!==top+left+width){foeBar.dataset.at=top+left+width;foeBar.style.setProperty('top',top,'important');foeBar.style.setProperty('left',left,'important');foeBar.style.setProperty('width',width,'important');}
    }
    // 場上每隻敵人的可點範圍（腳底中心往上一個身高）
    function foeAt(ui,x,y){
        const boxes=root.PixelBattleVfx?.foeBoxes||[];
        for(let i=boxes.length-1;i>=0;i--){const b=boxes[i];if(b&&Math.abs(x-b[0])<=Math.max(28,b[2]*.7)&&y<=b[1]+10&&y>=b[1]-Math.max(44,b[2]*1.1))return i;}
        return -1;
    }
    function markPick(ui){
        const cards=foeCards(ui);if(cards.length<2){if(!pick.hidden)pick.hidden=true;return;}
        const box=(root.PixelBattleVfx?.foeBoxes||[])[cards.indexOf(shownFoe(ui))];
        if(!box){if(!pick.hidden)pick.hidden=true;return;}
        if(pick.hidden)pick.hidden=false;
        const left=box[0].toFixed(0)+'px',top=(box[1]-box[2]*1.05-18).toFixed(0)+'px';
        if(pick.style.left!==left)pick.style.setProperty('left',left,'important');
        if(pick.style.top!==top)pick.style.setProperty('top',top,'important');
    }
    // 行動軌：雙方標記依速度條往右邊的出手線推進
    function tick(){
        const ui=root.PixelBattle?.controls;
        if(!combat()||!ui||!round){ticking=false;return;}
        const me=Math.max(0,Math.min(100,Number(ui.floatingGauge.value)||0)).toFixed(1)+'%',foe=Math.max(0,Math.min(100,Number(ui.enemyGauge.value)||0)).toFixed(1)+'%';
        if(meTok.style.left!==me)meTok.style.left=me;
        if(foeTok.style.left!==foe)foeTok.style.left=foe;
        markPick(ui);
        requestAnimationFrame(tick);
    }
    function queue(){if(!queued){queued=true;requestAnimationFrame(sync);}}
    // ── 提示框：滑鼠移上去／鍵盤選到／手機點一下 ──
    function entries(target){
        if(target.matches('.pb-status-tag'))return [{name:target.dataset.name||target.textContent,kind:target.dataset.kind,side:target.dataset.label||'',body:target.dataset.desc||'',foot:target.dataset.detail||''}];
        if(target.matches('.pb-live-status'))return [...target.querySelectorAll('.pb-status-tag')].flatMap(entries);
        if(target.matches('.pb-affix-tag')){
            const text=target.dataset.pbhTitle||target.getAttribute('aria-label')||target.title||'',cut=text.indexOf('：');
            return [{name:target.dataset.name||target.textContent.trim(),kind:target.dataset.kind,side:'',body:cut<0?text:text.slice(cut+1),foot:''}];
        }
        return [];
    }
    function showTip(target){
        const rows=entries(target);if(!rows.length||!combat())return;
        if(tipFor&&tipFor!==target)hideTip();
        tipFor=target;target.classList.add('pbh-hot');
        // 瀏覽器內建的 title 提示會跟這個重疊，顯示期間先收起來
        if(target.title){target.dataset.pbhTitle=target.title;target.removeAttribute('title');}
        tip.replaceChildren();tip.dataset.kind=rows[0].kind||'';
        for(const row of rows){
            const section=node('section'),head=node('h4','',row.name);
            head.append(node('span','',kinds[row.kind]||'狀態'));if(row.side)head.append(node('em','',row.side));
            section.append(head);if(row.body)section.append(node('p','',row.body));if(row.foot&&row.foot!==row.body)section.append(node('small','',row.foot));
            tip.append(section);
        }
        tip.hidden=false;
        const box=target.getBoundingClientRect(),width=tip.offsetWidth,height=tip.offsetHeight,vw=root.innerWidth,vh=root.innerHeight;
        const left=Math.max(8,Math.min(vw-width-8,box.left+box.width/2-width/2)),below=box.bottom+8;
        tip.style.setProperty('left',left+'px','important');
        tip.style.setProperty('top',(below+height>vh-8?Math.max(8,box.top-8-height):below)+'px','important');
    }
    function hideTip(){
        if(!tip||tip.hidden&&!tipFor)return;
        if(tipFor){tipFor.classList.remove('pbh-hot');if(tipFor.dataset.pbhTitle){tipFor.title=tipFor.dataset.pbhTitle;delete tipFor.dataset.pbhTitle;}}
        tipFor=null;tip.hidden=true;
    }
    const tipTarget=el=>el?.closest?.('.pb-status-tag,.pb-affix-tag:not(.pb-affix-summary)');
    function attach(){
        panel.addEventListener('pointerdown',e=>{touch=e.pointerType==='touch';if(!tipTarget(e.target))hideTip();},true);
        panel.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const target=tipTarget(e.target);if(target)showTip(target);});
        panel.addEventListener('pointerout',e=>{if(e.pointerType==='touch')return;const target=tipTarget(e.target);if(target&&target===tipFor&&!target.contains(e.relatedTarget))hideTip();});
        panel.addEventListener('focusin',e=>{const target=e.target.closest?.('.pb-live-status,.pb-affix-tag:not(.pb-affix-summary)');if(target&&target.matches(':focus-visible'))showTip(target);});
        panel.addEventListener('focusout',e=>{if(tipFor&&(e.target===tipFor||e.target.contains(tipFor)))hideTip();});
        // 手機：點一下看提示，再點一次或點別處收起；完整清單仍在「狀態」鈕
        panel.addEventListener('click',e=>{
            if(!touch||!combat())return;
            const target=tipTarget(e.target);if(!target)return;
            e.preventDefault();e.stopPropagation();
            if(tipFor===target)hideTip();else showTip(target);
        },true);
        panel.addEventListener('keydown',e=>{if(e.key==='Escape')hideTip();},true);
        // 點場上的怪物：切到那一隻的面板
        panel.addEventListener('click',e=>{
            const ui=root.PixelBattle?.controls;
            if(!combat()||!ui||!ui.arena.contains(e.target)||e.target.closest('button,select,a,.pb-floating-card,.pbh-foes'))return;
            const cards=foeCards(ui);if(cards.length<2)return;
            const box=ui.arena.getBoundingClientRect(),index=foeAt(ui,e.clientX-box.left,e.clientY-box.top);
            if(index>=0&&cards[index])pickFoe(cards[index]);
        });
        panel.addEventListener('pointermove',e=>{
            const ui=root.PixelBattle?.controls;if(e.pointerType==='touch'||!combat()||!ui||!round)return;
            const box=ui.arena.getBoundingClientRect(),hot=foeCards(ui).length>1&&!e.target.closest?.('button,select,.pb-floating-card')&&foeAt(ui,e.clientX-box.left,e.clientY-box.top)>=0;
            if(ui.arena.classList.contains('pbh-foe-hot')!==hot)ui.arena.classList.toggle('pbh-foe-hot',hot);
        });
        root.addEventListener('resize',()=>{hideTip();queue();});
        new MutationObserver(queue).observe(panel,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['data-phase','data-actor','hidden','src','open','class']});
        queue();
    }
    function find(){
        const found=document.getElementById('pb-screen');
        if(!found||panel)return !!panel;
        panel=found;attach();return true;
    }
    if(!find()){
        const wait=new MutationObserver(()=>{if(find())wait.disconnect();});
        const start=()=>{if(!find())wait.observe(document.body,{childList:true});};
        if(document.body)start();else document.addEventListener('DOMContentLoaded',start,{once:true});
    }
    root.PixelBattleHud={refresh:queue};
})(window);
