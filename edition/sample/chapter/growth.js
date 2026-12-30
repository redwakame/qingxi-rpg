'use strict';
// Growth.xp is cumulative. Battle XP is already in the provisional pack.
// Milestones are committed alongside their event, never by opening the journal.
const Progression=(()=>{
 function cap(s){return s.red?.port!=null?6:s.red?4:2}
 function gain(s,amount=0){
   const a=s.story.pack,prior=a.level;
   a.xp=Math.min(a.xp+amount,Growth.get('shen',cap(s)+1).xp-1);
   while(a.level<cap(s)&&a.xp>=Growth.get('shen',a.level+1).xp){
     const stats=Growth.get('shen',++a.level);
     a.hp=stats.hp;a.mp=stats.mp;
   }
   if(s.red?.tang&&s.red.tang.level<a.level-1)s.red.tang=Growth.get('tang',a.level-1);
   return prior!==a.level?'　長風升至 '+a.level+' 級，氣血與靈力回滿。':'';
 }
 function describe(a){
   const stats=Growth.get('shen',a.level);
   return '沈長風　'+a.level+' 級　歷練 '+(a.xp-stats.xp)+'／'+stats.next+'　'+a.coins+' 文';
 }
 return {gain,describe,cap};
})();
if(typeof module!=='undefined')module.exports=Progression;
