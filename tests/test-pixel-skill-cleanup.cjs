'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {constant}=require('../tools/build-skill-vfx-catalog.cjs');
let checks=0;const check=(condition,label)=>{assert.ok(condition,label);checks++;};
const source=fs.readFileSync('js/game.js','utf8'),skillSource=fs.readFileSync('js/skill-system.js','utf8');
function normalizeFn(s){const start=s.indexOf('function normalizeSharedSkillPlayer(');return s.slice(start,s.indexOf('\n',start));}
function activeFn(s){const start=s.indexOf('function tryTriggerPlayerSkill(');return s.slice(start,s.indexOf('function applyBattleStartSpecialEffects()',start));}
function harness(s){
    const window={CombatBalance:require('../js/combat-balance.js')};const context=vm.createContext({window,Math,Date});vm.runInContext(skillSource,context);
    context.gameState={player:{}};context.SKILLS=/const SKILLS\s*=/.test(s)?constant(s,'SKILLS'):{};
    context.applySharedActiveSkillEffects=result=>({damage:result.effects.filter(x=>x.type==='damage').reduce((sum,x)=>sum+x.amount,0),preCritDamage:0,playerHp:context.gameState.player.hp});
    context.resolveSharedPassive=()=>({});vm.runInContext(normalizeFn(s)+'\n'+activeFn(s),context);return context;
}
const h=harness(source),system=h.window.SharedSkillSystem;
check(!/\bSKILLS\b|preferredSkills/.test(source),'no old table or preferred list references');
check(!/skillData|nextCritGuaranteed/.test(source),'no obsolete guaranteed-crit skill branch');
check(source.match(/tryTriggerPlayerSkill\(/g).length===2,'only shared active trigger and its call remain');
check(source.includes('elementLoadout = gameState.player.elementLoadout || EquipmentElementSystem.resolveLoadout(gameState.player.equipment,gameState);'),'equipment element loadout initialized each combat turn');
check(source.includes("productionTurnHooks.companionTurnStart = () => {")&&source.includes("const companionTurnStart = triggerCompanionSkill('turn_start');"),'companion turn-start hook retained');
const fixtures=[
    {skills:['hui-chun-shu','tie-gu','jing-lei-jue'],skill:'old'},
    {skill:'回春術'}, {skill:'hui-chun-shu'}, {skill:'致命一擊'},
    {skills:['回春術','鐵骨','驚雷訣']}, {skills:['tie-gu','tie-gu','unknown']}, {skills:[]}
];
for(const fixture of fixtures){
    const player={...JSON.parse(JSON.stringify(fixture)),level:37,hp:71,maxHp:120,gold:456,equipment:{weapon:{id:'keep',atk:30}},inventoryMarker:['keep'],storyMarker:{chapter:6}};
    const before=JSON.stringify({gold:player.gold,equipment:player.equipment,inventoryMarker:player.inventoryMarker,storyMarker:player.storyMarker});
    h.normalizeSharedSkillPlayer(player,system);check(player.skills.length===3&&new Set(player.skills).size===3,'three unique normalized skills');
    check(player.skills.every(id=>system.catalog.some(s=>s.id===id)),'only current skill IDs');check(player.skill===player.skills[0],'scalar compatibility mirror retained');
    check(before===JSON.stringify({gold:player.gold,equipment:player.equipment,inventoryMarker:player.inventoryMarker,storyMarker:player.storyMarker}),'progress and equipment untouched');
    const roundtrip=JSON.parse(JSON.stringify(player));h.normalizeSharedSkillPlayer(roundtrip,system);assert.equal(JSON.stringify(player),JSON.stringify(roundtrip));checks++;
}
const names=Object.keys(h.window.ClassUltimateSystem.catalog),active=system.catalog.filter(s=>s.type==='active');
for(const name of names)for(const skill of active){
    h.gameState.player={class:name,skills:[skill.id,'tie-gu','jian-xin-tong-ming'],level:37,hp:10,maxHp:120,atk:90,armorPen:10,buffs:[],debuffs:[{name:'weak'}],lastDamageTaken:40};
    h.gameState.player.sharedActiveCombat=system.createActiveCombatState(h.gameState.player.skills);
    const result=h.tryTriggerPlayerSkill('onAttack',90,{enemy:{hp:25,maxHp:100,def:20,buffs:[],debuffs:[]},atbState:{player:60,enemy:40},rng:()=>.01});
    check(typeof result.triggered==='boolean',name+' '+skill.name+' resolves');check(result.triggered===false||Number.isFinite(result.damage),'finite shared result');
    check(h.tryTriggerPlayerSkill('onHitTaken',20,{}).triggered===false,'obsolete reactive hook is inert');
}
const baselinePath=process.argv[2];
if(baselinePath){const original=harness(fs.readFileSync(baselinePath,'utf8'));
    for(const fixture of fixtures){const a=JSON.parse(JSON.stringify(fixture)),b=JSON.parse(JSON.stringify(fixture));h.normalizeSharedSkillPlayer(a,system);original.normalizeSharedSkillPlayer(b,original.window.SharedSkillSystem);assert.equal(JSON.stringify(a),JSON.stringify(b));checks++;}
    for(const name of names)for(const skill of active){
        const snapshots=[];
        for(const c of [original,h]){
            const sys=c.window.SharedSkillSystem;c.gameState.player={class:name,skills:[skill.id,'tie-gu','jian-xin-tong-ming'],level:37,hp:10,maxHp:120,atk:90,armorPen:10,buffs:[],debuffs:[],lastDamageTaken:40};c.normalizeSharedSkillPlayer(c.gameState.player,sys);c.gameState.player.sharedActiveCombat=sys.createActiveCombatState(c.gameState.player.skills);
            const rounds=[];for(let i=0;i<8;i++)rounds.push(c.tryTriggerPlayerSkill('onAttack',90,{enemy:{hp:25,maxHp:100,def:20,buffs:[],debuffs:[]},atbState:{player:60,enemy:40},rng:()=>.01}));snapshots.push(JSON.stringify({rounds,player:c.gameState.player}));
        }
        assert.equal(snapshots[0],snapshots[1],name+' '+skill.name+' baseline outcome/cooldown equivalence');checks++;
    }
}
console.log('PASS skill cleanup '+checks+' checks'+(baselinePath?' including original behavior comparison':''));
