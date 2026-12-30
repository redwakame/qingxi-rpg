'use strict';
// Persist only a quest key. Recompute the next stop from inventory, time and
// decisions every time a map opens, including after resuming an older save.
const Guide=(()=>{
 const names={innhall:'周家客棧',town:'柳岸長街',market:'市集後巷',river:'老碼頭',forest:'北林口',field:'郊外田埂',upper:'二樓走廊',suite:'東客房'};
 function leads(st){
   const k=st.seen,b=st.bag,c=st.story;
   const rows=[];
   if(c&&!c.rescueDay)return rows;
   const add=(key,title,place,id,verb)=>{
     const night=c?.clock===3;
     const away=night&&(['aunt','girl','cat','smith'].includes(id)||id.startsWith('N')&&!District.cast(place,c).some(r=>r[0]===Number(id.slice(1))));
     rows.push(away?{key,title,place:'innhall',id:'host',hint:'夜深了，請周掌櫃留宿到明早'}:
       {key,title,place,id,hint:names[place]+' · '+verb});
   };
   if(k.wheel==='asked')add('wheel','水車第八聲','field','mill','到碾房聽水車');
   if(k.wheel==='heard')add('wheel','水車第八聲','river','N035','牌樓旁找宋聽潮');
   if(k.crossing==='asked')add('crossing','渡口一聲喚','market','aunt','找柳嬌杏');
   if(k.crossing==='ready'||k.crossing==='asked'&&b.basket){
     add(k.crossing==='asked'?'ring':'crossing','渡口一聲喚','river','boat','回去找段篙');
     if(!b.basket)add('bell','另尋青瓷鈴','market','basket','開巷尾寶箱');
   }
   if(!k.answered){
     if(k.planted)add('tea','田頭的老茶樹','forest','guard','回報杜護林');
     else if(b.cedar&&k.plantHint)add('tea','田頭的老茶樹','field','garden','去紫蘇旁種茶');
     else if(b.cedar)add('tea','田頭的老茶樹','forest','guard','問杜護林');
   }
   if(!k.returned&&(k.notice||k.cloth)){
     if(!k.notice)add('cloth','雙燕藍帕','market','notice','看尋物小帖');
     else add('cloth','雙燕藍帕','market','cloth',b.cloth?'掛回藍帕':'找晾衣繩');
   }
   if(k.trade_twig===1)add('twig','接好的扁擔','field','N043','交給李芒');
   if(k.trade_reed===1)add('reed','青葦蚱蜢','market','N036','交給曲婆婆');
   if(k.trade_rag===1)add('rag','棉布掌墊','town','N037','看看喬炭的手');
   if(c?.bend&&!c.lights[5])add('bend','背著河聽水','river','boat','陪段篙走後兩彎');
   if(st.reported&&b.deskBox)add('sugar','一人一顆','town','girl','給小滿桂花糖');
   if(st.reported&&b.cabinet)add('mouse','布老鼠','town','cat','拿去逗糯米');
   return rows;
 }
 // Only a deliberately selected lamp may take over the main trail.
 // Never advance time, accept a request or choose a reply on the player's behalf.
 const lamps={
   1:['明天也有飯吃嗎','town','N001','陪阿豆吃麵'],
   2:['第二碗麵','innhall','N002','幫阿禾搬罐子',3],
   3:['湯餅要切幾段','town','N005','找六婆',0],
   5:['背著河聽水','river','boat','陪段篙過彎',2],
   6:['只敲一下','river','N009','聽楊小鐘報更',3]
 };
 function lamp(st,i){
   const c=st.story,row=lamps[i];
   if(!row||!c?.rescueDay||c.lights[i])return null;
   const [title,place,id,verb,period]=row,key='lamp'+i;
   if(i===5&&c.bend)return {key,title,place,id,hint:'老碼頭 · 陪段篙走後兩彎'};
   const wait=i===1?c.day<=c.rescueDay||c.clock===3:c.clock!==period;
   if(wait){
     const when=i===1||i===3?'歇到明早':period===2?'等到黃昏':'等到打烊';
     return {key,title,place:'innhall',id:'host',hint:'找周掌櫃'+when+'，再'+verb};
   }
   return {key,title,place,id,hint:names[place]+' · '+verb};
 }
 // Discovery is opt-in. Merely looking at the region never accepts a job.
 function outings(st){
   const c=st.story,k=st.seen,b=st.bag;
   if(c&&!c.rescueDay)return [];
   const list=leads(st).filter(q=>!['ring','bell','bend'].includes(q.key))
     .map(q=>({...q,started:true}));
   function offer(key,title,place,id,verb,started=false){
     const away=c?.clock===3&&id.startsWith('N')&&!District.cast(place,c).some(r=>r[0]===Number(id.slice(1)));
     list.push({key:'offer:'+key,title,started,place:away?'innhall':place,id:away?'host':id,
       hint:away?'周家客棧 · 歇到明早，再'+verb:names[place]+' · '+verb});
   }
   if(!k.crossing)offer('crossing','渡口一聲喚','river','boat','問段篙，為何還不開船');
   if(!k.wheel)offer('wheel','水車第八聲','river','N035',k['mill-17']?'把水車的事告訴宋聽潮':'尋牌樓旁的宋聽潮',!!k['mill-17']);
   if(!k.answered&&!k.planted&&!b.cedar)offer('tea','田頭的老茶樹','forest','cedar','瞧瞧石後的箱子');
   if(!k.notice&&!k.cloth&&!k.returned)offer('cloth','雙燕藍帕','market','notice','看看尋物小帖');
   const work=[
    ['twig','接好的扁擔','forest','撿一截斷竹','market','N038','問問陳木栓'],
    ['reed','青葦蚱蜢','field','割一束蘆葦','river','N033','找田船娘編草蟲'],
    ['rag','棉布掌墊','market','拾裁餘的棉布','town','N037','去鐵舖旁找喬炭']
   ];
   for(const [key,title,where,find,town,id,verb] of work){
     if(k['trade_'+key])continue;
     if(b[key])offer(key,title,town,id,verb,true);
     else if(!k[key])offer(key,title,where,key,find);
   }
   return list;
 }
 function active(st){
   if(typeof st.guide==='string'&&st.guide.startsWith('offer:'))
     return outings(st).find(q=>q.key===st.guide)||null;
   if(st.guide==='home')return null;
   if(/^lamp[12356]$/.test(st.guide))return lamp(st,Number(st.guide.slice(-1)));
   const list=leads(st);
   return list.find(a=>a.key===st.guide)||list[0]||null;
 }
 function first(areas,from,dest){
   const seen=new Set([from]),queue=[[from,null]];
   for(const [here,start] of queue){
     for(const row of areas[here].spots){
       const next=row[7];
       if(!['exit','door'].includes(row[6])||!Object.hasOwn(areas,next)||seen.has(next))continue;
       if(next===dest)return start||row[0];
       seen.add(next);queue.push([next,start||row[0]]);
     }
   }
   return null;
 }
 function destination(st,areas){
   const q=active(st);
   return q&&{...q,step:q.place===st.place?q.id:first(areas,st.place,q.place)};
 }
 return {leads,outings,active,first,destination,lamp};
})();
if(typeof module!=='undefined')module.exports=Guide;
