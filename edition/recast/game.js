'use strict';
const $=id=>document.getElementById(id),cv=$('land'),ctx=cv.getContext('2d'),assets={},loaded={},keys=new Set();
const atlas=window.Expedition;
window.music=typeof Score==="undefined"?null:Score;
const campaign=!Court.enabled&&!atlas;
if(campaign){Object.assign(zones,RedPlaces.maps);Cavern.install();Inn.install()}
const inRed=()=>campaign&&Red.active(s.place);
const retelling=campaign&&new URLSearchParams(location.search).get('from')==='beginning';
const saveKey=retelling?'qingxi:recast:beginning:v12':Court.enabled?'qingxi:courtyard:v1':atlas?'qingxi:world:inspection1':campaign?'qingxi:recast:v12':'qingxi:lantern004:walk2',reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function fresh(){
 const st={place:atlas?'01-01':'town',x:285,y:199,dir:-1,seen:{},visits:{},bag:{},ending:'',mute:false};
 if(Court.enabled)Object.assign(st,{x:396,y:280});
 if(campaign)st.story=Journey.create();
 return st;
}
function valid(d){
 return d&&typeof d.place==='string'&&Object.hasOwn(zones,d.place)
   &&(d.view===undefined||Number.isFinite(d.view))&&(!d.ending||['basket','roof'].includes(d.ending))&&Number.isFinite(d.x)&&Number.isFinite(d.y)
   &&['seen','bag','visits'].every(k=>d[k]&&typeof d[k]==='object'&&!Array.isArray(d[k]))
   &&(campaign?Journey.validate(d.story)&&Red.validate(d):!d.story);
}
function read(){
 try{return {...fresh(),...Checkpoints.read(localStorage,saveKey,valid)}}catch{return fresh()}
}
let s=read(),z,illumination,nav,spots=[],path=[],target=null,locked=true,gate=null,actors=[],leaving=false,last=0,dialog=null,alertTimer,frameTime=0;
let cam=point(0,0),vw=VIEW,vh=VIEW*9/16,pixel=1;
const indoor=()=>!!z.indoor,scale=()=>vw/VIEW;
const getSpot=id=>spots.find(a=>a.id===id);
let warning=false;
function save(){
 try{if(Checkpoints.write(localStorage,saveKey,s,valid)){warning=false;return true}}catch{}
 if(!warning){warning=true;tell('足跡未能記下，離開前請先查看瀏覽器的儲存空間。',8000)}
 return false;
}
function leadQuest(){return inRed()?Red.target(): atlas||Court.enabled?null:Guide.destination(s,zones)}
function trackedCourse(){
 const q=leadQuest();
 if(inRed()||q||!campaign||!Chapter.follows())return q;
 const [place,id]=Journey.stops[s.story.phase];
 return {key:'main:'+s.story.phase,place,id};
}
function focusTask(){
 const q=leadQuest();
 if(q)return [q.step,q.hint];
 if(inRed()||Court.enabled)return [null,''];
 if(campaign&&Chapter.follows())return Journey.task(s,zones);
 if(campaign&&!s.story.tracking)return [null,''];
 const [id,hint]=task(s);
 if(campaign&&s.story.clock===3&&s.place==='town'&&id&&!getSpot(id))
   return ['inn','夜深了，回客棧歇到明早'];
 return [id,hint];
}
function load(name){
 if(campaign&&name==='grotto')return assets.grotto||Cavern.load();
 if(campaign&&Red.active(name))return assets[name]||RedPlaces.scene(name).then(img=>assets[name]=img);
 if(Court.enabled&&name==='town')return assets.town||Court.load();
 if(atlas&&atlas.data[name])return atlas.scene(name,assets);
 if(!loaded[name])loaded[name]=new Promise((resolve,reject)=>{
  const a=new Image();a.onload=()=>{assets[name]=a;resolve(a)};a.onerror=()=>{delete loaded[name];reject(Error(name))};
  a.src='art/'+name+(/^(p-|walk|prop-cat)/.test(name)?'.webp':'.png');
 });return loaded[name];
}
function resize(){
 const w=Math.round(Math.min(2368,cv.clientWidth*Math.min(2,devicePixelRatio)));
 cv.width=w;cv.height=Math.round(w*9/16);pixel=w/vw;
}
const icon=(id,d)=>$(id).innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+d+'"/></svg>';
icon('book','M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21M6 8V15M16 8V15');
icon('atlas','M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M8 16L10 10L16 8L14 14Z');
icon('help','M4 12a8 8 0 1 1 16 0a8 8 0 1 1 -16 0M10 9Q10 6 13 7Q16 8 13 11L12 13M12 16v.4');
function volume(){sound.mute(s.mute);window.music?.refresh();icon('mute','M3 9H7L12 5V19L7 15H3Z'+(s.mute?'M16 10L21 15M21 10L16 15':'M16 8Q20 12 16 16M19 5Q25 12 19 19'))}
// One reading surface for room arrivals, observations, loot and quest results.
// A new action may replace the text. Only short travel cues expire on their own.
let reading=null;
function advanceReading(){
 if(!reading||reading.next>=reading.pages.length)return tell('');
 const r=reading;
 r.line.textContent=r.pages[r.next++];
 r.more.textContent=r.next<r.pages.length?'繼續 ﹀':'收起 ﹀';
}
function tell(text,ms=4400,title=''){
 reading=null;
 clearTimeout(alertTimer);
 const box=$('bubble');
 box.replaceChildren();box.hidden=!text;box.classList.toggle('reading',!!text);
 if(!text)return;
 const cap=document.createElement('b'),line=document.createElement('span'),more=document.createElement('small');
 if(title){cap.textContent=title;box.append(cap)}
 box.append(line);
 const pages=Array.isArray(text)?text:[text];
 if(ms>2400||pages.length>1){
  box.append(more);reading={pages,next:0,line,more};advanceReading();
 }else{
  line.textContent=text;alertTimer=setTimeout(()=>tell(''),ms);
 }
 box.setAttribute('role','button');box.tabIndex=0;

}
function readDetail(title,text){tell(text,4400,title)}
$('bubble').onclick=advanceReading;
const gait=Gait.start();
let leg=null,shiftDown=false;
function halt(stop=true){leg=null;if(stop)Gait.stop(gait);press=null;path=[];keys.clear();target=null}
function focusPoint(p){return point(clamp(p.x-vw*.5,0,W-vw),clamp(p.y-vh*.59,0,(z.height||H)-vh))}

