'use strict';
const FieldCombat=(()=>{
 // A repeat visit starts a new bout. A withdrawal or defeat never commits its pack.
 const fields={
   forest:['狼蹤','山風捲起細沙，林中又亮起一雙眼睛。','離群灰狼',['撲咬','探爪','伏耳'],2,214,36,40,'beast'],
   grotto:['南洞試劍','腳下的影子比人快了半步。','符影',['斬浪','反挑','收勢'],2,238,37,40,'shade'],
   post:['驛前切磋','驛卒把槍頭裹上厚布。「搭把手？這一槍沉，當心了！」','押驛武卒',['橫掃','回槍','蓄勢'],2,246,36,45,'soldier'],
   paper:['燭下試劍','風一過，窗上紙影提劍作了個揖。','剪紙劍客',['剪燭','折腕','側身'],3,282,40,50,'shade'],
   gallery:['再試碑影','兩人的影子落到碑上，忽然又多了一人。','碑中影',['斬浪','挑劍','凝影'],4,325,45,58,'shade']
 };
 function start(area){
   const [title,line,name,moves,level,hp,atk,xp,form]=fields[area];
   const c=s.story,joined=inRed()&&s.red.phase===9;
   speak(['|'+line],[[form==='beast'?'拔劍護路':'抱拳應戰',()=>{
     const stats=Growth.get('shen',c.pack.level);
     const enemy={...Duel.wolf,id:area,level,hp,atk,xp,moves,name,form,assist:joined};
     const attempt={phase:'guard',pack:{...c.pack,hp:stats.hp,mp:stats.mp},enemy,area};
     Chapter.match(attempt,won=>{
       if(!won)return tell('收劍歇息。此戰不計入行囊。');
       Object.assign(c.pack,attempt.pack);
       c.bouts??={};c.bouts[area]=(c.bouts[area]||0)+1;
       const note=Progression.gain(s);
       update();readDetail(title,'第 '+c.bouts[area]+' 回得勝。'+note);
     });
   }],['且慢',()=>{}]]);
 }
 const rows=[
   ['forest','mistWolf','北林口 · 離群灰狼'],
   ['grotto','shadow','祠後石洞 · 符影'],
   ['post','sparPost','山道驛站 · 押驛武卒'],
   ['paper','sparPaper','喜紙庫 · 剪紙劍客'],
   ['deck','cable','湖心追船 · 持槌船工'],
   ['gallery','reflection','鏡月湖碑廊 · 碑中影']
 ];
 function journal(text,button){
   const c=s.story,r=s.red;
   text('沿途試劍　·　'+(c.won?'霧狼已讓路':'往北林口，橫劍護身')+'　〔分水斬耗六點靈力，防禦可回靈〕');
   const region=inRed()?Port.has(s.place)?2:1:0;
   for(const [place,id,name] of rows.slice(region*2,region*2+2)){
     const count=(c.bouts?.[place]||0)+(place==='gallery'&&r?.echoWon?1:0);
     const requirement=place==='paper'&&r.phase<5?'合上風窗後再來':
       place==='deck'&&r.port!==1?(r.port?'已奪纜':'先幫腳夫卸糧'):
       place==='gallery'&&r.port<3?'退潮後可下碑廊':
       !c.rescueDay?'先循主線救人':'';
     if(requirement)text(name+'　'+requirement);
     else button(name+(count?'　已勝 '+count+' 回':'')+'　›',()=>{
       closePanel();follow({key:'bout',place,id});
     });
   }
 }
 return {start,fields,journal};
})();
