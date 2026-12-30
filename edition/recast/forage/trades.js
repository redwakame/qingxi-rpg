'use strict';
const Trades=(()=>{
 const jobs=[
  {from:38,to:43,take:'twig',give:'pole',item:'接好的扁擔',
   ask:'李芒那根扁擔裂了，還捨不得丟。你這截竹子，剖開正好能作兩片箍。',
   yes:'借他斷竹，幫忙送扁擔',no:'竹子另有用處',
   made:'慢著，還有根刺兒。好了！你送去田埂，叫他挑空籮試試。',
   wait:'扁擔送到田埂了麼？',
   hand:'我都把籮筐拴在腰上了，走兩步便絆一跤。快，給我試試！',
   after:'今兒兩趟就挑完了。餘下這半日，倒能回家陪娘吃頓熱飯。',
   task:'將扁擔送到田埂，交給李芒。',end:'李芒挑完最後一擔，趕上了家裡的飯。'},
  {from:33,to:36,take:'reed',give:'hopper',item:'青葦蚱蜢',
   ask:'曲婆婆說我只會打繩結，不會編花樣。借我一根蘆葦，給她瞧瞧？',
   yes:'挑根青葦給她',no:'且留著做葦哨',
   made:'捏好這兩根鬚，莫壓扁了。到了市集，悄悄擱在婆婆手心裡。',
   wait:'她可認得這隻蚱蜢？',
   hand:'哎喲，還嚇了我一跳！這兩條腿編反了。她打小就這樣，我一摸便知。',
   after:'等田家丫頭收船，我還教她一回。這回她可別只顧著吃糖了。',
   task:'把青葦蚱蜢送給市集的曲婆婆。',end:'曲婆婆摸到了那雙編反的腿，笑著等船歸。'},
  {from:37,to:37,take:'rag',give:'pad',item:'棉布掌墊',
   ask:'這雙手扛炭扛慣了，倒不怕燙。就怕手上這些刺，扎著我家小囡。',
   yes:'裁一半棉布給他裹手',no:'棉布且留一留',
   made:'另一半摺個掌墊給你，握劍時墊著。容我先回去抱一抱她。',
   hand:'才進門她就撲上來了。你瞧，這布上三個小指印，是她偷吃桑葚留下的。',
   after:'今兒得再帶一把桑葚回去。她說要把那兩根指頭也印齊哩。',
   task:'再去長街看看喬炭的手。',end:'喬炭的裹手布上，多了三個紫指印。'}
 ];
 const key=j=>'trade_'+j.take;
 function interact(a,s,{speak,tell,update}){
  const k=s.seen,b=s.bag,n=a.n;
  for(const j of jobs){
   const id=key(j),state=k[id];
   const say=(line,choices)=>speak([a.label+'|'+line],choices,update);
   if(!state&&n===j.from&&b[j.take]){
    say(j.ask,[[j.yes,()=>{
     if(k[id]||!b[j.take])return;
     delete b[j.take];b[j.give]=j.item;k[id]=1;s.guide=j.take;update();say(j.made);
    }],[j.no,()=>tell('東西仍收在行囊裡。')]]);
    return true;
   }
   if(state&&n===j.to){
    if(state===1){
     if(j.from!==j.to)delete b[j.give];
     k[id]=2;update();say(j.hand);
    }else say(j.after);
    return true;
   }
   if(state===1&&n===j.from){say(j.wait);return true}
  }
  return false;
 }
 function journal(s){
  return jobs.filter(j=>s.seen[key(j)]).map(j=>s.seen[key(j)]===1?j.task:j.end);
 }
 return {interact,journal};
})();
if(typeof module!=='undefined')module.exports=Trades;
