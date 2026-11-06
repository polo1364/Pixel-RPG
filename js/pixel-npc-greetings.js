(function(root){
    'use strict';
    // Age bands follow the existing sprite descriptions; no character ages are changed.
    const appearances={
        innkeeper:'adult-female',elder:'elder-male',herbalist:'young-female',smith:'adult-male',
        treekeeper:'young-female',trainer:'adult-male',fanglan:'adult-female',chiheng:'adult-female',
        yeqi:'young-male',qingwen:'adult-male',zhouyuan:'adult-male',baishuang:'young-female',
        yangong:'elder-male',qisuan:'adult-male',lingyu:'adult-female',azhao:'child-male',
        yuelie:'adult-male',wenmo:'young-female',lusheng:'adult-male',dugui:'adult-male',
        luoxuan:'elder-male',xiaoman:'young-female',mengjian:'adult-male',axing:'child-female',
        xuanheng:'elder-male',merchant:'adult-male','curios-merchant':'curios-merchant',guide:'adult-female'
    };
    const overrides={'retired-guide':'adult-female','inn-helper':'young-female','herb-apprentice':'young-female',
        'false-guide':'adult-male','town-curios':'curios-merchant'};
    const species={boy:'child-male',girl:'child-female','little-child':'child-male','young-herbalist':'young-female'};
    const phrases={
        'child-male':['你來啦！','陪我玩好不好？','我在這兒呢！'],
        'child-female':['你來啦！','來這邊呀！','我等你好久啦！'],
        'young-male':['有禮了。','別來無恙。','一路辛苦了。'],
        'young-female':['你來了。','有禮了。','一路可還順遂？'],
        'adult-male':['有禮了。','遠道而來，辛苦了。','且歇歇腳。'],
        'adult-female':['你來啦。','一路辛苦了。','先歇歇吧。'],
        'elder-male':['小友，你來了。','近來可好？','慢些，不必著急。']
    };
    const animalLabels={cat:'橘團・家貓',dog:'阿黃・看家犬',hen:'花尾・家禽',rabbit:'雪團・白兔',
        deer:'斑角・小鹿',goat:'豆角・山羊',crane:'白翎・仙鶴',fox:'赤耳・赤狐',
        'stone-beast':'苔甲・石獸','wood-spirit':'芽靈・木靈',qilin:'青麟・麒麟','spirit-fox':'霜尾・靈狐'};
    const labels={'child-male':'童子','child-female':'女童','young-male':'青年男聲','young-female':'少女／青年女聲',
        'adult-male':'成年男聲','adult-female':'成年女聲','elder-male':'長者男聲',...animalLabels};
    const profiles={};
    for(const [id,label] of Object.entries(labels)){
        const lines=phrases[id]||['短叫聲一','短叫聲二'];
        const fileId=id==='child-female'?'child-female-v2':id;
        profiles[id]={label,gender:phrases[id]?(id.endsWith('female')?'female':'male'):null,
            phrases:lines,sources:lines.map((_,i)=>`assets/audio/npc/${fileId}-${i+1}.mp3`),
            masters:lines.map((_,i)=>`art-source/audio/npc-voices/${fileId}-${i+1}-master.wav`)};
    }
    function profileFor(npc){
        if(!npc)return 'adult-female';
        const identity=(root.PixelNPCIdentities||(typeof require==='function'?require('./pixel-npc-identities.js'):null))?.profile(npc);
        if(identity)return identity.characterId;
        if(npc.species)return species[npc.species]||(animalLabels[npc.species]?npc.species:'adult-female');
        const appearance=(npc.art||'').split('/').pop()?.replace(/\.png$/,'');
        return overrides[npc.id]||appearances[appearance]||'adult-female';
    }
    profiles['curios-merchant']={label:'問緣客・奇物商人',gender:'male',
        phrases:['在下問緣客，只問器緣，不問來路。','三封箋，三分緣。挑一類，且看奇物認不認你。','今日在此歇腳，明朝隨緣換道。想尋我，留意行旅公告。'],
        sources:[1,2,3].map(i=>`assets/audio/npc/curios-merchant-${i}.mp3`),
        masters:[1,2,3].map(i=>`art-source/audio/curios-merchant/curios-merchant-${i}-master.wav`)};
    const identities=root.PixelNPCIdentities||(typeof require==='function'?require('./pixel-npc-identities.js'):null);
    for(const person of identities?.people||[]){
        const age=person.age==='child'?'child':person.age==='elder'?'elder':person.age==='young'?'young':'adult';
        const legacy=person.name==='奇物商人'?profiles['curios-merchant']:profiles[age+'-'+person.voiceGender]||profiles['adult-female'];
        profiles[person.characterId]={label:person.name,characterId:person.characterId,gender:person.voiceGender,
            phrases:person.greetings,sources:person.voices,mediaStatus:person.voiceStatus,
            fallbackSources:legacy.sources,fallbackPhrases:legacy.phrases,
            masters:person.voices.map(source=>source.replace('assets/audio/','art-source/audio/').replace('.mp3','-master.wav'))};
    }
    const api={profiles,profileFor};
    if(typeof module==='object'&&module.exports)module.exports=api;
    root.PixelNPCGreetings=api;
})(typeof window!=='undefined'?window:globalThis);
