'use strict';

const fs=require('node:fs');
const vm=require('node:vm');
const filename=require.resolve('../js/pixel-atb.js');
const script=new vm.Script(fs.readFileSync(filename,'utf8'),{filename});
const controllers=new WeakMap();
const noop=()=>{};

// Only the DOM and rendering services are simulated. The original controller
// advances gauges, chooses commands, applies cooldowns and times each impact.
function install(c,hooks){
    if(!controllers.has(c)){
        const previous=c.PixelATB;
        script.runInContext(c);
        controllers.set(c,c.PixelATB);
        if(previous)c.PixelATB=previous;
        else delete c.PixelATB;
    }
    const document=c.document;
    const element=tag=>Object.assign(document.createElement(tag),{
        before:noop,after:noop,removeAttribute:noop
    });
    const controls={};
    for(const name of ['arena','actions','status','note','floatingGauge','enemyGauge','rank','log']){
        controls[name]=element('div');
    }
    controls.actions.childElementCount=1;
    controls.arena.querySelector=()=>null;
    hooks.PixelBattle.controls=controls;
    hooks.PixelBattle.log=noop;
    Object.assign(hooks,{
        PixelATB:controllers.get(c),
        PixelBattleVfx:{busy:false,emit:noop},
        PixelSettings:{reducedMotion:()=>false,getSnapshot:()=>({autoBattle:true})},
        document:Object.assign(Object.create(document),{
            createElement:element,
            querySelector:selector=>selector==='#pvp-info[open]'?null:document.querySelector(selector)
        }),
        Image:class {cloneNode(){return new this.constructor();}},
        persistGameSnapshot:()=>true
    });
}

module.exports={install};
