'use strict';
// The inn advances to the next occurrence of the chosen time. A guest
// arriving at closing time can never be sent back to this afternoon.
const InnRest=(()=>{
 const hours=['卯時','午時','酉時','戌時'];
 const times=['清早','晌午','黃昏','打烊'];
 const replies=[
  ['|後院傳來汲水聲。長風掀開被子，窗紙上剛透出一層白。','周掌櫃|醒啦？鞋擱灶邊烘乾了，趁熱穿。'],
  ['|案板上篤篤幾聲，一把細蔥下了鍋。','周掌櫃|日頭都照到桌底啦。來，挪挪腿，讓我把凳子支開。'],
  ['|長街的影子慢慢爬上門檻。有人輕輕拍了拍他的肩。','周掌櫃|天擦黑了。要往渡口去，就趁這會兒，還看得清石階。'],
  ['|最後一桌客人走了。周掌櫃摘下幌子，留了一扇門。','周掌櫃|打烊啦。出門輕著些，樓上的孩子才睡下。']
 ];
 function options(clock){
   return [2,3,0,1].map(hour=>{
     const tomorrow=hour<=clock;
     const when=hour===0?'明早':(tomorrow?'明日':'今日')+times[hour];
     return {hour,tomorrow,label:'歇到'+when+' · '+hours[hour]};
   });
 }
 function choose(c,option){
   if(!option)return;
   if(option.tomorrow)c.day++;
   c.clock=option.hour;
   return replies[c.clock].slice();
 }
 return {hours,options,choose};
})();
if(typeof module!=='undefined')module.exports=InnRest;
