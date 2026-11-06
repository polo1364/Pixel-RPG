(function(root){
    'use strict';
    const regions={azure_foothills:'青雲山麓',blackstone_cavern:'玄石洞窟',scarlet_forest:'赤霞古林',nether_abyss:'幽冥深淵',celestial_expanse:'蒼穹天域',tribulation_ruins:'萬劫仙墟',stellar_road:'星河古道',grand_void_court:'太虛仙庭',nine_heavens_domain:'九霄神域',chaos_sea:'混沌界海'};
    const dungeons={exp:'dungeon_exp',gold:'dungeon_gold',equipment:'dungeon_equipment',material:'dungeon_material',boss:'dungeon_boss'};
    const timeDungeons={'甲子':'time_jiazi','戊辰':'time_wuchen','庚申':'time_gengshen','壬子':'time_renzi','丙午':'time_bingwu'};
    const elements={wood:'element_wood',fire:'element_fire',earth:'element_earth',metal:'element_metal',water:'element_water'};
    const ids=new Set([...Object.keys(regions),...Object.values(dungeons),...Object.values(timeDungeons),...Object.values(elements),'tower']);
    function select(regionId,challenge){
        const c=challenge||{};
        const key=c.kind==='tower'?'tower':c.kind==='dungeon'?dungeons[c.dungeonId]:c.kind==='timeDungeon'?timeDungeons[c.dungeonId]:c.kind==='fiveElement'?elements[c.realmId]:c.kind==='heart'?'nether_abyss':c.kind==='tribulation'?'celestial_expanse':null;
        return ids.has(key)?key:(Object.hasOwn(regions,regionId)?regionId:'azure_foothills');
    }
    function path(id){return 'assets/battles/backgrounds/'+id+'.webp';}
    function apply(arena,regionId,challenge){
        const id=select(regionId,challenge);arena.dataset.background=id;arena.style.backgroundImage='url("'+path(id)+'")';return id;
    }
    const api={select,path,apply,regions:Object.freeze(regions),dungeons:Object.freeze(dungeons),timeDungeons:Object.freeze(timeDungeons),elements:Object.freeze(elements)};
    if(typeof module==='object'&&module.exports)module.exports=api;
    root.PixelBattleBackgrounds=api;
})(typeof window!=='undefined'?window:globalThis);
