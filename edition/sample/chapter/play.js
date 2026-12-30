'use strict';
const Chapter=(()=>{
 let screen='',echo=null,cue=null,wolf=null,avoid=false;
 const state=()=>s.story;
 const lamps=['','明天也有飯吃嗎','第二碗麵','湯餅要切幾段','糯米今天睡誰家','背著河聽水','只敲一下'];
 const hours=InnRest.hours;
 const overlay=()=>!!screen;
 const follows=()=>!state().rescueDay||(!state().ready&&!state().browsing&&(!state().tracking||s.reported));
 const title=()=>follows()?(state().day===1?'青溪客棧':state().phase==='free'?'一角紅紙':'霧林有狼'):'糯米今天睡誰家';
 function setup(){
   const c=state();
   $('area').textContent='春汛 · '+hours[c.clock];
   document.title='青溪鎮 · 第一章';
   wolf=null;
   if(s.place==='forest'&&(c.phase==='guard'||c.rescueDay)){
     const dest=nav.snap(point(482,216));
     wolf={id:'mistWolf',kind:'foe',label:c.rescueDay?'狼蹤 · 再戰':'霧狼',x:506,y:218,dest,roam:1};
     spots.push(wolf);
   }
   if(s.place==='river'&&c.phase==='trail'){
     const a=getSpot('old');a.label='石階上的腳印';
   }
 }
 function arrive(){
   avoid=false;
   const c=state();
   tell(c.rescueDay?z.name:s.place==='town'&&c.phase==='meal'?'隔著半條街，便聞到了周家的蔥油香。':focusTask()[1],2600);
 }
 function effect(id){
   if(!['pattern','double','knock'].includes(id))return sound.play(id);
   cue??=new EchoCue(()=>{});
   cue.play(id==='pattern'?'LLLSS':id==='double'?'SS':'S',sound.context,s.mute);
 }
 function scene(node,id){
   const c=state();
   const options=node.choices.map(o=>[o.caption,()=>{
     if(id==='wolf'&&o.node.delta.phase==='seal'&&!c.won){
       screen='duel';cue?.stop();
       return BattleView.open(c,won=>{
          screen='';avoid=true;
          if(won){save();scene(o.node,id)}
          else tell('長風退開兩步，先看清牠的來勢。');
       });
     }
     scene(o.node,id);
   }]);
   speak(node.lines.slice(),options.length?options:null,()=>{
     const before=c.phase;
     const to=Journey.commit(c,node);
     const gain=before==='return'&&c.phase==='free'?Progression.gain(s,40):'';
     if(to==='pier')return enter('river',point(393,316));
     if(before!==c.phase){makeSpots();tell(focusTask()[1]+gain)}
     else update();
     if(node.delta.light){c.browsing=true;if(s.guide==='lamp'+node.delta.light[0]){s.guide='home';update()}sound.play('jade');tell('百家燈 · '+lamps[node.delta.light[0]]+'　已燃燈')}
     if(node.delta.ready)tell('紅紙已收妥。點左上「第二章」前往山驛，或留在青溪探訪故人。');
   });
 }
 function chooseTime(){
   const c=state();
   const choices=InnRest.options(c.clock).map(option=>[option.label,()=>{
      const lines=InnRest.choose(c,option);
      makeSpots();window.music?.scene(s.place);save();
      const tip=leadQuest();
      if(tip?.id&&tip.id!=='host'&&tip.key?.startsWith('lamp'))lines.push('|'+tip.hint+'。');
      speak(lines);
   }]);
   choices.push(['不歇了，出去走走',()=>speak(['長風|我再出去走走。','周掌櫃|好，回來要是落了閂，敲兩下就是。'])]);
   speak(['周掌櫃|眼下是'+hours[c.clock]+'。歇到幾時？我記著，到了時辰好叫你。'],choices);
 }
 function act(a){
   const c=state(),[where,at,id]=Journey.stops[c.phase];
   if(c.rescueDay&&a.id==='mistWolf'){FieldCombat.start('forest');return true}
   if(where===s.place&&a.id===at&&!c.ready&&!(id==='road'&&c.browsing)){
     if(id==='echo'){water();return true}
     if(id==='wolf'){
       avoid=true;
       if(c.won){scene(QScript.main(c,'wolf').choices[0].node,id);return true}
     }
     scene(QScript.main(c,id),id);return true;
   }
   if(!c.rescueDay){
     if(a.n===11&&c.phase==='trail'){scene(QScript.main(c,'jiang'),'jiang');return true}
     if(a.n===2&&['read','return'].includes(c.phase)){scene(QScript.main(c,id),id);return true}
     if(a.id==='cat'){sound.play('meow');tell('糯米抖了抖耳朵，往柴垛旁一縮。');return true}
     if(['host','girl','nest','boat','N005','N009','aunt','guard','smith'].includes(a.id)){
       const reply={host:'周掌櫃|外頭風大，到裡頭來。',girl:'小滿|我爹在打鐵，你喊他，他也聽不見。',boat:'段篙|石階那邊，我給你留了盞燈。',N005:'六婆|我先把鍋裡的撈起來。',N009:'楊小鐘|溪口一路的船，我挨個兒都問過了。',aunt:'柳嬌杏|要是見著孩子，我就把這匹紅布高高掛起來。',guard:'杜護林|山祠往東。聽見水聲，你就到洞口了。',smith:'陸鐵匠|柴垛那頭我去過了，你可去河邊看過？'};
       speak([c.phase==='meal'?'街坊們端著碗，都往周家客棧那頭走。':reply[a.id]||'門縫裡傳來細細的呼嚕聲。']);return true;
     }
   }else{
     if(a.id==='host'){
       speak([c.day===c.rescueDay?'周掌櫃|阿豆睡下了。咱們在外頭說，省得他聽見你的聲音，又赤腳跑出來。':c.clock===3?'周掌櫃|我正要閂門。給你留著燈呢，歇一歇，還是上樓瞧瞧？':'周掌櫃|給你留了靠窗的位子。歇一歇，還是問東房那件稀奇事？'],[
        ['先歇一歇，挑個時辰',chooseTime],['打聽東客房',()=>speak(inspect('host',s,false))],
        ...(s.bag.rush?[['掛菖蒲',()=>Goods.visit(a)]]:[])]);
       return true;
     }
     const lamp={1:'dou',2:'jar',5:'noodle',8:'skiff',9:'watch'}[a.n];
     if(lamp){
       if(lamp==='jar'&&c.clock!==3){speak(['阿禾|等打了烊，你來幫我搬個罐子。別當著爹的面說。']);return true}
       if(lamp==='skiff'){
         const selected=leadQuest();
         if(c.lights[5]||(c.clock!==2&&!c.bend)||
          (selected?.id==='boat'&&!['bend','lamp5'].includes(selected.key)))return false;
       }
       if(lamp==='watch'&&c.clock!==3)return false;
       if(lamp==='noodle'&&c.clock!==0)return false;
       scene(QLights.side(c,lamp),lamp);return true;
     }
     if(['cat','girl','inn'].includes(a.id)&&!s.reported){c.tracking=true;update()}
   }
   return false;
 }
 function journal(text,button){
   const c=state(),a=c.pack,max=Growth.get('shen',a.level);
   text(Progression.describe(a));
   text('氣血 '+a.hp+'／'+max.hp+'　靈力 '+a.mp+'／'+max.mp+'　身法 '+max.speed);
   text('行腳劍　舊布衫　紅巾　金瘡藥 ×'+a.potions+(a.fur?'　霧絨 ×'+a.fur:'')+(a.herbs?'　止血草 ×'+a.herbs:''));
   if(a.potions&&a.hp<max.hp)button('敷金瘡藥',()=>{
      if(a.potions&&a.hp<max.hp){a.potions--;a.hp=Math.min(max.hp,a.hp+Math.round(max.hp*.35));save();sound.play('heal')}
      closePanel();panel('book');
   });
   text(c.ready?'紅燭村的印記仍留在紅紙上。':Journey.stops[c.phase][3]);
   if(c.letter)text(c.letter==='sleeve'?'信上提到袖口的針腳。':'阿禾把兩雙筷子裹進了帕子。');
   if(!c.rescueDay)return;
   if(!c.ready&&!s.reported){
     button(c.tracking?'繼續探問紅紙':'尋糯米',()=>{s.guide='home';c.tracking=!c.tracking;update();closePanel()});
   }
   text('百家燈　'+Object.keys(c.lights).length+'／6　'+Object.keys(c.lights).map(i=>lamps[i]).join('、'));
   text('到周家客棧找周掌櫃，選「先歇一歇」便能等到想去的時辰。');
   for(let i=1;i<=6;i++){
     if(c.lights[i])continue;
     const route=Guide.lamp(s,i);
     const caption='◇ '+lamps[i]+'　'+(route?.hint||task(s)[1]);
     if(gate){text(caption);continue}
     button(caption,()=>{
       c.browsing=true;s.guide=route?.key||'home';c.tracking=i===4;
       update();closePanel();$('quest').click();
     });
   }
   if(leadQuest())button(c.ready?'收起引路':'回到眼下正事',()=>{
      s.guide='home';c.tracking=false;c.browsing=false;update();closePanel();
   });
 }
 function tick(dt){
   if(!wolf||state().won)return;
   const gap=distance(s,wolf);
   if(gap>65)avoid=false;
   if(target===wolf||avoid)return;
   wolf.x+=dt*wolf.roam*11;
   if(wolf.x>521||wolf.x<471)wolf.roam*=-1;
   wolf.dest=nav.snap(point(wolf.x-17,217));
   if(gap<30&&nav.clear(s,wolf)){halt();act(wolf)}
 }
 function draw(c,t){
   if(wolf){
     const {x,y}=wolf;
     c.save();c.translate(x,y);c.scale(-wolf.roam,1);
     c.drawImage(assets.mist,-22,-26,44,27);c.restore();
   }
   if(s.place==='river'&&state().phase==='trail')c.drawImage(assets.tracks,90,333,22,16);
 }
 function light(c){
   const time=state().clock;
   if(time===1)return;
   c.save();c.fillStyle=['#e7e6ee2c','','#98441533','#1a223c95'][time];
   c.fillRect(cam.x,cam.y,vw,vh);
   if(time===3){
     const glow=c.createRadialGradient(s.x,s.y-9,0,s.x,s.y-9,80);
     glow.addColorStop(0,'#ffc87449');glow.addColorStop(1,'#ffbb5600');
     c.fillStyle=glow;c.fillRect(s.x-80,s.y-89,160,160);
   }
   c.restore();
 }
 function escape(){
   if(screen==='duel')return BattleView.escape();
   if(screen==='echo'){window.music?.puzzle(false);echo.stop();echo=null;screen='';closePanel()}
 }
 function water(){
   panel('echo');screen='echo';window.music?.puzzle(true);cue?.stop();
   $('panel').querySelector('h2').textContent='隔水應聲';
   const host=$('inside'),pool=document.createElement('div');
   pool.className='basin';
   const hint=document.createElement('p'),reply=document.createElement('p');
   hint.setAttribute('aria-live','polite');
   host.append(pool,hint,reply);
   let pattern='';
   for(let i=0;i<5;i++)pool.append(document.createElement('i'));
   echo=new EchoCue((i,k,on)=>{
     if(on)pool.children[i].className=k;
   });
   const chime=new EchoCue(()=>{});
   function play(){
     pattern='';reply.textContent='輕叩石面，應他五聲。';
     hint.textContent='水面泛起漣漪，細看哪幾道留得久。';
     for(const p of pool.children)p.className='';
     echo.play('LLLSS',sound.context,s.mute);
   }
   function knock(k){
     if(!echo)return;
     if(pattern.length===5)pattern='';
     chime.play(k,sound.context,s.mute);pattern+=k;
     reply.textContent='我敲了　'+[...pattern].map(c=>c==='L'?'長':'短').join('　');
     if(pattern==='LLLSS'){
       escape();state().phase='rope';makeSpots();
       speak(['水紋拐向石梁背後。一隻小手拍了拍水，白狼低頭去銜繩。']);
     }else if(pattern.length===5)hint.textContent='水聲又遠了。想想阿禾怎樣哄阿豆睡，三聲長的，再兩聲短的。';
   }
   for(const [label,fn] of [['長叩',()=>knock('L')],['短叩',()=>knock('S')],['再聽一次',play],['收手',escape]]){
     const b=document.createElement('button');b.textContent=label;b.className='choice';b.onclick=fn;host.append(b);
   }
   play();
 }
 function match(attempt,finish){
   if(screen)return;
   screen='duel';cue?.stop();
   BattleView.open(attempt,won=>{screen='';finish(won)});
 }
 return {match,lamps,act,setup,title,follows,draw,light,tick,effect,arrive,journal,escape,overlay};
})();
