'use strict';
const assert=require('node:assert/strict');
const S=require('../js/pixel-save-slots.js');
let checks=0;
const data=new Map(),storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
const payload=i=>({player:{name:'補給隔離'+i,class:S.names[i],level:1},inventory:[],autoPotionConfig:{enabled:i%2===0,threshold:30+i*5,potionName:'舊藥'+i},autoPotionThreshold:30+i*5,selectedPotionId:'old-'+i});
const old=JSON.stringify(payload(0));storage.setItem(S.KEY,old);const slots=S.create(storage);
assert.deepEqual(slots.current(),payload(0));checks++;
slots.put(payload(0));assert.equal(storage.getItem(S.KEY+'_legacy_backup_v1'),old);checks++;
for(let i=1;i<9;i++)slots.put(payload(i),true);
for(let i=0;i<9;i++){slots.activate(S.ids[i]);assert.deepEqual(slots.current(),payload(i));checks++;}
const exported=storage.getItem(S.KEY);slots.import(exported);
for(let i=0;i<9;i++){slots.activate(S.ids[i]);assert.deepEqual(slots.current(),payload(i));checks++;}
const before=storage.getItem(S.KEY),put=storage.setItem;
storage.setItem=()=>{throw Error('QA failed write');};assert.throws(()=>slots.put({...payload(8),autoPotionConfig:{enabled:false,threshold:70}}),/failed write/);checks++;
assert.equal(storage.getItem(S.KEY),before);checks++;storage.setItem=put;
console.log('PASS supplies save isolation '+checks+' checks');
