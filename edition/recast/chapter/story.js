'use strict';
// A scene commits only after its last line. No scene owns the map coordinates.
const Journey=(()=>{
 const stops={
   meal:['innhall','N002','meal','到周家客棧，找阿禾吃麵'],
   letter:['innhall','host','letter','到堂中聽周掌櫃託付'],
   search:['river','boat','lamp','請老碼頭的段篙找孩子'],
   read:['river','boat','read','在船邊陪阿禾讀信'],
   trail:['river','old','tracks','沿河找石階上的足跡'],
   guard:['forest','mistWolf','wolf','循腳印到北林口尋人'],
   seal:['forest','cave','seal','循山祠去洞口，查看黑符'],
   echo:['forest','cave','echo','聽石壁後的敲擊聲'],
   rope:['forest','cave','rope','接住白狼銜來的纜繩'],
   pull:['forest','cave','pull','握住阿豆的手，拉他上岸'],
   return:['river','boat','home','送孩子到碼頭見阿禾'],
   free:['river','pavilion','road','到橋頭查問紅紙的來處']
 };
 const create=()=>({phase:'meal',day:1,clock:1,marks:{},lights:{},pack:Duel.base()});
 // A lantern, a journal entry or a practice win can never qualify as a chapter.
 function rescued(c){
   return c?.phase==='free'&&c.rescueDay===2&&c.day>=2&&c.won===true&&
     ['pair','sleeve'].includes(c.letter)&&c.marks?.wolf==='果決';
 }
 function cleared(c){return rescued(c)&&c.ready===true}
 function validate(c){
   if(!c||!Object.hasOwn(stops,c.phase)||![0,1,2,3].includes(c.clock)||!Number.isSafeInteger(c.day)||c.day<1||
      (c.won!==undefined&&typeof c.won!=='boolean')||
      ![c.lights,c.marks,c.pack].every(obj=>obj&&typeof obj==='object'&&!Array.isArray(obj)))return false;
   if(c.bouts&&(!Object.keys(c.bouts).every(k=>['forest','post','paper','grotto','gallery'].includes(k)&&Number.isSafeInteger(c.bouts[k])&&c.bouts[k]>=0)))return false;
   const a=c.pack;
   if(typeof Loadout!=="undefined"&&!Loadout.valid(a))return false;
   if(!Object.keys(Duel.base()).every(k=>Number.isSafeInteger(a[k])&&a[k]>=0)||a.level<1||a.level>99)return false;
   const stats=Growth.get('shen',a.level);
   return a.hp>0&&a.hp<=stats.hp&&a.mp<=stats.mp&&(!c.ready||c.phase==='free')&&
     (c.phase==='free' ? c.rescueDay===2 : !c.rescueDay);
 }
 function commit(c,node){
   const {scene,x,y,habit,light,...delta}=node.delta;
   // Side tales write only their own branch outcomes. They cannot open a road.
   if(light){
     c.lights[light[0]]=light[1];
     if(Object.hasOwn(delta,'bend'))c.bend=delta.bend;
     return;
   }
   if(delta.ready&&!rescued(c))return;
   if(habit)c.marks[habit.event]=habit.kind;
   Object.assign(c,delta);
   return scene;
 }
 function task(st,areas){
   const [to,id,,hint]=stops[st.story.phase];
   if(st.place===to)return [id,hint];
   const seen=new Set([st.place]),queue=[[st.place,null]];
   while(queue.length){
     const [place,first]=queue.shift();
     for(const row of areas[place].spots){
       const dest=row[7];
       if(!['exit','door'].includes(row[6])||!Object.hasOwn(areas,dest)||seen.has(dest))continue;
       const step=first||row;
       if(dest===to)return [step[0],step[1]+' · '+hint];
       seen.add(dest);queue.push([dest,step]);
     }
   }
   throw Error('沒有往'+to+'的路');
 }
 return {stops,task,create,validate,commit,rescued,cleared};
})();
if(typeof module!=='undefined')module.exports=Journey;
