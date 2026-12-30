'use strict';
// N numbers belong to the production census. 21–32 are silent extras, never quest targets.
// Coordinates are feet, first pair at spawn, subsequent pairs are errands and return.
const District=(()=>{
 const routes={
  innhall:[[2,4,281,304]],
  town:[
   [1,3,136,212,157,218],
   [5,0,484,220],[10,23,443,205],
   [14,1,102,409,146,361,195,296],
   [15,14,339,299,273,271,218,244],
   [37,21,715,326,742,337],
   [24,24,422,299,484,301,541,248],
   [28,25,321,128,344,148,407,115]
  ],
  river:[
   [9,1,625,185,524,210,410,218],
   [11,14,77,274,83,224,186,194],
   [33,13,515,349,454,337],[35,10,745,400,726,380,741,410],
   [39,21,322,156,339,217],
   [21,5,255,207],[23,24,161,91,202,76,243,70],
   [25,2,698,171],[27,11,606,302,556,275],
   [29,15,383,130]
  ],
  market:[
   [34,15,285,217,256,208],[36,0,631,230],
   [38,5,724,122,721,181],[40,24,520,190,527,219],
   [42,11,100,205,167,221],[22,1,695,412,629,389],
   [26,23,385,325,406,273],[30,3,179,183,222,209],
   [32,2,387,103,428,139]
  ],
  field:[
   [18,1,236,230,179,241,175,189],[19,5,424,344,463,341,500,310],
   [43,24,566,233,618,234,651,243],
   [31,21,737,118,728,178],[16,13,346,283,288,298],
   [20,14,135,342,156,300,181,278],
   [17,11,451,229,497,225]
  ],
  forest:[
   [45,14,76,201,164,229,244,221],[46,24,281,155,258,198],
   [48,21,555,270,606,229,673,230],
   [49,5,705,357,747,340,779,289]
  ]
 };
 const baseline={innhall:{host:4},town:{girl:6,cat:7,smith:12},river:{boat:8},market:{aunt:41},forest:{guard:47}};
 function cast(place,c){
   const night=c?.clock===3,searching=c&&!['meal','letter','free'].includes(c.phase);
   let roster=routes[place]||[];
   if(searching&&place==='river')roster=roster.concat([[2,4,313,216,349,275],[4,-1,450,328,403,304]]);
   return roster.filter(([n])=>{
     if(n===1)return !night&&(!c||!!c.rescueDay);
     if(n===2)return place===(searching?'river':'innhall');
     if(night)return [4,9,11,33,35,39,45].includes(n);
     return !(searching&&place==='forest'&&[46,48,49].includes(n));
   });
 }
 function populate(st,list,nav){
   const c=st.story,place=st.place;
   if(c?.clock===3)list=list.filter(a=>!['smith','girl','cat','aunt'].includes(a.id));
   if(c&&!['meal','letter','free'].includes(c.phase))list=list.filter(a=>a.id!=='host');
   for(const a of list)a.n=baseline[place]?.[a.id];
   for(const [n,model,...pairs] of cast(place,c)){
     const stops=[];
     for(let i=0;i<pairs.length;i+=2)stops.push(nav.snap({x:pairs[i],y:pairs[i+1]}));
     const bg=n>=21&&n<=32;
     list.push({id:'N'+String(n).padStart(3,'0'),n,kind:'npc',label:bg?'':QNames[n],
       to:model<0?1:[Math.floor(model/10),model%10],ambient:bg,
       rounds:stops.slice(1).concat(stops[0]),fixed:stops.length===1,...stops[0],dest:stops[0]});
   }
   return list;
 }
 function speakTo(a,st,show,done){
   const n=a.n,c=st.story,k=st.seen;
   if(!a.rounds||a.ambient)return false;
   const waiting=c&&!c.rescueDay,night=c?.clock===3;
   const visit=typeof HarbourTalk==='function'&&HarbourTalk(a,st);
   if(visit){show(visit,null,()=>{k['talk'+n]=true;done()});return true}
   let lines;
   if(n===10)lines=['那人把案角擦了又擦，將一雙乾淨筷子擱在碗上。'];
   else if(n===2)lines=[waiting?(st.place==='river'?'我的燈還亮著。阿豆看見了，準知道往哪兒走。':'我爹一忙，就把自個兒那碗麵忘了。勞你替我看著些。'):
     c?.letter==='pair'?'我今日多拿了一雙筷子。你猜怎麼著？爹給我多添了半勺湯。':'我把袖口縫牢了，這回，爹的手可離得遠遠的。'];
   else if(n===1)lines=['昨兒我才敲了三下，阿姊就應了。她說，餘下兩下，留到夜裡再敲。'];
   else if(waiting&&n===4)lines=['我這兒有熱湯。見著孩子沒？'];
   else if(n===5)lines=[k.six?'你瞧，切小些，孩子就能跟大夥兒一同吃完。':'湯餅切幾段？大人說隨便，小的可要一段一段數給我看。'];
   else if(n===9)lines=[night&&waiting?'這一更我不敲了。聽聽，有沒有人喊救命？':k.crossing==='bell'?'聽見了，是段家的鈴。這下我可不敢跟他搶聲兒了。':'過橋輕些。下面船艙裡有人才睡下。'];
   else if(n===11)lines=[waiting?'石階上濕漉漉的，去時踩穩了。':'水痕可騙不了人。瞧那石階，連夜裡漲幾寸都記著。'];
   else if(night&&waiting&&st.place==='river')lines=['船尾我照過了。你替我朝那邊喊一聲！'];
   else if(n===34&&k.returned)lines=['帕子我收了。我家丫頭剝了一碗青杏，說要給那位好心人。'];
   else if(n===43&&k.planted)lines=['有人拿石頭圍了棵茶苗。這趟鋤地，我可得繞著走。'];
   else if(n===48&&k.answered)lines=['今兒杜大娘也出門了。她走得慢，老杜便陪著慢慢走。'];
   else if(n===37&&k.cat)lines=['糯米鑽過我腳邊，爐上也沒沾灰。牠準是往冷窯裡去過。'];
   else if(n===33&&k.crossing==='reed')lines=['方才那幾聲，我聽了半天。原來段家父子拿葦哨說話呢！'];
   else if(n===19&&k['talk18'])lines=['石泉那隻鞋，方才一路響到田埂。我閉著眼也知道是他。'];
   else if(n===15&&k['talk14'])lines=['青槐還沒吃上飯？得，我叫店家給他留個座。'];
   else lines=voices[n]?.slice()||['路上當心。'];
   show(lines.map(x=>n===10?x:a.label+'|'+x),null,()=>{
      k['talk'+n]=true;if(n===5)k.six=true;done();
   });
   return true;
 }
 return {populate,speakTo,cast,routes};
})();
if(typeof module!=='undefined')module.exports=District;