function setMarks(){
 $('marks').replaceChildren();
 for(const a of spots){
  if(a.ambient)continue;
  const btn=document.createElement('button'),text=document.createElement('b');
  btn.append(text);text.textContent=a.label;
  btn.dataset.id=a.id;setCue(btn,a);btn.onclick=()=>go(a);
  btn.className='spot scenery '+a.kind;
  a.btn=btn;$('marks').append(btn);
 }
 update();
}
function update(){
 if(atlas){atlas.update(s,spots);save();return}
 const [id,hint]=focusTask();$('hint').textContent=hint;
 $('goalTitle').textContent=leadQuest()?.title||(campaign?Chapter.title():'糯米今天睡誰家');
 $('quest').hidden=!!gate||!id;
 if(inRed())Red.refresh();else Trails.refresh();
 if(campaign){Thread.marker();Gear.hud()}
 if($('depart')){
   const forward=inRed()&&Thread.canSail(s.red)&&!Port.has(s.place);
   const epilogue=inRed()&&Port.has(s.place)&&s.red.port===6;
   $('depart').hidden=!campaign||!Journey.cleared(s.story)||inRed()&&!forward&&!epilogue||!!gate;
   $('depart').textContent=!inRed()&&s.red?.away?'返回'+zones[s.red.away.place].name+' ›':epilogue?'第三章 · 行程小結 ›':forward?'第三章 · 往湖港 ›':'第二章 · 往山驛 ›';
   for(const id of ['journey','practice'])$(id).hidden=!!gate||campaign||Court.enabled||!!atlas;
 }
 if(campaign)document.querySelector('.seal').innerHTML=inRed()?Port.has(s.place)?'湖<br>港':'紅<br>燭':'青<br>溪';
 for(const a of spots){
  if(a.ambient)continue;
  a.btn.classList.toggle('goal',id===a.id);
  if(a.prop==='box'&&s.seen[a.id])a.btn.firstChild.textContent='空匣';
  if(a.kind==='chest')a.btn.firstChild.textContent=s.seen[a.id]?'已開箱':a.label;
 }
 save();
}
function makeSpots(){
 spots=z.spots.map(([id,label,x,y,tx,ty,kind,to])=>({id,label,x,y,kind,to,dest:nav.snap(point(tx,ty))}));
 if(inRed())spots=RedPlaces.populate(spots,nav);
 else if(!atlas&&!Court.active()){
   if(s.place==='grotto')Cavern.populate();
   else {spots=District.populate(s,spots,nav);Goods.add(spots,s,nav)}
   if(campaign)Chapter.setup();
 }
 actors=spots.filter(a=>a.kind==='npc'||a.kind==='cat');
 Street.settle(actors);
 if(s.place==='town'&&getSpot('girl')&&s.seen.cat&&s.seen.girl&&!s.ending)lead(false);
 setMarks();
}
function lead(animate){
 for(const [id,x,y,tx,ty] of [['cat',729,106,714,118],['girl',682,134,688,150]]){
  const a=getSpot(id);
  a.leads=true;a.track=[];if(animate)a.track=nav.route(a,point(x,y));else Object.assign(a,{x,y});
  a.dest=nav.snap(point(tx,ty));
 }
}
async function enter(place,at,hello=true){
 halt();locked=true;gate=null;tell('');
 const previous=s.place,next=zones[place];$('veil').textContent=next.name;$('veil').classList.remove('ready');
 try{await load(place)}catch{
   const retry=document.createElement('button');
   retry.type='button';retry.className='choice';retry.style.pointerEvents='auto';
   retry.textContent=next.name+'未能載入，點此重試';
   retry.onclick=()=>{retry.disabled=true;enter(place,at,hello)};
   $('veil').replaceChildren(retry);return;
 }
 s.place=place; z=next;if(campaign)Wild.reset();illumination=atlas?SceneLight.get(place,atlas.data[place]):SceneLight.get(place,{art:place,title:inRed()||place==='grotto'?next.name:place});nav=ground(z.paths,z.rooms,z.mask);vw=indoor()||Court.active()?W:outdoorWidth();vh=vw*9/16;
 Object.assign(s,nav.snap(at));cam=focusPoint(s);
 $('place').textContent=z.name;$('area').textContent='春汛 · 午時';$('mapBox').hidden=indoor()||Court.active();
 const seen=s.visits[place];s.visits[place]=true;
 resize();makeSpots();sound.scene(atlas||inRed()?illumination.zone:place);window.music?.scene(place);if(hello)sound.play(WaySound.cross(previous,place));
 locked=false;leaving=true;last=0;paint(0,false);$('veil').classList.add('ready');
 const repeat=place==='upper'&&s.seen.paper?'長風輕輕帶上房門，木梯下傳來一聲吆喝。':place==='suite'&&s.seen.bed?'床褥還留著那個小窩。':null;
 if(atlas)atlas.arrive(place);
 if(inRed())tell(seen?z.name:z.intro,seen?1600:4800);
 else if(campaign)Chapter.arrive();
 else if(hello||!seen)tell(repeat||(!seen?z.intro:z.name),!seen?5500:2400);
}
function follow(q){
 if(!q||gate||busy())return;
 const step=s.place===q.place?q.id:Guide.first(zones,s.place,q.place);
 const a=getSpot(step);
 if(!a)return tell('此時不見人影，且回客棧問問。');
 go(a);
 if(target===a&&s.place!==q.place)leg=q;
}
function go(a){
 if(busy()||gate||!a)return;
 halt(false);
 if(actors.includes(a)&&!atlas){
  if(a.leads&&a.track.length)return go(getSpot('nest'));
  a.pause=2.6;a.dest=Street.beside(a);
 }
 path=nav.route(s,a.dest);target=a;
 if(!path.length){halt();tell('此處走不通。');return}
 tell(distance(s,a.dest)>vw*.6?'前往'+a.label+'　·　點地可改道':'',1500);
}
function busy(){return locked||!!dialog||!$('panel').hidden||(typeof Chapter!=='undefined'&&Chapter.overlay())}
function closeUp(a,name,info,extra){
 halt();clearHover();gate={a,name,info};$('place').textContent=info[0];$('mapBox').hidden=true;
 $('quest').hidden=true;if(campaign){Thread.marker();Gear.hud()}if($('depart'))$('depart').hidden=true;Trails.refresh();$('marks').replaceChildren();sound.play(WaySound.threshold(a.id));
 const btn=document.createElement('button');btn.className='spot goal';btn.dataset.id='observe';btn.style.left=info[2]+'%';btn.style.top=info[3]+'%';
 const b=document.createElement('b');b.textContent=info[1];btn.append(b);btn.onclick=extra||(()=>{s.seen[a.id]=true;save();readDetail(info[1],info[4]);sound.play('page')});
 const back=document.createElement('button');back.className='spot';back.style='left:10%;top:87%';back.dataset.id='leave';back.innerHTML='<b>沿原路出去</b>';back.onclick=leave;
 if(!extra)btn.classList.add('detail');
 if(a.id==='ferryman'){
   btn.style.cssText='left:35%;top:47%;width:12cqw;height:10cqw';
   btn.classList.remove('goal');
 }
 $('marks').append(btn,back);
 for(const [label,x,y,first] of Rooms.extra(a.id)){
  const spot=document.createElement('button'),title=document.createElement('b');
  title.textContent=label;spot.append(title);spot.className='spot detail';
  spot.style.left=x+'%';spot.style.top=y+'%';
  const key=a.id+'-'+x;spot.dataset.id=key;
  if(key==='mill-17'&&s.seen.wheel==='asked'){
    btn.classList.remove('goal');spot.classList.add('goal');
  }
  spot.onclick=()=>{
    const heard=key==='mill-17'&&s.seen.wheel==='asked';
    if(heard){s.seen.wheel='heard';s.guide='wheel';back.classList.add('goal');spot.classList.remove('goal')}
    const waiting=key==='mill-17'&&s.seen.wheel==='heard';
    readDetail(label,waiting?'頭七下輕，第八下格外響。水車轉得好好的，回老碼頭告訴宋聽潮吧。':first);
    s.seen[key]=true;save();if(key==='mill-17')sound.wheel();else sound.play('page');
  };
  $('marks').append(spot);
 }
 tell('推門進了'+info[0]+'。',2000);
}
function leave(){if(!gate)return;sound.stopWheel();const cue=WaySound.threshold(gate.a.id);gate=null;$('place').textContent=z.name;$('mapBox').hidden=indoor()||Court.active();$('quest').hidden=false;makeSpots();tell('');sound.play(cue)}
function kiln(a){
 if(s.ending)return tell(s.ending==='basket'?'草窩空了，只剩一根白鬍鬚。':'屋簷往下滴著水，草窩裡倒是一片乾爽。');
 if(!(s.seen.girl&&s.seen.cat))return tell('門裡窸窸窣窣，一走近便沒了聲。鐵舖那頭有人輕聲喚貓。');
 const finish=ending=>{
  s.ending=ending;update();
  speak(ending==='basket'?['長風把舊衫墊進魚筐，糯米搶先跳了進去。','小滿|你下來！你有腳，跟著我回家！']:['長風換了兩片破瓦，小滿端起水瓢往上潑。','長風|成了。窯裡乾得很，全漏我脖子裡了。'],null,()=>{leave();tell('小滿抱著糯米，先一步跑回鐵舖去了。',3800)});
 };
 closeUp(a,'kiln',['柴垛冷窯','俯身看草窩',66,52],()=>{
  sound.play('meow');s.seen.nest=true;save();
  speak(['窯頂滴下水來。三隻小貓齊齊打了個顫。','小滿|糯米，原來你每天省下半條魚，給牠們吃呀。','小滿|再下雨，牠們可往哪兒躲？'],[['墊好魚筐，接牠們走',()=>finish('basket')],['找兩片好瓦，補上窯頂',()=>finish('roof')],['再瞧一會兒',()=>tell('糯米往乾處挪了挪，把位子讓給最小的那隻。')]]);
 });
}
function speak(lines,choices=null,done=null){
 halt();tell('');dialog={lines,choices,done};Stage.begin(dialog);window.music?.dialogue(true);$('talk').hidden=false;$('marks').hidden=true;$('hud').hidden=true;next();
}
function finishLine(fn){
 dialog=null;Stage.hide();window.music?.dialogue(false);$('talk').hidden=true;$('marks').hidden=false;$('hud').hidden=false;
 if(fn)fn();
}
function next(){
 if(!dialog)return;
 const d=dialog;
 if(!d.lines.length){if(!d.choices)finishLine(d.done);return}
 const line=d.lines.shift(),a=Array.isArray(line)?line:line.split('|'),name=a.length>1?a[0]:'';
 if(a[2])Chapter.effect(a[2]);
 const id={'阿禾':'ahe','阿豆':'boy','白夜':'king','白狼':'king','糯米':'kitten','長風':'shen','小滿':'girl','陸鐵匠':'smith','周掌櫃':'inn','段篙':'boat','攔轎姑娘':'zi','唐紫鈴':'zi','紫鈴':'zi','蘇晚晴':'su','晚晴':'su','女大夫':'su'}[name];
 const face=$('face');
 face.hidden=!id;face.alt=id?name:'';
 if(id)face.src=id==='kitten'?'art/kitten.webp':'art/p-'+id+'.webp';
 else face.removeAttribute('src');
 Stage.line(d,name);$('speaker').textContent=name;$('words').textContent=a[1]??a[0];
 $('more').textContent=d.lines.length?'繼續 ﹀':d.choices?'':'收起 ﹀';
 $('answers').replaceChildren();
 if(!d.lines.length&&d.choices)for(const [label,fn] of d.choices){
  const b=document.createElement('button');b.textContent=label;b.onclick=()=>finishLine(fn);$('answers').append(b);
 }
}
async function act(a){
 const onwards=leg;
 const arrive=async (to,at)=>{
   await enter(to,at);
   if(onwards&&s.place===to){
     if(onwards.key==='bout')follow(onwards);
     else if(trackedCourse()?.key===onwards.key)follow(trackedCourse());
   }
 };
 if(atlas)return atlas.act(a);
 halt();tell('');
 if(inRed()){
   if(a.kind!=='door')return Red.act(a);
   const back=zones[a.to].spots.find(b=>b[7]===s.place);
   return arrive(a.to,point(back[4],back[5]));
 }
 if(a.kind==='exit'){
  const back=zones[a.to].spots.find(b=>b[7]===s.place);
  const p=ground(zones[a.to].paths,zones[a.to].rooms);
  const r=p.route(point(back[4],back[5]),point(418,230));
  const begin=point(back[4],back[5]),end=r[0],f=Math.min(1,24/(distance(begin,end)||1));
  return arrive(a.to,point(begin.x+(end.x-begin.x)*f,begin.y+(end.y-begin.y)*f));
 }
 if(Court.active()&&Court.act(a))return;
 if(['girl','cat'].includes(a.id)&&!s.reported)s.guide='home';
 if(campaign&&Chapter.act(a))return;
 if(s.place==='grotto')return Cavern.examine(a);
 if(a.prop)return Goods.take(a);
 if(a.kind==='cache')return GuestRoom.inspect(a);
 if(a.id==='nest'||a.kind==='gate'){
  const name=a.id==='nest'?'kiln':a.to<4?'gates1':'gates2';
  locked=true;
  try{await load(name);a.id==='nest'?kiln(a):closeUp(a,name,thresholds[a.to])}catch{tell('門後景物未能載入。')}finally{locked=false}
  return;
 }
 if(a.kind==='door')return arrive(a.to,Inn.enterAt(a));
 if(a.id==='girl'&&s.ending&&!s.reported)return speak(Homecoming.report(s),null,()=>{
  s.reported=true;
  if(campaign){s.story.lights[4]=s.ending;s.story.browsing=true;s.story.pack.potions++;s.bag.driedFish='魚乾';s.story.tracking=false}
  update();sound.play('jade');tell('百家燈 · 糯米今天睡誰家　已燃燈');
 });
 if(!campaign||s.story.rescueDay){
   if(a.id==='girl'&&s.reported&&s.bag.deskBox){
     delete s.bag.deskBox;s.bag.candy='桂花糖一顆';update();
     return speak(['小滿|我就知道你會找到的。說好的，咱們一人一顆。','小滿剝開糖紙，把大些的那顆悄悄換到長風手裡。']);
   }
   if(a.id==='cat'&&s.reported&&s.bag.cabinet){
     delete s.bag.cabinet;s.seen.toy=true;update();sound.play('purr');
     return speak(['糯米一爪按住布老鼠，往長風靴邊推了推。','長風|還得我陪你玩呀？']);
   }
   if(a.n===35)return MillWatch.talk(s,{speak,update});
   if(Trades.interact(a,s,{speak,tell,update})||Goods.visit(a))return;
 }
 if(District.speakTo(a,s,speak,update))return;
 if(Camellia.interact(a.id,s,{tell,speak,update}))return;
 if(Errands.interact(a.id,s,{tell,speak,update}))return;
 if((a.id==='notice'||a.id==='cloth')&&!s.seen.returned)s.guide='cloth';
 if(a.id==='cedar'&&!s.seen.answered)s.guide='tea';
 const again=!!s.seen[a.id];if(!again&&a.kind==='chest')a.opened=performance.now();s.seen[a.id]=true;
 const lines=inspect(a.id,s,again);
 update();
 if(['npc','cat'].includes(a.kind)||lines.some(line=>line.includes('|')))speak(lines,null,()=>{
  if(!s.ending&&!again&&['girl','cat'].includes(a.id)&&s.seen.cat&&s.seen.girl)lead(true);
 });else{if(!finds[a.id])sound.play('page');tell(lines,6000)}
}

