(function(root){
    'use strict';
    // 隨行寵物與隨從的日常：待機小動作、說話、被摸時的反應。只影響畫面，不改任何數值或存檔。
    const min=Math.min,max=Math.max,sin=Math.sin,PI=Math.PI;
    // voice 決定看到各地風景時的語氣；acts 是待機時會做的小動作；verb 是互動鍵上的字。
    // lines：idle 停下來時、walk 走路時、touch 被摸時、win 戰鬥後。
    const WHO={
        drake_hatchling:{voice:'lively',verb:'摸頭',acts:['hop','sniff','shake','sit'],idle:['肚子有點餓……','我剛剛差點噴出一大團火喔！','等我長大，換我載你。','尾巴好像又長長了一點。'],walk:['等等我，腿短啦！','跟緊緊，跟緊緊。','那邊有香味！'],touch:['嘿嘿，再摸一下。','角角那邊最舒服！','呼嚕……呼嚕……','不可以搔肚子啦！'],win:['我剛剛有幫上忙吧？','哼哼，厲害吧！']},
        wyvern:{voice:'proud',verb:'摸頸側',acts:['stretch','look','shake'],idle:['風向變了，適合起飛。','翅膀不活動一下會僵。','我在看路，你歇著。'],walk:['走路好慢，用飛的多好。','前面我先替你看過了。','抓好，我要加速了。'],touch:['……只准你摸。','鱗片別逆著摸。','哼，手勁還行。'],win:['不值得我張開翅膀。','下次讓我先上。']},
        elder_dragon:{voice:'calm',verb:'撫鱗',acts:['stretch','look','sit'],idle:['歇息片刻，不急於一時。','老夫見過山變成海，海又變成山。','你的氣息比初見時沉穩許多。'],walk:['腳步放穩，路自然就長了。','此行不遠，慢慢走。','老夫在你身後。'],touch:['許久沒有人這樣做了。','呵，手倒是暖和。','逆鱗在頸下，莫碰。'],win:['收放有度，很好。','莫因小勝而驕。']},
        dragon_god:{voice:'proud',verb:'獻禮',acts:['stretch','look'],idle:['本座允你在此歇腳。','雲在聽本座呼吸。','天地很大，不必著急。'],walk:['本座隨行，百邪自避。','抬起頭走路。','此間風雨，皆知本座之名。'],touch:['放肆……再一下便好。','此事不許說出去。','凡人的手，竟有些暖。'],win:['理當如此。','本座只用了一根鬚。']},
        scout_drone:{voice:'machine',verb:'擦拭',acts:['look','scan','hop'],idle:['周圍掃描完畢，沒有異狀。','靈石餘量充足，心情良好。','正在記錄你發呆的樣子。'],walk:['前方路況：可以走。','距離保持中。','滴，滴，跟上了。'],touch:['鏡片變清楚了，謝謝。','偵測到溫度：很溫暖。','滴……滴滴！'],win:['戰鬥紀錄已保存。','目標消失，解除警戒。']},
        assault_mech:{voice:'machine',verb:'保養',acts:['look','scan','stretch'],idle:['關節上油中，請稍候。','彈匣已滿，隨時可以出發。','待命。'],walk:['行軍步伐，一二，一二。','左翼安全，右翼安全。','地面承重：勉強可以。'],touch:['裝甲溫度上升，原因不明。','這個螺絲，鬆很久了。','謝謝你的保養。'],win:['火力輸出正常。','建議回收彈殼。']},
        fortress_golem:{voice:'calm',verb:'拍肩',acts:['sit','look','stretch'],idle:['我站著，你可以睡。','石頭不會累，但會想你。','有我在，這裡就是門。'],walk:['一步，就是一步。','慢，但不會倒。','踩過的地，都很結實。'],touch:['肩上的青苔，請留著。','咚。這是笑聲。','你的手好小。'],win:['沒有人越過我。','你沒有受傷就好。']},
        genesis_core:{voice:'machine',verb:'輕觸',acts:['scan','look','hop'],idle:['我正在計算今天的雲。','萬物都有紋路，你也是。','靜止，也是一種運轉。'],walk:['軌道與你同步。','每一步都是新的座標。','跟隨，是我選擇的。'],touch:['你讓我多轉了一圈。','這種波動，叫作開心嗎？','核心溫度：剛剛好。'],win:['混亂已回歸秩序。','結果與推算相符。']},
        shadow_stalker:{voice:'cool',verb:'摸頭',acts:['look','sniff','sit','stretch'],idle:['影子裡比較涼。','別回頭，沒事。','我聞到陌生的腳印。'],walk:['你走你的，我在影子裡。','腳步太響了，輕一點。','……跟著呢。'],touch:['……再左邊一點。','我沒有在搖尾巴。','只有現在可以。'],win:['乾淨俐落。','牠沒看見我。']},
        void_gazer:{voice:'cool',verb:'輕拍',acts:['look','scan','hop'],idle:['我看見你忘了的東西。','不眨眼比賽，你輸了。','那裡有人……喔，是樹。'],walk:['我一直看著你喔。','前面，後面，都看得見。','飄著走比較省力。'],touch:['會、會戳到眼睛！','原來被看著是這種感覺。','再近一點，看不清楚。'],win:['我早就看見結局了。','牠的破綻，好多。']},
        abyss_lord:{voice:'proud',verb:'致意',acts:['look','stretch'],idle:['吾在此，深淵便在此。','安靜，正合吾意。','你可以坐在吾的影子裡。'],walk:['讓路者生。','吾只為你收起氣息。','走吧，莫讓吾久等。'],touch:['……膽子不小。','吾沒有笑。','罷了，隨你。'],win:['塵埃罷了。','深淵記住牠了。']},
        chaos_singularity:{voice:'cool',verb:'輕觸',acts:['scan','hop','look'],idle:['昨天和明天，都在這裡轉。','我把一顆石子變不見了。','靠太近，頭髮會翹起來。'],walk:['路是彎的，還是我是彎的？','跟著你，方向就有了。','我繞了一圈，又回來了。'],touch:['嗡……你的手還在，別怕。','這一刻，我想留著。','轉得有點快了。'],win:['它們去了別的地方。','安靜了。']},
        rat:{voice:'lively',verb:'摸頭',acts:['sniff','hop','look','shake'],idle:['地上有沒有掉靈石？','我藏了一顆花生，不告訴你在哪。','噓，我聽到銅板聲。'],walk:['跑快點，跑快點！','這條縫我鑽得過去！','跟丟了可別哭。'],touch:['耳朵後面，對對對！','吱！好癢！','給你摸，分我一口乾糧。'],win:['掉的東西我來撿！','溜得快才贏得了。']},
        ox:{voice:'calm',verb:'拍背',acts:['sit','sniff','stretch'],idle:['這裡的草，嚼起來不錯。','慢慢來，太陽還高。','背有點癢。'],walk:['一步一步，就到了。','東西重的話，放我背上。','哞，路還長著呢。'],touch:['哞……舒服。','再用力一點沒關係。','你今天也辛苦了。'],win:['站穩就贏了。','有沒有哪裡疼？']},
        rabbit:{voice:'lively',verb:'摸耳朵',acts:['hop','look','sniff','shake'],idle:['耳朵聽到風的聲音了。','跳三下，猜猜我會落在哪？','草地軟軟的，好想打滾。'],walk:['蹦，蹦，蹦！','我讓你三步，還是我贏。','別走那邊，有水窪。'],touch:['耳朵要輕輕的喔。','嗯——好舒服。','再摸我要睡著了。'],win:['一下都沒打到我！','心跳好快喔。']},
        sheep:{voice:'calm',verb:'摸羊毛',acts:['sit','sniff','shake'],idle:['冷的話，可以靠過來。','雲跟我長得好像。','要不要歇一會兒？'],walk:['慢慢走，別扭到腳。','我跟著你，咩。','今天風很舒服。'],touch:['軟吧？昨天才曬過太陽。','咩……','可以抱，不可以剪。'],win:['傷口先包一下。','大家都平安就好。']},
        rooster:{voice:'proud',verb:'順羽',acts:['stretch','look','shake','sniff'],idle:['抬頭，挺胸！','天亮是我叫的，記住了。','羽毛亂了，稍等。'],walk:['跟上我的步伐！','左邊，沒問題。右邊，沒問題。','咯，走路要有精神。'],touch:['順著毛摸，順著！','咳，今日破例。','冠不能碰，羽毛可以。'],win:['一擊正中！','這場勝利值得一啼。']},
        pig:{voice:'lively',verb:'搔肚子',acts:['sit','sniff','shake'],idle:['該吃飯了吧？','躺一下，就一下。','我夢到一座包子山。'],walk:['呼，等等我……','聞到了！前面有人在煮飯。','走一步，消一口。'],touch:['嘿嘿，肚子也要。','哼哼～','摸了我，今天會有好運喔。'],win:['打完了，可以吃了嗎？','財運來囉！']},
        tiger:{voice:'proud',verb:'摸頭',acts:['stretch','look','sit','shake'],idle:['山裡誰最大？我就問問。','爪子磨好了。','別吵，我在巡山。'],walk:['跟緊，別走散。','有我開道。','這腳印比我的小。'],touch:['呼嚕……咳，剛剛是喉嚨癢。','再摸要收費了。','只有你敢這樣。'],win:['吼！下一個！','還不夠熱身。']},
        snake:{voice:'cool',verb:'輕撫',acts:['look','sniff','shake'],idle:['嘶……這塊石頭曬得正好。','你的心跳，我聽得見。','不動，才看得清楚。'],walk:['嘶，慢一點，地上涼。','繞過去，比較近。','跟著你的影子走。'],touch:['嘶……手好暖。','別怕，我今天不咬。','再纏一圈可以嗎？'],win:['毒會慢慢說話。','牠太急了。']},
        horse:{voice:'lively',verb:'順鬃毛',acts:['shake','stretch','sniff','hop'],idle:['腳癢了，出發吧！','鬃毛被風吹亂了。','聽，遠方有路。'],walk:['這速度，我閉著眼都行。','想不想跑一段？','噠噠，噠噠。'],touch:['嘶律律！再梳一下。','脖子這邊，謝謝。','有胡蘿蔔嗎？'],win:['比風還快！','還沒跑夠呢。']},
        monkey:{voice:'lively',verb:'擊掌',acts:['hop','shake','look','stretch'],idle:['猜猜我手裡有什麼？沒有！','那棵樹我三下就上去了。','好無聊，來比倒立。'],walk:['看我翻一圈！','前面有桃子嗎？','快點快點，好戲要開始了。'],touch:['啪！擊掌！','別摸頭，會變矮。','嘻嘻，換我摸你。'],win:['耍得牠團團轉！','再來一場！']},
        dog:{voice:'lively',verb:'摸頭',acts:['sit','sniff','shake','hop'],idle:['汪！我守著，你休息。','有你的味道就安心。','那個背影……不是你，還好。'],walk:['汪！一起走！','我記得回家的路。','今天也要一起喔。'],touch:['尾巴停不下來！','汪嗚……最喜歡了。','再摸再摸再摸！'],win:['有沒有保護到你？','壞人走掉了，汪！']},
        dragon:{voice:'proud',verb:'撫鱗',acts:['stretch','look','shake'],idle:['吾火未熄，隨時可戰。','雲層之上，才是吾的床。','凡塵的風，也不算太差。'],walk:['吾伴你走一程。','腳下的山，曾是吾的枕頭。','走吧，莫辜負好天色。'],touch:['嗯……准了。','龍鱗燙手，小心。','千年來，你是第一個。'],win:['一息之間而已。','尚可。']},
    };
    // 各地風景，四種語氣各說各的；machine 給傀儡類。
    const PLACE={
        town:{lively:'哇，好多人！可以逛一下嗎？',calm:'城裡熱鬧，慢慢走別撞著人。',proud:'這城，勉強配得上我們。',cool:'人多，影子也多。',machine:'城內人數過多，停止計數。'},
        village:{lively:'有稻子的香味！',calm:'還是村子裡讓人安心。',proud:'小地方，倒也清靜。',cool:'雞在瞪我。',machine:'炊煙三處，空氣良好。'},
        azure_foothills:{lively:'竹子好高喔！',calm:'山風清爽，適合吐納。',proud:'這點山路，算什麼。',cool:'竹林裡有東西在動。',machine:'植被密度高，葉片正在掉落。'},
        blackstone_cavern:{lively:'石頭會發光耶！',calm:'小心頭頂，石筍尖得很。',proud:'黑一點而已，怕什麼。',cool:'終於夠暗了。',machine:'偵測到大量晶脈反應。'},
        scarlet_forest:{lively:'葉子紅通通的，好漂亮！',calm:'一葉落，便是一季。',proud:'這顏色襯我。',cool:'樹在看我們。',machine:'落葉數量：持續增加。'},
        nether_abyss:{lively:'這、這裡好暗，你牽著我……',calm:'莫應聲，也莫回頭。',proud:'鬼魅之流，也敢出聲？',cool:'這裡的味道，像老家。',machine:'偵測到不明低語，已靜音。'},
        celestial_expanse:{lively:'踩在雲上面！不會掉下去吧？',calm:'雲海看久了，心就寬了。',proud:'這高度，才像話。',cool:'下面什麼都沒有。',machine:'海拔超出量測範圍。'},
        tribulation_ruins:{lively:'到處都燒過了……',calm:'這裡的每把劍，都有主人。',proud:'敗者的遺跡罷了。',cool:'灰還是溫的。',machine:'偵測到殘留雷擊，請勿觸摸。'},
        stellar_road:{lively:'我要摘一顆星星給你！',calm:'星路漫長，正好說說話。',proud:'群星也得讓路。',cool:'有一顆星在眨眼，不是我。',machine:'星圖比對中，吻合。'},
        grand_void_court:{lively:'地板好亮，可以滑過去嗎？',calm:'仙庭空了，禮數仍在。',proud:'這臺階，早該由我們來踏。',cool:'太乾淨了，不自在。',machine:'建築對稱度：完美。'},
        nine_heavens_domain:{lively:'金光閃閃！',calm:'到了九霄，更要記得來路。',proud:'此處風光，方才相稱。',cool:'太亮了，借我躲一下。',machine:'光線過強，已調暗鏡片。'},
        chaos_sea:{lively:'海在天上，還是天在海裡？',calm:'界海無岸，跟緊我。',proud:'混沌又如何，走便是。',cool:'它在叫每個人的名字。',machine:'座標失效，改以你為準。'},
        'village/ore_stream':{lively:'水裡有亮亮的砂子！',calm:'聽，是敲礦的聲音。',proud:'這村子的鐵，還行。',cool:'礦坑口很涼快。',machine:'水質含微量金屬。'},
        'village/red_maple':{lively:'可以在落葉堆裡打滾嗎？',calm:'楓紅了，又是一年。',proud:'紅得有氣勢。',cool:'落葉踩起來好吵。',machine:'染料氣味，濃度適中。'},
        'village/lantern_ferry':{lively:'燈燈會飄走耶！',calm:'每盞燈，都是一句話。',proud:'渡口有燈，路就不算暗。',cool:'燈下的影子，特別長。',machine:'漂浮燈火，計數中。'},
        'village/listening_cloud':{lively:'叮叮噹噹，好好聽！',calm:'風過鈴響，不必說話。',proud:'這曲子，尚能入耳。',cool:'太安靜，反而聽得見。',machine:'環境音量：極低。'},
        'village/star_ford':{lively:'那個大筒子可以看星星嗎？',calm:'今夜的星，格外近。',proud:'星星在向我們致意。',cool:'白天也有星，只是你看不見。',machine:'觀測條件：良好。'},
        'village/returning_tide':{lively:'有魚的味道！',calm:'潮退了，還會再來。',proud:'海也得退三步。',cool:'浪在數數。',machine:'鹽分偏高，注意生鏽。'},
        snow:{lively:'下雪了！你看，我的腳印！',calm:'雪落無聲，走慢些。',proud:'一身白，倒也不難看。',cool:'雪會記住誰來過。',machine:'降雪中，關節已預熱。'},
        blizzard:{lively:'風好大！我、我要被吹走了！',calm:'風雪正緊，靠近我一點。',proud:'這點風，吹不動我。',cool:'什麼都看不見，正好。',machine:'能見度偏低，請跟緊。'},
        fog:{lively:'霧霧的，我抓著你的衣角！',calm:'霧裡看路，看腳下就好。',proud:'霧再濃，也遮不住我。',cool:'這種天氣，最適合我。',machine:'能見度下降，改用聲納。'},
        gale:{lively:'葉子追著我跑！',calm:'風大，把領子拉緊。',proud:'風也來替我開路。',cool:'風裡有紙的聲音。',machine:'風速偏高，葉片撞擊十七次。'},
        embers:{lively:'燙燙燙！火星掉下來了！',calm:'別抬頭，小心灰燼入眼。',proud:'區區火星，暖身而已。',cool:'灰裡還有人在說話。',machine:'偵測到高溫落塵，注意衣袖。'},
        meteors:{lively:'流星！快許願快許願！',calm:'每一顆，都有人在等。',proud:'星辰墜地，也算來拜見我。',cool:'別許太大聲，會被聽見。',machine:'軌跡已計算，不會砸到你。'},
        petals:{lively:'好香！我要接一百片！',calm:'花落有時，慢慢看。',proud:'這排場，才配得上我。',cool:'花瓣黏在鼻子上了。別笑。',machine:'花瓣沉積中，暫緩清掃。'},
        ghostfire:{lively:'那、那個火在看我……',calm:'冥火不傷人，別去碰就好。',proud:'小小鬼火，也敢攔路？',cool:'它們在跟我打招呼。',machine:'火焰溫度：低於冰點。'},
        aurora:{lively:'天空在跳舞！',calm:'這樣的光，一生難得幾回。',proud:'天也知道為我添彩。',cool:'光後面，有東西在游。',machine:'光譜異常美麗。已存檔。'},
        rainbow:{lively:'彩虹！從那頭跑到這頭！',calm:'雨過了，心也晴了。',proud:'七色之橋，尚可一走。',cool:'太亮了……但還不錯。',machine:'雨後折射，色彩完整。'},
        water:{lively:'你看水裡，有魚跳起來！',calm:'水聲聽著舒服。',proud:'水面照得我挺好看。',cool:'水底有眼睛。',machine:'水邊濕滑，請小心。'},
        hurt:{lively:'你流血了！快休息一下！',calm:'傷要先養，路不會跑。',proud:'逞強可不算本事。',cool:'你的血味太重了。',machine:'警告：氣血偏低。'},
        home:{lively:'屋裡暖暖的。',calm:'坐下喝口茶吧。',proud:'屋簷低了點。',cool:'角落歸我。',machine:'室內溫度適宜。'},
    };
    const DURATION={look:1.5,sniff:1.9,sit:5.2,stretch:1.7,hop:1.05,shake:.85,scan:2.2,happy:1.5};
    const fallback={voice:'lively',verb:'摸頭',acts:['look','sniff','hop'],idle:['……'],walk:['……'],touch:['！'],win:['！']};
    const who=id=>Object.hasOwn(WHO,id)?WHO[id]:fallback;
    const nameOf=id=>{const g=typeof PETS!=='undefined'&&PETS[id]||typeof ZODIAC_COMPANIONS!=='undefined'&&ZODIAC_COMPANIONS[id];return g?.name||'夥伴';};
    const reduced=()=>root.PixelSettings?.reducedMotion?.()??false;

    // 說過的話先不重複；同一時間只有一隻在說。
    const recent=[];let speaking=null,quiet=4,place=null,fought=false,clock=0;
    function choose(list){const fresh=list.filter(t=>!recent.includes(t)),pool=fresh.length?fresh:list,text=pool[Math.floor(Math.random()*pool.length)];recent.push(text);if(recent.length>14)recent.shift();return text;}
    function say(m,text){speaking={m,text,at:clock,for:2.2+text.length*.13};quiet=22+Math.random()*22;}
    function start(m,type){m.act={type,at:clock,for:DURATION[type]};}
    // The first remark after the sky turns is about the sky.
    let sky='';const skyOf=map=>{const s=map.entry&&root.PixelWeather?.scene(map.id,new Date());return s?s.rainbow?'rainbow':s.weather:'clear';};
    const skyLine=(map,voice)=>PLACE[skyOf(map)]?.[voice]||null;
    const placeLine=(map,key,voice)=>(PLACE[key]||(map.entry?.kind==='interior'?PLACE.home:null))?.[voice];

    // 每一格由跟隨程式呼叫；rest 是主角已站定的秒數。
    function update(team,state,map,pos,rest,dt){
        clock+=dt;if(!team.length){speaking=null;return;}
        if(speaking&&(!team.includes(speaking.m)||clock-speaking.at>speaking.for))speaking=null;
        if(place!==map.id){place=map.id;for(const m of team)m.act=null;speaking=null;quiet=fought?1.2:2.6;team.fresh=true;}
        for(const m of team){
            if(m.act&&(clock-m.act.at>m.act.for||m.walking&&m.act.type!=='happy'))m.act=null;
            m.wait=rest?(m.wait??3+Math.random()*4)-dt:3+Math.random()*4;
            if(rest>1.5&&m.wait<=0&&!m.walking&&!m.act&&!reduced()){const acts=who(m.actor.id).acts;start(m,acts[Math.floor(Math.random()*acts.length)]);m.wait=m.act.for+2.5+Math.random()*5;}
        }
        if((quiet-=dt)>0||speaking)return;
        if(!skyLine(map,'calm'))sky='';
        const m=team[Math.floor(Math.random()*team.length)],w=who(m.actor.id),hp=state.player?.hp/state.player?.maxHp;let text=null;
        if(fought){fought=false;text=choose(w.win);if(!reduced())start(m,'happy');}
        else if(hp>0&&hp<.3)text=PLACE.hurt[w.voice];
        else if(skyLine(map,w.voice)&&(sky!==skyOf(map)||Math.random()<.3)){sky=skyOf(map);text=skyLine(map,w.voice);}
        else if(team.fresh)text=placeLine(map,map.id,w.voice);
        else if(Math.random()<.3)text=nearWater(map,pos)?PLACE.water[w.voice]:placeLine(map,map.id,w.voice);
        team.fresh=false;
        if(!text||recent.at(-1)===text)text=choose(rest?w.idle:w.walk);else if(!recent.includes(text))recent.push(text);
        say(m,text);
    }
    function nearWater(map,p){const x=Math.floor(p.x/32),y=Math.floor(p.y/32);for(let j=-3;j<4;j++)for(let i=-3;i<4;i++)if(map.tiles[y+j]?.[x+i]==='water')return true;return false;}

    const PET_WAIT=60; // 每隻被摸過後，隔這麼多秒才會再讓人摸
    const resting=m=>m.touched!==undefined&&clock-m.touched<PET_WAIT;
    // 主角摸牠：轉過來面對主角、開心跳兩下，說一句被摸的話。
    function touch(m,pos){
        if(!m||resting(m))return false;
        m.touched=clock;m.look=pos.x>=m.x?1:-1;m.want=m.look;m.roam=null;if(!reduced())start(m,'happy');m.love=clock;say(m,choose(who(m.actor.id).touch));return true;
    }
    // 互動鍵輪流招呼：最久沒被摸的那一隻優先。
    function target(team,pos){return (team||[]).filter(m=>m.actor.body&&!resting(m)&&m.x!=null&&Math.hypot(m.x-pos.x,m.y-pos.y)<112).sort((a,b)=>(a.touched??-1)-(b.touched??-1))[0]||null;}
    const at=(team,x,y)=>(team||[]).find(m=>m.actor.body&&Math.abs(x-m.x)<22&&y>m.y-46&&y<m.y+8)||null;

    // 小動作換算成身體的縮放、傾斜與離地高度。
    const REST={sx:1,sy:1,turn:0,up:0};
    function pose(m){
        const a=m.act;if(!a)return REST;
        const t=clock-a.at,p=min(1,t/a.for),hold=min(1,t/.28,(a.for-t)/.28),q=max(0,hold)**2*(3-2*max(0,hold));
        switch(a.type){
            case 'sit':return {sx:1+.06*q,sy:1-.13*q+.012*sin(t*2.4)*q,turn:0,up:0};
            case 'sniff':return {sx:1,sy:1-.05*q,turn:(.13+.035*sin(t*13))*q,up:0};
            case 'stretch':return {sx:1-.05*sin(PI*p),sy:1+.1*sin(PI*p),turn:-.1*sin(PI*p),up:0};
            case 'shake':return {sx:1+.03*sin(t*42)*q,sy:1,turn:.075*sin(t*38)*q,up:0};
            case 'scan':return {sx:1,sy:1,turn:.06*sin(t*3.4)*q,up:.05*q};
            case 'hop':case 'happy':{const n=a.type==='happy'?3:2,h=(p*n)%1,s=sin(PI*h),land=max(0,1-min(h,1-h)*7);return {sx:1+.07*land,sy:1-.1*land+.05*s,turn:.05*sin(p*n*PI),up:.2*s};}
            case 'look':{if(!m.act.turned&&p>.2){m.act.turned=true;m.look=-(Math.sign(m.face)||1);}if(p>.85&&m.act.turned===true){m.act.turned=2;m.look=-m.look;}return {sx:1,sy:1,turn:-.03*q,up:0};}
        }
        return REST;
    }

    // ---- 對話泡泡與被摸時的愛心 ----
    function heart(c,x,y,r){c.beginPath();c.moveTo(x,y+r);c.bezierCurveTo(x-r*1.7,y-r*.15,x-r*.85,y-r*1.25,x,y-r*.35);c.bezierCurveTo(x+r*.85,y-r*1.25,x+r*1.7,y-r*.15,x,y+r);c.closePath();}
    function wrap(c,text,wide){const rows=[];let row='';for(const ch of text){if(row&&c.measureText(row+ch).width>wide&&!'，。！？、…～」'.includes(ch)){rows.push(row);row='';}row+=ch;}if(row)rows.push(row);return rows;}
    function bubble(c,view,px,py,text,k){
        if(k<=0)return;
        c.save();c.font='14px "Microsoft JhengHei", sans-serif';c.textAlign='left';c.textBaseline='alphabetic';
        const rows=wrap(c,text,168),w=Math.ceil(max(...rows.map(r=>c.measureText(r).width)))+20,h=rows.length*19+12;
        const x=Math.round(max(6,min(view.width-w-6,px-w/2))),y=Math.round(max(view.insetTop||6,py-h-7)),tail=max(x+10,min(x+w-10,px));
        c.globalAlpha=min(1,k);c.translate(0,(1-k)*5);
        c.beginPath();c.moveTo(x+4,y);c.lineTo(x+w-4,y);c.lineTo(x+w,y+4);c.lineTo(x+w,y+h-4);c.lineTo(x+w-4,y+h);c.lineTo(tail+6,y+h);c.lineTo(tail,y+h+7);c.lineTo(tail-6,y+h);c.lineTo(x+4,y+h);c.lineTo(x,y+h-4);c.lineTo(x,y+4);c.closePath();
        c.fillStyle='#f6ecd6';c.fill();c.lineWidth=2;c.strokeStyle='#5f4229';c.stroke();
        c.fillStyle='#35261b';rows.forEach((r,i)=>c.fillText(r,x+10,y+20+i*19));c.restore();
    }
    function draw(c,team,offset,view){
        for(const m of team||[]){
            const t=clock-(m.love??-9);if(t>1.5||m.x==null)continue;
            c.save();for(let i=0;i<4;i++){const p=(t-i*.14)/1.05;if(p<=0||p>=1)continue;const x=m.x-offset.x+(i<2?-1:1)*(19+i%2*9+p*7)+sin(p*5+i)*3,y=m.y-offset.y-14-p*30;c.globalAlpha=min(1,p*6,(1-p)*2.4);heart(c,x,y,3.6+i%2*1.4);c.lineWidth=1.6;c.strokeStyle='#5d1f33';c.stroke();c.fillStyle=i%2?'#ff9db0':'#f0607c';c.fill();}c.restore();
        }
        const s=speaking;if(!s||s.m.x==null)return;
        const t=clock-s.at;bubble(c,view,s.m.x-offset.x,s.m.y-offset.y-(s.m.actor.air?52:46),s.text,min(1,t/.16,(s.for-t)/.25));
    }
    root.PixelPetLife={bubble,update,touch,target,at,pose,draw,nameOf,verb:id=>who(id).verb,battled(){fought=true;},
        get speaking(){return speaking?{id:speaking.m.actor.id,text:speaking.text}:null;},data:{WHO,PLACE,DURATION},
        debug:{say,start,skip(s){clock+=s;},get clock(){return clock;}}};
})(window);
