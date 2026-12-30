'use strict';
// All chapters share one cumulative XP curve. XP is reserved in a provisional
// battle pack first, so the live hero cannot be rewarded twice on a retry.
const Progression=(()=>{
 const cap=()=>99;
 const limit=()=>Growth.get('shen',cap()).xp;
 function gain(s,amount=0){
   const a=s.story.pack,prior=a.level;
   a.xp=Math.min(a.xp+amount,limit());
   while(a.level<cap()&&a.xp>=Growth.get('shen',a.level+1).xp)a.level++;
   if(a.level===prior)return '';
   const stats=Gear.stats(a);
   a.hp=stats.hp;a.mp=stats.mp;
   if(s.red?.tang&&s.red.tang.level<a.level-1)s.red.tang=Growth.get('tang',a.level-1);
   return '　長風升至 '+a.level+' 級，氣血與靈力回滿。'+(prior<3&&a.level>=3?'領悟「迴瀾三疊」。':'');
 }
 function describe(a){
   const stats=Growth.get('shen',a.level);
   const exp=a.level===cap()?'已臻化境':'歷練 '+(a.xp-stats.xp)+'／'+stats.next;
   return '沈長風　'+a.level+' 級　'+exp+'　'+a.coins+' 文';
 }
 return {gain,describe,cap,limit};
})();
if(typeof module!=='undefined')module.exports=Progression;
