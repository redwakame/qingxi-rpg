'use strict';
// Old packs imply the original three pieces. Keep only identifiers in the save,
// never a price or modifier supplied by a save file. Defense uses percentage points.
const Loadout=(()=>{
 const items=Object.freeze([
   ['road','行腳劍','武器','atk',0,0,'劍鞘磨得發亮，柄上的舊繩正合手。'],
   ['willow','柳葉劍','武器','atk',4,24,'劍身薄如柳葉，挑刺輕便。'],
   ['tide','疊浪劍','武器','atk',9,70,'陸師傅反覆摺打，劍脊隱現水紋。'],
   ['linen','舊布衫','衣甲','def',0,0,'袖肘打過兩回補丁，穿慣了，抬手自在。'],
   ['quilt','夾棉袍','衣甲','def',5,20,'襟前絮了薄棉，能卸去些拳腳的力道。'],
   ['hide','熟皮甲','衣甲','def',11,64,'皮片層層相覆，護住胸腹。'],
   ['red','紅巾','佩飾','speed',0,0,'繫在頸間，走山路也好遮風。'],
   ['cord','束袖帶','佩飾','speed',8,16,'兩條青繩束住衣袖，出手再無牽絆。'],
   ['swallow','飛燕扣','佩飾','speed',21,54,'燕尾銅扣收緊衣擺，騰挪時不礙腿腳。']
 ].map(([id,name,slot,mod,value,price,desc])=>Object.freeze({id,name,slot,mod,value,price,desc})));
 const lookup=new Map(items.map(item=>[item.id,item]));
 const initial=Object.fromEntries(items.filter(i=>!i.price).map(i=>[i.slot,i.id]));
 const slots=Object.keys(initial);
 const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const count=n=>Number.isSafeInteger(n)&&n>=0;
 function valid(pack){
   if(!record(pack)||!['level','hp','mp','coins','potions','herbs','fur','xp'].every(k=>Object.hasOwn(pack,k)&&count(pack[k])))return false;
   if(pack.level<1||pack.level>99||pack.hp<1)return false;
   const base=Growth.get('shen',pack.level);
   if(pack.hp>base.hp||pack.mp>base.mp)return false;
   if(!Object.hasOwn(pack,'loadout'))return true;
   const data=pack.loadout;
   if(!record(data)||Object.keys(data).length!==2||!Object.hasOwn(data,'bought')||!Object.hasOwn(data,'worn'))return false;
   const {bought,worn}=data;
   if(!Array.isArray(bought)||bought.length>items.length-slots.length)return false;
   const ids=new Set();
   for(const id of bought){
     if(!lookup.get(id)?.price||ids.has(id))return false;
     ids.add(id);
   }
   return record(worn)&&Object.keys(worn).length===slots.length&&slots.every(slot=>{
     const id=worn[slot];
     return Object.hasOwn(worn,slot)&&lookup.get(id)?.slot===slot&&(initial[slot]===id||ids.has(id));
   });
 }
 function owns(pack,id){
   const item=lookup.get(id);
   return !!item&&valid(pack)&&(item.price===0||!!pack.loadout?.bought.includes(id));
 }
 function worn(pack,id){
   const item=lookup.get(id);
   return owns(pack,id)&&(pack.loadout?.worn||initial)[item.slot]===id;
 }
 function stats(pack){
   const base=Growth.get('shen',pack.level);
   if(pack.loadout&&valid(pack))for(const id of Object.values(pack.loadout.worn)){
     const item=lookup.get(id);
     base[item.mod]+=item.value;
   }
   return base;
 }
 function buy(pack,id){
   if(!valid(pack))return false;
   if(id==='potions'){
     if(pack.coins<8||!count(pack.potions+1))return false;
     pack.coins-=8;pack.potions++;return true;
   }
   const item=lookup.get(id);
   if(!item||owns(pack,id)||pack.coins<item.price)return false;
   const prior=pack.loadout||{bought:[],worn:initial};
   pack.loadout={bought:[...prior.bought,id],worn:{...prior.worn}};
   pack.coins-=item.price;
   return true;
 }
 function equip(pack,id){
   if(!owns(pack,id)||worn(pack,id))return false;
   const data=pack.loadout;
   pack.loadout={...data,worn:{...data.worn,[lookup.get(id).slot]:id}};
   return true;
 }
 function use(pack,id){
   if(!valid(pack))return false;
   const max=stats(pack).hp;
   if(pack.hp===max)return false;
   let healed;
   if(id==='potions'&&pack.potions>0){pack.potions--;healed=Math.round(max*.35)}
   else if(id==='herbs'&&pack.herbs>0){pack.herbs--;healed=Math.ceil(max*.2)}
   else if(id==='breath'&&pack.mp>=4){pack.mp-=4;healed=Math.ceil(max*.15)}
   else return false;
   pack.hp=Math.min(max,pack.hp+healed);
   return true;
 }
 return Object.freeze({stats,items,owns,worn,buy,equip,use,valid});
})();
if(typeof module!=='undefined')module.exports=Loadout;
