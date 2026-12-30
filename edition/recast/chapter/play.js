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
   const lead=c.phase==='meal'&&s.place==='town'?'長風祭過母親，還記著阿禾信裡的一句話。「你回青溪那日，到客棧來吃碗麵。」':
     c.phase==='meal'&&s.place==='innhall'?'「長風哥，這兒！」阿禾朝堂裡那張空桌招了招手。':
     c.phase==='letter'&&s.place==='innhall'?'客人都散了。周掌櫃拿著一封信，在堂裡等你。':
     c.phase==='search'&&s.place==='river'?'下游傳來唿哨聲。段篙就在碼頭的船邊。':
     c.phase==='guard'&&s.place==='forest'?'黃泥地上，兩行小腳印一直伸進霧裡。小心狼群。':
     c.phase==='seal'&&s.place==='grotto'?'洞裡的水還在漲。石墩那頭，白狼前腿上纏著幾道黑符。':'';
   tell(lead||(c.rescueDay?z.name:focusTask()[1]),2600);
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
     if(node.delta.light){
       c.browsing=true;
       if(s.guide==='lamp'+node.delta.light[0])s.guide='home';
     }
     if(before!==c.phase){makeSpots();tell(focusTask()[1]+gain)}
     else update();
     if(node.delta.light){sound.play('jade');tell('百家燈 · '+lamps[node.delta.light[0]]+'　已燃燈')}
     if(node.delta.ready&&Journey.cleared(c))tell('挑夫在路口等著。此刻可留在青溪，待收拾妥當再動身。',4400,'第一章 · 青溪事了');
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
   const prompt=['天才亮，昨夜沒睡好吧？','剛過飯點，堂裡也清靜了。','日頭落山了。要不要留宿？','我留了盞燈，樓梯上看得清。'][c.clock];
   speak(['周掌櫃|'+prompt+'你打算歇到幾時？到時我叫你。'],choices);
 }
 function act(a){
   const c=state(),[where,at,id]=Journey.stops[c.phase];
   if(c.rescueDay&&a.id==='mistWolf'){FieldCombat.start('forest');return true}
   if(where===s.place&&a.id===at&&!c.ready&&(id!=='road'||(Journey.rescued(c)&&follows()&&!leadQuest()))){
     if(id==='echo'){water();return true}
     if(id==='wolf'){
       avoid=true;
       if(c.won){scene(QScript.main(c,'wolf').choices[0].node,id);return true}
     }
     scene(QScript.main(c,id),id);return true;
   }
   if(!c.rescueDay){
     if(a.n===11&&c.phase==='trail'){scene(QScript.main(c,'jiang'),'jiang');return true}
     if(s.place==='river'&&a.n===2&&['read','return'].includes(c.phase)){scene(QScript.main(c,id),id);return true}
     if(a.id==='cat'){sound.play('meow');tell('糯米抖了抖耳朵，往柴垛旁一縮。');return true}
     const beforeSearch=c.phase==='meal'||c.phase==='letter';
     const idle={
       host:s.place==='innhall'?'周掌櫃|阿禾給你留了座，坐下吧。麵一下鍋，可就沒工夫等人了。':'周掌櫃|進客棧去吧。阿禾從一大清早就在堂裡候著了。',
       N002:c.phase==='letter'?'阿禾|我去收拾灶下。爹方才招手叫你呢，快去吧。':'阿禾|我往堂裡端麵去，長風哥，你也快進來。',
       girl:'小滿|糯米才從我爹腳邊溜過去。你瞧，爐灰上印了四朵小梅花！',
       nest:'|隔著一層稻草，窯裡細細地叫了幾聲。靠近些，聲音又歇了。',
       boat:'段篙|水漲得快，今晚就要封渡。想過河的，得趁天亮來。',
       N005:'六婆|周家那孩子昨兒來借擀麵杖，說要親手做碗麵請客。原來等的是你！',
       N009:'楊小鐘|要聽更，得站在橋上。風把聲音一送，巷尾都聽得見。',
       aunt:'柳嬌杏|往外站些，這幾匹藍布才出缸。弄髒你那條紅巾，可沒法子賠。',
       guard:'杜護林|這兩日山裡起霧，別跟著水聲走，去山祠得認石階。',
       smith:'陸鐵匠|劍鞘磕凹了一塊。哪日得空，拿來給我瞧瞧。'
     };
     const missing={
       N002:'阿禾|我提著燈站在這兒。阿豆認得這盞燈，他一回來就能瞧見我。',
       N004:c.phase==='search'?'周掌櫃|兩個孩子走不遠，巷口我找過了。你問問段篙，可見著他倆？':'周掌櫃|是哪一家走失了孩子？我鍋裡還有熱的，端去給人家暖暖身。',
       girl:'小滿|我拿了根魚竿，想替你們鉤水裡的鞋。爹不叫我去河邊。',
       nest:'|柴垛邊的泥地上只有貓爪印。這裡沒人來過。',
       boat:c.phase==='trail'?'段篙|去看退潮後露出的石階，兩行小腳印都在。':'段篙|我替你守著碼頭。回來時找不到船，就朝我打個唿哨。',
       N005:'六婆|兩個孩子回來，叫人來捎個信。我把湯煨著。',
       N009:'楊小鐘|溪口的漁船我都問過了。上游還沒回信。',
       aunt:'柳嬌杏|要是見著孩子，我就在巷口掛一匹大紅布，隔著河你也能瞧見。',
       guard:'杜護林|山祠東邊那個洞，有人在裡頭敲石頭。隔著老遠都聽得見。',
       smith:'陸鐵匠|柴垛和後巷我找遍了。你沿河走走，看看有沒有鞋印。'
     };
     const reply=(beforeSearch?idle:missing)[a.id];
     if(reply){speak([reply]);return true}
   }else{
     if(a.id==='host'){
       const greeting=[
         '鍋裡的粥剛滾。走了一早，歇會兒吧。',
         '堂裡有張靠窗的桌子。是要歇腳，還是來問東客房的事？',
         '天擦黑了。樓上的房還給你留著，要歇會兒麼？',
         '店裡打了烊，給你留著燈。今晚住下麼？'
       ][c.clock];
       const lines=['周掌櫃|'+greeting];
       if(c.day===c.rescueDay)lines.unshift('周掌櫃|兩個孩子都平安了。阿豆一沾枕頭就睡著了，咱們輕些說話。');
       speak(lines,[
        ['先歇一歇，挑個時辰',chooseTime],
        ['問問東客房的事',()=>speak(s.seen.bed?
          ['長風|東房那個小窩，我瞧過了。有幾根白毛。','周掌櫃|原來是牠！我還當是哪個房客，吃魚吃到被窩裡去了。']:
          ['長風|東客房出了什麼事？','周掌櫃|昨兒換的褥子，今早竟多了個小窩。上樓往東，把被角掀起來瞧瞧。'])],
        ...(s.bag.rush?[['掛菖蒲',()=>Goods.visit(a)]]:[]),
        ['我再四處走走',()=>speak(['周掌櫃|好。回來若是門閂上了，敲兩下，我來開。'])]
       ]);
       return true;
     }
     const lamp={1:'dou',2:'jar',5:'noodle',8:'skiff',9:'watch'}[a.n??(a.id==='N002'?2:a.id==='N001'?1:0)];
     if(lamp){
       if(lamp==='jar'&&c.clock!==3&&!c.lights[2]){speak(['阿禾|等打了烊，你來幫我搬個罐子。別當著爹的面說。']);return true}
       if(lamp==='skiff'){
         const selected=leadQuest();
         if(c.lights[5]||(c.clock!==2&&!c.bend)||
          (selected?.id==='boat'&&!['bend','lamp5'].includes(selected.key)))return false;
       }
       if(lamp==='watch'&&c.clock!==3)return false;
       if(lamp==='noodle'&&c.clock!==0)return false;
       scene(QLights.side(c,lamp),lamp);return true;
     }
     if(['cat','girl'].includes(a.id)&&!s.reported){c.tracking=true;update()}
   }
   return false;
 }
 function journal(text,button){
   const c=state(),a=c.pack,max=Gear.stats(a);
   text(Progression.describe(a));
   text('氣血 '+a.hp+'／'+max.hp+'　靈力 '+a.mp+'／'+max.mp+'　身法 '+max.speed);
   text(''+Gear.outfit(a)+'　金瘡藥 ×'+a.potions+(a.fur?'　霧絨 ×'+a.fur:'')+(a.herbs?'　止血草 ×'+a.herbs:''));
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
