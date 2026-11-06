'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..'),context=vm.createContext({window:{}});context.window=context;
for(const file of ['luxury-card-renderer.js','pixel-ui-art.js','pixel-journey-data.js'])vm.runInContext(fs.readFileSync(path.join(root,'js',file),'utf8'),context);
const expected=['hp-small','hp-medium','hp-large','hp-perfect','ap-small','ap-medium','ap-large','supply-battle','supply-full','hp-regen','vitality','smoke-bomb','power-potion','scout-scroll','exp-potion','luck-potion','berserk-potion','bag-expand','ap-pill','reset-daily','hp-crystal','guardian-charm','blessing-pill'];
const shop=['recovery','battle','other'].flatMap(tab=>Array.from(context.PixelJourneyData.shop(tab)));
assert.equal(shop.length,23);let checks=0;
shop.forEach((item,i)=>{
 const image='assets/items/consumables/'+expected[i]+'.png';
 for(const variant of [item,{...item,type:'consumable',subtype:item.type},{...item,type:'consumable',subType:item.type}]){
  assert.equal(context.ItemCardUI.itemArtImage(variant),image,item.name);assert.equal(context.PixelUIArt.itemPath(variant),image,item.name+' shared path');checks+=2;
 }
 assert.ok(fs.existsSync(path.join(root,image)),image);checks++;
});
assert.equal(context.ItemCardUI.itemArtImage({type:'consumable',subtype:'hp',name:'中回血丹'}),'assets/items/consumables/hp-medium.png');
assert.equal(context.ItemCardUI.itemArtImage({type:'hp',name:'完全回血丹'}),'assets/items/consumables/hp-perfect.png');
assert.equal(context.ItemCardUI.itemArtImage({type:'consumable',subtype:'ap',name:'大回氣丹'}),'assets/items/consumables/ap-large.png');
assert.equal(context.ItemCardUI.itemArtImage({type:'enhance_stone',name:'強化石'}),'assets/items/enhance-stone.webp');
assert.equal(context.ItemCardUI.itemArtImage({type:'material',name:'未知材料'}),'assets/items/elixir-herb.webp');
assert.equal(context.PixelUIArt.itemPath({type:'consumable',subtype:'enhance_stone_bag'}),'assets/shops/items/enhance-stone-bag.webp');
console.log('PASS consumable art '+(checks+6)+' checks');
