(function (root) {
    'use strict';
    const villages = [
        {id:'ore_stream',name:'礦溪村',region:'blackstone_cavern',theme:'stone',layout:'mine',pin:[20,57],
            keeper:['石照','yangong'],local:['羅砧','礦工頭','smith'],specialist:['鍾鐵','爐火匠','chiheng','workshop'],inn:['石娘','fanglan'],
            buildings:[['inn',9,23,'石火客舍','inn','save'],['shop',37,22,'礦溪鍛坊','forge','character'],['home',11,8,'礦工會舍','study','stats']],
            lore:['村裡的溪水從石窟深處流來。白天洗礦，入夜便聽見水撞石壁的聲音。','別跟著回音進岔洞。礦工在路口留了石記，回程時認那些刻痕就好。'],
            trade:['爐裡燒的是礦溪的石炭，火慢，打出來的器物倒耐用。','帶來的裝備可以在工坊強化、重鑄或拆解，材料與風險都先列清楚。']},
        {id:'red_maple',name:'赤楓村',region:'scarlet_forest',theme:'autumn',layout:'grove',pin:[41,44],
            keeper:['葉行','lusheng'],local:['樵叔','護林人','elder'],specialist:['桑芷','採藥師','herbalist','shop'],inn:['阿楓','xiaoman'],
            buildings:[['inn',11,23,'楓影客舍','inn','save'],['shop',36,10,'桑芷藥寮','herbs','shop'],['home',10,8,'護林小屋','home','stats']],
            lore:['楓葉落下來要掃，樹根旁的枯葉卻得留下。土要有一層被子才養得住新芽。','古林深處的紅光不是村裡的燈。走到分岔處，記得回頭看看路。'],
            trade:['這裡晾的草藥帶著林子的味道，卻不是每片葉子都能入藥。','補給照原牌價出售。買好再確認行囊，路上用藥的門檻也可以自行調整。']},
        {id:'lantern_ferry',name:'渡燈村',region:'nether_abyss',theme:'nether',layout:'ferry',pin:[15,39],
            keeper:['燈叟','dugui'],local:['柳渡','渡口船家','guide'],specialist:['白蘅','渡口藥師','baishuang','shop'],inn:['盧婆','innkeeper'],
            buildings:[['inn',10,23,'留燈客舍','inn','save'],['shop',37,23,'渡口藥鋪','herbs','shop'],['home',10,8,'船家舊屋','home','stats']],
            lore:['水上有霧時，船家只認岸邊那一排燈。燈要有人添油，路才不會斷。','我守的是渡口，不替人渡劫。往深淵去的人，回來時還能叫出自己的名字就好。'],
            trade:['別用河水送藥。屋後井裡的水清些，煎藥也要等它真正滾開。','店裡只賣原有補給，不拿陌生的藥方試你。看清效果再買。']},
        {id:'listening_cloud',name:'聽雲村',region:'celestial_expanse',theme:'cloud',layout:'terrace',pin:[17,22],
            keeper:['雲衡','qingwen'],local:['林霽','製茶翁','treekeeper'],specialist:['程舟','行旅商人','merchant','shop'],inn:['晴娘','azhao'],
            buildings:[['inn',10,23,'聽風客舍','inn','save'],['shop',37,22,'雲路補給','herbs','shop'],['home',11,8,'雲茶小院','study','stats']],
            lore:['雲影過茶田時，葉子看著會暗一陣。等光回來再摘，才不會把老葉混進去。','高處的風總催人往前走。坐下聽一會，也許能分清自己想去哪裡。'],
            trade:['肩上的貨箱跟著我上了好幾段雲階，最怕的不是重，是包繩鬆了。','這裡的補給與青雲城同價。你省下的是路，不必再被多算一筆貨錢。']},
        {id:'star_ford',name:'星津村',region:'stellar_road',theme:'star',layout:'observatory',pin:[48,24],
            keeper:['衡星','qisuan'],local:['許宿','觀星者','wenmo'],specialist:['沈弦','星津器匠','luoxuan','workshop'],inn:['溫夜','mengjian'],
            buildings:[['inn',10,23,'長夜客舍','inn','save'],['shop',37,23,'星津器坊','forge','character'],['home',24,6,'觀星小院','study','stats']],
            lore:['津口的石盤每年都要校一次。星在走，人畫在紙上的線也不能永遠不動。','古道看著沒有盡頭，但村裡的燈只照一小段。想得太遠時，先看看腳下。'],
            trade:['器物上的裂紋不會因為映著星光就消失。先找準它，再決定修還是換。','重鑄會改變詞綴。要留下的那一道，記得先鎖好。']},
        {id:'returning_tide',name:'歸潮村',region:'chaos_sea',theme:'chaos',layout:'shore',pin:[88,22],
            keeper:['潮生','xuanheng'],local:['霍礫','岸邊拾荒人','yuelie'],specialist:['陸汐','歸潮藥師','lingyu','shop'],inn:['寧岸','axing'],
            buildings:[['inn',11,23,'歸潮客舍','inn','save'],['shop',37,23,'陸汐藥屋','herbs','shop'],['home',11,8,'岸石小屋','home','stats']],
            lore:['潮退後能撿到不少舊物，卻不是每樣都該帶回家。聽著像有人說話的，我會留在岸上。','別把海面的光當成道路。村裡鋪的石階一直通到岸邊，回來就認它。'],
            trade:['海風會把藥包吹潮，我把封口又折了一層。你取出藥後也記得蓋好。','補給仍照原本效果與價格交易。歸潮村只是多一處能停下整理的地方。']},
    ];
    const nodes = [
        {id:'village',name:'青禾村',region:'azure_foothills',array:[24,18],keeper:['問橋','guide'],keeperAt:[28,18]},
        {id:'town',name:'青雲城',region:'azure_foothills',array:[28,13],keeper:['陣南','trainer'],keeperAt:[32,13]},
        ...villages.map(v=>({id:`village/${v.id}`,name:v.name,region:v.region,array:[24,18],keeper:v.keeper,keeperAt:[28,18]})),
    ];
    // 普通道路的出口方位依世界地圖上兩地的相對位置：[甲地, 甲地出口邊, 甲地位置, 乙地, 乙地位置]，乙地用相反的邊。
    const ROAD_LINKS = [
        ['village', 'up', 40, 'azure_foothills', 12], ['town', 'up', 28, 'azure_foothills', 24],
        ['azure_foothills', 'up', 19, 'blackstone_cavern', 34], ['blackstone_cavern', 'right', 7, 'scarlet_forest', 27],
        ['scarlet_forest', 'left', 9, 'nether_abyss', 7], ['nether_abyss', 'up', 19, 'celestial_expanse', 12],
        ['celestial_expanse', 'right', 12, 'tribulation_ruins', 25], ['tribulation_ruins', 'right', 10, 'stellar_road', 26],
        ['stellar_road', 'right', 9, 'grand_void_court', 25], ['grand_void_court', 'right', 11, 'nine_heavens_domain', 26],
        ['nine_heavens_domain', 'right', 9, 'chaos_sea', 26],
        ['village/ore_stream', 'up', 29, 'blackstone_cavern', 12], ['village/red_maple', 'up', 32, 'scarlet_forest', 36],
        ['village/lantern_ferry', 'left', 30, 'nether_abyss', 27], ['village/listening_cloud', 'up', 33, 'celestial_expanse', 36],
        ['village/star_ford', 'up', 32, 'stellar_road', 12], ['village/returning_tide', 'up', 35, 'chaos_sea', 12],
    ];
    const OPPOSITE_EDGE = {up: 'down', down: 'up', left: 'right', right: 'left'};
    function roadExit(from, to) {
        const link = ROAD_LINKS.find(l => l[0] === from && l[3] === to || l[3] === from && l[0] === to);
        return link[0] === from ? {edge: link[1], at: link[2]} : {edge: OPPOSITE_EDGE[link[1]], at: link[4]};
    }
    const SIDE = {up:'北',down:'南',left:'西',right:'東'};
    const roadSide = (from, to) => SIDE[roadExit(from, to).edge];
    const guardId = id => `array-keeper:${id}`;
    function village(id) { return villages.find(v=>`village/${v.id}`===id) || null; }
    function node(id) { return nodes.find(n=>n.id===id) || null; }
    const serviceFamilies = {
        inn:[['character','整理裝備'],['bag','整理行囊'],['stats','查看屬性'],['offline','領取離線所得']],
        forge:[['workshop','使用裝備工坊'],['forging','使用百煉鍛爐'],['artifacts','查看法寶與煉製'],['autoGear','設定自動裝備']],
        herbs:[['shop','看看補給'],['alchemy','使用百草丹房'],['heart','觀照心境']],
        cultivation:[['skills','研習技能'],['techniques','研習功法'],['talents','查看天賦'],['builds','整理流派'],['enlightenment','參悟修行'],['cultivation','查看修行境界'],['roots','查看靈根'],['destiny','查看命格'],['iteration','輪迴迭代']],
        commissions:[['quests','查看任務'],['story','查看主線'],['sidequests','查看支線'],['longform','查看續作案件'],['daily','查看每日任務'],['journal','翻閱行旅日誌']],
        collection:[['shards','查看碎片貨單'],['cards','翻閱卡牌冊'],['sets','翻閱套裝收藏冊'],['whereabouts','查詢奇物商人行蹤']],
        sanctuary:[['companions','整理同行旅伴'],['pets','照料靈獸'],['mounts','查看坐騎']],
        archive:[['codex','查閱圖鑑'],['achievements','查看成就'],['titles','查看稱號'],['treasure','查看寶箱記事']],
        travel:[['atlas','查看行旅地圖'],['dungeons','查看一般副本'],['timeDungeons','查看時辰秘境'],['elements','查看五行秘境'],['tower','查看無盡塔']]
    };
    function serviceHome(mapId,group) {
        const designs=root.PixelVillageDesigns||(typeof require==='function'?require('./pixel-village-designs.js'):null);
        const building=designs?.buildingFor(mapId,group);
        if(!building)throw Error('未找到服務建築：'+mapId+'/'+group);
        return building.roomId;
    }
    const groupRoles={inn:'客舍主人',forge:'鍛造師',herbs:'藥師',cultivation:'修行教習',commissions:'委託記事人',collection:'收藏掌櫃',sanctuary:'靈獸照護人',archive:'藏書人',travel:'行旅引路人'};
    const namesBySettlement={
        village:{commissions:'禾筆',collection:'許藏',sanctuary:'柳棲',archive:'沈卷',travel:'江途'},
        town:{commissions:'雲冊',sanctuary:'林伴',travel:'程行'},
        ore_stream:{herbs:'石芩',cultivation:'梁定',commissions:'羅記',collection:'鍾藏',sanctuary:'溪棲',archive:'石卷',travel:'礦舟'},
        red_maple:{forge:'楓錘',cultivation:'葉定',commissions:'秋記',collection:'桑藏',sanctuary:'林棲',archive:'楓卷',travel:'林途'},
        lantern_ferry:{forge:'渡錘',cultivation:'燈定',commissions:'柳記',collection:'渡藏',sanctuary:'岸棲',archive:'燈卷',travel:'白舟'},
        listening_cloud:{forge:'雲錘',cultivation:'林定',commissions:'茶記',collection:'程藏',sanctuary:'雲棲',archive:'茶卷',travel:'霽途'},
        star_ford:{herbs:'星芩',cultivation:'衡定',commissions:'沈記',collection:'許藏星',sanctuary:'夜棲',archive:'星卷',travel:'津舟'},
        returning_tide:{forge:'潮錘',cultivation:'霍定',commissions:'岸記',collection:'陸藏潮',sanctuary:'潮棲',archive:'潮卷',travel:'寧舟'}
    };
    function serviceProviders(existing=[]) {
        const used={village:{inn:'innkeeper',forge:'smith',herbs:'herbalist',cultivation:'trainer'},town:{inn:'city-innkeeper',forge:'city-smith',herbs:'city-herbalist',cultivation:'hall-tutor',collection:'town-sets',archive:'archive-guide'}};
        for(const v of villages)used[v.id]={inn:`resident:${v.id}:inn`,[v.specialist[3]==='workshop'?'forge':'herbs']:`resident:${v.id}:specialist`};
        const list=[];
        for(const n of nodes){const key=n.id.replace('village/','');for(const group of Object.keys(serviceFamilies)){
            const id=used[key]?.[group]||`service:${key}:${group}`, prior=existing.find(p=>p.id===id),name=prior?.name||namesBySettlement[key]?.[group],mapId=serviceHome(n.id,group);
            const building=root.PixelVillageDesigns.buildingFor(n.id,group);
            list.push({...prior,id,name:name||id,role:prior?.role||groupRoles[group],mapId,x:building.actor.x,y:building.actor.y,
                ...(!prior?{gender:['inn','herbs','commissions','sanctuary'].includes(group)?'female':'male',age:'adult',identityDesignSource:'new service resident presentation'}:{}),
                serviceGroup:group,services:serviceFamilies[group],service:prior?.service==='save'||serviceFamilies[group].some(([feature])=>feature===prior?.service)?prior.service:serviceFamilies[group][0][0],
                art:prior?.art||`assets/pixel-npcs/${group==='forge'?'smith':group==='herbs'?'herbalist':group==='inn'?'innkeeper':group==='cultivation'?'trainer':group==='collection'?'merchant':'guide'}.png`,
                lines:prior?.lines||[`我是${name}，在${n.name}的${groupRoles[group]}。需要整理行旅事務，便到屋內坐坐。`,`這裡的${groupRoles[group]}服務沿用既有條件與規則；選定所需項目，再仔細核對。`]});
        }}return list;
    }
    function residents() {
        const list = nodes.map(n=>({id:guardId(n.id),name:n.keeper[0],role:`${n.name}引路人`,mapId:n.id,
            x:n.keeperAt[0],y:n.keeperAt[1],art:`assets/pixel-npcs/${n.keeper[1]}.png`,
            lines:[`這裡是${n.name}。沿著鋪好的道路走到盡頭，就能前往相鄰地區。`,
                n.id==='town'?'城北道路通往青雲山麓；各處試煉入口仍在城內。':'村'+roadSide(n.id,n.region)+'道路通往'+(n.id==='village'?'青雲山麓':'村外所屬區域')+'，沿原路也能回村。',
                '普通道路不用啟用，也不收通行費。野外仍會遇敵，出發前記得準備補給。']}));
        for (const v of villages) {
            const mapId=`village/${v.id}`, art=id=>`assets/pixel-npcs/${id}.png`;
            list.push({id:`resident:${v.id}:local`,name:v.local[0],role:v.local[1],mapId,x:16,y:12,
                art:art(v.local[2]),lines:v.lore,topics:[['問附近道路',`${v.name}${roadSide(mapId,v.region)}側村口連著${v.region==='blackstone_cavern'?'玄石洞窟':v.region==='scarlet_forest'?'赤霞古林':v.region==='nether_abyss'?'幽冥深淵':v.region==='celestial_expanse'?'蒼穹天域':v.region==='stellar_road'?'星河古道':'混沌界海'}的${roadSide(v.region,mapId)}側支路。村外仍會遇敵，離開前先整理補給。`]]});
            list.push({id:`resident:${v.id}:specialist`,name:v.specialist[0],role:v.specialist[1],mapId:`interior/${mapId}/shop`,
                x:20,y:10,art:art(v.specialist[2]),service:v.specialist[3],lines:v.trade});
            list.push({id:`resident:${v.id}:inn`,name:v.inn[0],role:`${v.name}客舍主人`,mapId:`interior/${mapId}/inn`,
                x:20,y:10,art:art(v.inn[1]),service:'save',lines:[`到了${v.name}，先把一路的見聞記下。客舍可以保存你的角色與落腳位置。`,
                    '這裡的床鋪暫不提供療傷，也不收住宿費。需要免費休息回血時，青禾村客舍的禾嫂會替你安排。']});
        }
        return list;
    }
    const api = {roadExit, roadSide, villages,nodes,village,node,guardId,residents,serviceFamilies,serviceHome,serviceProviders};
    if (typeof module==='object' && module.exports) module.exports=api;
    root.PixelSettlements=api;
})(typeof window!=='undefined'?window:globalThis);
