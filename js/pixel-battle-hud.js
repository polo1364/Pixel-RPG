// 戰鬥主畫面的新版面輔助：中央回合區與行動軌、訊息框、頭像、狀態／詞綴提示框。
// 只讀既有戰鬥介面的內容來顯示，不改戰鬥規則與結算；樣式在 css/pixel-battle-hud.css。
(function(root){
    'use strict';
    let panel=null,round,place,turn,track,meTok,foeTok,msg,lines,now,tip,queued=false,ticking=false,touch=false,tipFor=null;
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
    }
    // 把紀錄裡的數字標出來，一眼看到傷害量。
    // 紀錄每行開頭的「戰鬥 · 」之類分類字在這裡用不到；存檔通知不算戰況。
    const clean=li=>li.textContent.replace(/\s+/g,' ').trim().replace(/^[^\s·：:]{1,4} · /,'');
    function logLine(source){
        const li=node('li'),text=clean(source);
        text.split(/(\d[\d,]*(?:\.\d+)?%?)/).forEach((part,i)=>{if(part)li.append(i%2?node('b','',part):part);});
        li.dataset.text=text;return li;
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
        if(tipFor&&!tipFor.isConnected)hideTip();
        if(!ticking){ticking=true;requestAnimationFrame(tick);}
    }
    // 行動軌：雙方標記依速度條往右邊的出手線推進
    function tick(){
        const ui=root.PixelBattle?.controls;
        if(!combat()||!ui||!round){ticking=false;return;}
        const me=Math.max(0,Math.min(100,Number(ui.floatingGauge.value)||0)).toFixed(1)+'%',foe=Math.max(0,Math.min(100,Number(ui.enemyGauge.value)||0)).toFixed(1)+'%';
        if(meTok.style.left!==me)meTok.style.left=me;
        if(foeTok.style.left!==foe)foeTok.style.left=foe;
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
        root.addEventListener('resize',hideTip);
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