function process(p,r,amount){
  const budget=amount;
  while(r.length){
    if(nav.passage(p,r[0])){
      const sill=r.shift();p.x=sill.x;p.y=sill.y;
      continue;
    }
    const q=r[0],len=distance(p,q),prop=Math.min(1,amount/(len||1e-6));
    if(Math.abs(q.x-p.x)>Math.max(.3,len*.16))p.dir=Math.sign(q.x-p.x);
    p.x+=(q.x-p.x)*prop;p.y+=(q.y-p.y)*prop;
    if(amount<len)return budget;
    r.shift();amount-=len;
  }
  return budget-amount;
}
function move(dt,t){
 let dx=+keys.has('right')-keys.has('left'),dy=+keys.has('down')-keys.has('up');
 const old=point(s.x,s.y),run=shiftDown,base=(Court.active()?100:indoor()?SPEED*actorHeight(s)/38:SPEED)*Gait.pace(s.pace);
 let moved=0;
 if(!busy()&&!gate){
  if(!atlas&&!Court.active())for(const a of actors)Street.move(a,dt);
  if(dx||dy){path=[];target=null;leg=null}
  if(path.length){
    while(path.length>1&&distance(s,path[0])<.00001)path.shift();
    const q=path[0],left=path.length===1?distance(s,q):Infinity;
    const stride=Gait.drive(gait,dt,base,run,q.x-s.x,q.y-s.y,left);
    moved=process(s,path,stride);
    if(!path.length){
     gait.speed=0;
     save();
     if(target){
       if(actors.includes(target)){
         s.dir=Math.sign(target.x-s.x)||s.dir;
         target.dir=-s.dir;
       }
       act(target);
     }
    }
  }
  else if(dx||dy||gait.speed>0){
    const stride=Gait.drive(gait,dt,base,run,dx,dy);
    Object.assign(s,nav.walk(s,gait.dx*stride,gait.dy*stride));
    if(dx)s.dir=dx;
    moved=Math.min(stride,distance(s,old));
    if(!moved&&stride)gait.speed=0;
  }
  if(campaign&&!inRed()&&!busy()&&!gate)Chapter.tick(dt);
  if(!busy()&&!gate){
   const e=spots.find(a=>a.kind==='exit'&&distance(a.dest,s)<9);
   if(!e)leaving=false;
   if(e&&!leaving&&!target&&!path.length){leaving=true;act(e)}
  }
 }
 const goal=focusPoint(s),a=reduce?1:1-Math.exp(-dt*8.5);
 cam.x+=(goal.x-cam.x)*a;cam.y+=(goal.y-cam.y)*a;
 const moving=moved>.001&&!busy()&&!gate;
 if(moving){
   if(campaign)Wild.step(s,moved);
   s.bearing=Math.atan2(s.y-old.y,s.x-old.x);
   const before=gait.travel;
   // Keep signed steering intact. Only the shoe offset uses horizontal distance.
   gait.footX=Math.min(1,Math.abs(s.x-old.x)/moved);
   Gait.advance(gait,moved,actorHeight(s),run&&!assets.boots,foot=>sound.step(Gait.surface(illumination.zone,indoor()),run,foot),assets.boots?Boots.ratio:.34);
   if((!path.length&&!keys.size)||Math.floor(before/base)!==Math.floor(gait.travel/base))save();
 }
 sound.forge(s.place!=='town'||gate||busy()?999:distance(s,point(677,278)));
 return moving;
}
function actorHeight(p){
 const base=inRed()?(s.place==='village'?40:s.place==='post'?66:s.place==='pier'?51:indoor()?100:75):s.place==='grotto'?77:Court.active()?84:indoor()?(z.body||113):38;
 const depth=indoor()?1+(p.y-300)*.00024:1+(p.y-235)*.00018;
 return base*depth*(p.kind==='cat'?.29:p.id==='girl'||p.n===1||p.n===30||p.n===85||p.n===94?.70:p.n===58?.76:1);
}
function sprite(p,t,moving){
 const hero=p===s,cat=p.kind==='cat',h=actorHeight(p);
 if(p.n===14||p.n===45){
   const walking=p.walking&&!busy()&&!reduce;
   const pose=assets[p.id+(walking?'-walk':'-stand')];
   if(pose){
     const step=walking?Boots.pose(p.motion.steps,p.n):{i:0,offset:0};
     return Figures(ctx,pose,'resident',step.i,p.x,p.y,h*(p.n===14?405/385:413/392),p.dir||1,illumination,0,0,step.offset);
   }
 }
 if(p.n==='partner'||p.n==='bellGirl'||p.n==='doctor'){
   const pose=assets[p.n==='doctor'?'su':'zi'];
   if(pose)return Figures(ctx,pose,'companion',0,p.x,p.y,h,s.x>=p.x?-1:1,illumination);
 }
 if(p.n===58&&inRed())return Kui.draw(p,h);
 if(hero&&moving&&assets.boots){
   const step=Boots.pose(gait.steps);
   Figures(ctx,assets.boots,'boots',step.i,p.x,p.y,h*488/472,p.dir,illumination,0,0,step.offset*(gait.footX??1));
   return;
 }
 if(!hero&&!cat&&!atlas&&!Court.active()){
   const row=Bearing.walkRow(p);
   if(p.walking&&row!=null&&!busy()){
     const frame=Math.round(p.motion.steps*2)%4;
     return Figures(ctx,assets['daily-stride'],'dailyWalk',row*4+frame,p.x,p.y,h,p.dir||1,illumination);
   }
   const [sheet,i,face]=Bearing.pose(p);
   const rise=reduce?0:h*.004*Math.sin(t/620+p.x);
   return Figures(ctx,assets['daily-'+sheet],'daily',i,p.x,p.y,h,face,illumination,rise);
 }
 const kind=hero?'hero':cat?'cat':'villager';
 const phase=hero?moving?Gait.frame(gait):0:cat?p.walking?Gait.frame(p.motion):0:p.to;
 const group=Array.isArray(phase)?phase[0]:-1;
 const img=hero?assets.hero2:cat?assets.nuomi:group>=0?assets['folk'+group]:assets.cast2;
 const active=hero?moving:p.walking&&!busy(), cycle=hero?gait.steps*Math.PI:p.phase||0;
 const lift=reduce?0:h*(active?.023*Math.abs(Math.sin(cycle)):.006*Math.sin(t/540+p.x));
 const dir=(p.dir||1)*(p.id==='girl'||p.id==='smith'?-1:1);
 Figures(ctx,img,kind,Array.isArray(phase)?phase[1]:phase,p.x,p.y,h,dir,illumination,lift,active&&!reduce?cycle:0,0,p.dir||1);
}
function ambience(t){
 if(reduce)return;
 if(atlas)return SeasonFX.draw(ctx,t,s.place,atlas.data[s.place],illumination.zone,W,H);
 Wind.draw(ctx,t,s.place,assets[s.place]);
}
function paint(t,moving){
 const c=ctx;c.setTransform(pixel,0,0,pixel,0,0);
 if(gate){
  const img=assets[gate.name],i=gate.a.to%4,u=img.width/2,v=img.height/2;
  if(gate.name==='kiln')c.drawImage(img,0,0,vw,vh);
  else c.drawImage(img,i%2*u+2,Math.floor(i/2)*v+2,u-4,v-4,0,0,vw,vh);
  return;
 }
 c.translate(-cam.x,-cam.y);
 const img=inRed()&&s.place==='paper'&&s.red.phase===4?assets.paperWind:assets[s.place];
 c.imageSmoothingQuality='high';c.drawImage(img,0,0,W,z.height||H);
 if(z.crossing)paintCrossing(c);
 if(inRed())RedPlaces.draw(c,t);else if(s.place==='grotto')Cavern.draw(c,t);else if(!atlas&&!Court.active()){Street.props(c,t);Goods.draw(c);if(campaign)Chapter.draw(c,t)}
 if(!Court.active())ambience(t);
 landing(c,t);
 // Only real foreground layers belong over actors. Never repaint a piece
 // of the flattened background through someone standing on a path.
 const cast=[...actors,s].sort((a,b)=>a.y-b.y);
 if(Court.active())Court.tree(c);
 if(campaign&&!inRed())Chapter.light(c);
 for(const a of cast)sprite(a,t,moving);
 if(z.foreground)paintOverhang(ctx);
 if(inRed())Painted.paint(c,t,true);
 marks();
 if(!indoor()&&(!t||t-frameTime>75)){drawMap($('mini').getContext('2d'));frameTime=t}
}
function tick(t){
 if(!locked&&z){
  const dt=last?clamp((t-last)/1000,0,.25):0;last=t;
  const steps=Math.max(1,Math.ceil(dt/.03));
  let moving=false;
  for(let i=0;i<steps&&!locked;i++)moving=move(dt/steps,t)||moving;
  if(!locked)paint(t,moving);
 }
 requestAnimationFrame(tick);
}
function pick(ev){
 const rect=ev.currentTarget.getBoundingClientRect();
 return point((ev.clientX-rect.left)/rect.width,(ev.clientY-rect.top)/rect.height);
}
controls();
function closePanel(){if(typeof Chapter!=='undefined'&&Chapter.overlay())return; $('panel').classList.remove('characterSheet');$('panel').hidden=true;$('shade').hidden=true }
function panel(mode){
 if(dialog||locked)return;
 if(!$('panel').hidden){closePanel();return}
 halt();tell('');$('shade').hidden=false;$('panel').hidden=false;
 const inside=$('inside');inside.replaceChildren();
 if(mode==='echo')return;
 if(mode==='character')return Gear.render(inside);
 if(!inRed()&&['lights','nearby','allJobs'].includes(mode)){
   $('panel').querySelector('h2').textContent=mode==='lights'?'百家燈 · 青溪':mode==='allJobs'?'青溪 · 各地託付':z.name+' · 支線';
   return Trails.render(mode,inside);
 }
 $('panel').querySelector('h2').textContent=({map:z.name+' · 輿圖',book:'行囊與見聞',help:'遊歷青溪'})[mode];
 const text=t=>{const a=document.createElement('p');a.textContent=t;inside.append(a)};
 const button=(t,fn)=>{const b=document.createElement('button');b.className='choice';b.textContent=t;b.onclick=fn;inside.append(b)};
 if(inRed()&&['book','lights','nearby','allJobs'].includes(mode))return Red.render(mode,inside,text,button);
 if(atlas&&mode!=='map'){atlas.menu(mode,inside,text,button);return}
 if(mode==='map'){
  if(gate){text('先沿原路出門，再察看四下路徑。');return}
  const map=document.createElement('canvas');map.width=1672;map.height=941;
  bindMap(map);inside.append(map);drawMap(map.getContext('2d'),true);
  text('箭頭是你所朝的方向。點選路面，長風便會走過去。');
 }else if(mode==='book'){
  if(!Court.enabled&&!gate)button('存檔與讀取',openLedger);
  if(!Court.enabled&&!gate&&Guide.leads(s).length){
   for(const q of Guide.leads(s))button(q.title+'　'+q.hint,()=>{
     s.guide=q.key;update();closePanel();follow(q);
   });
   if(!campaign)button('回看糯米的事',()=>{s.guide='home';update();closePanel()});
  }
  if(campaign){FieldCombat.journal(text,button);Chapter.journal(text,button)}
  if(!campaign||s.story.rescueDay)text('糯米今天睡誰家 · '+(s.ending?(s.ending==='roof'?'補好窯頂':'魚筐安家')+'　'+task(s)[1]:task(s)[1]));
  if(s.seen.wheel==='done')text('水車第八聲　米船靠了岸，宋聽潮接到了爹。');
  Trades.journal(s).forEach(text);
  for(const id of Object.keys(s.bag))if(Goods.hints[id])text(Goods.hints[id]);
  Errands.journal(s).forEach(text);
  if(Camellia.note(s))text(Camellia.note(s));
  if(s.seen.notice||s.seen.cloth)text('雙燕藍帕　'+(s.seen.returned?'帕子已物歸原主。':s.seen.notice?'到市集後巷，把藍帕掛回晾衣繩。':'帕上繡了雙燕。到市集東頭看看可有人尋它。'));
  text(Object.entries(notes).filter(([id])=>s.seen[id]).map(([,t])=>t).join('')||(campaign?'':'周掌櫃說，東房多了一位小客人。'));
  text('隨身　'+(Object.values(s.bag).join('、')||'一襲輕衫，兩袖清風'));
  text('足跡　'+Object.keys(s.visits).filter(k=>zones[k]).map(k=>zones[k].name).join('、'));
  button('繼續走走',closePanel);
 }else{
  text('點地行走，或用方向鍵、WASD 移動。按住 Shift 可再加快腳步。用滾輪或加減鍵調遠近，按 0 還原。指尖所指可交談、入屋或察看，也可走近按 E。');
  text('按 M 看輿圖，按 J 翻行囊，按 Esc 退出近景。左上角的燈題可帶路。足跡會留在這個瀏覽器。');
  const speeds=['徐行','快步','疾行'];
  const caption=()=> '腳程 · '+speeds[Gait.paceIndex(s.pace)]+'　（點此更換）';
  button(caption(),ev=>{
   s.pace=(Gait.paceIndex(s.pace)+1)%speeds.length;save();
   ev.currentTarget.textContent=caption();
  });
  if(window.music){
   const label=()=>s.noMusic?'開啟配樂':'關閉配樂　·　'+Score.title;
   button(label(),e=>{s.noMusic=!s.noMusic;Score.refresh();e.currentTarget.textContent=label();save()});
   const credits=document.createElement('a');
   credits.href='sound/CREDITS.md';credits.target='_blank';credits.rel='noopener';credits.className='choice';
   credits.textContent='曲目與音效出處';inside.append(credits);
  }
  if(campaign)button(retelling?'回到原有旅程':'另冊從第一章讀起 · 保留原存檔',()=>location.search=retelling?'?story=1':'?story=1&from=beginning');
  button('試劍 · 霧狼',()=>{closePanel();spar()});
  button(campaign?'另看糯米篇':'從客棧讀起 · 第一章',()=>location.search=campaign?'?lantern=4':'?story=1');
  button('重走這一段',()=>{inside.replaceChildren();text('要清除這一段的足跡，從頭走起嗎？');button('重走',()=>{s=fresh();volume();closePanel();enter('town',s)});button('留著',closePanel)});button('知道了',closePanel);
 }
}
for(const id of ['lights','nearby'])if($(id))$(id).onclick=()=>panel(id);
if(campaign){
 $('depart').onclick=Thread.travel;
 $('thread').onclick=Thread.followStory;
}
function spar(){
 if(busy()||gate||atlas||Court.enabled)return;
 Chapter.match({phase:'guard',pack:Duel.base(),practice:true},won=>tell(won?'試劍得勝，行囊如舊。':'收劍歇息。'));
}
if($('journey')){
 $('journey').onclick=()=>{if(!busy()&&!gate)location.search='?story=1'};
 $('practice').onclick=spar;
}
$('advance').onclick=next;$('quest').onclick=()=>{
 const q=trackedCourse();
 if(q)return follow(q);
 go(getSpot(atlas?'detail':focusTask()[0]));
};
bindMap($('mini'));$('shade').onclick=$('close').onclick=closePanel;
$('atlas').onclick=()=>panel('map');$('book').onclick=()=>panel('book');$('help').onclick=()=>panel('help');
$('mute').onclick=()=>{s.mute=!s.mute;volume();save();tell(s.mute?'已靜音':'已開啟音效',1200)};
window.addEventListener('pointerdown',()=>sound.enable(),{capture:true});
window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{last=0});
window.addEventListener('blur',()=>{shiftDown=false;keys.clear();save()});window.addEventListener('resize',resize);
const bindings={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down'};

window.addEventListener('keydown',e=>{
 sound.enable();if(locked)return;
 if(typeof Chapter!=='undefined'&&Chapter.overlay()){
   if(e.code==='Escape')Chapter.escape();
   if(e.repeat)e.preventDefault();
   return;
 }
 if($('bubble').classList.contains('reading')&&['Space','Enter','KeyE'].includes(e.code)){
   e.preventDefault();if(!e.repeat)advanceReading();return;
 }
 if(!$('panel').hidden&&e.code==='KeyE')return;
 if(e.code==='Escape'){if(dialog){if(dialog.choices&&dialog.lines.length===0)finishLine();else next()}else if(!$('panel').hidden)closePanel();else if(gate)leave();else halt();return}
 if(e.key==='Shift')shiftDown=true;
 if(!busy()&&!gate&&['Minus','Equal','Digit0'].includes(e.code)&&!e.ctrlKey&&!e.metaKey){
   if(e.code==='Digit0'){delete s.view;zoom(0,true)}else zoom(e.code==='Minus'?40:-40);
   return;
 }
 if(['Enter','Space'].includes(e.code)&&e.target.matches('button:focus-visible'))return;
 if(['Enter','Space','KeyE'].includes(e.code)){
  e.preventDefault();if(e.repeat)return;
  if(dialog)next();
  else if(gate)$('marks').firstChild.click();
  else if(!busy()){
    const near=spots.filter(a=>!a.ambient).sort((a,b)=>distance(actors.includes(a)?a:a.dest,s)-distance(actors.includes(b)?b:b.dest,s))[0];
    if(distance(actors.includes(near)?near:near.dest,s)<42*scale())go(near);else tell('再走近些。',1400);
  }
  return;
 }
 if(e.code==='KeyI'&&campaign&&!gate&&!e.repeat){panel('character');return}
 if(e.code==='KeyM'||e.code==='KeyJ'){if(!e.repeat)panel(e.code==='KeyM'?'map':'book');return}
 if(!busy()&&!gate&&bindings[e.code]){e.preventDefault();tell('');keys.add(bindings[e.code])}
});
window.addEventListener('keyup',e=>{if(e.key==='Shift')shiftDown=e.shiftKey;keys.delete(bindings[e.code]);save()});
if(atlas)atlas.boot(s);
volume();resize();$('party').onclick=()=>panel('character');

async function loadBoots(){
 const img=new Image();img.src='pilot/B01-walk.png';
 try{await img.decode();if(img.naturalWidth===1664&&img.naturalHeight===1024)assets.boots=img}catch{}
}
async function loadFolk(){
 if(atlas)return;
 const optional=async (key,src)=>{
   const img=new Image();img.src=src;
   try{await img.decode();assets[key]=img}catch{ /* Shared model stays available. */ }
 };
 await Bearing.load();
 const named=['N014-stand','N014-walk','N045-stand','N045-walk'].map(k=>optional(k,'residents/'+k+'.webp'));
 if(campaign)named.push(optional('rivals','chapter/rivals.webp'));
 if(campaign)for(const k of ['zi','su'])named.push(optional(k,'chapter/stance-'+k+'.webp'));
 await Promise.all([...named,load('things'),...['sprig','tracks','mist'].map(async (k,i)=>{
    const img=new Image();img.src='chapter/'+['prop-herb','prop-claw','b-wolf'][i]+'.webp';
    await img.decode();assets[k]=img;
 })]);
 await Promise.all([0,1,2].map(async n=>{
   const img=new Image();img.src='world/figures/folk'+n+'.png';
   await img.decode();assets['folk'+n]=img;
 }));
}
Promise.all([campaign?Kui.load():null,loadBoots(),loadFolk(),load(s.place),load('hero2'),load('nuomi'),load('amber'),load('vermilion'),load('cast2'),load('street')]).then(async()=>{
 await enter(s.place,s,false);if(campaign)Thread.resume();requestAnimationFrame(tick);
 if(!atlas&&!Court.enabled&&new URLSearchParams(location.search).get('practice')==='1')spar();
 setTimeout(()=>$('tips').hidden=true,8000);
}).catch(()=>{$('veil').textContent='畫卷未能載入，請重新整理。'});

