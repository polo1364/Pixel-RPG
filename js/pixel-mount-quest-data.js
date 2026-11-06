(function(root){
    'use strict';
    // Quest dialogue belongs to these side stories; existing NPC ambient lines stay unchanged.
    const quests={
        horse:{title:'失途的驛馬',intro:'阿篷寄放的驛馬被山路上的動靜驚走。先核對運單與目擊者的說法，別把所有痕跡都當成妖物所為。',stages:[
            {id:'manifest',type:'talk',npcId:'parcel-carrier',mapId:'village',label:'向阿篷核對驛馬與運單',lines:['阿篷把運單壓平：栗色驛馬原本要送回青禾村。車夫說橋邊傳來響聲，馬便掙開了繩；貨箱卻一件也沒少。','先去山麓問阿照。他在溪邊見過那匹馬。若只是受驚，追得越急，牠便跑得越遠。']},
            {id:'trace',type:'talk',npcId:'azhao',mapId:'azure_foothills',label:'到青雲山麓詢問阿照，選擇調查線索',lines:['阿照指著回村的方向：馬往橋邊跑過，聽到木板響又退回來。那聲音不像吼叫，更像車輪碰到鬆動的木板。','你要先查道路，還是先核對車夫卸貨時的情形？兩邊都有人能說清楚。'],choices:[
                {label:'先查橋面與路標',reply:'你決定找守溪核對橋邊的路況，再循安全道路追查。'},
                {label:'先核對卸貨與驚馬聲',reply:'你決定找客舍幫手禾小春，核對車夫回村時的記錄。'},
            ]},
            {id:'route',type:'talk',branchFrom:'trace',branches:[
                {npcId:'village-guide',mapId:'village',label:'找守溪核對橋面',lines:['守溪指給你看車輪壓過的邊線：橋板需要照看，但沒有斷路。驛馬可以沿原路回村，別把牠逼到水邊。','山麓近路仍有攔路妖物。清理三次實際遭遇後，讓阿篷帶熟悉的馬鈴去接牠。']},
                {npcId:'inn-helper',mapId:'interior/village/inn',label:'找禾小春核對卸貨記錄',lines:['禾小春翻過客舍的記錄：貨箱沒有被咬破，車夫也沒有少交貨。驚馬的聲響在橋邊，不能據此說牠傷過人。','先清理山麓道路上的三次遭遇，再回報阿篷。讓熟悉牠的人帶馬鈴去接，比陌生人追趕妥當。']},
            ]},
            {id:'clear',type:'battle',regionId:'azure_foothills',regionName:'青雲山麓',target:3,label:'清理青雲山麓道路：野外勝利 3 場'},
            {id:'report',type:'talk',npcId:'parcel-carrier',mapId:'village',label:'回青禾村向阿篷交還調查結果',lines:['阿篷聽完你核對的記錄，帶著馬鈴沿路接回驛馬。不是牠不肯走路，是橋邊的聲響嚇著了牠。','運送已結清。若你願意照料牠，我把驛馬的行旅路引交給你；到坐騎名錄回報即可收錄，別急著上鞍。']},
        ]},
        beast:{title:'青角之約',intro:'洞窟外的躁動有兩種說法：有人認為妖獸天性兇猛，也有人見過牠鱗間的新傷。先查明原因，再決定如何與牠同行。',stages:[
            {id:'scales',type:'talk',npcId:'yuelie',mapId:'blackstone_cavern',label:'到玄石洞窟向岳烈查問青角鱗痕',lines:['岳烈遞給你一片落下的青鱗：鱗緣有新裂口，卻沒有腐黑。牠靠近水源時，周圍妖物便一起躁動。','把你看到的裂口與落鱗位置告訴青雲城的青蕪。傷痕與地氣干擾不是一回事，不要先下結論。']},
            {id:'diagnosis',type:'talk',npcId:'city-herbalist',mapId:'interior/town/supplies',label:'請補給所藥師青蕪辨認傷痕',lines:['青蕪核對你的描述：裂口是擦傷，沒有中毒的跡象。驅散附近的躁動，比把陌生藥物往牠身上用更有把握。','青禾村的古樹守人熟悉與靈獸相處。問問他：你要先替牠安定棲地，還是用守路的試煉立下同行之約？']},
            {id:'bond',type:'talk',npcId:'treekeeper',mapId:'village',label:'向古樹守人選擇同行之約',lines:['古樹守人聽完傷痕與水源的記錄：同行不是把對方制服。你可以先替牠安定洞窟，也可以在古林守路，證明你願意留意其他生靈。','兩條路都要親自走。選好後便把這一段做完，不必反覆改口。'],choices:[
                {label:'安定棲地，先解洞窟躁動',reply:'你選擇回玄石洞窟清理三次野外遭遇，讓青角妖獸有安穩的歇息處。'},
                {label:'守路立約，去古林證明',reply:'你選擇到赤霞古林完成三次野外勝利，用守住道路的行動立約。'},
            ]},
            {id:'trial',type:'battle',branchFrom:'bond',branches:[
                {regionId:'blackstone_cavern',regionName:'玄石洞窟',target:3,label:'安定棲地：玄石洞窟野外勝利 3 場'},
                {regionId:'scarlet_forest',regionName:'赤霞古林',target:3,label:'守路立約：赤霞古林野外勝利 3 場'},
            ]},
            {id:'report',type:'talk',npcId:'treekeeper',mapId:'village',label:'回古樹旁確認青角同行之約',lines:['古樹守人核對你走過的道路：這份約定不是戰鬥靈獸的契約，青角只在行旅時載你前行。','你已親自完成選定的試煉。到坐騎名錄回報，收錄青角妖獸；牠的同行之約不另加戰鬥能力。']},
        ]},
        sword:{title:'風痕試劍',intro:'一柄行旅飛劍留著互不相同的風痕。找舊卷、問劍修、核對古林記錄，再用兩段試煉回答：持劍是為了走向何處？',stages:[
            {id:'scroll',type:'talk',npcId:'archive-guide',mapId:'interior/town/archive',label:'到藏書閣請知卷查閱行旅劍舊卷',lines:['知卷翻出行旅劍的舊卷：飛劍承載的是站穩的身形與連貫的心意。劍氣強，未必就能把路走穩。','卷上的風痕有兩種起筆。請城南的白霜辨認，選定一種試法；古林的聞墨還留著另一段抄記。']},
            {id:'method',type:'talk',npcId:'baishuang',mapId:'town',label:'請白霜辨認風痕，選擇第一段試法',lines:['白霜看過風痕：一道起於緩行，一道起於擋風。前者試穩身，後者試守路，不能只憑哪一道更深來選。','你願意先穩住自己的步伐，還是先在狹路看清退路？選定後，親自完成兩場野外勝利。'],choices:[
                {label:'穩身：先走青雲山麓',reply:'你選穩身之試，在青雲山麓完成兩場野外勝利，留意每次起行與停步。'},
                {label:'守路：先走玄石洞窟',reply:'你選守路之試，在玄石洞窟完成兩場野外勝利，留意前進與退路。'},
            ]},
            {id:'first-trial',type:'battle',branchFrom:'method',branches:[
                {regionId:'azure_foothills',regionName:'青雲山麓',target:2,label:'穩身之試：青雲山麓野外勝利 2 場'},
                {regionId:'blackstone_cavern',regionName:'玄石洞窟',target:2,label:'守路之試：玄石洞窟野外勝利 2 場'},
            ]},
            {id:'forest-record',type:'talk',npcId:'wenmo',mapId:'scarlet_forest',label:'到赤霞古林核對聞墨的風痕抄記',lines:['聞墨把抄記與你的見聞並列：起筆不同，收筆卻同樣留了餘地。行旅劍不該只顧飛得快，也要讓握劍的人能停下。','接下來在古林完成三場野外勝利，再請城內的陸錘核對劍面的承力紋。我的記錄只補足缺字，不替你完成試煉。']},
            {id:'second-trial',type:'battle',regionId:'scarlet_forest',regionName:'赤霞古林',target:3,label:'回風之試：赤霞古林野外勝利 3 場'},
            {id:'balance',type:'talk',npcId:'city-smith',mapId:'interior/town/workshop',label:'請陸錘核對飛劍承力紋',lines:['陸錘沿劍面核對承力紋：不是多磨一寸劍鋒就載得更穩。舊卷、抄記與你走過的兩段路，正好能把錯接的紋路辨清。','他把校好的行旅劍交回：不收額外材料，這是試劍委託的一部分。最後去找白霜，把你願意持劍的理由說完整。']},
            {id:'purpose',type:'talk',npcId:'baishuang',mapId:'town',label:'回白霜處回答持劍的目的',lines:['白霜看過兩段試煉的記錄與校好的劍面：路已走過，劍也備妥。最後的回答只由你自己說，不由舊卷替你選。','你願意帶這柄行旅劍走向哪裡？'],choices:[
                {label:'為了護住遠行的道路',reply:'你把守路的心意記入劍約。白霜交還路引：去坐騎名錄回報，這柄行旅飛劍便能伴你前行。'},
                {label:'為了求索未見的天地',reply:'你把求索的心意記入劍約。白霜交還路引：去坐騎名錄回報，將所見的道路留給後來者。'},
            ]},
        ]},
    };
    function node(id,record,index=record?.step||0){
        const stage=quests[id]?.stages[index];if(!stage)return null;
        return stage.branches ? {...stage,...stage.branches[record?.choices?.[stage.branchFrom]||0]} : stage;
    }
    const api={quests,node};root.PixelMountQuestData=api;
    if(typeof module==='object'&&module.exports)module.exports=api;
})(typeof window==='undefined'?globalThis:window);
