(function (root) {
    'use strict';
    const art = id => `assets/pixel-npcs/${id}.png`;
    const worldLife = root.PixelWorldLife || require('./pixel-world-life.js');
    const settlements = root.PixelSettlements || require('./pixel-settlements.js');
    const person = (id,name,role,lines,service=null) => ({id,name,role,lines,service,art:art(id)});
    // Order follows the nine existing class-story reservations in the town map.
    const townStory = [
        person('fanglan','方嵐','護誓師姊',['城南的誓碑已經磨損，守路的人卻不能先退。','若你也持盾，先記住身後的人，再記住盾上的名字。']),
        person('chiheng','赤蘅','族醫',['我在辨認一種會隨心跳變化的舊印記。','血脈能留下傷痕，卻不該替人決定一生。']),
        person('yeqi','夜七','舊日行者',['這座城的燈很多，照不到的地方也很多。','路上有人問你的名字，先聽清他為何而問。']),
        person('qingwen','清問','守經道者',['護路經文的每一字，都有傳承的來處。','你若見到不同版本，先將原文記下，不必急著下定論。']),
        person('zhouyuan','周垣','舊城副將',['我還記得城門落下時的聲音。','出城前看好退路；讓同行的人知道在哪裡會合。']),
        person('baishuang','白霜','同門劍修',['師門的劍穗我一直帶著，山中的消息卻斷了。','若見到舊劍痕，留心它的方向。別只看劍刃留下的深淺。']),
        person('yangong','晏工','鑄鏈師',['好鏈環要能承重，也要能在該解開時解開。','我替人修過渡索。那比打造一副永不鬆開的鎖，更值得記得。']),
        person('qisuan','祁算','星官',['星盤能算道路與天時，算不盡旅人的選擇。','把親眼看到的事記準。缺了一筆，推算便可能走向另一條路。']),
        person('lingyu','凌羽','雲衛',['上界的風向變了，雲路也不再安穩。','若要登高，先確認腳下有路。雲海看似相連，未必處處可行。']),
    ];
    // Ambient encounters only: no chapter trigger, quest item, combat, fee or reward.
    const regions = [
        person('azhao','阿照','山麓旅童',['我沿著溪水走來，橋那頭便是青禾村。','天暗時別離開路。我把那盞小燈留著，等它再亮起來。']),
        person('yuelie','岳烈','赤血族人',['洞裡的回聲像鼓聲，聽久了會亂了心跳。','握穩兵器，先穩住自己。這裡的石壁還留著很舊的刻痕。']),
        person('wenmo','聞墨','抄書少女',['落葉會遮住字，我便趁風停時把它抄下。','一個名字被擦掉，不代表那個人從未活過。']),
        person('lusheng','陸生','滯留之魂',['渡口的燈還亮著，我卻總走不過那條河。','若你要記下此地的見聞，請把我的名字也寫進去。']),
        person('dugui','杜歸','地上旅人',['從下面望上來，誰都以為這裡沒有泥濘。','歇腳時看看遠處的村落。走得再高，也別忘了回去的路。']),
        person('luoxuan','洛玄','行跡隱去的劍師',['斷石上的劍痕比人記得更久。','此地舊事繁多。先看清你自己要守護什麼，再來問劍。']),
        person('xiaoman','小滿','驛路信使',['我把信都包在油紙裡了，過橋時不怕星霧打濕。','這條路很長，但收信的人還在等。你若同行，走穩些。']),
        person('mengjian','孟簡','遊方學者',['石階上的字與藏書中的字，有幾處並不一樣。','我只記錄看見的差異。答案需要耐心，不能先替證據說話。']),
        person('axing','阿星','觀星村童',['我的風車轉得和天上的星盤不一樣。','我想看看另一邊的風。你不用跟我走，記得看自己的路。']),
        person('xuanheng','玄衡','掌陣者',['界海潮聲，會把每個人的回答帶往遠方。','先走完眼前的路。你要問的事，不會因一次匆忙的決定而明白。']),
    ];
    const merchants = [
        {id:'town-supplies',name:'補給商人',role:'行腳商人',x:12,y:20,service:'shop',lines:['乾糧與藥品都按牌價出售，行囊裡也要留些空位。','需要補給便看看貨單。選定數量後再付款。']},
        {id:'town-shards',name:'碎片商人',role:'碎片收集',x:22,y:20,service:'shards',lines:['碎片的來處不同，兌換前要分清種類。','貨架的裝備與補給用裝備碎片結帳；卡牌、輪迴各有自己的貨幣。先核對貨單，再做交易。']},
        {id:'town-curios',name:'奇物商人',role:'問緣客 · 雲遊鑑寶人',x:33,y:19,service:'curios',lines:['在下問緣客，只問器緣，不問來路。今日在此歇腳，明日的行蹤，留意行旅公告便知。','先選想尋的器物，再核對花費。首次可免費一試，之後每隔三日恢復一次；其餘每次兩百裝備碎片。']},
        {id:'town-sets',name:'套裝收藏商',role:'舊器收藏',x:44,y:20,service:'sets',lines:['散落的舊器各有來歷，成套以後更能看懂它們。','輪迴仙途的名錄在這裡。收集過的部位會留下記錄；若尚未收齊，可用輪迴碎片前往兌換。']},
    ].map(n=>({...n,art:art(n.id==='town-curios'?'curios-merchant':'merchant')}));

    // Physical homes are separate from the story engine's stable chapter map IDs.
    const homes = {
        innkeeper:'interior/village/inn',elder:'interior/village/elder',
        herbalist:'interior/village/herbalist',smith:'interior/village/smith',
        'town-supplies':'interior/town/supplies',
        'town-sets':'interior/town/collection',
    };
    const residents = [
        {id:'inn-helper',name:'禾小春',role:'客舍幫手',mapId:'interior/village/inn',sprite:'innkeeper',x:11,y:10,
            lines:['被褥剛曬過，靠近床鋪就能休息。青禾村的客舍不收住宿費。','禾嫂替旅人記名冊，我負責照看空房。你離村以前，可以再檢查一次行囊。'],
            topics:[['客舍的夜晚','昨夜又有人做了同一個夢：古樹下有光，醒來卻只聽見風吹窗紙。禾嫂留著燈，讓睡不著的客人有處坐。']]},
        {id:'herb-apprentice',name:'小芩',role:'採藥學徒',mapId:'village',sprite:'herbalist',x:28,y:16,
            lines:['我替蘇師傅分揀今天採回的草藥。她正在百草藥鋪裡等你。','葉子長得相似，藥性卻可能完全不同。我先記下採集的地方，再請師傅辨認。'],
            topics:[['詢問藥鋪位置','沿這條路往北，走入百草藥鋪門口。蘇青蘅在屋內，能買補給、煉丹，也能觀照心境。']]},
        {id:'village-guide',name:'守溪',role:'村口引路修士',mapId:'village',sprite:'guide',x:32,y:23,
            lines:['過橋便能前往青雲山麓；走進門口或傳送點，就會自動換到另一處。','村長在北邊家中，禾嫂在西側客舍，陸鍛則守著南邊鐵匠鋪的爐火。'],
            topics:[['出村前的準備','先確認氣血、體力與藥品。野外持續行走可能遭遇敵人；在村裡與房屋內可以安心整理行囊。']]},
        {id:'city-innkeeper',name:'雲娘',role:'客棧主人',mapId:'interior/town/inn',sprite:'innkeeper',x:20,y:10,service:'save',
            lines:['雲來客棧收著四方的路引。你可以在這裡保存行旅進度。','本店住宿費用還沒定下，床鋪暫不提供療傷。若要免費休息回血，請回青禾村客舍。'],
            topics:[['打聽城中近況','藏書閣的引路修士常替旅人查典籍；若想找人同行，可在修習堂詢問。城南廣場還有九位遠道而來的修士。']]},
        {id:'archive-guide',name:'知卷',role:'藏書引路修士',mapId:'interior/town/archive',sprite:'guide',x:20,y:10,service:'codex',
            lines:['書可以借閱，記下的見聞卻要自己求證。這裡整理了各種圖鑑。','若要研習出生技能或功法，請前往修習堂找程硯；這裡可以查閱圖鑑、成就與尋寶記事。'],
            topics:[['翻閱封印舊聞','舊卷記著十境互相守望，而非各自封閉。書頁有幾處被水浸壞，我只把仍能讀清的字留在案上。']]},
        {id:'city-smith',name:'陸錘',role:'鑄雲鐵匠',mapId:'interior/town/workshop',sprite:'smith',x:20,y:10,service:'workshop',
            lines:['爐火熱著，先讓我看看你帶來的裝備。強化與重鑄都依原本的材料和規則處理。','別急著拆掉舊器物，先比較屬性與套裝，再決定留下哪一件。'],
            topics:[['聽聽鍛爐的聲音','師兄陸鍛說，敲得響不代表打得好。兵器最重要的，是讓握著它的人能平安回來。']],
            services:[['forging','使用百煉鍛爐'],['artifacts','查看法寶與煉製']]},
        {id:'hall-tutor',name:'程硯',role:'修習堂教頭',mapId:'interior/town/hall',sprite:'trainer',x:20,y:10,service:'techniques',
            lines:['修習堂接待獨行者，也接待結伴而來的旅人。先認清自己的功法，再看同行者的長處。','你可以在這裡研習功法與技能；整理旅伴請到靈獸苑。是否能使用某項能力，仍看原來的條件。'],
            topics:[['問修行心得','今天比昨日多懂一點，就不算白走。遇到不合自己的功法，先停下看清需求，不必急著投入資源。']],services:[['companions','整理同行旅伴']]},
        {id:'card-trader',name:'羅籤',role:'卡牌行商',mapId:'interior/town/residence',sprite:'merchant',x:20,y:10,service:'cards',
            lines:['我在百器堂的一張桌子整理卡冊。每一張牌的來歷，都值得仔細看一眼。','查看卡牌、配置與融合，都從卡牌冊操作。要消耗哪些材料，先看清楚再確認。'],
            topics:[['為何收藏卡牌','旅人總會忘記路上的某張面孔。有人把它記成故事，我則把認得的印記留在冊中。']]},
        {id:'city-herbalist',name:'青蕪',role:'補給所藥師',mapId:'interior/town/supplies',sprite:'herbalist',x:11,y:10,service:'alchemy',
            lines:['我替補給所辨藥，也替旅人看丹方。購買成藥請找店內的補給商人。','若自己煉丹，先核對丹方、材料和行囊空間；不足時便先準備，不必勉強開爐。'],
            topics:[['路上如何備藥','即時回血丹與持續再生藥劑用途不同。戰鬥中可在自己的回合選擇「用藥」，出發前記得備足生命藥。']],services:[['supplies','查看補給清單']]},
        {id:'chestnut-seller',name:'周栗',role:'栗子商販',mapId:'town',sprite:'merchant',x:28,y:26,
            lines:['栗子要在鍋邊慢慢翻，急火只會把殼炒黑。周栗抹了抹額頭，又低頭照看爐子。','今天的栗子早被街坊訂完了，我這會兒只陪你聊兩句。明早的風要是小些，香味能飄到城門。'],
            topics:[['什麼時候最好吃','出鍋後稍放一會，別急著用牙咬。修行人也怕燙吧？周栗笑著把爐門關小。']]},
        {id:'retired-guide',name:'顧慢',role:'歇腳的引路人',mapId:'town',sprite:'guide',x:39,y:31,
            lines:['別被我的姓騙了，我年輕時走山路可快。現在嘛，能坐著聽風就不急著趕路。','你不必替我找什麼。我等老朋友來下棋，他每回都說快到了，每回都還在半路。'],
            topics:[['聊聊老朋友','他下棋從不肯認輸，卻肯把最後一口水分給我。路上能遇到這種人，輸幾盤也就算了。']]},
        {id:'false-guide',name:'包路',role:'攬客嚮導',mapId:'town',sprite:'guide',x:9,y:28,gender:'male',identityDesignSource:'authored dialogue consistently uses 他',
            lines:['找路？我連雲上的近道都認得！包路把胸脯拍得響，卻避開了你手上的地圖。','問到具體橋名，他又改口說天色不對，今日不宜帶路。遠處的老嚮導聽見，只搖了搖頭。'],
            topics:[['追問近道在哪裡','包路指東又指西，最後擺手：不信就算了！你沒有付錢，也沒有跟他離開道路。'],['不再搭理','他小聲嘟囔幾句，又轉頭向別的旅人誇口。你仍可以照自己的地圖走。']]},
        {id:'shortweight-vendor',name:'許秤',role:'糧販',mapId:'town',sprite:'merchant',x:18,y:23,
            lines:['買米便看價牌，不買就別擋著。許秤用袖口壓住桌上的收條，說話比算盤還快。','有人說米少了？東西出攤就不是我的事。你若要問，先拿出憑據，別憑一句話來找我。'],
            topics:[['詢問收條','許秤把紙往回一抽：做生意哪有不記帳的！但他沒有讓你看清米重。']]},
        {id:'parcel-carrier',name:'阿篷',role:'運貨行商',mapId:'village',sprite:'merchant',x:17,y:25,
            lines:['擔子卸下來，肩頭還像壓著東西。阿篷揉揉肩，把油紙包好的運單放在膝上。','我是替客舍送米的。若問路上的事，我能說；若說我偷拿貨物，總得把單子核清楚。'],
            topics:[['聊聊送貨的路','橋面窄的時候，我就讓老人先過。貨物晚一刻不會跑，催急了人反而容易踩空。']]},
        {id:'tea-guest',name:'岑遊',role:'過路藥師',mapId:'interior/town/inn',sprite:'herbalist',x:11,y:10,
            lines:['岑遊端著一杯已經涼了的茶，望著窗格上停住的小蟲。今天我不看診，只歇腳。','沿路的草藥我認得不少，可每到一地，還是先問當地人哪條路容易淹水。懂藥也不能替代懂路。'],
            topics:[['茶都涼了','涼了也能喝。趕路時總想著下一站，偶爾坐著看它放涼，才知道自己真的停下來了。']]},
    ].map(n=>({...n,art:art(n.sprite)}));
    residents.push(...settlements.residents());
    // Keep quest/save IDs stable while moving each service into its authored room.
    const baseVillage=[['innkeeper','禾嫂','客舍主人','save'],['herbalist','蘇青蘅','百草藥師','shop'],['smith','陸鍛','爐火鐵匠','workshop'],['trainer','秦朔','演武場教頭','stats']].map(([id,name,role,service])=>({id,name,role,service,art:art(id),...(id==='trainer'?{gender:'male',age:'adult',identityDesignSource:'retained trainer masculine presentation specification'}:{})}));
    let providers;
    function serviceProviders(villagers=[]) {
        if(!providers)providers=settlements.serviceProviders([...residents,...merchants,...baseVillage]);
        return providers.map(n=>({...n,...(villagers.find(v=>v.id===n.id)||{}),mapId:n.mapId,x:n.x,y:n.y,service:n.service,serviceGroup:n.serviceGroup,services:n.services}));
    }
    function refreshHomes(){for(const n of serviceProviders())homes[n.id]=n.mapId;
        for(const id of ['town-shards','card-trader'])homes[id]=settlements.serviceHome('town','collection');}
    // A date-seeded draw is shared across characters and survives reloads without touching saves.
    /* 奇物商人每累積遊玩二十四小時（八個遊戲日）換一處；now 是實際遊玩累積的時間（遊戲時鐘的 played）。 */const CURIOS_PERIOD=24*60*60*1000,curiosDay=now=>Math.floor(now/CURIOS_PERIOD);
    function curiosVisit(catalog,now=typeof getGameClock==='function'?getGameClock().played:0) {
        const day=curiosDay(now),pool=catalog.entries.filter(e=>['town','village','region'].includes(e.kind)&&!e.chronicle).sort((a,b)=>a.id.localeCompare(b.id,'en'));
        const D=root.PixelWorldData || require('./pixel-world-data.js');
        const entry=pool[D.hash('curios-visit:'+day)%pool.length];
        if(!entry)throw Error('沒有可供奇物商人駐留的一般地圖');
        return {day,mapId:entry.id,name:entry.name,nextReset:(day+1)*CURIOS_PERIOD};
    }
    function location(id,fallback){refreshHomes();if(id==='town-curios')return root.PixelLife?.curiosVisit().mapId || fallback;return homes[id] || residents.find(n=>n.id===id)?.mapId || fallback;}
    const serviceLabels={shop:'看看補給',character:'整理裝備',stats:'查看屬性',workshop:'使用裝備工坊',shards:'查看碎片貨單',curios:'鑑看奇物',sets:'翻閱套裝收藏冊',save:'保存進度',codex:'查閱圖鑑',techniques:'研習功法',cards:'翻閱卡牌冊',alchemy:'使用百草丹房',pets:'照料靈獸'};

    function candidates(map, villagers = []) {
        const e=map.entry;
        refreshHomes();
        if(e.chronicle)return (root.PixelLongformScenes || require('./pixel-longform-scenes.js')).people(map);
        const roster=serviceProviders(villagers),providerIds=new Set(roster.map(n=>n.id));
        const locals=residents.filter(n=>!providerIds.has(n.id)&&(homes[n.id]||n.mapId)===e.id).map(n=>homes[n.id]?{...n,mapId:homes[n.id],serviceGroup:'collection',services:settlements.serviceFamilies.collection}:n);
        if(e.kind==='village')return [...(e.id==='village'?villagers.filter(n=>!homes[n.id]):[]),...locals];
        if(e.kind==='interior')return [...roster.filter(n=>n.mapId===e.id),...[...villagers,...merchants].filter(n=>!providerIds.has(n.id)&&homes[n.id]===e.id).map(n=>{const group=n.id==='town-supplies'?'herbs':'collection';return {...n,x:20,y:10,...(n.service?{serviceGroup:group,services:settlements.serviceFamilies[group]}:{})};})].concat(locals);
        if(e.kind==='town')return [...townStory.map((n,i)=>({...n,x:12+i%5*7,y:36+Math.floor(i/5)*2})),...merchants.filter(n=>!homes[n.id]),...locals];
        if(e.kind==='region')return [{...regions[e.index],x:map.landmarks[0].x,y:map.landmarks[0].y}];
        if(e.kind==='element')return [{id:`element-merchant:${e.sourceId}`,name:'五行行商',role:'秘境行腳商人',service:'elements',serviceGroup:'travel',services:[['elements','查看五行秘境']],art:art('merchant'),x:map.spawn.x-3,y:map.spawn.y-2,
            lines:['五行之物各循其性，行路時留心此境的氣息。','五行精華各有用處。每件套裝器物一百精華，每個部位只換一次；先看清貨單與行囊空間。']}];
        if(['dungeon','time','endless'].includes(e.kind))return [{id:`guide:${e.kind}:${e.sourceId||'tower'}`,name:e.kind==='time'?'候時引路人':e.kind==='endless'?'守塔引路人':'試煉引路人',role:'引路修士',serviceGroup:'travel',services:[[e.kind==='time'?'timeDungeons':e.kind==='endless'?'tower':'dungeons','查看此處挑戰']],art:art('guide'),x:map.spawn.x-3,y:map.spawn.y-2,
            lines:[`此處是${e.shortName||e.name}。先看清入口與回程，再向深處走。`,e.kind==='time'?'時辰會改變道路開放的時機，來前記得核對天時。':e.kind==='endless'?'塔路往上延伸，能走到哪一層，仍要看你已留下的足跡。':'眼前道路可供勘察。正式試煉另有安排，這次交談不會開始挑戰。']}];
        return [];
    }
    function forMap(map, canStand, villagers = [], curiosMapId = null) {
        const list=[...candidates(map,villagers).filter(n=>n.id!=='town-curios'),...(root.PixelGatekeepers||require('./pixel-gatekeepers.js')).guards(map),...worldLife.ambient(map)];
        if(map.id===curiosMapId)list.push({...merchants.find(n=>n.id==='town-curios'),roaming:true,x:map.spawn.x+3,y:map.spawn.y+3});
        if(!list.length)return [];
        // Only choose cells connected to spawn. Existing terrain and portal routes stay unchanged.
        const queue=[map.spawn], seen=new Set([map.spawn.x+','+map.spawn.y]);
        for(let i=0;i<queue.length;i++)for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
            const x=queue[i].x+dx,y=queue[i].y+dy,key=x+','+y;
            if(seen.has(key)||!canStand(map,(x+.5)*32,(y+.5)*32))continue;
            seen.add(key);queue.push({x,y});
        }
        const placed=[];
        function canWalkAround(p){
            const ring=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]]
                .map(([dx,dy])=>canStand(map,(p.x+dx+.5)*32,(p.y+dy+.5)*32));
            // Removing the occupied center must leave its approaches connected.
            return [1,3,5,7].filter(i=>ring[i]).length>=2
                &&ring.filter((v,i)=>v!==ring[(i+1)%8]).length<=2;
        }
        for(const npc of list){
            const spacing=townStory.some(n=>n.id===npc.id)?2:3;
            const position=queue.filter(p=>map.portals.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=3)&&(map.stations||[]).every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=2)&&Math.hypot(p.x-map.spawn.x,p.y-map.spawn.y)>=2&&placed.every(q=>Math.hypot(p.x-q.x,p.y-q.y)>=spacing)
                &&(!(npc.ambient||npc.roaming)||(!['path','bridge'].includes(map.tiles[p.y][p.x])
                    &&canWalkAround(p)
                    &&map.props.every(q=>!q.size||worldLife.clearOfActors(q,[p])))))
                .sort((a,b)=>(a.x-npc.x)**2+(a.y-npc.y)**2-((b.x-npc.x)**2+(b.y-npc.y)**2))[0];
            if(!position)throw new Error('No reachable NPC placement: '+map.id+' / '+npc.id);
            const identities=root.PixelNPCIdentities||(typeof require==='function'?require('./pixel-npc-identities.js'):null);
            placed.push(identities?identities.decorate({...npc,...position,mapId:npc.mapId||map.id}):{...npc,...position});
        }
        return placed;
    }
    const api={townStory,regions,merchants,residents,homes,location,serviceLabels,forMap,curiosDay,curiosVisit,serviceProviders,candidates};
    if(typeof module==='object'&&module.exports)module.exports=api;
    root.PixelNPCData=api;
})(typeof window!=='undefined'?window:globalThis);
