'use strict';
// Art recipes describe visible structure, never combat behaviour. Seeds only
// drive small particles; they do not select the main silhouette.
const labels={
 sword:'飛劍',axe:'重斧',dagger:'影匕',arrow:'羽矢',lance:'光槍',crescent:'弧刃',flame:'火舌',meteor:'隕星',
 crystal:'冰晶',snowflake:'霜花',lightning:'雷枝',thundercloud:'雷雲',vine:'藤束',leaf:'靈葉',flower:'繁花',seed:'生機種',
 mountain:'山岳',rock:'裂岩',coin:'靈錢',gem:'靈晶',shield:'甲盾',hexagon:'龜甲',fortress:'城壁',bell:'鎮魂鐘',
 scroll:'靈籙',lotus:'蓮華',orb:'光珠',cross:'聖十字',eye:'靈目',mirror:'靈鏡',chain:'鎖鏈',lock:'封鎖',
 hourglass:'時砂',wing:'光翼',feather:'飛羽',skull:'魂骨',fang:'毒牙',claw:'獸爪',paw:'足印',antler:'鹿角',
 shell:'螺甲',horn:'牛角',jaw:'獠口',turtle:'玄武',dragon:'龍首',phoenix:'鳳翼',serpent:'蛇形',web:'蛛網',
 bat:'蝠翼',rabbit:'兔耳',mask:'鬼面',compass:'羅盤',taiji:'陰陽',gate:'界門',star:'星芒',comet:'流星',
 hammer:'戰錘',cannon:'靈炮',rocket:'靈彈',prism:'折光晶',heart:'氣血心',droplet:'水滴',wave:'潮弧',cloud:'雲卷',
 cage:'牢籠',sun:'日輪',fist:'重拳',scarab:'甲蟲',beak:'尖喙',trident:'三叉',rune:'符片',bladefan:'刃扇',crown:'王冠'
};
const framing=require('./skill-vfx-framing.json');
const layouts=['single','fan','triangle','cross','halo','wings','column','stagger','crescent','lattice','cage','spiral','orbit','crown','bridge','rain','helix','horizon','sanctuary','rupture','wheel','opposing','steps','constellation'];
const motions=['thrust','drop','rise','orbit','coil','split','converge','pulse','sweep','erupt','blink','ripple','unfold','rebound','siphon','shower'];
const finishers=['shards','petals','feathers','needles','stones','stars','leaves','flames','flakes','chains','runes','waves','crosses','gems','fangs','clouds','comets','seeds','blades','prisms'];
const formationNames={single:'凝聚主體',fan:'扇形展開',triangle:'三角交錯',cross:'十字交擊',halo:'六方護佑',wings:'雙翼展開',column:'縱列貫穿',stagger:'錯位連擊',crescent:'弧形追斬',lattice:'格陣交織',cage:'四向合圍',spiral:'螺旋收束',vortex:'渦心收束',orbit:'四軌環繞',crown:'冠形升起',bridge:'壁壘展開',rain:'散射落雨',helix:'雙旋纏繞',horizon:'橫向震擊',sanctuary:'庇護之域',rupture:'兩側破裂',wheel:'五方輪轉',opposing:'對向交會',steps:'階梯殘影',constellation:'星位聯動'};
const motionNames={thrust:'前衝貫穿',drop:'由上劈落',rise:'向上生長',orbit:'迴軌運行',coil:'纏繞盤旋',split:'分裂展開',converge:'向心聚合',pulse:'氣息脈動',sweep:'橫掃掠過',erupt:'蓄勢爆發',blink:'閃身突襲',ripple:'波紋擴散',unfold:'層層展開',rebound:'擋擊反彈',siphon:'汲取收束',shower:'連續落擊'};
const profile=(primary,accent,layout,motion,finish)=>({primary,accent,layout,motion,finish});
const shared={
 'po-jun-jian-jue':profile('sword','shield','fan','thrust','shards'),
 'kai-shan-zhan':profile('axe','mountain','single','drop','stones'),
 'zhui-hun-ci':profile('lance','skull','spiral','thrust','needles'),
 'san-cai-lian-zhan':profile('dagger','star','triangle','blink','blades'),
 'zhu-xie-yi-ji':profile('cross','sun','cross','erupt','crosses'),
 'xue-sha-zhan':profile('crescent','heart','opposing','siphon','flames'),
 'lie-yan-jian-qi':profile('flame','sword','crescent','sweep','flames'),
 'han-shuang-feng-mai':profile('crystal','lock','cage','converge','flakes'),
 'jing-lei-jue':profile('lightning','thundercloud','column','drop','stars'),
 'qing-mu-chan-shen':profile('vine','seed','helix','coil','leaves'),
 'hou-tu-zhen-ji':profile('mountain','hammer','horizon','erupt','stones'),
 'wu-xing-lun-zhuan':profile('prism','taiji','wheel','orbit','gems'),
 'hui-chun-shu':profile('flower','heart','sanctuary','rise','petals'),
 'jin-gang-hu-ti':profile('fortress','shield','bridge','unfold','prisms'),
 'qing-xin-jue':profile('droplet','lotus','single','ripple','waves'),
 'xuan-jia-fan-zhen':profile('hexagon','mirror','halo','rebound','shards'),
 'ji-feng-bu':profile('wing','feather','steps','blink','feathers'),
 'ning-shen-jue':profile('eye','compass','constellation','converge','stars'),
 'po-jia-zhou':profile('hammer','shield','rupture','split','shards'),
 'zhen-hun-yin':profile('bell','scroll','cage','drop','runes'),
 'qu-san-jue':profile('lotus','mirror','wings','unfold','petals'),
 'ni-ming-jue':profile('phoenix','heart','single','rise','feathers'),
 'jie-shi-fan-ji':profile('fist','mirror','opposing','rebound','crosses'),
 'tai-xu-gui-yi':profile('gate','hourglass','vortex','converge','comets'),
 'jian-xin-tong-ming':profile('sword','eye','single','pulse','stars'),
 'tie-gu':profile('rock','skull','column','unfold','stones'),
 'qiang-jian-ti-po':profile('heart','horn','halo','pulse','seeds'),
 'ling-qiao-shen-fa':profile('feather','paw','steps','sweep','clouds'),
 'dong-cha-xian-ji':profile('eye','arrow','cross','unfold','needles'),
 'zhi-ming-zhi-jue':profile('dagger','eye','crown','blink','blades'),
 'hui-xin-zhi-li':profile('hammer','star','single','pulse','crosses'),
 'lian-huan-gong-shi':profile('chain','sword','helix','coil','blades'),
 'chuan-jia-jin':profile('lance','hexagon','column','thrust','prisms'),
 'hu-ti-gang-qi':profile('shield','cloud','sanctuary','unfold','waves'),
 'yin-xue':profile('fang','heart','spiral','siphon','gems'),
 'sheng-sheng-bu-xi':profile('seed','vine','column','rise','leaves'),
 'xian-fa-zhi-ren':profile('arrow','lightning','fan','thrust','needles'),
 'yu-zhan-yu-yong':profile('flame','fist','crown','erupt','flames'),
 'yi-shou-wei-gong':profile('shield','lance','opposing','rebound','blades'),
 'jue-jing-fan-ji':profile('axe','heart','rupture','rebound','stones'),
 'bu-qu-yi-zhi':profile('sun','fortress','single','rise','crosses'),
 'cheng-sheng-zhui-ji':profile('claw','arrow','stagger','thrust','fangs'),
 'ling-li-hui-xiang':profile('orb','bell','opposing','ripple','waves'),
 'fa-shu-zhuan-zhu':profile('scroll','eye','lattice','converge','runes'),
 'jing-xin-tiao-xi':profile('lotus','droplet','sanctuary','pulse','petals'),
 'yuan-su-gong-ming':profile('prism','star','constellation','orbit','prisms'),
 'qu-ji-bi-xiong':profile('mirror','feather','wings','blink','clouds'),
 'tian-ming-juan-gu':profile('coin','sun','crown','shower','gems')
};
const classes={
 guardian_aegis:profile('hexagon','turtle','halo','unfold','prisms'),
 guardian_domain:profile('turtle','fortress','bridge','drop','stones'),
 berserker_blood:profile('heart','horn','opposing','pulse','flames'),
 berserker_cleave:profile('axe','sun','rupture','drop','blades'),
 assassin_step:profile('paw','dagger','steps','blink','feathers'),
 assassin_execution:profile('dagger','mask','stagger','blink','blades'),
 tao_balance:profile('taiji','seed','wheel','orbit','petals'),
 tao_unity:profile('scroll','prism','constellation','converge','runes'),
 bulwark_stillness:profile('mountain','heart','single','rise','seeds'),
 bulwark_immortal:profile('fortress','lotus','sanctuary','unfold','prisms'),
 sword_chain:profile('sword','chain','helix','thrust','blades'),
 sword_heaven:profile('lance','gate','column','split','comets'),
 chain_guard:profile('chain','shield','lattice','unfold','chains'),
 chain_array:profile('lock','chain','cage','rebound','chains'),
 sage_deduction:profile('compass','hourglass','wheel','orbit','runes'),
 sage_revelation:profile('eye','scroll','constellation','erupt','stars'),
 cloud_aegis:profile('cloud','wing','wings','ripple','clouds'),
 cloud_canopy:profile('wing','shield','sanctuary','unfold','feathers')
};
const petSkills={
 '小火花':profile('flame','dragon','single','thrust','stars'),
 '烈焰噴射':profile('dragon','flame','fan','thrust','flames'),
 '龍之咆哮':profile('horn','dragon','horizon','ripple','waves'),
 '煉獄火海':profile('meteor','flame','rain','shower','flames'),
 '上古龍威':profile('dragon','crown','crown','drop','fangs'),
 '星辰寂滅':profile('comet','star','constellation','converge','comets'),
 '靈光射擊':profile('arrow','eye','single','thrust','prisms'),
 '靈彈連射':profile('rocket','cannon','stagger','shower','crosses'),
 '導彈齊射':profile('rocket','star','fan','drop','flames'),
 '靈炮轟擊':profile('cannon','orb','column','thrust','stones'),
 '護盾生成':profile('prism','fortress','lattice','unfold','prisms'),
 '創世光束':profile('sun','prism','column','split','crosses'),
 '虛空凝視':profile('eye','gate','single','pulse','runes'),
 '暗影突襲':profile('dagger','mask','steps','blink','blades'),
 '虛空汲取':profile('gate','heart','spiral','siphon','gems'),
 '深淵波動':profile('wave','skull','horizon','ripple','waves'),
 '虛空囚籠':profile('cage','lock','cage','converge','chains'),
 '混沌崩塌':profile('gate','prism','rupture','converge','shards')
};
const speciesRules=[
 [/朱雀|鳳|鳥|鷹|雞|雀|鶴|鴉/,'phoenix'],[/玄武|龜/,'turtle'],[/龍|蛟/,'dragon'],
 [/蛇|蟒/,'serpent'],[/蝙|蝠/,'bat'],[/蛛/,'web'],[/兔/,'rabbit'],[/鹿/,'antler'],
 [/牛|羊/,'horn'],[/虎|豹|狼|犬|狗|獅|豺/,'jaw'],[/豬|豚|鼠/,'fang'],
 [/猿|猴|熊|巨人|巨魔/,'fist'],[/蟹|蠍/,'claw'],[/蟲|甲蟲/,'scarab'],
 [/蝴|蝶|蛾/,'wing'],[/魚|蛙|蟾|水母/,'droplet'],[/蜥|鱷/,'shell'],
 [/骷|骨|亡|死|墓/,'skull'],[/鬼|幽|魂|冥|影/,'mask'],
 [/傀儡|機|靈眼|核心/,'prism'],[/石|岩|山|土/,'mountain'],
 [/花|草|木|藤|樹|林/,'leaf'],[/兵|衛|將|守護|甲/,'shield'],
 [/法|師|仙|道|符|妖/,'scroll'],[/箭|弓|弩|盜/,'arrow']
];
function species(owner){return speciesRules.find(([test])=>test.test(owner))?.[1]||'gem';}
function action(def){
 const text=def.name;
 const rules=[
  [/箭|矢|針|射/,'arrow','fan','thrust','needles'],[/炮|光束|雷射|射線/,'cannon','column','thrust','prisms'],
  [/隕|星辰|流星/,'comet','rain','shower','comets'],[/劍|刃|斬|鐮/,'sword','crescent','sweep','blades'],
  [/斧|劈|砍/,'axe','single','drop','stones'],[/槍|刺|穿/,'lance','column','thrust','needles'],
  [/鎖|牢|籠|束|封/,'lock','cage','converge','chains'],[/震|踐|砸|重擊|壓/,'hammer','horizon','erupt','stones'],
  [/爪|撕/,'claw','stagger','sweep','fangs'],[/咬|牙|啄/,'fang','opposing','thrust','fangs'],
  [/毒|腐|瘴|疫/,'droplet','helix','siphon','seeds'],[/吸|汲|噬|吞/,'jaw','spiral','siphon','gems'],
  [/吐|噴|液/,'droplet','fan','shower','waves'],[/吼|嘯|咆|鳴|回音/,'bell','horizon','ripple','waves'],
  [/治|回復|回生|再生/,'flower','sanctuary','rise','petals'],[/復起|復生|甦|重生/,'phoenix','single','rise','feathers'],
  [/盾|壁|硬殼|護體/,'shield','bridge','unfold','prisms'],[/反|反震|反擊/,'mirror','opposing','rebound','shards'],
  [/凍|寒|冰|霜/,'crystal','crown','drop','flakes'],[/雷|電/,'lightning','cross','drop','stars'],
  [/火|炎|焰|熔|焚/,'flame','column','erupt','flames'],[/根|藤|纏|葉/,'vine','helix','coil','leaves'],
  [/花|生機/,'flower','halo','rise','petals'],[/風|旋|渦|潮|浪/,'wave','spiral','sweep','waves'],
  [/翼|羽|飛/,'wing','wings','unfold','feathers'],[/咒|邪|詛|印/,'scroll','lattice','drop','runes'],
  [/影|隱|鬼/,'mask','steps','blink','blades'],[/星|光|聖/,'star','constellation','pulse','stars']
 ];
 const match=rules.find(([test])=>test.test(text));
 if(match)return profile(match[1],species(def.owner),match[2],match[3],match[4]);
 const byTemplate={
  enemyShield:profile('fortress','shield','bridge','unfold','prisms'),enemyBuff:profile('sun','heart','crown','rise','seeds'),
  counterStance:profile('mirror','chain','opposing','rebound','blades'),playerDebuff:profile('scroll','lock','lattice','drop','runes'),
  dotPlayer:profile('fang','droplet','helix','siphon','seeds'),healEnemy:profile('lotus','heart','sanctuary','rise','petals'),
  revive:profile('phoenix','skull','single','rise','feathers'),dispelPlayer:profile('mirror','lotus','wings','split','petals'),
  gaugeModifier:profile('hourglass','compass','wheel','orbit','runes'),charge:profile('orb','sun','single','converge','stars')
 };
 return byTemplate[def.template]||profile(species(def.owner),'star','single','thrust','shards');
}
function companion(def){
 const main=species(def.owner),name=def.name;
 if(def.economic)return profile(/歷練/.test(name)?'scroll':'coin',main,/歷練/.test(name)?'column':'crown','shower',/歷練/.test(name)?'runes':'gems');
 const rules=[[/回復|治療/,'heart','sanctuary','rise','petals'],[/死|抵抗/,'phoenix','wings','rise','feathers'],
 [/閃避/,'feather','steps','blink','clouds'],[/暴傷/,'axe','cross','erupt','blades'],[/暴擊|必暴/,'eye','crown','thrust','stars'],
 [/防禦|減傷/,'shield','bridge','unfold','prisms'],[/HP加成/,'heart','halo','pulse','seeds'],
 [/命中/,'arrow','constellation','converge','needles'],[/反傷/,'mirror','opposing','rebound','shards'],
 [/破甲|真實/,'lance','rupture','thrust','stones'],[/毒/,'fang','helix','coil','seeds'],
 [/攻擊/,'fist','fan','thrust','crosses'],[/屬性|隨機/,'prism','wheel','orbit','gems']];
 const a=rules.find(([test])=>test.test(name));return a?profile(a[1],main,a[2],a[3],a[4]):profile(main,'star','halo','pulse','stars');
}
const classPatterns={guardian:'bastion',berserker:'cleft',shadow:'phantom',dao:'duality',iron:'bulwark',sword:'flight',chain:'bound',spirit:'astrolabe',cloud:'cloudborne'};
// Explicit art direction for silhouettes that remained too close in the
// three-phase monochrome review. Each correction follows the named ability.
const refinements={
 'monster/深淵巨蝠/region-normal-20-skill':profile('fang','bat','single','siphon','fangs'),
 'monster/scarlet-lava-lizard/scarlet-lava-lizard-breath':profile('flame','shell','horizon','thrust','flames'),
 'normal/monster/scarlet-lava-lizard':profile('shell','claw','opposing','rebound','stones'),
 'monster/azure-iron-wolf/azure-ironmane-rend':profile('claw','jaw','rupture','sweep','blades'),
 'normal/monster/木行妖王':profile('leaf','vine','rain','shower','leaves'),
 'normal/monster/blackstone-shell-scorpion':profile('claw','fang','lattice','thrust','fangs'),
 'monster/nether-tomb-beetle/nether-tomb-beetle-bite':profile('fang','scarab','single','blink','fangs'),
 'normal/monster/岩甲魔蟹':profile('claw','shell','opposing','split','stones'),
 'normal/monster/azure-vine-sprite':profile('vine','seed','helix','rise','leaves'),
 'normal/monster/水行妖王':profile('wave','crown','horizon','ripple','waves'),
 'monster/blackstone-crystal-spider/blackstone-crystal-thread':profile('web','crystal','cage','converge','prisms'),
 'monster/熔岩巨魔/region-normal-28-skill':profile('hammer','flame','single','drop','stones'),
 'monster/永恆石靈/special-eternal-06':profile('mountain','heart','sanctuary','rise','stones'),
 'normal/monster/火行妖王':profile('flame','crown','rain','shower','flames'),
 'monster/scarlet-vine-serpent/scarlet-vine-serpent-coil':profile('vine','fang','cage','coil','seeds'),
 'normal/monster/火行妖獸':profile('flame','claw','constellation','shower','flames'),
 'monster/scarlet-tree-parasite/scarlet-tree-parasite-sap':profile('droplet','vine','rain','shower','seeds'),
 'monster/死神使者/region-elite-15-skill':profile('skull','rune','cross','unfold','runes'),
 'monster/水行妖獸/element-3-1-03':profile('wave','shield','sanctuary','pulse','waves'),
 'monster/scarlet-venomfire-priest/scarlet-venomfire-priest-hex':profile('rune','fang','lattice','blink','flames'),
 'monster/scarlet-burning-sky-vermilion/scarlet-burning-sky-vermilion-renewal':profile('phoenix','heart','crown','rise','feathers'),
 'monster/墮天魔尊/dungeon-23-01':profile('wing','skull','wings','drop','feathers'),
 'normal/monster/blackstone-fault-lizard':profile('shell','rock','rupture','thrust','stones'),
 'normal/monster/celestial-cloud-wind-spirit':profile('cloud','feather','horizon','sweep','clouds'),
 'monster/烈焰精靈/dungeon-16-02':profile('flame','heart','sanctuary','pulse','flames'),
 'monster/scarlet-ember-bird/scarlet-ember-bird-dive':profile('feather','flame','steps','drop','feathers'),
 'monster/洞府守護者/boss-cavern-07':profile('fang','crystal','orbit','siphon','gems'),
 'monster/石靈守衛/region-elite-08-skill':profile('mountain','hammer','opposing','erupt','stones'),
 'normal/monster/azure-ancient-pine-spirit':profile('vine','leaf','helix','coil','leaves'),
 'normal/monster/尋寶鼠':profile('fang','coin','steps','blink','gems'),
 'normal/monster/tribulation-sand-puppet':profile('scroll','rock','constellation','drop','stones'),
 'monster/火行妖王/element-4-2-01':profile('claw','flame','cross','sweep','flames'),
 'monster/水行妖王/element-3-2-03':profile('lotus','droplet','sanctuary','rise','petals'),
 'monster/azure-treasure-rat/azure-shadow-pounce':profile('fang','mask','steps','thrust','fangs'),
 'normal/monster/celestial-thunder-falcon':profile('feather','lightning','wings','thrust','stars'),
 'monster/nether-soul-reaper/nether-soul-reaper-scythe':profile('crescent','skull','single','sweep','blades'),
 'monster/野狼/region-normal-07-skill':profile('claw','jaw','rupture','thrust','fangs'),
 'monster/木行妖獸/element-2-1-03':profile('vine','heart','helix','siphon','leaves'),
 'normal/monster/void-court-jade-puppet':profile('fist','gem','column','pulse','prisms'),
 'normal/monster/azure-treasure-rat':profile('fang','coin','opposing','drop','gems')
};
function signature(d){return [d.primary,d.accent,d.layout,d.motion,d.finish,d.classPattern].join('|');}
// Related glyphs can share an outer silhouette. A small accent or identity mark
// must not let two definitions reuse the same dominant formation and movement.
function dominantSignature(d){
 const related={lance:'sword',arrow:'sword',dagger:'sword',trident:'sword',hammer:'axe',fang:'claw',leaf:'body',feather:'body',rune:'body',scroll:'body',mask:'body',skull:'body',jaw:'body',shield:'body',fist:'body',sun:'body',coin:'body',orb:'body',mirror:'body',dragon:'body',paw:'body',gate:'body',lock:'body',droplet:'body',flower:'body',wing:'body',phoenix:'body',shell:'body',turtle:'body',scarab:'body',comet:'fire',meteor:'fire',flame:'fire',prism:'crystal',gem:'crystal'};
 const movement={rise:'expand',ripple:'expand',unfold:'expand',pulse:'expand'};
 return [related[d.primary]||d.primary,d.layout,movement[d.motion]||d.motion].join('|');
}
function buildDesigns(effects){
 const bases=new Map(),used=new Set();const designs=[];
 for(const effect of effects){
  let base=bases.get(effect.definitionKey);
  if(!base){
   const d=effect;
   base=refinements[d.definitionKey]||(d.definitionKey.startsWith('shared/')?shared[d.id]:classes[d.id]);
   if(!base&&d.category==='pet')base=petSkills[d.name];
   if(!base&&d.category==='companion')base=companion(d);
   if(!base&&d.category==='normal'){const role={guardian:['shield','hammer'],berserker:['axe','flame'],shadow:['dagger','mask'],dao:['scroll','taiji'],iron:['fist','fortress'],sword:['sword','star'],chain:['chain','lance'],spirit:['orb','eye'],cloud:['wing','cloud']}[d.classId];base=profile(role?.[0]||species(d.owner),role?.[1]||'paw','single','thrust','shards');}
   if(!base)base=action(d);
   base={...base,identity:d.classId&&['active','passive','mechanic','ultimate','normal'].includes(d.category)?base.accent:species(d.owner),echoLayout:'none'};
   // Owner and named move determine the initial silhouette. If two actual data
   // entries still have the same recipe, assign a different visible formation
   // and finisher, rather than changing a seed/colour/radius.
   let duplicate=0;while(used.has(dominantSignature(base))){
    base={...base,layout:layouts[duplicate%layouts.length],motion:motions[(duplicate+Math.floor(duplicate/layouts.length))%motions.length],
     finish:finishers[(Math.floor(duplicate/(layouts.length*motions.length)))%finishers.length]};
    if(++duplicate>layouts.length*motions.length*finishers.length)throw new Error('Art recipe exhausted '+d.key);
   }
   used.add(dominantSignature(base));bases.set(d.definitionKey,base);
  }
  const timing={thrust:[.15,.45,.78],drop:[.24,.6,.83],rise:[.1,.72,.9],orbit:[.1,.7,.88],coil:[.18,.68,.9],split:[.21,.5,.8],converge:[.14,.74,.91],pulse:[.1,.57,.9],sweep:[.13,.65,.86],erupt:[.27,.55,.77],blink:[.12,.43,.73],ripple:[.11,.67,.9],unfold:[.15,.73,.9],rebound:[.25,.61,.81],siphon:[.15,.76,.92],shower:[.18,.62,.86]}[base.motion];
  const design={...base,classPattern:classPatterns[effect.classId]||'native',definitionId:effect.definitionKey,
   title:labels[base.primary]+'・'+labels[base.accent],revision:'distinct-v2',timing:{anticipation:timing[0],impact:timing[1],release:timing[2]}};
  design.subtitle=formationNames[base.layout]+' · '+motionNames[base.motion];
  // Measured framing corrections preserve glow clearance. They do not count
  // toward structural uniqueness and stay constant throughout the animation.
  if(framing[effect.key])design.fitScale=framing[effect.key];
  design.signature=signature(design);design.intent=effect.name+'：'+design.title+'，'+design.layout+'／'+design.motion+'／'+design.finish;
  designs.push(design);
 }
 const all=new Set(designs.map(d=>d.signature));if(all.size!==effects.length)throw new Error('Repeated visible recipe '+(effects.length-all.size));
 return designs;
}
module.exports={buildDesigns,labels,layouts,motions,finishers,signature,dominantSignature};
