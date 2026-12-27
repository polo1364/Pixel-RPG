(function(root){
    'use strict';
    // Sheet order: each trio of main hands is followed by its matching offhands.
    const roles={
        guardian:['護法刀','鎮山圓盾'],
        iron:['破陣錘','鐵壁塔盾'],
        chain:['縛魂鏈錘','連環盾'],
        berserker:['狂戰斧','裂甲爪'],
        shadow:['影殺匕','月牙刃'],
        spirit:['凝神杖','聚靈珠'],
        dao:['陰陽法杖','護身符'],
        cloud:['雲霄羽杖','御風扇'],
        sword:['飛仙劍','劍陣輪']
    };
    const themes={
        azure_foothills:'翠竹',blackstone_cavern:'玄晶',scarlet_forest:'赤羽',
        nether_abyss:'幽骨',celestial_expanse:'雷翼',tribulation_ruins:'劫燼',
        stellar_road:'星芒',grand_void_court:'玉蓮',nine_heavens_domain:'金龍',chaos_sea:'淵瞳'
    };
    const sets={
        初入仙途:['initiate-path','白梅'],破曉劍客:['dawn-swordmaster','破曉'],
        築基修士:['foundation-cultivator','碧潮'],生命汲取:['life-drain','血棘'],
        金丹真人:['golden-core-adept','丹華'],鐵壁守護:['ironwall-guardian','獅鎧'],
        元嬰真君:['nascent-true-lord','蝶靈'],虛空破滅:['void-annihilation','裂隙'],
        輪迴仙途:['reincarnation-path','輪迴']
    };
    const accents={
        初入仙途:'#5dffd2',破曉劍客:'#ff864a',築基修士:'#3ce5ff',
        生命汲取:'#ff395d',金丹真人:'#ffc545',鐵壁守護:'#a6caf6',
        元嬰真君:'#ec98ff',虛空破滅:'#af5bff',輪迴仙途:'#fff1a3'
    };
    const heavyNames={
        guardian:'斬岳刀',iron:'震天錘',chain:'鎖魂重鏈',
        berserker:'開天斧',shadow:'斷魂鐮',spirit:'星核長杖',
        dao:'兩儀長杖',cloud:'天羽長杖',sword:'御天巨劍'
    };
    function setName(item){
        const name=item?.setName||(item?.isReincarnation?'輪迴仙途':null)
            ||(typeof item?.catalogKey==='string'&&item.catalogKey.includes(':')?item.catalogKey.split(':')[0]:null);
        return typeof name==='string'&&Object.hasOwn(sets,name)?name:null;
    }
    function setLook(item,name,region,role){
        const [id,prefix]=sets[name],off=item.type==='shield';
        const heavy=!off&&(item.handedness==='two_hand'||item.setPiece==='weapon_two_hand'
            ||item.catalogKey===name+':weapon_two_hand');
        const piece=off?'shield':heavy?'heavy':'weapon';
        // These two chain sprites have the tassel at the upper right.
        const invertedChain=heavy&&role==='chain'&&(name==='金丹真人'||name==='鐵壁守護');
        return {
            name:prefix+(heavy?heavyNames[role]:roles[role][off?1:0]),
            origin:region?region.name+' · '+name:name,
            path:'assets/equipment/set-regalia/'+id+'/'+role+'-'+piece+'.webp',
            crest:region?'assets/equipment/regalia/'+region.id+'/guardian-shield.webp':null,
            reverse:!invertedChain&&!['guardian','sword'].includes(role)&&(heavy||role!=='shadow'),
        };
    }
    const legacy=['初入仙途','築基洞府','金丹秘境','元嬰深淵'];
    const byOrigin=new Map();
    root.RegionWorldSystem.regions.forEach((region,i)=>{
        byOrigin.set(region.id,region);
        byOrigin.set(region.name,region);
        if(legacy[i])byOrigin.set(legacy[i],region);
    });
    // Use the item's provenance, never the player's current location. No save migration.
    function look(item){
        if(item?.type!=='weapon'&&item?.type!=='shield')return null;
        const region=byOrigin.get(item.regionId)||byOrigin.get(item.region);
        const set=setName(item);
        if(!set&&!region)return null;
        const role=root.PixelCharacterArt?.get(root.PixelWorldBridge?.state()?.player?.class)?.id;
        if(!Object.hasOwn(roles,role))return null;
        if(set)return setLook(item,set,region,role);
        const off=item.type==='shield';
        return {
            name:themes[region.id]+roles[role][off?1:0],
            origin:region.name,
            reverse:!['guardian','shadow','sword'].includes(role),
            path:'assets/equipment/regalia/'+region.id+'/'+role+'-'+item.type+'.webp',
        };
    }
    // 套裝標示：件數沿用原本的計件規則（雙手武器算兩件）。
    const maxPieces=()=>SET_BONUS_THRESHOLDS[SET_BONUS_THRESHOLDS.length-1];
    function setState(name){
        const count=calculateEquippedSetSlots(gameState.player.equipment)[name]||0,next=SET_BONUS_THRESHOLDS.find(t=>count<t);
        return {name,count,shown:Math.min(count,maxPieces()),max:maxPieces(),next:next||null,tier:SET_BONUS_THRESHOLDS.filter(t=>count>=t).length,color:accents[name]||'#ffd08a'};
    }
    function mark(target,item){
        if(!item?.setName)return null;
        const state=setState(item.setName),frame=document.createElement('span'),tag=document.createElement('b');
        frame.className='pj-set-frame';frame.setAttribute('aria-hidden','true');tag.textContent='套'+(state.shown||'');frame.append(tag);
        target.dataset.set=item.setName;target.dataset.setTier=String(state.tier);target.style.setProperty('--set-color',state.color);target.append(frame);
        const text=`${item.setName}套裝，已穿 ${state.shown} / ${state.max} 件`;
        target.title=(target.title||item.name||'')+' · '+text;target.setAttribute('aria-label',(target.getAttribute('aria-label')||target.title)+'，'+text);
        return state;
    }
    function definition(name){
        if(typeof REINCARNATION_SET==='object'&&REINCARNATION_SET.setName===name)return REINCARNATION_SET.items;
        return [...Object.values(EQUIPMENT_SETS),...Object.values(EQUIPMENT_SETS_2)].find(set=>set.setName===name)?.items||[];
    }
    // 目前手持方式下湊滿一套需要的部位，與各部位是已穿、在行囊或還沒有。
    function pieces(name){
        const items=definition(name),gear=gameState.player.equipment||{},two=!!root.EquipmentHandSystem.isTwoHanded(gear.weapon);
        const kind=i=>({helmet:'head',boots:'feet'}[i.type]||i.type),heavy=i=>i.handedness==='two_hand'||i.setPiece==='weapon_two_hand';
        const list=[];
        for(const slot of ['weapon','offhand','head','chest','legs','feet','gloves','necklace','earring','ring']){
            if(slot==='offhand'&&two)continue;
            const want=i=>slot==='offhand'?kind(i)==='shield':kind(i)===slot&&(slot!=='weapon'||heavy(i)===two),piece=items.find(want);
            if(!piece)continue;
            const worn=gear[slot]?.setName===name;
            list.push({slot,piece:{...piece,setName:name},double:slot==='weapon'&&two,state:worn?'worn':gameState.inventory.some(i=>i?.setName===name&&want(i))?'bag':'missing'});
        }
        return list;
    }
    root.PixelRegalia={mark,setState,pieces,look,roles:Object.keys(roles),themes,setName,sets,accent:item=>accents[setName(item)]};
})(typeof window==='undefined'?globalThis:window);
