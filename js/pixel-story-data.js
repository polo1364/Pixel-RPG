(function(root){
    'use strict';
    // Chapter text is data; progression and UI never interpret prose as commands.
    const routes=[
        {id:'guardian',className:'護法真君',title:'古樹下的殘誓',start:'elder',memento:'不署姓名的誓箋',next:'不在名冊的路人',
         intro:['沈長青把一張燒焦的誓箋放在桌上。古樹失光那夜，村口的護符只護住了有村籍的人。','一個沒有名字的孩子留在橋外。他走向山麓前問我：沒有名字的人，也有人守嗎？你佩著護誓之盾，我想聽你的回答。'],
         choices:[['先救人，再查誓箋。','那便先去聽禾嫂說。他留下的不是姓名，而是一碗沒喝完的粥。'],['我要先知道誓約保護誰。','問得好。去找禾嫂，讓那個孩子的處境成為你判斷的依據。']],
         steps:[{npc:'innkeeper',label:'向禾嫂詢問橋外的孩子',lines:['孩子把銅錢放在門外，說自己不在名冊裡，不能住店。我叫他進來，他卻怕連累我們。','我替他包了乾糧。他說山麓還有別人。去找阿榆看看護符，別讓那些人再被攔住。']},{npc:'treekeeper',label:'請阿榆辨認殘誓',lines:['誓箋的邊角不是燒掉的，是被刮去的。缺的兩個字，也許就是「眾生」。','我不能替你補上沒看見的字。先到青雲山麓試走護路範圍，擊退一次攔路妖物，平安回來告訴村長。']},{battle:true,label:'在青雲山麓行走遭遇並獲勝一次'}],
         ending:['你回來了。路上有人能過，紙上的名冊卻還說他們不能過。這道誓約值得重新讀一遍。','收下這張空白誓箋，不必急著署名。等你找到那個孩子，再決定要把誰寫進自己的守護裡。']},
        {id:'berserker',className:'狂戰真君',title:'血鳴之夜',start:'herbalist',memento:'三拍息血結',next:'雙刃初試',
         intro:['你的腕上血印在古樹失光後發熱。蘇青蘅沒有碰刀，只把一根細繩放在你掌心。','我收到族醫赤蘅的舊信：血鳴時先記下清醒的時刻，不能只記下失控。今晚，你還記得自己為何握刀嗎？'],
         choices:[['為了不讓族人受傷。','那就把這句話留給自己。秦朔能幫你把呼吸與出刀分開。'],['我想知道這股力量從哪裡來。','我也想知道。先去秦朔那裡試著停刀，能停下，才有餘地追查。']],
         steps:[{npc:'trainer',label:'向秦朔練習停刀與呼吸',lines:['別用更大的力氣壓住手。看著我，吸氣一拍，握刀一拍，鬆手一拍。','你停住了。接著去問阿榆，古樹失光時有沒有相同的節拍。']},{npc:'treekeeper',label:'向阿榆核對古樹的脈動',lines:['那晚樹根像鼓一樣震了三下，卻沒有風。你說血印也在同時發熱？我會把時刻記下。','去山麓打一場便回來，別為了證明自己而追擊。讓藥師看看，戰後的你還能不能解開這個繩結。']},{battle:true,label:'在青雲山麓完成一次遭遇後回診'}],
         ending:['你親手解開了繩結。戰鬥沒有替你作完所有選擇，這比刀上的血更值得記下。','把三拍息血結帶著。赤蘅若再來信，我會告訴她：這裡有人正在學會使用力量，而不是交出自己。']},
        {id:'shadow',className:'影殺真君',title:'樹影中的追令',start:'innkeeper',memento:'反寫的空名紙',next:'被跟蹤的旅人',
         intro:['禾嫂在你的茶碗下壓了一張紙。墨跡寫著追索無名行者，落款卻被水浸去。','送紙的人沒有吃飯，只問古樹什麼時候熄的。我沒告訴他你住哪間房；但你得知道，有人把你的行蹤和這棵樹連在一起。'],
         choices:[['我先查這張紙的來處。','村長收過同樣的紙。去比對墨痕，別急著找送信人算帳。'],['不能讓客舍捲進去。','躲開不會讓紙上的名字消失。去找村長，把看見的線索留下。']],
         steps:[{npc:'elder',label:'向沈長青比對追令副本',lines:['這份是昨日送到的，缺的不是落款，而是被追索者的名字。有人希望我們先認人，再替他填罪名。','阿榆在樹下撿到一片紙角，你去看看是否同源。不要把猜測當成證據。']},{npc:'treekeeper',label:'辨認樹下紙角的反寫墨字',lines:['把紙對著光，背面有反寫的「留活口」。我看不懂誰在追誰，只知道兩道命令並不一致。','山麓路上也有人追查行者。先走一段，擊退一次攔路妖物便回客舍；今天不追任何陌生人的背影。']},{battle:true,label:'巡查青雲山麓並擺脫一次妖物遭遇'}],
         ending:['你沒有跟著那張紙去殺人。很好，至少今晚的故事還由活人來講。','這張反寫的紙由你保管。我會記得你來過，也會記得：不肯報名字的人，仍然能有一間房。']},
        {id:'dao',className:'道法真君',title:'古樹不應失光',start:'treekeeper',memento:'有批註的護路經頁',next:'錯誦的護路咒',
         intro:['阿榆展開一頁護路經，字跡端正，頁腳寫著「靈光長明」。他指向身後沒有光的古樹。','如果經書寫的都是真的，樹就不該暗。如果樹是真的，經書是不是也能問一問？我不懂道，想請你懂道的人陪我查。'],
         choices:[['先記下事實，再解經。','那請村長把熄光前後的時刻說清楚，我替你保管原頁。'],['也可能是我們讀錯了。','可以。但先別替樹回答。去聽村長親眼看見了什麼。']],
         steps:[{npc:'elder',label:'記錄沈長青所見的失光時刻',lines:['熄光前，村口護符仍在生效。沒有暴雨，也沒有人動祭臺；是樹自己一點一點暗下來。','蘇青蘅採過當天的落葉。她的記錄比我的推測可靠，你去問她。']},{npc:'herbalist',label:'向蘇青蘅確認古樹仍有生機',lines:['葉脈有水，枝皮柔韌。失去靈光和枯死不是同一回事。這句請寫在經文旁，別寫在經文上。','去山麓試走護路咒的範圍，遇到妖物便用自己的本領脫身。帶回觀察，不必帶回一個預先決定的答案。']},{battle:true,label:'在青雲山麓實察並完成一次遭遇'}],
         ending:['原來離開樹蔭之後，護路咒就不再可靠。經上的「長明」少寫了哪些條件，我們還不知道。','這頁經文留給你，旁邊的空白也留給你。下一次遇見不同版本，先別把它燒掉。']},
        {id:'iron',className:'鐵壁真君',title:'客舍外的警鐘',start:'trainer',memento:'畫有退路的守夜圖',next:'第二次護送',
         intro:['演武場的警鐘只敲了一下，你已把盾立在門口。秦朔看見你發白的指節，沒有叫人圍觀。','只是試鐘。禾嫂說昨夜橋外有聲響，我們要排一條疏散路。你熟悉守城，也許比誰都知道：守住人和守住一扇門，有時不是同一件事。'],
         choices:[['先把所有人的退路排好。','去客舍問清人數，別把最慢的人留到最後。'],['我怕自己又退得太晚。','怕得有道理。這次讓大家一起知道何時退，先找禾嫂。']],
         steps:[{npc:'innkeeper',label:'與禾嫂核對客舍疏散順序',lines:['客舍有傷腿的旅人，也有帶孩子的人。先走的不是最能跑的人，是需要別人扶一把的人。','鐵匠有綁木板的繩子。你去請陸鍛試一試，能不能把行李車改成抬人的板。']},{npc:'smith',label:'請陸鍛試作救援板',lines:['兩根橫木加一條寬帶就能承重。別把帶子全綁在你身上，旁人也得能接手。','山麓橋頭需要有人確認退路。擊退一次攔路妖物就回來，把看見的路畫給秦朔。']},{battle:true,label:'確認青雲山麓退路並贏得一次遭遇'}],
         ending:['你把退路也畫在圖上了。我會讓每個守夜的人看懂，這張圖不只屬於持盾的人。','下一聲警鐘響起時，你可以叫人幫忙。城牆不會因為有門就失去用處。']},
        {id:'sword',className:'劍仙真君',title:'無聲的斷劍',start:'smith',memento:'斷劍拓痕',next:'師父的舊劍痕',
         intro:['陸鍛把你帶來的斷劍放在布上，沒有立刻生火。劍脊的細痕，與你記憶裡師父洛玄的收劍式一樣。','這不是被砍斷的，像是有人先留了一道斷口。要不要接回去由你決定，但我建議先看清它為什麼斷。'],
         choices:[['先保留斷口，不急著修。','那去問阿榆，劍是從樹根哪一面挖出的。方向也能作證。'],['我想找出師父留下的意思。','可以找，別替他編。阿榆親手撿起這柄劍，你先聽他說。']],
         steps:[{npc:'treekeeper',label:'向阿榆詢問斷劍出土方向',lines:['劍尖朝村外，劍柄朝著古樹。我沒敢轉動它，先在地上畫了方向。','村長還記得有人從山麓帶著劍傷回來，你去問清年代。']},{npc:'elder',label:'向沈長青追問舊劍客',lines:['那是你來之前的事。那人只說別再替他立碑，沒有留下姓名；我不能因此斷言他就是你師父。','山麓的石面還能辨認劍痕。先走通那段路，遭遇妖物時保住自己，再回來讓陸鍛拓下斷口。']},{battle:true,label:'在青雲山麓試劍，完成一次遭遇'}],
         ending:['你的新傷和斷口方向不同。至少知道了，這柄劍不是替你預先寫好的道路。','拓痕收好，劍暫時不接。等你找到那道舊劍痕，再把兩份證據放在一起看。']},
        {id:'chain',className:'鏈甲真君',title:'鎖環自行收緊',start:'smith',memento:'留有活扣的鏈環',next:'救下陷阱中的人',
         intro:['爐邊的舊鎖環忽然縮了一寸。陸鍛用木楔墊住，示意你先別把手伸進去。','晏工送來時說它只是渡索零件，可古樹一暗，它就開始往裡咬。你家傳的工藝裡，有這種不肯放人的做法嗎？'],
         choices:[['先做一個能解開的活扣。','先請秦朔測承重。我們要保證放得開，也保證不會把人摔下去。'],['我要查它原先綁過什麼。','先別用手試。去找秦朔，用木樁把它的受力方向記下。']],
         steps:[{npc:'trainer',label:'與秦朔測試鎖環受力',lines:['向外拉時它變緊，向內推時也變緊。這東西的設計像是在拒絕任何離開。','阿榆能分清樹根上的舊繩印。請他看看是不是同一種紋路。']},{npc:'treekeeper',label:'比對樹根的繩印',lines:['紋路相似，深淺卻不同。這裡的根是往外長的，鎖環卻只准往裡縮。','去山麓確認渡路吧，打退一次攔路妖物就回來。帶著一段真正走得通的路，鐵匠才知道要修成什麼。']},{battle:true,label:'巡查青雲山麓渡路並完成一次遭遇'}],
         ending:['活扣已留好，你用自己的手就能解開。牢固不必等於不能離開。','帶著這枚鏈環去見晏工時，問問他：若渡索本來為了讓人通行，為什麼會學會困住人？']},
        {id:'spirit',className:'靈智真君',title:'算不出的古樹',start:'elder',memento:'保留偏差的觀測簿',next:'阿星偏離路線',
         intro:['沈長青把村裡的記錄攤在你面前。三夜之前，星盤仍預測古樹靈光平穩，紙上沒有失光這一格。','祁算的報表很準，可這回樹先暗了，報表才改了。我不懂星算，想知道該信眼前的樹，還是送來的紙。'],
         choices:[['先保留這筆算錯的記錄。','那請藥師把當夜採葉的時間交給你，別讓大家只記得後改的數字。'],['查清楚推算漏了什麼。','從看得見的開始。蘇青蘅有逐時採葉的筆記。']],
         steps:[{npc:'herbalist',label:'核對蘇青蘅的逐時筆記',lines:['我沒把那張異常記錄撕掉。葉子的變化先於星盤一刻，這是當時寫下的墨，不是事後補的。','阿榆還記得那一刻有哪些人在樹下，去聽一聽。']},{npc:'treekeeper',label:'記下阿榆看到的意外',lines:['有人把掉下來的小鳥送回巢裡，正好擋住了祭臺的光。我不知道有沒有關係，但不想因為看來無關就不說。','到山麓走一段，把一次真實遭遇記下，再回去對照預測。記錄結果，也記錄你改過的路。']},{battle:true,label:'記錄青雲山麓的一次真實遭遇勝利'}],
         ending:['你沒有把偏差擦掉。往後的人才有機會知道，哪裡還需要重算。','這本觀測簿留給你。等你遇見不肯照預測走的人，先問他要去哪裡，別急著替他改答案。']},
        {id:'cloud',className:'雲霄真君',title:'落在樹下的雲羽',start:'innkeeper',memento:'繫著地面繩結的雲羽',next:'通往天上的舊路',
         intro:['禾嫂從門檻邊撿起一片銀青色雲羽。你認得雲衛的編法，卻不認得上面新烙的封路印。','它落下來時還亮著，碰到古樹的影子就暗了。你若要找回去的路，我們能幫你問；但先吃完這碗熱的。'],
         choices:[['我想回去，也想知道路為何封了。','先請阿榆看一看落點。天上的方向，也得從腳下量起。'],['暫時回不去，就先幫村裡。','那更要查清這片羽。阿榆在樹下看見它落下。']],
         steps:[{npc:'treekeeper',label:'向阿榆確認雲羽落點',lines:['它不是直直掉下來的，先朝村口飄，再被樹影拉回。我用石頭記了落點。','村長留著舊渡路圖，也許知道那個方向原先通往哪裡。']},{npc:'elder',label:'向沈長青借閱舊渡路圖',lines:['圖上只有山路，沒有天門。但前人把「歸路」兩字寫在兩頭，想來哪一邊都有人等。','先去青雲山麓走通一段路，擊退一次攔路妖物便回客舍。你不必在今晚決定故鄉只能有一個。']},{battle:true,label:'走通青雲山麓的一次遭遇並返村'}],
         ending:['我替雲羽繫了個普通的繩結，風再大也不容易丟。這不是封印，想解就能解。','今晚還給你留著房。等你找到向上的路，也記得把向下的路畫在圖上。']},
    ];
    for(const route of routes){route.chapterId=route.id+'.ch00';route.mapId='village';route.steps[route.steps.length-1].regionId='azure_foothills';}
    const foothills=typeof module==='object'&&module.exports?require('./pixel-story-foothills.js'):root.PixelStoryFoothills;
    for(const r of foothills){r.className=routes.find(p=>p.id===r.id).className;r.chapterId=r.id+'.ch01';r.prerequisite=r.id+'.ch00';r.mapId='town';for(const step of r.steps)if(step.battle)step.regionId='azure_foothills';}
    const cavern=typeof module==='object'&&module.exports?require('./pixel-story-cavern.js'):root.PixelStoryCavern;
    for(const r of cavern){r.className=routes.find(p=>p.id===r.id).className;r.chapterId=r.id+'.ch02';r.prerequisite=r.id+'.ch01';r.mapId='town';for(const step of r.steps)if(step.battle)step.regionId='blackstone_cavern';}
    const forest=typeof module==='object'&&module.exports?require('./pixel-story-forest.js'):root.PixelStoryForest;
    for(const r of forest){r.className=routes.find(p=>p.id===r.id).className;r.chapterId=r.id+'.ch03';r.prerequisite=r.id+'.ch02';r.mapId='town';for(const step of r.steps)if(step.battle)step.regionId='scarlet_forest';}
    const abyss=typeof module==='object'&&module.exports?require('./pixel-story-abyss.js'):root.PixelStoryAbyss;
    for(const r of abyss){r.className=routes.find(p=>p.id===r.id).className;r.chapterId=r.id+'.ch04';r.prerequisite=r.id+'.ch03';r.mapId='town';for(const step of r.steps)if(step.battle)step.regionId='nether_abyss';}
    const celestial=typeof module==='object'&&module.exports?require('./pixel-story-celestial.js'):root.PixelStoryCelestial;
    for(const r of celestial){r.className=routes.find(p=>p.id===r.id).className;r.chapterId=r.id+'.ch05';r.prerequisite=r.id+'.ch04';r.mapId='town';for(const step of r.steps)if(step.battle)step.regionId='celestial_expanse';}
    const ruins=typeof module==='object'&&module.exports?require('./pixel-story-ruins.js'):root.PixelStoryRuins;
    for(const r of ruins){r.className=routes.find(p=>p.id===r.id).className;r.chapterId=r.id+'.ch06';r.prerequisite=r.id+'.ch05';r.mapId='town';for(const step of r.steps)if(step.battle)step.regionId='tribulation_ruins';}
    const stellar=typeof module==='object'&&module.exports?require('./pixel-story-stellar.js'):root.PixelStoryStellar;
    for(const r of stellar){r.className=routes.find(p=>p.id===r.id).className;r.chapterId=r.id+'.ch07';r.prerequisite=r.id+'.ch06';r.mapId='town';for(const step of r.steps)if(step.battle)step.regionId='stellar_road';}
    const court=typeof module==='object'&&module.exports?require('./pixel-story-court.js'):root.PixelStoryCourt;
    for(const r of court){r.className=routes.find(p=>p.id===r.id).className;r.chapterId=r.id+'.ch08';r.prerequisite=r.id+'.ch07';r.mapId='town';for(const step of r.steps)if(step.battle)step.regionId='grand_void_court';}
    const heavens=typeof module==='object'&&module.exports?require('./pixel-story-heavens.js'):root.PixelStoryHeavens;
    for(const r of heavens){r.className=routes.find(p=>p.id===r.id).className;r.chapterId=r.id+'.ch09';r.prerequisite=r.id+'.ch08';r.mapId='town';for(const step of r.steps)if(step.battle)step.regionId='nine_heavens_domain';}
    const chaos=typeof module==='object'&&module.exports?require('./pixel-story-chaos.js'):root.PixelStoryChaos;
    for(const r of chaos){r.className=routes.find(p=>p.id===r.id).className;r.chapterId=r.id+'.ch10';r.prerequisite=r.id+'.ch09';r.mapId='town';for(const step of r.steps)if(step.battle)step.regionId='chaos_sea';}
    const chapters=[...routes,...foothills,...cavern,...forest,...abyss,...celestial,...ruins,...stellar,...court,...heavens,...chaos];
    // Guidance is attached to existing chapters; saved step indices stay unchanged.
    const tip=(id,phase,title,text,screen=null,mobileText=null)=>({id,phase,title,text,screen,mobileText});
    const guidance=[
        [tip('move','start','從村裡開始','點地面就能走過去，靠近人物即可互動；鍵盤與手把操作請看「遊戲設定」裡的「說明」。金色 ! 是主線，藍色 ! 是支線；目標完成後會變成 ?，回報成功便消失。','story','按住左下搖桿拖往要走的方向，靠近人物按「交談／互動」。金色 ! 是主線，藍色 ! 是支線；目標完成後會變成 ?，回報成功便消失。'),
         tip('bag','investigate','整理行囊','行囊可以查看物品與藥品；裝備頁比較穿戴，出生技能頁查看自己的招式。先了解效果，無須購買或消耗。','bag'),
         tip('gear','investigate','查看裝備與招式','打開角色裝備看十個部位，再從出生技能頁了解三式配置；本教學不要求重置技能。','character'),
         tip('skills','investigate','了解出生技能','戰鬥沿用已選招式與職業機制，自動進行；查看技能效果即可，無須花費重置。','skills'),
         tip('supplies','battle','出村前確認補給','氣血是生命，體力供探索使用。藥鋪可補給，戰鬥中可在自己的回合選擇「用藥」，消耗一份生命藥。','supplies'),
         tip('rest','battle','青禾客舍能休息','青禾村客舍床尾可免費補滿氣血，每天第一次另回 30 點體力。靠近床尾即可選擇休息；先準備好，再過橋沿村北道路前往山麓。',null,'青禾村客舍床尾可免費補滿氣血，每天第一次另回 30 點體力。靠近按「休息」；先準備好，再過橋沿村北道路前往山麓。'),
         tip('encounter','battle','首次野外交戰','在山麓行走會隨機遇敵，站著不會。戰鬥自動進行，勝利留在原地；戰敗或認輸回村。選單打開時停止移動。'),
         tip('return','report','把見聞帶回村','戰利品已在戰後結算。沿道路步行回村，找金色 ? 的人物回報，另領本章補給；保存成功才算領取。','bag')],
        [tip('roads','start','認識道路與地標','世界總覽能查看道路、出口與開放條件，查看不會傳送。沿道路走到盡頭切圖，往返城村都靠步行。','atlas'),
         tip('compare','investigate','比較裝備','先比較穿戴中與行囊裝備的效果，再決定更換；不用為完成教學拆掉原裝備。','character'),
         tip('workshop','battle','工坊先看成本','工坊顯示強化、重鑄及拆解的材料、費用與風險。先查看即可，不要求花材料或拆裝；陸鍛也提供入口。','workshop'),
         tip('daily','report','每日委託與圖鑑','每日委託要接取後才能領獎；圖鑑可查看已見妖獸與討伐報酬。兩者不取代主線回報。','daily'),
         tip('codex','report','查看妖獸見聞','圖鑑記錄遭遇與討伐進度，達到原條件後另行領獎；不會因主線完成自動重發。','codex')],
        [tip('realm','start','查看修行境界','角色等級與修行境界分別成長。境界頁列出修為、層數與突破資格，沿用原條件。','cultivation'),tip('techniques','investigate','功法與主修','查看功法的流派、層數、資格及材料；研習前先看費用，教學不要求立即升級。','techniques')],
        [tip('cards','start','卡牌搭配','卡牌冊可查看持有、出戰與共鳴；先了解已有卡牌，不要求招募或分解。','cards'),tip('companions','investigate','旅伴同行','旅伴頁整理同行、裝配與成長。沒有旅伴也能繼續主線，不需先花靈石。','companions')],
        [tip('pets','start','靈獸與法寶','靈獸頁查看孵化與出戰；沿用持有及開放資格，不要求為主線孵化或消耗材料。','pets'),tip('artifacts','investigate','查看法寶','法寶頁列出持有與裝配效果，確認自己的搭配再投入資源。','artifacts')],
        [tip('dao','start','悟道點數的取捨','悟道節點與道途共用點數；先看前置、費用與效果，避免把同一份餘額當成兩份。','enlightenment'),tip('dungeons','battle','副本出征前','一般副本有等級、體力、次數與難度限制。出征頁先看敵人及報酬；時辰秘境仍按原開放時段。','dungeons'),tip('tower','report','無盡塔逐層挑戰','無盡塔沿用 30 級門檻、每日一次及 10 體力；檢查點與增益在塔內管理，主線不要求今天通關。','tower')],
        [tip('elements','start','五行與套裝','五行秘境提供層數、精華與套裝兌換；先確認需求與材料，不必為主線立即兌換。','elements')],
        [tip('materials','start','材料用在需要的地方','強化、重鑄、丹器製作各有成本。先查看手上裝備和材料，再選擇投入的項目。','workshop'),tip('sets','report','查看套裝效果','套裝收藏可查已持有與系列效果；收藏紀錄不代表現在必須穿滿一套。','sets')],
        [tip('prepare','start','高階挑戰先整備','比較裝備、技能與氣血，再選挑戰難度；打不過可先回頭養成，不需強行消耗補給。','character')],
        [tip('difficulty','battle','選擇合適難度','副本出征頁可看原難度與敵人資料。先選能穩定通過的難度，再逐步挑戰；主線不要求最高難度。','dungeons'),tip('stock','start','檢查補給存量','先查看生命藥存量。自動戰鬥時，請先切回手動再選擇「用藥」。','supplies')],
        [tip('iteration','report','結局後的旅程','迭代頁列出重置與保留內容，確認前先讀清楚；主線紀念物與已領報酬不會重發。','iteration'),tip('sequel','report','職業續作','本線結局回報後，可從職業續作或青雲城本職業聯絡人查看新案件；原主線見聞仍可回看。','longform')]
    ];
    for(const chapter of chapters){const n=Number(chapter.chapterId.split('.ch')[1]);chapter.tutorials=guidance[n];chapter.reward={gold:100*(n+1),enhanceStone:2*n,supplies:[...(n<2?[{kind:'hp',quantity:5}]:[]),{kind:'ap',quantity:2}]};}
    const api={routes,chapters,chaptersFor:name=>chapters.filter(r=>r.className===name),forClass:(name,id)=>chapters.find(r=>r.className===name&&(!id||r.chapterId===id))};
    if(typeof module==='object'&&module.exports)module.exports=api;
    root.PixelStoryData=api;
})(typeof window!=='undefined'?window:globalThis);
