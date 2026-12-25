(function (root) {
    'use strict';

    // Geometry is authored per room. Rectangles use tile coordinates; furniture uses its foot tile.
    const groups = ['inn','forge','herbs','cultivation','commissions','collection','sanctuary','archive','travel'];
    const artGroups = ['inn','forge','herbs','cultivation','collection','archive','commissions','sanctuary','travel'];
    const labels = {inn:'行旅客舍',forge:'鑄器工坊',herbs:'百草藥寮',cultivation:'靜修堂',commissions:'委託公所',
        collection:'集珍齋',sanctuary:'靈獸苑',archive:'見聞藏閣',travel:'行旅驛站'};
    const roomTypes = {inn:'inn',forge:'forge',herbs:'herbs',cultivation:'study',commissions:'study',
        collection:'gallery',sanctuary:'home',archive:'study',travel:'study'};
    const services = {inn:'save',forge:'workshop',herbs:'shop',cultivation:'skills',commissions:'quests',
        collection:'collection',sanctuary:'companions',archive:'codex',travel:'atlas'};
    function room(floors, partitions, furniture, rugs, description, actor, entryX) {
        const passages=partitions.map(([x,y,w,h])=>w===1?[x,y+Math.floor(h/2),1,2]:[x+Math.floor(w/2),y,2,1]);
        return {width:32,height:24,floors,partitions,passages,furniture,rugs,description,
            spawn:{x:entryX,y:17},exit:{x:entryX,y:20},actor:{x:actor[0],y:actor[1]},station:{x:actor[0],y:actor[1]+2}};
    }
    // Each line is the brief for one room: its furniture, description and rug intent. planRoom gives it the final architecture.
    const rooms = {
        village: {
            inn:room([[3,5,8,9],[13,5,8,8],[23,5,6,9],[3,14,26,7],[11,11,2,6],[21,11,2,6]],[[11,14,1,4],[22,14,1,4]],[[6,8,'bed',3,3],[17,8,'bed',3,3],[26,8,'bed',3,3],[6,18,'cabinet',3,2],[25,17,'counter',4,2],[16,12,'bench',3,1],[16,7,'table',2,1]],[[13,14,8,5]],'竹梁三客房：南側公共走廊、獨立睡房與東側接待席。',[20,16],16),
            forge:room([[3,5,11,8],[14,7,15,14],[3,13,11,8]],[[14,5,1,7],[3,13,7,1]],[[7,9,'forge',5,4],[9,18,'crates',3,2],[18,16,'anvil',3,2],[25,9,'weapons',4,3],[25,17,'table',3,2],[17,8,'crates',2,2]],[],'木炭爐室接中央雙砧工作區，東牆掛器、西南存料。',[18,10],20),
            herbs:room([[3,5,26,7],[8,12,21,9],[3,15,5,6]],[[8,12,1,7],[23,5,1,6]],[[7,8,'drying',4,2],[16,8,'herbs',4,2],[26,8,'cabinet',3,2],[15,16,'alchemy',4,2],[25,17,'counter',4,2],[5,18,'basin',2,2]],[[19,12,3,2]],'北面長曬藥廊、西南洗藥間與中央煉藥桌。',[21,10],21),
            cultivation:room([[5,5,22,7],[3,12,26,9]],[[8,12,1,6],[23,12,1,7]],[[8,8,'books',3,3],[24,8,'books',3,3],[16,7,'desk',4,2],[6,18,'table',3,2],[26,18,'cabinet',3,2],[14,15,'bench',2,1],[18,15,'bench',2,1]],[[11,11,10,8]],'前後兩段竹席講堂與左右獨立誦讀小間。',[16,10],16),
            commissions:room([[3,5,26,10],[6,15,20,6]],[[11,5,1,8],[24,5,1,7]],[[7,8,'books',4,3],[7,12,'desk',4,2],[26,8,'cabinet',3,3],[18,7,'counter',7,2],[10,17,'bench',4,1],[21,17,'bench',4,1],[16,15,'table',2,1]],[],'前方長接件櫃檯、後方雙排等候席與西側簿記室。',[18,10],16),
            collection:room([[3,5,26,16]],[[8,5,1,7],[24,12,1,8]],[[5,8,'weapons',3,3],[14,8,'display',3,2],[21,8,'display',3,2],[14,15,'display',3,2],[21,15,'display',3,2],[27,17,'desk',3,2],[6,18,'cabinet',3,2]],[[10,10,3,2]],'四座中央展臺形成環行觀物廊，東南鑑藏間獨立。',[25,11],16),
            sanctuary:room([[3,6,26,15]],[[12,6,1,7],[22,13,7,1]],[[6,10,'stall',4,4],[6,18,'stall',4,4],[25,10,'hay',3,2],[25,17,'basin',3,2],[16,8,'herbs',3,2],[16,16,'bench',3,1]],[],'西側雙睡欄、東側草料水槽與中央陪伴通道。',[18,11],18),
            archive:room([[3,5,26,6],[6,11,20,10]],[[6,11,1,7],[25,11,1,7]],[[6,8,'books',4,3],[13,8,'books',4,3],[25,8,'books',4,3],[10,15,'desk',3,2],[21,15,'desk',3,2],[16,18,'bench',3,1]],[[15,11,2,8]],'北面連續藏書牆，南側雙讀案圍繞安靜閱讀廊。',[18,9],16),
            travel:room([[3,5,19,16],[22,10,7,11]],[[22,10,1,7]],[[12,8,'mapTable',7,3],[6,17,'packs',4,3],[26,14,'cabinet',3,3],[26,19,'crates',3,2],[15,16,'bench',4,1],[19,7,'books',2,2]],[[15,16,2,4]],'北側大路圖桌、西側行囊架與東側獨立整裝間。',[16,11],16),
        },
        town: {
            inn:room([[3,5,9,7],[20,5,9,7],[3,14,9,7],[20,14,9,7],[12,8,8,13],[3,12,26,2]],[[12,8,1,10],[19,8,1,10]],[[7,8,'bed',4,3],[25,8,'bed',4,3],[7,17,'bed',4,3],[25,17,'bed',4,3],[16,8,'counter',4,2],[16,15,'bench',3,1],[25,20,'cabinet',3,2]],[[14,10,4,9]],'四間客房環繞南北接待長廊，中央座席直通正門。',[16,11],16),
            forge:room([[3,5,26,16]],[[12,5,1,9],[22,12,1,8]],[[7,9,'forge',5,4],[7,17,'forge',5,4],[17,8,'anvil',3,2],[17,15,'anvil',3,2],[26,8,'weapons',3,3],[26,17,'table',4,2],[18,19,'crates',3,2]],[],'雙爐鍛造室、中央兩砧走廊與東側獨立精修間。',[18,11],18),
            herbs:room([[3,5,26,16]],[[3,12,8,1],[23,5,1,8]],[[7,8,'drying',5,2],[15,8,'herbs',4,2],[26,8,'cabinet',3,3],[7,18,'alchemy',5,3],[18,17,'counter',7,2],[25,19,'basin',2,2],[6,14,'crates',3,2]],[[12,11,4,2]],'大煉藥室、北側晾架長廊與南側寬交易櫃檯。',[17,12],12),
            cultivation:room([[3,5,26,16]],[[9,5,1,9],[23,5,1,9]],[[6,8,'books',3,3],[26,8,'books',3,3],[16,8,'desk',5,2],[13,14,'bench',3,1],[19,14,'bench',3,1],[13,17,'bench',3,1],[19,17,'bench',3,1],[26,18,'cabinet',3,2]],[[11,11,10,8]],'三列授課席、兩側藏經間與北側授課案。',[16,10],16),
            commissions:room([[3,5,26,9],[3,14,10,7],[18,14,11,7],[13,11,5,10]],[[12,14,1,6],[18,14,1,6]],[[7,8,'desk',4,2],[25,8,'desk',4,2],[16,7,'counter',6,2],[6,18,'books',4,3],[25,18,'cabinet',4,3],[15,16,'bench',2,1],[21,12,'table',2,1]],[],'雙受理窗口、南側雙檔案室與窄候談通道。',[16,10],16),
            collection:room([[3,5,26,16]],[[3,12,6,1],[23,12,6,1]],[[7,8,'display',4,3],[15,8,'weapons',5,3],[25,8,'display',4,3],[7,17,'display',4,3],[25,17,'display',4,3],[16,14,'display',4,2],[16,19,'desk',4,2]],[[10,10,3,2]],'六面兵器與卡藏展廊，中央展示島留出環走空間。',[20,16],16),
            sanctuary:room([[3,5,26,16]],[[12,5,1,10],[23,14,6,1]],[[7,9,'stall',5,4],[7,18,'stall',5,4],[18,8,'stall',4,3],[26,9,'hay',3,2],[26,18,'basin',3,2],[17,16,'herbs',3,2],[18,19,'bench',3,1]],[],'三座獸舍、西側雙翼照料房與東側獨立飲水區。',[19,11],19),
            archive:room([[3,5,26,16]],[[10,5,1,10],[23,5,1,9]],[[6,8,'books',4,3],[6,15,'books',4,3],[26,8,'books',3,3],[26,15,'books',3,3],[15,8,'desk',3,2],[18,15,'desk',3,2],[15,18,'bench',3,1]],[[15,11,2,8]],'雙翼深藏書房、中央錯列閱覽案與南側索引座。',[18,10],16),
            travel:room([[3,5,26,10],[7,15,19,6]],[[10,5,1,7],[24,5,1,7]],[[6,8,'books',3,3],[17,8,'mapTable',9,3],[26,8,'cabinet',3,3],[10,18,'packs',4,3],[22,18,'crates',4,3],[16,15,'bench',5,1]],[[15,16,2,4]],'總路圖會議廳、兩側分路索引與南側貨運待行廊。',[17,11],16),
        },
        ore_stream: {
            inn:room([[3,5,11,7],[18,5,11,7],[3,12,26,9]],[[14,5,1,7],[18,5,1,7]],[[8,8,'bed',4,3],[24,8,'bed',4,3],[7,17,'table',4,2],[24,16,'counter',5,2],[7,20,'crates',3,2],[17,7,'cabinet',2,2]],[[12,13,8,5]],'兩間厚石寢房通向南側圍爐公廳與行李石龕。',[20,13],16),
            forge:room([[3,5,14,16],[17,9,12,12]],[[17,9,1,9]],[[7,9,'forge',5,4],[7,17,'anvil',4,2],[14,8,'crates',3,3],[24,13,'weapons',5,3],[24,19,'table',4,2],[14,17,'crates',3,3]],[],'長爐礦料工作廳與東側單獨精修石室。',[13,11],11),
            herbs:room([[3,5,26,8],[9,13,15,8]],[[9,13,1,6],[23,13,1,6]],[[7,8,'cabinet',4,3],[16,8,'drying',5,2],[26,8,'herbs',3,2],[13,17,'alchemy',4,3],[22,17,'counter',3,2],[6,11,'basin',2,2]],[[12,11,4,2]],'石龕陰乾橫廊與南側窄洗礦藥材煉製間。',[19,11],18),
            cultivation:room([[7,5,18,16],[3,10,4,11],[25,10,4,11]],[[7,10,1,8],[24,10,1,8]],[[12,8,'books',4,3],[21,8,'desk',3,2],[5,16,'table',3,2],[27,16,'cabinet',3,2],[15,16,'bench',2,1]],[[10,11,12,8]],'石息長禪廳與左右各一間靜默小室。',[17,10],17),
            commissions:room([[3,5,16,16],[19,5,10,9],[19,14,10,7]],[[19,5,1,8],[19,14,1,6]],[[10,8,'counter',7,2],[7,15,'bench',4,1],[15,18,'bench',3,1],[25,8,'mapTable',4,3],[25,18,'books',4,3],[6,19,'crates',3,2]],[],'西側受理與等候長廳、東北勘測圖室與東南驗礦室。',[12,11],12),
            collection:room([[5,5,22,16]],[[11,5,1,8],[21,13,1,7]],[[8,8,'display',3,3],[17,8,'cabinet',4,3],[24,8,'display',3,2],[8,17,'crates',3,2],[16,15,'display',4,3],[24,17,'desk',3,2]],[[12,10,3,2]],'北側石晶陳列間、中央切樣展臺與東南鑑礦案。',[19,11],19),
            sanctuary:room([[3,5,26,16]],[[3,12,10,1],[22,5,1,7]],[[7,9,'stall',5,4],[7,18,'stall',5,4],[17,8,'hay',3,2],[25,9,'basin',3,2],[25,17,'herbs',3,2],[18,17,'bench',3,1]],[],'上下雙石獸欄與東側護足飲水石室。',[18,11],21),
            archive:room([[3,5,26,8],[8,13,16,8]],[[8,13,1,6],[23,13,1,6]],[[7,8,'books',5,3],[17,8,'mapTable',5,3],[26,8,'cabinet',3,3],[12,17,'desk',3,2],[21,17,'books',3,3],[16,15,'bench',3,1]],[[15,11,2,8]],'北側礦圖展廊接南側石記閱覽室。',[17,11],16),
            travel:room([[3,5,26,16]],[[12,5,1,10],[23,14,6,1],[3,14,8,1]],[[7,9,'mapTable',5,3],[7,18,'packs',4,3],[19,8,'books',4,3],[26,8,'crates',3,3],[25,18,'weapons',4,3],[18,16,'bench',4,1]],[[17,16,2,4]],'西側岔洞圖與礦燈行裝房，東南裝備檢查間。',[18,11],18),
        },
        red_maple: {
            inn:room([[3,5,9,10],[12,10,17,11],[20,5,9,5]],[[12,5,1,9],[20,5,1,5]],[[7,9,'bed',4,3],[25,8,'bed',4,3],[7,14,'cabinet',4,2],[25,18,'counter',4,2],[16,15,'table',4,2],[15,19,'bench',3,1]],[[14,11,7,3]],'折葉形客舍：西側長寢室、東北小客房與南側茶院。',[22,15],16),
            forge:room([[3,5,26,16]],[[10,5,1,10],[24,12,5,1]],[[6,9,'forge',4,4],[6,18,'crates',4,3],[16,8,'weapons',4,3],[17,16,'anvil',4,2],[26,8,'drying',3,2],[26,18,'table',3,2]],[],'西側楓炭烘爐室、中央精鍛區與東南乾燥器間。',[19,11],19),
            herbs:room([[3,5,26,16]],[[3,12,9,1],[23,12,6,1]],[[7,8,'drying',5,2],[16,8,'drying',5,2],[26,8,'cabinet',3,3],[7,18,'herbs',5,3],[16,16,'alchemy',5,3],[26,18,'counter',3,2],[13,19,'basin',2,2]],[[13,10,4,2]],'雙曬葉架長廊、南側大型分葉煉藥區與交易間。',[19,11],20),
            cultivation:room([[3,8,26,13],[10,5,13,3]],[[9,8,1,10],[23,8,1,10]],[[16,7,'books',6,2],[6,12,'desk',3,2],[26,12,'table',3,2],[13,16,'bench',2,1],[20,16,'bench',2,1],[6,19,'herbs',3,2]],[[11,10,10,9]],'樹冠形靜修堂：北側經龕、中央林息席與左右小談室。',[17,9],17),
            commissions:room([[3,5,26,7],[3,12,18,9],[21,15,8,6]],[[21,12,1,8]],[[7,8,'mapTable',5,3],[19,8,'counter',7,2],[7,17,'bench',4,1],[15,18,'bench',4,1],[25,18,'books',4,3],[5,20,'crates',3,2]],[],'北側巡林圖與受理窗口，西側等候席接東南林務簿房。',[16,11],15),
            collection:room([[3,5,26,16]],[[3,11,7,1],[22,14,7,1]],[[6,8,'herbs',4,2],[15,8,'display',4,3],[25,8,'cabinet',4,3],[8,16,'display',4,3],[17,16,'display',4,3],[26,18,'desk',3,2],[6,20,'books',3,2]],[[11,10,3,2]],'林物標本龕與三座落葉展臺，後側獨立鑑葉案。',[23,16],21),
            sanctuary:room([[3,5,12,16],[15,10,14,11]],[[15,10,1,8]],[[7,9,'stall',5,4],[7,18,'stall',5,4],[24,13,'hay',4,3],[24,19,'basin',4,2],[13,8,'herbs',2,2],[18,17,'bench',3,1]],[],'雙樹根獸巢接東側寬梳洗飲水院。',[18,12],21),
            archive:room([[5,5,22,16]],[[13,5,1,8],[23,13,1,7]],[[9,8,'books',5,3],[18,8,'herbs',4,2],[25,8,'books',3,3],[9,16,'desk',4,2],[18,16,'table',4,2],[25,18,'cabinet',3,2]],[[17,11,2,8]],'西側古林卷室、北側葉脈標本與東南封藏櫃。',[18,11],18),
            travel:room([[3,5,26,10],[7,15,18,6]],[[11,5,1,8],[24,5,1,8]],[[7,9,'mapTable',5,3],[18,8,'books',5,3],[26,8,'cabinet',3,3],[11,18,'packs',4,3],[21,18,'crates',4,3],[16,14,'bench',4,1]],[[15,16,2,4]],'北側林徑圖室、兩翼路標索引與南側整裝廊。',[18,11],16),
        },
        lantern_ferry: {
            inn:room([[3,5,26,7],[3,12,8,9],[21,12,8,9],[11,10,10,11]],[[11,12,1,8],[20,12,1,8]],[[7,8,'counter',5,2],[24,8,'table',4,2],[7,17,'bed',4,3],[25,17,'bed',4,3],[16,15,'bench',3,1],[16,8,'cabinet',3,2]],[[13,11,6,8]],'留燈客舍：北側接待橫廳、南側雙客房與窄聽水廊。',[17,10],16),
            forge:room([[3,5,15,16],[18,5,11,9],[18,14,11,7]],[[18,5,1,8],[18,14,1,6]],[[8,9,'forge',5,4],[8,18,'anvil',4,2],[15,8,'crates',3,3],[25,8,'weapons',4,3],[25,18,'table',4,2],[14,17,'packs',3,3]],[],'西側船釘長工廳、東側掛器與校修雙小室。',[13,11],11),
            herbs:room([[3,5,26,16]],[[10,5,1,10],[22,14,7,1]],[[6,8,'cabinet',3,3],[6,16,'drying',3,2],[16,8,'herbs',5,3],[26,8,'counter',3,2],[16,17,'alchemy',5,3],[26,18,'basin',3,2]],[[12,11,4,2]],'西側封潮藥龕、中央長煎藥廳與東南取水間。',[18,11],21),
            cultivation:room([[6,5,20,16],[3,12,3,9],[26,12,3,9]],[[6,12,1,7],[25,12,1,7]],[[10,8,'books',4,3],[21,8,'desk',4,2],[4,17,'table',2,2],[27,17,'cabinet',2,2],[14,16,'bench',2,1],[20,16,'bench',2,1]],[[9,11,14,8]],'聽水長席與南側兩間靜心小室，北面心錄案。',[17,10],17),
            commissions:room([[3,5,26,9],[6,14,21,7]],[[11,5,1,8],[23,5,1,8]],[[7,8,'mapTable',4,3],[17,8,'counter',7,2],[26,8,'cabinet',3,3],[10,18,'bench',4,1],[21,18,'bench',4,1],[17,16,'crates',3,2]],[],'北側渡次簿與受理長櫃檯，南側油燈驗收候談廳。',[17,11],17),
            collection:room([[3,5,26,16]],[[12,5,1,9],[23,12,1,8]],[[7,8,'cabinet',5,3],[7,17,'crates',5,3],[17,8,'display',4,3],[18,15,'display',4,3],[26,8,'weapons',3,3],[27,18,'desk',3,2]],[[14,10,3,2]],'西側打撈物庫、中央雙沉物展臺與東南辨物室。',[21,10],21),
            sanctuary:room([[3,5,10,8],[19,5,10,8],[8,11,16,10]],[[13,11,1,8],[19,11,1,8]],[[7,9,'stall',5,4],[23,9,'stall',4,3],[26,8,'hay',3,2],[12,18,'basin',3,2],[22,18,'herbs',3,2],[17,16,'bench',3,1]],[],'北側乾燥獸欄橫廳與南側洗足護理室。',[17,11],17),
            archive:room([[3,5,26,16]],[[9,5,1,11],[23,12,6,1]],[[6,8,'books',3,3],[6,15,'books',3,3],[15,8,'mapTable',5,3],[25,8,'cabinet',4,3],[16,17,'desk',4,2],[26,18,'books',3,3]],[[19,11,2,8]],'西側渡者記長卷室、北面水路圖與東南燈記小間。',[17,11],20),
            travel:room([[3,5,26,7],[3,12,18,9],[21,13,8,8]],[[21,12,1,8]],[[10,8,'mapTable',9,3],[25,8,'desk',4,2],[6,18,'packs',4,3],[15,16,'bench',4,1],[26,18,'crates',3,3],[16,20,'basin',3,2]],[[18,16,2,4]],'寬水道圖桌、西側候渡長廊與東側船貨整備室。',[17,11],19),
        },
        listening_cloud: {
            inn:room([[3,5,26,7],[3,12,11,9],[18,12,11,9],[14,10,4,11]],[[14,12,1,8],[17,12,1,8]],[[8,8,'counter',6,2],[24,8,'table',4,2],[8,17,'bed',5,3],[24,17,'bed',5,3],[16,8,'bench',3,1],[8,20,'cabinet',3,2],[24,20,'cabinet',3,2]],[[14,11,4,8]],'北側望雲茶廳、兩間南向大客房與穿堂風廊。',[16,10],16),
            forge:room([[3,5,26,16]],[[3,12,10,1],[23,5,1,10]],[[8,9,'forge',5,4],[8,18,'crates',4,3],[16,8,'weapons',4,3],[17,16,'anvil',4,2],[26,8,'table',3,2],[26,17,'packs',3,3]],[],'北側避風爐間、中央輕器砧與東側試器室。',[18,11],18),
            herbs:room([[3,5,26,7],[6,12,23,9]],[[10,12,1,8],[24,12,1,8]],[[7,8,'drying',5,2],[16,8,'herbs',5,2],[26,8,'cabinet',3,3],[8,18,'basin',3,2],[16,17,'alchemy',5,3],[27,18,'counter',3,2]],[[12,11,5,2]],'雲茶曬架橫廊與南側取水、煉藥、補給三室。',[19,11],21),
            cultivation:room([[3,5,26,16]],[[10,5,1,9],[22,5,1,9]],[[6,8,'books',3,3],[26,8,'books',3,3],[16,8,'table',5,2],[14,15,'bench',3,1],[19,18,'bench',3,1],[6,18,'herbs',3,2],[26,18,'desk',3,2]],[[12,10,8,9]],'兩翼經室與茶息案包圍中央聽雲長席。',[17,10],17),
            commissions:room([[3,5,18,16],[21,5,8,11],[21,16,8,5]],[[21,5,1,10],[21,16,1,4]],[[10,8,'counter',9,2],[7,16,'bench',4,1],[17,18,'bench',3,1],[26,8,'books',3,3],[26,14,'mapTable',3,2],[26,19,'crates',3,2]],[],'西側茶田受理廳、東側風候圖與貨單雙記錄室。',[15,11],15),
            collection:room([[3,5,26,16]],[[10,5,1,9],[23,14,6,1]],[[6,8,'cabinet',3,3],[6,17,'display',3,3],[17,8,'display',5,3],[17,16,'display',5,3],[26,8,'weapons',3,3],[26,18,'desk',3,2]],[[12,11,3,2]],'西側輕器小龕、中央雙寬展島與東南觀物案。',[19,11],19),
            sanctuary:room([[3,5,26,16]],[[12,5,1,11],[23,14,6,1]],[[7,9,'stall',5,4],[7,18,'stall',5,4],[18,8,'hay',4,2],[26,8,'herbs',3,2],[26,18,'basin',3,2],[18,17,'bench',4,1]],[],'西側雙翼獸舍、北側護羽區與東南獨立飲水室。',[19,11],21),
            archive:room([[3,5,26,7],[3,12,11,9],[14,12,15,9]],[[14,12,1,8]],[[7,8,'books',5,3],[17,8,'mapTable',5,3],[26,8,'cabinet',3,3],[8,17,'desk',5,2],[22,17,'books',5,3],[19,20,'bench',3,1]],[[15,11,2,8]],'北側風候展圖橫廳、南側閱錄室與雲階卷室。',[19,11],16),
            travel:room([[4,5,24,16]],[[11,5,1,10],[24,12,4,1]],[[7,9,'mapTable',5,3],[7,18,'packs',4,3],[18,8,'books',5,3],[26,8,'cabinet',3,3],[17,17,'bench',5,1],[26,18,'crates',3,3]],[[20,16,2,4]],'西側雲階圖間、中央候風廳與東南輕貨房。',[18,11],21),
        },
        star_ford: {
            inn:room([[3,5,8,11],[11,10,10,11],[21,5,8,11],[11,5,10,5]],[[11,5,1,10],[20,5,1,10]],[[6,9,'bed',3,4],[26,9,'bed',3,4],[16,8,'counter',5,2],[6,15,'cabinet',3,3],[26,15,'cabinet',3,3],[16,17,'table',4,2]],[[13,11,6,5]],'左右遮光長寢房，中央接待與守夜茶室一前一後。',[16,11],19),
            forge:room([[3,5,26,16]],[[11,5,1,11],[22,5,1,11]],[[7,9,'forge',5,4],[7,18,'crates',4,3],[16,8,'weapons',4,3],[16,16,'anvil',4,2],[26,8,'table',3,2],[26,17,'desk',3,2]],[],'三段星器工廳：西側精爐、中央校準砧、東側刻紋案。',[17,11],17),
            herbs:room([[3,5,26,9],[8,14,21,7]],[[10,5,1,8],[24,14,1,6]],[[6,8,'cabinet',3,3],[16,8,'drying',5,2],[26,8,'herbs',3,2],[14,18,'alchemy',5,3],[27,18,'counter',3,2],[21,17,'basin',2,2]],[[12,11,5,2]],'西側夜露密封間、北面陰乾架與南側封藥工作室。',[19,11],18),
            cultivation:room([[7,5,18,16],[3,13,4,8],[25,13,4,8]],[[7,13,1,7],[24,13,1,7]],[[12,8,'books',4,3],[21,8,'desk',4,2],[5,17,'table',3,2],[27,17,'cabinet',3,2],[14,17,'bench',2,1],[20,17,'bench',2,1]],[[10,11,12,8]],'長對星靜坐廳、南側左右推演小室與北側星經案。',[17,10],17),
            commissions:room([[3,5,26,8],[3,13,12,8],[15,13,14,8]],[[15,13,1,7]],[[8,8,'mapTable',6,3],[21,8,'counter',8,2],[8,18,'books',5,3],[21,17,'bench',5,1],[26,20,'cabinet',3,2],[18,20,'crates',3,2]],[],'北側曆算受理橫廳、西南長星曆室與東南候行廳。',[18,11],16),
            collection:room([[3,5,26,16]],[[8,5,1,10],[24,5,1,10]],[[5,8,'weapons',3,3],[5,17,'cabinet',3,3],[13,8,'display',4,3],[20,8,'display',4,3],[16,16,'display',5,3],[27,8,'cabinet',3,3],[27,17,'desk',3,2]],[[10,11,3,2]],'兩翼星器龕與三座星紋展臺，南側環行鑑物廊。',[21,14],21),
            sanctuary:room([[3,5,26,7],[3,12,12,9],[15,12,14,9]],[[15,12,1,8]],[[7,9,'stall',5,4],[19,8,'stall',5,3],[27,8,'hay',3,2],[8,18,'herbs',5,3],[24,18,'basin',4,2],[19,17,'bench',3,1]],[],'北側安眠獸欄、西南護理室與東南星露飲水院。',[18,11],21),
            archive:room([[3,5,26,16]],[[3,12,9,1],[23,5,1,10]],[[7,8,'books',5,3],[17,8,'books',5,3],[26,8,'cabinet',3,3],[8,18,'mapTable',6,3],[18,17,'desk',4,2],[26,17,'books',3,3]],[[20,11,2,8]],'北側星譜卷牆、西南校盤圖室與東側深卷庫。',[18,11],21),
            travel:room([[3,5,26,7],[8,12,16,9]],[[8,12,1,8],[23,12,1,8]],[[8,8,'mapTable',7,3],[21,8,'books',5,3],[27,8,'cabinet',2,3],[12,18,'packs',4,3],[21,18,'crates',3,3],[16,15,'bench',4,1]],[[16,16,2,4]],'北側古道路圖與方位索引，南側窄候行整裝廳。',[17,11],17),
        },
        returning_tide: {
            inn:room([[3,5,26,7],[3,12,10,9],[18,12,11,9],[13,10,5,11]],[[13,12,1,8],[18,12,1,8]],[[8,8,'counter',6,2],[24,8,'table',4,2],[8,17,'bed',4,3],[24,17,'bed',5,3],[16,8,'cabinet',3,2],[16,16,'bench',3,1],[8,20,'packs',3,2]],[[14,11,4,8]],'北側望海公廳、雙防潮客房與中間乾燥行囊廊。',[16,10],16),
            forge:room([[3,5,26,16]],[[13,5,1,10],[23,13,6,1]],[[8,9,'forge',6,4],[8,18,'crates',5,3],[19,8,'weapons',5,3],[18,17,'anvil',4,2],[26,8,'table',3,2],[26,18,'drying',3,2]],[],'西側寬封火爐與回收料房，東南防鏽乾燥小室。',[19,11],21),
            herbs:room([[3,5,26,8],[5,13,24,8]],[[10,5,1,8],[24,13,1,7]],[[6,8,'cabinet',3,3],[17,8,'drying',6,2],[26,8,'herbs',3,2],[11,18,'alchemy',5,3],[19,18,'basin',3,2],[27,18,'counter',3,2]],[[12,11,5,2]],'北側密封防潮藥間，南側長煉藥臺與獨立封包室。',[20,11],22),
            cultivation:room([[5,5,22,16]],[[12,5,1,10],[22,13,1,7]],[[8,8,'books',4,3],[8,17,'table',4,2],[18,8,'desk',5,2],[17,17,'bench',4,1],[25,8,'herbs',3,2],[25,18,'cabinet',3,2]],[[14,11,7,7]],'西側靜默經室、中央聽潮長席與東南記心小間。',[18,10],20),
            commissions:room([[3,5,26,8],[3,13,17,8],[20,15,9,6]],[[20,13,1,7]],[[7,8,'mapTable',5,3],[20,8,'counter',9,2],[7,17,'bench',4,1],[15,18,'bench',3,1],[25,18,'crates',4,3],[6,20,'cabinet',3,2]],[],'北側潮記受理橫廳、西側等候廊與東南回收驗貨室。',[18,11],15),
            collection:room([[3,5,26,16]],[[10,5,1,10],[24,13,5,1]],[[6,8,'cabinet',3,3],[6,17,'crates',3,3],[17,8,'display',6,3],[15,16,'display',4,3],[22,16,'display',3,3],[26,8,'weapons',3,3],[26,18,'desk',3,2]],[[12,10,3,2]],'西側回收物庫、三段潮物展臺與東南辨音案。',[20,12],19),
            sanctuary:room([[3,5,26,16]],[[3,12,10,1],[23,5,1,10],[16,13,1,7]],[[8,9,'stall',6,4],[8,18,'stall',6,4],[17,8,'hay',4,2],[26,8,'herbs',3,2],[26,18,'basin',3,2],[18,17,'bench',4,1]],[],'西側上下寬岸獸欄、東側長護理室與中央陪伴廊。',[18,11],21),
            archive:room([[3,5,26,7],[7,12,22,9]],[[14,12,1,8],[24,5,1,7]],[[8,8,'books',6,3],[18,8,'mapTable',6,3],[26,8,'cabinet',3,3],[10,17,'desk',4,2],[21,17,'books',5,3],[19,20,'bench',3,1]],[[15,11,2,8]],'北側殘碑錄展廊、西南閱碑案與東南回潮卷庫。',[19,11],16),
            travel:room([[3,5,26,16]],[[12,5,1,10],[24,13,5,1]],[[8,9,'mapTable',6,3],[8,18,'packs',5,3],[19,8,'books',5,3],[26,8,'desk',3,2],[18,17,'bench',5,1],[26,18,'crates',3,3],[17,20,'basin',3,2]],[[20,16,2,4]],'西側海岸圖與行囊室、中央候潮廳與東南船貨間。',[19,11],21),
        },
    };
    // Architecture pass: each room keeps its furniture brief but gets its own silhouette, entrance and arrangement.
    // Pure and deterministic; a plan is accepted only when every open cell stays connected to the door.
    const SHAPES=[
        a=>({floors:[[8-a,5,16+2*a,16]]}),
        a=>({floors:[[3,8+a,26,13-a]],feature:[14,8+a,4,3]}),
        a=>({floors:[[3,5,26,6+a],[10,11+a,12,10-a]]}),
        a=>({floors:[[10,5,12,6+a],[3,11+a,26,10-a]]}),
        a=>({floors:[[3,5,11+a,16],[14+a,11,15-a,10]]}),
        a=>({floors:[[3,5,8+a,16],[21-a,5,8+a,16],[11+a,14,10-2*a,7]]}),
        a=>({floors:[[10,5,12,16],[3,9+a,26,7]]}),
        a=>({floors:[[3,5,26,16]],feature:[13-a,9,6+2*a,4]}),
        a=>({floors:[[6+a,7,20-2*a,14]]}),
        a=>({floors:[[3,5,11,8+a],[18,5,11,8+a],[3,13+a,26,8-a]],feature:[6,5,5,3]}),
        a=>({floors:[[3,5,11,6],[3,11,18+a,5],[3,16,26,5]]}),
        a=>({floors:[[5,9+a,22,12-a],[11,5,10,4+a]],feature:[13,5,6,3]}),
        a=>({floors:[[3,8,26,13],[5,5,6+a,3],[20-a,5,6+a,3]]}),
        a=>({floors:[[3,5,26,16]],partitions:[[10,5,1,5+a],[21,5,1,5+a],[3,14,4+a,1],[25-a,14,4+a,1]]}),
    ];
    const FURNITURE_CAP={bed:3,forge:4,anvil:3,mapTable:5,alchemy:4,table:3,desk:4,stall:5,basin:3};
    const WALL_PIECES=new Set(['books','cabinet','herbs','weapons','forge','drying','bed','stall','hay','crates','packs','basin','counter']);
    const SERVICE_PIECE={inn:'counter',forge:'anvil',herbs:'counter',cultivation:'desk',commissions:'counter',collection:'desk',sanctuary:'herbs',archive:'desk',travel:'mapTable'};
    const FEATURE_KIND={inn:'pond',forge:'hearth',herbs:'garden',cultivation:'pond',commissions:'garden',collection:'garden',sanctuary:'pond',archive:'garden',travel:'pond'};
    const FLOOR_TEXTURE={forge:14,herbs:11,cultivation:7,collection:15,sanctuary:14,travel:11};
    // Cells are grid indexes, not strings: this runs for all 72 rooms on every start.
    const GRID=48,PAD=4,key=(x,y)=>(y+PAD)*GRID+x+PAD,seen=new Int32Array(GRID*GRID),queue=new Int32Array(GRID*GRID);let seenMark=0;
    function planRoom(source,group,settlementIndex,groupIndex,used){
        for(let attempt=0;attempt<SHAPES.length*8;attempt++){
            const combo=(settlementIndex*23+groupIndex*5+attempt*3)%(SHAPES.length*8),shapeIndex=combo%SHAPES.length,variant=Math.floor(combo/SHAPES.length),a=variant%4,mirror=variant>=4;
            const shape=SHAPES[shapeIndex](a),flip=r=>mirror?[32-r[0]-r[2],r[1],r[2],r[3]]:r;
            const floors=shape.floors.map(flip),partitions=(shape.partitions||[]).map(flip),signature=JSON.stringify([floors,partitions]);
            if(used.has(signature))continue;
            const plan=arrange(source,group,floors,partitions,shape.feature&&flip(shape.feature),settlementIndex+groupIndex);
            if(plan){used.add(signature);return plan;}
        }
        return source;
    }
    function arrange(source,group,floors,partitions,featureRect,offset){
        const cellSet=new Set();
        for(const[x,y,w,h]of floors)for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)cellSet.add(key(xx,yy));
        for(const[x,y,w,h]of partitions)for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)cellSet.delete(key(xx,yy));
        const features=[];
        if(featureRect){
            const[x,y,w,h]=featureRect;features.push({kind:FEATURE_KIND[group],x,y,w,h});
            for(let yy=y;yy<y+h;yy++)for(let xx=x;xx<x+w;xx++)cellSet.delete(key(xx,yy));
        }
        const open=new Uint8Array(GRID*GRID);for(const c of cellSet)open[c]=1;
        const cells=[...cellSet].map(c=>[c%GRID-PAD,Math.floor(c/GRID)-PAD]),bottom=Math.max(...cells.map(c=>c[1])),top=Math.min(...cells.map(c=>c[1]));
        const lowXs=cells.filter(c=>c[1]===bottom).map(c=>c[0]).sort((p,q)=>p-q),mid=lowXs[lowXs.length>>1];
        let entryX=null;
        for(const shift of[(offset*3)%11-5,(offset%5)-2,0,-1,1,-2,2,-3,3]){
            const x=mid+shift;
            if([0,1,2,3].every(d=>[-1,0,1].every(side=>open[key(x+side,bottom-d)]))){entryX=x;break;}
        }
        if(entryX===null)return null;
        const lane=new Set();
        for(let yy=bottom-4;yy<=bottom;yy++)for(let xx=entryX-1;xx<=entryX+1;xx++)lane.add(key(xx,yy));
        let solidCount=0;const solid=new Uint8Array(GRID*GRID),placed=[],spawn={x:entryX,y:bottom-3},exit={x:entryX,y:bottom};
        const connected=()=>{
            const mark=++seenMark,start=key(spawn.x,spawn.y);let length=1;seen[start]=mark;queue[0]=start;
            for(let i=0;i<length;i++)for(const step of [1,-1,GRID,-GRID]){
                const k=queue[i]+step;
                if(open[k]&&!solid[k]&&seen[k]!==mark){seen[k]=mark;queue[length++]=k;}
            }
            return length===cells.length-solidCount;
        };
        const serviceType=SERVICE_PIECE[group],pieces=[...source.furniture].map(f=>[...f]).sort((p,q)=>(q[2]===serviceType)-(p[2]===serviceType)||q[3]*q[4]-p[3]*p[4]);
        const centerX=cells.reduce((s,c)=>s+c[0],0)/cells.length,centerY=cells.reduce((s,c)=>s+c[1],0)/cells.length;
        for(const[,,type,w0,h]of pieces){
            let done=false;
            for(let w=Math.min(w0,FURNITURE_CAP[type]||w0);w>=Math.max(2,Math.min(w0,FURNITURE_CAP[type]||w0)-2)&&!done;w--){
                let best=null,bestScore=-Infinity;
                for(const[cx,cy]of cells){
                    const left=cx-Math.floor(w/2),upper=cy-h+1,foot=[];let fits=true;
                    for(let yy=upper;yy<=cy&&fits;yy++)for(let xx=left;xx<left+w;xx++){const k=key(xx,yy);if(!open[k]||lane.has(k)){fits=false;break;}foot.push(k);}
                    if(!fits)continue;
                    for(let yy=upper-1;yy<=cy+1&&fits;yy++)for(let xx=left-1;xx<=left+w;xx++)if(solid[key(xx,yy)]){fits=false;break;}
                    if(!fits)continue;
                    // Every piece needs a free cell in front, which beds also use as their rest station.
                    if(!open[key(cx,cy+1)]||lane.has(key(cx,cy+1)))continue;
                    let againstTop=true;for(let xx=left;xx<left+w;xx++)if(open[key(xx,upper-1)])againstTop=false;
                    let againstSide=true;for(let yy=upper;yy<=cy;yy++)if(open[key(left-1,yy)]&&open[key(left+w,yy)])againstSide=false;
                    const spread=placed.length?Math.min(...placed.map(p=>Math.abs(p.x-cx)+Math.abs(p.y-cy))):8;
                    const central=-(Math.abs(cx-centerX)+Math.abs(cy-centerY));
                    const hugs=WALL_PIECES.has(type);
                    const score=spread*1.4+(hugs?(againstTop?14:againstSide?9:-6)+central*.1:central*.7+(againstTop?-3:0))+(type===serviceType?(againstTop?8:0)+central*.5:0)+((cx*7+cy*3+offset)%5)*.15;
                    if(score>bestScore){
                        for(const k of foot)solid[k]=1;solidCount+=foot.length;
                        const ok=connected();
                        for(const k of foot)solid[k]=0;solidCount-=foot.length;
                        if(ok){best={cx,cy,foot};bestScore=score;}
                    }
                }
                if(best){for(const k of best.foot)solid[k]=1;solidCount+=best.foot.length;placed.push({x:best.cx,y:best.cy,type,w,h});done=true;}
            }
            if(!done)return null;
        }
        const service=placed.find(p=>p.type===serviceType)||placed[0];
        let actor=null,actorScore=Infinity;
        for(const[cx,cy]of cells){
            if(![0,1,2].every(d=>open[key(cx,cy+d)]&&!solid[key(cx,cy+d)])||lane.has(key(cx,cy))||lane.has(key(cx,cy+2)))continue;
            const score=Math.abs(cx-service.x)+Math.abs(cy-(service.y+1))*1.2;
            if(score<actorScore){actorScore=score;actor={x:cx,y:cy};}
        }
        if(!actor)return null;
        const rugs=[];
        if(source.rugs.length){
            // A whole carpet on clear floor, or none; furniture may stand on it but it must not wrap around walls.
            let best=null,bestDistance=Infinity;
            for(const[rw,rh]of[[4+(offset%3)*2,3+(offset%2)],[4,3]]){
                if(best)break;
                for(const[rx,ry]of cells){
                    let whole=true;
                    for(let yy=ry;yy<ry+rh&&whole;yy++)for(let xx=rx;xx<rx+rw;xx++)if(!open[key(xx,yy)]){whole=false;break;}
                    if(!whole)continue;
                    const distance=Math.abs(rx+rw/2-centerX)+Math.abs(ry+rh/2-centerY);
                    if(distance<bestDistance){bestDistance=distance;best=[rx,ry,rw,rh];}
                }
            }
            if(best)rugs.push(best);
        }
        // One window per stretch of north wall, sized to what that stretch can hold.
        const windows=[];
        for(const[x,y,w]of floors.slice().sort((p,q)=>p[1]-q[1])){
            const clear=wx=>[0,1].every(d=>!open[key(wx+d,y-1)]&&open[key(wx+d,y)]);
            for(const wx of w>=14?[x+3,x+w-5]:w>=4?[x+Math.floor(w/2)-1]:[])if(windows.length<3&&clear(wx))windows.push([wx,y-1]);
        }
        return {...source,floors,partitions,passages:[],furniture:placed.map(p=>[p.x,p.y,p.type,p.w,p.h]),rugs,features,windows,
            spawn,exit,actor,station:{x:actor.x,y:actor.y+2},floorTexture:FLOOR_TEXTURE[group]};
    }
    const S = root.PixelSettlements || require('./pixel-settlements.js');
    const districtNames = ['生活工藝區','修行見聞區','靈獸行旅區'];
    const definitions = [
        {key:'village',mapId:'village',name:'青禾村',theme:'wood',material:'竹木與青瓦',
            old:[['inn',10,22,'青禾客舍'],['herbalist',26,9,'百草藥鋪'],['smith',39,26,'爐火鐵匠鋪']]},
        {key:'town',mapId:'town',name:'青雲城',theme:'jade',material:'白石與青瓦',
            old:[['inn',12,25,'雲來客棧'],['supplies',12,17,'青雲補給所'],['workshop',33,25,'鑄雲工坊']]},
        ...S.villages.map(v=>({key:v.id,mapId:`village/${v.id}`,name:v.name,theme:v.theme,old:v.buildings,
            material:({stone:'灰石與銅頂',autumn:'楓木與赤瓦',nether:'暗木與渡燈',cloud:'淺石與竹瓦',star:'玄石與銀檐',chaos:'岸石與漂木'})[v.theme]})),
    ];
    // Each travel village has its own town plan (door column, footprint bottom row); terrain is authored in maps/tiled.
    const sitePlans={
        ore_stream:{inn:[12,14],herbs:[24,14],forge:[42,14],cultivation:[50,14],commissions:[57,14],sanctuary:[10,30],archive:[18,30],travel:[38,30],collection:[46,30]},
        red_maple:{herbs:[22,12],cultivation:[53,41],commissions:[42,12],forge:[54,12],inn:[13,27],collection:[51,27],sanctuary:[20,40],archive:[32,42],travel:[44,40]},
        lantern_ferry:{inn:[20,15],herbs:[14,28],forge:[17,37],sanctuary:[10,44],cultivation:[45,15],commissions:[55,15],collection:[45,29],travel:[55,29],archive:[48,43]},
        listening_cloud:{cultivation:[25,8],archive:[41,8],collection:[52,8],inn:[13,25],herbs:[37,25],commissions:[51,25],forge:[12,42],sanctuary:[29,42],travel:[46,42]},
        star_ford:{inn:[11,11],herbs:[42,8],cultivation:[55,11],forge:[12,29],commissions:[53,29],sanctuary:[14,43],archive:[26,41],travel:[38,41],collection:[50,43]},
        returning_tide:{herbs:[18,10],archive:[29,10],cultivation:[41,10],commissions:[53,10],inn:[12,27],sanctuary:[20,27],collection:[44,27],travel:[55,27],forge:[31,33]},
    };
    const usedPlans=new Set();
    const settlements = definitions.map((d,settlementIndex)=>{
        const forgeShop=['ore_stream','star_ford'].includes(d.key);
        const keys={inn:'inn',forge:d.key==='village'?'smith':d.key==='town'?'workshop':forgeShop?'shop':'forge',
            herbs:d.key==='village'?'herbalist':d.key==='town'?'supplies':forgeShop?'herbs':'shop',
            cultivation:d.key==='town'?'hall':'cultivation',commissions:'commissions',collection:'collection',
            sanctuary:'sanctuary',archive:'archive',travel:'travel'};
        const coordinates={inn:[10,23],forge:[39,26],herbs:[26,9],cultivation:[53,10],commissions:[53,25],
            collection:[53,40],sanctuary:[10,42],archive:[25,42],travel:[40,42]};
        if(!['village','town'].includes(d.key)&&!forgeShop)coordinates.forge=[25,31];
        if(d.key==='star_ford')coordinates.herbs=[43,9];
        if(d.key==='town')Object.assign(coordinates,{cultivation:[44,26],commissions:[60,18],collection:[44,17],
            sanctuary:[60,34],archive:[22,17],travel:[28,46]});
        const buildings=groups.map((serviceGroup,index)=>{
            const key=keys[serviceGroup],old=d.old.find(b=>b[0]===key),[x,y]=sitePlans[d.key]?.[serviceGroup]||(old?old.slice(1,3):coordinates[serviceGroup]);
            const layout=planRoom(rooms[d.key][serviceGroup],serviceGroup,settlementIndex,index,usedPlans),roomId=`interior/${d.mapId}/${key}`;
            layout.rugStyle=serviceGroup;
            layout.floorMaterial=serviceGroup==='forge'||['stone','nether','star','chaos'].includes(d.theme)?'stone':'wood';
            layout.floorAccent=({wood:'#b3a079',jade:'#c9c4af',stone:'#7a7b87',autumn:'#b27c54',nether:'#695b7f',
                cloud:'#bdc8c1',star:'#66759b',chaos:'#8b7194'})[d.theme];
            return {key,roomId,serviceGroup,name:old?.[3]||`${d.name}${labels[serviceGroup]}`,roomType:roomTypes[serviceGroup],
                service:services[serviceGroup],x,y,door:{x,y:y+1},landing:{x,y:y+3},actor:{...layout.actor},
                footprint:{x:x-2,y:y-2,width:5,height:3},buildingArt:`assets/pixel-world/village-buildings/${d.key}.png`,
                buildingFrame:artGroups.indexOf(serviceGroup),district:Math.floor(index/3),layout};
        });
        return {...d,width:d.key==='town'?72:64,height:d.key==='town'?56:52,buildings,
            districts:districtNames.map((name,i)=>({id:`${d.key}:${i}`,name,groups:groups.slice(i*3,i*3+3)}))};
    });
    function settlementFor(mapId) {return settlements.find(s=>s.mapId===mapId)||null;}
    function buildingFor(mapId,serviceGroup) {return settlementFor(mapId)?.buildings.find(b=>b.serviceGroup===serviceGroup)||null;}
    function roomFor(roomId) {for(const s of settlements){const b=s.buildings.find(b=>b.roomId===roomId);if(b)return b;}return null;}
    const buildingFrames=root.PixelBuildingFrames||(typeof module==='object'&&module.exports?require('./pixel-building-frames.js'):null);
    const api={groups,artGroups,labels,settlements,settlementFor,buildingFor,roomFor,buildingFrames};
    if(typeof module==='object'&&module.exports)module.exports=api;
    root.PixelVillageDesigns=api;
})(typeof window!=='undefined'?window:globalThis);
