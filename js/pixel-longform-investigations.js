(function(root){
    'use strict';
    const groups=['A','B','C'].map(letter=>root['PixelLongformInvestigations'+letter]||(typeof require==='function'?require('./pixel-longform-investigations-'+letter.toLowerCase()+'.js'):null));
    const cases={};for(const group of groups)for(const [id,value] of Object.entries(group?.cases||{})){if(Object.prototype.hasOwnProperty.call(cases,id))throw Error('重複調查擴充案件：'+id);cases[id]=value;}
    const api={cases};
    if(typeof module==='object'&&module.exports)module.exports=api;root.PixelLongformInvestigations=api;
})(typeof window!=='undefined'?window:globalThis);
