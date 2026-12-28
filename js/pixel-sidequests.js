(function(root){
    'use strict';
    const S=root.PixelSidequestSystem;
    const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
    const button=(label,fn)=>{const n=el('button','',label);n.type='button';n.onclick=fn;return n;};
    const scripts={
        accept:['今天的粥差點不夠分。收條明明寫著十斤米，小春卻只秤出五斤。禾嫂把兩張紙攤在桌上，沒有先罵送貨的人。','你願意替我問清楚嗎？小春就在客舍；送貨的阿篷還在青禾村路邊。先聽完兩邊，再去青雲城找糧販許秤。'],
        'inn-helper':['那袋米是我接的。秤上只有五斤，我又請兩位客人各秤一次，結果都一樣。','袋口的紅繩完整，路上不像有人偷取。我把當時的秤記留下了，你也去看看阿篷的運單，別只聽我一個人說。'],
        'parcel-carrier':['阿篷忙把運單拿出來：我接到的就是五斤，這裡蓋著許秤的印！少半袋米的事，不能全算到我頭上。','紅繩一路沒解過。若禾嫂的收條寫著十斤，那就得問開收條的人。我願意留下運單作證，請你查清再說。'],
        confront:['許秤抱著手：米一出攤便不歸我管。是不是路上漏了？還是客舍自己秤錯？','你拿出客舍秤記與貨郎運單。兩張都寫五斤，唯獨收給禾嫂的那張寫十斤。許秤看了一會，終於不再推給送貨的人。'],
        replies:['你請他把話說完整。許秤低聲承認多記了五斤，答應親自補米並向禾嫂與阿篷道歉。','你將三份記錄逐項排好。許秤再無法辯解，改正收條，答應親自把欠下的米送去客舍。'],
        claim:['許秤把欠的米送到了，也把錯寫的收條改了。禾嫂收起秤記：小春沒有粗心，阿篷也沒有偷米。','往後收貨，我們會把貨與單當面核清。這張謝箋留給你，謝謝你把每個人的話聽完，而不是只找一個人責怪。'],
    };
    let busy=false;
    function blocked(){return !!root.PixelBattle?.active||isBattleInProgress||!!gameState.endlessMode?.active;}
    function near(id){const w=root.PixelWorld?.getSnapshot(),mapId=S.people[id];if(!w?.active||w.mapId!==mapId)return false;const n=root.PixelLife.npcs(mapId).find(v=>v.id===id);return !!n&&Math.hypot(w.position.x-(n.x+.5)*32,w.position.y-(n.y+.5)*32)<58;}
    function objective(){const v=S.view(gameState);return v.complete?'已結案 · 謝箋已收錄':!v.accepted?'青禾客舍 · 找禾嫂詢問米糧':v.resolved?'青禾客舍 · 向禾嫂回報':v.clues.length===2?'青雲城 · 帶兩份記錄找許秤對質':'走訪'+Object.keys(S.clues).filter(id=>!v.clues.includes(id)).map(id=>id==='inn-helper'?'客舍的禾小春':'青禾村的阿篷').join('、');}
    function hint(id){const v=S.view(gameState);return root.PixelWeatherQuests?.hint(id)||(S.action(gameState,id)?'支線 · '+S.title:v.accepted&&S.people[id]?'支線相關人物':null);}
    function refreshTracker(){const n=document.getElementById('pw-sidequest');if(!n)return;const v=S.view(gameState),errand=root.PixelWeatherQuests?.tracker();n.hidden=!errand&&(!v.accepted||v.complete);n.textContent='支線 · '+(errand||objective());n.onclick=()=>root.PixelJourney.open('sidequests');}
    function ambientLines(n){const v=S.view(gameState);if(n.id==='shortweight-vendor'&&v.resolved)return ['那張收條是我動了手腳，不能再怪送貨的人。欠的米，我會自己補上。','別替我找理由。今後過秤和開單都當著客人的面，你也儘管來核對。'];return null;}
    function topicReply(npc,label,reply){return npc.id==='shortweight-vendor'&&label==='詢問收條'&&S.view(gameState).resolved?'許秤把改正的收條攤開：原本五斤寫成十斤，是我的錯。新單據逐項核清，欠的米由我補上，不再推給貨郎。':reply;}
    function offer(npc,actions,ui){
        const type=S.action(gameState,npc.id);if(!type)return;
        actions.append(button('支線 · '+S.title+(type==='accept'?' · ! 可接取':type==='claim'?' · ? 可回報':''),()=>{
            if(blocked()||!near(npc.id)||S.action(gameState,npc.id)!==type)return;
            let index=0,choice=null;const lines=scripts[type==='clue'?npc.id:type];
            function render(){
                const kind=choice!==null?'decision':type==='clue'||type==='confront'?'evidence':'dialogue';
                if(ui.label){ui.label.textContent=(kind==='decision'?'你':npc.name)+' · '+(kind==='decision'?'你的決定':kind==='evidence'?'線索證言':'人物對話');ui.label.dataset.kind=kind;}
                root.PixelReadability.textInto(ui.text,choice===null?lines[index]:scripts.replies[choice],{kind,emphasis:['客舍秤記','貨郎運單','收條','五斤','十斤','紅繩']});actions.replaceChildren();
                const label={accept:'接受支線並保存',clue:'記下證言並保存',claim:'結案並收錄謝箋',confront:'確認對質並保存'}[type];
                if(choice===null&&index<lines.length-1)actions.append(button('繼續',()=>{index++;render();}));
                else if(type==='confront'&&choice===null){
                    ['請他當面說清楚','把收貨記錄攤開'].forEach((name,i)=>actions.append(button(name,()=>{choice=i;render();})));
                }else actions.append(button(label,()=>{
                    if(busy||blocked()||!near(npc.id)||S.action(gameState,npc.id)!==type)return;
                    busy=true;root.PixelWorld.capturePosition();const before=JSON.stringify(gameState);let message;
                    try{
                        if(!S.apply(gameState,{questId:S.id,type,npcId:npc.id,mapId:S.people[npc.id],choice}))throw Error('委託狀態已變動，請重新交談。');
                        root.PixelActivity?.because({accept:'接下支線委託',clue:'記下支線證言',claim:'完成支線委託'}[type]||'支線有新進展');
                        if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('存檔失敗，支線進度已還原，可重新確認。');
                        message=type==='claim'?'已結案，青禾客舍謝箋已收入支線記事。':'支線進度已保存。';if(type==='claim'||type==='accept')root.playSound?.(type==='claim'?'quest_complete':'ui_confirm');
                    }catch(error){gameState=JSON.parse(before);message=error.message;}
                    finally{busy=false;refreshTracker();}
                    if(S.action(gameState,npc.id)===type){render();}else{if(ui.label){ui.label.textContent='支線記事 · 收錄結果';ui.label.dataset.kind='receipt';}root.PixelReadability.textInto(ui.text,message,{kind:'receipt'});actions.replaceChildren(button('查看支線記事',()=>root.PixelJourney.open('sidequests')),button('再聊別的',ui.back));actions.firstChild.focus();}
                    document.getElementById('pl-feedback').textContent=message;
                }));
                actions.append(button('稍後再談',ui.back));actions.firstChild.focus({preventScroll:true});
            }render();
        }));
    }
    function render(host){
        const v=S.view(gameState);host.classList.add('psq-notebook');host.replaceChildren();
        const head=el('header','psq-heading');head.tabIndex=-1;head.append(el('small','','街巷見聞 / 共通支線'),el('h3','',S.title),el('p','',objective()));host.append(head);
        const sheet=el('section','psq-sheet');sheet.append(root.PixelUIArt.portrait(root.PixelLife.npcs(S.people.innkeeper).find(n=>n.id==='innkeeper')));
        const intro=el('div');intro.append(el('h4','','委託人 · 禾嫂'),el('p','','一袋米、兩份記錄，客舍主人與送貨人各有委屈。走訪不同人物，把少掉的米與說不清的責任查明。'),el('p','psq-note','九職業都能接取，各角色獨立記錄。可先詢問任一位證人；兩份線索齊備後才能對質。'));sheet.append(intro);host.append(sheet);
        const evidence=el('div','psq-evidence');for(const[id,c]of Object.entries(S.clues)){
            const known=v.clues.includes(id)||v.complete,card=el('article',known?'is-known':'');card.append(el('small','',known?'已核對':'待走訪'),el('h4','',c.name),root.PixelReadability.label('記事','evidence'),root.PixelReadability.prose(known?c.text:id==='inn-helper'?'到青禾客舍找禾小春，核對收到的貨。':'到青禾村找阿篷，核對運送的貨。',{kind:'evidence',emphasis:['五斤','十斤','紅繩']}));evidence.append(card);
        }host.append(evidence);
        if(v.resolved)host.append(el('p','psq-resolution',v.response===1?'你攤開三份記錄，許秤改正收條並承諾補米。':'許秤當面承認多記米重，承諾補米與道歉。'));
        if(v.complete)host.append(el('section','psq-memento','已收錄 · '+S.memento+'\n「謝謝你把每個人的話聽完。」——禾嫂'));
        host.append(el('p','psq-note','完成後收錄客舍謝箋，不占行囊；本支線不另發靈石、歷練或裝備。查看記事不會遠距離推進任務。'));
        root.PixelWeatherQuests?.render(host);
        host.append(button('返回地圖',()=>root.PixelJourney.close()));
    }
    root.PixelSidequests={offer,render,hint,ambientLines,topicReply,refreshTracker};
})(window);
