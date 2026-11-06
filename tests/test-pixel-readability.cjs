'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
// Minimal text-only DOM: any attempt to insert authored HTML fails the test.
class Node {
    constructor(tag='text',value=''){this.tagName=tag;this.value=value;this.children=[];this.className='';this.dataset={};this.classList={add:(...names)=>{this.className=[this.className,...names].filter(Boolean).join(' ');}};}
    append(...nodes){this.children.push(...nodes);}
    replaceChildren(...nodes){this.children=nodes;this.value='';}
    get textContent(){return this.value+this.children.map(n=>n.textContent).join('');}
    get childNodes(){return this.children;}
    set textContent(value){this.children=[];this.value=String(value);}
    set innerHTML(value){throw Error('HTML insertion forbidden: '+value);}
}
const context={window:{},document:{createElement:tag=>new Node(tag),createTextNode:value=>new Node('text',value)}};
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../js/pixel-readability.js'),'utf8'),context);
const R=context.window.PixelReadability;let checks=0;
function check(condition,message){assert.ok(condition,message);checks++;}
const descendants=n=>[n,...n.children.flatMap(descendants)];
for(const text of ['攻擊:10 +3 = 13 防禦:5 (-2) 生命:99','速度:4 暴擊率:3.5% 生命回復:2.0% 金幣加成:7.1%', '🔥 火元素 - 每次攻擊造成 17.5% 傷害\n✦ 命中+4% 詞條 · 通玄', '持有 12 個\n回復量：20%\n持續 5 戰', '<img src=x onerror=alert(1)>\n未知效果 1,234 −5']){
    const node=R.stats(text);check(node.textContent===text,'stats exact roundtrip '+text);check(!descendants(node).some(n=>n.tagName==='img'),'untrusted markup stays text');
}
const stats=descendants(R.stats('攻擊:10 +3 = 13 防禦:5 (-2) 生命:99 速度:4'));
check(stats.filter(n=>n.className==='px-stat-row').length===4,'native pairs get distinct visual rows');
check(descendants(R.stats('攻擊:10\n✦ 火屬性：每次攻擊:5，生命回復:2%')).filter(n=>n.className==='px-stat-row').length===1,'affix prose does not create random rows');
for(const tone of ['attack','defense','health','utility','gain','loss','total'])check(stats.some(n=>n.className.split(' ').includes('px-'+tone)),'semantic '+tone);
for(const text of ['他說「核對收條」，再找阿篷。','<script>alert(1)</script>『線索』 +10', '紅繩。紅繩與 a.b [x]。']){
    const p=R.prose(text,{kind:'evidence',emphasis:['紅繩','a.b','[x]']});check(p.textContent===text,'prose exact roundtrip');check(p.dataset.kind==='evidence','explicit kind');check(!descendants(p).some(n=>n.tagName==='script'),'no script element');
}
const p=R.prose('未標記敘事');check(!descendants(p).some(n=>n.tagName==='mark'),'plain narrative has no gratuitous emphasis');
R.textInto(p,'只有「新線索」',{kind:'decision'});check(p.textContent==='只有「新線索」','replacement preserves exact text');check(descendants(p).filter(n=>n.tagName==='mark').length===1,'replacement clears old terms');
check(R.rarity('太初 <b>','primordial').textContent==='太初 <b>','rarity label is literal');
check(R.rarity('外來','x" onmouseover="').dataset.rarity==='common','rarity class token safe');
check(R.label('禾嫂','decision').textContent==='禾嫂 · 你的決定','speaker plus explicit kind');
check(R.category('攻擊力')==='attack'&&R.category('防禦力')==='defense','native workshop label aliases');
check(R.category('行囊容量')==='utility'&&R.category('修煉效率')==='utility','artifact utility label aliases');
check(R.category('首領傷害')==='attack'&&R.category('穿透')==='attack','native set offensive label aliases');
check(R.category('靈石')==='resource'&&R.category('歷練')==='progression','resource and level progress categories stay distinct');
check(R.category('護盾')==='defense'&&R.category('命中')==='utility','remaining ability labels categorized');
check(R.category('火屬性')==='fire'&&R.category('水靈根')==='water','whole elemental phrases categorized');
check(R.category('火')==='neutral','single story characters do not trigger element coloring');
check(R.prose('未知',{kind:'constructor'}).dataset.kind==='narrative','kind own key only');
const target=new Node('td');R.statsInto(target,'防禦 42 +2 = 44');check(target.textContent==='防禦 42 +2 = 44','statsInto safe exact text');
console.log('PASS readability helper '+checks);
