'use strict';
const assert = require('node:assert/strict');
const sum = ranks => Object.values(ranks).reduce((a,b)=>a+b,0);

function route(state, tree, mask){
    return globalThis.ClassTalents.getNodes(state).filter(n=>{
        if(n.tree!==tree)return false;
        if(!n.choiceGroup)return true;
        const side = mask & (n.key.startsWith('5') ? 1 : 2);
        return n.key.endsWith(side?'r':'l');
    });
}

// Plan backwards from the requested milestone, then replay every click in row order.
function plan(nodes, points, goal){
    const ranks={};
    if(!points)return ranks;
    const byId = id => nodes.find(n=>n.id===id);
    function add(node,count){
        if((ranks[node.id]||0)>=count)return;
        ranks[node.id]=count;
        if(node.requires)add(byId(node.requires),byId(node.requires).maxRank);
        if(node.parents.length){
            const possible=node.parents.map(id=>byId(id)||byId(id.slice(0,-1)+(id.endsWith('l')?'r':'l')));
            const parent=possible.find(p=>p&&ranks[p.id])||possible.find(Boolean);
            add(parent,1);
        }
    }
    const key=goal || (points>=51?'e':points>=31?'c':null);
    if(key)add(nodes.find(n=>n.key===key),1);
    for(const node of nodes){
        const left=points-sum(ranks);
        if(!left)break;
        add(node,Math.min(node.maxRank,(ranks[node.id]||0)+left));
    }
    assert.equal(sum(ranks),points);
    return ranks;
}
module.exports={route,plan};
