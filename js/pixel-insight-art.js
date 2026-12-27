(function(root){
'use strict';
const cues=[["sage_deduction","oraclebeads",1.02],["sage_revelation","heavenscript",1.47],["cloud_aegis","mistweave",0.75],["cloud_canopy","ninefirmaments",1.23],["shared/jian-xin-tong-ming/guardian","jadeheart",1.16],["shared/jian-xin-tong-ming/berserker","bloodtemper",1.05],["shared/jian-xin-tong-ming/shadow","moonslit",1.03],["shared/jian-xin-tong-ming/dao","inksword",1.29],["shared/jian-xin-tong-ming/iron","crystalore",1.19],["shared/jian-xin-tong-ming/sword","clearmind",1.37],["shared/jian-xin-tong-ming/chain","ringsight",1.17],["shared/jian-xin-tong-ming/spirit","prismheart",1.44],["shared/jian-xin-tong-ming/cloud","featheredge",1.24]];
const trimDb=[-9.0, -6.8, -8.9, -8.7, -9.2, -11.6, -12.6, -7.6, -9.9, -12.4, -10.4, -11.4, -12.7];
const attackTrim=-6.1;
const ironStart=cues.length;
cues.push(
 ["shared/tie-gu/guardian","carapacekeel",1.18],
 ["shared/tie-gu/berserker","marrowforge",1.34],
 ["shared/tie-gu/shadow","batstruts",1.05],
 ["shared/tie-gu/dao","bamboojoints",1.41],
 ["shared/tie-gu/iron","mountainbrace",1.25],
 ["shared/tie-gu/sword","foldedspine",1.52],
 ["shared/tie-gu/chain","ratchetbones",1.14],
 ["shared/tie-gu/spirit","astralmarrow",1.46],
 ["shared/tie-gu/cloud","craneribs",1.29]
);
trimDb.push(...[-7.9, -10.0, -10.4, -10.0, -11.0, -13.2, -8.0, -10.1, -12.0]);
const vitalityStart=cues.length;
cues.push(
 ["shared/qiang-jian-ti-po/guardian","lotuspulse",1.24],
 ["shared/qiang-jian-ti-po/berserker","warblooddrum",1.38],
 ["shared/qiang-jian-ti-po/shadow","veinflight",1.15],
 ["shared/qiang-jian-ti-po/dao","breathcenser",1.54],
 ["shared/qiang-jian-ti-po/iron","rootvigor",1.42],
 ["shared/qiang-jian-ti-po/sword","circulatingqi",1.32],
 ["shared/qiang-jian-ti-po/chain","lifewheel",1.18],
 ["shared/qiang-jian-ti-po/spirit","meridianchime",1.48],
 ["shared/qiang-jian-ti-po/cloud","mistcarp",1.36]
);
trimDb.push(...[-9.7, -10.7, -9.0, -13.2, -6.7, -12.3, -10.9, -13.6, -10.9]);
const stepStart=cues.length;
cues.push(
 ["shared/ling-qiao-shen-fa/guardian","lotusskip",1.34],
 ["shared/ling-qiao-shen-fa/berserker","emberstride",1.12],
 ["shared/ling-qiao-shen-fa/shadow","mothphase",1.28],
 ["shared/ling-qiao-shen-fa/dao","paperfoldstep",1.47],
 ["shared/ling-qiao-shen-fa/iron","basaltvault",1.41],
 ["shared/ling-qiao-shen-fa/sword","windboard",1.38],
 ["shared/ling-qiao-shen-fa/chain","grappleswing",1.44],
 ["shared/ling-qiao-shen-fa/spirit","orbitshift",1.55],
 ["shared/ling-qiao-shen-fa/cloud","swallowdrift",1.49]
);
trimDb.push(...[-6.2, -10.5, -8.2, -4.7, -9.7, -11.5, -8.0, -8.5, -11.7]);
const sightStart=cues.length;
cues.push(
 ["shared/dong-cha-xian-ji/guardian","jadeaugury",1.32],
 ["shared/dong-cha-xian-ji/berserker","tigergaze",1.15],
 ["shared/dong-cha-xian-ji/shadow","crescenttell",1.43],
 ["shared/dong-cha-xian-ji/dao","hexagramread",1.56],
 ["shared/dong-cha-xian-ji/iron","stoneecho",1.38],
 ["shared/dong-cha-xian-ji/sword","edgeglint",1.24],
 ["shared/dong-cha-xian-ji/chain","plumbwatch",1.51],
 ["shared/dong-cha-xian-ji/spirit","gambitstone",1.47],
 ["shared/dong-cha-xian-ji/cloud","skyfalcon",1.62]
);
trimDb.push(...[-10.7, -13.3, -12.1, -9.8, -7.6, -13.0, -7.7, -5.5, -12.1]);
const instinctStart=cues.length;
cues.push(
 ["shared/zhi-ming-zhi-jue/guardian","omenshiver",1.29],
 ["shared/zhi-ming-zhi-jue/berserker","fangedimpulse",1.17],
 ["shared/zhi-ming-zhi-jue/shadow","silkenomen",1.34],
 ["shared/zhi-ming-zhi-jue/dao","scarletstroke",1.51],
 ["shared/zhi-ming-zhi-jue/iron","faultwhisper",1.41],
 ["shared/zhi-ming-zhi-jue/sword","sheathwhistle",1.27],
 ["shared/zhi-ming-zhi-jue/chain","scorpionpoise",1.45],
 ["shared/zhi-ming-zhi-jue/spirit","fatelot",1.58],
 ["shared/zhi-ming-zhi-jue/cloud","stormpremonition",1.53]
);
trimDb.push(...[-9.1, -8.5, -10.3, -5.7, -8.5, -8.4, -9.8, -7.9, -11.4]);
const powerStart=cues.length;
cues.push(
 ["shared/hui-xin-zhi-li/guardian","vajrapress",1.42],
 ["shared/hui-xin-zhi-li/berserker","cinderaxes",1.24],
 ["shared/hui-xin-zhi-li/shadow","riftcrescent",1.33],
 ["shared/hui-xin-zhi-li/dao","polarconflux",1.56],
 ["shared/hui-xin-zhi-li/iron","mountainknuckle",1.48],
 ["shared/hui-xin-zhi-li/sword","unitededges",1.38],
 ["shared/hui-xin-zhi-li/chain","meteorflail",1.53],
 ["shared/hui-xin-zhi-li/spirit","facetflare",1.61],
 ["shared/hui-xin-zhi-li/cloud","vermilionplume",1.52]
);
trimDb.push(...[-8.3, -9.7, -9.2, -11.6, -8.7, -8.1, -8.4, -7.5, -9.2]);
const beats=[[0.48,0.97,1.54],[0.4,0.68,1.19],[0.44,0.65,0.87,1.13,1.43],[0.46,1.03,1.65],[0.54,0.86,1.14,1.39,1.62],[0.56,0.93,1.22,1.48],[0.55,1.14,1.59],[0.36,0.61,0.88,1.28,1.52,1.75],[0.42,0.83,1.18,1.64]];
const comboStart=cues.length;
cues.push(
 ["shared/lian-huan-gong-shi/guardian","triorbit",1.54],
 ["shared/lian-huan-gong-shi/berserker","hatchetrush",1.19],
 ["shared/lian-huan-gong-shi/shadow","quintshade",1.43],
 ["shared/lian-huan-gong-shi/dao","triadtalisman",1.65],
 ["shared/lian-huan-gong-shi/iron","terracascade",1.62],
 ["shared/lian-huan-gong-shi/sword","returningsteel",1.48],
 ["shared/lian-huan-gong-shi/chain","segmentedlash",1.59],
 ["shared/lian-huan-gong-shi/spirit","qinripples",1.75],
 ["shared/lian-huan-gong-shi/cloud","gooseprocession",1.64]
);
trimDb.push(...[-11.8, -9.6, -11.5, -7.8, -9.1, -9.0, -6.9, -13.8, -12.0]);
const pierceStart=cues.length;
cues.push(
 ["shared/chuan-jia-jin/guardian","sunderingweft",1.31],
 ["shared/chuan-jia-jin/berserker","tuskrush",1.21],
 ["shared/chuan-jia-jin/shadow","scaleweaver",1.44],
 ["shared/chuan-jia-jin/dao","cinnabarcinder",1.58],
 ["shared/chuan-jia-jin/iron","wedgequake",1.52],
 ["shared/chuan-jia-jin/sword","tripleward",1.47],
 ["shared/chuan-jia-jin/chain","barbedreel",1.62],
 ["shared/chuan-jia-jin/spirit","astralauger",1.55],
 ["shared/chuan-jia-jin/cloud","raindropgold",1.69]
);
trimDb.push(...[-8.2, -8.5, -12.1, -9.2, -9.2, -8.6, -6.7, -8.9, -8.1]);
const guardAuraStart=cues.length;
cues.push(
 ["shared/hu-ti-gang-qi/guardian","lotusmantle",1.44],
 ["shared/hu-ti-gang-qi/berserker","ribpyre",1.18],
 ["shared/hu-ti-gang-qi/shadow","ravenfold",1.39],
 ["shared/hu-ti-gang-qi/dao","trigramward",1.64],
 ["shared/hu-ti-gang-qi/iron","cliffbulwark",1.52],
 ["shared/hu-ti-gang-qi/sword","bamboosteel",1.57],
 ["shared/hu-ti-gang-qi/chain","mailknot",1.32],
 ["shared/hu-ti-gang-qi/spirit","dipperveil",1.73],
 ["shared/hu-ti-gang-qi/cloud","mistparasol",1.48]
);
trimDb.push(...[-14.9, -11.9, -11.3, -11.2, -10.7, -13.9, -11.5, -13.0, -7.9]);
const drainStart=cues.length;
cues.push(
 ["shared/yin-xue/guardian","nectarchalice",1.54],
 ["shared/yin-xue/berserker","wolffangdraught",1.21],
 ["shared/yin-xue/shadow","batbanquet",1.63],
 ["shared/yin-xue/dao","vermilionflask",1.75],
 ["shared/yin-xue/iron","cruciblepulse",1.69],
 ["shared/yin-xue/sword","garnetedgerecall",1.46],
 ["shared/yin-xue/chain","siphonlinks",1.58],
 ["shared/yin-xue/spirit","dreammoth",1.83],
 ["shared/yin-xue/cloud","rougecarp",1.66]
);
trimDb.push(...[-11.6, -12.9, -9.1, -6.4, -12.2, -10.3, -9.5, -10.7, -11.5]);
const renewStart=cues.length;
cues.push(
 ["shared/sheng-sheng-bu-xi/guardian","bodhireturn",1.54],
 ["shared/sheng-sheng-bu-xi/berserker","emberplumage",1.23],
 ["shared/sheng-sheng-bu-xi/shadow","nightbloom",1.68],
 ["shared/sheng-sheng-bu-xi/dao","seasonscroll",1.57],
 ["shared/sheng-sheng-bu-xi/iron","jadeaquifer",1.62],
 ["shared/sheng-sheng-bu-xi/sword","bamboorenewal",1.43],
 ["shared/sheng-sheng-bu-xi/chain","evergreenknot",1.71],
 ["shared/sheng-sheng-bu-xi/spirit","seedglass",1.8],
 ["shared/sheng-sheng-bu-xi/cloud","cranedew",1.66]
);
trimDb.push(...[-10.8, -11.7, -13.6, -9.8, -11.8, -11.7, -10.8, -10.4, -12.3]);
const openerStart=cues.length;
cues.push(
 ["shared/xian-fa-zhi-ren/guardian","dawngong",0.89],
 ["shared/xian-fa-zhi-ren/berserker","blazestandard",0.78],
 ["shared/xian-fa-zhi-ren/shadow","riftstride",0.61],
 ["shared/xian-fa-zhi-ren/dao","edictbolt",0.96],
 ["shared/xian-fa-zhi-ren/iron","musterdrum",1.01],
 ["shared/xian-fa-zhi-ren/sword","firstglint",0.73],
 ["shared/xian-fa-zhi-ren/chain","hookvault",0.84],
 ["shared/xian-fa-zhi-ren/spirit","openingstone",1.07],
 ["shared/xian-fa-zhi-ren/cloud","swifttail",0.92]
);
trimDb.push(...[-11.8, -11.3, -10.8, -11.3, -11.4, -9.8, -8.9, -7.9, -9.5]);
const braveryBeats=[[0.48,1.08,1.72],[0.4,0.98,1.49],[0.52,1.13,1.61],[0.51,1.17,1.83],[0.47,1.16,1.76],[0.43,1.04,1.58],[0.4,1.12,1.7],[0.54,1.26,1.88],[0.46,1.05,1.65]];
const braveryStart=cues.length;
cues.push(
 ["shared/yu-zhan-yu-yong/guardian","pagodafervor",1.72],
 ["shared/yu-zhan-yu-yong/berserker","tigerwarcrest",1.49],
 ["shared/yu-zhan-yu-yong/shadow","nightquills",1.61],
 ["shared/yu-zhan-yu-yong/dao","truesamadhifire",1.83],
 ["shared/yu-zhan-yu-yong/iron","warforge",1.76],
 ["shared/yu-zhan-yu-yong/sword","strokesofvalor",1.58],
 ["shared/yu-zhan-yu-yong/chain","cometspines",1.7],
 ["shared/yu-zhan-yu-yong/spirit","triadstarbow",1.88],
 ["shared/yu-zhan-yu-yong/cloud","galeascent",1.65]
);
trimDb.push(...[-10.2, -9.1, -10.4, -9.8, -9.3, -11.5, -8.7, -8.6, -11.4]);
const counterGuards=[.5,.47,.43,.58,.55,.48,.53,.6,.54];
const counterStart=cues.length;
cues.push(
 ["shared/yi-shou-wei-gong/guardian","countermirror",1.68],
 ["shared/yi-shou-wei-gong/berserker","crosscleaver",1.49],
 ["shared/yi-shou-wei-gong/shadow","crescentfeint",1.57],
 ["shared/yi-shou-wei-gong/dao","wardedscript",1.81],
 ["shared/yi-shou-wei-gong/iron","bastionram",1.74],
 ["shared/yi-shou-wei-gong/sword","sheathriposte",1.53],
 ["shared/yi-shou-wei-gong/chain","snareflail",1.69],
 ["shared/yi-shou-wei-gong/spirit","prismreversal",1.87],
 ["shared/yi-shou-wei-gong/cloud","fanbackdraft",1.77]
);
trimDb.push(...[-10.1, -10.3, -10.5, -9.5, -10.2, -8.6, -9.3, -12.1, -9.2]);
const desperateStart=cues.length;
cues.push(
 ["shared/jue-jing-fan-ji/guardian","vajrasplinter",1.51],
 ["shared/jue-jing-fan-ji/berserker","bloodmoonrend",1.32],
 ["shared/jue-jing-fan-ji/shadow","lastshadowlotus",1.42],
 ["shared/jue-jing-fan-ji/dao","bloodscriptstorm",1.67],
 ["shared/jue-jing-fan-ji/iron","rivenearthfist",1.62],
 ["shared/jue-jing-fan-ji/sword","brokenstarblade",1.48],
 ["shared/jue-jing-fan-ji/chain","shacklerupture",1.57],
 ["shared/jue-jing-fan-ji/spirit","eclipsenova",1.73],
 ["shared/jue-jing-fan-ji/cloud","crimsonplunge",1.59]
);
trimDb.push(...[-10.4, -10.3, -8.6, -10.6, -10.0, -12.0, -10.6, -11.0, -9.8]);
const survivalStart=cues.length;
cues.push(
 ["shared/bu-qu-yi-zhi/guardian","undyingwick",1.29],
 ["shared/bu-qu-yi-zhi/berserker","lastwarhorn",1.15],
 ["shared/bu-qu-yi-zhi/shadow","cicadaveil",1.39],
 ["shared/bu-qu-yi-zhi/dao","sevenlifelights",1.61],
 ["shared/bu-qu-yi-zhi/iron","steadfaststele",1.34],
 ["shared/bu-qu-yi-zhi/sword","swordspineroot",1.48],
 ["shared/bu-qu-yi-zhi/chain","lifeknotlock",1.26],
 ["shared/bu-qu-yi-zhi/spirit","soulastrolabe",1.54],
 ["shared/bu-qu-yi-zhi/cloud","whiteplumecocoon",1.43]
);
trimDb.push(...[-8.8, -8.8, -8.7, -11.6, -9.3, -8.8, -8.7, -10.7, -9.1]);
const pursuitStart=cues.length;
cues.push(
 ["shared/cheng-sheng-zhui-ji/guardian","lionpursuit",1.93],
 ["shared/cheng-sheng-zhui-ji/berserker","bullrushvictory",1.71],
 ["shared/cheng-sheng-zhui-ji/shadow","ravenrelay",1.81],
 ["shared/cheng-sheng-zhui-ji/dao","edictsprint",2.04],
 ["shared/cheng-sheng-zhui-ji/iron","rollingbastion",1.96],
 ["shared/cheng-sheng-zhui-ji/sword","ridingdawn",1.86],
 ["shared/cheng-sheng-zhui-ji/chain","harpoonchase",1.91],
 ["shared/cheng-sheng-zhui-ji/spirit","cometcompass",2.1],
 ["shared/cheng-sheng-zhui-ji/cloud","tiderider",2.02]
);
trimDb.push(...[-9.4, -8.7, -7.6, -8.6, -10.1, -10.4, -7.4, -8.1, -9.5]);
const echoStart=cues.length;
cues.push(
 ["shared/ling-li-hui-xiang/guardian","templeaftertone",1.62],
 ["shared/ling-li-hui-xiang/berserker","doublehide",1.42],
 ["shared/ling-li-hui-xiang/shadow","mothreflection",1.78],
 ["shared/ling-li-hui-xiang/dao","taijireflux",1.95],
 ["shared/ling-li-hui-xiang/iron","bronzeresonator",1.54],
 ["shared/ling-li-hui-xiang/sword","qinreprise",1.86],
 ["shared/ling-li-hui-xiang/chain","pendantrelay",1.72],
 ["shared/ling-li-hui-xiang/spirit","spiralconch",2.04],
 ["shared/ling-li-hui-xiang/cloud","lotusrainfall",1.89]
);
trimDb.push(...[-7.2, -6.7, -6.3, -7.2, -7.4, -8.7, -10.0, -10.5, -8.4]);
const focusStart=cues.length;
cues.push(
 ["shared/fa-shu-zhuan-zhu/guardian","vajrafocus",1.67],
 ["shared/fa-shu-zhuan-zhu/berserker","emberbreath",1.42],
 ["shared/fa-shu-zhuan-zhu/shadow","violetgaze",1.56],
 ["shared/fa-shu-zhuan-zhu/dao","vermillionstroke",1.92],
 ["shared/fa-shu-zhuan-zhu/iron","foldedbastion",1.74],
 ["shared/fa-shu-zhuan-zhu/sword","focusededges",1.83],
 ["shared/fa-shu-zhuan-zhu/chain","tautknot",1.64],
 ["shared/fa-shu-zhuan-zhu/spirit","astralprism",2.03],
 ["shared/fa-shu-zhuan-zhu/cloud","cranepinion",1.88]
);
trimDb.push(...[-9.3, -5.6, -9.4, -6.9, -3.4, -7.8, -0.6, -9.5, -10.4]);
const breathStart=cues.length;
cues.push(
 ["shared/jing-xin-tiao-xi/guardian","malabreath",1.78],
 ["shared/jing-xin-tiao-xi/berserker","ashencalm",1.54],
 ["shared/jing-xin-tiao-xi/shadow","quietbamboo",1.69],
 ["shared/jing-xin-tiao-xi/dao","mistfallrest",1.98],
 ["shared/jing-xin-tiao-xi/iron","stillhourglass",1.86],
 ["shared/jing-xin-tiao-xi/sword","moonlitrest",1.91],
 ["shared/jing-xin-tiao-xi/chain","pendulumrest",1.63],
 ["shared/jing-xin-tiao-xi/spirit","dippermeditation",2.05],
 ["shared/jing-xin-tiao-xi/cloud","cloudsailrest",1.81]
);
trimDb.push(...[-8.0, -6.0, -5.3, -5.4, -5.2, -6.3, -5.7, -8.3, -6.3]);
const resonanceStart=cues.length;
cues.push(
 ["shared/yuan-su-gong-ming/guardian","sunglasshymn",1.55],
 ["shared/yuan-su-gong-ming/berserker","phoenixkindle",1.36],
 ["shared/yuan-su-gong-ming/shadow","venomchord",1.73],
 ["shared/yuan-su-gong-ming/dao","thundertwins",1.49],
 ["shared/yuan-su-gong-ming/iron","earthchancel",1.88],
 ["shared/yuan-su-gong-ming/sword","rimeblades",1.66],
 ["shared/yuan-su-gong-ming/chain","umbralfetters",1.58],
 ["shared/yuan-su-gong-ming/spirit","twilightfugue",1.97],
 ["shared/yuan-su-gong-ming/cloud","galepinwheel",1.81]
);
trimDb.push(...[-9.6, -6.3, -5.2, -5.1, -7.8, -8.8, -7.0, -5.7, -9.1]);
const fortuneStart=cues.length;
cues.push(
 ["shared/qu-ji-bi-xiong/guardian","luckycashstep",1.44],
 ["shared/qu-ji-bi-xiong/berserker","vermillionescape",1.29],
 ["shared/qu-ji-bi-xiong/shadow","papereffigy",1.51],
 ["shared/qu-ji-bi-xiong/dao","auspiciouslot",1.78],
 ["shared/qu-ji-bi-xiong/iron","tortoisesign",1.61],
 ["shared/qu-ji-bi-xiong/sword","swallowfeint",1.36],
 ["shared/qu-ji-bi-xiong/chain","fortuneweave",1.69],
 ["shared/qu-ji-bi-xiong/spirit","luckybearing",1.86],
 ["shared/qu-ji-bi-xiong/cloud","carpvault",1.58]
);
trimDb.push(...[-7.8, -5.5, -7.3, -5.6, -6.5, -8.4, -6.2, -5.6, -6.4]);
const mandateStart=cues.length;
cues.push(
 ["shared/tian-ming-juan-gu/guardian","celestialdiadem",1.78],
 ["shared/tian-ming-juan-gu/berserker","mandatetiger",1.41],
 ["shared/tian-ming-juan-gu/shadow","plumtidings",1.68],
 ["shared/tian-ming-juan-gu/dao","royalwrit",1.99],
 ["shared/tian-ming-juan-gu/iron","heaventripod",1.83],
 ["shared/tian-ming-juan-gu/sword","gateswordboon",1.62],
 ["shared/tian-ming-juan-gu/chain","agelesslock",1.71],
 ["shared/tian-ming-juan-gu/spirit","wishflame",2.03],
 ["shared/tian-ming-juan-gu/cloud","auspiciousstag",1.92]
);
trimDb.push(...[-4.9, -4.4, -11.0, -7.2, -8.2, -6.8, -7.9, -8.3, -9.3]);
const survivalPalette=[
 ['#fffada','#fade79','#21454c'],['#fff3ac','#ff703b','#a82926'],['#fff3ff','#b183f9','#422455'],
 ['#fffccf','#ff9964','#155657'],['#fff4bf','#ffa360','#573b3b'],['#f2ffff','#86f3ff','#23417e'],
 ['#fff4c4','#ffbf57','#5e3747'],['#fff8e4','#a7a1ff','#442875'],['#f3fffe','#82e9ff','#236665']
];
const desperatePalette=[
 ['#fffada','#fade79','#21454c'],['#fff3ac','#ff703b','#a82926'],['#fff3ff','#b183f9','#422455'],
 ['#fffccf','#ff9964','#155657'],['#fff4bf','#ffa360','#573b3b'],['#f2ffff','#86f3ff','#23417e'],
 ['#fff4c4','#ffbf57','#5e3747'],['#fff8e4','#a7a1ff','#442875'],['#f3fffe','#82e9ff','#236665']
];
const counterPalette=[
 ['#fffada','#fade79','#21454c'],['#fff3ac','#ff703b','#a82926'],['#fff3ff','#b183f9','#422455'],
 ['#fffccf','#ff9964','#155657'],['#fff4bf','#ffa360','#573b3b'],['#f2ffff','#86f3ff','#23417e'],
 ['#fff4c4','#ffbf57','#5e3747'],['#fff8e4','#a7a1ff','#442875'],['#f3fffe','#82e9ff','#236665']
];
const braveryPalette=[
 ['#fffada','#fade79','#21454c'],['#fff3ac','#ff703b','#a82926'],['#fff3ff','#b183f9','#422455'],
 ['#fffccf','#ff9964','#155657'],['#fff4bf','#ffa360','#573b3b'],['#f2ffff','#86f3ff','#23417e'],
 ['#fff4c4','#ffbf57','#5e3747'],['#fff8e4','#a7a1ff','#442875'],['#f3fffe','#82e9ff','#236665']
];
const openerPalette=[
 ['#fffada','#fade79','#21454c'],['#fff3ac','#ff703b','#a82926'],['#fff3ff','#b183f9','#422455'],
 ['#fffccf','#78f8c5','#155657'],['#fff4bf','#ffb052','#573b3b'],['#f2ffff','#76e6ff','#23417e'],
 ['#fff4c4','#ffbf57','#5e3747'],['#fff8e4','#a7a1ff','#442875'],['#f3fffe','#82e9ff','#236665']
];
const renewPalette=[
 ['#fffada','#fade79','#21454c'],['#fff3ac','#ff703b','#a82926'],['#fff3ff','#b183f9','#422455'],
 ['#fffccf','#78f8c5','#155657'],['#fff4bf','#53e7bb','#573b3b'],['#f2ffff','#9def9e','#23417e'],
 ['#fff4c4','#b7e75c','#5e3747'],['#fff8e4','#a7a1ff','#442875'],['#f3fffe','#82e9ff','#236665']
];
const drainPalette=[
 ['#fffada','#f6c259','#21454c'],['#fff3ac','#ff703b','#811c2a'],['#fff3ff','#b183f9','#422455'],
 ['#fffccf','#78f8c5','#155657'],['#fff4bf','#deac73','#573b3b'],['#f2ffff','#68dbff','#23417e'],
 ['#fff4c4','#ffb964','#5e3747'],['#fff8e4','#a7a1ff','#442875'],['#f3fffe','#82e9ff','#23597f']
];
const guardAuraPalette=[
 ['#fffada','#f6c259','#21454c'],['#fff3ac','#ff703b','#811c2a'],['#fff3ff','#b183f9','#422455'],
 ['#fffccf','#78f8c5','#155657'],['#fff4bf','#deac73','#573b3b'],['#f2ffff','#68dbff','#23417e'],
 ['#fff4c4','#ffb964','#5e3747'],['#fff8e4','#a7a1ff','#442875'],['#f3fffe','#82e9ff','#23597f']
];
const piercePalette=[
 ['#fffada','#ffce64','#21454c'],['#fff3ac','#ff703b','#811c2a'],['#fff3ff','#cc8bff','#422455'],
 ['#fffccf','#78f8c5','#155657'],['#fff4bf','#efa357','#573b3b'],['#f2ffff','#68dbff','#23417e'],
 ['#fff4c4','#ffb964','#5e3747'],['#fff8e4','#c193ff','#442875'],['#f3fffe','#82e9ff','#23597f']
];
const comboPalette=[
 ['#fffad2','#ffce59','#6c431e'],['#ffefb7','#ff6937','#8b1724'],['#ffedff','#dc84ff','#401959'],
 ['#fff4b8','#66dfc9','#164352'],['#fff1bf','#e7aa5f','#53404a'],['#edffff','#61cdff','#203d79'],
 ['#fff3c9','#ffb468','#622d40'],['#fff4d9','#cd9eff','#431c67'],['#f7feff','#84efd9','#245274']
];
const powerPalette=[
 ['#fff9cd','#ffcf5f','#794329'],['#fff1b7','#ff6037','#8d1823'],['#fff0fa','#ff6397','#451942'],
 ['#fffcde','#80ffe0','#154456'],['#fff3be','#ffa552','#573544'],['#f2ffff','#6edfff','#1c3b78'],
 ['#fff4c7','#fd9f52','#632f43'],['#fff2dc','#cda4ff','#492181'],['#ffffbb','#ff8a40','#a62145']
];
const instinctPalette=[
 ['#fff7c0','#ffcc63','#804129'],['#fff8bd','#ff683c','#811329'],['#fff0ff','#eb729a','#471842'],
 ['#fff2ba','#ff7c64','#782135'],['#fff3b7','#f8a24e','#4c3443'],['#f1feff','#78d6ff','#283663'],
 ['#fff4a9','#e2a664','#55304a'],['#fff1c5','#d9acff','#4f2861'],['#fffcfd','#bf92ff','#3a2a70']
];
const sightPalette=[
 ['#fffcd0','#72f2d2','#14505b'],['#fff1a2','#ff773c','#781734'],['#ffeaff','#c296fa','#3b245c'],
 ['#fff6bc','#77dbc5','#234751'],['#fff0bd','#e5ab61','#624447'],['#deffff','#66cdf6','#333d77'],
 ['#fff3c4','#f9a75e','#692837'],['#fff2bf','#cdaaff','#482867'],['#f4ffff','#97edf6','#265777']
];
const stepPalette=[
 ['#ffffd5','#68edd7','#125a61'],['#ffefab','#ff813b','#851d35'],['#fff0ff','#cc8cff','#3e205b'],
 ['#fff4ba','#ffb95a','#962e2b'],['#ffe3a9','#dda477','#4e3741'],['#f4fffe','#6ccfff','#203c78'],
 ['#fff3b8','#f2b665','#633445'],['#fff6ea','#aaa3ff','#362175'],['#fffdeb','#8fe4f4','#25517a']
];
const waypoints=[[0,0],[108,0],[18,50],[54,-4],[91,50],[0,0]];
function motion(id,t){
 const S=PixelSpiritArt.smoothStep,{sin,PI,cos}=Math,a=t-cues[stepStart+id][2];
 const ramp=(start,end)=>S((a-start)/(end-start)),back=1-ramp(.12,.73);
 const p=ramp(-.97,0),wave=sin(PI*p);
 switch(id){
  case 0:{
   const q=Math.max(0,Math.min(3,(a+1.08)/.36)),j=Math.floor(q);
   return [(j+S(q-j))*36*back,16*Math.abs(sin(PI*q))+8*sin(PI*back)];
  }
  case 1:return [133*ramp(-.34,.04)*back,7*sin(PI*ramp(-.34,.04))];
  case 2:return [95*ramp(-.94,-.68)-131*ramp(-.61,-.39)+146*ramp(-.24,.02)-110*(1-back),17*wave];
  case 3:return [110*ramp(-.36,-.27)*back,11*wave];
  case 4:return [103*p*back,52*wave+10*sin(PI*back)];
  case 5:return [115*p*back,(22+19*wave)*ramp(-1.23,-.84)*back];
  case 6:{
   const b=-.74+1.48*p*back;
   return [99*(sin(b)+sin(.74)),35*ramp(-1.16,-.88)*back+99*(cos(.74)-cos(b))];
  }
  case 7:{
   const q=4*ramp(-1.24,.04),i=Math.floor(q),v=S((q-i-.36)/.53);
   const [x,y]=waypoints[i],[u,h]=waypoints[i+1];
   return [(x+(u-x)*v)*back,(y+(h-y)*v)*back];
  }
  default:return [124*p*back,(39*wave+21*p)*back];
 }
}
const vitalityPalette=[
 ['#fff4c3','#ff9292','#8f2f5e'],['#fff5a4','#ff723e','#841632'],['#fff2ff','#eb78bc','#481654'],
 ['#fff6af','#ffaf4c','#9d2931'],['#fff7ae','#90e3a2','#175251'],['#fff5eb','#a7d9ff','#373464'],
 ['#fff6bd','#f29669','#842440'],['#fffce4','#d998ff','#522480'],['#fff7cd','#7debdc','#244683']
];
const palette=[
 ['#fff5ba','#cc93ff','#4b2866'],['#fff4c2','#af91ff','#312469'],['#dfffff','#7cead4','#234673'],['#f1ffff','#87baff','#483799'],
 ['#fff6ac','#69edbc','#124c54'],['#fff6c6','#ff6b36','#8c1931'],['#fff3ff','#bd89ff','#361554'],
 ['#ffefba','#79d5ba','#1b4647'],['#fff0bf','#ffba61','#5c3846'],['#faffff','#7dc9ff','#25336e'],
 ['#fff5c2','#eea674','#743841'],['#fffaff','#d8a7ff','#3c296f'],['#fffff0','#76ecde','#134e6c']
];
function step(id,a){
 const S=PixelSpiritArt.smoothStep;
 const wind=[.21,.23,.08,.18,.16,.11,.24,.22,.42][id];
 return [18,56,94,25,28,63,81,21,66][id]*S((a+wind*.36)/wind)*(1-S((a-.46)/.55));
}
function pursuitStep(id,a){
 const S=PixelSpiritArt.smoothStep;
 return [16,72,28,7,13,114,26,6,54][id]*S((a+.43)/.41)*(1-S((a-.13)/.53));
}
function paint(c,id,t,front,arena){
 const {PI,cos,sin,abs,exp,max,min}=Math,T=2*PI,S=PixelSpiritArt.smoothStep;
 const {tx,ty,sx,sy}=arena,D=sx-tx,Y=sy-ty;
 const duration=cues[id][2],a=t-duration;
 const open=S(t/.29),flash=exp(-abs(a)*12);

 const alpha=arena.counterRelease?1-S((a-.34)/.48):id>=openerStart&&id<braveryStart?open*(1-S((a-.68)/.48)):open;if(!alpha)return;
 const [light,ink,deep]=id>=survivalStart?survivalPalette[(id-survivalStart)%9]:
  id>=desperateStart?desperatePalette[id-desperateStart]:
  id>=counterStart?counterPalette[id-counterStart]:
  id>=braveryStart?braveryPalette[id-braveryStart]:
  id>=openerStart?openerPalette[id-openerStart]:
  id>=renewStart?renewPalette[id-renewStart]:
  id>=drainStart?drainPalette[id-drainStart]:
  id>=guardAuraStart?guardAuraPalette[id-guardAuraStart]:
  id>=pierceStart?piercePalette[id-pierceStart]:
  id>=comboStart?comboPalette[id-comboStart]:
  id>=powerStart?powerPalette[id-powerStart]:
  id>=instinctStart?instinctPalette[id-instinctStart]:
  id>=sightStart?sightPalette[id-sightStart]:
  id>=stepStart?stepPalette[id-stepStart]:
  id>=vitalityStart?vitalityPalette[id-vitalityStart]:
  palette[id>=ironStart?id-ironStart+4:id];

 const white='#fff9db';
 function at(x,y,r,s,fn){
  c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore();
 }
 function fade(k,fn){
  if(k<=0)return;
  c.save();c.globalAlpha*=min(1,k);fn();c.restore();
 }
 function pair(fn){
  for(const side of [-1,1]){c.save();c.scale(side,1);fn(side);c.restore()}
 }
 function path(d,fill,col,w=1){
  const p=new Path2D(d);
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(col){c.strokeStyle=col;c.lineWidth=w;c.stroke(p)}
 }
 function oval(x,y,w,h,fill,col,l=1,r=0){
  c.beginPath();c.ellipse(x,y,w,h,r,0,T);
  if(fill){c.fillStyle=fill;c.fill()}
  if(col){c.lineWidth=l;c.strokeStyle=col;c.stroke()}
 }
 function mist(x,y,r,color){
  if(r<.1)return;
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
 }
 function wash(y,h,...colors){
  const g=c.createLinearGradient(0,y,0,y+h);
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
  return g;
 }
 // Trace the outer edge twice in opposite directions with a tapered width.
 function brush(curve,w,color,from=0,to=1,n=23){
  if(to-from<.001||w<.03)return;
  c.beginPath();
  for(const sign of [-1,1])for(let i=0;i<=n;i++){
   const u=sign<0?i/n:1-i/n,v=from+(to-from)*u;
   const [x,y]=curve(v),[X,H]=curve(v+.001);
   const k=sign*w*sin(PI*u)**.8/(Math.hypot(X-x,H-y)||1);
   c.lineTo(x-(H-y)*k,y+(X-x)*k);
  }
  c.fillStyle=color;c.fill();
 }
 function silk(curve,w,from=0,to=1,col=ink){
  brush(curve,w*1.8,col+'46',from,to);
  brush(curve,w,col,from,to);
  brush(curve,w*.42,light,from,to);
  brush(curve,w*.16,white,from,to);
 }
 function spark(x,y,r,s,color=white){
  at(x,y,r,s,()=>path('M0 -10L1 -1L5 0L1 1L0 10L-1 1L-5 0L-1 -1Z',color));
 }
 function spray(x,y,r,n,clock=a+.15,col=light){
  const v=S(clock/.65);
  if(v<=0||v>=1)return;
  fade(1-v,()=>{
   for(let j=0;j<n;j++){
    const b=j*2.4,L=r*(.5+.48*sin(7.51*j))*v;
    spark(x+L*cos(b),y+L*sin(b)*.76+26*v*v,b+1.57,.23+j%4*.19,j%3?col:white);
   }
  });
 }
 function ripple(x,y,r,w=1,col=light){
  oval(x,y,r,r*.21,null,col,w);
  brush(u=>[x+r*cos(PI*u),y+r*.21*sin(PI*u)],w*1.45,white);
 }
 c.save();c.lineJoin='round';c.lineCap='round';c.globalAlpha=alpha;
 if(!front&&id<desperateStart&&!arena.hold&&a<.62&&!(id===2&&arena.shield===false)){
  c.globalAlpha*=1-S((a-.14)/.48);
  c.fillStyle=wash(0,arena.height,'#0f0a29ed','#101934a9','#19142546');
  c.fillRect(0,0,arena.width,arena.height);
  mist(sx,sy-61,135,deep+'bf');mist((id>=sightStart&&id<instinctStart)||(id===1&&arena.attack)?tx:sx,ty-51,97,ink+'8e');
  mist(sx,sy-48,86,ink+'43');
 }
 c.translate(sx,sy-54);
 c.globalAlpha=alpha;
 if(id>=mandateStart){

  fade(1-S((a-.32)/.41),()=>paintMandate(id-mandateStart));
  c.restore();
  return;
 }
 function paintMandate(id){
  const gold='#ffdb82',dark='#211931',jade='#8dffcd',red='#be352e';
  const alloy=wash(-53,106,white,gold,'#a45028',gold,white),pearl=wash(-60,125,light,ink,deep,dark);
  const arrival=S((t-.11)/.73),charge=S((a+.63)/.63),bless=S((a+.09)/.38),gone=S((a-.1)/.49);
  const X=113,H=-14-9*charge,scale=arrival*(1-gone);
  function gem(x,y,r,col=ink){
   oval(x,y,r,r,col,gold,1.4);oval(x-r*.28,y-r*.36,r*.33,r*.26,white);
  }
  function glow(x,y,r=1){
   mist(x,y,34*r,gold+'b9');spark(x,y,.12,2*r);spark(x,y,1.69,r,light);
  }
  if(!front){
   fade(scale,()=>{
    mist(X,H,104,ink+'82');
    if(id===1)at(X,0,0,1,()=>pair(()=>{
     for(let j=0;j<3;j++)silk(u=>[42+53*u,H-32+j*25-14*sin(PI*u+t*3)],4,0,1,ink);
    }));
    if(id===2)for(let j=0;j<12;j++)oval(X+75*sin(j*17+t),-102+(j*13+t*65)%158,3,6,'#ffa3b5',null,1,t+j);
    if(id===3)for(let j=0;j<9;j++)spark(X+79*cos(T*j/9+t*.43),H+63*sin(T*j/9+t*.43),0,.84,gold);
    if(id===4)for(let j=0;j<3;j++)ripple(X,36,44+j*15+flash*10,2,gold);
    if(id===5||id===8)for(let j=0;j<5;j++)silk(u=>[X-99+198*u,H+26+9*j+10*sin(10*u+j+t*3)],4,0,1,id===5?light:jade);
    if(id===6)at(X,0,0,1,()=>pair(()=>silk(u=>[32+39*sin(PI*u),-110+141*u],2,0,1,red)));
    if(id===7)for(let j=0;j<12;j++)spark(X+69*cos(6.76*j),48-(j*47+t*73)%164,t*.3,.61,gold);
    if(id===0)for(let j=-2;j<=2;j++){
     fade(.24+.13*cos(t*4+j),()=>silk(u=>[X+j*(17+11*u),-137+173*u],7,0,1,gold));
    }
   });
   return;
  }
  at(X,H,0,scale,()=>{
   if(id===0){
    at(0,-36-54*(1-arrival),0,1,()=>{
     path('M-64 -24L-38 -36L65 -24L41 -10Z',dark,gold,3);
     path('M-45 -21V13Q0 29 45 13V-21Z',pearl,gold,2);
     path('M-45 5Q0 23 45 5M-45 -12Q0 1 45 -12',null,gold,3);
     for(let j=-3;j<=3;j++){
      const h=(68-abs(j)*5)*S((t-.22-.13*(j+3))/.57);
      at(j*14,14,spin(j),1,()=>{
       path('M0 0V'+h,null,gold,1.6);
       for(let m=1;m<=5;m++)gem(0,m*h/5,m===5?4.6:2.65,m%2?jade:light);
      });
     }
     function spin(j){return .09*sin(5*t+j*.6)*(1-charge)}
     gem(0,-6,11,red);glow(0,-6,.55+flash);
    });
   }else if(id===1){
    pair(()=>at(29*(1-S((a+.5)/.5)),0,0,1,()=>{
     path('M0 -39L18 -34L46 -51L49 -22L64 1L39 2L57 17L26 20L13 44L0 48Z',alloy,white,1.4);
     path('M4 -30L25 -29L38 -41L34 -21L6 -15ZM5 -7Q20 -20 41 -16Q30 -2 10 5ZM40 8L22 7L16 19Z',dark);
     path('M9 -7L32 -14L16 -4Z',charge>.67?white:red);
     path('M0 8L11 11L0 19M4 29L15 21L9 38Z',red,dark,2);
     path('M0 -25H13M0 -19H10M0 -13H5',null,red,2);
    }));
    pair(()=>glow(19,-9,.25+flash));
   }else if(id===2){
    const p=S((t-.25)/1.3);
    at(77*(1-p),-15-34*sin(p*PI),-.24,1,()=>{
     path('M6 -2L80 35L60 37L69 49L2 17Z',pearl,light,1.6);
     path('M-48 -7L-30 -14Q-17 -37 2 -8L32 9Q-13 36 -31 0Z',dark,light,1.7);
     path('M-25 4Q-8 32 22 15L7 2Z',white);gem(-24,-13,2.6);
     at(0,2,.4*sin(t*14),1,()=>{
      path('M-9 0Q12 -41 55 -47L39 -28L53 -31L26 -8L38 -12Q11 13 -9 0Z',pearl,light,2);
      path('M6 -5L22 -27L17 -10Z',white);
     });
    });
    path('M-68 46Q-33 21 -40 -14M-49 23L-19 28',null,gold,3);
    for(let j=0;j<4;j++)at(-42+18*sin(j*3.7),j*16-12,j,S((t-.66-j*.13)/.24),()=>{
     for(let m=0;m<5;m++)oval(8*cos(m*T/5),8*sin(m*T/5),5,5,'#ed5f85',light,1);
     gem(0,0,3,gold);
    });
   }else if(id===3){
    const w=67*S((t-.26)/.84);
    path('M-'+w+' -44H'+w+'V44H-'+w+'Z',wash(-44,88,gold,white,gold),light,2);
    pair(()=>at(w,0,0,1,()=>{
     path('M-6 -58H6V58H-6Z',red,gold,2);
     for(const y of [-54,54])gem(0,y,8,gold);
    }));
    fade(S((t-.87)/.34),()=>{
     path('M-54 -35H54V35H-54Z',null,'#a55d2a',2);
     c.textAlign='center';c.font='bold 39px serif';c.fillStyle='#892c22';
     c.fillText('天',-23,13);fade(S((t-1.26)/.26),()=>c.fillText('命',22,13));
     at(40,25,-.1,charge,()=>path('M-9 -9H9V9H-9ZM-5 -4H4V4H-5ZM0 -6V6',null,red,2.5));
    });
   }else if(id===4){
    at(0,-45*(1-arrival),0,1,()=>{
     pair(()=>{
      path('M27 18L33 56H19L14 18ZM26 -20V-44H43V-20H37V-36H32V-20Z',pearl,gold,2);
     });
     path('M-55 -21H55L43 24L0 36L-43 24Z',pearl,gold,3);
     path('M-57 -22H57V-13H-57Z',alloy,gold,2);
     pair(()=>path('M40 -5H14V16H33V3H23V9M4 -7V22L37 16',null,charge>.55?light:ink,2.6));
     for(let j=-2;j<=2;j++)at(j*8,-23,.19*sin(9*t+j),S(t-.33),()=>{
      const h=39-abs(j)*8+9*sin(j+t*9);
      path('M-9 0Q-7 -18 4 -'+h+'Q17 -9 8 0Z',j%2?gold:light);
     });
     glow(0,-17,charge);
    });
   }else if(id===5){
    const door=S((t-.45)/.81);
    pair(()=>{
     path('M39 -46H52V43H39ZM30 44H61V53H30Z',deep,gold,2);
     at(38,0,0,1,()=>{c.scale(1-.91*door,1);path('M0 -42H-38V41H0Z',pearl,light,2)});
    });
    path('M-73 -62Q-42 -47 0 -78Q43 -47 73 -62L52 -43H-52Z',pearl,gold,2);
    path('M-60 -41H60M-65 54H65',null,gold,4);
    at(14*charge,-53+59*charge,-.38,door,()=>{
     path('M-7 -29H7V41L0 65L-7 41Z',wash(-29,94,white,ink,white),white,2);
     path('M-24 -19L0 -29L24 -19M0 -29V-58',null,gold,5);
     gem(0,-28,6);glow(0,45,.6);
    });
   }else if(id===6){
    pair(()=>{for(let j=0;j<9;j++)oval(20+j*5,-16-j*8,5,j%2?5:8,null,j%2?light:gold,2.5,.54)});
    at(0,5,-.21*sin(t*8)*(1-charge),1,()=>{
     path('M-18 -17V-34Q0 -59 18 -34V-17',null,gold,8);
     path('M-41 21C-80 5 -51 -36 -26 -20Q0 -45 26 -20C51 -36 80 5 41 21Q21 20 0 34Q-21 20 -41 21Z',alloy,white,2);
     path('M-39 11Q-60 -7 -38 -12Q-20 -11 -35 0M39 11Q60 -7 38 -12Q20 -11 35 0',null,deep,3);
     gem(0,0,16,deep);glow(0,0,.71);
     for(let j=-1;j<=1;j++)at(j*28,25-abs(j)*8,.31*sin(11*t+j),1,()=>{
      path('M0 0V24',null,gold,2);gem(0,25,7,j?red:jade);
     });
    });
   }else if(id===7){
    for(let j=-1;j<=1;j++)at(56*j+6*sin(t*3+j),52-74*seekLight(j)+abs(j)*32,j*.14,j?.41:1,()=>{
     path('M-41 -42Q0 -55 41 -42L23 34H-23Z',wash(-44,80,deep,ink,white,gold),light,2);
     path('M-32 -44L-17 32M32 -44L17 32M-23 34H23L16 53H-16Z',null,gold,2);
     glow(0,25,.72+.33*sin(8*t));
     path('M0 -31L17 -9L0 14L-17 -9Z',deep,gold,1.5);spark(0,-9,0,1.6);
    });
    function seekLight(j){return S((t-.21-.15*j)/1.64)}
    for(let j=0;j<15;j++)spark(46*sin(j*17),-5+(t*56+j*9)%71,0,.45,jade);
   }else{
    at(0,0,.09*sin(4*t),1,()=>{
     pair(()=>{
      path('M13 -13Q54 -41 32 -76M39 -40L58 -52L59 -68M36 -52L19 -62L16 -76',null,gold,4);
      path('M18 -11Q44 -32 61 -19Q42 5 17 0Z',light,gold,2);
     });
     path('M-28 -12Q0 -35 28 -12L23 11L11 38Q0 47 -11 38L-23 11Z',wash(-20,66,white,light,ink),gold,2);
     pair(()=>path('M9 6Q12 17 21 4L13 6Z',dark,deep,1.5));
     oval(0,31,8,5,deep);glow(0,-8,.5);
     path('M0 38Q36 62 47 24',null,gold,4);
     path('M40 25Q13 18 37 11Q60 -7 67 17Q69 31 40 25Z',red,gold,2);
    });
    for(let j=0;j<3;j++)silk(u=>[-72+144*u,52+4*j+6*sin(9*u+j+t*4)],3,0,1,jade);
   }
  });
  if(a>-.09){
   const attack=arena.boon==='damage',heal=arena.boon==='heal',x=attack?-D:0,col=attack?gold:heal?jade:ink;
   const arc=u=>[X+(x-X)*u,H*(1-u)-(attack?Y*u:0)-34*sin(PI*u)];
   silk(arc,3,max(0,bless-.48),bless,col);
   glow(...arc(bless),1.2*(1-gone));
   if(bless>.75)fade(1-S((a-.39)/.31),()=>{
    if(attack)spray(x,-Y,64,14,a-.22,col);
    else if(heal){
     for(let j=0;j<3;j++)at(-31+j*31,12-28*((t*2+j*.31)%1),0,.8,()=>path('M0 -9V9M-9 0H9',null,jade,4));
    }else path('M-38 -39L0 -51L38 -39Q42 16 0 39Q-42 16 -38 -39Z',ink+'38',light,2.5);
   });
  }
 }
 if(id>=fortuneStart){

  fade(1-S((a-.32)/.41),()=>paintFortune(id-fortuneStart));
  c.restore();
  return;
 }
 function paintFortune(id){
  const gold='#ffda78',red='#ea4238',jade='#88ffce',dark='#18152d',metal=wash(-52,104,white,gold,'#934524',gold,light);
  const seek=S((t-.19)/(duration-.21)),slip=S((a+.39)/.34),end=S((a-.18)/.5);
  const k=S((a+.71)/.55)*(1-end),spin=1-seek;
  function shine(x,y,r=1){
   mist(x,y,27*r,ink+'8a');spark(x,y,t,r*1.5,white);spark(x,y,t+1.57,r,light);
  }
  if(!front){
   fade(k,()=>{
    mist(94,-11,98,ink+'80');
    ripple(-47*slip,48,38+8*flash,2,jade);
   });
   return;
  }
  // The red blade passes through the vacated starting point.
  const flight=S((a+.52)/.62);
  fade(S((a+.61)/.14)*(1-S((a-.04)/.23)),()=>{
   const fx=201*(1-flight)+13,fy=-67+103*flight;
   at(fx,fy,-.32,1,()=>{
    path('M0 16Q-19 -23 8 -91Q-4 -28 11 -17Z',red,'#ffc3a1',2);
    path('M0 13L2 -41L6 -11Z',white);
    silk(u=>[13+12*u,-15-74*u],2,0,1,red);
   });
  });
  if(a>0)spray(13,43,37,9,a,red);
  at(103-13*slip,-13,0,S(t/.49)*(1-end),()=>{
   if(id===0){
    at(0,0,.13*sin(t*9),1,()=>{
     c.scale(.16+.84*abs(cos(3*PI*seek)),1);
     oval(0,0,54,54,metal,light,2);oval(0,0,45,45,deep,gold,3);
     path('M-14 -14H14V14H-14Z',dark,gold,5);
     for(let j=0;j<4;j++)at(0,0,j*PI/2,1,()=>path('M-9 -36H9M-12 -30H12M0 -39V-26M-8 -25H8V-20H-8Z',null,light,2));
    });
    for(let j=0;j<3;j++)shine(48*cos(5*t+j*2),48*sin(5*t+j*2),.75);
   }else if(id===1){
    at(-31,0,-.29+.66*spin,1,()=>{
     path('M0 59V-65',null,gold,5);path('M-7 -58L0 -78L7 -58Z',gold);
     const y=18*sin(t*6);
     path('M2 -52 Q42 '+(-55+y)+' 91 -40 L66 -15 L86 12 Q36 '+(y-1)+' 2 10Z',wash(-50,64,'#ffab53',red,'#85162c'),gold,2);
     at(37,-22+y*.33,-.16,1,()=>path('M-13 17L-21 -9L-6 -1L2 -23L9 -3L24 -12L13 17Z',gold,light,1.5));
     silk(u=>[6+89*u,-58+7*sin(t*7-u*8)],2,0,1,gold);
    });
   }else if(id===2){
    const shatter=S((a+.02)/.49);
    for(let j=0;j<6;j++)at(65*cos(j*2.4)*shatter,72*sin(j*2.4)*shatter+26*shatter*shatter,(j-2.5)*shatter,1,()=>{
     path(['M-16 -62H16V-33H-16Z','M-17 -31H17V9H-17Z','M-17 -29L-55 -39L-57 -20L-17 -9Z','M17 -29L55 -39L57 -20L17 -9Z','M-16 10H-1L-14 49L-35 43Z','M1 10H16L35 43L14 49Z'][j],wash(-58,120,white,light,ink),deep,1.6);
     if(j===0)path('M-11 -49L-4 -46M11 -49L4 -46',null,deep,3);
     if(j===1)path('M0 -25V5M-11 -20H11L-8 -5H10',null,red,3);
    });
    if(a>0)spray(0,0,70,11,a,white);
   }else if(id===3){
    at(-18,9,.14*sin(26*t)*spin-.13,1,()=>{
     for(let j=-3;j<=3;j++)at(0,15,j*.1,1,()=>path('M-4 0V-68H4V0Z',gold,'#904522',1.4));
     path('M-31 -18H31L25 44H-25Z',wash(-18,62,red,'#751b25',red),gold,3);
     path('M-29 -9H29M-25 34H25',null,gold,3);
     oval(0,12,13,13,deep,gold,2);shine(0,12,.65);
    });
    at(40,-33+47*(1-slip),.29+.24*spin,1,()=>{
     path('M-14 -39L0 -47L14 -39V48H-14Z',light,gold,2);
     c.fillStyle='#a22623';c.font='bold 21px serif';c.textAlign='center';c.fillText('上',0,-8);c.fillText('吉',0,16);
     shine(0,-38,.78);
    });
   }else if(id===4){
    oval(0,0,54,61,metal,gold,2);
    for(let j=0;j<6;j++)at(0,0,j*PI/3,1,()=>{
     path('M-22 -42Q0 -59 22 -42L10 -20H-10Z',deep,light,1.6);
     path('M0 -44L-6 -36L4 -32L-3 -21',null,slip>.5?gold:ink,2);
    });
    path('M0 -21L18 -10V10L0 21L-18 10V-10Z',dark,gold,2);
    silk(u=>[13*sin(11*u),-54+105*u],3,0,seek,jade);
    shine(0,0,1.1);
   }else if(id===5){
    for(let j=0;j<2;j++){
     const arc=u=>[82-145*u,22-49*j-39*sin(PI*u+j*.74)];
     const f=S((t-.23-j*.27)/(duration+.26-j*.19));
     silk(arc,3,max(0,f-.68),f);
     at(...arc(f),-.12+.32*j,j?.68:.92,()=>{
      path('M-48 0L-21 -9Q-8 -31 22 -41L2 -10L16 -6L49 -19L25 0L49 18L11 7L23 39Q-4 29 -21 7Z',wash(-41,82,ink,deep,dark),light,1.8);
      path('M-36 1L-14 0L12 6L-16 8Z',white);oval(-24,-3,2,2,gold);
     });
    }
   }else if(id===6){
    const loop=u=>[54*sin(T*u)*(1-.44*slip),43*sin(2*T*u+2*spin)-5];
    at(0,-8,.78*spin,1,()=>{
     for(let j=0;j<2;j++)at(0,0,j*PI/2,1,()=>{
      brush(loop,6,'#8c1726');brush(loop,4,red);brush(loop,1.3,gold);
     });
     oval(0,0,14,14,deep,jade,5);
     path('M-4 15L-9 63M4 15L11 64',null,red,4);
     pair(()=>oval(9,49,5,6,jade,gold));
    });
    silk(u=>[-146+143*u,10+15*sin(PI*u+t*5)*(1-slip)],2,0,slip,red);
   }else if(id===7){
    oval(0,0,59,59,nightSky(),gold,3);
    function nightSky(){return wash(-60,120,deep,dark,deep)}
    for(let j=0;j<24;j++)at(0,0,j*PI/12,1,()=>{
     path(j%3?'M0 -54V-48':'M-5 -49L0 -56L5 -49Z',j%3?null:gold,gold,1.4);
    });
    oval(0,0,41,41,null,light,1.3);
    c.textAlign='center';c.font='bold 19px serif';c.fillStyle=jade;c.fillText('吉',-28,7);c.fillStyle='#ff796c';c.fillText('凶',28,7);
    at(0,0,PI*(1+3*spin),1,()=>{
     path('M-20 -6L42 0L-20 6Z',gold,white,1);oval(0,0,6,6,deep,gold,2);
    });
    shine(-47,0,slip);
   }else{
    const leap=S((a+.67)/1.09);
    for(let j=0;j<3;j++)ripple(0,41,45+j*14+9*flash,1.7,jade);
    at(71-145*leap,31-69*sin(PI*leap),.97*cos(PI*leap),1,()=>{
     path('M27 0Q45 -22 63 -20L51 -2L65 13Q44 20 27 0Z',red,light,1.6);
     path('M-46 1Q-43 -29 0 -20Q14 -17 36 1Q-22 36 -46 1Z',light,jade,2);
     path('M-44 1Q-43 -14 -23 -20L-16 3L-28 12ZM-7 -20L11 -15L17 9L-4 17Z',red);
     path('M-15 5Q-5 31 12 26L4 12Z',gold,red,1);
     oval(-32,-5,4,4,dark,white);
    });
    for(let j=0;j<13;j++)oval(62*sin(7*j),37-(22+23*sin(2*j))*sin(PI*leap),2,4,light);
   }
  });
  if(a>=0)fade(1-S(a/.68),()=>{
   for(let j=0;j<3;j++)silk(u=>[-34+78*u,33+7*j-40*u-95*S(a/.8)],2.3,0,1,jade);
  });
 }
 if(id>=resonanceStart){

  fade(1-S((a-.32)/.41),()=>paintResonance(id-resonanceStart));
  c.restore();
  return;
 }
 function paintResonance(id){
  const gold='#ffdb73',night='#14192d',aqua='#85f6ff',violet='#c093ff';
  const hue=[gold,'#ff6335','#86f85e','#ffc946','#ffa34e',aqua,violet,'#fac8ff','#78ffe0'][id];
  const gather=S((t-.12)/(duration-.15)),strike=S((a+.12)/.24),release=S((a-.09)/.49);
  const pulse=.5+.5*cos(a*15),size=S(t/.48)*(1-release);
  const cx=118+22*strike,cy=-15-9*gather;
  function star(x,y,s,col=hue){
   mist(x,y,25*s,col);spark(x,y,0,1.7*s,white);spark(x,y,PI/2,1.1*s,col);
  }
  function bolt(x,y,u,v,seed){
   const pts=Array.from({length:10},(_,j)=>[x+(u-x)*j/9,y+(v-y)*j/9+(j&&j<9?sin(seed+19.8*j+Math.floor(t*18)*2)*13:0)]);
   for(const [w,col] of [[8,hue+'4a'],[4,hue],[1.7,white]])path('M'+pts.join('L'),null,col,w);
  }
  if(!front){
   fade(size,()=>{
    mist(cx,cy,103,hue+'5e');
    for(let j=0;j<2;j++){
     const k=(t*1.17+j*.5)%1;
     fade(1-k,()=>ripple(0,47,28+49*k,1.8,hue));
    }
   });
   return;
  }
  at(cx,cy,0,size,()=>{
   if(id===0){
    pair(side=>at(72-24*gather,0,.22*sin(t*6),1,()=>{
     c.scale(.43+.13*pulse,1);
     oval(0,0,40,53,night,gold,4);oval(0,0,32,43,metallic(),white,2);
     for(let j=0;j<8;j++)at(0,0,j*PI/4,1,()=>path('M-6 -46L0 -59L6 -46Z',gold));
     function metallic(){return wash(-46,95,white,gold,'#ac5922',gold,white)}
    }));
    pair(()=>{for(let j=-1;j<=1;j++)silk(k=>[50*(1-k),j*27*(1-k)],1.6+2*pulse,0,gather,gold)});
    at(0,0,t*.6,gather,()=>{
     for(let j=0;j<12;j++)at(0,0,j*PI/6,1,()=>path('M-4 -18L0 -36L4 -18Z',light));
     oval(0,0,19,19,gold,white,2);star(0,0,1.25);
    });
   }else if(id===1){
    pair(()=>{
     for(let j=0;j<6;j++)at(0,1,j*.222,.98-j*.055,()=>{
      const wing=k=>[93*k,-65*k*k+12*sin(PI*k+t*8)*k];
      brush(wing,9,hue,0,.25+.75*gather);
      brush(wing,4,gold,0,.25+.75*gather);
     });
     silk(k=>[(32+11*sin(t*7))*sin(5*k)*k,63*k],5,0,1,gold);
    });
    path('M-5 26Q-27 -3 -7 -23L-13 -42L-1 -33L3 -49L8 -33L23 -28L10 -22Q-1 -19 9 2Z',wash(-42,71,white,gold,hue),white,1.6);
    oval(6,-28,2,2,night);
   }else if(id===2){
    const spine=k=>[43*sin(8*k-.6)*(1-.49*k),46-86*k];
    brush(spine,15,'#317340');brush(spine,8,'#183834');
    for(let j=0;j<12;j++){
     const [x,y]=spine((j+.45)/13);
     oval(x,y,5,5,gather>j/12?hue:deep,light,1.3);
     if(abs(gather-j/12)<.08)star(x,y,.9);
    }
    at(...spine(1),0,1,()=>{
     path('M-10 17Q-45 -9 -22 -26Q0 -36 23 -25Q43 -5 8 17Z',wash(-30,52,hue,'#125e46',night),hue,2);
     pair(()=>path('M-19 -16L-5 -11L-9 -5Z',white));
     path('M0 6V22L-6 29M0 22L6 29',null,hue,2);
    });
    for(let j=0;j<8;j++)oval(69*cos(j*2.4),38*sin(j*4+t*2),2+j%3,3+j%3,null,hue,1);
   }else if(id===3){
    pair(side=>at(64-13*gather,9*sin(t*6*side),.26,1,()=>{
     path('M-17 -47H17V49L0 39L-17 49Z',wash(-47,96,light,gold,'#ef6c2b'),white,1.5);
     path('M-12 -36H12M-12 -28H12M0 -41V-17L-10 -8L10 -13L-7 14L11 9L-5 31',null,'#ac2f26',3);
    }));
    bolt(-49,-24,49,14,1);bolt(-49,17,49,-24,4);
    at(0,0,0,gather,()=>path('M7 -70L-26 5H-4L-15 62L32 -18H8L25 -70Z',gold,white,2));
   }else if(id===4){
    for(const j of [-2,2,-1,1,0]){
     const h=(119-25*abs(j))*S((t-.24-(2-abs(j))*.54)/.49);
     at(31*j,49,0,h/108,()=>{
      path('M-20 0L-16 -83L0 -108L19 -79L23 0Z',wash(-108,110,gold,'#b56539','#372431'),light,1.5);
      path('M0 -108L4 -73L-6 -47L6 -28L0 0M4 -73L19 -79M-6 -47L-17 -54',null,gold,3);
      star(1,-75,.58+pulse*.39);
     });
    }
    for(let j=0;j<3;j++)ripple(0,46,47+j*17+6*pulse,1.8,gold);
   }else if(id===5){
    at(0,0,.46+.02*sin(t*39),1,()=>{
     path('M0 -81L9 -53L6 35H-6L-9 -53Z',wash(-81,116,white,ink,deep),light,2);
     path('M-24 27L0 36L24 27M0 36V63',null,gold,5);
     path('M0 -73V27',null,white,2);
    });
    for(let j=0;j<6;j++)at(0,-8,j*PI/3+t*.18,S((t-.49-j*.134)/.31),()=>{
     path('M0 -7L-10 -32L0 -61L10 -32Z',aqua+'84',white,1.6);
     path('M0 -9V-55M-13 -46L0 -33L13 -46',null,aqua,2.4);
    });
    star(0,-8,.67+flash);
   }else if(id===6){
    oval(0,0,42,42,'#130c23',violet,3);
    for(let j=0;j<2;j++)at(0,0,j?-.47:.47,1,()=>{
     for(let m=0;m<24;m++){
      const b=m*T/24+t*(j?1:-1);
      at(76*cos(b),27*sin(b),Math.atan2(27*cos(b),-76*sin(b)),1,()=>{
       oval(0,0,10,m%2?3:6,night,m%2?violet:light,2.2);
      });
     }
    });
    oval(0,0,35,35,'#0c081a',violet,1.6);
    path('M-9 -33A34 34 0 0 1 -9 33Q32 0 -9 -33',violet);
    star(31,-17,.61+flash);
   }else if(id===7){
    for(let j=0;j<2;j++){
     const col=j?violet:gold;
     const curve=k=>[-88+176*k,(j?1:-1)*39*sin(2*PI*k)*(.88+.21*cos(t*5+k*3))];
     silk(curve,5,0,open,col);
     for(let m=0;m<9;m++){
      const k=(m/9+t*.23)%1,[x,y]=curve(k);
      oval(x,y,3,3,col,white);
      if(!j)path('M'+x+' '+y+'V'+(-y),null,light+'62',1);
     }
     star(...curve(j?1-gather*.5:gather*.5),1.15,col);
    }
    star(0,0,1.45*gather);
   }else{
    at(0,34,.13*sin(6*t),1,()=>{
     for(let j=-5;j<=5;j++)at(0,0,j*.231*S((t-.24)/.72),1,()=>{
      path('M0 0Q-17 -41 -10 -77L0 -101L10 -77Q13 -38 0 0Z',wash(-101,100,white,hue,deep),light,1.2);
      path('M0 6V-83',null,deep,1.6);
     });
     oval(0,0,7,7,gold,white);
    });
    for(let j=0;j<3;j++)at(0,-14,t*4+j*T/3,1,()=>{
     silk(k=>[(90-22*k)*cos(k*1.7),(72-17*k)*sin(k*1.7)],4,0,1,hue);
    });
   }
  });
  if(a>-.19){
   fade(1-release,()=>{
    const ray=k=>[cx+(-D-cx)*k,cy*(1-k)-(11+Y)*k+7*sin(PI*k)];
    silk(ray,3+4*flash,0,strike,hue);star(...ray(strike),1.35);
   });
   spray(-D,-12-Y,65,15,a,hue);
  }
 }
 if(id>=breathStart){

  fade(1-S((a-.32)/.41),()=>paintBreath(id-breathStart));
  c.restore();
  return;
 }
 function paintBreath(id){
  const gold='#ffdc8e',dark='#151b32',jade='#a1ffe4',bronze=wash(-44,88,light,gold,deep,dark,gold);
  const inhale=S((t-.38)/(duration-.38)),out=S(a/.69),breath=inhale-out;
  const on=S((t-.31)/.37)*(1-out*.62);
  const origin=116,level=-18-8*breath;
  function bead(x,y,r,col){
   oval(x,y,r,r,col,light,1.2);oval(x-r*.29,y-r*.32,r*.32,r*.25,white);
  }
  if(!front){
   fade(on,()=>{
    for(let j=0;j<2;j++)ripple(0,46,36+25*breath+11*j,1.4,j?light:ink);
    mist(4,-5,71+22*breath,ink+'56');
   });
   return;
  }
  fade(on,()=>at(origin,level,0,.91+.09*breath,()=>{
   mist(0,0,89,ink+'66');
   if(id===0){
    oval(0,-4,46,43,null,gold,2);
    for(let j=0;j<16;j++){
     const b=(j/16+.25)*T,r=j?7:10;
     bead(46*cos(b),-4+43*sin(b),r,abs(j-15*(1-inhale))<1?gold:deep);
    }
    at(0,44,.34*sin(7*t)*(1-inhale),1,()=>{
     path('M-2 0L-8 22L8 22L2 0Z',gold,light);bead(0,3,4,ink);
    });
    spark(0,-4,.15,1+breath);
   }else if(id===1){
    pair(()=>path('M18 41L29 55M31 11Q68 -13 45 20L33 27',null,gold,5));
    path('M-43 6Q-43 49 0 48Q43 49 43 6Z',bronze,gold,2);
    oval(0,6,45,9,dark,gold,3);
    for(let j=-3;j<=3;j++){
     const h=(52-11*abs(j))*(1-inhale)+8;
     at(9*j,5,.2*sin(t*12+j),1,()=>{
      path('M-8 0Q-12 -15 3 '+(-h)+'Q11 0 8 0Z',j%2?ink:gold);
     });
    }
    for(let j=0;j<3;j++)silk(k=>[(6+8*k)*sin(7*k-3*t+j*.66),-2-74*k],2.5,0,inhale,light);
    path('M-34 23Q0 34 34 23M-29 34Q0 43 29 34',null,gold,2);
   }else if(id===2){
    for(let j=-1;j<=1;j++)at(j*22,55,j*.18+.17*sin(t*6)*(1-inhale),1-.21*abs(j),()=>{
     for(let m=0;m<4;m++){
      const y=-30*m;
      at(0,y,0,1,()=>path('M-4 0Q-2 -15 -5 -28H5Q2 -15 4 0Z',deep,ink,1.5));
      if(m>0)for(let n=-1;n<2;n++)at(1,y,n*.53+j,1,()=>path('M0 0Q13 -16 35 -7Q26 -1 0 0',ink,light,1));
     }
    });
    at(42-18*inhale,-47+99*inhale,t*3,1,()=>path('M-15 0Q-5 -12 15 0Q5 10 -15 0',light));
   }else if(id===3){
    path('M-78 37L-49 -31L-39 -24L-14 -69L12 -42L34 -54L74 37Z',wash(-67,106,light,deep,dark),ink,2);
    path('M-34 -32L-14 -69L10 -43L-11 -53L-18 -42L-19 -49Z',light);
    path('M-62 34L-39 -21L-43 6L-17 -34L-24 16L-17 33M28 33L36 -33L41 8L48 -3L65 34',deep);
    for(let j=0;j<3;j++)at(-41+12*j,27-j%2*7,0,.72+.24*(j%2),()=>{
     path('M0 11V-28',null,gold,2);
     path('M0 -39L-10 -19L-4 -21L-15 -8L-7 -10L-18 3L17 3L8 -9L14 -7L4 -21L9 -19Z',dark,jade,1);
    });
    for(let j=0;j<6;j++)silk(k=>[7+j*4-16*k+3*sin(6*k+t*4+j),-28+69*k],3,0,1,j%2?jade:light);
    for(let j=0;j<5;j++){
     const v=(t+j*.2)%1;
     fade(1-v,()=>ripple(2,42,11+65*v,2,jade));
    }
    for(let j=0;j<4;j++)mist(-28+j*17,33-15*out,20,light+'75');
   }else if(id===4){
    at(0,0,PI*(1-S((t-.38)/.41)),1,()=>{
     path('M-32 -50Q-34 -16 0 0Q34 16 32 50H-32Q-34 16 0 0Q34 -16 32 -50Z',deep+'b0',light,2);
     pair(()=>path('M-39 -52V52',null,gold,4));
     for(const y of [-53,53])at(0,y,0,1,()=>path('M-46 -5H46V5H-46Z',bronze,gold,2));
     const q=S((t-.79)/(duration-.79));
     at(0,0,0,1-q,()=>path('M-27 -40H27L0 -1Z',gold));
     path('M-29 47L0 '+(46-q*31)+'L29 47Z',gold);
     if(q<1)for(let j=0;j<10;j++)oval(sin(j*9),((j/10+t*2)%1)*(44-30*q),1,2,white);
    });
   }else if(id===5){
    oval(-10,-22,39,39,wash(-60,78,white,ink,deep),light,1.6);
    path('M-40 -18Q-18 -4 9 -17L39 -14M-55 -4L-27 -7L14 -3',null,light,1.5);
    for(let j=0;j<7;j++)silk(k=>[-68+120*k,21+5*j+3*(1-inhale)*sin(16*k+t*7+j)],2,0,1,j%2?ink:light);
    at(11,4,-.81,1,()=>{
     at(0,-52*(1-inhale),0,1,()=>{
      path('M-4 -13V55L2 64L5 -13Z',light,ink,1);
      path('M0 -41V-14M-16 -14H16',null,gold,5);
     });
     path('M-7 -10V68L5 62L7 -10Z',deep,gold,2);
     spark(0,-12,.1,.65+flash);
    });
   }else if(id===6){
    path('M-51 -54Q0 -41 51 -54M-41 -61Q0 -48 41 -61',null,gold,3);
    at(0,-50,1.05*cos((t-.38)*7)*(1-inhale),1,()=>{
     for(let j=0;j<9;j++)oval(0,j*9,j%2?2:5,7,dark,j%2?gold:light,2.3);
     at(0,88,0,1,()=>{
      path('M0 -17L15 -1L0 23L-15 -1Z',wash(-17,40,white,jade,deep),gold,2);
      path('M0 -12V17L-9 0Z',light);
     });
    });
    fade(.6*(1-inhale),()=>silk(k=>[90*sin(1.7*k-.85),-50+90*cos(1.7*k-.85)],1.5));
   }else if(id===7){
    const stars=[[-64,-35],[-31,-53],[0,-37],[-24,-9],[7,3],[31,24],[63,18]];
    stars.forEach(([x,y],j)=>{
     const k=S((inhale-j*.14)/.13);
     if(j){
      const [u,v]=stars[j-1];silk(z=>[u+(x-u)*z,v+(y-v)*z],1.8,0,k);
     }
     if(j===3)silk(z=>[x-40*z,y-26*z],1.6,0,k);
     mist(x,y,10+15*k,ink);spark(x,y,t*.45,1.4*k+.36);
    });
    silk(k=>[63-164*k,18+29*sin(PI*k)],3,0,out);
   }else{
    for(let j=0;j<5;j++)silk(k=>[-83+166*k,31+6*j+9*(1-inhale)*sin(10*k+j+t*4)],3,0,1,j%2?light:ink);
    at(0,24-6*breath,.13*sin(t*6)*(1-inhale),1,()=>{
     path('M-62 -10Q0 5 63 -15L37 11H-34Z',deep,gold,2);
     path('M-5 0V-77',null,gold,3);
     at(-5,-4,0,1,()=>{
      c.scale(1,1-.69*inhale);
      path('M4 -70Q56 -45 45 -8L4 -4Z',wash(-70,70,white,ink,deep),light,2);
      path('M-5 -49L-38 -2L-5 -6Z',light,gold);
      path('M4 -43L34 -32M4 -23L42 -20',null,deep,1.5);
     });
    });
   }
  }));
  if(t>.38){
   const q=a<0?inhale:1-out;
   for(let j=0;j<3;j++)silk(k=>[20+81*k,20+8*j-19*k+9*sin(5*k+t*3+j)],1.65,max(0,1-q),1,j===1?light:ink);
  }
 }
 if(id>=focusStart){
  if(arena.compact){c.translate(-58,-57);c.scale(.52,.52)}
  fade(1-S((a-.32)/.41),()=>paintFocus(id-focusStart));
  c.restore();
  return;
 }
 function paintFocus(id){
  const gold='#ffdc89',steel='#19162e',jade='#89ffdf',metal=wash(-48,98,white,gold,'#c37c36',gold,white);
  const openArt=S((t-.09)/.48),close=S((a+.42)/.42),rise=S(t/duration);
  const X=108-57*close,focusY=-24+15*close;
  if(!front){
   fade(1-S(a/.43),()=>{
    const r=82-47*rise;
    ripple(0,48,r,1.7,ink);
    for(let j=0;j<11;j++){
     const k=(t*.61+j*.39)%1;
     spark((1-k)*r*cos(7*j),42-k*122,j,.78*sin(PI*k),light);
    }
   });
   return;
  }
  function jewel(x,y,r,col=ink){
   at(x,y,0,r/10,()=>{path('M0 -13L10 0L0 13L-10 0Z',col,light,1.6);path('M0 -10V7L-7 0Z',light)});
  }
  function thread(x,y,u,v,col=ink){
   silk(k=>[x+(u-x)*k,y+(v-y)*k],1.6,0,1,col);
  }
  at(X,focusY,0,openArt*(1-S((a-.06)/.41)),()=>{
   mist(0,0,96,ink+'72');
   if(id===0){
    pair(()=>{
     at(53-37*rise,0,.72*(1-rise),.88,()=>{
      path('M-5 -41L-11 -28L-5 -14V14L-11 28L-5 41H5L11 28L5 14V-14L11 -28L5 -41Z',metal,light,2);
      for(const s of [-1,1])at(0,30*s,s>0?0:PI,1,()=>{
       path('M-7 -4Q-34 6 0 34Q34 6 7 -4M0 -3V34',null,gold,5);
       path('M-6 -2Q-26 6 0 31Q26 6 6 -2',null,light,1.5);
      });
      jewel(0,0,9,deep);
     });
    });
    oval(0,0,13,13,deep,gold,3);spark(0,0,t,1.4+flash);
   }else if(id===1){
    for(let j=0;j<9;j++){
     const side=j%2?1:-1,r=(75-52*rise)*(1-j*.074);
     const flame=k=>[side*(r*(1-k)+15*sin(k*7+j+t*6)*sin(k*PI)),-61+98*k+12*cos(t*6+j)*k];
     brush(flame,12-j*.58,j<3?'#9f253c':j<6?'#ff6729':gold);
     brush(flame,3,light);
    }
    path('M0 42C-33 28 9 0 -6 -45Q28 5 12 20L21 12Q21 34 0 42',white,gold,2);
    for(let j=0;j<12;j++)spark((1-rise)*87*sin(j*4),-74+((j*29+t*138)%117),.2,.53,gold);
   }else if(id===2){
    const h=41-31*rise;
    c.save();c.scale(1,h/30);
    path('M-83 0Q0 -65 83 0Q0 65 -83 0',steel,ink,3);
    path('M-83 0Q0 -81 83 0Q0 -60 -83 0',light);
    c.restore();
    oval(0,0,h*.83,h,deep,light,2);oval(0,0,4,h*.86,white);
    pair(()=>{
     path('M18 -41L91 -28L68 -19L89 -22L61 -4L69 -18Z',deep,ink,2);
     thread(16,0,90+15*sin(t*6),0);
    });
    jewel(0,-47+18*rise,8);
   }else if(id===3){
    path('M-32 -61H32L30 58L0 47L-30 58Z',wash(-60,116,white,gold,'#ecab51'),light,2);
    path('M-26 45V-53H26V45',null,'#b77638',1.6);
    const strokes=[[-18,-40,18,-40],[0,-51,0,-23],[-19,-20,17,-30],[-15,-12,15,-12],[15,-12,-14,17],[-14,17,17,9],[0,-15,0,33],[0,33,-11,25]];
    for(let j=0;j<strokes.length;j++){
     const [x,y,u,v]=strokes[j],k=S((t-.47-j*.164)/.16);
     if(k)brush(m=>[x+(u-x)*m,y+(v-y)*m],3.4,'#b32312',0,k);
    }
    const [x,y,u,v]=strokes[min(7,max(0,Math.floor((t-.47)/.164)))],k=t<.47?0:t>=1.782?1:S((t-.47)/.164%1);
    at(x+(u-x)*k,y+(v-y)*k,.74,1,()=>{
     path('M-4 -22V-66H4V-22Z',steel,gold,2);path('M0 0Q-11 -10 -5 -23H5Q10 -12 0 0',white,steel,1.5);spark(0,0,0,1,'#f54925');
    });
   }else if(id===4){
    for(let j=0;j<6;j++){
     const k=S((t-.25-j*.199)/.44);
     at(0,0,j*PI/3+(1-rise)*.37,1,()=>at(0,-62+29*k,0,1,()=>{
      path('M-27 -14L0 -30L27 -14L12 16L0 23L-12 16Z',wash(-29,54,gold,deep,steel,ink),light,2);
      path('M-20 -11L0 3L20 -11M0 3V19',null,gold,2);
      jewel(0,-11,4);
     }));
    }
    jewel(0,0,11+3*flash,gold);
   }else if(id===5){
    for(const j of [-3,3,-2,2,-1,1,0])fade(j?.74:1,()=>at(0,32,j*.345*(1-close),1-abs(j)*.083,()=>{
     path('M0 -119L8 -91L5 -16H-5L-8 -91Z',wash(-110,97,white,ink,deep),light,2);
     path('M0 -116L4 -25L0 -18Z',white);
     path('M-21 -24L0 -15L21 -24L14 -11H-14Z',gold,light,1);
     path('M0 -14V12',null,gold,4);jewel(0,-14,6,deep);
    }));
    spark(0,-83,.05,2);
   }else if(id===6){
    for(let j=0;j<4;j++)at(0,0,PI*j/2+.78,1,()=>{
     const k=S((t-.26-j*.28)/.5);
     for(let m=0;m<6;m++)oval(32+m*9,(1-k)*20*sin(m*.61),7,m%2?2:4,steel,m%2?gold:light,2.4);
    });
    at(0,0,.78+1.56*(1-rise),1,()=>{
     path('M-22 -22H22V22H-22Z',deep,gold,3);path('M-16 -16H16V16H-16Z',steel,light,1.5);
     jewel(0,0,10);
    });
   }else if(id===7){
    for(let j=0;j<3;j++)fade(S((t-.2-j*.37)/.41),()=>{
     const y=-62+54*j;
     thread(-76,y,-22,y*.35,[jade,ink,gold][j]);thread(-22,y*.35,76-18*rise,0);
     spark(-76,y,t,1.2);
    });
    path('M-19 -59L23 -5L-17 45L-39 -6Z',ink+'64',light,2);
    path('M-19 -59L-5 -6L-17 45M-39 -6H23',null,white,2);
    spark(76-18*rise,0,t,2.6*rise);
   }else{
    pair(()=>at(5,16,.32+.81*(1-close),1,()=>{
     for(let j=0;j<7;j++)at(j*3,0,-j*.14,1-j*.049,()=>{
      path('M0 16Q-6 -5 0 -42L11 -85Q18 -56 12 -15Z',wash(-85,100,white,ink,deep),light,1.3);
      path('M0 12L10 -73',null,light,1);
     });
    }));
    for(let j=0;j<3;j++)silk(k=>[-78+156*k,21+j*8+6*sin(t*4+7*k+j)],3);
    spark(0,-24,t,1.7);
   }
  });
  if(a>=0){
   mist(51,-9,69*flash,light);
   fade(1-S(a/.47),()=>spark(51,-9,a*2,3+3*flash));
   spray(51,-9,65,14,a,gold);
  }
 }
 if(id>=echoStart){
  fade(1-S((a-.32)/.41),()=>paintEcho(id-echoStart));
  c.restore();
  return;
 }
 function paintEcho(id){
  const gold='#ffd887',dark='#17162c',jade='#95fff4',bronze=wash(-50,100,light,gold,'#af602f','#673631',gold);
  const u=S((t-.22)/.5),q=S((t-.73)/(duration-.73)),b=S((t-.16)/.38)*(1-S((a-.04)/.46));
  const x=121,y=-26,beat=exp(-abs(t-.57)*11)+flash;
  function wave(x,y,r,angle=0){
   at(x,y,angle,1,()=>{for(let j=0;j<3;j++){
    const z=r+j*9;
    silk(k=>[z*cos(k*2-1),z*sin(k*2-1)],2.2-j*.49);
   }});
  }
  function gem(x,y,r,col=ink){
   oval(x,y,r,r,col,light,1.5);oval(x-r*.3,y-r*.4,r*.31,r*.25,white);
  }
  if(!front){
   silk(k=>[16+99*k,-6-23*k-32*sin(PI*k)],3,max(0,u-S((.93-t)/.45)),u);
   return;
  }
  at(x,y,0,b,()=>{
   mist(0,0,89,ink+'81');
   if(id===0){
    wave(0,0,43+12*beat,PI);
    at(0,-46,.29*sin(11*t)*(.36+beat),1,()=>{
     oval(0,5,8,10,null,gold,4);
     gem(10*sin(t*11),76,7,gold);
     path('M-41 72Q-27 59 -26 36C-25 3 25 3 26 36Q27 59 41 72Q0 80 -41 72Z',bronze,light,2);
     path('M-25 35Q0 41 25 35M-31 60Q0 68 31 60M-35 67Q0 74 35 67',null,dark,2);
     path('M0 38L10 49L0 61L-10 49Z',deep,gold,2);gem(0,49,4);
    });
   }else if(id===1){
    const r=37+beat*5;
    oval(15,10,r,r,deep,gold,3);
    path('M-20 -29L18 -28L31 42L-4 42Z','#ae2819',gold,2);
    oval(-7,4,r,r,'#66182a',gold,4);
    for(let j=0;j<14;j++)gem(-7+32*cos(j*T/14),4+32*sin(j*T/14),2,gold);
    const mark='M-6 -19L9 -3L-6 22L-22 3L-6 -11L1 0L-7 9';
    path(mark,null,ink,4);
    pair(side=>at(17,4,-side*(.28+.41*abs(sin(t*19+side*.8))),1,()=>{
     path('M0 0L34 -58',null,gold,5);gem(0,0,9,'#f43c18');
    }));
    for(let j=0;j<3;j++)at(-49-10*j-beat*6,0,0,1,()=>path('M0 -21L-9 -4L-2 1L-10 18',null,j?ink:light,3));
   }else if(id===2){
    for(let j=2;j>=0;j--)fade(1-j*.35,()=>at(15*j-57*q,-13*j+18*sin(q*PI*2),-.32+j*.24,1-j*.16,()=>{
     pair(()=>{c.save();c.scale(.67+.31*cos(t*18-j),1);
      path('M0 0Q19 -35 62 -43Q59 -6 29 1Q48 19 29 43Q13 13 0 8Z',wash(-43,86,light,deep,ink),light,2);
      path('M3 3L54 -35M6 6L29 25M4 -6Q4 -24 16 -24',null,ink,2);
      gem(33,-15,5,deep);c.restore()});
     oval(0,0,3,17,white);
    }));
   }else if(id===3){
    at(0,0,5*t-11*q,1,()=>{
     oval(0,0,39,39,deep,light,2);
     path('M0 -39A39 39 0 0 1 0 39A19.5 19.5 0 0 1 0 0A19.5 19.5 0 0 0 0 -39',light);
     gem(0,-19,6,light);gem(0,19,6,deep);
     for(let j=0;j<8;j++)at(0,0,j*PI/4,1,()=>path('M-11 -45H11M-11 -51H-2M2 -51H11',null,gold,3));
    });
    for(let j=0;j<2;j++)silk(k=>[66*cos(PI*(k+j)+t),59*sin(PI*(k+j)+t)],3,0,.81,j?jade:ink);
   }else if(id===4){
    path('M-53 49L-45 -56H45L53 49M-62 -56H62M-22 -56L-16 -26M22 -56L16 -26',null,gold,4);
    at(0,0,.1*sin(t*19),1,()=>{
     oval(0,0,41,41,bronze,light,2);
     for(let j=0;j<4;j++)oval(0,0,15+j*6+beat*4,15+j*6+beat*4,null,j%2?dark:light,2);
     gem(0,0,14,deep);
    });
    for(let j=0;j<3;j++)fade(1-((t+j/3)%1),()=>oval(0,0,42+22*((t+j/3)%1),42+22*((t+j/3)%1),null,gold,2));
    at(35-31*beat,10,.63,1,()=>{path('M0 0L60 0',null,gold,6);gem(0,0,11,'#ad3424')});
   }else if(id===5){
    at(0,0,-.34,1,()=>{
     path('M-77 -17Q-52 -31 -33 -19H46L59 -27L79 -16V16L59 27L46 19H-33Q-52 31 -77 17Z',deep,gold,2);
     for(let j=-2;j<=2;j++)silk(k=>[141*k-70,j*6+sin(PI*k)*sin(t*27+j)*9],1.3);
     const z=43-90*q;
     path('M'+z+' 24l-6 -57l6 -36l6 36Z',light,ink,2);
     path('M'+(z-14)+' 22h28m-14 0v23',null,gold,4);
     spark(z,2,.1,2.2);
    });
   }else if(id===6){
    path('M-66 -51Q0 -34 66 -51',null,gold,4);
    for(let j=-2;j<=2;j++)at(j*26,-44,.21*sin(11*t+j),1,()=>{
     const n=8-abs(j)*2;
     for(let k=0;k<n;k++)oval(0,7*k,3,6,null,k%2?light:gold,2);
     const m=n*7+8;
     oval(0,m,12,12,deep,jade,3);oval(0,m,5,5,null,light,2);
     path('M-3 0v18M3 0v18',null,ink,2);
     spark(0,m,0,2*exp(-abs(j-2+4*q)*2));
    });
   }else if(id===7){
    path('M-28 23C-63 -20 -14 -61 24 -37Q62 -16 31 27L55 53L8 36L-19 39Z',wash(-43,96,light,ink,deep),gold,2);
    const spiral=k=>[39*k*cos(k*14),-5+39*k*sin(k*14)];
    silk(spiral,5,0,1,deep);
    for(let j=0;j<5;j++)spark(...spiral((1-q+j*.07)%1),t,1.8-j*.22);
    for(let j=0;j<7;j++)spark(-51+7*cos(j+t*6),j*12-45,.3*t,.6+.4*sin(t*12-j));
   }else{
    for(let j=1;j<=3;j++)ripple(0,30,21*j*(1.27-q*.6),1.6,jade);
    for(let j=-3;j<=3;j++)at(0,26,j*(.51-.26*q),1,()=>{
     path('M0 0Q-29 -25 0 -61Q29 -25 0 0',wash(-61,61,light,ink,deep),light,1.3);
     path('M0 -6V-46',null,light,1);
    });
    gem(0,-59+24*cos((t-.51)*T/1.38),8,jade);
    for(let j=0;j<10;j++)oval(56*sin(j*17),-84+(j*43+t*136)%101,1,5,light);
   }
  });
  if(t>.73&&a<.4){
   const flow=k=>[x-111*k+([0,0,17,12,0,0,0,25,0][id])*sin(T*k),y+18*k+[43,18,-28,44,-19,9,42,-34,30][id]*sin(PI*k)+[0,8,12,0,0,9,4,12,0][id]*sin(k*T*2)];
   silk(flow,4,max(0,q-.55),q);
   at(...flow(q),0,1-S(a/.31),()=>{mist(0,0,32,ink);spark(0,0,t,1.9)});
  }
  if(a>=0){
   spray(0,-4,62,13,a,gold);
   fade(1-S(a/.71),()=>at(0,-73-17*S(a/.6),0,.85+flash*.26,()=>{
    path('M-25 -13H25L32 0L25 13H-25L-32 0Z',deep,gold,1.4);
    c.fillStyle=light;c.font='bold 16px serif';c.textAlign='center';c.fillText('冷卻−1',0,6);
   }));
  }
 }
 if(id>=pursuitStart){
  fade(1-S((a-.32)/.41),()=>paintPursuit(id-pursuitStart));
  c.restore();
  return;
 }
 function paintPursuit(id){
  const victory=.27;
  const gold='#ffde8a',steel='#16192a',vermilion='#c42c25',metal=wash(-44,86,light,ink,deep,steel,ink);
  const X=-D,H=-Y-8,cast=S((t-.98)/.32),p=S((a+.61)/.61),exit=S((a-.09)/.37);
  const x=49+(X-49)*p;
  function rim(d,w=2,col=light){path(d,null,steel,w+2);path(d,null,col,w)}
  function crest(){
   mist(0,0,28,ink+'95');
   path('M-16 -18H16V8L0 21L-16 8Z',deep,gold,1.7);
   path([
    'M-9 -8L-6 -2L0 -7L6 -2L9 -8L8 4L0 10L-8 4ZM-4 1H4',
    'M-12 -9Q-10 3 0 -1Q10 3 12 -9L7 4L0 11L-7 4Z',
    'M-12 -8L0 0L12 -8L6 3L0 10L-6 3Z',
    'M-8 -10H8V7H-8ZM-4 -4H4M0 -7V4',
    'M-9 0A9 9 0 1 0 9 0A9 9 0 1 0 -9 0M-9 0H9M0 -9V9',
    'M-9 8L0 -7L10 -10L6 -1ZM-8 0L-1 8',
    'M-10 6L1 -6L11 -8L7 2L-10 6ZM0 -6L5 3',
    'M0 -12L3 -2L11 0L3 3L0 10L-3 3L-11 0L-3 -2Z',
    'M-10 5Q-5 -12 8 -5Q-3 -3 8 3M-8 9H7'
   ][id],null,light,1.9);
  }
  if(front){
   if(t>=victory&&arena.ready){
    const q=S((t-victory)/.52);
    at(25*(1-q)+86*q,-18*(1-q)-94*q-21*sin(PI*q),-.24*(1-q),(.79+.34*sin(PI*q))*(1-p*.46),crest);
   }
   if(a>=0){
    mist(X,H,71*flash,ink);spark(X,H,.31,2.4*flash);spray(X,H,72,13,a+.01,light);
   }
  }
  if(arena.hold)return;
  fade(1-exit,()=>{
   if(!front)mist(28,-6,84,ink+'66');
   if(id===0&&front){
    at(x-14,H-32*sin(PI*p),-.11+.25*p,cast,()=>{
     for(let j=0;j<12;j++)at(0,0,T*j/12,.94,()=>{
      path('M-15 -24Q-19 -46 9 -56Q2 -46 15 -24Z',metal,gold,1.6);
     });
     path('M0 -37L32 -23L34 7L18 33L0 42L-18 33L-34 7L-32 -23Z',wash(-37,81,light,ink,deep),gold,2);
     pair(()=>{
      path('M-30 -19Q-5 -15 -5 0Q-26 0 -30 -19Z',steel,light);
      oval(-15,-8,4,4,light);
      path('M-27 7L-18 28L-12 9Z',white,gold);
      rim('M-4 8L-18 11L-37 6M-14 14L-39 18',1.2,gold);
     });
     path('M-10 1L0 12L10 1Z',steel,gold,2);
     path('M-12 25Q0 14 12 25L0 35Z',vermilion,light);
    });
   }else if(id===1){
    if(!front){
     for(let j=0;j<7;j++){
      const k=S((p-j*.13)*5);
      at(18+j*30,46,0,k,()=>{
       path('M-19 0L-8 -22L-3 -7L10 -17L18 0Z',deep,ink,1.4);
       spark(0,-18,.2,.97,ink);
      });
     }
    }else at(x-20,-10+4*sin(35*t),-.1,cast,()=>{
     for(const dir of [-1,1]){
      c.save();c.scale(1,dir);
      path('M-35 0Q-18 -23 6 -29Q36 -28 57 -64Q55 -20 34 -9L4 0Z',wash(-60,60,white,ink,vermilion),gold,2);
      path('M-5 -17L-28 -46L17 -24L41 0H-12Z',deep,ink,2);
      path('M0 -18L19 -10L6 -10Z',light);
      silk(u=>[-20-85*u,-14-8*sin(PI*u)],4,0,p);
      c.restore();
     }
     oval(35,0,12,16,steel,gold,2);
    });
   }else if(id===2&&front){
    for(let j=-1;j<=1;j++){
     const q=S((a+.66-j*.095)/.66),flight=u=>[30+(X-30)*u,H+38*j-42*sin(PI*u+j*.91)];
     silk(flight,2,max(0,q-.37),q);
     at(...flight(q),.47*cos(PI*q+j),cast*.84,()=>{
      for(const dir of [-1,1]){
       c.save();c.scale(1,dir*(.79+.24*sin(27*t+j)));
       path('M5 0L-12 -23L-52 -31L-35 -20L-43 -18L-25 -10L-29 -6L-10 2Z',deep,ink,2);
       c.restore();
      }
      path('M-42 9L-14 -6L8 -7L18 -15L32 -5L14 -3L-2 8L-24 4Z',steel,light,1.6);
      oval(17,-9,2,2,'#ff6681');
     });
    }
   }else if(id===3&&front){
    fade(1-S((a+.22)/.35),()=>at(92,-10,-.13,cast,()=>{
     const w=44*cast;
     c.fillStyle=wash(-47,94,gold,light,gold);c.fillRect(-w,-47,2*w,94);
     pair(()=>at(w,0,0,1,()=>path('M-5 -56H5V56H-5Z',deep,gold,2)));
     for(let j=0;j<3;j++){
      path('M-30 '+(-33+j*12)+'h56',null,steel,2.6);
      path('M-29 '+(-28+j*12)+'h38',null,vermilion);
     }
     path('M-27 6H-1V32H-27ZM-23 14H-6M-13 10V28',null,vermilion,3);
    }));
    at(81+(X-81)*p,8-87*sin(PI*p)-p*19,.17-.32*p,S((a+.66)/.23),()=>{
     path('M-32 -31H32V31H-32Z',vermilion,gold,3);
     rim('M-24 -23H24V22H-24ZM-17 -10L0 -18L17 -10M-13 -3H13M0 -3V15M-8 5L8 11',2.8,gold);
    });
   }else if(id===4&&front){
    at(x-6,-1-7*abs(sin(PI*p*3)),t*4+6*p,cast,()=>{
     oval(0,0,47,47,metal,gold,3);
     oval(0,0,36,36,deep,light,2);
     for(let j=0;j<8;j++)at(0,0,j*PI/4,1,()=>{
      path('M-4 -9L-7 -34H7L4 -9Z',ink,gold);
      path('M-9 -46L0 -58L9 -46Z',metal,light);
     });
     oval(0,0,12,12,steel,gold,3);spark(0,0,.6,1.1);
    });
    for(let j=0;j<9;j++){
     const v=(t*3+j*.12)%1;
     at(x-15-79*v,43-24*sin(v*PI),v*7,cast*(1-v),()=>path('M-8 4L-3 -7L8 -4L4 5Z',deep,ink));
    }
   }else if(id===5){
    const lift=18*sin(PI*S((a+.64)/1.23));
    if(!front){
     const dx=pursuitStep(id,a);
     silk(u=>[-99+(dx+100)*u,48-lift*u+3*sin(7*u)],5,0,cast);
     at(dx,54-lift,-.09,cast,()=>{
      path('M-58 -7H49L91 0L49 7H-58Z',metal,light,2);
      path('M-58 0H85L42 6H-58Z',white);
      rim('M-64 -18L-56 0L-64 18M-56 0H-93',4,gold);
     });
    }else{
     for(let j=0;j<3;j++)silk(u=>[111+136*u+31*sin(PI*u)-8*j,38-125*u*u+j*7],6-1.6*j,max(0,p-.74),p,j===1?gold:ink);
    }
   }else if(id===6&&front){
    const n=Math.floor((x-31)/13);
    for(let j=0;j<n;j++){
     const u=j/n;
     oval(49+j*13,5-14*u+29*(1-p)*sin(PI*u),10,j%2?4:7,null,steel,6);
     oval(49+j*13,5-14*u+29*(1-p)*sin(PI*u),10,j%2?4:7,null,j%2?light:ink,2.8);
    }
    at(x,H,-.11,cast,()=>{
     path('M-66 -7H-12V7H-66Z',deep,gold,2);
     path('M-38 -29L35 0L-38 29L-23 0Z',metal,light,2);
     path('M-38 -29L35 0L-23 0Z',ink,white);
     rim('M-46 -11L-56 -36M-46 11L-56 36',3,'#ff5935');
     spark(29,0,.2,1.17);
    });
   }else if(id===7){
    if(!front)at(81,-6,0,cast,()=>{
     oval(0,0,46,46,deep,gold,2);
     oval(0,0,33,33,null,ink,2);
     for(let j=0;j<16;j++)at(0,0,j*PI/8,1,()=>path('M0 -44V-36',null,j%2?light:gold,2));
     at(0,0,7*(1-S((t-1)/.48)),1,()=>{
      path('M-35 0L0 -7L40 0L0 7Z',ink,light,1.3);
      path('M0 -7L40 0L0 7Z',gold);
     });
     oval(0,0,6,6,steel,light,1.5);
    });
    else{
     const arc=u=>[92+(X-92)*u,-9-91*sin(PI*u)];
     silk(arc,4,max(0,p-.65),p);
     at(...arc(p),t*3,S((a+.71)/.2),()=>{
      mist(0,0,40,ink);
      for(let j=0;j<4;j++)at(0,0,j*PI/2,1,()=>path('M-9 -8L0 -34L9 -8L0 0Z',gold,light,2));
      spark(0,0,0,1.1);
     });
    }
   }else if(id===8){
    if(!front){
     for(let j=0;j<4;j++){
      const edge=u=>[-58+(x+58)*u,40-15*j+8*sin(13*u+t*6+j)-38*u*u];
      silk(edge,5,0,cast,j%2?ink:light);
     }
    }else at(x-11,39,0,cast,()=>{
     path('M-78 4Q-48 -11 -37 -61C-19 -132 68 -92 35 -50Q42 -83 17 -67Q-4 -56 41 3Z',wash(-92,96,white,ink,deep),light,2);
     path('M-68 1Q-29 -14 -22 -63Q-9 -97 26 -81M-34 1Q-7 -13 -12 -45',null,ink,3);
     for(let j=0;j<8;j++)oval(36+4*j,-59+4*j+8*sin(t*12-j),2.5,4,white);
    });
   }
  });
 }
 if(id>=survivalStart){
  paintSurvival(id-survivalStart);
  c.restore();
  return;
 }
 function paintSurvival(id){
  const gold='#ffdf8b',steel='#141d32',cyan='#94faff',age=t-.48,spent=arena.spent;
  const awake=S(age/.33),full=S((a+.41)/.46),burst=exp(-abs(age)*13),still=S((a-.26)/.46);
  const metal=wash(-57,114,light,ink,deep,steel,gold);
  function fire(x,y,k){
   at(x,y,.08*sin(t*19+x),k,()=>{
    mist(0,-14,28,ink+'ae');
    path('M0 2Q-16 -6 -9 -19L-6 -11Q1 -21 -4 -36Q9 -28 8 -12L12 -17Q17 -1 0 2Z',wash(-36,38,white,ink,'#ec6029'),gold,1.2);
    path('M0 0Q-6 -5 1 -18Q8 -3 0 0',white);
   });
  }
  function gild(d,w=2){path(d,null,deep,w+3);path(d,null,gold,w)}
  if(front){
   if(spent<0)at(108,-61,0,.83,()=>{
    mist(0,0,24,cyan+'a3');
    path('M-15 -11L0 -17L15 -11V2L0 18L-15 2Z',steel,cyan,2);
    path([
     'M-7 -6H7V5H-7ZM0 -11V10',
     'M-10 -9L-6 3L0 7L6 3L10 -9L0 -1Z',
     'M0 8V-7M0 -3Q-15 -15 -7 2L0 6L7 2Q15 -15 0 -3Z',
     'M-9 -2L-2 -9L5 -5L0 0L-9 -2M0 0L6 2L5 7L0 9',
     'M-7 7V-6L0 -11L7 -6V7ZM-3 -4L2 0L-2 4',
     'M-8 2L0 -10L8 2H-8M0 0V10',
     'M-6 -1V-7Q0 -14 6 -7V-1M-9 -1H9V7H-9Z',
     'M-10 0L0 -10L10 0L0 10ZM-7 0H7M0 -7V7',
     'M0 9Q-22 -15 0 0Q22 -15 0 9Z'
    ][id],null,ink,2.4);
   });
   if(spent>=0&&spent<.5){
    spray(60,-6,52,13,spent,cyan);
    for(let j=-2;j<=2;j++)at(61+81*spent,19*j+52*spent,spent*11+j,1-S(spent/.38),()=>path('M-7 -8L7 0L0 13Z',cyan,white));
   }
  }
  if(arena.hold)return;
  if(!front){
   mist(0,-6,102,ink+'65');mist(0,-8,92*burst,white);
   if(spent<0)ripple(0,48,65*awake,1.5,cyan);
  }
  fade(1-still,()=>{
   if(id===0){
    if(!front)at(0,-16,0,awake,()=>{
     path('M-39 -60C-88 -38 -88 39 -39 59H39C88 39 88 -38 39 -60Z',wash(-60,120,gold,deep,ink+'64'),gold,2);
     pair(()=>{
      path('M-27 -60C-59 -22 -59 22 -27 60M-44 -52Q-61 0 -44 52',null,light,2);
      gild('M-38 56V78M-44 75H-32',3);
     });
     gild('M-45 -65H45M-45 63H45',5);
    });
    else{
     fire(41,22,.18+1.16*full);
     at(43,26,0,awake,()=>{
      path('M-24 -4H24Q0 23 -24 -4Z',metal,gold,2);gild('M0 8V20M-14 20H14',3);
     });
    }
   }else if(id===1&&!front){
    at(4,26-38*full,0,.9*awake,()=>{
     path('M-70 39L-49 -30L-23 -39L0 -28L23 -39L49 -30L70 39L0 61Z',wash(-40,100,ink,deep,ink+'35'),ink,2);
     pair(()=>{
      path('M0 -12L-28 -40L-41 -70L-16 -57L0 -76Z',metal,gold,2);
      path('M-23 -48L-6 -40L-14 -50Z',white);
      at(-68,-9,-.09-.23*full,1,()=>{
       gild('M0 52V-64',4);
       path('M-1 -56L-25 -63Q-10 -43 -29 -21L0 -30L19 -20Q9 -39 21 -61Z',metal,light,1.8);
      });
     });
    });
   }else if(id===2){
    if(!front)pair(()=>{
     for(let j=0;j<2;j++)at(-12,-20,.62-j*1.03-.16*full+.05*sin(42*t),awake*(.23+.77*full),()=>{
      path('M0 0C-94 -65 -136 15 -69 16Q-25 16 0 0Z',wash(-25,42,ink,deep+'97',gold),gold,2);
      path('M-6 0L-91 -7M-22 0L-41 -18M-37 -3L-69 13M-54 -4L-78 -17',null,light,1);
     });
    });
    else pair(()=>at(-15-39*full,18,-.64*full,1-full*.45,()=>{
     path('M0 -47Q-48 -16 -8 33L2 18L-5 6L2 -7L-6 -21Z',deep,ink,2);
     path('M-22 0L-6 6M-17 15L-4 18',null,gold);
    }));
   }else if(id===3){
    const lamps=[[-81,19],[-89,-28],[-54,-64],[-37,-31],[10,-58],[52,-66],[80,-21]];
    for(let j=0;j<7;j++){
     const [x,y]=lamps[j],k=S((t-.49-j*.18)/.18);
     if(!front&&j>0){
      const [u,v]=lamps[j-1];silk(s=>[u+(x-u)*s,v+(y-v)*s],1.6,0,k,gold);
     }
     if(front)at(x,y,0,.85,()=>{
      path('M-15 0H15L6 8H-6Z',metal,gold,2);fire(0,-1,.69*k);
     });
    }
    if(front&&full>.8)silk(u=>[80-63*u,-21+23*sin(PI*u)],2,0,S(a/.32));
   }else if(id===4&&!front){
    at(17,55*(1-awake),-.23*(1-full),awake,()=>{
     path('M-65 42V-63L0 -93L65 -63V42Z',wash(-93,136,light,'#8c7763',steel),gold,2);
     gild('M-55 32V-57L0 -81L55 -57V32M-78 43H78',4);
     for(const n of [-1,1]){
      const crack=u=>[n*(42+12*sin(17*u)),35-92*u];
      brush(crack,4,steel);silk(crack,2.7,0,full,gold);
     }
     path('M-18 -59V-38H18V-59M0 -70V-38',null,gold,4);
    });
    spray(0,25,97,18,a+.09,gold);
   }else if(id===5&&!front){
    at(58,37,-.08,awake,()=>{
     path('M0 5L-8 -32V-87H8V-32Z',wash(-87,91,light,ink,deep),light,2);
     gild('M-22 -96L0 -86L22 -96M0 -86V-119',4);
     path('M-44 17L-27 -13L-7 -6L5 -17L26 -9L46 17Z',deep,ink,2);
    });
    at(-43,47,0,.92*awake,()=>{
     const trunk=u=>[15*sin(8*u)-10*u,-122*u];
     brush(trunk,8,'#733421');silk(trunk,1.9,0,1,gold);
     for(let j=0;j<4;j++){
      const [x,y]=trunk(.43+.185*j);
      at(x,y,-.18,S((t-.68-j*.18)/.26),()=>{
       const n=j===0||j===3?-1:1;
       gild('M0 0l'+n*32+' -9',2);
       for(let m=0;m<3;m++)at(n*(10+m*10),-11-m*3,.13,.89-m*.14,()=>{
        path('M-26 0Q-25 -13 -12 -9Q-5 -23 9 -12Q21 -14 26 0Z',wash(-16,16,ink,'#18605a',deep),light,1.2);
       });
      });
     }
    });
   }else if(id===6&&front){
    pair(()=>{
     for(let j=0;j<7;j++){
      const x=-98+j*13;
      const y=4+31*sin(j*.265)+22*(1-full)*j/6;
      at(x,y,.43-j*.072,awake,()=>{
       oval(0,0,10,j%2?4:7,null,steel,6);
       oval(0,0,10,j%2?4:7,null,j%2?gold:ink,3);
      });
     }
    });
    at(0,34,0,full,()=>{
     gild('M-17 -6V-17Q0 -42 17 -17V-6',5);
     path('M-33 -8Q-47 3 -29 9L-16 11L0 24L16 11L29 9Q47 3 33 -8Z',metal,gold,2);
     path('M-22 2H22M0 -4V14M-9 9L9 -4',null,light,2);
     spark(0,3,.12,flash*2);
    });
   }else if(id===7){
    for(let j=0;j<3;j++){
     const align=S((t-.55-j*.23)/.49);
     const r=j*PI/3+2*(1-align)+.09*sin(t*4);
     at(0,-14,r,.93*awake,()=>{
      const arc=u=>[86*cos(PI*(u+(front?0:1))),26*sin(PI*(u+(front?0:1)))];
      silk(arc,1.8,0,1,j===1?gold:ink);
      const v=(.67*t+j*.31)%1;
      spark(...arc(v),0,.84);
     });
    }
    if(front)at(58*(1-full),-34+29*full,0,awake,()=>{
     mist(0,0,31,ink);path('M0 -18L11 0L0 18L-11 0Z',deep,light,2);
     spark(0,0,0,1.3);
    });
   }else if(id===8){
    if(!front)pair(()=>{
     for(let j=0;j<8;j++){
      at(-12,28-j*5,.84+.06*j-full*(1.21-.096*j),awake*(.82+.016*j),()=>{
       path('M0 0C-33 12 -75 0 -99 -41Q-69 -27 -54 -31L-62 -25Q-23 -29 0 0Z',wash(-42,50,white,ink,deep),light,1.3);
       path('M-4 -2Q-58 -11 -92 -36',null,white,1.2);
      });
     }
    });
    else pair(()=>at(-38+20*full,41,.07-.68*full,awake*(1-.54*full),()=>{
     path('M0 0Q-64 -70 19 -131Q-14 -75 30 -8Z',wash(-131,131,light,ink,deep),light,2);
     path('M0 0Q-41 -67 15 -124M-16 -73L0 -92M-14 -53L1 -71',null,white,2);
    }));
   }
  });
 }
 if(id>=desperateStart){
  paintDesperate(id-desperateStart);
  c.restore();
  return;
 }
 function paintDesperate(id){
  const red='#ff364e',wine='#750f29',gold='#ffda8a',steel='#151328';
  const X=-D,H=-Y-9,rise=S((t-.44)/.36),strike=S((a+.46)/.46),end=S((a-.18)/.47);
  const metal=wash(-39,78,light,ink,deep,steel,ink);
  if(front&&arena.danger)at(88,-99,0,.86+.06*sin(13*t),()=>{
   mist(0,0,30,red+'af');
   path('M0 -19L16 -4L9 13L0 18L-9 13L-16 -4Z',wine,ink,1.7);
   path([
    'M0 -12L6 -4L0 10L-6 -4ZM-9 2H9',
    'M5 -10A10 10 0 1 0 6 9L-3 2Z',
    'M0 10L-10 -4L-4 0L0 -11L4 0L10 -4Z',
    'M-8 -5L5 -11L0 -1H7L-6 11L-1 3H-7Z',
    'M-8 -5H8V4L4 10H-4L-8 4ZM-3 -5V1M3 -5V1',
    'M-5 6L0 -2L-3 -3L8 -10L4 1L2 0L-5 6M-8 3L-2 9',
    'M-9 -4L-4 -9L0 -5L-4 -1ZM0 5L4 1L9 5L4 10Z',
    'M0 -12L3 -3L11 0L3 3L0 12L-3 3L-11 0L-3 -3Z',
    'M-10 -7L0 0L10 -7L5 4L0 10L-5 4Z'
   ][id],null,light,2.1);
  });
  if(arena.hold)return;
  function steelEdge(d,w=2){path(d,null,wine,w+3);path(d,null,light,w)}
  function thunder(x,y,r,h,w){
   const pts=Array.from({length:11},(_,j)=>[x+(j===0||j===10?0:sin(j*45+Math.floor(t*22))*r),y+h*j*.1]);
   const arc=u=>{
    const j=min(9,Math.floor(10*u)),f=10*u-j;
    return [pts[j][0]*(1-f)+pts[j+1][0]*f,y+h*u];
   };
   silk(arc,w,0,1,red);
  }
  fade(1-end,()=>{
   if(!front){
    mist(0,-6,92,red+'9b');
    mist(X,H,76*flash,ink);
   }
   if(id===0){
    if(!front)for(let j=0;j<8;j++){
     const b=T*j/8,split=S((t-.55)/.47);
     at(53*cos(b)+65*split,54*sin(b)-11-42*split*sin(b*3),b+4*split,(1-strike)*rise,()=>{
      path('M-20 0L-9 -18L14 -23L18 0L8 20L-14 18Z',metal,gold,2);
      path('M-4 -12L6 0L-4 12',null,light,2);
     });
    }
    else at(86+(X-110)*strike,-20+10*strike,-.14,S((t-.84)/.35),()=>{
     path('M-61 -5H61V5H-61Z',deep,gold,3);
     pair(()=>{
      path('M0 0L-34 -8L-56 0L-34 8Z',gold,light,2);
      path('M-7 -6Q-22 -46 -56 0Q-21 -25 -7 -6M-7 6Q-22 46 -56 0Q-21 25 -7 6',metal,gold,3);
      oval(-9,0,5,16,ink,white);
     });
     spark(0,0,.18,1.5);
    });
   }else if(id===1){
    if(!front)at(75,-22,0,rise,()=>{
     mist(0,0,90,red);
     oval(0,0,58,58,wash(-58,116,'#ffae78',red,wine),gold,2);
     path('M-51 -11Q-24 38 42 29Q-17 54 -51 -11Z',wine);
    });
    if(front)at(69+strike*122,-4-19*sin(PI*strike),-.83+2.04*strike,.9*rise,()=>{
     path('M-4 -72H4V53H-4Z',steel,gold,2);
     path('M-21 -67L-51 -80Q-36 -54 -52 -27L-15 -39L31 -34L52 -16Q72 -54 42 -78L24 -62Z',metal,light,2);
     path('M-51 -80Q-36 -54 -52 -27M52 -16Q72 -54 42 -78',null,red,6);
     silk(u=>[82*sin(PI*u),-80+128*u],5,0,strike,ink);
    });
   }else if(id===2){
    if(!front){
     for(let j=0;j<11;j++)mist(16+34*cos(j*7+t),3-7*j,24+8*sin(j+t),deep+'d8');
     silk(u=>[39+(X-39)*u,-12-49*sin(PI*u)],3,0,S((t-.6)/.53));
    }else for(let j=0;j<6;j++)at(X,H,T*j/6+.54*strike,S((t-.72)/.34),()=>{
     const q=S((a+.46-.023*j)/.43);
     at(0,-63+51*q,0,1,()=>{
      path('M0 14L-12 -20L0 -45L12 -20Z',wash(-46,60,steel,ink,light),light,1.5);
      path('M0 9V-39',null,red,2);spark(0,-41,.4,.67);
     });
    });
   }else if(id===3&&front){
    at(98,-16,0,rise,()=>{
     const strokes=['M-31 -35H31','M0 -50V-12','M-32 -12L0 -26L32 -12','M-29 0H27L-13 25','M-19 19L23 16L-3 44','M-25 46Q-12 34 20 45'];
     for(let j=0;j<6;j++)if(t>.46+.119*j)steelEdge(strokes[j],3);
     if(t>1.14)path('M0 -69L50 -38V40L0 64L-50 40V-38Z',null,red,3);
    });
    if(a>-.42){
     silk(u=>[124+(X-124)*u,-63-31*sin(PI*u)],3,0,S((a+.42)/.29),red);
     thunder(X,-123,22,116*strike,5);
     if(a>-.14)for(const j of [-1,1])thunder(X+36*j,-73,14,101,2.4);
    }
   }else if(id===4){
    if(!front)for(let j=0;j<9;j++){
     const q=S((a+.69-.056*j)/.19);
     at(32+(X-37)*j/8,40,0,q,()=>{
      path('M-17 5L-10 -21L-2 -12L11 -27L19 4Z',metal,ink,1.8);
      path('M-8 -16L0 0L10 -17',null,red,2);
     });
    }
    else at(X-28,48-81*strike,-.2,strike,()=>{
     path('M-23 70L-20 43L-36 25L-33 -10H33V26L20 39L23 70Z',metal,gold,2);
     for(let j=0;j<4;j++)at(-26+17*j,-12+abs(j-1)*4,0,1,()=>{
      path('M-8 14V-17L-3 -23H3L8 -17V13Z',metal,light,1.6);
      path('M-6 -6L4 -12',null,red,2);
     });
     path('M-29 18L-4 6L25 8L12 21L-10 29Z',metal,gold,2);
     spray(0,0,83,18,a+.12,ink);
    });
   }else if(id===5&&front){
    at(66+103*strike,-11,-.8+1.18*strike,rise,()=>{
     path('M-64 -4H-19V4H-64ZM-30 -25L-12 0L-30 25L-23 0Z',deep,gold,3);
     for(let j=0;j<4;j++){
      const off=1-S((t-.69-.115*j)/.24);
      at(-17+j*29+off*(12+5*j),off*(j%2?37:-39),off*(j%2?1:-1),1,()=>{
       path(j===3?'M0 -9L42 0L0 9L6 0Z':'M0 -9H29L35 0L29 9H0L6 0Z',metal,light,1.5);
       path('M0 -9L6 0L0 9',null,red,2.2);
      });
     }
     if(a>-.39)for(let j=0;j<2;j++)silk(u=>[102*sin(PI*u),-100+166*u+j*8],j?2:5,0,strike,j?red:ink);
    });
   }else if(id===6){
    const split=S((t-1.05)/.21);
    if(!front)for(let dir of [-1,1])for(let j=0;j<12;j++){
     at(-65+12*j,dir*(-38+6*j)-5,dir*.47,1-split,()=>oval(0,0,10,j%2?4:7,null,ink,3));
    }
    if(front)for(let j=-3;j<=3;j++){
     const q=S((a+.46-j*.026)/.46),x=27+q*(X-20),y=-9+j*16*(.52+sin(q*PI)*.65+.17*q);
     if(split>0)at(x,y,.24*j,split,()=>{
      silk(u=>[-47+42*u,0],2.8,0,1,red);
      oval(0,0,16,7,null,steel,6);oval(0,0,16,7,null,ink,3);
      path('M11 -5L27 0L11 5',light,gold);spark(14,0,0,.53);
     });
    }
   }else if(id===7){
    if(!front){
     for(let j=0;j<16;j++){
      const b=j*2.4+t*2,r=(62+19*sin(j*7))*(1-strike);
      spark(X+r*cos(b),H+r*sin(b),b,.76,ink);
     }
    }else at(X,H,0,rise,()=>{
     const pop=S(a/.29),r=33-28*strike+38*pop;
     mist(0,0,r*1.8,red);
     oval(0,0,r,r,a<0?steel+'b9':wine+'be',ink,2);
     for(let j=0;j<12;j++)at(0,0,j*PI/6+.7*t,1,()=>{
      if(a<0)silk(u=>[26*sin(PI*u),-r-u*43],1.8);
      else silk(u=>[0,-(j%2?65:83)*pop*u],j%2?3:6,0,1,j%2?ink:red);
     });
     if(a>=0)spark(0,0,.16,5*flash);
    });
   }else if(id===8){
    if(!front)pair(()=>{
     for(let j=0;j<6;j++)at(-17,13,.2+j*.25,rise*(1-strike),()=>{
      path('M0 0Q-21 -49 -83 5Q-43 3 0 0Z',wash(-21,31,white,red,wine),light);
     });
    });
    else{
     const arc=u=>[48+(X-48)*u,-77+67*u*u];
     if(strike>0)silk(arc,6,0,strike,red);
     at(...arc(strike),.97*strike,S((t-.73)/.45),()=>{
      pair(()=>{
       path('M0 0Q-37 -54 -63 -30L-44 -21L-57 -16L-16 12Z',wash(-43,55,wine,red,gold),light,1.5);
       path('M-50 -28L-10 3L-36 -15',null,light,2);
      });
      path('M-8 -10L-21 -38L0 -27L16 -41L9 -6L14 8L0 35L-13 7Z',gold,red,2);
      path('M-8 1L0 12L8 1',steel);spark(0,20,0,.76);
     });
    }
   }
   if(front&&id!==7) {mist(X,H,48*flash,red);spark(X,H,.23,2.6*flash)}
  });
 }
 if(id>=counterStart){
  paintCounter(id-counterStart);
  c.restore();
  return;
 }
 function paintCounter(id){
  const guard=t-counterGuards[id],release=arena.charged?-.5:Math.max(0,a+.44),k=S(release/.44),caught=S(guard/.16);
  const X=-D,H=-Y-8,Y0=-10,gold='#ffdb86',steel='#17192b',force=exp(-abs(guard)*14);
  const metal=wash(-48,96,light,ink,deep,steel,ink),wall=72-8*force;
  const x=wall+(X-wall)*k,y=Y0+(H-Y0)*k;
  function shot(u){return [X+(wall-X)*u,H+(Y0-H)*u-18*sin(PI*u)]}
  function crescent(r,col){
   at(0,0,0,r/50,()=>path('M0 -50A50 50 0 1 0 0 50Q-54 0 0 -50Z',col,light,1.7));
  }
  function rod(d,w,col=ink){
   path(d,null,deep,w+3);path(d,null,col,w);path(d,null,light,w*.25);
  }
  if(!front&&!arena.hold){
   mist(wall,Y0,82,ink+'87');
   if(release<0){
    const q=S((guard+.35)/.35);
    silk(shot,5,max(0,q-.44+max(0,guard)*3.2),q,'#fc8e65');
    if(guard<0)spark(...shot(q),.4,1.7);
   }
   mist(wall+6,Y0,55*force,white);
  }else if(front){
   if(guard>=0&&release<0)at(-84,-96,0,.94+.11*sin(t*9),()=>{
    mist(0,0,24,ink);
    path('M0 -17L14 -10V3L0 17L-14 3V-10Z',steel,gold,1.7);
    path([
     'M-8 0A8 8 0 1 0 8 0A8 8 0 1 0 -8 0M-4 0H4M0 -4V4',
     'M-7 -8L7 7M7 -8L-7 7M-9 -3L-4 -10M9 -3L4 -10',
     'M4 -10A10 10 0 1 0 4 10Q-9 0 4 -10Z',
     'M-7 -9H7V7H-7ZM-4 -4H4M0 -5V5',
     'M-9 5V-7H9V5M-6 1H6M0 -3L6 1L0 6',
     'M-7 6L2 -8L9 -10L7 -3L-7 6ZM-7 0L0 7',
     'M-9 0L0 -9L9 0L0 9ZM-4 -4L4 4M4 -4L-4 4',
     'M0 -10L10 5H-10ZM0 -10V1L10 5M0 1L-10 5',
     'M0 9L-10 -6Q0 -14 10 -6ZM0 9V-8'
    ][id],null,ink,2.1);
   });
   if(arena.hold)return;
   if(guard>=0)spray(wall+6,Y0,54,12,guard,light);
   if(a>-.12){mist(X,H,64*flash,ink);spark(X,H,.23,2.4*flash)}
  }
  if(id===0){
   if(!front)at(wall,Y0,0,1,()=>{
    c.scale(.63,1);
    for(const r of [57,50,38])oval(0,0,r,r,r===57?metal:r===38?deep:null,gold,2);
    for(let j=0;j<12;j++)spark(44*cos(j*T/12),44*sin(j*T/12),j*T/12,.61);
    oval(0,0,29*caught,29*caught,wash(-28,56,white,ink,'#b85914'),light,2);
    spark(0,0,.34,2*caught);
   });
   else if(release>0)fade(1-S(a/.33),()=>{
    for(const j of [-1,0,1])silk(u=>[wall+(X-wall)*u,Y0+(H-Y0)*u+j*16*sin(PI*u)],j?2:10,0,min(1,k*1.5));
    for(let j=1;j<=3;j++)if(k>j*.21)oval(wall+42*j,-10,6,21,null,gold,1.7);
   });
  }else if(id===1&&front){
   for(const dir of [-1,1]){
    const r=dir*(.68-1.84*k);
    at(x,y+dir*27*sin(PI*k),r,.86,()=>{
     path('M-4 -47H4V66H-4Z',deep,gold,2);
     path('M-16 -48L-47 -56Q-33 -32 -49 -8L-12 -22H12L49 -8Q33 -32 47 -56L16 -48Z',metal,gold,2);
     path('M-45 -54Q-33 -32 -47 -9M45 -54Q33 -32 47 -9',null,white,4);
     path('M0 -52L9 -35L0 -17L-9 -35Z',ink,white);
    });
    if(release>0)silk(u=>[wall+(X-wall)*u,y+dir*(52-105*u+28*sin(PI*u))],5,max(0,k-.79),k);
   }
  }else if(id===2){
   if(!front){
    fade(1-S(release/.24),()=>at(wall,Y0,PI,1,()=>crescent(59,ink)));
    if(release>0)for(let j=0;j<3;j++)fade(k*(.4+.3*j),()=>at(X+30-16*j,H,PI+.14*j,1,()=>crescent(67-11*j,deep)));
   }else if(release>0){
    silk(u=>[wall+(X+52-wall)*u,-10-75*sin(PI*u)],2,max(0,k-.37),k);
    at(X+22,H,PI-1.65*(1-k),k,()=>crescent(63,ink));
   }
  }else if(id===3&&front){
   const fold=S(release/.23);
   fade(1-fold,()=>at(wall,-14,-.14,1,()=>{
    path('M-22 -59H22V55L0 45L-22 55Z',wash(-58,110,light,gold,ink),gold,2);
    path('M-14 -44L0 -53L14 -44M-13 -35H13M0 -41V-9L-13 0L13 -3L-8 22L7 19L0 37M-11 -24L0 -18L12 -25',null,'#b52d1c',3);
    mist(0,0,30*caught,'#ff6d2499');
   }));
   fade(fold,()=>at(x,y-38*sin(PI*k),0,1,()=>{
    for(const dir of [-1,1]){
     c.save();c.scale(1,dir*(.7+.32*cos(31*t)));
     path('M13 0L-55 -52L-31 -10L-44 -1L-8 0Z',wash(-48,50,light,ink,'#ae2919'),gold,2);
     path('M-49 -46L-15 -8L-32 -11',null,white,1.4);c.restore();
    }
    path('M-62 10L-14 -5L8 -4L19 -16L35 -6L19 -5L4 9L-11 4Z',gold,white);
    spark(17,-10,.2,.62);
   }));
  }else if(id===4){
   if(!front)at(wall,-10,0,1,()=>{
    pair(()=>{
     const gap=19*(1-S((guard+.25)/.25))+14*k;
     at(gap,0,0,1,()=>{
      path('M0 -60H31V59H0Z',metal,gold,2);
      for(let j=-2;j<=2;j++){path('M0 '+(j*23)+'h31',null,steel,2);oval(23,j*23+6,2,2,gold)}
     });
    });
    path('M-52 -53L0 -78L52 -53Z',deep,ink,3);
   });
   else{
    path('M'+(wall-19)+' -21H'+x+'V1H'+(wall-19)+'Z',metal,gold,2);
    for(let j=1;j<6;j++)oval(wall+j*(x-wall)/6,-10,3,11,null,gold,2);
    at(x,-10,0,1,()=>{
     path('M-16 -26H7L26 0L7 26H-16Z',metal,light,2);
     path('M-9 -21V21M-1 -13L11 0L-1 13',null,gold,3);
    });
    if(a>0)spray(X,H,75,19,a,ink);
   }
  }else if(id===5&&front){
   at(wall,Y0,.65-.81*S((release+.01)/.26),1,()=>{
    fade(1-S(release/.24),()=>{
     path('M-7 -73H7V71H-7Z',deep,ink,2);
     path('M-9 -61H9M-9 54H9M-8 15H8',null,gold,4);
    });
   });
   if(release>0)at(x,y,-.13,S(release/.38),()=>{
    silk(u=>[-176+176*u,3*sin(PI*u)],7);
    path('M0 0L-32 -8H-131V8H-32Z',metal,light,2);
    path('M0 0H-130V-7H-32Z',light);
    rod('M-140 -24L-123 0L-140 24M-128 0H-173',4,gold);
    spark(0,0,.24,2.71);
   });
  }else if(id===6&&front){
   const net=1-S(release/.29);
   const cx=x,cy=y-56*sin(PI*k);
   at(cx,cy,0,1,()=>{
    oval(0,0,22+14*net,22+34*net,deep+'bd',gold,2);
    for(const sign of [-1,1])for(let j=-2;j<=2;j++){
     const v=j*.39,w=Math.sqrt(1-v*v);
     silk(u=>{
      const h=w*(2*u-1);
      return [(22+14*net)*.707*(v+h),(22+34*net)*.707*(h-v)*sign];
     },1.8);
    }
    spark(0,0,0,caught*1.6);
   });
   for(let j=0;j<15;j++){
    const u=j/15;
    oval(23+(cx-23)*u,12+(cy-12)*u+27*sin(PI*u)*net,8,j%2?4:6,null,j%2?gold:light,2.1);
   }
  }else if(id===7){
   if(!front)at(wall,-15,0,1-.38*k,()=>{
    path('M0 -70L42 4L0 66L-42 4Z',wash(-70,136,light,deep,ink),light,2);
    path('M0 -70L-16 4L0 66L16 4ZM-42 4H42M0 -70V66',null,ink,2);
    mist(0,3,45*caught,ink);
    spark(0,3,0,caught*2.44);
   });
   else if(release>0)for(let j=-1;j<=1;j++){
    const q=S((release-.069*(j+1))/.31),arc=u=>[wall+(X-wall)*u,-12+j*(59*sin(PI*u)+16*u)];
    silk(arc,4,0,q,[gold,ink,'#85eaff'][j+1]);
    at(...arc(q),j*.86*cos(q*PI),1,()=>{
     path('M-27 -10L5 0L-27 10L-16 0Z',ink,white,1.8);spark(0,0,.2,1.3);
    });
   }
  }else if(id===8&&front){
   at(wall-9,16,.53*k,1,()=>{
    const w=S((guard+.31)/.31)*(1-.69*k);
    for(let j=0;j<9;j++)at(0,0,-.37+2.21*j*w/8,1,()=>{
     path('M0 0L-13 -76Q0 -84 13 -76Z',wash(-83,83,light,ink,deep,steel),ink,1.4);
     path('M0 -70V2M-10 -64H10',null,gold,1.5);
    });
    oval(0,0,6,6,gold,white);
   });
   if(release>0)for(let j=0;j<3;j++){
    const spiral=u=>[wall+(X-wall)*u+10*cos(16*u+j*2),-9+(18+28*u)*sin(16*u+j*2)];
    silk(spiral,3.6,max(0,k-.88),k,j===1?light:ink);
    spark(...spiral(k),.5,1);
   }
  }
 }
 if(id>=braveryStart){
  paintBravery(id-braveryStart);
  c.restore();
  return;
 }
 function paintBravery(id){
  const gold='#ffd577',fire='#ff6836',steel='#171630';
  const {stacks,cap,stage,elapsed:dt}=arena,count=stage+1,settle=S((dt-.38)/.36);
  const pulse=exp(-abs(dt)*11),rank=j=>j<stage?1:j===stage?S((dt+.01)/.17):0;
  const metal=wash(-34,68,light,ink,deep,steel,gold);
  function flame(x,y,k){
   if(k<=0)return;
   at(x,y,.09*sin(17*t+y),k,()=>{
    mist(0,-10,28,fire+'93');
    path('M0 2Q-17 -2 -9 -20L-6 -12Q2 -23 -3 -36Q9 -29 8 -14L13 -21Q15 1 0 2Z',wash(-36,38,gold,fire,'#bd2232'),gold,1);
    path('M0 0Q-7 -5 1 -18Q9 -3 0 0',white);
   });
  }
  function stroke(d,w,col=ink){
   path(d,null,deep,w+4);path(d,null,col,w);path(d,null,white,w*.35);
  }
  if(front&&count){
   at(-50,-101,0,.79+.13*pulse,()=>{
    mist(0,0,30,ink+'a6');
    path('M-16 -14H16V6L0 18L-16 6Z',steel,gold,1.5);
    path([
     'M-9 3H9M-8 -2H8M-6 -7H6M0 -11V7',
     'M-9 -8H9M-7 -2H7M-9 5H9M0 -8V6',
     'M0 6L-10 -5L-3 -1L0 -11L3 -1L10 -5Z',
     'M0 6Q-11 5 -5 -6L-3 -2L0 -11Q13 5 0 6Z',
     'M-10 0H10L4 4H-4ZM-6 -9H6V-4H-6ZM0 -4V1',
     'M-8 -5V5H8V-5M0 -10V5',
     'M0 -10V7M-9 -6L9 4M-9 4L9 -6',
     'M-6 -10Q12 -2 -6 6L-10 -2ZM-10 -2H10',
     'M-8 -8H8M-10 -2H10M-5 4H5'
    ][id],null,light,2);
    if(cap===3){
     for(let j=0;j<3;j++)oval(10*j-10,12,3.6,3.6,j<stacks?ink:steel,gold);
    }else{
     c.fillStyle=steel;c.fillRect(-16,7,32,15);
     c.font='bold 14px sans-serif';c.textAlign='center';c.fillStyle=light;c.fillText(stacks+'/'+cap,0,20);
    }
   });
  }
  fade(1-settle,()=>{
   if(!front){
    mist(0,-10,70+14*count,ink+'61');
    for(let j=0;j<count;j++)ripple(0,49-j*4,(46+j*17)*rank(j),1.6,j===2?gold:ink);
   }
   if(id===0&&!front){
    for(let j=0;j<3;j++){
     const k=rank(j);
     at(104,40-j*40,0,k,()=>{
      c.scale(1-j*.14,1);
      path('M-33 0V-32H33V0Z',metal,gold,2);
      for(let m=-1;m<=1;m++)path('M'+(m*19-4)+' -2v-19h8v19Z',light,gold);
      path('M-53 -39Q-34 -27 0 -53Q34 -27 53 -39L34 -23H-34Z',wash(-52,30,ink,deep),gold,2);
      pair(()=>spark(-48,-34,.07,.65));
      path('M-39 0H39',null,gold,3);
     });
    }
    if(count===3)at(104,-91,0,rank(2),()=>{
     path('M0 -18V6M-10 -1H10M-6 -7H6',null,gold,3);spark(0,-14,0,1+pulse);
    });
   }else if(id===1&&!front){
    at(107,-26,0,.93*S(t/.39),()=>{
     pair(()=>{
      path('M0 -47L-30 -42L-62 -64L-54 -22L-69 -10L-48 -8L-61 8L-43 6L-48 26L-22 42L0 52Z',wash(-55,108,ink,deep,steel,'#b62f18'),ink,2);
      path('M-53 -47L-45 -30L-35 -38ZM-48 -15L-24 -9L-35 -24ZM-43 14L-18 24L-39 24Z',steel);
      path('M-41 0L-9 14L-19 6Z',count===3?light:steel,ink,2);
      path('M-20 20L-9 45L-6 26Z',gold);
      if(count===3)mist(-26,6,16,gold+'ba');
     });
     path('M-13 19H13L0 30Z',steel,gold,2);
     for(let j=0;j<count;j++)at(0,-36+16*j,0,rank(j),()=>{
      const w=[23,15,25][j];stroke('M-'+w+' -3Q0 2 '+w+' -3',4);
     });
     if(count===3)stroke('M0 -39V-5',4);
    });
   }else if(id===2){
    if(!front)for(let j=0;j<3;j++){
     at(66,38,[-.27,.37,1.03][j],rank(j),()=>{
      path('M0 -132L-12 -91L-7 -32L0 -20L7 -32L12 -91Z',wash(-132,112,light,ink,deep),ink,2);
      path('M0 -129V-24L-5 -48Z',light);
      path('M-17 -39L0 -25L17 -39M0 -25V-3',null,gold,3);
      spark(0,-124,.1,1.02);
     });
    }
    if(front)flame(65,43,.37*count);
   }else if(id===3){
    if(!front){
     stroke('M96 -71V36M66 39H126',4,gold);
     for(let j=0;j<3;j++){
      at(96,31-j*46,0,1,()=>{
       path('M-31 -9Q0 22 31 -9Z',metal,gold,2);
       flame(0,-10,rank(j)*(.85+.1*sin(16*t+j)));
       pair(()=>path('M-30 -9L-39 -17L-37 -5L-26 -1',null,ink,2));
      });
     }
    }else if(count===3){
     for(const sign of [-1,1])silk(u=>[96+sign*45*sin(PI*u),31-130*u],2,0,rank(2),gold);
    }
   }else if(id===4){
    if(!front){
     at(110,24,0,1,()=>{
      path('M-52 -15H53Q46 1 17 4L31 23H-31L-18 4Q-43 4 -52 -15Z',metal,gold,1.8);
      path('M-47 -10H45M-27 19H27',null,light,2);
      const L=39+count*12;
      path('M-50 -16V-27H'+(L-21)+'L'+L+' -22L'+(L-21)+' -16Z',[steel,'#b31f13',fire,white][count],gold,2);
      if(count)mist(5,-22,48,fire+'90');
     });
     at(113,-66+36*exp(-abs(dt)*10),-.39*(1-pulse),1,()=>{
      path('M-82 -5H0V5H-82Z',deep,gold,2);
      path('M-26 -16H23L30 -8V16H-26Z',metal,gold,2);
      oval(0,0,7,7,deep,white,2);
     });
    }else spray(110,2,78,18,dt+.03,gold);
   }else if(id===5&&!front){
    for(let j=0;j<3;j++){
     const x=[105,61,149][j],h=[139,93,105][j];
     at(x,39,0,rank(j),()=>{
      path('M0 -'+h+'L-13 -48L-9 -13H9L13 -48Z',wash(-h,h,light,ink,deep),light,1.8);
      path('M0 -'+h+'V-12M-15 -23L0 -10L15 -23',null,white,2);
      spark(0,-h,0,1.22);
     });
    }
    if(count>=2)silk(u=>[58+96*u,34-9*u+4*sin(PI*u)],5,0,(rank(1)+rank(2))*.5);
   }else if(id===6&&!front){
    const j=stage;
    const b=T*S(dt/.36);
    const x=102+33*cos(b),y=-18+32*sin(b);
    const links=u=>[18+(x-18)*u,9+(y-9)*u+17*sin(u*PI)];
    for(let n=0;n<10;n++)oval(...links(n/10),7,n%2?3:6,null,gold,2.5);
    at(x,y,b,1,()=>{
     for(let m=0;m<6;m++)at(0,0,m*PI/3,rank(m%3),()=>{
      path('M0 -54L-9 -20H9Z',wash(-54,36,white,ink,deep),gold,1.5);
     });
     oval(0,0,26,26,metal,gold,2);oval(0,0,17,17,deep,ink,2);
     flame(0,9,.69);
    });
   }else if(id===7&&!front){
    const draw=11+rank(0)*16+rank(1)*17+rank(2)*18;
    at(99,-27,0,1,()=>{
     const arc=u=>[52*sin(PI*u)-16*sin(3*PI*u),-78+156*u];
     brush(arc,6,ink);brush(arc,2,white);
     path('M0 -78L-'+draw+' 0L0 78',null,gold,2);
     for(let j=0;j<3;j++)at(...arc([.24,.76,.5][j]),0,1,()=>{
      oval(0,0,10,10,deep,gold,2);
      if(count>j){mist(0,0,24,ink);spark(0,0,.09,1.67*rank(j))}
     });
     if(count===3)silk(u=>[-draw+u*(draw+67),0],2,0,rank(2),light);
    });
   }else if(id===8){
    for(let j=0;j<3;j++){
     const k=rank(j);
     if(!k)continue;
     for(let m=0;m<2;m++){
      const wind=u=>{
       const b=PI*(u+(front?0:1)),r=53+j*16+6*u;
       return [r*cos(b)+29*j,28-43*j+18*sin(b)-9*u+m*5];
      };
      fade(front ? .64 : 1,()=>silk(wind,2.5-m,0,k,m===1?white:ink));
      const u=(t*1.6+j*.32+m*.17)%1;
      if(u<k)spark(...wind(u),.4,.67);
     }
    }
   }
   if(front){
    const j=stage;
    const q=S((dt+.18)/.22);
    if(dt>-.18&&dt<.21){
     const x=-D,y=-Y-9;
     fade(1-S((dt-.05)/.16),()=>{
      const r=28+8*j;
      if(id===0)oval(x,y,r*q,r*q*.7,null,gold,2.5);
      if(id===1)for(let n=-1;n<=1;n++)silk(u=>[x+n*13-r+2*r*u,y-r+2*r*u+8*sin(PI*u)],2.3,0,q);
      if(id===2)at(x,y,dt*17,1,()=>{for(let n=0;n<4;n++)at(0,0,n*PI/2,1,()=>silk(u=>[6*sin(u*PI),r*u],4,0,q))});
      if(id===3)flame(x,y+25,q*(1.3+j*.39));
      if(id===4)spray(x,y,r*2,16,dt+.17,gold);
      if(id===5)silk(u=>[x+(j===0?0:j===1?-23:23),y-r+2*r*u],4,0,q);
      if(id===6)at(x,y,dt*11,q,()=>path('M-25 0L0 -24L25 0L0 24Z',null,ink,2.6));
      if(id===7){spark(x,y,.7,r*q*.1,ink);spark(x,y,0,r*q*.12)}
      if(id===8)silk(u=>[x+r*cos(T*u),y+14*sin(T*u)-46*u+26],3,0,q);
      spark(x,y,.18,(1+j*.35)*pulse);
     });
    }
   }
  });
 }
 if(id>=openerStart){
  paintOpener(id-openerStart);
  c.restore();
  return;
 }
 function paintOpener(id){
  const gold='#ffda81',steel='#131d30',travel=step(id,a),launch=S((a+.08)/.36);
  const metal=wash(-37,75,light,ink,deep,steel,ink);
  function bolt(x,y,X,Y,bend){
   const points=9;
   const arc=u=>{
    const v=u*points,n=Math.floor(v);
    const noise=j=>j<=0||j>=points?0:sin(7.41*j+Math.floor(t*23))*bend;
    const d=noise(n)+(noise(n+1)-noise(n))*(v-n);
    return [x+(X-x)*u+d*(Y-y)/150,y+(Y-y)*u-d*(X-x)/150];
   };
   silk(arc,2.4);
  }
  if(front){
   // One lit segment represents the rank-one opening bonus.
   at(0,-108,0,1,()=>{
    path('M-68 0L-60 -7H60L68 0L60 7H-60Z',steel,gold,1.1);
    for(let j=0;j<8;j++){
     c.fillStyle='#42526c';c.fillRect(-58+14.7*j,-4,13,8);
    }
    const q=S((a+.09)/.18);
    c.fillStyle=ink;c.fillRect(-58,-4,13*q,8);
    mist(-52,0,23*flash,ink);spark(-58+13*q,0,0,1.25*flash);
   });
  }else{
   mist(travel,-9,88,ink+'79');
  }
  fade(1-S((a-.38)/.37),()=>{
   if(id===0){
    if(!front){
     at(91,-31,.19*sin(14*a)*exp(-abs(a)*3),S(t/.39),()=>{
      oval(0,-47,11,11,null,gold,4);
      path('M-42 34Q-30 24 -30 -16Q-30 -42 0 -42Q30 -42 30 -16Q30 24 42 34Z',metal,gold,2);
      for(const y of [-19,-12,18,24])path('M-31 '+y+'h62',null,gold,1.5);
      oval(0,34,42,7,steel,gold,3);
      path('M0 -8L14 3L0 15L-14 3Z',deep,gold,2);
      spark(0,3,0,.86);
      pair(()=>{for(let j=0;j<3;j++)oval(-24+j*6,-26,2,2,light)});
     });
     at(161+27*(1-S((a+.38)/.38))+8*launch,-25,-.15,S(t/.4),()=>{
      path('M-42 -8H25L34 0L25 8H-42Z','#953526',gold,2);
      path('M-36 -9V9M-27 -9V9M16 -8V8',null,gold,3);
     });
    }else for(let j=0;j<3;j++){
     const v=S((a-.135*j+.08)/.54);
     fade(1-v,()=>silk(u=>[122+109*v+26*sin(PI*u),-30+(u-.5)*(47+94*v)],3,0,min(1,v*6)));
    }
   }else if(id===1&&!front){
    at(-14,40,.17+.52*S((a+.42)/.53),S(t/.28),()=>{
     path('M0 5V-123',null,gold,4);
     path('M0 -141L-8 -119H8Z',light,gold);
     at(0,-118,-.61*S((a+.42)/.53),1,()=>{
      const edge=u=>12*sin(9*u-t*12)*u;
      c.beginPath();
      for(let j=0;j<=32;j++)c.lineTo(j*3.5,edge(j/32));
      c.lineTo(87,30);c.lineTo(116,61);
      for(let j=32;j>=0;j--)c.lineTo(j*3.5,59+edge(j/32));
      c.closePath();c.fillStyle=wash(0,58,'#ff862b','#ad1814','#551823');c.fill();
      c.lineWidth=2;c.strokeStyle=gold;c.stroke();
      path('M12 27L65 6L48 25L76 21L24 52L40 32Z',gold,white);
      for(let j=0;j<4;j++)silk(u=>[86+59*u,12*j+10+9*sin(8*u-13*t+j)],4,0,1,ink);
     });
    });
    spray(6,42,61,17,a+.12,gold);
   }else if(id===2){
    for(const x of [0,94]){
     const q=S((t-(x ? .33 : .09))/.23);
     at(x,-17,.36,q,()=>{
      if(!front){
       path('M0 -76Q-48 0 0 75Q48 0 0 -76Z','#190d34',ink,2);
       mist(0,0,60,ink+'9c');
      }
      if(!front)bolt(-18,-71,-18,66,14);
     });
    }
    if(!front&&a>-.11){
     for(let j=-1;j<=1;j++)silk(u=>[-54+224*u,j*25-10-15*u],3.5,0,S((a+.11)/.14));
     bolt(-38,-1,155,-34,13);
     spray(123,-37,55,12,a+.09,ink);
    }
   }else if(id===3&&front){
    at(104,-14,-.32*(1-S((a+.51)/.46)),S(t/.37),()=>{
     c.scale(.11+.89*abs(cos(PI*S((t-.13)/.4))),1);
     path('M0 -60L27 -38V35L0 53L-27 35V-38Z',metal,gold,2);
     path('M0 -52L21 -34V31L0 46L-21 31V-34Z',deep,ink,1.7);
     path('M-14 -27H14M0 -27V-6M-15 -12V-21H15V-12M-10 -16H-6M6 -16H10M-13 0H13V24H-13ZM0 0V24M-13 12H13',null,light,2.5);
     oval(0,34,3,3,gold);
    });
    if(a>-.37){
     bolt(163,-113,104,-64,22);
     if(a>-.08){bolt(105,29,36,43,23);bolt(105,30,182,46,17)}
     mist(104,-64,48*flash,light);spark(104,-64,.4,flash*2.7);
    }
   }else if(id===4){
    if(!front){
     at(100,-25,-.14,1+.075*flash,()=>{
      oval(0,0,48,48,metal,gold,3);
      oval(0,0,39,39,wash(-40,80,'#fff4bf','#e69748','#a43423'),steel,2);
      for(let j=0;j<18;j++)oval(44*cos(T*j/18),44*sin(T*j/18),2,2,gold);
      path('M0 -31L7 -8L27 -16L13 0L27 16L7 8L0 31L-7 8L-27 16L-13 0L-27 -16L-7 -8Z','#a32f25',gold);
     });
     for(let j=0;j<6;j++){
      const k=S((a+.12-.071*j)/.19);
      at(29+29*j,48-7*sin(k*PI),0,k,()=>{
       path('M-14 0L-6 -11H19L11 0Z',metal,ink,1.7);
       path('M-6 -3L1 -6L-1 -9',null,white,2);
      });
     }
    }else for(const dir of [-1,1]){
     const dt=min(abs(t-(dir<0 ? .18 : .51)),abs(a));
     at(100+dir*43,33,dir*(.24+.45*exp(-dt*13)),1,()=>{
      path('M0 0V-60',null,'#9a3926',8);
      path('M0 0V-60',null,gold,3);
      oval(0,-60,9,11,ink,light,2);
     });
    }
   }else if(id===5&&front){
    const k=S((a+.32)/.32);
    at(50,21,-.33,1,()=>{
     path('M-106 -6H0V6H-106L-112 0Z',deep,gold,2);
     path('M-100 -6V6M-6 -8V8',null,gold,4);
     at(118*k,0,0,1,()=>{
      path('M0 -6V6H38V-6Z',steel,gold,1.8);
      for(let j=0;j<4;j++)path('M'+(4+j*7)+' -5l6 10',null,ink,2);
      path('M-5 -20Q6 0 -5 20L-12 0Z',ink,gold,2);
      if(k>.03)at(-6,0,0,k,()=>{
       path('M0 -7H-89L-111 0L-89 7H0Z',metal,light,2);
       path('M0 0H-110L-89 6H0Z',light);
      });
     });
     silk(u=>[-118+296*u,0],2.6,0,S((a+.22)/.23));
     spark(122*k,0,0,2.71*flash);
    });
    if(a>-.18)silk(u=>[-38+263*u,18-87*u*u],3,0,S((a+.18)/.23));
   }else if(id===6){
    const p=S((t-.09)/.4),tension=S((t-.5)/.33);
    if(!front)at(163,39,0,S(t/.35),()=>{
     path('M-25 9L-10 -7L0 -44L10 -7L25 9Z',metal,gold,2);
     oval(0,-24,13,13,deep,light,3);
    });
    else{
     const from=travel+24,x=from+(150-from)*p;
     const curve=u=>[from+(x-from)*u,-7+21*u-(1-tension)*sin(PI*u)*49];
     const count=Math.ceil((x-from)/12);
     for(let j=0;j<count;j++){
      const u=j/count,[X,Y]=curve(u);
      oval(X,Y,9,j%2?3:6,null,steel,6);
      oval(X,Y,9,j%2?3:6,null,j%2?light:ink,2.7,Math.atan2(curve(u+.01)[1]-Y,(x-from)*.01));
     }
     at(x,14,0,p,()=>{
      path('M-10 0Q12 -36 27 -7L12 -13L0 0L12 13L27 7Q12 36 -10 0Z',metal,gold,2);
      spark(11,0,.13,2*exp(-abs(t-.49)*10));
     });
     if(a>-.06)bolt(from,-8,147,13,6);
    }
   }else if(id===7&&!front){
    at(115,-3,-.07,S(t/.47),()=>{
     c.scale(1,.73);
     path('M-62 -62H62V62H-62Z',wash(-62,124,'#fff1bc','#c99258','#fcc878'),gold,3);
     for(let j=-3;j<=3;j++){
      const n=j*17;
      path('M-51 '+n+'h102M'+n+' -51v102',null,'#623c33',1.3);
     }
     for(const [x,y] of [[-34,-34],[34,-34],[34,34],[-34,34]])oval(x,y,2,2,steel);
     for(let j=0;j<4;j++)at(0,0,PI*j/2,1,()=>{
      const k=S((a-.08*j)/.23);
      silk(u=>[53*u,0],2.2,0,k,deep);
      spark(53*k,0,.3,k);
     });
     at(0,-96*(1-S((a+.41)/.41)),0,S((a+.54)/.24),()=>{
      oval(0,0,13,13,steel,light,2);oval(-4,-5,5,3,'#d5cffa');
     });
     if(a>0)oval(0,0,17+36*launch,17+36*launch,null,white,2);
    });
   }else if(id===8){
    if(!front)for(let j=0;j<3;j++){
     const p=S((t-.19-j*.1)/.86);
     silk(u=>[-91+292*u,34-12*j+11*sin(u*7+j+t*5)],5-j,0,p);
    }
    else for(const side of [-1,1]){
     const p=S((t-(side<0 ? .14 : .34))/1.17);
     const swoop=u=>[-72+252*u,-34+side*43*cos(PI*u)+13*sin(T*u)];
     silk(swoop,2.7,max(0,p-.41),p);
     at(...swoop(p),side*.29*cos(T*p),p*.66+.39,()=>{
      for(const dir of [-1,1]){
       c.save();c.scale(1,dir*(.69+.29*sin(t*19+side)));
       path('M12 0Q-4 -43 -45 -43Q-18 -25 -16 0Z',deep,light,2);
       path('M8 0Q-11 -24 -31 -36Q-11 -14 -9 0',ink);
       c.restore();
      }
      path('M28 0L18 -4Q10 -14 -14 -5L-45 -16L-24 0L-45 16L-14 5Q11 12 18 3Z',light,ink,1.4);
      oval(12,-3,2,2,steel);
     });
    }
   }
  });
 }
 if(id>=renewStart){
  paintRenew(id-renewStart);
  c.restore();
  return;
 }
 function paintRenew(id){
  const jade='#83ffc2',pine='#115848',gold='#ffdb86',bud=S((a+.21)/.42),settle=S((a-.34)/.47);
  function leaf(x,y,r,k,col=jade){
   if(k<=0)return;
   at(x,y,r,k,()=>{
    path('M0 0Q-15 -12 0 -32Q15 -12 0 0Z',wash(-32,32,light,col,pine),col,1.2);
    path('M0 1V-26M0 -9L-5 -15M0 -14L5 -21',null,white,1.1);
   });
  }
  function sprout(x,y,k){
   at(x,y,0,k,()=>{
    path('M0 0Q4 -12 0 -25',null,jade,3);
    leaf(1,-8,-1.12,.68);leaf(1,-15,.88,.61);
    spark(0,-25,.3,.69);
   });
  }
  if(front)fade(settle,()=>at(51,-101+sin(4*t),0,.85,()=>{
   mist(0,0,24,jade+'97');
   path('M-14 0Q-14 -16 0 -16Q14 -16 14 0Q14 10 0 16Q-14 10 -14 0Z',deep,ink,1.6);
   pair(()=>leaf(0,14,.98,.46));
   path([
    'M0 6Q-16 -5 -5 -9L0 -6L5 -9Q16 -5 0 6Z',
    'M-10 -8L-6 0L0 -10L6 0L10 -8L6 4L0 7L-6 4Z',
    'M4 -11A9 9 0 1 0 7 4Q-6 4 4 -11Z',
    'M-8 -9V6M8 -9V6M-8 -6H8M-8 4H8M0 -4V2',
    'M0 6Q-5 -10 -10 -2M0 6Q5 -10 10 -2M0 6V-11',
    'M0 -12V6M-4 -5H4M-4 1H4M0 -4L8 -10',
    'M0 0C-13 -14 -13 10 0 0C13 -14 13 10 0 0Z',
    'M-6 -9H6L-6 5H6Z',
    'M-10 -7L0 2L10 -7L5 3L0 6L-5 3Z'
   ][id],null,light,1.85);
  }));
  fade(1-settle,()=>{
   if(!front)mist(0,-12,94,ink+'65');
   if(id===0){
    if(!front)pair(()=>{
     const stem=u=>[-62*sin(2.58*u),46-119*u];
     brush(stem,9,'#7b442c',0,S(t/1.13));
     silk(stem,2,0,S(t/1.22),gold);
     for(let j=0;j<7;j++){
      const u=.23+j*.12,[x,y]=stem(u),r=j%2?-1.2:-.36;
      const k=S((t-.19-.15*j)/.34);
      at(x,y,r,k,()=>{
       path('M0 0L-2 -13L2 -25M-2 -13L-11 -16',null,gold,2.8);
       at(2,-18,0,.85*S((t-.41-.15*j)/.32),()=>{
        path('M0 0C-26 -3 -14 -22 -7 -23L0 -35L7 -23C14 -22 26 -3 0 0Z',wash(-32,32,gold,jade,pine),gold,1.25);
        path('M0 0V-29M-8 -18L0 -10L8 -18',null,light);
       });
      });
     }
     silk(u=>[-92*u,40+7*sin(u*9)],3,0,S(t/.52),gold);
    });
   }else if(id===1){
    if(!front){
     spray(0,36,88,19,t-.11,gold);
     const k=S((a+.71)/.67);
     at(0,30-91*k,0,k,()=>{
      pair(()=>{
       for(let j=0;j<6;j++){
        const h=-42+j*14+32*(1-k)+13*sin(8*t)*bud;
        const quill=u=>[(95-j*6)*u,h*u+22*sin(u*PI)];
        brush(quill,10,'#e53e19');silk(quill,4.5,0,1,j%2?ink:gold);
       }
      });
      path('M0 38Q-18 20 -6 -4Q4 -25 -10 -34L4 -30L11 -22L24 -16L9 -16Q2 -10 9 4Q17 22 0 38Z',wash(-33,71,gold,ink,'#b41517'),gold,2);
      oval(6,-21,2,2,white);
     });
    }else pair(()=>{
     for(let j=0;j<4;j++){
      const v=S((a+.15-j*.08)/.56);
      silk(u=>[51+j*10+6*sin(u*4+j+6*t),-52+102*v+25*u],3.7,0,v>0?1:0,gold);
     }
    });
   }else if(id===2){
    if(!front){
     at(0,-27,0,.91*S(t/.69),()=>{
      path('M46 -68A81 81 0 1 0 60 54A72 72 0 0 1 46 -68Z',wash(-84,165,light,ink,deep),light,1.8);
      mist(-61,-27,49,ink+'bb');
     });
    }else for(let j=0;j<3;j++){
     const b=-.68+j*.85,k=S((a+.88-.32*j)/.32)*(1-.73*S((a-.12)/.4));
     at(-76*cos(b),-27+73*sin(b),t*.32,.73+.11*j,()=>{
      for(let n=0;n<9;n++)leaf(0,0,n*T/9,k*.86,ink);
      for(let n=0;n<6;n++)leaf(0,0,n*T/6+.27,k*.56,light);
      oval(0,0,5,5,gold,white);spark(0,0,0,k*1.3);
     });
    }
   }else if(id===3){
    if(!front){
     const w=94*S((t-.12)/.43)*(1-S((a-.39)/.42));
     at(0,-75,0,1,()=>{
      c.fillStyle=wash(-24,48,gold,'#fffccd','#e0bf79');c.fillRect(-w,-24,2*w,48);
      pair(()=>{
       at(w,0,0,1,()=>path('M-5 -31H5V31H-5Z',deep,gold,2));
      });
      if(w>78)for(let j=0;j<4;j++){
       const r=(j+4-min(4,Math.floor(max(0,t-.48)/.27)))%4;
       at(-66+j*44,0,0,1,()=>{
        oval(0,0,18,18,'#fff6ce',deep,1.5);
        if(r===0){leaf(0,9,-.75,.65,pine);leaf(0,5,.83,.55,pine)}
        if(r===1){oval(0,0,9,9,'#ef7033');for(let n=0;n<8;n++)spark(13*cos(n*PI/4),13*sin(n*PI/4),0,.29,'#e35824')}
        if(r===2)path('M0 -15L4 -6L12 -8L9 0L14 1L2 7L0 14L-1 7L-13 2L-8 0L-11 -8L-4 -6Z','#bd4925');
        if(r===3)for(let n=0;n<6;n++)at(0,0,n*PI/3,1,()=>path('M0 0V-14M-4 -10L0 -7L4 -10',null,'#3873b1',2));
       });
      }
     });
    }else pair(()=>sprout(63,46,bud*1.43));
   }else if(id===4){
    if(!front)pair(()=>{
     for(let j=0;j<3;j++){
      const p=u=>[(24+j*15)*sin(PI*u/2)+34*u,37-(87+21*j)*4*u*(1-u)];
      const k=S((t-.37-.16*j)/.79);
      silk(p,4.6,0,k,j%2?jade:'#62dcff');
      for(let n=0;n<7;n++){
       const v=((t+j*.14+n*.23)*1.13)%1;
       if(v<k)spark(...p(v),.05,.54);
      }
     }
    });
    else{
     ripple(0,49,96*S((t-.42)/1.06),2,ink);
     pair(()=>at(45+20*S((t-.16)/.39),46,0,S(t/.23),()=>{
      path('M-23 2L-14 -24L5 -35L24 -21L31 0Z',wash(-36,36,'#aecacb','#4e5966','#192235'),light,1.5);
      path('M-14 -24L1 -15L5 -35M1 -15L-7 -10L0 2',null,ink,2);
      sprout(11,-23,bud*.76);
     }));
    }
   }else if(id===5){
    if(!front)pair(()=>{
     for(let j=0;j<5;j++){
      const k=S((t-.33-j*.23)/.27);
      at(52+4*j,46-25*j,.15,k,()=>{
       path('M-6 0V-26H6V0Z',wash(-26,26,jade,pine),ink,1);
       path('M-8 -25H8M-3 -22V-3',null,light,1.6);
       for(let n=-1;n<=1;n++)at(0,-24,1+n*.59,S((t-.51-j*.23)/.33),()=>{
        path('M0 0L-5 -12L0 -38L5 -12Z',wash(-38,38,light,ink,pine),ink);
        path('M0 0V-30',null,white);
       });
      });
     }
    });
    else at(43,45-94*(1-S(t/.34)),.14,S(t/.2),()=>{
     path('M0 0L-6 -19V-76H6V-19Z',wash(-76,76,deep,light,ink),white,1.5);
     path('M-16 -80L0 -73L16 -80M0 -76V-102',null,gold,4);
     spark(0,0,.35,1.3);
    });
   }else if(id===6){
    const knot=u=>[85*sin(T*u),-6+36*sin(2*T*u)];
    for(let j=0;j<2;j++){
     if(front!==(j===1))continue;
     const p=S((t-.23-j*.14)/1.23),vine=u=>knot(.5*(j+u));
     silk(vine,5,0,p,j?jade:ink);
     for(let n=1;n<=9;n++){
      const u=n/10,[x,y]=vine(u);
      if(n%3===0&&p>u)oval(x,y,10,13,null,gold,3,.59);
      leaf(x,y,(j?1:-1)*(n%2 ? .93 : 2.25),.69*S((p-u)*10),j?ink:jade);
     }
    }
    if(front)at(0,-6,PI/4,bud,()=>{
     path('M-12 -12H12V12H-12Z',deep,gold,3);
     spark(0,0,.78,1.41);
    });
   }else if(id===7&&front){
    const v=S((t-.23)/.97)-.46*S((a-.06)/.52);
    at(69,-13,PI*S((a+.41)/.41),S(t/.27),()=>{
     for(const side of [-1,1]){
      c.save();c.scale(1,side);
      path('M-29 -55Q-29 -25 -4 0H4Q29 -25 29 -55Z',deep+'c4',light,2);
      path('M-35 -56H35M-26 -49H26',null,gold,4);
      c.restore();
     }
     for(let n=0;n<39;n++){
      const y=((97*t+23*n)%93-46)*(a<-.2?1:-1);
      oval(sin(n*7)*abs(y)*.43,y,1.3,1.5,n%2?light:ink);
     }
     for(const side of [-1,1]){
      const fill=side===1?v:1-v;
      at(0,48*side,side===1?0:PI,fill,()=>path('M-23 0L0 -20L23 0Z',gold));
     }
     fade(1-S((t-1.42)/.17),()=>sprout(0,36,S((t-.71)/.51)*.86));
     spark(0,0,.3,.7+flash);
    });
   }else if(id===8){
    if(!front){
     for(let j=0;j<3;j++){
      const k=S((t-.06*j)/.91);
      silk(u=>[-102+208*u,-61+8*sin(9*u+t*3)+7*j],5-j,0,k,ink);
     }
     const x=-62+113*S(t/1.92);
     at(x,-68+6*sin(12*t),0,S(t/.44),()=>{
      path('M-24 0L-54 -5L-28 6L-56 15L-16 10Q5 19 14 2Q18 -12 33 -9L38 -14Q11 -24 6 -7Z',light,ink,1.5);
      path('M33 -14L56 -11L34 -9Z',gold);
      oval(31,-14,5,4,'#e85548');oval(34,-12,1.6,1.6,deep);
      for(let n=0;n<6;n++){
       const h=29+12*sin(t*14.96)-n*3;
       brush(u=>[-34*u+n*4,-h*u+6*sin(PI*u)],5, n<2?deep:white);
      }
     });
    }else for(let j=0;j<5;j++){
     const x=(j-2)*39,dt=a+.64-.16*j,k=S((dt+.39)/.39);
     if(k>0&&k<1)at(x,-52+96*k,0,1,()=>path('M0 -13Q-9 6 0 6Q9 6 0 -13Z',ink,light));
     sprout(x,51,S((dt+.04)/.21)*.84);
    }
   }
   if(front&&bud>0){
    mist(0,3,48*flash,jade+'ab');
    for(let j=0;j<7;j++){
     const u=(a+.19-.042*j)/.54;
     if(u>0&&u<1)spark(53*sin(j*7+u),43-106*u,.08,.88*sin(PI*u),jade);
    }
   }
  });
 }
 if(id>=drainStart){
  paintDrain(id-drainStart);
  c.restore();
  return;
 }
 function paintDrain(id){
  const ruby='#fb264f',rose='#ff99a0',wine='#730d36',gold='#ffda89',X=-D,H=-Y-9;
  const settle=S((a-.24)/.56),pulse=S((a+.23)/.29);
  function bead(x,y,r){
   mist(x,y,r*3,ruby+'a6');
   oval(x,y,r,r,wine,rose,1.5);
   oval(x,y+1,.74*r,.7*r,ruby);oval(x-r*.3,y-r*.4,r*.26,r*.19,white);
  }
  function stream(curve,p,w,tail=.32,col=ruby){
   const end=min(1,p),start=max(0,p-tail);
   silk(curve,w,start,end,col);
   if(p>0&&p<1)bead(...curve(p),w*1.54);
  }
  function drop(k){
   path('M0 -17C-4 -10 -19 5 -7 14Q0 19 7 14C19 5 4 -10 0 -17Z',wash(-17,34,wine,ruby,wine),k,1.8);
  }
  if(front)fade(settle,()=>at(-82,-53+1.5*sin(3*t),0,.85,()=>{
   mist(0,0,23,ruby+'82');drop(ink);
   path([
    'M-7 0Q0 13 7 0ZM0 6V11M-4 11H4',
    'M-7 -2L-4 8L0 -2L4 8L7 -2',
    'M-9 0L-3 3L0 0L3 3L9 0L0 10Z',
    'M0 1C-9 -7 9 -7 0 1C13 13 -13 13 0 1Z',
    'M-7 0H7L4 7H-4ZM-3 7L-6 11M3 7L6 11',
    'M0 -7L3 -2L0 8L-3 -2ZM-5 6H5M0 6V11',
    'M-5 4C-10 -4 3 -6 0 3C-4 12 11 10 6 2',
    'M0 3Q-12 -6 -7 5L0 8L7 5Q12 -6 0 3Z',
    'M-7 4Q-1 -4 5 4L8 0V8L5 4Q-1 12 -7 4Z'
   ][id],null,light,1.8);
  }));
  fade(1-settle,()=>{
   if(!front){
    mist(X,H,71,ruby+'70');mist(0,-12,88,ruby+'8d');
    if(a>-.23)ripple(0,49,65*pulse,2,ink);
    return;
   }
   if(id===0){
    const k=S((a+.39)/.39);
    at(78-38*k,16-21*k,-.72*k,S(t/.44),()=>{
     path('M-34 -8Q-27 15 -4 15V28L-21 35H21L4 28V15Q27 15 34 -8Z',wash(-9,43,gold,deep,gold,ink),gold,2);
     oval(0,-8,34,9,wine,gold,3);oval(0,-8,29*S((t-.66)/.47),6,ruby);
     pair(()=>path('M-32 -4C-58 -14 -44 8 -22 7M-14 2L-4 9',null,gold,3));
    });
    for(let j=0;j<3;j++){
     const p=(t-.14-.18*j)/.69;
     stream(u=>[X+(78-X)*u,H+(8-H)*u-(67+12*j)*sin(PI*u)],p,4,.36);
    }
    stream(u=>[73-74*u,8-23*u-31*sin(PI*u)],(a+.36)/.36,6,.51,gold);
   }else if(id===1){
    const bite=S((t-.27)/.29);
    fade(1-S((t-.6)/.48),()=>at(X,H,-.25,S(t/.25),()=>{
     for(const dir of [-1,1]){
      c.save();c.scale(1,dir);
      at(0,-37+24*bite,0,1,()=>{
       path('M-64 -32Q0 -12 64 -32L44 -4Q0 11 -44 -4Z',wine,ruby,3);
       pair(()=>{
        path('M-55 -19Q-51 12 -23 32Q-35 6 -29 -7Z',wash(-19,50,ink,white,rose),gold,2);
        path('M-24 -5L-14 11L-4 -2Z',light);
       });
      });c.restore();
     }
    }));
    for(let j=-1;j<=1;j++){
     const p=(a+.46-.1*j)/.46;
     stream(u=>[X*(1-u),H*(1-u)-11*u+(j*44+10*sin(10*u+j))*sin(PI*u)],p,7,.65,j?ruby:ink);
    }
   }else if(id===2){
    for(let j=-1;j<=1;j++){
     const p=(a+.91-.15*j)/.91;
     const flight=u=>[X*(1-u),H*(1-u)-21*u+(j*43-9)*sin(PI*u)+6*sin(13*u)];
     stream(flight,p,2,.28,'#cf57fc');
     if(p>=0&&p<1)at(...flight(p),-.15+j*.39,.8,()=>{
      pair(()=>at(0,0,.49*sin(34*t+j),1,()=>{
       path('M0 -4Q-10 -27 -40 -22Q-28 -17 -29 -4Q-17 -8 -15 5Q-8 2 0 14Z',deep,ink,2);
       path('M-29 -5L-16 -15L-15 4',null,ink);
      }));
      bead(0,8,6);
     });
    }
   }else if(id===3){
    const spin=S((t-.31)/.27)-S((t-1.22)/.29);
    at(71,0,1.59*spin-.76,S(t/.31),()=>{
     path('M-7 -45H7V-36Q28 -22 11 -10C43 8 25 35 0 35C-25 35 -43 8 -11 -10Q-28 -22 -7 -36Z',wash(-45,80,gold,wine,ruby,wine),gold,2);
     path('M-15 -10H15M-13 -44H13M-14 11H14M0 0V25M-11 20L11 2',null,gold,3);
     oval(0,11,17,17,null,ink,1.5);
    });
    for(let j=0;j<3;j++){
     const p=(t-.33-.15*j)/.69;
     stream(u=>[X+(101-X)*u,H+(-34-H)*u+24*sin(j*2+u*11)*sin(PI*u)],p,3,.55);
    }
    const k=S((a+.34)/.34);
    if(t>1.36)at(41*(1-k),-30+17*k-35*sin(PI*k),0,1-k*.4,()=>{
     mist(0,0,28,gold);oval(0,0,9,9,ink,gold,2);spark(0,0,.2,1.05);
    });
   }else if(id===4){
    for(let j=0;j<5;j++){
     const k=S((t-.24-.153*j)/.17);
     at(X-32*j,41,0,k,()=>{
      path('M-22 5L-12 -7L-3 -4L4 -13L21 4Z',wine,ruby,2);
      spark(0,-8,.1,.9);
     });
    }
    at(78,17,0,S(t/.47),()=>{
     for(let j=0;j<7;j++){
      const h=(53+15*sin(12*t+j))*S((t-.9)/.45);
      silk(u=>[(j-3)*7+8*u*sin(9*u+t*5+j),-8-h*u],6,0,1,j%2?ruby:gold);
     }
     pair(()=>path('M-32 -11H-45V-25H-35V-11M-18 12L-25 31',null,ink,5));
     path('M-36 -12H36L27 17H-27Z',wash(-12,29,gold,deep,ink),gold,2);
     path('M-26 -5H-14V6H-20V1M26 -5H14V6H20V1M0 -4L7 3L0 10L-7 3Z',null,gold,2);
    });
    stream(u=>[78*(1-u),-26-27*sin(PI*u)],(a+.36)/.36,6,.48,ink);
   }else if(id===5){
    const f=S((t-.08)/.48),p=S((t-.56)/.9),x=(X-48)*f*(1-p);
    fade(1-S(a/.2),()=>at(x,H*f-53*sin(PI*p),-PI*S((t-.54)/.42),S(t/.16),()=>{
     path('M-43 -8H29L63 0L29 8H-43Z',t<.56?deep:wine,ink,2);
     path('M-43 0H60L28 7H-43Z',t<.56?light:ruby);
     path('M-53 -22L-42 0L-53 22M-42 0H-76',null,gold,5);
     spark(58,0,.3,.9);
    }));
    if(t>.56){
     for(const j of [-1,1])silk(u=>[(X-9)*(1-u),H-(53+j*13)*sin(PI*u)],3,max(0,p-.6),p,j<0?ruby:ink);
    }
   }else if(id===6){
    const ext=S((t-.09)/.42)-S((t-1.09)/.49),n=17*ext;
    for(let j=0;j<n;j++){
     const u=j/17,k=t>.51+(16-j)*.059;
     at(14+(X-14)*u,H*u+22*sin(PI*u)*sin(6*t+3*u),.18*sin(7*u+t*4),1,()=>{
      oval(0,0,10,j%2?4:8,null,wine,6);
      oval(0,0,10,j%2?4:8,null,k?ruby:gold,3);
      if(k)spark(0,0,0,.6);
     });
    }
    at(14+(X-14)*ext,H*ext+22*sin(PI*ext)*sin(6*t+3*ext),0,S(t/.23),()=>{
     path('M-15 0Q-13 -31 11 -20L22 -8Q3 -18 0 -3M-15 0Q-13 31 11 20L22 8Q3 18 0 3',deep,gold,2);
     if(t>.49)bead(5,0,12);
    });
   }else if(id===7){
    const p=S((t-.16)/1.67),flight=u=>[X*(1-u)-42*sin(4*PI*u),H-40*sin(2*PI*u)-14*u];
    stream(flight,p,3,.64);
    for(let j=1;j<=10;j++)if(p>j*.035)spark(...flight(p-j*.035),j,.67-j*.045,ink);
    fade(1-S(a/.23),()=>at(...flight(p),-.48+.58*sin(t*5),S(t/.41),()=>{
     pair(()=>{
      c.scale(.67+.31*cos(t*23),1);
      path('M0 0C-63 -72 -56 -1 -18 2C-56 23 -23 47 0 4Z',wash(-38,70,ink,wine,deep,ruby),light,1.6);
      path('M0 0L-36 -21L-26 -4ZM0 0L-26 20L-15 6Z',ruby,rose);
      oval(-34,-15,6,7,deep,gold);spark(-34,-15,.13,.54);
      path('M0 -1Q-7 -29 -14 -21',null,gold,1.6);
     });
     bead(0,2,7);
    }));
   }else if(id===8){
    const p=S((t-.28)/1.38),leap=u=>[X*(1-u),32-95*sin(PI*u)-44*u];
    ripple(X,35,54*S(t/.74)*(1-p),2,ink);
    for(let j=0;j<3;j++)silk(u=>[X*(1-u),33+j*6-12*sin(u*15+t*5)],3,0,p,ink);
    stream(leap,p,4,.49);
    fade(1-S(a/.22),()=>at(...leap(p),.93*cos(PI*p),S(t/.33),()=>{
     const tail=17*sin(t*18);
     path('M14 0Q35 -3 48 '+(tail-21)+'Q47 '+tail+' 38 '+tail+'Q51 '+tail+' 46 '+(tail+21)+'Z',rose,gold,2);
     path('M-37 0Q-20 -22 7 -15L22 -24L15 -9L33 0Q-22 34 -37 0Z',wash(-19,36,gold,ruby,wine),gold,1.7);
     path('M-18 -11Q-5 -2 -16 11M-6 1L12 20L7 3Z',rose,gold,1.3);
     oval(-24,-3,3,3,deep,white);bead(-38,0,6);
    }));
    spray(0,4,61,17,a+.09,ink);
   }
   if(pulse>0){
    mist(1,-12,49*flash,rose);spark(1,-12,.1,2.3*flash);
    for(let j=0;j<5;j++){
     const b=j*T/5+t;
     spark(42*cos(b)*pulse,-12+39*sin(b)*pulse-15*pulse,b,.78,light);
    }
   }
  });
 }
 if(id>=guardAuraStart){
  paintGuardAura(id-guardAuraStart);
  c.restore();
  return;
 }
 function paintGuardAura(id){
  const gold='#ffe099',steel='#172232',rise=S((t-.1)/.69),settle=S((a-.34)/.54);
  const lacquer=wash(-64,122,light,ink,deep,steel,ink);
  if(front)fade(settle,()=>at(80,-54+sin(t*3),0,.79,()=>{
   mist(0,0,26,ink+'a2');
   path('M0 -17L15 -10Q15 10 0 17Q-15 10 -15 -10Z',steel,light,1.6);
   path([
    'M0 9Q-10 -1 0 -10Q10 -1 0 9M-10 -3Q-10 6 0 9Q10 6 10 -3',
    'M-9 -8Q-9 1 0 5Q9 1 9 -8M-9 1L0 10L9 1',
    'M-9 -9Q11 -8 5 6L-9 -9ZM-7 -1L5 7L2 11',
    'M-8 -6H8M-8 0H-2M2 0H8M-7 6H7',
    'M-9 6V-6L0 -10L9 -6V6M-4 8V-2H4V8',
    'M0 -11L4 -4L0 6L-4 -4ZM-6 5H6M0 5V11',
    'M-6 0V-4A6 6 0 0 1 6 -4V0M-8 0H8V8H-8Z',
    'M-9 -4L-2 -10L3 -3L-4 0Z M-4 0L1 4L3 8L8 5',
    'M-10 0Q0 -15 10 0ZM0 -9V7Q-3 12 -6 6'
   ][id],null,ink,2.3);
  }));
  fade(1-settle,()=>{
   if(!front)mist(0,-9,103,ink+'68');
   if(id===0){
    if(!front){
     ripple(0,49,93*rise,2,gold);
     for(let j=-3;j<=3;j++){
      const k=S((a+.98-.14*abs(j))/.48);
      at(0,45,-j*(.48-.22*S((a+.41)/.52)),k,()=>{
       path('M0 0Q-47 -43 0 -127Q47 -43 0 0Z',wash(-120,120,light,ink+'66',deep),gold,2);
       path('M0 -10V-119M-12 -79L0 -98L12 -79',null,light,1.6);
      });
     }
    }else pair(()=>{
     at(0,53,.38*S((a+.4)/.46),rise,()=>{
      path('M0 0Q-64 2 -82 -63Q-46 -58 0 0Z',lacquer,gold,2);
      path('M0 0Q-62 -7 -76 -55',null,light,1.7);
      spark(-78,-56,.3,1+flash);
     });
    });
   }else if(id===1){
    if(!front)pair(()=>{
     for(let j=0;j<9;j++){
      const x=32+4*j,h=61+22*sin(j*7+9*t)+35*flash;
      silk(u=>[x+11*sin(6*u+t*7+j)*u,48-6*j-u*h],9,0,rise,'#ff5926');
     }
    });
    else pair(()=>{
     for(let j=0;j<3;j++){
      const k=S((a+.62-j*.18)/.26);
      at(0,-6+j*20,0,k,()=>{
       path('M-4 9Q-65 13 -65 -42L-48 -23L-52 -46Q-36 -6 -4 9Z',lacquer,ink,2);
       path('M-61 -32Q-51 2 -9 8',null,light,2);
       spark(-5,9,0,k*.76);
      });
     }
    });
   }else if(id===2){
    const fold=S((a+.38)/.43);
    pair(()=>{
     for(let j=0;j<7;j++){
      if(front!==(j>=4))continue;
      at(-29,-19+6*j,1.13-j*.33-fold*(j<4?.23:.59),rise*(j<4?1:.77-j*.045),()=>{
       path('M0 0Q-18 -27 -80 -22L-59 -11L-68 -10Q-45 10 0 0Z',wash(-25,34,ink,deep,steel),ink,1.2);
       path('M0 0Q-23 -10 -70 -20',null,light,1);
      });
     }
     if(front)at(-59+24*fold,-26,-1.18-.83*fold,rise*.87,()=>{
      path('M0 0Q-34 -26 -89 0Q-28 20 0 0Z',lacquer,ink,1.8);
      path('M0 0H-84M-45 -7L-55 0L-45 7',null,light);
     });
    });
   }else if(id===3){
    if(!front){
     at(0,-17,.58*(1-S(t/1.62)),rise*.85,()=>{
      for(const r of [55,59,88,91])oval(0,0,r,r,null,r===88?gold:ink,1.4);
      for(let j=0;j<8;j++)at(0,0,j*PI/4,S((t-[.16,.44,.69,.91,1.1,1.26,1.4,1.52][j])/.16),()=>{
       for(let m=0;m<3;m++){
        const y=-82+7*m;
        path('M-16 '+y+(j&(1<<m)?'h32':'h13m6 0h13'),null,light,4);
       }
       spark(0,-90,0,.56);
      });
     });
    }else at(37,17,t*3,S((a+.34)/.38),()=>{
     oval(0,0,23,23,steel,gold,2);
     path('M0 -22A22 22 0 0 1 0 22A11 11 0 0 1 0 0A11 11 0 0 0 0 -22',light);
     oval(0,-11,3,3,light);oval(0,11,3,3,steel);
    });
   }else if(id===4){
    if(!front){
     pair(()=>{
      for(let j=0;j<5;j++)at(-64,43-24*j,0,S((a+1.37-.19*j)/.29),()=>{
       path('M-17 11L-21 -7L-12 -13H18L15 11Z',lacquer,gold,1.6);
       path('M-18 -6L-9 -3L-5 10M-9 -3L1 -12M10 -11V9',null,steel,2);
      });
     });
     at(0,-65-21*(1-S((a+.25)/.25)),0,S((a+.48)/.24),()=>{
      path('M-97 -19L-70 -10H70L97 -19L84 3L60 7H-60L-84 3Z',lacquer,gold,2);
      path('M-28 -3L0 -25L28 -3L0 14Z',steel,gold,2);spark(0,-5,0,1.4);
     });
    }else pair(()=>spray(-66,45,46,12,a+.05));
   }else if(id===5){
    if(!front){
     for(let j=-2;j<=2;j++){
      const k=S((a+1.13-(j+2)*.21)/.31);
      at(0,48,j*(.24+.19*S((a+.54)/.54)),k,()=>{
       const L=144-7*abs(j);
       path('M-8 -36V-'+(L-23)+'L0 -'+L+'L8 -'+(L-23)+'V-36Z',wash(-L,L,light,ink,deep),light,1.5);
       path('M0 -37V-'+(L-6)+'M-8 -91L0 -106L8 -91',null,white,2);
       path('M-20 -46Q0 -27 20 -46L0 -26ZM0 -29V-5',deep,gold,4);
       spark(0,-L,.1,.86+flash);
      });
     }
    }else if(a>-.25)pair(()=>silk(u=>[90*sin(1.09*u),48-121*u],2,0,S((a+.25)/.3)));
   }else if(id===6){
    for(let j=0;j<2;j++)for(let n=0;n<38;n++){
     const b=(n-19)*T/38,k=S((t-.059*(19-abs(n-19))-.11)/.18);
     if((cos(b)>=0)!==front)continue;
     at(70*sin(b),7+(j?-1:1)*32*sin(b)-10*cos(b)+19*(1-k),j?-.41:.41,k,()=>{
      oval(0,0,9,n%2?3:6,null,steel,5);oval(0,0,9,n%2?3:6,null,n%2?gold:light,2.5);
     });
    }
    if(front)at(0,-3,0,S((a+.21)/.22),()=>{
     path('M-9 0V-8A9 9 0 0 1 9 -8V0',null,gold,5);
     path('M-16 -3H16V14L0 22L-16 14Z',lacquer,light,2);spark(0,7,0,1.3);
    });
   }else if(id===7){
    const stars=[[-80,-43],[-66,-81],[-24,-91],[-12,-58],[23,-62],[51,-75],[82,-55]];
    stars.forEach(([x,y],j)=>{
     const q=S((t-.18-j*.2)/.2),v=S((a+.42-.018*j)/.37);
     if(!front){
      if(j<6)silk(u=>[x+(stars[j+1][0]-x)*u,y+(stars[j+1][1]-y)*u],1.4,0,q);
      mist(x,y,q*24,ink);spark(x,y,.18,q*1.36);
     }
     fade(front ? .28 : .87,()=>{
      const X=x+6*sin(t*5+j);
      brush(u=>[x+(X-x)*u,y+(51-y)*u],6,ink+'a8',0,v);
      silk(u=>[x+(X-x)*u,y+(51-y)*u],1.1,0,v);
      spark(X,y+(51-y)*v,0,v*.95);
     });
    });
   }else if(id===8){
    if(!front){
     const k=S((t-.5)/.42);
     at(0,-64,0,rise,()=>{
      path('M0 99V-37',null,gold,4);
      c.scale(.11+.89*k,1);
      for(let j=-4;j<4;j++){
       const x=j*24;
       path('M0 -31Q'+x+' -21 '+x+' 8q12 -9 24 0Q'+(x+24)+' -21 0 -31Z',wash(-31,39,light,j%2?ink:deep,ink),light,1.4);
       spark(x,8,0,.51);
      }
      spark(0,-35,0,.98);
     });
    }else pair(()=>{
     for(let j=0;j<5;j++){
      const v=((t+.12*j)% .63)/.63;
      fade(S((t-.88)/.35)*(1-v),()=>at(72+23*(j%2),-56+117*v*v,0,.9,()=>{
       path('M0 -12Q7 3 0 5Q-7 3 0 -12Z',ink,light);
      }));
     }
     ripple(81,51,19*S((a+.16)/.45),1.5);
    });
   }
  });
 }
 if(id>=pierceStart){
  paintPierce(id-pierceStart);
  c.restore();
  return;
 }
 function paintPierce(id){
  const gold='#ffdb89',dark='#101828',metal=wash(-50,98,light,ink,deep,dark,gold);
  const charge=S((a+.52)/.52),split=S((a+.02)/.29),settle=S((a-.29)/.58);
  function gleam(x,y,k=1){
   mist(x,y,k*32,ink+'c7');spark(x,y,.13,k*1.65);spark(x,y,1.7,k*1.28,light);
  }
  function rivet(x,y,r=3){
   oval(x,y,r,r,dark,gold,1.2);oval(x-.7,y-.9,r*.51,r*.51,light);
  }
  function line(x,y,X,H,w,col){
   c.beginPath();c.moveTo(x,y);c.lineTo(X,H);c.lineWidth=w;c.strokeStyle=col;c.stroke();
  }
  function sparks(x,y,angle,dt){
   const q=S(dt/.47);
   if(q<=0||q>=1)return;
   fade(1-q,()=>at(x,y,angle,1,()=>{
    for(let j=0;j<14;j++){
     const b=1.36*sin(j*17),r=q*(39+20*sin(j*4));
     at(r*cos(b),r*sin(b)+19*q*q,b+j*q*6,.35+.43*abs(cos(j)),()=>{
      path('M-8 0L3 -3L9 1L0 4Z',j%2?ink:gold,light,.9);
     });
    }
   }));
  }
  if(front)fade(settle,()=>at(-83,-9+sin(3*t),0,.73,()=>{
   path('M0 -18L17 -10V4L0 18L-17 4V-10Z',dark,gold,1.8);
   path([
    'M-13 0H13L0 -5L-8 0L0 5L13 0',
    'M-12 -6L-3 8L-4 -3L0 1L5 -4L3 8L12 -6',
    'M-11 0L6 -9M-10 5L10 -5M-5 9L12 0',
    'M0 -13Q14 1 6 7L0 10L-8 4L-6 -6L0 0Z',
    'M-11 -9H11V-3H-11ZM0 -3V11M-10 4H10',
    'M-12 3L12 -4L7 1M-5 -8V8M1 -9V9M7 -8V6',
    'M-12 0H8L2 -7M8 0Q6 12 -3 5',
    'M-10 -6L12 0L-10 6L-5 0ZM-3 -4V4',
    'M0 -13Q10 -1 0 3Q-10 -1 0 -13ZM-11 5H11M0 4V11'
   ][id],null,ink,2.4);
  }));
  fade(S(t/.31)*(1-settle),()=>{
   if(!front)mist(104,-21,106,ink+'75');
   if(id===0){
    if(!front)at(122,-18,.12,1,()=>pair(()=>{
     at(0,0,.16*split,1,()=>{
      c.translate(5*split,-13*split);
      path('M0 -60L43 -43L49 6L28 40L0 62V14L10 4L0 -5L5 -15L0 -22Z',metal,gold,2.6);
      path('M5 -51L36 -38L41 5L24 34L5 48M5 -23L22 -31L36 -18L31 5L11 12L23 34',null,light,1.7);
      rivet(34,-35);rivet(23,30);
     });
    }));
    if(front){
     const X=18+104*charge+66*split;
     for(let j=0;j<2;j++)silk(u=>[X-159+159*u,-18+18*sin(10*u-14*t+j*PI)*sin(u*PI)],2.9);
     at(X,-18,0,1,()=>{
      path('M-79 0L-46 -13L0 0L-46 13Z',metal,gold,2);
      path('M-79 0L-46 -13L0 0Z',light);
      path('M-59 0L-43 -5L-20 0L-43 5Z',deep,gold);
     });
     fade(charge,()=>gleam(122,-18,.5+flash));sparks(122,-18,0,a);
    }
   }else if(id===1){
    if(!front)at(100,-16,0,1,()=>pair(()=>{
     at(6*split,-19*split,.32*split,1,()=>{
      path('M0 -29Q14 -27 17 -51L46 -39Q29 -8 49 3L34 42L0 53Z',metal,light,2);
      path('M2 -23L31 -32M3 18L33 7M3 34L31 21',null,gold,3);
      for(let j=0;j<3;j++)rivet(24+split*(21+11*j),j*21-26-33*split);
     });
    }));
    if(front)at(99,43-29*charge-16*split,0,1,()=>{
     pair(()=>{
      path('M4 17Q53 -10 30 -75Q79 -17 36 23Z',wash(-73,93,light,gold,ink,deep),gold,2);
      path('M15 13Q51 -10 37 -56Q60 -8 23 17Z',light);
      silk(u=>[32+29*u+6*sin(u*8+t*12),21-88*u],5,0,charge);
      sparks(28,-21,-1.1,a);
     });
     path('M-35 11L0 -5L35 11L0 31Z',deep,gold,2);gleam(0,6,.57+flash);
    });
   }else if(id===2){
    for(let j=0;j<3;j++){
     const dt=t-[.63,1.02,1.44][j],u=S((dt+.31)/.53),Y=-53+36*j;
     if(!front)for(let m=0;m<4;m++)at(83+25*m+(j%2)*10,Y,0,1,()=>{
      const push=S((dt+.062-m*.04)/.18);
      c.translate(0,-9*push);
      path('M-13 -19H13V3Q0 20 -13 3Z',metal,ink,1.3);
      path('M-9 -9V1Q0 12 9 1V-9',null,light,1);rivet(0,-11,2);
     });
     if(front)fade(S((dt+.36)/.16),()=>at(0,Y+4,-.061,1,()=>{
      const X=26+176*u;
      silk(q=>[25+q*(X-25),6*sin(q*8+9*t)*(1-q)],2.3);
      path('M'+X+' 0l-89 -3 -14 3 14 3Z',light,ink,1);
      oval(X-90,0,4,1.3,deep);gleam(X-4,0,.58+exp(-abs(dt)*15));
     }));
    }
   }else if(id===3&&front){
    at(96,-13,0,1,()=>{
     path('M-48 -43L-19 -56Q0 -30 19 -56L48 -43L41 32L0 57L-41 32Z',metal,gold,2);
     for(let j=0;j<8;j++)at(0,0,T*j/8,1,()=>rivet(0,-38));
     oval(0,0,33,33,deep,gold,2);
     const v=S((t-.27)/.35);
     fade(1-S((a+.19)/.26),()=>at(-53*(1-v),-38*(1-v),-.95*(1-v)+.14,v,()=>{
      path('M-16 -39H16V39L0 32L-16 39Z',gold,'#fff5b6',2);
      path('M-11 -28H11M-9 -24H9M0 -22V22M-10 -13L9 -5L-8 8L12 13M8 -18L-8 -1L6 4L-6 19',null,'#ae2924',2.7);
     }));
     const r=31*S((t-.69)/1.06);
     if(r>.2){
      oval(0,0,r,r,dark,light,2);
      for(let j=0;j<14;j++)at(0,0,T*j/14,1,()=>{
       silk(u=>[7*sin(u*6+t*14+j),-r+3-(9+13*sin(j*19+t*4)**2)*u],4);
      });
      fade(charge,()=>{oval(0,0,r*.7,r*.7,null,ink,1.6);gleam(0,0,.6+flash)});
     }
    });
   }else if(id===4&&front){
    at(96,0,0,1,()=>{
     for(let j=0;j<3;j++)pair(()=>at(3+14*S((a-.056*j)/.17),j*15+5*split,-.05*split,1,()=>{
      path('M0 0H55L45 12H5Z',metal,gold,1.6);rivet(37,6);
     }));
     const k=S((a+.08)/.24);
     at(0,-15+48*k,0,1,()=>{
      path('M-9 -24H9V0L0 26L-9 0Z',ink,light,2);
      path('M0 -24V24L9 0V-24Z',deep,gold);
     });
     at(0,-60-33*(1-charge)+24*k,.27*(1-charge),1,()=>{
      path('M-96 -5H0V6H-96Z',deep,gold,2);
      path('M-30 -21H30L36 -14V14L30 21H-30Z',wash(-22,44,light,ink,deep,dark),gold,2);
      path('M-20 -19V20M21 -19V20',null,gold,3);rivet(0,0,9);
     });
     gleam(0,-39+29*k,flash);sparks(0,25,PI/2,a+.02);
     fade(k,()=>ripple(0,46,73*split,2.2));
    });
   }else if(id===5){
    if(!front)for(let j=0;j<3;j++){
     const dt=a+.54-.27*j,k=S(dt/.22);
     at(65+j*49,-16,0,S((t-.18*j)/.31),()=>{
      for(const b of [0,PI])at(0,0,b,1,()=>{
       c.translate(0,-11*k);
       path('M-16 0Q-23 -44 0 -57Q22 -48 16 0L4 -12L0 -3L-5 -9Z',deep+'dd',ink,2);
       path('M-9 -11Q-12 -42 0 -50Q13 -34 9 -11',null,light,1.4);
       rivet(0,-29);
      });
      sparks(0,0,0,dt);gleam(0,0,exp(-abs(dt)*7));
     });
    }
    if(front){
     const x=19+Math.min(181,Math.max(0,(a+.79)*49/.27));
     at(x,-16,0,.29+.71*S((x-19)/109),()=>{
      path('M0 0L-31 -7H-125V7H-31Z',metal,light,1.5);
      path('M0 0L-31 -7H-125V0Z',white);
      path('M-137 -23L-118 0L-137 23M-128 0H-164',null,gold,5);
      silk(u=>[-176+176*u,0],2.4);gleam(0,0,.92);
     });
    }
   }else if(id===6&&front){
    const v=S((t-.19)/.73),pull=S((t-1.15)/.57);
    at(146,-14,0,1,()=>{
     for(let j=-1;j<=1;j++)if(j)at(0,j*38,.14*j*pull,1,()=>{
      path('M-28 -16H28L34 9L0 18L-34 9Z',metal,light,2);
      rivet(0,0,6);
     });
     path('M-24 -25L-35 0L-23 23M24 -25L36 3L22 25',null,gold,3);
    });
    const x=20+126*v-75*pull;
    at(146-75*pull,-14+19*pull,-.63*pull,1,()=>{
     path('M-33 -17L34 -17L26 14L0 23L-25 14Z',deep,gold,2);oval(0,0,10,10,dark,light,3);
    });
    for(let j=0;j<12;j++){
     const q=j/12;
     oval(10+q*(x-10),-14+19*pull*q+10*sin(q*PI)*(1-pull),6,j%2?2.8:4.6,dark,ink,1.9);
    }
    at(x,-14+19*pull,0,1,()=>{
     path('M-7 0H16C46 -4 33 -43 9 -30L2 -18L16 -22',null,light,5);
     path('M1 -16L6 -34L16 -20Z',gold,light,1);
     gleam(0,0,.53+exp(-abs(t-.92)*16));
    });
    sparks(128,-13,PI,a+.2);
   }else if(id===7){
    if(!front)at(133,-16,.12,1,()=>{
     for(let j=0;j<6;j++)at(0,0,T*j/6,1,()=>{
      c.translate(0,-14*split);
      path('M-28 -46H28L7 -11H-7Z',metal,gold,2);rivet(0,-36);
     });
    });
    if(front){
     const x=40+93*charge+49*split;
     at(x,-16,0,1,()=>{
      path('M0 0L-89 -34L-106 0L-89 34Z',metal,light,2);
      for(let j=0;j<6;j++){
       const r=7+5*j;
       oval(-r*2.6,0,5,r,null,ink,2);
       const b=t*9+t*t*5+j*.64;
       at(-r*2.6,r*cos(b),b,.42,()=>path('M0 -17L9 0L0 17L-9 0Z',light,gold,2));
      }
      silk(q=>[-92+92*q,29*(1-q)*sin(q*14+t*18)],3);gleam(0,0,.85+flash);
     });
     sparks(133,-16,0,a);
    }
   }else if(id===8&&front){
    at(104,-10,0,1,()=>{
     for(let j=0;j<3;j++)at(0,j*10,0,1,()=>{
      path('M-59 -6L-36 -14H37L62 -4L40 8H-43Z',wash(-14,22,gold,'#ba6a29','#503023'),gold,1.4);
      rivet(-32,0);rivet(34,0);
     });
     for(const b of [.402,1.048,1.69]){
      const dt=t-b,u=S((dt+.35)/.35);
      if(dt<0&&dt>-.35)at(0,-90+75*u*u,0,1,()=>{
       path('M0 -19Q-21 9 0 12Q21 9 0 -19Z',ink,light,1.9);spark(-3,1,.22,.56);
      });
      if(dt>=0&&dt<.6)fade(1-S(dt/.6),()=>ripple(0,-9,53*S(dt/.43),1.9));
     }
     if(a>-.25){
      const v=S((a+.25)/.25);
      silk(q=>[1.6*sin(q*16+t*7),-93+(84*v+66*split)*q],5);
      fade(split,()=>{oval(0,-8,13,5,dark,light,2);gleam(0,-8,.88);ripple(0,56,48*split,2)});
      for(let j=-5;j<=5;j++)oval(j*12*split,-10-36*sin(PI*split)*abs(sin(j*7)),2,4,ink,light,1,j*.22);
     }
    });
   }
  });
 }
 if(id>=comboStart){
  paintCombo(id-comboStart);
  c.restore();
  return;
 }
 function paintCombo(id){
  const gold='#ffda88',dark='#15142e',steel=wash(-33,65,light,ink,deep,dark,gold);
  const times=beats[id],settle=S((a-.27)/.57);
  function star(x,y,k){
   mist(x,y,k*26,ink+'ac');spark(x,y,.22,k*1.54);spark(x,y,1.79,k,light);
  }
  function segment(x,y,X,H,w,col){
   c.beginPath();c.moveTo(x,y);c.lineTo(X,H);c.lineWidth=w;c.strokeStyle=col;c.stroke();
  }
  function arc(x,y,r,start,end,w,col=ink){
   silk(q=>[x+r*cos(start+(end-start)*q),y+r*sin(start+(end-start)*q)],w,0,1,col);
  }
  function steelBlade(){
   path('M-25 0L21 -6L48 0L21 6Z',steel,light,1.6);
   path('M-23 0H48L21 5Z',light);
   path('M-19 -13L-23 0L-19 13M-23 0H-42',null,gold,3.4);
   oval(-41,0,3,3,ink,gold);
  }
  if(front)fade(settle,()=>at(80,-7+1.4*sin(4*t),0,.79,()=>{
   path('M-18 0L-10 -14H8L20 0L8 14H-10Z',deep,gold,1.7);
   path([
    'M-6 -5A5 5 0 1 0 -6 5A5 5 0 0 0 -6 -5M4 -5A5 5 0 1 0 4 5A5 5 0 0 0 4 -5',
    'M-11 5L-5 -7M-4 7L2 -7M3 7L10 -5',
    'M-11 0L0 -4L11 0L0 4ZM0 -10V10',
    'M-9 -8V7L-5 5M-2 -9V9L2 7M5 -7V7L9 5',
    'M-12 5L-7 -4L-3 5L2 -9L6 4L10 -3',
    'M-10 -6H8L-9 6H10M6 3L11 6L6 9',
    'M-12 4Q-3 -13 2 -2T12 -4',
    'M-9 -5H9M-12 0H12M-9 5H9M-5 -8V8',
    'M-12 -3L-4 3L5 -5M-3 3L3 7L12 0'
   ][id],null,light,2.1);
  }));
  fade(S(t/.29)*(1-settle),()=>{
   if(!front)mist(78,-15,96,ink+'5a');
   for(let j=0;j<times.length;j++){
    const d=t-times[j],k=S((d+.31)/.31),hit=exp(-abs(d)*18);
    if(d<-.4)continue;
    if(id===0&&front){
     const x=22+(29+j*53)*k,y=-13-(j%2?49:4)*k-31*sin(PI*k);
     fade(S((d+.36)/.23),()=>at(x,y,7*t-j,1,()=>{
      oval(0,0,35,35,deep+'9e',gold,3);
      oval(0,0,27,27,null,light,1.5);
      for(let n=0;n<6;n++)at(0,0,T*n/6,1,()=>{
       path('M-4 -35L0 -44L6 -34L0 -29Z',gold,light);
       path('M0 -25Q18 -15 5 -6',null,ink,2);
      });
      oval(0,0,9,9,ink,gold,2);star(0,0,.52+hit);
      arc(0,0,40,.3,4.2,2.2);
     }));
    }else if(id===1&&front){
     const b=[-.84,.94,-.08][j],base=95+27*(j-1);
     fade(S((d+.23)/.21)*(1-S((d-.68)/.42)),()=>at(base,-18,b,1,()=>{
      for(let n=-1;n<=1;n++)silk(q=>[n*7-14*sin(PI*q),-91+163*q],n?2.1:6,0,k,n?ink:'#feb838');
      if(j===2)at(8,-76+120*k,.41,1,()=>{
       path('M-57 0H20',null,gold,6);
       path('M-4 -27Q21 0 -4 27Q46 43 41 0Q47 -41 -4 -27Z',steel,light,2);
       path('M27 -31Q49 0 27 31',null,gold,4);
       oval(6,0,7,7,deep,gold,2);
      });
      star(0,20,hit+.24);spray(0,28,71,13,d);
     }));
    }else if(id===2&&front){
     const x=19+(26+j*32)*k,y=7+(-22+(j%2?25:-36))*k;
     fade(S((d+.31)/.15),()=>{
      const col=j%2?'#f595d9':ink;
      silk(u=>[x-67*(1-u),y+(-1)**j*30*(1-u)**2],2.6,0,1,col);
      at(x,y,.52*sin(4*t+j)-.2,.88,()=>{
       path('M-28 0L0 -11L33 0L0 11Z',steel,light,1.6);
       path('M-18 0H33L0 10Z',col);oval(-13,0,4,4,dark,gold,1.3);
       path('M-28 0Q-48 -15 -49 -4L-43 4L-52 10Z',deep,ink,1.5);
      });
      star(x+20,y,.36+hit);
     });
    }else if(id===3&&front){
     const col=['#72eaff','#ff7134','#cc94ff'][j];
     at(55+j*55,-18-12*(j%2)-18*(1-k),.13*(j-1),S((d+.34)/.25),()=>{
      path('M-17 -31H17V27L7 32L-17 28Z',dark,col,2);
      path('M-11 -23H11M-9 21H9',null,col,1.9);
      c.font='bold 24px serif';c.textAlign='center';c.fillStyle=light;c.fillText(['水','火','雷'][j],0,7);
      if(!j){
       for(let n=0;n<3;n++)arc(0,0,32+n*4,t*5+n*2,t*5+n*2+2.6,3,col);
      }else if(j===1){
       pair(()=>silk(q=>[20+10*sin(7*q+t*9),36-91*q],5.6,0,1,col));
      }else{
       pair(()=>path('M9 -46L35 -21L24 -18L39 15L21 11L14 42',null,col,2.5));
      }
      star(0,-30,hit+.42);
     });
    }else if(id===4&&front){
     const x=37+j*33,H=36+j*18,p=S((d+.15)/.21);
     at(x,44,0,1,()=>{
      fade(p,()=>{
       c.scale(1,p);
       path('M-17 0L-12 -'+(H*.58)+'L9 -'+H+'L17 -'+(H*.5)+'L14 0Z',wash(-H,H,light,ink,deep,dark),gold,1.5);
       path('M9 -'+H+'L0 -6L15 -14L17 -'+(H*.5)+'Z',deep);
       path('M-12 -'+(H*.58)+'L6 -'+(H*.77)+'L-4 -8',null,light,1.8);
       star(9,-H,hit+.39);spray(0,-20,58,11,d);
      });
     });
     silk(q=>[17+33*(j+q),43+4*sin(q*5+t*7)],2.4,0,k);
    }else if(id===5&&front){
     const points=[[22,1],[164,-53],[51,-68],[173,16],[75,19]];
     const [x,y]=points[j],[X,H]=points[j+1];
     const point=q=>[x+(X-x)*q,y+(H-y)*q-17*sin(PI*q)];
     const span=j?times[j]-times[j-1]:.36,u=S((d+span)/span);
     silk(point,3.9,0,u);
     star(X,H,.44*u+hit);
     if(d>=-span&&(j===3||d<0)){
      at(...point(u),Math.atan2(H-y-17*PI*cos(PI*u),X-x),.94,steelBlade);
     }
    }else if(id===6&&front){
     const curve=u=>[23+157*u,6-27*u+(j===0?-1:1)*(j===2?27:58)*sin(PI*u*(j===2?2:1))];
     if(j<2)fade(.57*k,()=>silk(curve,3.1));
     const m=S((d+.4)/.4);
     if(j===2||t<times[j+1]-.4){
      const reach=.36+.64*m;
      const tip=u=>{const [x,y]=curve(u*reach);return [x,y+35*(1-m)*sin(u*7+7*t)]};
      for(let n=0;n<9;n++){
       const [x,y]=tip(n/9),[X,H]=tip((n+1)/9);
       at(x,y,Math.atan2(H-y,X-x),1,()=>{
        const L=Math.hypot(X-x,H-y);
        path('M1 -4L'+(L-2)+' -5L'+L+' 0L'+(L-2)+' 5L1 4Z',deep,ink,1.6);
        oval(0,0,3,3,light,gold);
       });
      }
      const [X,H]=tip(1);star(X,H,.64+hit);spray(X,H,65,13,d);
     }
    }else if(id===7&&front){
     if(!j)at(65,16,-.25,1,()=>{
      path('M-49 -24Q-39 -15 -30 -22H49L44 22H-49L-43 0Z',dark,gold,2);
 
       for(let n=0;n<6;n++){
        const v=t-times[n],z=v>0?7*sin(v*55)*exp(-8*v):0;
        const w=-14+n*5.6;
        path('M-42 '+w+'Q0 '+(w+z)+' 42 '+w,null,v>=0?light:ink,1.4);
       }
       for(let n=0;n<6;n++)oval(-36+n*13,19,1.5,1.5,gold);
     });
     const r=24+j*13;
     fade(k,()=>{arc(93,-29,r,-1.41,.77,2.5,j%2?light:ink);star(93+r,-29,.36+hit)});
    }else if(id===8&&front){
     const x=19+(42+j*40)*k,y=6-((j%2?71:31)+5*j)*k;
     fade(S((d+.3)/.19),()=>{
      silk(q=>[x-86+86*q,y+31*(1-q)+6*sin(6*q+4*t)],3);
      at(x,y,-.14,.83,()=>{
       path('M-33 2Q-12 -6 2 -3Q14 1 20 -7Q27 -13 33 -6L41 -4L30 -2Q16 13 -9 8Z',light,ink,1.7);
       oval(26,-6,1.6,1.6,deep);
       for(const side of [-1,1])at(-3,2,side*.45*sin(t*9+j),1,()=>{
        c.scale(1,side);
        path('M6 0Q-6 -25 -45 -32L-23 -18L-34 -20L-17 -9L-25 -10L-9 0Z',ink,light,1.6);
       });
      });
      star(x+20,y-6,hit);
     });
    }
   }
  });
 }
 if(id>=powerStart){
  paintPower(id-powerStart);
  c.restore();
  return;
 }
 function paintPower(id){
  const gold='#ffde89',dark='#16152e';
  const press=S((a+.43)/.43),burst=S(a/.43),settle=S((a-.3)/.56);
  const steel=wash(-58,110,light,ink,deep,dark,gold);
  function ray(x,y,X,H,w,col){
   c.beginPath();c.moveTo(x,y);c.lineTo(X,H);c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  function flare(x,y,k){
   mist(x,y,44*k,ink+'c8');spark(x,y,.12,2.3*k,light);spark(x,y,1.69,1.84*k,white);
  }
  function surge(x,y,r,n){
   if(a<0||a>.54)return;
   fade(1-burst,()=>{
    for(let j=0;j<n;j++){
     const b=T*j/n+.18,L=r*(.72+.23*sin(31*j));
     silk(u=>[x+L*cos(b)*(burst+.46*u),y+L*sin(b)*(burst+.46*u)],2.1,0,1,j%3?ink:gold);
    }
   });
  }
  function gem(x,y,b,k){
   at(x,y,b,k,()=>{
    path('M0 -27L14 -4L0 27L-14 -4Z',deep,light,1.6);
    path('M0 -27L6 -4L0 27L-6 -4Z',ink);
    path('M0 -27L-14 -4H6Z',light);
    path('M-14 -4H14L0 3Z',gold);
   });
  }
  // The lasting emblem stays on the hero, away from the hit and critical chance seals.
  if(front)fade(settle,()=>at(0,-111+sin(4*t),0,.79,()=>{
   path('M0 -17L6 -10L18 -9L13 1L15 10L5 10L0 17L-5 10L-15 10L-13 1L-18 -9L-6 -10Z',deep,gold,1.7);
   path([
    'M0 -12V12M-7 -7L0 -3L7 -7M-7 7L0 3L7 7',
    'M-9 -7L8 9M9 -7L-8 9M-11 -1L-8 -8L-2 -8M11 -1L8 -8L2 -8',
    'M4 -10Q-6 -3 6 9Q-13 5 -4 -7M-9 4L10 -5',
    'M0 -10A10 10 0 1 0 0 10A10 10 0 0 0 0 -10Q-9 -5 0 0T0 10',
    'M-9 -5V3L0 10L8 3V-6H-9ZM-3 -6V0M3 -6V0',
    'M0 -12V10M-10 -7L0 5L10 -7M-7 5H7',
    'M-10 8L2 -4L6 -9L11 -3L5 2L0 -4',
    'M0 -12L10 0L0 12L-10 0ZM0 -12V12M-10 0H10',
    'M-12 -7L0 0L12 -7L7 3L0 8L-7 3ZM0 -10V8'
   ][id],null,light,2.3);
  }));
  fade(S(t/.28)*(1-settle),()=>{
   if(!front){
    mist(61,-20,107,ink+'70');
    for(let j=0;j<12;j++){
     const b=2.4*j+t*.58,r=(47+39*(1-press)+11*sin(j*3))*(1+.77*burst);
     spark(61+r*cos(b),-18+.82*r*sin(b),b,.34+.31*sin(t*4+j),j%2?ink:gold);
    }
   }
   if(id===0){
    at(63,-21,0,1,()=>{
     if(!front){
      const r=64-17*press+30*burst;
      oval(0,0,r,r,null,gold,2);oval(0,0,r-6,r-6,null,ink,1);
      for(let j=0;j<12;j++)at(0,0,T*j/12+1.3*press+.3*burst,1,()=>{
       ray(0,-15,0,-r,1.3,ink);gem(0,-r,0,.29);
      });
      surge(0,0,81,12);
     }else{
      for(const b of [0,PI])at(0,0,b+.34*(1-press),1,()=>at(0,-17*(1-press),0,1,()=>{
       path('M0 -67L6 -48L4 -23H-4L-6 -48Z',deep,light,1.9);
       pair(()=>path('M0 -59Q31 -48 19 -28L6 -19L9 -29Q21 -39 0 -52Z',ink,light,1.2));
       path('M-12 -25H12L8 -13H-8Z',deep,gold,2);
      }));
      oval(0,0,16,16,deep,gold,2.6);gem(0,0,0,.62);flare(0,0,.34+.86*flash);
     }
    });
   }else if(id===1){
    at(69,-16,0,1,()=>{
     if(!front){
      for(let j=-5;j<=5;j++){
       const p=S((a+.04)/.29),x=11*j;
       silk(u=>[x*u+10*sin(u*6+j+9*t),26-(45+56*p-abs(j)*8)*u],6-abs(j)*.64,0,1,j%2?ink:'#ffb635');
      }
      surge(0,0,90,13);
     }else{
      pair(side=>{
       const q=S((t-(side>0 ? .68:.22))/(duration-(side>0 ? .68:.22)));
       at(0,0,-1.39+2.18*q-.14*burst,1,()=>{
        path('M-4 -51H4V69L0 77L-4 69Z',deep,gold,2);
        for(let j=0;j<4;j++)ray(-4,27+j*9,4,31+j*9,2,ink);
        path('M-10 -50Q11 -35 32 -64Q50 -37 34 -11Q12 -38 -9 -23Z',wash(-62,46,deep,ink,dark),light,2);
        path('M32 -64Q50 -37 34 -11L28 -18Q38 -36 26 -56Z',light);
        gem(2,-37,0,.39);
       });
      });
      flare(0,0,.42+flash);spray(0,0,105,23,a+.06,gold);
     }
    });
   }else if(id===2){
    at(65,-21,-.54,1,()=>{
     if(!front){
      for(const b of [0,PI])at(0,0,b,1,()=>at(22*burst,-4-14*burst,0,1,()=>{
       path('M-48 0A48 48 0 0 1 48 0Z',wash(-48,48,deep,ink),light,1.6);
       path('M-46 0Q-18 -49 37 -26Q-12 -62 -46 0Z',gold);
      }));
     }else{
      for(const b of [0,PI])at(0,0,b,1,()=>at(73*(1-press)+30*burst,0,1.13*(1-press),1,()=>{
       path('M-63 0Q5 -16 53 -51Q17 -15 -12 1L-48 6Z',dark,light,2);
       path('M-63 0Q5 -16 53 -51Q15 -12 -63 0Z',ink);
       oval(-47,0,7,7,dark,gold,2);
      }));
      silk(u=>[-92+184*u,0],3,0,S((a+.14)/.17));
      for(let j=0;j<10;j++)at((j-5)*14*burst,(j%2?1:-1)*(8+j*4)*burst,j+t,.12+.15*burst,()=>gem(0,0,0,1));
      flare(0,0,flash);
     }
    });
   }else if(id===3){
    at(65,-20,1.6*t+4.2*press,1,()=>{
     if(!front){
      for(const b of [0,PI])at(0,0,b,1,()=>silk(u=>[(29+56*u)*cos(u*3),(29+56*u)*sin(u*3)],4.4,0,1,b?ink:gold));
      surge(0,0,73,8);
     }else{
      const r=1-.69*S((a+.14)/.22);
      at(0,0,0,r,()=>{
       oval(0,0,51,51,dark,gold,2.7);
       path('M0 -50A50 50 0 0 1 0 50A25 25 0 0 1 0 0A25 25 0 0 0 0 -50Z',light);
       oval(0,-25,8,8,light);oval(0,25,8,8,deep);
      });
      fade(S((a+.07)/.15),()=>{oval(0,0,18,18,ink,light,2);flare(0,0,1.2)});
     }
    });
   }else if(id===4){
    if(!front)fade(S(a/.1),()=>{
     ripple(68,42,86*burst,3);
     for(let j=-4;j<=4;j++)at(68+17*j,46,j*.18,burst,()=>{
      const H=26+38*abs(sin(j*2));
      path('M-11 0L-6 -'+H+'L9 -'+(H*.57)+'L13 0Z',steel,gold,1.5);
     });
    });
    if(front){
     at(68,-50+53*press-9*burst,.12-.28*press,1,()=>{
      path('M-35 -26L-28 -65H22L33 -24Z',wash(-65,39,deep,ink,dark),gold,2);
      path('M-29 -53L-2 -44L25 -53M-28 -60L-2 -51L22 -60',null,light,2.2);
      gem(-2,-51,0,.34);
      path('M-45 -29L30 -34L43 -5L30 33L0 42L-39 19Z',deep,ink,2);
      for(let j=0;j<4;j++)at(-31+18*j,-3-19*(1-S((t-.19-.18*j)/.2)),0,1,()=>{
       path('M-9 -20L0 -26L9 -20V11L1 18L-9 10Z',steel,light,1.7);
       path('M-7 -7H7M-7 -3H7',null,gold,1.1);
      });
      path('M34 -12L46 6L32 26L4 26L0 12L20 7Z',steel,gold,1.7);
     });
     flare(68,42,flash);spray(68,39,103,21,a+.04);
    }
   }else if(id===5){
    at(78,19,0,1,()=>{
     if(!front){
      for(let j=-3;j<=3;j++){
       const k=S((t-.12-(j+3)*.136)/.26);
       at(j*5*(1-press),0,j*.39*(1-S((a+.26)/.26)),k,()=>{
        path('M0 -105L6 -86L3 0H-3L-6 -86Z',deep,light,1.6);
        path('M-13 -7L0 -2L13 -7M0 -3V16',null,gold,3);
       });
      }
     }else fade(press,()=>{
      path('M0 -126L14 -94L9 -5L0 6L-9 -5L-14 -94Z',steel,light,2.4);
      path('M0 -126V0L9 -9L12 -94Z',light);
      path('M-38 -17L0 -5L38 -17L23 2H-23ZM-5 0H5V28H-5Z',deep,gold,2);
      silk(u=>[0,9-140*u],4,0,press,gold);flare(0,-7,flash+.49);
      surge(0,-6,63,8);
     });
    });
   }else if(id===6&&front){
    const b=-2.1+T*S((t-.05)/1.06)+2.65*press;
    const x=56+76*cos(b),y=-21+49*sin(b);
    silk(u=>[56+76*cos(b-2.8+2.8*u),-21+49*sin(b-2.8+2.8*u)],4);
    for(let j=0;j<12;j++){
     const u=j/12;
     oval(20+(x-20)*u,5+(y-5)*u,7,j%2?2.8:5,dark,j%2?gold:ink,2,Math.atan2(y-5,x-20));
    }
    at(x,y,b,1,()=>{
     for(let j=0;j<8;j++)at(0,0,T*j/8,1,()=>path('M-9 -22L0 -44L9 -22Z',deep,light,1.5));
     oval(0,0,26,26,steel,gold,2.3);oval(0,0,14,14,deep,ink,2);
     gem(0,0,0,.5);flare(0,0,.38+flash);
    });
    surge(x,y,69,12);spray(x,y,82,17,a);
   }else if(id===7&&front){
    at(67,-19,0,1,()=>{
     for(let j=0;j<4;j++)at(0,0,T*j/4+.48+t*.37,1,()=>{
      const k=S((t-.169-j*.236)/.3);
      fade(k,()=>{
       gem(0,-61,PI/4,.81);silk(u=>[0,-58+57*u],2.5,0,k);
       silk(u=>[-34+34*u,-74+14*u],1.3);
      });
     });
     at(0,0,.17+burst*.85,1+.36*press,()=>gem(0,0,0,1-.78*burst));
     for(let j=0;j<12;j++)at(0,0,j*T/12,.85,()=>gem(0,78*burst,j,.47*burst));
     flare(0,0,.31+flash);
    });
   }else if(id===8&&front){
    at(95,-14,0,1,()=>{
     pair(()=>at(0,0,.86*(1-press)+.12*sin(5*t),1,()=>{
      for(let j=0;j<6;j++)at(0,0,j*.23,1-.078*j,()=>{
       path('M0 2Q41 -21 85 -75Q75 -23 0 14Z',steel,gold,1.35);
       silk(u=>[79*u,-58*u*u+5],1.4,0,1,light);
      });
     }));
     for(let j=-2;j<=2;j++)silk(u=>[j*26*u+7*sin(5*u+t*6),-3+61*u-abs(j)*9*u],5);
     path('M0 19Q-21 -7 -7 -33L-12 -46L-2 -40L4 -53L8 -38L24 -33L10 -29Q18 -7 0 19Z',steel,light,1.9);
     oval(5,-34,2,2,dark);flare(0,0,.46+flash);spray(0,-6,112,17,a,gold);
    });
   }
  });
 }
 if(id>=instinctStart){
  paintInstinct(id-instinctStart);
  c.restore();
  return;
 }
 function paintInstinct(id){
  const gold='#ffda86',red='#ff405c',dark='#1c1023';
  const v=S((a+.46)/.46),out=S((a-.24)/.62);
  const brass=wash(-63,103,light,ink,deep,dark,gold);
  function glint(x,y,k=1){
   mist(x,y,29*k,'#ff315cbe');
   spark(x,y,.25,1.55*k,light);spark(x,y,1.82,1.17*k,white);
  }
  function thread(x,y,X,H,w,color){
   c.beginPath();c.moveTo(x,y);c.lineTo(X,H);c.strokeStyle=color;c.lineWidth=w;c.stroke();
  }
  if(front)fade(out,()=>at(45,-62+sin(t*4),0,.76,()=>{
   path('M0 -18L17 0L0 18L-17 0Z',deep,gold,1.6);
   path([
    'M-9 4L-6 0Q-6 -10 0 -10Q6 -10 6 0L9 4ZM0 5V8',
    'M-10 -4L-4 6L-2 -3M10 -4L4 6L2 -3',
    'M-10 0L2 -6L-1 6L10 0',
    'M-7 -5L6 5M7 -5L-6 5M-8 0H8M0 -11V11',
    'M3 -11L-6 -1L3 0L-2 10',
    'M-7 6L7 -8L4 -1L-1 0M-7 -2L1 6',
    'M-6 6Q-12 -8 2 -8Q11 -5 6 2L0 0L4 6',
    'M-6 -5L2 -8L5 6L-2 9ZM-2 -2L3 -4',
    'M3 -12L-7 1L1 0L-2 12L8 -3L1 -2Z'
   ][id],null,light,2);
  }));
  fade(S(t/.3)*(1-out),()=>{
   if(!front){
    mist(34,-21,105,ink+'70');
    for(let j=0;j<13;j++){
     const b=j*2.4+1.1*t,r=88-48*v+18*sin(j*7);
     spark(39+r*cos(b),-21+.83*r*sin(b),b,.53+.33*cos(3*t+j),j%3?gold:ink);
    }
   }
   if(id===0){
    if(!front)for(const b of [.16,.69,duration]){
     const q=S((t-b)/.98);
     fade(1-q,()=>oval(54,-12,99*q,78*q,null,gold,2.4-1.8*q));
    }
    if(front)at(52,-23,.33*sin(t*9)*(1-v),1,()=>{
     path('M0 -53V-85M-7 -75L0 -84L8 -75L0 -66Z',deep,gold,2);
     oval(0,-48,12,12,null,gold,4);
     path('M-48 15Q-35 7 -32 -22C-28 -63 28 -63 32 -22Q35 7 48 15Z',brass,gold,2.6);
     path('M-29 -26Q0 -14 29 -26M-34 1Q0 13 34 1',null,light,2);
     pair(()=>path('M0 -12Q22 -11 22 -4Q22 3 12 -3Q8 -7 16 -6',null,ink,2));
     oval(0,16,48,8,dark,gold,2.3);
     at(0,15,.83*sin(t*11)*(1-v),1,()=>{
      thread(0,0,0,22,3,gold);oval(0,22,9,12,red,light,1.9);glint(0,22,.6+flash*.7);
      for(let j=-2;j<=2;j++)thread(j*2,34,j*3,55+2*sin(j+t*8),2.2,red);
     });
    });
   }else if(id===1&&front){
    const beat=exp(-abs(t-.115)*16)+exp(-abs(t-.572)*14);
    at(63,-15,0,.94+.1*beat,()=>{
     pair(()=>{
      at(0,-46-27*(1-v),0,1,()=>{
       path('M0 -9Q42 -29 71 14L61 32L44 16L0 9Z',brass,ink,2.5);
       path('M27 9L54 15Q53 40 24 57Q36 30 27 9ZM8 9L22 10L15 29Z',light,gold,1.8);
       path('M51 14L63 24L49 41Z',gold);
       path('M0 0L17 -3L5 6M21 2L40 8L30 -3',null,deep,4);
      });
      at(0,42+16*(1-v),0,1,()=>{
       path('M0 15Q43 15 60 -11L41 -13L0 0Z',deep,ink,3);
       path('M9 1Q18 -18 6 -30Q28 -22 27 -3Z',light,gold,1.8);
      });
     });
     silk(q=>[-63+126*q,2-22*sin(q*PI)*exp(-((q-.5)**2)*100)*sin(q*30+t*9)],2.2,0,1,red);
     glint(0,0,.67+flash);
    });
   }else if(id===2&&front){
    for(const side of [-1,1])at(72+side*(16+30*v),-17-22*side,side*.88,.84,()=>{
     c.translate(0,-39);
     path('M-3 -47L0 -63L3 -47L2 44Q0 54 -2 44Z',ink,white,1.4);
     oval(0,39,1.6,6,dark,light);
    });
    for(let j=0;j<3;j++){
     const wave=(1-v)*(16+7*j)+3*flash;
     silk(q=>[72+(2*q-1)*(16+30*v),-17+(1-2*q)*22+wave*sin(PI*q)*sin(q*9+t*7+j*2)],1.4,0,1,red);
    }
    for(let j=-1;j<=1;j+=2)at(72+j*(16+30*v)*(1-v),-17-22*j*(1-v),t*3,1,()=>{
     path('M-6 0L0 -12L6 0L0 12Z',red,light,1.3);
    });
    glint(72,-17,.55+flash);
   }else if(id===3&&front){
    at(62,-21,.09,1,()=>{
     path('M-43 -56L44 -57L43 54L-46 57Z','#48122def',gold,2);
     path('M-39 -51H38V49H-39Z',null,red,1.5);
     const strokes=[[-30,-35,-7,-18],[-7,-39,-31,-13],[-35,-5,0,-11],[-17,-16,-19,34],[-18,-4,-35,18],[-14,1,-3,13],[-4,-17,6,-34],[6,-34,21,-36,18,-20,34,-21],[0,-8,27,-12,12,15,-3,29],[2,-4,13,13,34,30],[0,-15,-6,-21]];
     strokes.forEach((s,j)=>{
      const k=S((t-.1-j*.111)/.124);
      for(let i=0;i<s.length-2;i+=2){
       const u=S(k*(s.length/2-1)-i/2);
       thread(s[i],s[i+1],s[i]+u*(s[i+2]-s[i]),s[i+1]+u*(s[i+3]-s[i+1]),4.3,light);
      }
     });
     const j=Math.min(10,Math.max(0,Math.floor((t-.1)/.111))),q=strokes[j];
     at(q[q.length-2]+40*v,q[q.length-1]-18*v,.99,.81,()=>{
      path('M0 0Q-17 -22 -6 -32H6Q12 -17 0 0Z',dark,ink,1.6);
      path('M-5 -32V-96H5V-32Z',deep,gold,2);path('M-6 -40H6M-6 -47H6',null,light,2);
     });
     fade(v,()=>at(24,33,-.1,1,()=>{
      path('M-11 -11H11V11H-11Z',red,gold,1.4);
      path('M-6 -6H6V5M0 -6V7M-7 1H7',null,light,1.8);glint(-8,-7,flash);
     }));
    });
   }else if(id===4&&front){
    at(60,-12,0,1,()=>{
     const edge=[[-52,-24],[-29,-61],[16,-68],[48,-38],[59,10],[24,48],[-17,44],[-55,6]];
     for(let j=0;j<8;j++){
      const [x,y]=edge[j],[u,w]=edge[(j+1)%8];
      const b=T*j/8-PI*.75;
      at(5*v*cos(b),5*v*sin(b),0,1,()=>{
       path('M0 0L'+x+' '+y+'L'+u+' '+w+'Z',j%2?deep:'#291f30','#ac7652',1.3);
       path('M'+x+' '+y+'L'+u+' '+w+'L'+((x+u)*.36)+' '+((y+w)*.38)+'Z',j%3?'#845644':'#b07555');
      });
      const k=S((t-.31-j*.105)/.25);
      silk(q=>[x*q+5*sin(12*q)*sin(PI*q),y*q+4*sin(15*q)*sin(PI*q)],2.5,1-k,1,'#ff6236');
     }
     fade(v,()=>{path('M-10 0L0 -24L10 0L0 24Z',red,gold,2);glint(0,0,.92+flash)});
    });
   }else if(id===5&&front){
    const length=51*S((a+.2)/.2);
    at(73,-16,-.6+.03*sin(t*56)*(1-v),1,()=>{
     path('M0 -10H85L95 0L85 10H0Z',deep,gold,2);
     for(let j=0;j<4;j++)path('M'+(8+22*j)+' -9l6 18',null,ink,2);
     path('M0 -7H'+(-length)+'V7H0Z',ink,white,1.7);
     path('M0 0H'+(-length),null,white,2);
     at(-length,0,0,1,()=>{
      path('M0 -27L9 -18L6 0L9 18L0 27L-6 0Z',brass,gold,2);
      path('M-6 -6H-53V6H-6Z',dark,gold,1.7);
      for(let j=0;j<5;j++)path('M'+(-9-8*j)+' -5l-7 10',null,ink,2);
      oval(-56,0,7,9,deep,light,2);
     });
     if(length>2){glint(-length*.46,0,1+flash);silk(q=>[-length*.46,-56+112*q],2.6,0,1,light)}
    });
   }else if(id===6&&front){
    at(70,-9,0,1,()=>{
     for(let j=0;j<9;j++){
      const k=S((t-.12-j*.119)/.23),b=2.44+j*.483;
      at(53*cos(b),-12+56*sin(b),b+.23,k,()=>{
       path('M-11 -17L10 -20L15 -1L6 17H-8L-15 -3Z',brass,gold,1.7);
       path('M-10 3L0 10L12 2',null,deep,3);oval(0,-6,3,3,red);
      });
     }
     fade(S((t-1.03)/.23),()=>at(53,-5,.57*v,1,()=>{
      path('M-16 -13C27 -14 30 41 -32 55Q-1 27 -16 -13Z',brass,light,2);
      oval(-33,60,5,8,red,gold,1);glint(-33,60,.55+flash);
     }));
    });
   }else if(id===7&&front){
    at(65,1,.11*sin(t*29)*(1-v),1,()=>{
     for(let j=-3;j<=3;j++)at(0,-3,j*.174+.08*sin(j+t*18)*(1-v),1,()=>{
      const h=51+11*cos(j+t*12)*(1-v);
      path('M-5 6V-'+h+'h10V6Z','#db934e',gold,1);
      thread(-4,6-h,4,6-h,4,red);
     });
     path('M-35 -13L-26 43H26L35 -13Z',deep,gold,2.6);
     path('M-31 -4H31M-28 35H28M-15 -13L-12 42M15 -13L12 42',null,ink,1.7);
     at(44*v,-13-54*v,.38*v,1,()=>{
      path('M-10 36V-34L0 -42L10 -34V36Z','#bf263c',gold,2);
      path('M0 -29L6 -18L0 -12L-6 -18ZM-7 -4H7M0 -10V24M-6 17L6 7',null,light,2);
      glint(0,-20,.49+flash);
     });
    });
   }else if(id===8){
    if(!front){
     for(let j=0;j<5;j++)at(72+(j-2)*33,-48+5*sin(t*4+j),0,1,()=>{
      path('M-44 4Q-42 -14 -24 -10Q-22 -37 2 -28Q23 -36 26 -11Q40 -13 46 4Q4 17 -44 4Z',deep,ink,1.4);
      path('M-31 1Q-5 6 -9 -7Q-4 -20 7 -12Q12 -3 3 -5',null,light,1.8);
     });
    }else{
     for(let j=0;j<6;j++){
      const x=-3+j*30;
      fade(S((t-.47-j*.137)/.15),()=>{
       for(let i=0;i<7;i++){
        const point=k=>[x+(80-x)*k/7+(k&&k<7?10*sin(k*19+j+t*31):0),-56+49*k/7+8*sin(k*9+j)*(1-k/7)];
        thread(...point(i),...point(i+1),4,ink+'80');
        thread(...point(i),...point(i+1),1.4,white);
       }
      });
     }
     fade(v,()=>{mist(80,-7,55,ink+'ac');path('M87 -35L65 -4H78L68 21L98 -13H83Z',white,gold,1.4);glint(80,-7,.5+flash)});
    }
   }
  });
 }
 if(id>=sightStart){
  paintSight(id-sightStart);
  c.restore();
  return;
 }
 function paintSight(id){
  const gap=-D,dy=-Y,gold='#ffdf96',dark='#10152b';
  const reveal=S((a+.54)/.54),settle=S((a-.25)/.63);
  const steel=wash(-52,97,light,ink,deep,dark,ink);
  function gleam(x,y,k){
   mist(x,y,19*k,ink+'bc');spark(x,y,0,k,light);spark(x,y,PI/4,k*.57,white);
  }
  function line(x,y,u,v,w,col){
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke();
  }
  function trace(X,H,U,V,w=1.6){
   silk(q=>[X+(U-X)*q,H+(V-H)*q],w,0,reveal);
  }
  if(front)fade(settle,()=>at(46,-28+1.5*sin(4*t),0,.72,()=>{
   path('M-21 0Q0 -22 21 0Q0 22 -21 0Z',dark,gold,1.8);
   path([
    'M-7 -3L-3 -7H3L7 -3V3L3 7H-3L-7 3Z',
    'M-12 -3L-4 3L-2 -2M12 -3L4 3L2 -2M0 -6V3',
    'M3 -7Q-5 0 5 7Q-11 4 -4 -5Z',
    'M-6 -5H6M-8 0H-2M2 0H8M-6 5H6',
    'M-10 3L-5 -4L0 3L5 -5L10 3',
    'M-9 5L8 -5L4 1L-3 2M-5 -3L1 6',
    'M0 -8V-3L4 1L0 7L-4 1L0 -3',
    'M-8 -4H8M-8 4H8M-4 -6V6M4 -6V6',
    'M-12 -3L0 3L12 -3L0 7Z'
   ][id],null,ink,2.3);
  }));
  fade(S(t/.33)*(1-settle),()=>{
   if(!front){
    mist(0,-34,96,ink+'61');
    for(let j=0;j<10;j++){
     const b=T*j/10+t*.39;
     spark(76*cos(b),-17+63*sin(b),b,.32+.24*cos(3*t+j),light);
    }
   }
   if(id===0){
    if(!front)fade(reveal,()=>{
     path('M65 -82L'+(gap-17)+' '+(dy+9)+'L65 -4Z',ink+'36');
     trace(65,-82,gap-17,dy+9);trace(65,-4,gap-17,dy+9);
    });
    if(front){
     at(65,-43,.39+1.57*(1-reveal),.85*S(t/.68),()=>{
      path('M-46 -19L-19 -46H19L46 -19V19L19 46H-19L-46 19Z',steel,gold,3);
      oval(0,0,38,38,dark,light,2);oval(0,0,32,32,steel,ink,1.5);
      for(let j=0;j<8;j++)at(0,0,j*PI/4,1,()=>path('M-6 -41H6',null,gold,2.2));
      at(0,0,-.39,1,()=>{path('M-25 4Q-7 -7 10 -26L-12 19Z',light);gleam(10,-13,1.43)});
     });
     fade(reveal,()=>{oval(gap-17,dy+9,25-13*reveal,25-13*reveal,null,gold,2);gleam(gap-17,dy+9,1+flash)});
    }
   }else if(id===1){
    if(!front)pair(()=>at(0,-66,.11,1,()=>{
     path('M0 -28L24 -37L71 -43L62 -11L83 11L42 5L28 31L0 39Z',deep+'da',ink,1.4);
     path('M4 -28L17 -12L9 -33M23 -33L31 -17L41 -35M53 -17L70 -31L58 -8M67 4L38 7L57 19',ink);
    }));
    if(front){
     pair(()=>at(0,-66,0,1,()=>{
      path('M8 4Q25 -17 64 -13Q34 21 8 4Z',dark,gold,2.2);
      path('M13 2Q34 -10 53 -9Q33 13 13 2Z',light);
      oval(30+6*reveal,-2,8-5*reveal,8,dark,ink,1);
      path('M8 -3L48 -26L32 -12L69 -17',null,ink,3.5);
     }));
     fade(reveal,()=>{trace(53,-70,gap-25,dy-5);gleam(gap-25,dy-5,1.5+flash)});
    }
   }else if(id===2){
    if(!front){
     at(0,-41+70*(1-S(t/.79)),-.53,1,()=>{
      path('M19 -50A54 54 0 1 0 50 20A47 47 0 0 1 19 -50Z',steel,light,2);
      gleam(48,18,1.34);
     });
     for(let j=-1;j<=1;j++)at(gap+66*j*(1-reveal*.53),dy+46,.73*j,1,()=>{
      fade(1-.76*reveal*abs(j),()=>path('M-22 0L-36 -32L-21 -59L-16 -62Q-24 -94 0 -95Q24 -94 16 -62L39 -42L26 -4Z',deep+'bc',ink,1.5));
     });
    }else{
     silk(u=>[u*gap,40+7*sin(T*u+t*3)],2,0,S(t/.79));
     for(let j=-1;j<=1;j++)fade(1-abs(j)*reveal,()=>ripple(gap+60*j,dy+42,33,2,ink));
     fade(reveal,()=>{gleam(gap,dy+42,1.7);silk(u=>[gap+38*cos(PI*u),dy+40+8*sin(PI*u)],2)});
    }
   }else if(id===3&&front){
    at(75,-22,.08,.87,()=>{
     path('M-41 -56H41V56H-41Z',deep+'d3',gold,1.8);
     pair(()=>path('M35 -48H25M35 -48V-39M35 48H25M35 48V39',null,light,2));
     for(let j=0;j<6;j++){
      const k=S((t-.16-j*.188)/.18),y=37-15*j;
      at(0,y,0,k,()=>{
       const split=j%2?6:j===2?14*reveal:0;
       pair(()=>line(split,0,26,0,6,j===2?gold:light));
      });
     }
    });
    fade(reveal,()=>{trace(95,-15,gap,dy-54);gleam(75,-15,1.2);path('M'+(gap-15)+' '+(dy-64)+'l15 13 15 -13',null,gold,3)});
   }else if(id===4){
    if(!front)for(let j=0;j<4;j++){
     const k=S((t-.28-.215*j)/.62);
     fade(1-k,()=>ripple(k*gap,44,20+42*k,2.6,ink));
    }
    if(front){
     at(47,9,0,.94,()=>{
      path('M-44 -32L-22 -11L34 -46L54 -17L-25 17L-58 -13Z',steel,gold,2.4);
      path('M-43 -21L-22 0L36 -33M-21 -4L-21 -68',null,light,1.7);
      oval(-21,-4,5,5,dark,gold,2);
      at(40-14*S((t-.08)/.2),-79+43*S((t-.08)/.2),.68,1,()=>{line(0,0,0,-44,5,gold);oval(0,0,10,10,ink,light,2)});
     });
     for(let j=0;j<5;j++){
      const X=gap-j*35,H=dy+40-(j%2)*15,v=S((t-.56-j*.17)/.19);
      fade(v,()=>at(X,H,-1.1,1,()=>{
       oval(0,-4,5,9,ink,light,1);oval(0,9,4,4,gold);
      }));
     }
     fade(reveal,()=>silk(u=>[gap*(1-u),48-9*sin(PI*u)*cos(29*u)],2.6));
    }
   }else if(id===5&&front){
    at(10,7,.76-.55*(1-reveal),1,()=>{
     path('M-9 6L-12 -91L0 -123L12 -91L9 6Z',steel,light,1.8);
     path('M0 -121L9 -88L7 1H0Z',light);
     path('M-31 -6L0 3L31 -6L17 10H-17ZM-5 10H5V37H-5Z',deep,gold,2);
     gleam(3,-94*reveal,1.3+flash);
    });
    trace(76,-62,gap-25,dy-28,1.4);
    fade(reveal,()=>{gleam(gap-25,dy-28,2);});
   }else if(id===6&&front){
    const b=sin(11*t)*.92*(1-reveal);
    at(65,-90,b,1,()=>{
     for(let j=0;j<10;j++)oval(0,j*9,3+2*(j%2),7,dark,j%2?gold:ink,1.7);
     path('M0 84L14 98L0 125L-14 98Z',steel,gold,2);
     path('M-12 98H12L0 122Z',gold);
    });
    const p=S((t-.75)/.76);
    line(65,40,65+(gap-65)*p,40,2,ink);
    for(let j=0;j<=14*p;j++)line(65+(gap-65)*j/14,40,65+(gap-65)*j/14,j%2?33:28,1.8,gold);
    fade(reveal,()=>{gleam(65,36,1.53);gleam(gap,40,1.1);line(gap,40,gap,dy-20,1.6,light)});
   }else if(id===7&&front){
    at(79,-15,-.14,.85,()=>{
     path('M-55 -55H55V55H-55Z',deep+'e6',gold,2.8);
     for(let j=-2;j<=2;j++){line(j*21,-42,j*21,42,1.1,ink);line(-42,j*21,42,j*21,1.1,ink)}
     for(const [j,[x,y]] of [[-1,-1],[0,-1],[1,0],[0,1],[0,0]].entries()){
      const v=S((t-[.08,.34,.598,.891,1.37][j])/.1);
      fade(v,()=>oval(x*21,y*21-32*(1-v),9,9,j===4?white:dark,j===4?gold:light,1.6));
     }
     for(let j=-1;j<=1;j++)fade(1-abs(j)*reveal,()=>silk(u=>[-42+42*u,21*j-21*j*u],1.5,0,S(t)));
     fade(reveal,()=>gleam(0,0,1.44));
    });
    trace(115,-20,gap-21,dy+3);
    fade(reveal,()=>oval(gap-21,dy+3,7,7,white,gold,1.4));
   }else if(id===8){
    const x=25+120*S((t-.23)/1.5),y=-67-19*sin(PI*t*.67);
    if(!front){
     fade(reveal,()=>path('M'+x+' '+y+'L'+(gap-39)+' '+(dy+41)+'h75Z',ink+'53'));
     for(let j=0;j<4;j++)at(48*j+58+25*reveal*(j<2?-1:1),-45+12*sin(j+4*t),0,.83,()=>{
      path('M-42 0Q-24 -12 -16 -7Q0 -31 17 -10Q26 -14 44 0Q0 9 -42 0Z',deep,ink,1.5);
     });
    }else{
     at(x,y,.17,1,()=>{
      pair(()=>at(0,0,.35*sin(12*t),1,()=>{
       path('M0 0Q22 -31 70 -27L51 -17L66 -18L44 -7L54 -7L30 2L36 3L4 13Z',steel,light,1.8);
       for(let j=0;j<4;j++)line(12+j*6,-1,29+j*8,-5-j*5,1.2,ink);
      }));
      path('M-5 -6Q2 -17 11 -9L17 -5L9 -3L3 13L12 24H-11L-4 12Z',light,gold,1.5);
      oval(6,-8,2,2,dark);
     });
     fade(reveal,()=>{gleam(gap,dy-47,1.66);ripple(gap,dy+43,41,1.7)});
    }
   }
  });
 }
 if(id>=stepStart){
  paintStep(id-stepStart);
  c.restore();
  return;
 }
 function paintStep(id){
  const [x,h]=motion(id,t),y=54-h;
  const gold='#ffdd94',dark='#101932',ready=S(t/.35),finish=S((a-.43)/.46);
  const metal=wash(-28,28,light,ink,deep);
  function trace(delay,k,offset=0,col=ink){
   silk(u=>{const [px,ph]=motion(id,Math.max(0,t-delay*(1-u)));return [px,54-ph+offset+3*sin(6*u+t*6)]},k,0,1,col);
  }
  function feather(X,Y,r,k){
   at(X,Y,r,k,()=>{
    path('M-21 0Q-5 -16 24 -5Q9 1 3 0L7 2Q-10 9 -21 0Z',ink,light,1);
    path('M-26 2L19 -5',null,white,1.2);
   });
  }
  function butterfly(X,Y,b,k){
   at(X,Y,b,k,()=>pair(()=>at(0,0,0,.65+.31*sin(t*17+b),()=>{
    path('M0 0Q20 -26 24 -13Q25 -4 10 -1Q23 11 11 15Q1 13 0 0Z',deep,light,1.7);
    path('M1 0L17 -12L7 -2L12 9Z',ink,gold);spark(14,-9,.4,.59);
   })));
  }
  function cloud(X,Y,k){
   at(X,Y,0,k,()=>{
    path('M-51 6Q-35 -4 -20 -4C-19 -23 12 -24 14 -10Q32 -14 39 2L61 5Q21 16 -51 6Z',deep,light,1.5);
    path('M-35 6C-15 7 6 1 2 -7Q-5 -14 -10 -6Q-10 -1 -5 -3M9 4Q17 -4 27 2',null,ink,2);
   });
  }
  if(front)fade(finish,()=>at(45,16+2*sin(t*5),-.15,.76,()=>{
   path('M-21 7Q-8 -19 21 -14Q12 13 -21 7Z',dark,ink,1.9);
   path([
    'M-13 3Q-9 -4 -4 1T6 -2T14 -6',
    'M-12 4L0 -4L-3 2L13 -7L6 1',
    'M-6 4L-6 -4L1 0L12 -10L8 0Z',
    'M-8 5L-2 -6L9 -8L4 3ZM-3 0L6 -4',
    'M-12 4L-3 -3L0 1L9 -8L12 -5',
    'M-11 5L11 -9L6 -2L-3 0M-4 -3L1 4',
    'M-11 5L-2 -3L3 -2L-5 4ZM3 -2L11 -9L14 -6L6 -1Z',
    'M-9 4L5 -7L4 2L-4 -3L11 -4Z',
    'M-11 4L-4 -4L0 -1L13 -9L5 -1L5 3L0 1Z'
   ][id],null,light,2);
  }));
  fade(ready*(1-finish),()=>{
   if(!front){
    mist(x,y-40,72,ink+'73');
    for(let j=0;j<13;j++){
     const q=(t*1.3+j*.379)%1;
     fade(sin(q*PI),()=>spark(x-88*q,y-10-64*(.5+.49*sin(7*j)),1.15,.66,light));
    }
   }
   if(id===0){
    if(!front)for(let j=0;j<=3;j++){
     const dt=a+(3-j)*.36,k=S((dt+.11)/.24);
     fade(k*(1-S((dt-1.06)/.51)),()=>at(36*j,46+4*cos(j*3),0,1,()=>{
      ripple(0,0,17+13*k+6*sin(dt*5),1.7);
      for(let n=-2;n<=2;n++)at(0,0,n*.58,.92,()=>path('M0 0Q-10 -15 0 -27Q10 -15 0 0Z',metal,light,1.2));
     }));
    }
    if(front){
     trace(.54,3,-6);
     for(let j=0;j<3;j++)for(let n=-3;n<=3;n++){
      const v=(a+(2-j)*.36)/.52;
      if(v>0&&v<1)oval(36*(j+1)+n*13*v,47-(39+13*cos(n*4))*4*v*(1-v),1.7,4,light,null,0,n*.28);
     }
    }
   }else if(id===1){
    if(!front){
     for(let j=0;j<7;j++){
      const yy=43-j*10,dx=41+9*j+38*S((a+.42)/.3);
      silk(u=>[x-dx*(1-u),yy+(1-u)*9*sin(u*10+t*17+j)],6-j*.42,0,1,j%2?ink:'#ff4835');
     }
     spray(0,42,113,22,a+.36,gold);
    }else{
     for(let j=0;j<4;j++)trace(.39,3.9-j*.6,-6-j*7,j%2?gold:ink);
     fade(S((a+.41)/.4),()=>silk(u=>[x+8+31*sin(PI*u),y-103+99*u],4));
    }
   }else if(id===2){
    if(!front){
     for(let j=0;j<3;j++)silk(u=>[-46+186*u,8-j*20+24*sin(T*u+j*2+t*3)],2.3);
    }
    for(let j=0;j<9;j++){
     const b=j*2.4+t*2.6;
     if(front!==(sin(b)>0))continue;
     butterfly(42+90*cos(b),-14+54*sin(b),.74*cos(b+t),.57+.29*sin(b));
    }
    if(front)trace(.43,4,-12);
   }else if(id===3){
    for(let j=0;j<2;j++){
     const xx=j*110,k=S((t-.17-j*.27)/.36)*(1-S((a-.19)/.42));
     if(!front)fade(k,()=>{
      oval(xx,-9,39,69,deep+'bc',ink,2);
      oval(xx,-9,34,63,null,gold,1);
      for(let n=0;n<14;n++){
       const b=n*T/14+t*(j?1:-1);
       spark(xx+39*cos(b),-9+68*sin(b),b,.63,gold);
      }
     });
     if(front)at(xx+(j?43:-43),-13+6*sin(t*5+j),j ? .13 : -.13,k,()=>{
      path('M-12 -41H12V42L0 37L-12 42Z',gold,light,2);
      path('M-9 -33H9M-8 -29H8M0 -26L-8 -12L8 -16L-7 -2L7 3L-7 12L6 19L0 30M0 -20V22',null,'#a52c28',2.6);
     });
    }
    if(front)for(let j=0;j<3;j++)silk(u=>[110*u,24-j*17+7*sin(6*u+t*8)],2.5,0,S((a+.51)/.26));
   }else if(id===4){
    if(!front)for(let j=0;j<4;j++){
     const b=[0,22,39,0][j],k=S((t-.12-j*.138)/.31);
     at(j*35,48-b*k+3*sin(t*6+j),.12*cos(j),k,()=>{
      path('M-21 -5L-8 -13L20 -8L25 1L9 11L-14 10Z',deep,ink,1.4);
      path('M-21 -5L-8 -13L20 -8L4 -2Z',ink,gold,1.1);
      path('M-7 -3L1 1L-3 5L7 8',null,light,1.4);
     });
    }
    if(front){
     silk(u=>[-23+148*u,45-84*sin(PI*u)],3.2,0,S((t-.42)/.7));
     spray(0,36,75,18,t-.41);spray(103,47,111,26,a);
     fade(S(a/.08),()=>ripple(103,48,24+56*S(a/.47),2.8));
    }
   }else if(id===5){
    if(!front){
     for(let j=0;j<5;j++)trace(.74+j*.067,3.6,-2-j*7);
     for(let j=0;j<5;j++)feather(x-35-j*22,y-13-j*12+13*sin(5*t+j),.34*sin(t+j),.68);
    }else at(x,y,-.12+.19*sin(t*5),S((t-.08)/.35),()=>{
     path('M-53 0L46 -7L79 0L46 7Z',ink,white,2);
     path('M-53 0H79L47 7Z',deep,light,1.2);
     path('M-50 -14L-43 0L-50 14M-46 0H-77',null,gold,4);
     spark(60,-2,.16,1.31);spark(-46,0,0,1);
    });
   }else if(id===6){
    const k=S((t-.05)/.39);
    if(!front){
     for(let j=0;j<3;j++)silk(u=>[63+125*cos(PI*(u*.63+.18)), -101+(124+j*9)*sin(PI*(u*.63+.18))],2.1,1-S(t/.92),1);
     oval(67,-103,13,13,dark,gold,3);oval(67,-103,7,7,null,ink,2);
     spray(67,-100,54,10,t-.44);
    }else{
     const xx=x+6,yy=y-55,angle=Math.atan2(-100-yy,67-xx);
     for(let j=0;j<=12*k;j++){
      const u=j/12;
      oval(xx+(67-xx)*u,yy+(-100-yy)*u,6,j%2?2:4,dark,j%2?light:ink,2,angle);
     }
     at(xx+(67-xx)*k,yy+(-100-yy)*k,angle,.76,()=>path('M-6 0H10Q23 -18 0 -12L6 -8',null,gold,4));
     trace(.58,3,-8);
    }
   }else if(id===7){
    if(!front){
     oval(54,19,84,55,null,ink,2);oval(54,19,91,61,null,light,1);
     for(let j=0;j<20;j++){
      const b=t*.75+j*T/20;
      spark(54+87*cos(b),19+58*sin(b),b,.64);
     }
    }
    const q=4*S((a+1.24)/1.28);
    for(let j=0;j<5;j++){
     const [X,H]=waypoints[j],[U,V]=waypoints[j+1],v=S((q-j-.36)/.53);
     if(front){
      silk(u=>[X+(U-X)*u,48-H+(H-V)*u],3,0,j===4?S((a+.06)/.17):v);
      const k=1+exp(-abs(q-j)*4);
      mist(X,48-H,17*k,ink+'af');spark(X,48-H,0,k*1.29);spark(X,48-H,.79,k,gold);
     }
    }
   }else{
    for(let j=0;j<3;j++){
     if(front!==(j===1))continue;
     cloud(j*60-21+13*sin(3*t+j),42-9*j,.94);
     silk(u=>[-63+238*u,29-j*14-20*sin(PI*u)+6*sin(t*4+u*8)],3.4);
    }
    if(front){
     for(let j=0;j<3;j++)at(x+54-j*44,y-86-13*sin(4*t+j)-j*7,.18*sin(t*4+j),1-j*.18,()=>{
      path('M-24 -9L-5 -4Q-9 -20 -18 -24Q2 -23 8 -7L20 -2L9 0Q-1 20 -17 20Q-8 11 -6 2L-26 9L-15 0Z',light,ink,1.3);
     });
     for(let j=0;j<5;j++)feather(x-j*24,y-15-j*9,.47*sin(j+t*5),.6);
    }
   }
  });
 }
 if(id>=vitalityStart){
  paintVitality(id-vitalityStart);
  c.restore();
  return;
 }
 function paintVitality(id){
  const gold='#ffdb8f',red='#ef495b',dark='#20162f',ruby=wash(-54,82,light,'#ff8e68','#d22e4e','#732046');
  const rise=S(t/.4),lock=S((a+.53)/.53),settle=S((a-.28)/.61);
  function beat(dt){
   return exp(-abs(dt)*16)+.64*exp(-abs(dt-.157)*19);
  }
  function heart(x,y,k){
   at(x,y,0,k,()=>{
    mist(0,0,28,'#ff545d96');
    path('M0 14C-32 -5 -10 -23 0 -10C10 -23 32 -5 0 14Z',ruby,gold,1.7);
    path('M-12 -4Q-10 -12 -5 -8',null,white,2);
   });
  }
  function pulse(x,y,r,dt){
   if(dt<0||dt>.59)return;
   const p=S(dt/.59);
   fade(1-p,()=>oval(x,y,r*p,r*p,null,gold,3-p*2));
  }
  function dot(x,y,r,col=light){
   mist(x,y,r*3,ink+'a6');oval(x,y,r,r,col,gold,1.2);spark(x,y,.1,r*.18);
  }
  // Each lasting seal has its own silhouette and resting pulse.
  if(front)fade(settle,()=>at(-49,-22,0,.65+.043*sin(6*t),()=>{
   oval(0,0,18,18,dark,ink,1.8);
   path([
    'M0 8Q-15 0 0 -14Q15 0 0 8ZM0 9Q-13 10 -14 -4ZM0 9Q13 10 14 -4Z',
    'M-12 -8Q0 -14 12 -8V8Q0 14 -12 8ZM-12 -5Q0 1 12 -5M-10 7L0 -1L10 7',
    'M0 6L-6 0L-12 2L-15 -7L-3 -3L0 -9L3 -3L15 -7L12 2L6 0Z',
    'M-8 -5H8Q16 10 0 10Q-16 10 -8 -5ZM-6 -9H6M0 -10V-14',
    'M0 12V-12M-11 4L0 -5L11 4M-7 -6L0 -12L7 -6M-9 12L0 7L9 12',
    'M-9 11L9 -11L5 -1L0 -2L-1 -7L9 -11M-11 1L-2 10',
    'M0 -14L12 -6V6L0 14L-12 6V-6ZM0 -7L6 0L0 7L-6 0Z',
    'M0 -13V11M-11 -6L0 -3L11 -6M-8 11L0 1L8 11',
    'M-13 0Q-6 -13 7 0Q-6 13 -13 0ZM7 0L13 -6V6Z'
   ][id],null,light,2);
  }));
  fade(rise*(1-settle),()=>{
   if(!front){
    mist(0,-9,99,ink+'80');
    for(let j=0;j<13;j++){
     const v=(t*.53+j*.377)%1;
     fade(sin(v*PI),()=>spark((47+22*sin(j*13+t))*(j%2?1:-1),45-140*v,.2,.51+.3*sin(j),gold));
    }
   }
   if(id===0){
    const p=beat(a);
    if(!front){pulse(0,-14,86,a);ripple(0,38,77,2,ink)}
    for(let j=-3;j<=3;j++){
     if(front!==(abs(j)%2===1))continue;
     const v=S((t-.07*abs(j))/.94);
     at(0,34,j*.41*v,v*(1-.053*abs(j)+p*.1),()=>{
      path('M0 0Q-42 -42 0 -103Q42 -42 0 0Z',wash(-95,95,light,ink,deep),light,1.8);
      path('M0 -3Q-9 -41 0 -95Q9 -41 0 -3',null,gold,1.3);
     });
    }
    if(front)fade(lock,()=>{heart(0,-19,1.2+.38*p);silk(u=>[136*u-68,22+10*sin(u*T+t)],2)});
   }else if(id===1&&front){
    const beats=[.28,.78,1.38],p=beats.reduce((n,b)=>n+exp(-abs(t-b)*21),0);
    at(0,-14,-.18,1+.09*p,()=>{
     oval(0,10,56,48,deep,gold,3);oval(0,0,56,48,ruby,gold,3);
     oval(0,0,43,36,'#761a2f',light,1.6);
     for(let j=0;j<18;j++)oval(50*cos(j*T/18),42*sin(j*T/18),2.6,2.6,gold);
     path('M-37 1H-19L-10 -12L-2 19L7 -21L17 1H37',null,gold,3.8);
     pair(()=>at(18,2,.68+.7*(1-p),1,()=>{
      path('M0 0V-70',null,dark,8);path('M0 0V-70',null,gold,4);
      oval(0,0,8,10,red,light,2);
     }));
    });
    for(const b of beats){pulse(0,-14,93,t-b);spray(0,-14,104,15,t-b,gold)}
   }else if(id===2){
    for(let j=0;j<8;j++){
     if(front!==(j%2===0))continue;
     const u=S((t-j*.079)/(.61+.016*j)),b=T*j/8+u*2.32;
     const r=106*(1-u);
     fade(1-u,()=>at(r*cos(b),-15+r*.72*sin(b),b+1.43,.56+.21*cos(t*24+j),()=>{
      path('M0 9Q-11 -4 -19 6Q-22 -6 -36 -12Q-18 -19 -5 -5L-4 -14L0 -10L4 -14L5 -5Q18 -19 36 -12Q22 -6 19 6Q11 -4 0 9Z',deep,ink,2);
     }));
    }
    if(front)fade(lock,()=>{
     pair(()=>{for(let j=-1;j<=1;j++)silk(u=>[u*64,-14+j*u*38+9*sin(6*u+3*t)],3,0,1,'#f0639a')});
     pair(()=>path('M13 -17Q25 -54 71 -57Q47 -42 62 -23Q37 -31 33 -9L16 0Z',deep,ink,2));heart(0,-14,1.28+.46*(beat(a)+beat(a-.61)));pulse(0,-14,68,a);
    });
   }else if(id===3&&front){
    pair(()=>{
     silk(u=>[44+25*sin(7*u+t*4),-92+87*u],3,0,S(t/.7));
     path('M30 -3Q70 -29 47 11L27 17M21 13L31 37H18L12 21Z',deep,gold,3);
    });
    path('M-36 -10C-68 42 68 42 36 -10Z',wash(-16,54,gold,deep,dark),gold,2.4);
    oval(0,-10,39,9,dark,gold,2);path('M-13 7L0 19L13 7M-9 4L0 11L9 4',null,light,2.7);
    at(0,-18-44*lock,0,1,()=>{
     path('M-41 0Q-32 -6 -23 -14H23Q32 -6 41 0Z',deep,gold,2);
     oval(0,-18,7,6,red,gold,1.8);
    });
    fade(lock,()=>{dot(0,-36,13+3*beat(a),red);spray(0,-36,79,17,a)});
   }else if(id===4&&front){
    path('M-69 39L-46 13L-21 7L-2 -6L25 9L48 13L67 39Z',wash(-5,45,deep,dark),ink,2);
    for(let j=-2;j<=2;j++)silk(u=>[j*23*u+5*sin(u*7),36*u],3,0,S((t-.13)/.49),'#ff917b');
    const v=S((t-.36)/.82);
    at(0,5,0,v,()=>{
     path('M-13 2Q8 -16 -6 -34Q-13 -62 13 -95Q-1 -61 6 -42Q23 -14 11 3Z',deep,gold,2);
     for(let j=0;j<5;j++){
      const s=j%2?1:-1,y=-21-j*16,w=49-j*6;
      at(0,y,0,S((t-.6-j*.138)/.24),()=>{
       c.scale(s,1);path('M0 0L'+w+' -16',null,gold,3);
       for(let n=0;n<6;n++)oval(w-17+7*n,-14-7*sin(n*.65),13,7,deep,ink,1.4);
      });
     }
    });
    heart(0,1,lock*(1+beat(a)*.23));pulse(0,1,62,a);
   }else if(id===5){
    for(let j=0;j<2;j++){
     const b=t*4.6+j*PI;
     at(0,-16,j ? .71 : -.71,1,()=>{
      if(!front)oval(0,0,36,82,null,ink,1.4);
      if(front!==(cos(b)>0))return;
      silk(u=>[36*cos(b-2+u*2),82*sin(b-2+u*2)],4);
      at(36*cos(b),82*sin(b),Math.atan2(82*cos(b),-36*sin(b)),.8,()=>{
       path('M-14 0L8 -5L37 0L8 5Z',light,ink,1.5);path('M-11 -9V9M-11 0H-27',null,gold,3);
      });
     });
    }
    if(front)fade(lock,()=>{dot(0,-16,9+4*beat(a),red);spark(0,-16,.13,2.6);pulse(0,-16,68,a)});
   }else if(id===6&&front){
    for(let j=0;j<6;j++){
     const b=j*T/6+.35*t,v=S((t-.168*j)/.173);
     at(0,-11,b,1,()=>at(0,-42-42*(1-v),.54,v,()=>{
      oval(0,0,19,30,null,dark,9);oval(0,0,19,30,null,ink,5);
      oval(0,0,19,30,null,light,1.6);dot(0,-30,4);
     }));
    }
    fade(lock,()=>{heart(0,-11,1.28+.4*beat(a));pulse(0,-11,88,a)});
   }else if(id===7&&front){
    oval(0,-79,12,12,deep,light,1.6);
    pair(()=>path('M0 -66Q37 -62 29 -35L55 -18L48 -7L16 -24L12 -7L43 10Q69 41 0 31',deep,ink,2));
    const nodes=[[0,22],[-38,16],[38,16],[0,-5],[-48,-14],[48,-14],[-22,-48],[22,-48],[0,-79]];
    for(const [j,[x,y]] of nodes.entries()){
     const v=S((t-.17-j*.146)/.15);
     fade(v,()=>{silk(u=>[x*u,-39+(y+39)*u],2.7,0,v);dot(x,y,4.7)});
    }
    heart(0,-39,.81+.26*beat(a));pulse(0,-39,64,a);
   }else if(id===8&&front){
    const v=S(t/1.85),b=-1.7+3.18*v;
    function swim(q){return [72*sin(q),2-64*cos(q)]}
    for(let j=-1;j<=1;j++)silk(u=>{const [x,y]=swim(b-1.85+u*1.85);return [x,y+j*10+4*sin(7*u+t*5)]},3);
    at(...swim(b),b,.89,()=>{
     at(-28,0,.5*sin(t*13),1,()=>path('M0 0Q-14 -23 -37 -21L-21 0L-37 21Q-14 23 0 0Z',red,gold,1.6));
     path('M-32 0Q-6 -35 28 -11Q45 0 28 11Q-6 35 -32 0Z',ruby,light,2);
     path('M-14 -9Q-6 -35 10 -24L6 -12M-9 7Q-23 29 5 23L11 9',gold,light,1.5);
     oval(21,-4,4,4,dark,light,1.4);path('M9 -14Q0 0 9 14',null,gold,2);
    });
    for(let j=-1;j<=1;j++)at(j*43,33+6*sin(j+t*4),0,1,()=>path('M-35 0Q-22 -18 -9 -9Q6 -34 19 -10Q32 -11 37 0Q4 12 -35 0Z',deep,ink,2));
    fade(lock,()=>{silk(u=>[92*u-46,18+6*sin(u*T+t*5)],3);spray(68,-3,65,18,a)});
   }
  });
 }
 // Iron Bones uses the same nine class palettes as Sword Heart.
 if(id>=ironStart){
  paintIron(id-ironStart);
  c.restore();
  return;
 }
 function paintIron(id){
  const gold='#ffda88',dark='#11172c',steel=wash(-77,120,light,ink,deep,dark,ink);
  const rise=S(t/.41),lock=S((a+.34)/.34),settle=S((a-.23)/.62);
  function rivet(x,y,r=5){
   oval(x,y,r,r,dark,gold,1.3);oval(x,y,r*.51,r*.51,ink,light,1);
   spark(x-1,y-2,.45,.44+flash*.58);
  }
  function bar(x,y,u,v,w){
   at(x,y,Math.atan2(v-y,u-x),1,()=>{
    const l=Math.hypot(u-x,v-y);
    path('M0 0H'+l,null,dark,w+4);path('M0 0H'+l,null,ink,w);
    path('M0 -2H'+l,null,light,1.6);
   });
  }
  if(front)fade(settle,()=>at(-49,9+2*sin(3*t),0,.7,()=>{
   path('M-17 -16L0 -23L17 -16V4L0 21L-17 4Z',deep,gold,2);
   path([
    'M0 -17V13M-10 -9L0 -3L10 -9M-10 0L0 6L10 0',
    'M-10 -12H5V-4H-10ZM-3 -4L4 10',
    'M0 7L-11 -11L0 -5L11 -11Z',
    'M0 -16V11M-8 -10H8M-8 0H8',
    'M-10 4L0 -14L10 4M-10 -9V5M10 -9V5',
    'M0 12V-16L5 -6L0 3L-5 -6L0 -16M-8 3H8',
    'M-9 -4L0 -13L9 -4L0 5ZM0 5V11',
    'M-11 -12L-4 -8L0 -8L1 -2L8 -3L7 5L0 4L1 -2',
    'M0 9L-11 -6L-5 -12L0 9V-15M0 9L6 -12L11 -6Z'
   ][id],null,light,2.5);
  }));
  fade(rise*(1-settle),()=>{
   if(!front){
    mist(0,-17,98,ink+'88');
    for(let j=0;j<15;j++){
     const b=2.4*j+t*.34,r=56+26*cos(j*11+t*3);
     spark(r*cos(b),-14+r*sin(b),b,.4+.28*sin(t*6+j),light);
    }
   }
   if(id===0&&front){
    for(let j=0;j<3;j++)pair(()=>{
     const k=S((t-.26*j)/.29);
     at(25+48*(1-k),-56+38*j,-.25*(1-k),k,()=>{
      path('M-23 -16L3 -24L26 -13L23 13L0 22L-23 15Z',steel,gold,2);
      path('M-17 -11L3 -17L19 -9L16 9L1 15L-17 10Z',deep,ink,1.6);
      path('M-10 -1L1 -8L11 0L1 7Z',null,light,1.8);rivet(1,0,3);
     });
    });
    fade(lock,()=>{
     path('M0 -91L10 -63L6 24L0 48L-6 24L-10 -63Z',deep,gold,2);
     for(let j=0;j<5;j++)rivet(0,-62+j*21,5);
     silk(u=>[0,41-129*u],3,0,lock);
    });
   }else if(id===1&&front){
    for(const [j,b] of [.42,.86,1.34].entries()){
     const k=S((t-b+.11)/.16);
     pair(()=>at(0,4-j*19,0,k*(1-.12*j),()=>{
      path('M0 -2Q30 -41 54 -25Q70 -8 19 22Q54 -11 42 -16Q31 -21 0 12Z',steel,gold,2);
      silk(u=>[46*u,-19*sin(2*u)],2.6);
     }));
     spray(0,4-j*19,96,16,t-b,gold);
    }
    path('M0 -54V36',null,gold,5);
    const blow=Math.min(...[.42,.86,1.34].map(b=>abs(t-b)));
    fade(1-S((a-.06)/.28),()=>at(3,-19*(S((t-.42)/.44)+S((t-.86)/.48))-17-46*S(blow/.27),-.43+2*blow,1,()=>{
     path('M0 0H84',null,gold,7);
     path('M-18 -21H12L18 -12V18H-24V-12Z',deep,light,2);
     path('M-23 11H18V20H-23Z',ink,gold,1.8);rivet(-3,-3,7);
    }));
   }else if(id===2){
    if(!front)pair(()=>at(0,11,.91*(1-S(t/.71)),rise,()=>{
     path('M0 0Q35 -92 99 -90Q73 -49 93 -14Q67 -30 61 4Q40 -17 25 17Z',deep,ink,2);
     for(const [j,[x,y]] of [[99,-90],[93,-14],[61,4],[25,17]].entries()){
      const k=S((t-.44-j*.102)/.21);
      silk(u=>[53+(x-53)*u,-58+(y+58)*u],4,0,k);rivet(53,-58);
     }
     bar(6,-3,53,-58,4);
    }));
    if(front)fade(lock,()=>pair(()=>path('M0 5L44 -34L29 -4L35 -7L0 24Z',steel,light,1.5)));
   }else if(id===3){
    if(front)pair(side=>at(38,46,.19,1,()=>{
     for(let j=0;j<5;j++){
      const k=S((t-.06-.26*j)/.3);
      at(0,-j*26,0,k,()=>{
       path('M-8 0Q-4 -14 -8 -26H8Q4 -14 8 0Z',steel,ink,1.4);
       path('M-11 -22L-12 -27L0 -30L12 -27L11 -22Z',deep,gold,2);
       if(j%2===(side>0?0:1))at(5,-23,-.13*j,1,()=>{
        path('M0 0Q7 -18 30 -16Q18 -4 0 0M0 0Q18 -7 28 6Q17 9 0 0',ink,light,1);
       });
      });
     }
    }));
    if(front)fade(lock,()=>{silk(u=>[94*u-47,-58+16*sin(PI*u)],3);rivet(0,-42,7)});
   }else if(id===4){
    const k=S((t-.21)/.55);
    if(!front)pair(()=>at(58,43-142*(1-k),0,1,()=>{
     path('M-17 0V-103L0 -120L17 -103V0Z',wash(-120,122,deep,ink,deep,dark),gold,2);
     path('M0 -115V-7M-11 -87H11M-11 -79H11',null,light,2);
     path('M-23 1L-15 -22H15L23 1Z',deep,ink,2);
     spray(0,0,74,16,t-.76);
    }));
    if(front)pair(()=>at(58,35,-.54*lock,1,()=>{
     path('M-6 0V-105L0 -123L6 -105V0Z',wash(-120,120,deep,ink,deep,dark),light,2);rivet(0,-4,8);
     for(let j=0;j<4;j++)path('M-6 '+(-20-j*21)+'h12',null,gold,3);
    }));
   }else if(id===5&&front){
    pair(()=>at(45*(1-lock),0,.39*(1-lock),1,()=>{
     path('M0 -103L20 -55L12 15L0 33Z',steel,light,1.7);
     for(let j=0;j<7;j++)fade(S((t-.89-j*.07)/.15),()=>path('M0 '+(10-j*10)+'l13 -11',null,light,2));
     path('M0 17L46 1L33 22L0 29Z',deep,gold,2);
    }));
    silk(u=>[0,39-u*142],6,0,lock);rivet(0,20,8);
   }else if(id===6&&front){
    pair(()=>{
     for(let j=0;j<5;j++){
      const k=S((t-.08-j*.16)/.27);
      at(66-12*j,-34+j*5-41*(1-k),.35+1-k,k,()=>{
       path('M-12 -6H11L16 0L11 6H-12L-16 0Z',steel,light,2);rivet(6,0);
      });
     }
    });
    at(0,-5,3*lock,rise,()=>{
     for(let j=0;j<10;j++)at(0,0,j*T/10,1,()=>path('M-4 -18V-25H4V-18Z',gold,light));
     oval(0,0,19,19,steel,gold,2);rivet(0,0,12);path("M-7 0H7M0 -7V7",null,light,2);
    });
   }else if(id===7&&front){
    const points=[[-78,-57],[-49,-33],[-22,-35],[0,-11],[6,23],[54,20],[71,-24]];
    for(let j=0;j<7;j++){
     const [x,y]=points[j],k=S((t-.21-j*.177)/.19);
     fade(k,()=>{
      if(j){const [u,v]=points[j-1];bar(u,v,x,y,5)}
      if(j===6)bar(x,y,0,-11,5);
      mist(x,y,21,ink+'bd');rivet(x,y,8);spark(x,y,t,1.44);
     });
    }
    fade(lock,()=>{oval(0,-16,91,71,null,ink,1.2,-.31);oval(0,-16,98,77,null,gold,1,-.31)});
   }else if(id===8&&front){
    for(let j=0;j<11;j++){
     const k=S((t-.07-j*.094)/.28);
     at(0,29,-1.12+j*.224*k,.94,()=>{
      path('M0 -49Q-22 -93 0 -125Q22 -93 0 -49Z',wash(-125,78,light,ink,deep,dark),light,1.4);
      path('M0 0V-118',null,deep,5);path('M0 0V-118',null,gold,1.6);
      for(let z=0;z<5;z++)path('M-8 '+(-93+7*z)+'l8 6 8 -6',null,light,1);
     });
    }
    rivet(0,29,10);silk(u=>[166*u-83,32+10*sin(u*7+t*5)],3);
   }
  });
 }
 const gap=-D,dy=-Y,rise=S((a+.94)/.43),join=S((a+.52)/.54),shrink=S((a-.22)/.58);
 const gold='#ffdf96',dark='#10152f',metal=wash(-54,100,light,ink,deep,dark);
 function textAt(label,x,y,k,color){
  c.font='bold '+k+'px serif';c.textAlign='center';c.fillStyle=color;c.fillText(label,x,y);
 }
 function blade(X,H,r,k,style=0){
  at(X,H,r,k,()=>{
   path('M0 -78L8 -53L6 4L0 9L-6 4L-8 -53Z',metal,light,1.5);
   path('M0 -78V5L6 -3L7 -53Z',white);
   if(style===1)path('M-23 -6L0 4L23 -6L14 11H-14Z',deep,gold,2);
   else if(style===2)oval(0,6,14,8,deep,gold,2);
   else path('M-19 -3L-3 1H3L19 -3L13 7H-13Z',deep,gold,1.8);
   path('M0 9V28',null,light,5);
   oval(0,29,4,4,gold);
   spark(0,1,0,1);
  });
 }
 function cloud(X,H,r,k){
  at(X,H,r,k,()=>{
   path('M-41 4Q-42 -8 -21 -6Q-11 -26 2 -13Q13 -21 22 -6Q35 -12 43 5C21 13 -19 13 -41 4Z',deep,light,1.4);
   path('M-31 0Q-12 7 -6 -4C0 -17 16 -4 5 -1L1 -3M9 4Q18 -5 29 3',null,ink,2);
  });
 }
 function stars(X,H,k){
  mist(X,H,16*k,ink+'a5');spark(X,H,0,k);spark(X,H,.79,.53*k,light);
 }
 if(id===0){
  if(front)fade(rise*(1-shrink),()=>{
   at(0,-10,-.1,1,()=>{
    path('M-69 -46H69V46H-69Z',dark,gold,3);
    path('M-68 -15H68M-68 15H68',null,ink,2);
    for(let j=0;j<7;j++){
     const x=-54+j*18,m=S((t-.14-j*.114)/.145);
     path('M'+x+' -44V44',null,gold,1.5);
     for(let b=0;b<3;b++){
      const y=-30+30*b+(j%2?1:-1)*(m*15-7);
      oval(x,y,8,5,b===0?gold:ink,light,1);
      oval(x-2,y-2,3,1,white);
     }
    }
    fade(join,()=>{oval(42,-43,23,23,deep,light,2);textAt('−1',42,-36,20,gold)});
   });
   for(let j=0;j<6;j++)stars(-62+24*j,-72+8*sin(j+t*4),.66);
  });
 }else if(id===1&&arena.attack){
  if(front)fade(rise*(1-shrink),()=>{
   at(0,-51,0,1,()=>{
    path('M-70 0Q0 -64 70 0Q0 61 -70 0Z',deep,light,2.4);
    oval(0,0,26,26,ink,gold,2);oval(0,0,8,23,dark);stars(7,-8,1.6);
    for(let j=0;j<9;j++)at(0,7,-1.1+j*.27,1,()=>path('M0 -39V-54',null,gold,1.8));
   });
   const v=S((a+.34)/.34);
   silk(u=>[37+(gap-37)*u,-46+(dy+46)*u],5,0,v);
   at(37+(gap-37)*v,-46+(dy+46)*v,.23,1,()=>{
    path('M-78 0L-21 -6L-30 -19L26 0L-30 19L-21 6Z',metal,gold,2);stars(-6,0,2.6);
   });
   spray(gap,dy,110,23,a+.06);
  });
 }else if(id===1){
  if(front)fade(rise*(1-S((t-2.54)/.33)),()=>{
   fade(1-shrink,()=>{
    pair(()=>at(0,-2,0,1,()=>{
     path('M0 -25Q27 -51 73 -32L81 26Q37 7 0 35Z',deep,gold,3);
     path('M0 -36Q28 -62 69 -43L73 17Q37 0 0 29Z',wash(-38,64,light,'#ffde9c','#ac7458'),gold,1.4);
     for(let j=0;j<5;j++)path('M10 '+(-31+j*10)+'q24 -16 53 -6',null,'#805036',2);
     silk(u=>[3+61*u,-32-41*sin(u*PI+t*4)*(1-join)],2.1);
    }));
    for(let j=0;j<3;j++)at((j-1)*47,-70-6*sin(j+t*3),0,1,()=>{
     oval(0,0,16,16,dark,ink,1.6);textAt(join>.95?'0':String(j+2),0,6,17,light);
    });
   });
   at(51*shrink,-9,0,.61+.39*(1-shrink),()=>{
    oval(0,0,25,25,deep,light,2);textAt('悟',0,11,33,gold);
   });
  });
  if(front&&t>=2.54)spray(54,-9,92,12,t-2.54);
 }else if(id===2){
  const k=arena.shield?(arena.regen ? .72*S(t/.23):join):1-S((t-1.26)/.24);
  if(!front)fade(k,()=>{
   oval(0,-10,62*k,64*k,ink+'35',light,2);
   mist(0,-11,86*k,ink+'52');
  });
  for(let j=0;j<3;j++){
   const b=t*3+T*j/3;
   if(front!==(sin(b)>0))continue;
   fade(k,()=>{
    const r=71*k;
    silk(u=>[r*cos(b-u*2.5),-6+32*k*sin(b-u*2.5)+(j-1)*21],3);
    cloud(r*cos(b),-6+32*k*sin(b)+(j-1)*21,.18,.54*k);
   });
  }
  if(front){
   if(!arena.shield&&t<1.87)spray(0,0,121,25,t-1.26);
   if(arena.recovering)for(let j=0;j<6;j++)oval(-35+14*j,39,4,4,arena.actions>j?light:deep,ink);
  }
 }else if(id===3){
  const v=arena.counter?S((t-2.01)/.39):0;
  fade((1-v)*S(t/.21),()=>{
   if(!front){
    for(let j=0;j<9;j++){
     const xx=17*(j-4),h=-98+abs(j-4)*9;
     fade(S((t-.12-.12*j)/.24),()=>{
      path('M'+xx+' '+h+'v'+(44-h),null,ink+'90',12);
      silk(u=>[xx+4*sin(6*u+t*3+j),h+(44-h)*u],2);
      stars(xx,h,.97);
     });
    }
   }else{
    for(let j=-1;j<=1;j++)cloud(j*51,-83+15*abs(j),j*.16,.89);
    pair(()=>silk(u=>[78+5*sin(5*u+t*3),-67+110*u],3.3));
    ripple(0,43,82,2);
   }
  });
  if(front&&arena.counter)fade(1-S((t-2.46)/.41),()=>{
   for(let j=-4;j<=4;j++)silk(u=>[gap*u,dy*u+j*14*(1-u)-29*sin(PI*u)],2.6,0,v,j%2?ink:'#bb8dff');
   stars(gap*v,dy*v-29*sin(PI*v),2.14);
   spray(gap,dy,117,22,t-2.38);
  });
 }else{
  const tilt=[0,.46,-.74,.18,0,0,1.22,.13,.5][id-4];
  if(front)fade(shrink,()=>at(-50,-56+2*sin(4*t),0,.39,()=>{
   oval(0,-24,26,26,dark,ink,3.4);blade(0,0,tilt*.25,.8,id%3);
  }));
  fade(rise*(1-shrink),()=>{
   if(!front){
    mist(0,-9,95,ink+'81');
    for(let j=0;j<8;j++)stars(67*cos(j*2.4+t),-9+56*sin(j*2.4+t),.42);
   }
   if(id===4){
    if(!front){
     oval(0,-12,66,66,ink+'70',gold,2.6);
     oval(0,-12,43,43,deep,light,2);
    }else{
     pair(()=>at(26*(1-join),-12,0,1,()=>{
      path('M0 -69L54 -38L61 28L0 69L0 46L36 19L33 -23L0 -45Z',deep,light,2);
      path('M9 -60L43 -33L44 24L9 51',null,ink,4);
      for(let j=-1;j<=1;j++)at(48,26*j,.5,1,()=>oval(0,0,4,5,gold));
     }));
     blade(0,12,0,1.12,1);
    }
   }else if(id===5){
    if(!front){
     for(let j=-4;j<=4;j++)silk(u=>[j*13+11*sin(5*u+j+8*t)*u,44-u*(84+31*sin(j+t*8))],9-abs(j));
    }else{
     at(0,7,.56-.23*join,1,()=>{
      path('M-24 -9L-18 -68L0 -98L18 -68L24 -9L0 13Z',metal,light,2);
      for(let j of [-1,1])silk(u=>[j*(5+7*sin(10*u)),6-82*u],2);
      path('M-24 -11L-40 -21L-25 3L0 9L25 3L40 -21L24 -11Z',deep,gold,2);
      path('M0 9V39',null,light,7);
     });
     spray(0,1,105,20,a+.09);
    }
   }else if(id===6&&front){
    oval(0,-15,56,56,dark,ink,2);
    const k=.15+.85*join;
    at(0,-13,0,1,()=>{
     c.scale(1,k);path('M-83 0Q0 -64 83 0Q0 64 -83 0Z',deep,light,2);
     oval(0,0,25,25,ink,dark,3);oval(0,0,8,25,dark);
    });
    blade(-20,6,-.84,1.07,2);
   }else if(id===7&&front){
    pair(()=>at(57,26,.16,1,()=>{
     for(let j=0;j<4;j++){
      path('M0 '+(-28*j)+'v-24',null,deep,7);
      at(0,-28*j,j*.42,1,()=>path('M0 0Q12 -23 34 -20Q19 -3 0 0Z',ink,light));
     }
    }));
    silk(u=>[4+15*sin(u*7),48-124*u],9,0,join,'#192034');
    blade(0,12,.14,join,1);
    for(let j=0;j<7;j++)oval(11+17*sin(j*7),36-j*13,1.4+j%3,2,light);
   }else if(id===8&&front){
    pair(()=>at(14+24*join,0,.16*join,1,()=>{
     path('M0 -61L31 -48L46 -15L32 33L2 44L12 5L1 -17L10 -22Z',wash(-65,105,'#a98e83','#443749',dark),gold,1.6);
     path('M31 -48L20 -16L46 -15L12 5L32 33',null,ink,2);
    }));
    path('M0 -87L20 -46L8 12L0 27L-8 12L-20 -46Z',metal,light,2);
    path('M0 -87V17L17 -43Z',gold);
    path('M-29 2L0 11L29 2M0 11V40',null,light,5);
   }else if(id===9&&front){
    ripple(0,10,83,2);ripple(0,17,66,1.3);
    blade(0,-7,0,1.21,1);
    fade(.69,()=>at(0,17,PI,.53,()=>blade(0,0,0,1)));
    silk(u=>[-79+158*u,9+2*sin(7*u+t*6)],2);
   }else if(id===10&&front){
    for(let j=-2;j<=2;j++){
     const H=35-abs(j)*5;
     oval(j*29,-14+(1-join)*42*sin(j*2),14,H,dark+'66',gold,4,.2*j*(1-join));
     oval(j*29,-14+(1-join)*42*sin(j*2),10,H-4,null,ink,1.7);
    }
    blade(-36,-14,PI/2,1.32,2);
   }else if(id===11&&front){
    const colors=['#ff627e','#ff9b61','#ffdc75','#79f59c','#6ee4ff','#839aff','#ed90ff'];
    for(let j=-3;j<=3;j++)silk(u=>[-96+95*u,-13+j*21*(1-u)],2.6,0,1,colors[j+3]);
    path('M0 -65L33 17L-35 17Z',ink+'8a',light,2);
    path('M0 -65V35L33 17M0 35L-35 17',null,white,1.7);
    blade(12,-11,PI/2,join,1);
   }else if(id===12&&front){
    at(-5,14,.13+.61*join,1,()=>{
     pair(()=>{
      for(let j=0;j<9;j++)at(0,-j*9,0,1-.055*j,()=>{
       path('M0 1Q17 1 29 -31Q5 -21 0 -8Z',wash(-27,29,white,ink,deep),light,1);
      });
     });
     blade(0,-3,0,1.25);
    });
    silk(u=>[-86+175*u,34-32*u+14*sin(T*u+t*4)],2.2);
   }
   if(front)fade(flash*.45,()=>mist(0,-15,64,light));
  });
 }
 c.restore();
}
const routes=new Map(cues.map(([key,name,hit],index)=>[key,{
 index,hit,profession:true,sound:'dungeon_'+name,trim:10**(trimDb[index]/20),paint,
 tracked:index!==1&&index!==3,heroPose:index===1||index===3?pose:null
}]));
function pose(id,t,gap,unit){
 const a=t-cues[id][2];
 return {dx:0,lift:(id===1?24:29)*unit*Math.sin(Math.PI*PixelSpiritArt.smoothStep((a+.64)/1.23)),
 frame:a<-.6||a>.43?0:a<-.1?4:5,sword:0,flip:1};
}
const attack={...routes.get('sage_revelation'),sound:'dungeon_celestiallance',trim:10**(attackTrim/20),
 paint:(ctx,id,t,front,arena)=>paint(ctx,id,t,front,{...arena,attack:true})};
function route(id,offensive){
 return offensive&&id==='sage_revelation'?attack:routes.get(id);
}
function track(player){
 const mechanic=root.ClassUltimateSystem?.catalog[player.class]?.mechanic.id;
 const sword={"護法真君":4,"狂戰真君":5,"影殺真君":6,"道法真君":7,"鐵壁真君":8,"劍仙真君":9,"鏈甲真君":10,"靈智真君":11,"雲霄真君":12}[player.class];
 const since=[],last=[];
 const passives=sword==null?[]:[
  ['xian-fa-zhi-ren',openerStart+sword-4,2.24,[3,7,12,9,2,5,15,6,22][sword-4]],
  ['jian-xin-tong-ming',sword,2.2],
  ['tie-gu',ironStart+sword-4,2.4],
  ['qiang-jian-ti-po',vitalityStart+sword-4,2.45],
  ['ling-qiao-shen-fa',stepStart+sword-4,2.45],
  ['dong-cha-xian-ji',sightStart+sword-4,2.5],
  ['zhi-ming-zhi-jue',instinctStart+sword-4,2.46],
  ['hui-xin-zhi-li',powerStart+sword-4,2.5],
  ['lian-huan-gong-shi',comboStart+sword-4,2.6],
  ['chuan-jia-jin',pierceStart+sword-4,2.6,[6,10,8,14,4,8,6,11,17][sword-4]],
  ['hu-ti-gang-qi',guardAuraStart+sword-4,2.6,[5,0,8,9,0,6,1,10,7][sword-4]],
  ['yin-xue',drainStart+sword-4,2.7,[4,7,12,10,1,8,4,11,14][sword-4]],
  ['sheng-sheng-bu-xi',renewStart+sword-4,2.7,[5,13,8,6,1,3,7,10,12][sword-4]]
 ];
 function cue(id,suffix=''){
  const art=route(cues[id][0]);
  root.playSound?.(art.sound+suffix,{trim:art.trim});
 }
 return function draw(ctx,front,time,px,py,ex,ey,height,w,h,playing){
  const state=player.classCombat||{},pools=player.classShields||{};
  const unit=Math.min(height/102,w/350,py/178);
  if(!(unit>0))return;
  function layer(id,t,extras={}){
   ctx.save();ctx.scale(unit,unit);
   (routes.get(cues[id][0]).live||paint)(ctx,id,t,front,{time:time/1000,sx:px/unit,sy:py/unit,tx:ex/unit,ty:ey/unit,width:w/unit,height:h/unit,...extras});
   ctx.restore();
  }
  function changed(id,n,onChange){
   if(!front&&last[id]!==n){
    onChange(last[id]||0);
    last[id]=n;
   }
   return (time-(since[id]??-1e6))/1000;
  }
  let stride;
  // 像素版被動自訂主角動作；沒有自訂的沿用原本的位移。
  const own=(id,dt)=>{const r=routes.get(cues[id][0]);if(!r.move)return false;stride=r.move(dt,unit,px)||stride;return true};
  if(sword!=null){
   // Only stagger the opening animations. All equipped seals persist independently.
   const selected=player.sharedPassiveCombat?.selected;
   // Normal attacks, not elapsed battle time, advance this passive.
   const shared=player.sharedPassiveCombat;
   const key='yu-zhan-yu-yong',local=sword-4,index=braveryStart+local;
   const cap=shared?.values?.[key]?.maxStacks||3;
   const stacks=selected?.includes(key)?Math.min(cap,shared.runtime?.braveryStacks||0):0;
   const stage=stacks===cap?2:stacks<=1?0:1;
   const timings=braveryBeats[local],hit=timings[stage];
   const elapsed=changed(index,stacks,old=>{
    if(stacks<=old)return;
    since[index]=time;
    const art=route(cues[index][0]);
    root.playSound?.(art.sound,{trim:art.trim,segment:[hit-.055,stage===2?3:timings[stage+1]-.29]});
   });
   if(stacks)layer(index,hit+elapsed,{stacks,cap,stage,elapsed});
   // Keep the seal until beforeAttack consumes the charge. Unequipping cancels it.
   const counter=counterStart+local;
   const equipped=selected?.includes('yi-shou-wei-gong');
   const charged=!!(equipped&&shared.runtime?.guardCounterReady);
   const block=counterGuards[local],releaseAt=cues[counter][2]-.44;
   const age=changed(counter,charged,was=>{
    if(!equipped||(!charged&&!was)){delete since[counter];return}
    since[counter]=time;
    const art=route(cues[counter][0]);
    root.playSound?.(art.sound,{trim:art.trim,segment:charged?[block-.055,releaseAt]:[releaseAt,3]});
   });
   if(charged){
    const hold=age>=.57;
    layer(counter,block+Math.min(age,.57),{charged:true,hold,sinceGuard:age});
   }else if(equipped&&age<1.26){
    layer(counter,releaseAt+age,{counterRelease:true});
   }
   // Low health holds the seal. Only a boosted attack starts the strike.
   const desperation=desperateStart+local;
   const bonus=shared?.values?.['jue-jing-fan-ji'];
   const available=!!bonus&&selected?.includes('jue-jing-fan-ji')&&player.hp>0;
   const danger=available&&player.hp/Math.max(1,player.maxHp)*100<bonus.hpThresholdPercent;
   const strikes=shared?.runtime?.desperationStrikes||0;
   const move=route(cues[desperation][0]);
   const offset=move.hit-.43;
   if(!front){
    if(!available)delete since[desperation];
    else if(strikes>(last[desperation]||0)){
     since[desperation]=time;
     root.playSound?.(move.sound,{trim:move.trim,segment:[offset,3]});
    }else if(danger&&!last.danger){
     root.playSound?.(move.sound,{trim:move.trim,segment:[.4,offset]});
    }
    last.danger=danger;
    last[desperation]=strikes;
   }
   const strikeAge=(time-(since[desperation]??-1e6))/1000;
   if(strikeAge<1.08)layer(desperation,offset+strikeAge,{danger});
   else if(danger)layer(desperation,1+time/1000,{danger,hold:true});
   // The survival shield joins the shared pool. Never re-arm it on a later shield gain.
   const survival=survivalStart+local;
   const saved=!!(selected?.includes('bu-qu-yi-zhi')&&shared?.runtime?.lethalSurvivalUsed);
   const lifeAge=changed(survival,saved,()=>{
    delete since.shieldBreak;
    if(!saved)return;
    since[survival]=time;
    const art=route(cues[survival][0]);
    root.playSound?.(art.sound,{trim:art.trim,segment:[.42,2.5]});
   });
   if(saved){
    if(!front&&!(player.shield>0)&&since.shieldBreak==null){
     since.shieldBreak=time;
     if(lifeAge>0){
      const art=route(cues[survival][0]);
      root.playSound?.(art.sound,{trim:art.trim,segment:[2.51,3]});
     }
    }
    const spent=since.shieldBreak==null?-1:(time-since.shieldBreak)/1000;
    const hold=lifeAge>cues[survival][2]+.24;
    if(!hold||spent<.5)layer(survival,.48+lifeAge,{spent,hold});
   }
   // The carry survives the encounter change. Only the first boosted hit releases it.
   const pursuit=pursuitStart+local;
   if(selected?.includes('cheng-sheng-zhui-ji')){
    const ready=shared.carry?.pursuitReady,used=shared.runtime?.pursuitUsed;
    const art=route(cues[pursuit][0]),offset=art.hit-.63;
    const elapsed=changed(pursuit,used?2:ready?1:0,()=>{
     if(!ready&&!used)return;
     since[pursuit]=time;
     root.playSound?.(art.sound,{trim:art.trim,segment:used?[offset,3]:[.27,.84]});
    });
    if(used&&elapsed<1.36){
     const dt=elapsed-.63;
     layer(pursuit,offset+elapsed);
     if(!front&&!own(pursuit,dt))stride={dt,opacity:1,passivePose:true,dx:unit*pursuitStep(local,dt),
      lift:unit*[6,5,15,9,2,18,6,12,18][local]*Math.sin(Math.PI*PixelSpiritArt.smoothStep((dt+.64)/1.23)),
      frame:Math.abs(dt)>.31?0:dt<-.075?2:dt<.09?3:4};
    }else if(ready)layer(pursuit,Math.min(.84,.27+elapsed),{ready,hold:true});
   }
   const echo=echoStart+local;
   if(selected?.includes('ling-li-hui-xiang')){
    const count=shared.runtime?.echoCount||0;
    const age=changed(echo,count,old=>{
     if(count<=old)return;
     since[echo]=time;
     cue(echo);
    });
    if(age<cues[echo][2]+.73)layer(echo,age);
   }
   const focus=focusStart+local;
   if(selected?.includes('fa-shu-zhuan-zhu')){
    const count=shared.runtime?.focusCount||0;
    const age=changed(focus,count,old=>{
     if(count<=old)return;
     since[focus]=time;
     const art=route(cues[focus][0]);
     root.playSound?.(art.sound,{trim:art.trim*(since[echo]===time ? .65 : 1)});
    });
    if(age<cues[focus][2]+.73)layer(focus,age,{compact:time-since[echo]<2300||shared?.runtime?.mandateCount>(last[mandateStart+local]||0)||time-since[mandateStart+local]<2300});
   }
   const breath=breathStart+local;
   if(selected?.includes('jing-xin-tiao-xi')){
    // Casting interrupts the first breath. Only a completed pair releases it.
    const pending=!!shared.runtime?.normalAttackChain;
    const pairs=shared.runtime?.breathCount||0;
    const art=route(cues[breath][0]);
    const age=changed(breath,pairs*2+Number(pending),old=>{
     since[breath]=time;
     last.exhale=!pending&&pairs>Math.floor(old/2);
     if(pending||last.exhale){
      root.playSound?.(art.sound,{trim:art.trim,segment:pending?[.33,art.hit-.04]:[art.hit-.04,3]});
     }
    });
    if(pending)layer(breath,Math.min(.38+age,art.hit-.04),{pending,age});
    else if(last.exhale&&age<.73)layer(breath,art.hit+age);
   }
   const resonance=resonanceStart+local;
   if(selected?.includes('yuan-su-gong-ming')){
    const hits=shared.runtime?.resonanceHits||0;
    const age=changed(resonance,hits,old=>{
     if(hits<=old||time-since[resonance]<1000*(cues[resonance][2]+.5))return;
     since[resonance]=time;
     cue(resonance);
    });
    if(age<cues[resonance][2]+.73)layer(resonance,age);
   }
   const mandate=mandateStart+local;
   if(selected?.includes('tian-ming-juan-gu')){
    const n=shared.runtime?.mandateCount||0;
    const age=changed(mandate,n,old=>{
     if(n<=old)return;
     since[mandate]=time;
     cue(mandate);
    });
    if(age<cues[mandate][2]+.73)layer(mandate,age,{boon:shared.runtime.mandateType});
   }
   let waiting=false;
   for(const [skill,index,duration,lift] of passives){
    const opening=skill==='xian-fa-zhi-ren';
    const active=!!selected?.includes(skill)&&(!opening||last[index]!==false);
    const ready=active&&(!waiting||last[index]===true);
    const age=changed(index,ready,()=>{if(ready){since[index]=time;cue(index)}});
    if(ready&&(!opening||age<duration))layer(index,age);
    const moved=!front&&ready&&(!opening||age<duration)&&own(index,age-cues[index][2]);
    if(!front&&ready&&!moved&&skill==='lian-huan-gong-shi'){
     const local=index-comboStart,a=age-cues[index][2];
     if(a<.42){
      const dt=beats[local].reduce((d,b)=>Math.abs(age-b)<Math.abs(d)?age-b:d,a);
      const travel=beats[local].reduce((s,b)=>s+Math.exp(-(((age-b+.08)/.093)**2)),0);
      stride={dt,opacity:1,passivePose:true,dx:unit*travel*[5,22,11,4,3,19,13,2,6][local],
       lift:unit*[6,4,13,11,1,7,5,9,16][local]*Math.sin(Math.PI*PixelSpiritArt.smoothStep((a+.64)/1.23)),
       frame:Math.abs(dt)>.31?0:dt<-.075?2:dt<.09?3:4};
     }
    }
    if(!front&&ready&&!moved&&lift!=null){
     const dt=age-cues[index][2];
     if(dt<(opening?1.01:.43)){
      stride={dt,opacity:1,passivePose:true,dx:opening?unit*step(index-openerStart,dt):0,
       lift:unit*lift*Math.sin(Math.PI*PixelSpiritArt.smoothStep((dt+.64)/1.23)),
       frame:dt<-.6||dt>.43?0:dt<-.1?4:5};
     }
    }
    if(!front&&ready&&!moved&&skill==='ling-qiao-shen-fa'){
     const local=index-stepStart,dt=age-cues[index][2];
     if(dt<.75){
      const [dx,lift]=motion(local,age);
      stride={dx:dx*unit,lift:lift*unit,dt,frame:dt<-.98||dt>.64?0:dt<-.45?1:dt<.08?2:3,
       opacity:local===3?PixelSpiritArt.smoothStep(Math.abs(dt+.315)/.18):1};
      if(local===2&&dt<.42)stride.echoes=[4,3,2,1].map(j=>{
       const [x,y]=motion(local,age-j*.104);
       return [x*unit,y*unit,.53*(1-j/5)*PixelSpiritArt.smoothStep(age/.4)];
      });
     }
    }
    if(active&&(!ready||age<duration))waiting=true;
   }
  }
  if(sword!=null&&player.sharedPassiveCombat?.selected?.includes('qu-ji-bi-xiong')){
   // The incoming-hit and gauge checks can both report the same dodge.
   const local=sword-4,fortune=fortuneStart+local,art=route(cues[fortune][0]);
   const rolls=player.sharedPassiveCombat.runtime?.fortuneDodges||0;
   const offset=art.hit-.55;
   const age=changed(fortune,rolls,old=>{
    if(rolls<=old)return;
    since[fortune]=time;
    root.playSound?.(art.sound,{trim:art.trim,segment:[offset,3]});
   });
   if(age<1.28){
    layer(fortune,offset+age);
    if(!front&&!own(fortune,age-.55)){
     const S=PixelSpiritArt.smoothStep,move=S((age-.16)/.34)*(1-S((age-.76)/.57));
     stride={passivePose:true,dt:1,frame:0,opacity:local===2?1-.56*move:1,
      dx:-Math.min(unit*[47,47,49,47,46,50,47,49,47][local],Math.max(0,px-height*.42))*move,
      lift:unit*[6,10,16,11,1,30,8,14,42][local]*move};
    }
   }
  }
  if(mechanic==='sage_deduction'){
   const cooldown=state.sageCooldownActions||0;
   const age=changed(0,cooldown,old=>{if(cooldown>old){since[0]=time;cue(0)}});
   if(age<2)layer(0,age);
   const boosted=state.nextActiveSkillMultiplier>1;
   const release=changed(1,boosted,old=>{if(old){since[1]=time;cue(1,'-release')}});
   if(!playing.some(p=>p.dungeon===route('sage_revelation'))&&(boosted||release<.45))
    layer(1,boosted?2.38:2.54+release);
  }
  if(mechanic==='cloud_aegis'){
   const shield=!!pools.cloud_aegis,regen=state.cloudShieldRegenerated;
   const age=changed(2,shield,old=>{
    if(shield||old){since[2]=time;cue(2,!shield?'-break':regen?'-regen':'')}
   });
   const actions=state.cloudRecoveryActions||0;
   changed('recovery',actions,old=>{if(actions>old&&actions<6)cue(2,'-tick')});
   if(shield||state.cloudShieldBroken||age<.55)
    layer(2,shield?age:1.26+age,{shield,regen,actions,recovering:state.cloudShieldBroken});
   const canopy=!!pools.cloud_canopy;
   const broken=changed(3,canopy,old=>{if(old){since[3]=time;cue(3,'-counter')}});
   if(canopy&&!playing.some(p=>p.dungeon===route('cloud_canopy')))layer(3,2+time/1000);
   if(!canopy&&broken<.9)layer(3,2.01+broken,{counter:true});
  }
  return stride;
 };
}
root.PixelInsightArt={route,track};
})(window);
