(function(root){
    'use strict';
    const legacy=root.PixelStoryData||(typeof require==='function'?require('./pixel-story-data.js'):null);
    const V=root.PixelLongformVolume01||(typeof require==='function'?require('./pixel-longform-volume01.js'):null);
    const investigations=root.PixelLongformInvestigations||(typeof require==='function'?require('./pixel-longform-investigations.js'):null);
    const extra=Object.assign({},root.PixelLongformCasesA||(typeof require==='function'?require('./pixel-longform-cases-a.js'):null),root.PixelLongformCasesB||(typeof require==='function'?require('./pixel-longform-cases-b.js'):null),root.PixelLongformCasesC||(typeof require==='function'?require('./pixel-longform-cases-c.js'):null));
    const regions=['azure_foothills','blackstone_cavern','scarlet_forest','nether_abyss','celestial_expanse','tribulation_ruins','stellar_road','grand_void_court','nine_heavens_domain','chaos_sea','town','town'];
    const places=['青雲山麓','玄石洞窟','赤霞古林','幽冥深淵','蒼穹天域','萬劫仙墟','星河古道','太虛仙庭','九霄神域','混沌界海','兩界行旅','新約之後'];
    const titles={
        guardian:['盟約落到路口','礦下的受理者','林界兩份路籍','渡口的無籍人','天域求援之門','仙墟未結的舊案','星路輪值之約','仙庭的覆核席','神域借出的盟印','界海共同受理','跨境的一聲求援','盟約有人回答'],
        berserker:['各自選一條回路','礦下的徵用暗印','古林的試藥所','魂渡的調用令','天域的兵器買主','仙墟族人的避難地','星路失蹤的工隊','仙庭未清的血役帳','九霄最後的徵募','界海的自由安置','族人不再列隊','赤血各有明天'],
        shadow:['名字由誰留下','礦窟保管的供詞','古林的失蹤證人','深淵碑上的代號','天域的遮名者','仙墟兩份死者簿','星路錯投的密信','仙庭供詞更正案','九霄暗線的買主','界海無名的來客','公開與隱私之間','把名字還給人'],
        dao:['可被問倒的講臺','礦脈的錯誤刻度','古林陣法的抄本','冥燈傳習的事故','天域封存的修訂','仙墟失傳的試驗','星路兩派的測量','仙庭署名與免責','九霄公開課的門','界海不確定的推論','誰都能提出修正','道繼續在人間'],
        iron:['城門不是一個人的盾','礦村的撤離線','林界同袍的工房','深淵不亮的求援旗','天域空缺的交班','仙墟傷兵的歸路','星河最後一班守衛','仙庭假造的值守冊','九霄跨村的接應','界海可以撤退的岸','交接不用等真君','有人接住下一班'],
        sword:['斷劍旁的新席位','礦窟師門的寄物','林中改寫的誓詞','渡口來不及的信','天域弟子的選擇','仙墟未補的家屋','星路的復仇邀約','仙庭受害者的座位','九霄被封的舊課','界海最後的傳劍','師門能被追問','劍由自己決定'],
        chain:['渡索的維護日','礦索被藏的符槽','林橋載重的偏移','魂渡簿中的折返','天索的安全解扣','仙墟舊鏈的回收','星渡記號的差異','仙庭護索的買單','九霄維護人的停渡','界海不鎖人的船','兩岸共同看守','索能承重也能解開'],
        spirit:['留給明天的空格','礦工被圈出的名字','林中錯記的花期','冥燈未更新的預報','天域建議下的命令','仙墟不能公開的資料','星河的另一種答案','仙庭的用途擴張','九霄不符合的例外','界海暫不作預測','拒絕被決定的人','星臺仍容得下未知'],
        cloud:['兩端都能說不','礦溪的維護工料','古林遷居人的家屋','渡燈村的回程票','聽雲村的停靠權','仙墟橋工的事故','星津村往返的貨單','仙庭單向的戶簿','九霄不准停橋的令','歸潮村兩端的席位','相遇不用交出故鄉','橋通向各自的生活'],
    };
    const origins=['village','village/ore_stream','village/red_maple','village/lantern_ferry','village/listening_cloud','tribulation_ruins','village/star_ford','grand_void_court','nine_heavens_domain','village/returning_tide','town','town'];
    const themes=['wood','stone','autumn','nether','cloud','ruin','star','court','gold','chaos','star','court'];
    function makeQuest(c,number,index,kind,caseData){
        const volumeId=`${c.id}.v${String(number).padStart(2,'0')}`;
        const id=`${volumeId}.${kind==='main'?'m':'s'}${String(index+1).padStart(2,'0')}`,map=room=>`longform/${id}/${room}`;
        const [title,a,ea,b,eb,inference,ca,cb,ra,rb]=caseData;
        const meta=caseData[10]||{},rooms=meta.rooms?.length>=2?meta.rooms.slice(0,4):['接應屋','查證室'];
        const comparisonRoom=kind==='side'?0:Math.min(2,rooms.length-1),decisionRoom=kind==='side'?0:rooms.length-1;
        const step=(type,key,targetId,room,label,lines,extra={})=>({id:id+'.'+key,type,targetId,mapId:map(room),label,lines,...extra});
        const eaId=id+'.evidence-a',ebId=id+'.evidence-b';
        const choice=step('choice','decision','decision',decisionRoom,'決定如何處理這件事',[inference],{options:[{id:'people',label:ca,aftermath:ra},{id:'records',label:cb,aftermath:rb}]});
        const steps=kind==='main'?[
            step('talk','witness-a','voice-a',0,`聽${a}說明經過`,meta.witnessALines||[`${a}把留存的記錄攤在桌上。`,ea]),
            step('inspect','record-a','record-a',0,'親自核對第一份記錄',[ea],{evidenceId:eaId}),
            step('talk','witness-b','voice-b',1,`聽${b}說明另一端的情況`,meta.witnessBLines||[`${b}沒有替前一個人的話下結論，而是拿出自己的記錄。`,eb]),
            step('inspect','record-b','record-b',1,'親自核對第二份記錄',[eb],{evidenceId:ebId}),
            step('deduce','inference','inference',comparisonRoom,'比對兩份線索',[ea,eb],{answer:'difference',options:[{id:'difference',label:inference},{id:'blame',label:`只憑${a}的說法，直接判定${b}有責任`}],hint:'回看兩份記錄各自能證明什麼；當事人的姓名並不是責任已確定的證據。',requiresEvidence:[eaId,ebId]}),
            choice,
            step((meta.battle??(index===2||index===3))?'battle':'event','aftermath','aftermath',decisionRoom,(meta.battle??(index===2||index===3))?'守住調查現場，完成一次劇情交鋒':'確認所選處理方式的後續',[ra,rb],{decisionNode:choice.id,enemyName:meta.enemyName||(index===2?'攔路的舊役護衛':'阻撓查證的封路者')}),
            step('report','report','voice-a',0,`向${a}回報並收錄記事`,[inference,`這件事的經過與處理留下具名記錄。${a}可以繼續追問，結案並不要求當事人原諒。`],{decisionNode:choice.id}),
        ]:[
            step('talk','witness-a','voice-a',0,`聽${a}說明委託`,meta.witnessALines||[ea]),
            step('inspect','record-a','record-a',0,'查看留下的實物與記事',[eb],{evidenceId:eaId}),
            {...choice,mapId:map(0)},
            step('report','report','voice-a',0,`向${a}回報並收錄記事`,[inference,ra,rb],{decisionNode:choice.id}),
        ];
        // Volume one keeps its saved node order. Later cases use the authored investigation order.
        if(kind==='main'&&number>1){const order=meta.flow==='records-first'?[1,0,3,2]:meta.flow==='voices-first'?[0,2,3,1]:meta.flow==='cross-check'?[0,3,2,1]:[0,1,2,3];steps.splice(0,4,...order.map(i=>steps[i]));}
        const prerequisite=kind==='main'?(index?`${volumeId}.m${String(index).padStart(2,'0')}`:number>1?`${c.id}.v${String(number-1).padStart(2,'0')}.m05`:null):`${volumeId}.m${String(index+1).padStart(2,'0')}`;
        const q={id,title,kind,volume:number,originId:origins[number-1],rooms,prerequisite,intro:meta.intro||[`${title}。${a}請你查清這件事。`,ea],continuation:meta.continuation||[],memento:title+'記事',people:[{id:'voice-a',name:a},{id:'voice-b',name:b}],evidence:[{id:eaId,title:'當事人留存的記錄',text:kind==='side'?eb:ea},{id:ebId,title:'另一端的記錄',text:eb}],steps,legacyStepIds:steps.map(n=>n.id),decisionId:choice.id};
        expand(q,investigations?.cases?.[id]);return q;
    }
    function expand(q,authored){
        if(authored===undefined)return;
        const fail=message=>{throw Error(q.id+' 調查擴充：'+message);},text=v=>typeof v==='string'&&!!v.trim(),lines=v=>Array.isArray(v)&&v.length>0&&v.every(text);
        if(!authored||typeof authored!=='object')fail('案件資料無效');
        const coordinate=v=>Array.isArray(v)&&v.length===2&&v.every(Number.isInteger)&&v[0]>=3&&v[0]<=28&&v[1]>=5&&v[1]<=20;
        if(!Array.isArray(authored.beforeDecision)||!Array.isArray(authored.beforeReport))fail('缺少事件陣列');
        if(authored.rooms!==undefined){if(!Array.isArray(authored.rooms)||authored.rooms.length<q.rooms.length||authored.rooms.length>4||!authored.rooms.every(text))fail('房間數量或名稱不符');q.rooms=[...authored.rooms];}
        if(authored.roomTypes!==undefined){if(!Array.isArray(authored.roomTypes)||authored.roomTypes.length!==q.rooms.length||authored.roomTypes.some(type=>!['home','study','herbs','forge','gallery','inn'].includes(type)))fail('室內場景類型無效');q.roomTypes=[...authored.roomTypes];}
        for(const key of ['people','evidence']){
            const entries=authored[key]||[];if(!Array.isArray(entries))fail(key+' 必須是陣列');
            for(const entry of entries){
                if(!entry||!text(entry.id)||q[key].some(e=>e.id===entry.id))fail(key+' ID 無效或重複');
                if(key==='evidence'&&(!entry.id.startsWith(q.id+'.')||entry.id.length<=q.id.length+1))fail('證物 ID 必須位於案件命名範圍');
                if(key==='people'&&(!text(entry.name)||!coordinate([entry.x??12,entry.y??10])))fail('人物座標或名稱無效');
                if(key==='evidence'&&(!text(entry.title)||!text(entry.text)))fail('證物文字無效');
                q[key].push({...entry});
            }
        }
        const evidence=new Set(q.evidence.map(e=>e.id)),ids=new Set(q.legacyStepIds),targets=new Set([...q.people.map(p=>p.id),...q.steps.map(n=>n.targetId)]);
        const build=(nodes,post)=>nodes.map(n=>{
            if(!n||!text(n.id)||!n.id.startsWith(q.id+'.deep-')||ids.has(n.id))fail('事件 ID 無效或重複');ids.add(n.id);
            if(!['talk','inspect','deduce','event'].includes(n.type)||!text(n.targetId)||!text(n.label)||!lines(n.lines)||!Number.isInteger(n.room)||n.room<0||n.room>=q.rooms.length)fail(n.id+' 事件欄位無效');
            if(n.type==='talk'){if(!q.people.some(p=>p.id===n.targetId))fail(n.id+' 人物不存在');}
            else {if(!coordinate(n.position))fail(n.id+' 缺少有效調查點座標');if(targets.has(n.targetId))fail(n.id+' 調查點 targetId 重複');targets.add(n.targetId);}
            // Old saves can resume after the new investigation; followups must never require skipped evidence.
            if(post&&(n.type==='deduce'||n.requiresEvidence!==undefined))fail(n.id+' 回報前事件不得新增推論或必要證物');
            if(n.type==='inspect'&&!evidence.has(n.evidenceId))fail(n.id+' 證物不存在');
            if(n.evidenceId!==undefined&&!evidence.has(n.evidenceId))fail(n.id+' 證物參照無效');
            if(n.requiresEvidence!==undefined&&(!Array.isArray(n.requiresEvidence)||n.requiresEvidence.some(id=>!evidence.has(id))))fail(n.id+' 必要證物不存在');
            if(n.type==='deduce'&&(!text(n.answer)||!text(n.hint)||!Array.isArray(n.options)||n.options.length<2||!n.options.every(o=>o&&text(o.id)&&text(o.label))||new Set(n.options.map(o=>o.id)).size!==n.options.length||!n.options.some(o=>o.id===n.answer)||!n.requiresEvidence?.length))fail(n.id+' 推論欄位無效');
            if(n.decisionNode!==undefined&&(!post||n.decisionNode!==q.decisionId))fail(n.id+' 決定參照無效');
            if(n.linesByChoice!==undefined&&(!post||n.decisionNode!==q.decisionId||!n.linesByChoice||!lines(n.linesByChoice.people)||!lines(n.linesByChoice.records)))fail(n.id+' 分支對話無效');
            return {...n,mapId:`longform/${q.id}/${n.room}`};
        });
        const beforeDecision=build(authored.beforeDecision,false),beforeReport=build(authored.beforeReport,true);
        q.steps.splice(q.steps.findIndex(n=>n.id===q.decisionId),0,...beforeDecision);
        q.steps.splice(q.steps.findIndex(n=>n.type==='report'),0,...beforeReport);
        const acquired=new Set();for(const n of q.steps){if(n.requiresEvidence?.some(id=>!acquired.has(id)))fail(n.id+' 必要證物尚不可取得');if(n.evidenceId)acquired.add(n.evidenceId);}
    }
    const campaigns=legacy.routes.map(base=>{
        const start=legacy.chaptersFor(base.className).find(r=>r.chapterId.endsWith('.ch01')).start;
        const c={id:base.id,className:base.className,start,startMap:'town',volumes:titles[base.id].map((title,i)=>({number:i+1,title,regionId:regions[i],place:places[i],status:'outline',targetMainHours:10,targetSideHours:4,playtimeVerified:false})),quests:[]};
        const authored=[{number:1,main:V.cases[c.id],side:V.sides[c.id]},...(extra[c.id]||[])];
        for(const v of authored){
            if(v.main.length!==5||v.side.length!==4)throw Error(`${c.id} 第${v.number}卷的內容數量不符`);
            c.volumes[v.number-1].status='playable-draft';
            for(const kind of ['main','side'])v[kind].forEach((row,i)=>c.quests.push(makeQuest(c,v.number,i,kind,row)));
        }
        return c;
    });
    const byQuest=new Map(campaigns.flatMap(c=>c.quests.map(q=>[q.id,{c,q}])));
    for(const id of Object.keys(investigations?.cases||{}))if(!byQuest.has(id))throw Error('調查擴充的案件不存在：'+id);
    function scene(id){const match=/^longform\/([a-z]+\.v\d{2}\.[ms]\d{2})\/([0-3])$/.exec(id||'');if(!match)return null;const found=byQuest.get(match[1]);if(!found||Number(match[2])>=found.q.rooms.length)return null;
        return {id,name:found.q.title+' · '+found.q.rooms[Number(match[2])],kind:'interior',theme:themes[found.q.volume-1],group:'續作調查場景',roomType:found.q.roomTypes?.[Number(match[2])]||(match[2]==='0'?'home':'study'),parentId:found.q.originId,door:{x:7,y:18},chronicle:true,campaignId:found.c.id,questId:found.q.id,room:Number(match[2])};
    }
    const api={campaigns,scene,plannedUnits:972,playableUnits:campaigns.reduce((sum,c)=>sum+c.quests.length,0),targetHours:168};
    if(typeof module==='object'&&module.exports)module.exports=api;root.PixelLongformData=api;
})(typeof window!=='undefined'?window:globalThis);
