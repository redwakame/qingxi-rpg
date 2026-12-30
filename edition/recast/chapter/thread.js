'use strict';
// The main road, optional errands, and chapter exits each require their own click.
const Thread=(()=>{
 const titles={meal:'約好的一碗麵',letter:'掌櫃的託付',search:'誰在喚孩子',read:'寫給阿禾的信',trail:'濕腳印',guard:'霧裡的攔路狼',seal:'水底的黑符',echo:'三長兩短',rope:'一條斷纜',pull:'岸上的手',return:'柳下的白狼',free:'橋頭問路'};
 function marker(){
   const btn=$('thread');
   if(!btn)return;
   btn.hidden=true;
   if(!campaign||gate)return;
   const c=s.story;
   const main=inRed()?Red.taskFor('main'):!c.ready&&Journey.stops[c.phase];
   if(!main)return;
   const current=leadQuest();
   const focused=inRed()?current?.key==='main':!current&&Chapter.follows();
   if(focused){
     $('goalTitle').dataset.type='主';
     $('goalTitle').textContent=(inRed()?Port.has(s.place)?'第三章':'第二章':'第一章')+' · '+(inRed()?main.title:titles[c.phase]);
   }else{
     btn.hidden=false;
     btn.textContent='續走主線 · '+(inRed()?main.title:titles[c.phase])+' ›';
   }
 }
 function followStory(){
   if(!campaign||gate||busy())return;
   if(inRed())return Red.choose('main');
   s.guide='home';s.story.tracking=false;s.story.browsing=false;update();$('quest').click();
 }
 function resume(){
   if(!campaign)return;
   const c=s.story,r=s.red;
   const summary=inRed()?(Port.has(s.place)?'第三章 · 湖港的糧船':'第二章 · 紅燭村的喜帖'):
     c.ready?'第一章已畢 · 紅紙指向山驛':c.phase==='meal'?'第一章 · 春汛歸鄉':'第一章 · '+titles[c.phase];
   const line=inRed()?Red.taskFor('main')?.hint||'此地的事已告一段落。':
     c.ready?'阿豆和鄰家孩子平安回家了。挑夫還等在橋頭，隨時能動身。':
     c.phase==='meal'?'春汛才起，長風回青溪祭過娘。阿禾特地來信，叫他趕早去周家吃碗麵。':Journey.stops[c.phase][3];
   tell(line,4400,(r||c.phase!=='meal'?'續前緣 · ':'')+summary);
 }
 function canSail(r){
   return r?.phase===9&&['share','ask'].includes(r.promise)&&r.tang?.id==='tang'&&r.clues?.length===3;
 }
 function travel(){
   if(busy()||gate||!campaign||!Journey.cleared(s.story))return;
   const lake=inRed();
   if(!lake&&s.red?.away){
     const town=zones[s.red.away.place].name;
     return speak(['|長風將行囊繫緊。再走一程，便回到'+town+'了。'],[['返回'+town,()=>Red.depart()],['先留在青溪',()=>{}]]);
   }
   if(lake&&Port.has(s.place))return panel('book');
   if(lake&&!canSail(s.red))return;
   const text=lake?'春桃自己回了這門親事。紫鈴對著光，將喜帖和糧單上的半枚官印拼到一處。':'阿豆回家了。長風把官渡水燈裡的紅紙攤開，背面還辨得出「紅燭村」三個字。';
   speak(['|'+text,lake?'紫鈴|糧船天亮就靠岸。咱們這會兒走，還趕得上。':'長風|山驛收過這批紙。再晚，怕又有孩子跟著燈走了。'],[
      [lake?'動身去湖港 · 第三章':'跟挑夫上山 · 第二章',()=>lake?Lake.travel():Red.depart()],
      ['先留在此地',()=>{}]
   ]);
 }
 return {marker,followStory,resume,travel,canSail};
})();
