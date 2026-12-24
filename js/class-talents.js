(function(root){
    'use strict';
    const {classes,common}=root.ClassTalentData;
    const catalog=new Map();
    const focus='attack-07', learned='support-11', bag='support-13';
    const sum=ranks=>Object.values(ranks).reduce((s,n)=>s+n,0);
    const fail=reason=>({ok:false,reason});
    const skill=id=>root.SharedSkillSystem?.catalog.find(s=>s.id===id);
    const rank=(state,id)=>state?.classTalents?.ranks?.[id] || 0;
    const routeName=(state,tree)=>classes[state.player.class]?.[tree]?.name || '';
    function getNodes(state){
        const cls=state.player.class;
        if(catalog.has(cls))return catalog.get(cls);
        const spec=classes[cls];
        if(!spec)return [];
        const nodes=[];
        for(const tree of Object.keys(common)){
            const {rows,definitions}=spec[tree];
            const prefix=tree+'-';
            rows.forEach((row,i)=>row.forEach(([key,x,sources])=>{
                const shared=common[tree][key];
                const [name,maxRank,effect]=shared || definitions[key];
                const requires={b:'a',c:'b',e:'d'}[key];
                const choiceGroup=/^[58][lr]$/.test(key)?prefix+key[0]:undefined;
                const icon='assets/class-talents/icons/'+(shared?tree+'/'+key:spec.id+'/'+prefix+key)+'.webp';
                nodes.push({id:prefix+key,key,tree,row:i+1,x,icon,name,maxRank,effect,
                    parents:sources.map(s=>prefix+s),choiceGroup,requires:requires?prefix+requires:null});
            }));
        }
        catalog.set(cls,nodes);
        return nodes;
    }
    function pathError(nodes,ranks,node){
        const spent=nodes.reduce((s,n)=>s+(n.tree===node.tree&&n.row<node.row?ranks[n.id]||0:0),0);
        const missing=(node.row-1)*5-spent;
        if(missing>0)return '前面各排還需投入 '+missing+' 點';
        if(node.requires){
            const pre=nodes.find(n=>n.id===node.requires);
            if(ranks[pre.id]!==pre.maxRank)return '需先點滿「'+pre.name+'」';
        }
        const incoming=nodes.filter(n=>node.parents.includes(n.id));
        if(incoming.length&&!incoming.some(p=>ranks[p.id]||(p.choiceGroup&&nodes.some(n=>n.choiceGroup===p.choiceGroup&&ranks[n.id])))){
            return '前置需至少 1 階：'+incoming.map(n=>n.name).join(' 或 ');
        }
        return '';
    }
    function validate(state,ranks,limit){
        if(!ranks||typeof ranks!=='object'||Array.isArray(ranks))return '配點格式錯誤';
        const nodes=getNodes(state),groups=new Set();
        for(const [id,value] of Object.entries(ranks)){
            const node=nodes.find(n=>n.id===id);
            if(!node||!Number.isInteger(value)||value<0||value>node.maxRank)return '天賦或階數無效';
            if(!value)continue;
            if(node.choiceGroup){
                if(groups.has(node.choiceGroup))return '同一組只能選擇一項';
                groups.add(node.choiceGroup);
            }
            const error=pathError(nodes,ranks,node);
            if(error)return error;
        }
        return sum(ranks)>limit?'可用點數不足':'';
    }
    function peak(state){
        return state.iteration?.count>0?100:Math.min(100,Math.max(1,Math.trunc(Number(state.player.level)||1)));
    }
    function ensure(state){
        if(!state.classTalents)state.classTalents={peakLevel:peak(state),ranks:{},respecCount:0,
            focusSlot:null,passiveId:null,passiveOffers:[],owner:state.player.class||null};
        const ct=state.classTalents;
        ct.peakLevel=Math.max(peak(state),ct.peakLevel||1);
        if(!ct.owner)ct.owner=state.player.class||null;
        return ct;
    }
    function activeSlot(state,slot){
        return Number.isInteger(slot)&&slot>=0&&slot<3&&skill(state.player.skills?.[slot])?.type==='active';
    }
    function skills(state){
        const ids=(state.player.skills||[]).slice(0,3);
        const id=state.classTalents?.passiveId;
        if(rank(state,learned)&&skill(id)?.type==='passive'&&!ids.includes(id))ids.push(id);
        return ids;
    }
    function replacementCatalog(state){
        const ct=state.classTalents;
        return root.SharedSkillSystem.catalog.filter(s=>s.id!==ct?.passiveId&&!ct?.passiveOffers?.includes(s.id));
    }
    function passivePool(state){
        return root.SharedSkillSystem.catalog.filter(s=>s.type==='passive'&&
            !state.player.skills?.includes(s.id)&&state.classTalents.passiveId!==s.id).map(s=>s.id);
    }
    function fillOffers(state){
        const ct=state.classTalents;
        if(ct.passiveId||!rank(state,learned))return;
        const pool=passivePool(state).filter(id=>!ct.passiveOffers.includes(id));
        while(pool.length&&ct.passiveOffers.length<3)ct.passiveOffers.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);
    }
    function migrate(state){
        const old=state.classTalents;
        if(!old||typeof old!=='object'||Array.isArray(old)){delete state.classTalents;return ensure(state);}
        const owner=state.player.class;
        old.peakLevel=Number.isInteger(old.peakLevel)?Math.min(100,Math.max(peak(state),old.peakLevel)):peak(state);
        if(!Number.isSafeInteger(old.respecCount)||old.respecCount<0)old.respecCount=0;
        const wrongOwner=old.owner&&old.owner!==owner;
        if(wrongOwner)delete old.materialRemainders;
        const error=wrongOwner?'天賦職業不符':validate(state,old.ranks,old.peakLevel);
        old.owner=owner;
        if(error){
            const size=old.ranks?.[bag];
            if(Number.isInteger(size)&&size>0&&size<=5)state.maxInventory=Math.max(50,(state.maxInventory||50)-size*2);
            old.ranks={};
            old.notice=error+'，已退還天賦點數。';
        }
        if(owner!=='狂戰真君'||!old.ranks['support-e']||old.nextCharge!==6)delete old.nextCharge;
        if(!old.ranks[focus]||!activeSlot(state,old.focusSlot))old.focusSlot=null;
        const valid=id=>!wrongOwner&&skill(id)?.type==='passive'&&!state.player.skills?.includes(id);
        if(!valid(old.passiveId)){
            if(old.passiveId)old.notice='第四欄被動已失效，請重新選擇。';
            old.passiveId=null;
        }
        const offers=Array.isArray(old.passiveOffers)?old.passiveOffers:[];
        old.passiveOffers=old.passiveId?[]:[...new Set(offers.filter(valid))].slice(0,3);
        fillOffers(state);
        return old;
    }
    function blocked(state){
        if(root.PixelBattle?.active||(typeof isBattleInProgress!=='undefined'&&isBattleInProgress))return '戰鬥中不能修改天賦';
        if(state.endlessMode?.active)return '無盡塔挑戰中只能查看';
        return '';
    }
    function check(state,draft,id,delta){
        const ct=ensure(state),nodes=getNodes(state),node=nodes.find(n=>n.id===id);
        if(!node||![-1,1].includes(delta))return fail('未知天賦或階數');
        const ranks={...draft.ranks},before=ranks[id]||0;
        if(delta===1&&before>=node.maxRank)return fail('已達最高階');
        if(delta<0&&before<=rank(state,id))return fail('已生效的天賦需洗點才能撤回');
        const removed=[];
        if(node.choiceGroup&&delta>0){
            const other=nodes.find(n=>n.choiceGroup===node.choiceGroup&&n.id!==id);
            if(rank(state,other.id))return fail('另一項已生效，需洗點才能改選');
            if(ranks[other.id]){delete ranks[other.id];removed.push(other.id);}
        }
        ranks[id]=before+delta;
        if(!ranks[id])delete ranks[id];
        if(delta<0){
            for(const n of nodes){
                if(ranks[n.id]&&pathError(nodes,ranks,n)){
                    if(rank(state,n.id))return fail('不可撤回已生效的前置');
                    delete ranks[n.id];removed.push(n.id);
                }
            }
        }
        const reason=validate(state,ranks,ct.peakLevel);
        if(reason)return fail(reason);
        return {ok:true,reason:'',draft:{...draft,ranks,focusSlot:ranks[focus]?draft.focusSlot:null},removed};
    }
    const cost=state=>{
        const ct=ensure(state);
        return ct.respecCount?Math.min(50000,ct.peakLevel*100*ct.respecCount):0;
    };
    function permanentCapacity(state){
        return (state.maxInventory||50)-2*rank(state,bag);
    }
    function resetBlock(state){
        const ct=ensure(state);
        if(blocked(state))return blocked(state);
        if(!sum(ct.ranks))return '尚未投入天賦';
        const excess=(state.inventory?.length||0)-permanentCapacity(state);
        if(excess>0)return '請先清出 '+excess+' 格行囊';
        return state.player.gold<cost(state)?'靈石不足':'';
    }
    function preview(state,draft){
        const original=gameState;
        try{
            gameState={...JSON.parse(JSON.stringify(state)),
                classTalents:{...state.classTalents,ranks:draft.ranks,focusSlot:draft.focusSlot}};
            recalculateStats();
            return gameState.player;
        }finally{gameState=original;}
    }
    let busy=false;
    function transact(state,change){
        const reason=blocked(state);
        if(reason||busy||state!==gameState)return fail(reason||'角色已切換或正在保存');
        const before=JSON.parse(JSON.stringify(state));
        busy=true;
        try{
            change();
            recalculateStats();
            state.player.hp=Math.min(before.player.hp,state.player.maxHp);
            if(!persistGameSnapshot({recordOfflineTime:false,silent:true}))throw Error('存檔失敗');
        }catch(error){
            for(const key of Object.keys(state))if(!(key in before))delete state[key];
            Object.assign(state,before);
            return fail('未能保存，配點與物品已還原');
        }finally{busy=false;}
        updateUI();
        return {ok:true,reason:''};
    }
    function commit(state,draft){
        const ct=ensure(state),ranks=draft?.ranks;
        const error=validate(state,ranks,ct.peakLevel);
        if(error)return fail(error);
        for(const [id,v] of Object.entries(ct.ranks))if((ranks[id]||0)<v)return fail('已生效的天賦必須洗點才能移除');
        const slot=ranks[focus]?draft.focusSlot:null;
        if(ranks[focus]&&!activeSlot(state,slot)&&(slot!=null||!ct.ranks[focus]||ct.focusSlot!=null))return fail('請先指定主動技能欄');
        if(ct.ranks[focus]&&activeSlot(state,ct.focusSlot)&&slot!==ct.focusSlot)return fail('精研欄位已生效');
        if(sum(ranks)===sum(ct.ranks)&&ct.focusSlot===slot)return fail('尚未調整配點');
        return transact(state,()=>{
            state.maxInventory=(state.maxInventory||50)+2*((ranks[bag]||0)-rank(state,bag));
            ct.ranks={...ranks};ct.focusSlot=slot;delete ct.notice;
            fillOffers(state);
        });
    }
    function reset(state){
        const reason=resetBlock(state);
        if(reason)return fail(reason);
        return transact(state,()=>{
            state.player.gold-=cost(state);
            state.maxInventory=permanentCapacity(state);
            const ct=state.classTalents;
            ct.ranks={};ct.focusSlot=null;ct.respecCount++;delete ct.nextCharge;
        });
    }
    // A forced-refund or lost-passive notice is shown once, then dropped.
    function acknowledge(state){delete ensure(state).notice;}
    function choosePassive(state,id){
        const ct=ensure(state);
        if(!rank(state,learned)||ct.passiveId||!ct.passiveOffers.includes(id)||!passivePool(state).includes(id))return fail('候選技能已變更');
        return transact(state,()=>{ct.passiveId=id;ct.passiveOffers=[];});
    }
    function scroll(state){
        for(const def of Object.values(root.SkillResetSystem.SCROLLS)){
            const item=state.inventory.find(s=>(s.subtype||s.subType)===def.subtype&&s.quantity>0);
            if(item)return item;
        }
        return null;
    }
    function reroll(state){
        const item=scroll(state),pool=passivePool(state);
        if(!item||!pool.length||!rank(state,learned)||!state.classTalents.passiveId)return fail('缺少靈籙或未選第四欄');
        return transact(state,()=>{
            if(--item.quantity===0)state.inventory.splice(state.inventory.indexOf(item),1);
            state.classTalents.passiveId=pool[Math.floor(Math.random()*pool.length)];
        });
    }
    // Each point past the last row threshold contributes to direct attacks.
    function attackBonus(ranks){
        let points=0;
        for(const [id,value] of Object.entries(ranks))if(id.startsWith('attack-'))points+=value;
        return Math.max(0,points-50);
    }
    function bonuses(state){
        const r=state.classTalents?.ranks;
        if(!r||!Object.keys(r).length)return null;
        const value=id=>r[id]||0;
        return {
            atk:value('attack-01'),crit:value('attack-03')*0.6,armorPen:value('attack-04'),
            bossDmg:value('attack-05')*1.5,critDmg:value('attack-06')*3,eliteDmg:value('attack-08')*2,
            comboRate:value('attack-10'),ignoreDefense:value('attack-12'),accuracy:value('attack-14'),
            hp:value('defense-01')*1.5,def:value('defense-02')*1.5,blockChance:value('defense-03'),
            dmgRed:value('defense-06')*0.6,speedPercent:value('support-01'),expBonus:value('support-02')*2,
            goldBonus:value('support-03')*3,dropBonus:value('support-05')
        };
    }
    root.ClassTalents={getNodes,routeName,ensure,migrate,rank,skill,skills,validate,check,blocked,bonuses,attackBonus,
        cost,preview,permanentCapacity,resetBlock,commit,reset,acknowledge,choosePassive,scroll,reroll,replacementCatalog};
})(typeof window==='undefined'?globalThis:window);
