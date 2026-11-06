'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {buildDesigns}=require('./skill-vfx-designs.cjs');
const ROOT = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(ROOT, file), 'utf8');
function constant(source, name) {
    const match = new RegExp('const\\s+' + name + '\\s*=').exec(source);
    if (!match) throw new Error('Missing constant: ' + name);
    const start = source.indexOf('{', match.index);
    let depth = 0, quote = null, escaped = false;
    for (let i = start; i < source.length; i++) {
        const ch = source[i];
        if (quote) { if (escaped) escaped = false; else if (ch === '\\') escaped = true; else if (ch === quote) quote = null; continue; }
        if (ch === '"' || ch === "'" || ch === '`') { quote = ch; continue; }
        if (ch === '{') depth++;
        if (ch === '}' && --depth === 0) return vm.runInNewContext('(' + source.slice(start, i + 1) + ')');
    }
    throw new Error('Unclosed constant: ' + name);
}
function hash(value) { let h = 2166136261; for (const ch of value) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
const families = ['light', 'circle', 'fire', 'ice', 'lightning', 'water', 'nature', 'metal', 'void', 'soul', 'impact', 'status'];
const sharedShapes = {
    'po-jun-jian-jue':['metal','slash'], 'kai-shan-zhan':['impact','cleave'], 'zhui-hun-ci':['soul','pierce'],
    'san-cai-lian-zhan':['metal','triple'], 'zhu-xie-yi-ji':['light','cross'], 'xue-sha-zhan':['fire','drain'],
    'lie-yan-jian-qi':['fire','slash'], 'han-shuang-feng-mai':['ice','crystal'], 'jing-lei-jue':['lightning','bolt'],
    'qing-mu-chan-shen':['nature','vine'], 'hou-tu-zhen-ji':['metal','shatter'], 'wu-xing-lun-zhuan':['circle','elements'],
    'hui-chun-shu':['nature','heal'], 'jin-gang-hu-ti':['light','shield'], 'qing-xin-jue':['water','heal'],
    'xuan-jia-fan-zhen':['metal','shield'], 'ji-feng-bu':['water','sweep'], 'ning-shen-jue':['light','aura'],
    'po-jia-zhou':['metal','shatter'], 'zhen-hun-yin':['soul','seal'], 'qu-san-jue':['light','dispel'],
    'ni-ming-jue':['soul','rebirth'], 'jie-shi-fan-ji':['impact','cross'], 'tai-xu-gui-yi':['void','portal'],
    'jian-xin-tong-ming':['light','seal'], 'tie-gu':['metal','shield'], 'qiang-jian-ti-po':['status','aura'],
    'ling-qiao-shen-fa':['water','sweep'], 'dong-cha-xian-ji':['light','cross'], 'zhi-ming-zhi-jue':['void','seal'],
    'hui-xin-zhi-li':['impact','cross'], 'lian-huan-gong-shi':['metal','triple'], 'chuan-jia-jin':['metal','pierce'],
    'hu-ti-gang-qi':['status','shield'], 'yin-xue':['soul','drain'], 'sheng-sheng-bu-xi':['nature','heal'],
    'xian-fa-zhi-ren':['lightning','bolt'], 'yu-zhan-yu-yong':['fire','charge'], 'yi-shou-wei-gong':['metal','chain'],
    'jue-jing-fan-ji':['fire','cleave'], 'bu-qu-yi-zhi':['light','rebirth'], 'cheng-sheng-zhui-ji':['metal','triple'],
    'ling-li-hui-xiang':['circle','elements'], 'fa-shu-zhuan-zhu':['circle','aura'], 'jing-xin-tiao-xi':['water','heal'],
    'yuan-su-gong-ming':['circle','elements'], 'qu-ji-bi-xiong':['water','sweep'], 'tian-ming-juan-gu':['light','reward']
};
const classStyles = {
    guardian:{family:'status',shape:'shield',motif:'龜甲六角',arms:6}, berserker:{family:'fire',shape:'cleave',motif:'交叉血刃',arms:4},
    shadow:{family:'soul',shape:'triple',motif:'影刃三折',arms:3}, dao:{family:'circle',shape:'elements',motif:'陰陽雙環',arms:2},
    iron:{family:'metal',shape:'shield',motif:'山嶽重壁',arms:8}, sword:{family:'light',shape:'slash',motif:'飛劍七芒',arms:7},
    chain:{family:'metal',shape:'chain',motif:'鎖環九節',arms:9}, spirit:{family:'circle',shape:'seal',motif:'星盤五軌',arms:5},
    cloud:{family:'water',shape:'sweep',motif:'雲翼雙弧',arms:2}
};
function inferFamily(name, owner) {
    const text = name + ' ' + owner;
    if (/雷|電/.test(text)) return 'lightning';
    if (/冰|寒|霜|凍/.test(text)) return 'ice';
    if (/火|炎|焰|燼|熔|焚|朱雀/.test(text)) return 'fire';
    if (/水|浪|潮|海|濤|流|洪/.test(text)) return 'water';
    if (/藤|木|葉|花|草|樹|松|毒|生機/.test(text)) return 'nature';
    if (/魂|冥|幽|鬼|亡|死|骨|墓|影/.test(text)) return 'soul';
    if (/虛|空|混沌|奇點|時序|終焉|乙太/.test(text)) return 'void';
    if (/金|岩|石|晶|甲|刃|劍|鐵|庚|地|山/.test(text)) return 'metal';
    if (/光|聖|神|靈光/.test(text)) return 'light';
    if (/符|咒|印|陣|星|法|天機/.test(text)) return 'circle';
    return 'impact';
}
function inferShape(name, template, family) {
    const templates = {enemyShield:'shield',enemyBuff:'aura',counterStance:'chain',playerDebuff:'seal',dotPlayer:'curse',healEnemy:'heal',revive:'rebirth',dispelPlayer:'dispel',gaugeModifier:'seal',charge:'charge'};
    if (templates[template]) return templates[template];
    if (/箭|矢|針|槍|刺|射線|射擊|光束|靈炮|導彈/.test(name)) return 'pierce';
    if (/連|萬刃|萬劍|齊射|風暴/.test(name)) return 'triple';
    if (/斬|刃|鐮|劈/.test(name)) return 'slash';
    if (/爪|撕|咬|啄|撲/.test(name)) return 'claw';
    if (/藤|纏|根|盤鎖/.test(name)) return 'vine';
    if (/碎|裂|崩|砸|拳|擊|踐|壓/.test(name)) return 'shatter';
    if (/汲|吸|吞|噬/.test(name)) return 'drain';
    return {light:'cross',circle:'seal',fire:'pillar',ice:'crystal',lightning:'bolt',water:'wave',nature:'leaf',metal:'shatter',void:'portal',soul:'curse',impact:'cross',status:'shield'}[family];
}
function build() {
    const window = {};
    const context = vm.createContext({window, console});
    for (const file of ['js/region-world-system.js','js/region-monster-catalog.js','js/skill-system.js']) vm.runInContext(read(file), context, {filename:file});
    const monsterSource = read('js/monster-skills.js');
    if (!/\}\)\(\);\s*$/.test(monsterSource)) throw new Error('Monster inventory extraction boundary changed');
    vm.runInContext(monsterSource.replace(/\}\)\(\);\s*$/, 'window.__allSkills=Object.values(skills);window.__definitions=Object.values(definitionsById);})();'), context);
    const gameSource = read('js/game.js');
    const companions = constant(gameSource, 'ZODIAC_COMPANIONS'), pets = constant(gameSource, 'PETS');
    const classNames = ['護法真君','狂戰真君','影殺真君','道法真君','鐵壁真君','劍仙真君','鏈甲真君','靈智真君','雲霄真君'];
    const classIds = Object.keys(classStyles);
    const definitions = [], effects = [], seen = new Set();
    function add(def, variants) {
        if (seen.has(def.key)) throw new Error('Duplicate definition: ' + def.key);
        seen.add(def.key); definitions.push(def);
        for (const variant of variants || [null]) {
            const style = classStyles[variant || def.classId];
            const key = def.key + (variant ? '/' + variant : '');
            const family = def.family || inferFamily(def.name, def.owner);
            effects.push({...def,key,definitionKey:def.key,classId:variant || def.classId || null,
                owner:variant ? classNames[classIds.indexOf(variant)] : def.owner,
                family,shape:def.shape || inferShape(def.name,def.template,family),seed:hash(key),
                motif:style?.motif || def.owner,arms:style?.arms || 3 + hash(def.owner) % 7,
                duration:def.category === 'normal' ? .64 : ['passive','mechanic','companion'].includes(def.category) ? 1.6 : 1.28,
                frames:16,frameSize:512,columns:4,rows:4,
                atlas:'assets/battles/skill-preview/animations/' + hash(key).toString(16).padStart(8,'0') + '.webp',
                source:'assets/battles/skill-preview/sources/' + family + '.webp',
                thumbnail:'assets/battles/skill-preview/thumbnails/' + hash(key).toString(16).padStart(8,'0') + '.webp'});
        }
    }
    for (let i=0;i<classNames.length;i++) {
        const owner=classNames[i],classId=classIds[i],cls=window.ClassUltimateSystem.catalog[owner],style=classStyles[classId];
        const mechanicShapes={guardian:'shield',berserker:'drain',shadow:'sweep',dao:'elements',iron:'heal',sword:'triple',chain:'chain',spirit:'seal',cloud:'shield'};
        for (const category of ['mechanic','ultimate']) { const skill=cls[category]; add({key:'class/'+classId+'/'+skill.id,id:skill.id,name:skill.name,description:skill.description,owner,category,classId,family:style.family,shape:category === 'mechanic' ? mechanicShapes[classId] : style.shape,target:category === 'mechanic' || /護盾|回復|淨化|重置/.test(skill.description)?'player':'enemy',lifecycle:category==='mechanic'}); }
    }
    for (const skill of window.SharedSkillSystem.catalog) {
        const design=sharedShapes[skill.id];const scaled=window.SharedSkillSystem.getScaledSkill(skill.id,1);
        add({key:'shared/'+skill.id,id:skill.id,name:skill.name,description:scaled.description || skill.formula,owner:'共用術式',category:skill.type,family:design?.[0],shape:design?.[1] || (skill.type==='passive'?'aura':null),target:skill.type==='passive'||['hui-chun-shu','jin-gang-hu-ti','qing-xin-jue','xuan-jia-fan-zhen','ji-feng-bu','ning-shen-jue','ni-ming-jue'].includes(skill.id)?'player':'enemy',lifecycle:skill.type==='passive'},classIds);
    }
    for (const [ownerId,owner] of Object.entries(companions)) owner.skills.forEach((skill,index) => {
        const economic=skill.effect && Object.keys(skill.effect).every(key=>['goldBonus','expBonus','dropBonus'].includes(key));
        add({key:'companion/'+ownerId+'/'+index,id:ownerId+'-'+index,name:skill.name,description:JSON.stringify(skill.effect || {}),owner:owner.name,ownerId,category:'companion',template:'passive',family:inferFamily(skill.name,owner.name),shape:economic?'reward':/毒/.test(skill.name)?'curse':/回復|治療/.test(skill.name)?'heal':/反傷|真實|破甲/.test(skill.name)?'pierce':'aura',target:/毒|反傷|真實|破甲/.test(skill.name)?'enemy':'player',economic:!!economic,lifecycle:!economic});
    });
    for (const [ownerId,owner] of Object.entries(pets)) owner.skills.forEach((skill,index)=>{const type=skill.effect?.type||skill.type;add({key:'pet/'+ownerId+'/'+index,id:ownerId+'-'+index,name:skill.name,description:JSON.stringify(skill),owner:owner.name,ownerId,category:'pet',template:type,shape:type==='heal'?'heal':['buff','shield'].includes(type)?/盾/.test(skill.name)?'shield':'aura':null,target:['heal','buff','shield'].includes(type)?'player':'enemy'});});
    for (const skill of window.__allSkills) {
        const owner=window.__definitions.find(def=>def.skillPool.includes(skill.id));
        if (!owner) throw new Error('Unowned monster skill: '+skill.id);
        let regionId=owner.regionId || (window.MonsterSkillSystem.catalogs.dungeon.includes(owner)?'dungeon':window.MonsterSkillSystem.catalogs.fiveElement.includes(owner)?'fiveElement':'legacy');
        const template={defense:'enemyShield',healing:'healEnemy',control:'playerDebuff',attack:'damage'}[skill.template]||skill.template;
        add({key:'monster/'+owner.monsterId+'/'+skill.id,id:skill.id,name:skill.name,description:skill.description,owner:owner.name,ownerId:owner.monsterId,regionId,category:'monster',template:skill.template,target:['enemyShield','enemyBuff','healEnemy','revive','counterStance'].includes(template)?'enemy':'player',lifecycle:!!skill.vfx?.lifecycle||['enemyShield','enemyBuff','playerDebuff','dotPlayer','revive','counterStance','charge'].includes(template)});
    }
    const skillDefinitionCount=definitions.length;
    if(skillDefinitionCount!==473)throw new Error('Expected 473 skill definitions; found '+skillDefinitionCount);
    for (let i=0;i<classNames.length;i++) add({key:'normal/class/'+classIds[i],id:'normal',name:'普通攻擊',owner:classNames[i],classId:classIds[i],category:'normal',family:classStyles[classIds[i]].family,shape:classStyles[classIds[i]].shape,target:'enemy'});
    const monsters=new Map(window.RegionMonsterCatalog.monsters.map(m=>[m.id,{id:m.id,name:m.name,regionId:m.regionId,image:m.image,icon:m.icon}]));
    for(const def of window.__definitions)if(!monsters.has(def.monsterId))monsters.set(def.monsterId,{id:def.monsterId,name:def.name,regionId:def.regionId||'legacy'});
    for(const monster of monsters.values())add({key:'normal/monster/'+monster.id,id:'normal',name:'普通攻擊',owner:monster.name,ownerId:monster.id,category:'normal',regionId:monster.regionId,target:'player',shape:inferShape(monster.name,'damage',inferFamily(monster.name,''))});
    for(const [ownerId,owner]of Object.entries(pets))add({key:'normal/pet/'+ownerId,id:'normal',name:'普通攻擊',owner:owner.name,ownerId,category:'normal',target:'enemy'});
    const designs=buildDesigns(effects);effects.forEach((effect,i)=>effect.design=designs[i]);
    const summary={skillDefinitions:skillDefinitionCount,normalDefinitions:definitions.length-skillDefinitionCount,effects:effects.length,classes:9,monsterSkills:window.__allSkills.length,sharedSkills:48,companionSkills:32,petSkills:24};
    return {version:2,generation:'image_gen textures + individual semantic silhouettes and choreography',frameSize:512,families,classNames,classIds,summary,definitions,effects,monsters:[...monsters.values()],classArt:classIds.map((id,i)=>({id,name:classNames[i],sheet:'assets/pixel-characters/'+id+'-walk.png'}))};
}
if(require.main===module){
    const catalog=build();const folder=path.join(ROOT,'assets/battles/skill-preview');fs.mkdirSync(folder,{recursive:true});
    fs.writeFileSync(path.join(folder,'catalog.json'),JSON.stringify(catalog,null,2)+'\n');
    fs.writeFileSync(path.join(folder,'designs.json'),JSON.stringify({version:2,effects:catalog.effects.map(e=>({key:e.key,name:e.name,owner:e.owner,...e.design}))},null,2)+'\n');
    const groups=new Map();for(const d of catalog.definitions){const group=d.category==='monster'?d.regionId:d.category;(groups.get(group)||groups.set(group,[]).get(group)).push(d);}
    let md='# 技能與特效完整清單\n\n原始技能定義 '+catalog.summary.skillDefinitions+' 筆；普攻 '+catalog.summary.normalDefinitions+' 筆；含九職業共用技能版本共 '+catalog.effects.length+' 款動畫。舊制 27 招已排除。\n\n';
    for(const [group,defs]of groups){md+='## '+group+'\n\n| 擁有者 | 技能 | 原始 ID | 特效方向 |\n|---|---|---|---|\n';for(const d of defs){const e=catalog.effects.find(x=>x.definitionKey===d.key);md+='| '+d.owner+' | '+d.name+' | '+d.id+' | '+e.design.title+' / '+e.design.layout+' / '+e.design.motion+(d.economic?'（收益提示）':'')+' |\n';}md+='\n';}
    fs.writeFileSync(path.join(ROOT,'docs/SKILL_VFX_INVENTORY.md'),md);console.log(JSON.stringify(catalog.summary));
}
module.exports={build,hash,constant,ROOT};
