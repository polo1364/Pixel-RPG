'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
require('../js/class-talent-data.js');
require('../js/class-talents.js');
const api = globalThis.ClassTalents;
const doc = fs.readFileSync(path.join(__dirname,'../docs/CLASS_TALENT_DESIGN.md'),'utf8');
const classes = Object.keys(globalThis.ClassTalentData.classes);
const trees = ['attack','defense','support'];
const names = ['攻擊','防禦','輔助'];
const buildTargets = [[69,31,0],[31,69,0],[30,0,70],[51,18,31],[31,51,18],[34,33,33]];
const sum = ranks => Object.values(ranks).reduce((a,b)=>a+b,0);
const setup = cls => ({player:{class:cls,level:100}});

const {route,plan}=require('./class-talent-plans.cjs');
function replay(state,ranks){
    const rows=Object.fromEntries(api.getNodes(state).map(n=>[n.id,n.row]));
    let draft={ranks:{}};
    for(const [id,steps] of Object.entries(ranks).sort(([a],[b])=>rows[a]-rows[b])){
        for(let i=0;i<steps;i++){
            const result=api.check(state,draft,id,1);
            assert.ok(result.ok,[state.player.class,id,sum(draft.ranks),result.reason].join(' '));
            draft=result.draft;
        }
    }
    assert.deepEqual(draft.ranks,ranks);
    assert.equal(api.validate(state,ranks,sum(ranks)),'');
    assert.ok(api.validate(state,ranks,sum(ranks)-1));
}
test('27 棵樹逐排與文件一致，289 份獨立圖示齊備，前置不跨樹或迴圈',()=>{
    const shapes=new Set(), icons=new Set();
    assert.equal(classes.length,9);
    for(const cls of classes){
        const state=setup(cls);
        for(const [i,tree] of trees.entries()){
            const nodes=api.getNodes(state).filter(n=>n.tree===tree);
            const shape=Array.from({length:11},(_,j)=>nodes.filter(n=>n.row===j+1).length);
            assert.ok(shape.every(n=>n>0 && n<=4));
            shapes.add(shape.join(' '));
            assert.equal(new Set(nodes.map(n=>n.id)).size,i===2?25:24);
            assert.equal(new Set(nodes.map(n=>[n.row,n.x].join(':'))).size,nodes.length);
            const row=key=>nodes.find(n=>n.key===key).row;
            const spec=[cls,names[i],api.routeName(state,tree),shape.join(' '),[row('5l'),row('8l')].join('、'),[...'abcde'].map(row).join('／')];
            assert.ok(doc.includes('| '+spec.join(' | ')+' |'),spec.join(' '));
            for(const n of nodes){
                assert.ok(n.name && n.effect && n.maxRank>0 && n.x>=0 && n.x<=6);
                assert.equal(n.parents.length===0,n.row===1);
                for(const id of n.parents)assert.ok(nodes.some(p=>p.id===id && p.row===n.row-1));
                if(n.requires)assert.ok(nodes.some(p=>p.id===n.requires && p.row<n.row));
                if(n.choiceGroup)assert.equal(nodes.filter(p=>p.choiceGroup===n.choiceGroup&&p.row===n.row).length,2);
                icons.add(n.icon);
            }
        }
    }
    assert.equal(shapes.size,27);
    assert.equal(icons.size,289);
    for(const icon of icons)assert.ok(fs.existsSync(path.join(__dirname,'..',icon)),icon);
});

test('無主動技時，36 條攻擊分歧均可跳過技能精研，51 點取終極並花完 100 點',()=>{
    for(const cls of classes){
        const state=setup(cls);
        state.player.skills=[];
        for(let mask=0;mask<4;mask++){
            const nodes=route(state,'attack',mask).filter(n=>n.id!=='attack-07');
            const full=Object.fromEntries(nodes.map(n=>[n.id,n.maxRank]));
            assert.equal(sum(full),67);
            replay(state,full);
            const attack={...full};
            // Preserve both exact branch choices while pruning surplus ranks.
            for(const n of nodes.slice().reverse()){
                if(n.choiceGroup||n.key==='e')continue;
                while(attack[n.id]&&sum(attack)>51){
                    const lower={...attack,[n.id]:attack[n.id]-1};
                    if(api.validate(state,lower,100))break;
                    if(--attack[n.id]===0)delete attack[n.id];
                }
            }
            assert.equal(sum(attack),51,cls+' '+mask);
            assert.equal(attack['attack-e'],1);
            assert.equal(attack['attack-07'],undefined);
            const ranks={...attack,...plan(route(state,'defense',mask),49)};
            assert.equal(sum(ranks),100);
            replay(state,ranks);
        }
    }
});

for(const cls of classes)test(cls+'：三樹四種分歧、全滿、C／E 最低門檻與六種混點',()=>{
    const state=setup(cls);
    for(const [i,tree] of trees.entries()){
        for(let mask=0;mask<4;mask++){
            const nodes=route(state,tree,mask);
            const full=Object.fromEntries(nodes.map(n=>[n.id,n.maxRank]));
            assert.equal(sum(full),i===2?70:69);
            replay(state,full);
            for(const key of ['5','8'])assert.ok(api.validate(state,{...full,[tree+'-'+key+'l']:1,[tree+'-'+key+'r']:1},100));
            for(const key of ['a','b','d'])assert.ok(api.validate(state,{...full,[tree+'-'+key]:full[tree+'-'+key]-1},100));
            for(const points of [31,51])replay(state,plan(nodes,points));
            if(tree==='support'){
                const learned=nodes.find(n=>n.key==='11');
                replay(state,plan(nodes,(learned.row-1)*5+1,'11'));
            }
        }
    }
    for(const target of buildTargets){
        const ranks=Object.assign({},...trees.map((tree,i)=>plan(route(state,tree,0),target[i])));
        assert.equal(sum(ranks),100);
        replay(state,ranks);
        assert.equal(trees.filter(t=>ranks[t+'-e']).length,target[0]===34?0:1);
    }
});
