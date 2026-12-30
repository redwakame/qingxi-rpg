'use strict';
const $=id=>document.getElementById(id), w=$('walk'),ctx=w.getContext('2d'),b=$('bg').getContext('2d'),m=$('mini').getContext('2d');
const asset='../../production/qingxi/', images={},sounds={},key='qingxi:field:004:v1';
const start=()=>({scene:'town',seenWoods:false,x:830,y:501,cat:false,girl:false,ending:'',day:1,night:false,finished:0,mute:false});
let s=start(),points=[],goal,dir=1,playing=false,dialogue=[],next,keys=new Set(),last=0,step=0,hammer=0,entered=0,ac;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
function store(){
 try{localStorage.setItem(key,JSON.stringify(s));$('status').textContent='已記下此行 · 本機'}catch{$('status').textContent='此處無法留記，本次仍可遊玩'}
}
function sound(n,vol=.42){
 if(!playing||s.mute)return;
 const a=sounds[n];a.currentTime=0;a.volume=vol;a.play().catch(()=>{});
}
function wake(){playing=true;if(window.AudioContext&&!ac)ac=new AudioContext();if(ac?.state==='suspended')ac.resume()}
function strike(){
 if(!ac||s.mute)return;
 const t=ac.currentTime;
 for(const hz of [710,1520,2850]){
  const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=hz;
  g.gain.setValueAtTime(.035,t);g.gain.exponentialRampToValueAtTime(.0001,t+.43);
  o.connect(g).connect(ac.destination);o.start();o.stop(t+.44)
 }
}
const bounds=[[119,449,465],[282,402,439],[480,347,465],[790,237,596],[945,343,650],[1148,414,737],[1360,552,696],[1525,593,663]];
function floor(x,y){
 if(s.scene!=='town')return {x:clamp(x,250,1420),y:clamp(y,425,765)};
 x=clamp(x,119,1525);const i=bounds.findIndex((p,k)=>k&&x<=p[0]),a=bounds[i-1],z=bounds[i];
 const at=k=>a[k]+(z[k]-a[k])*(x-a[0])/(z[0]-a[0]);return {x,y:clamp(y,at(1),at(2))}
}
const both=()=>s.cat&&s.girl;
const beside=()=>s.ending==='basket'||!both();
function point(id,label,x,y,X,Y,warm=false){points.push({id,label,x,y,...{dest:floor(X,Y)},warm})}
let catTrip=0;
function paint(){
 points=[];
 if(s.scene==='town'){
  b.drawImage(images.town,0,0,1670,941);
  if(s.night){b.fillStyle='#1126579a';b.fillRect(0,0,1670,941)}
  point('inn','周家客棧',445,183,487,403);
  point('woods','北林口',891,266,849,326);
  point('smith','鐵舖',1490,301,1402,603);
  point('girl','小滿',1510,524,1465,642,!s.girl||!!s.ending&&s.day>s.finished&&!s.visited);
  if(beside())point('cat','糯米',1230,399,1145,521,!s.cat);
  if(both())point('kiln','柴垛後的冷窯',807,182,790,268,!s.ending);
 }else if(s.scene==='woods'){
  b.drawImage(images.woods,0,0,1670,941);
  if(s.night){b.fillStyle='#11173150';b.fillRect(0,0,1670,941)}
  point('town','回青溪鎮',435,827,450,712);point('shrine','山神祠',380,294,372,447);
 }else{
  room(b,s.scene,s.night);roomDetail(b,s.scene,s.night,0);
  if(s.scene==='inn'||s.scene==='kiln')point('out','回到街上',833,882,833,758);
  if(s.scene==='upper'){point('suite','東客房',1180,254,1180,449);point('down','下樓',438,829,450,719)}
  if(s.scene==='suite'){point('screen','竹屏',500,243,500,451);point('corridor','回走廊',829,819,838,727)}
  if(s.scene==='kitchen'){point('cellar','下地窖',570,488,570,625);point('hall','回大堂',830,820,832,731)}
  if(s.scene==='cellar'){point('climb','爬回灶間',450,241,450,463);point('basket','吊籃',1090,175,1090,441)}
  if(s.scene==='inn'){
   point('upper','上二樓',450,245,450,486);point('kitchen','灶間',1180,213,1180,450);point('host','周掌櫃',795,317,795,461);
   point('side','側門',230,643,280,627);
   point('rest',s.night?'歇到明早':'歇到入夜',1290,634,1310,622,true);
  }else if(s.scene==='kiln')point('nest',s.ending==='basket'?'舊草窩':'窯裡的聲音',835,184,837,454,!s.ending)
 }
 $('tip').textContent=s.visited?'小滿已報平安。此地的事暫告一段落。':s.ending?(s.day>s.finished?'探望小滿，看看後來如何':'到客棧歇至明早，再問小滿'):both()?'到冷窯裡看看':s.girl?'看看糯米的黑鬍子':s.cat?'去問一問小滿':'問小滿，或先走近白貓';
 $('place').textContent={town:'青溪鎮',inn:'周家客棧 · 大堂',kiln:'柴垛冷窯',upper:'周家客棧 · 二樓走廊',suite:'周家客棧 · 東客房',kitchen:'周家客棧 · 灶間',cellar:'周家客棧 · 地下一層',woods:'祠前山道'}[s.scene];
 $('time').textContent='第'+s.day+'日　'+(s.night?'入夜':'日間');$('audio').textContent='聲音　'+(s.mute?'關':'開');
 $('tags').replaceChildren();
 for(const p of points){
  const el=document.createElement('button');el.dataset.action=p.id;el.textContent=p.label;
  el.style.left=p.x/16.7+'%';el.style.top=p.y/9.41+'%';if(p.warm)el.className='warm';
  el.onclick=()=>{wake();go(p.dest,p.id);el.blur()};$('tags').append(el)
 }
}
function talk(name,done,choices){
 keys.clear();goal=null;$('tags').hidden=true;$('chat').hidden=false;
 dialogue=[...lines[name]];const show=()=>{
  const [actor,words]=dialogue.shift();$('who').textContent=actor;$('speech').textContent=words;
  const portrait={'周掌櫃':'inn','長風':'shen','陸鐵匠':'smith','糯米':'cat','小滿':'girl'}[actor];
  $('avatar').hidden=!portrait;if(portrait)$('avatar').src=images['p-'+portrait].src;
  $('choices').replaceChildren();
  const close=()=>{$('chat').hidden=true;$('tags').hidden=false;next=null;done?.()};
  const actions=dialogue.length?[['繼續 ▸',show]]:choices?choices.map(([q,act])=>[q,()=>{close();act()}]):[['知道了',close]];
  for(const [label,fn] of actions){
   const btn=document.createElement('button');btn.textContent=label;btn.onclick=()=>{sound('page',.18);fn()};$('choices').append(btn)
  }
  next=actions.length===1?actions[0][1]:null
 };show()
}
function go(dest,id){if($('chat').hidden){goal={...dest,id};keys.clear()}}
function enter(scene,x,y){Object.assign(s,{scene,...{x,y}});goal=null;keys.clear();sound('door');paint();store();entered=performance.now()}
function handle(id){
 const isInn=s.scene==='inn';
 const trips={upper:['upper',450,701],suite:['suite',800,643],corridor:['upper',1160,474],down:['inn',438,516],kitchen:['kitchen',824,671],cellar:['cellar',451,493],climb:['kitchen',537,642],hall:['inn',1145,473],woods:['woods',493,636],town:['town',831,364]};
 if(trips[id]){if(id==='woods')s.seenWoods=true;return enter(...trips[id])}
 if(['basket','screen','shrine'].includes(id))return talk(id+'Note');
 switch(id){
 case 'inn':enter('inn',836,703);break;
 case 'out':isInn?enter('town',505,423):enter('town',790,325);break;
 case 'side':enter('town',645,410);break;
 case 'kiln':enter('kiln',836,705);break;
 case 'smith':strike();talk('smith');break;
 case 'host':talk('inn');break;
 case 'rest':talk('guest',null,[[s.night?'歇到明早':'歇到入夜',()=>{if(s.night)s.day++;s.night=!s.night;enter('inn',1160,550)}],['稍後再來',()=>{}]]);break;
 case 'cat':case 'girl':{
  if(id==='cat')sound(s.cat?'purr':'meow');
  if(s.ending){
   if(id==='cat')talk('catAgain');
   else if(s.day<=s.finished)talk('wait');
   else talk(s.ending==='basket'?'againBasket':'againRoof',()=>{s.visited=true;paint();store();$('tip').textContent='小滿已報平安。此地的事暫告一段落。'});
   break
  }
  if(s[id]){talk(id==='cat'?'catAgain':both()?'talk':'girlFirst');break}
  const finished=()=>{s[id]=true;if(both())catTrip=performance.now();paint();store()};
  if(s[id==='cat'?'girl':'cat'])talk('both',finished);
  else talk(id==='cat'?'catFirst':'girlFirst',finished);
  break
 }
 case 'nest':{
  if(s.ending){talk(s.ending==='basket'?'carried':'dry');break}
  const choose=choice=>{s.ending=choice;s.finished=s.day;store();paint();sound('purr');talk(choice)};
  sound('meow');talk('found',null,[['墊好魚筐，接牠們走',()=>choose('basket')],['替牠們補好窯頂',()=>choose('roof')],['容我再瞧瞧',()=>{}]]);break
 }
 }
}
function sprite(id,x,y,size,flip=false,tilt=0){
 ctx.save();ctx.translate(x,y);
 ctx.beginPath();ctx.fillStyle='#170e1077';ctx.ellipse(0,-1,size*.23,size*.043,0,0,7);ctx.fill();
 ctx.rotate(tilt);ctx.scale(flip?-1:1,1);
 ctx.drawImage(images[id],-size/2,-size,size,size);ctx.restore()
}
function draw(t,moving){
 ctx.clearRect(0,0,1670,941);if(reduced)t=0;
 if(['kitchen','cellar'].includes(s.scene)){room(b,s.scene,s.night);roomDetail(b,s.scene,s.night,t)}
 if(s.scene==='town'){
  const movingCat=!beside()&&catTrip&&!reduced, u=movingCat?clamp((t-catTrip)/2700,0,1):beside()?0:1;
  const pace=u<1&&movingCat?Math.abs(Math.sin(t/91)):0;
  const x=1230-372*u+(pace?0:10*Math.sin(t/990)),y=493-198*u-pace*10+2*Math.sin(t/436);
  sprite('prop-cat',x,y,95,!!pace,.035*Math.sin(t/430)-.06*pace);
  for(let i=0;i<13;i++){
   ctx.strokeStyle='#ffebaa99';ctx.lineWidth=2;ctx.beginPath();
   const f=i*43,xx=77+f+10*Math.cos(t/900+f),yy=805+52*Math.sin(f);
   ctx.moveTo(xx,yy);ctx.lineTo(xx+15,yy+1.5*Math.sin(f+t/500));ctx.stroke()
  }
 }else if(s.scene==='kiln'&&s.ending!=='basket'){
  for(let i=0;i<3;i++)sprite('prop-cat',725+i*102,350+(i%2)*13,85,!!(i%2),.05*Math.sin(t/360+i));
 }else if(s.scene==='woods'){
  for(let j=0;j<15;j++){ctx.beginPath();ctx.fillStyle='rgba(255,242,165,'+(.38+.29*Math.sin(t/500+j))+')';
  ctx.arc(200+j*85+18*Math.sin(t/1800+j),375+110*Math.sin(t/1940+j*4),3.5,0,7);ctx.fill()}
 }else if(s.scene==='inn'){
  for(let i=0;i<3;i++){
   ctx.strokeStyle='#f7e5c377';ctx.lineWidth=4;const y=210-(i*30+t/32)%90;
   ctx.beginPath();ctx.moveTo(559,y);ctx.quadraticCurveTo(571,y-17,558,y-26);ctx.stroke()
  }
 }
 if(goal){ctx.beginPath();ctx.strokeStyle='#ffda84';ctx.lineWidth=4;ctx.ellipse(goal.x,goal.y,30,12,0,0,7);ctx.stroke()}
 const size=s.scene==='town'?148:200,frame=moving?Math.floor(t/132)%4:1;
 ctx.save();ctx.translate(s.x,s.y);ctx.scale(dir,1);ctx.fillStyle='#28171066';ctx.beginPath();ctx.ellipse(0,-3,size*.23,10,0,0,7);ctx.fill();
 ctx.drawImage(images.walk,frame*313.5,0,313.5,312,-size/2,-size+4,size,size+Math.sin(t/426)*1.8);ctx.restore();
 m.clearRect(0,0,334,176);m.save();m.translate(5,-3);m.scale(.193,.193);
 m.fillStyle='#89a69a77';m.beginPath();
 const path=s.scene==='town'?bounds:[[250,425,765],[1420,425,765]];
 for(const [x,y] of path)m.lineTo(x,y);for(const [x,,y] of [...path].reverse())m.lineTo(x,y);m.fill();
 for(const p of points){m.fillStyle=p.warm?'#ffb463':'#e6dbb8';m.fillRect(p.dest.x-14,p.dest.y-14,28,28)}
 m.fillStyle='#92f6f7';m.beginPath();m.arc(s.x,s.y,28,0,7);m.fill();m.restore()
}
function tick(t){
 const dt=Math.min(50,t-last); last=t;
 const k=(a,b)=>Number(keys.has(a)||keys.has(b)),vx=k('ArrowRight','d')-k('ArrowLeft','a'),vy=k('ArrowDown','s')-k('ArrowUp','w');
 if(vx||vy)goal=floor(s.x+vx*50,s.y+vy*50);
 if(goal){
  const dx=goal.x-s.x,dy=goal.y-s.y,d=Math.hypot(dx,dy);
  if(Math.abs(dx)>1)dir=Math.sign(dx);
  const speed=dt*(goal.id? .77:.47);
  if(d<=speed+1){const p=goal;goal=null;s.x=p.x;s.y=p.y;if(p.id)handle(p.id)}
  else{
   const p=floor(s.x+dx*speed/d,s.y+dy*speed/d);
   s.x=p.x;s.y=p.y;
   if(t-step>315){sound('step',.23);step=t}
  }
 }
 if(s.scene==='town'&&!s.night&&s.x>1330&&t-hammer>1770&&$('chat').hidden){strike();hammer=t}
 draw(t,!!goal);requestAnimationFrame(tick)
}
function run(){
 try{
  let q=JSON.parse(localStorage.getItem(key));
  if(q&&['town','inn','kiln','woods','upper','suite','cellar','kitchen'].includes(q.scene)&&Number.isFinite(q.x)&&Number.isFinite(q.y)&&
   ['','basket','roof'].includes(q.ending)&&Number.isSafeInteger(q.day)&&q.day>=1&&
   ['cat','girl','night','mute'].every(k=>typeof q[k]==='boolean')&&
   (!q.ending&&q.scene!=='kiln'||q.cat&&q.girl)){
    s=q;Object.assign(s,floor(s.x,s.y))
   }
 }catch{}
 w.onclick=e=>{
  wake();if(!$('chat').hidden)return;
  const r=w.getBoundingClientRect(),x=(e.clientX-r.left)*1670/r.width,y=(e.clientY-r.top)*941/r.height;
  const p=points.find(p=>Math.hypot(x-p.x,y-p.y-56)<82);
  if(p)go(p.dest,p.id);else go(floor(x,y))
 };
 document.addEventListener('keydown',e=>{
  if(atlas.open)return;
  if($('ask').open||e.target.tagName==='BUTTON'&&e.code==='Space')return;
  wake();
  if(!$('chat').hidden){if(!e.repeat&&['Space','Enter'].includes(e.code)&&e.target.tagName!=='BUTTON'){e.preventDefault();next?.()}return}
  if(['Space','KeyE'].includes(e.code)&&!e.repeat){
   e.preventDefault();
   const arr=points.map(p=>[Math.hypot(s.x-p.dest.x,s.y-p.dest.y),p]).sort((a,b)=>a[0]-b[0]);
   if(arr[0][0]<148)handle(arr[0][1].id);else $('status').textContent='再走近些';return
  }
  if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','a','s','d','w'].includes(e.key)){keys.add(e.key);e.preventDefault()}
 });
 document.addEventListener('keyup',e=>keys.delete(e.key));window.addEventListener('blur',()=>keys.clear());
 $('audio').onclick=e=>{wake();s.mute=!s.mute;Object.values(sounds).forEach(a=>a.pause());paint();store();e.target.blur();sound('page')};
 $('world').onclick=()=>{keys.clear();goal=null;showWorld(s.scene==='woods'?1:0,$('place').textContent,s.seenWoods||s.scene==='woods'?[0,1]:[0])};
 $('save').onclick=e=>{store();e.target.blur()};
 $('restart').onclick=()=>{$('ask').returnValue='';$('ask').showModal();keys.clear();goal=null};
 $('ask').onclose=()=>{if($('ask').returnValue==='yes'){s={...start(),mute:s.mute};next=goal=null;$('chat').hidden=true;$('tags').hidden=false;paint();store()}};
 paint();requestAnimationFrame(tick)
}
for (const name of ['door','step','meow','purr','page'])sounds[name]=new Audio(asset+'audio/'+name+'.mp3');
Promise.all(['town','woods','prop-cat','walk','p-smith','p-shen','p-girl','p-cat','p-inn'].map(name=>{
 const im=images[name]=new Image();im.src=asset+'art/'+name+'.webp';return im.decode()
})).then(run).catch(()=>{$('status').textContent='未讀到場景，請開啟完整單檔。'})
