'use strict';
(()=>{
 const $=id=>document.getElementById(id),pick=q=>document.querySelector(q),book=$('book'),talk=$('talk');
 const exhibit=new URLSearchParams(location.search).get('view');
 const params=new URLSearchParams(location.search);
 const inspect=Object.hasOwn(Atlas.charts,params.get('inspect'))?Atlas.charts[params.get('inspect')]:null;
 const sample=!!inspect||['party','wolf','smith','story','ye','ledger','letters','trial','furnace','market','street','catalog','xiaoman'].includes(exhibit);
 const SAVE='qingxi.journey.review.11',sep=['','一','二','三','四','五','六','七','八','九','十','十一','十二'];
 const seals=['','青溪','紅燭','湖港','石灣','青蘿','南嶺','雁門','青丘','長安','宮城','北渡','秋分'];
 const button=(label,cmd,active=false)=>'<button data-do="'+cmd+'"'+(active?' class="primary"':'')+'>'+label+'</button>';
 const h=text=>String(text??'').replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[x]);
 function fresh(){return {ch:1,map:'1a',furthest:1,rpg:RPG.create(),progress:{},read:{},choices:{},opened:{},collected:{},seen:{},history:[],track:'main1',sound:true,selected:'',resume:null,clues:{},hunting:{},epilogue:{}}}
 let state=fresh(),player,map,items=[],blockedByRoll=false,notify,saveFailed=false,room=0,encounter=0,chapterFlags;
 if(!sample)try{const old=JSON.parse(localStorage.getItem(SAVE));if(old?.rpg&&Atlas.charts[old.map]?.ch===old.ch)state=Object.assign(state,old)}catch{}
 const tasks=()=>STORIES.filter(q=>q.ch===state.ch),quest=id=>STORIES.find(q=>q.id===id),main=()=>quest('main'+state.ch);
 const count=q=>state.progress[q.id]||0,next=q=>q.steps[count(q)],done=q=>!!q&&!next(q),active=q=>!!q&&q.ch===state.ch&&count(main())>=(q.minMain||0);
 const tracking=()=>{let q=quest(state.track);return active(q)&&!done(q)?q:main()};
 function updateScript(){chapterFlags=rememberStories(state.choices,STORIES.filter(done).map(q=>q.id))}
 const loc=q=>Atlas.locate(q.ch,next(q).at);
 const extra={廚子:'雁門廚子',庫吏:'老庫吏',裴朔的聲音:'裴朔',守閘婦人攔住長風:'守閘婦人'};
 function trueName(name,ch=state.ch){
  if(window.CAST_SCENE?.[ch]?.[name])return window.CAST_SCENE[ch][name];
  if(name==='孫女')return ch===9?'九孫女':'十一孫女';
  return CAST_ALIAS[name]||extra[name]||name
 }
 function art(name,ch=state.ch){
   if(name==='糯米')return 'art/cat0.webp';
   name=trueName(name,ch);
   if(Assets.people.includes(name))return 'cast/'+name+'.webp';
   if(Assets.foes.includes(name))return 'foes/'+name+'.webp';
   return ''
 }
 function save(){
   if(sample)return;
   const pos=player?.position();if(pos&&!player.loading){state.pos={...pos};state.roadRevision=11;}
   try{localStorage.setItem(SAVE,JSON.stringify(state))}catch{if(!saveFailed)toast('瀏覽器無法儲存。請從選單匯出進度。',6000);saveFailed=true}
 }
 function toast(text,ms=2550){
   if(!text)return;const t=$('toast');t.textContent=text;t.hidden=false;clearTimeout(notify);notify=setTimeout(()=>t.hidden=true,ms)
 }
 function hideToast(){$('toast').hidden=true}
 QSound.init(state);
 const cue=QSound.cue;
 function blocked(){return blockedByRoll||!!document.querySelector('dialog[open]')}
 function beforeOverlay(){player.pause();hideToast()}
 function frame(m,p,r){
   if(r!==room||!$('land').textContent){
    room=r;setLocal()
   }
   const near=map.id==='1a'?(r===2?(p.z> -5&&p.x<4?p.x<0?'西客房':'東客房':'二樓迴廊'):r?'周家客棧':p.z>8&&p.z<18?'柳岸石橋':p.z>=18?'柳岸南街':'柳岸長街'):map.name;
   if($('land').textContent!==near)$('land').textContent=near;
   const ratio=Roads.network(map);
   let uv;
   if(map.id==='1a'){
    const x=p.x,z=p.z-(r?-4.7:9.95),y=ratio.height(p.x,p.z,p.f)-(r===2?4.58:r?1.14:1.45);
    uv=[50+(Roads.C*x-Roads.S*z)*100/(r?21:32),50+((Roads.S*x+Roads.C*z)*Roads.V-y*Math.cos(Roads.E))*100/(r?14:24)]
   }else uv=ratio.to(p);
   const marker=pick('#map i');marker.style.left=uv[0]+'%';marker.style.top=uv[1]+'%';
   $('stop').hidden=!player.moving()
 }
 function sceneURL(m,r=0){return m.id==='1a'?'../willow/changfeng/'+['bank','hall','rooms'][r]+'.png':'art/'+m.id+'.webp'}
 function setLocal(){pick('#map img').src=sceneURL(map,room);QSound.scene(map.id,room)}
 function hud(){
   const s=RPG.summary();
   pick('#hero em').textContent='等級 '+s.level;
   for(let [id,txt,hp,mx] of [['life','氣血',s.hp,s.maxHp],['aura','靈力',s.mp,s.maxMp]]){
    $(id).style.setProperty('--pct',100*hp/mx+'%');$(id).textContent=txt+' '+hp+' / '+mx
   }
   const q=tracking(),step=next(q);
   $('day').textContent='第'+sep[state.ch]+'章　·　'+({安:'人家',野:'野外',祕:'祕境'})[map.kind];$('seal').textContent=seals[state.ch];
   $('quest').textContent=step?q.kind+' · '+q.name:state.ch===12?'尾聲 · '+(state.ending||chapterFlags.ending):'第'+sep[state.ch]+'章 · 事了';
   $('next').textContent=step?step.at+' · '+({talk:'找',fight:'迎戰',boss:'迎戰',find:'查看'})[step.action]+step.target:state.ch===12?'回看渡口的故事':'啟程前往'+Atlas.charts[(state.ch+1)+'a'].name;
   for(let [key,kind] of [['lights','百家燈'],['side','支線']]){
    let list=tasks().filter(q=>q.kind===kind);
    pick('#'+key+' b').textContent=list.filter(done).length+'／'+list.length
   }
   document.title='青溪渡 · 第'+sep[state.ch]+'章　'+main().name
 }
 function addGait(p,f){
    if(Footing.working(f.name))return;
  if(!['短走','往返'].includes(f.movement)||!Assets.gaits.includes(f.name))return;
  const tour=Patrols.plan(map,f);
  if(!tour||Roads.dist(p.at,tour.home)>.05||p.at.f!==tour.home.f)return;
  p.path=tour.dest;p.patrol=tour;
  p.frames=[0,1,2,3].map(j=>'gaits/'+f.name+j+'.webp').concat(p.url)
 }
 function objectSize(name){
  if(/^(斷纜下的兩個孩子|哨棚裡的父親|隔溪的暗號|橋上的兩個人|杏仁)$/.test(name))return 1.65;
  if(/^(舊紙車|馬棚|濕石階|西邊風窗|垂到地上的桌布|曬架上的白布邊|花架|門外的補譜告示|渡臺的燈|門邊的桌子|轆轤垂繩|輪葉上的新木板|石門後的繩梯)$/.test(name))return 1.35;
  return .74
 }
 // 在地採集。不同地點保留固定生種，與其他獎勵輪次無關。
 const herbs={
   '1e':'靈芝','2d':'松脂','3d':'止血草','3e':'薑黃','4d':'青蘿','4e':'靈芝','5d':'青蘿','6d':'松脂',
   '7d':'止血草','7e':'薑黃','8d':'靈芝','9d':'青蘿','9e':'止血草','10d':'青蘿','11d':'薑黃','12d':'松脂',
   '1a':'止血草','1b':'青蘿','1c':'松脂','1d':'靈芝','2a':'薑黃','2b':'止血草','2c':'青蘿',
   '3a':'薑黃','3b':'松脂','3c':'靈芝','4a':'青蘿','4b':'止血草','4c':'松脂',
   '5a':'靈芝','5b':'薑黃','5c':'青蘿','6a':'止血草','6b':'靈芝','6c':'薑黃',
   '7a':'薑黃','7b':'松脂','7c':'靈芝','8a':'青蘿','8b':'止血草','8c':'松脂',
   '9a':'薑黃','9b':'止血草','9c':'靈芝','10a':'青蘿','10b':'松脂','10c':'止血草',
   '11a':'薑黃','11b':'青蘿','11c':'靈芝','12a':'止血草','12b':'松脂','12c':'靈芝'
 };
 const battleArt=(name,action,enemy)=>QEncounter.pose(name,action,enemy,art);
 function people(){
   const out=[],seen=new Set(),s=tracking(),mainQ=main();
   const here=q=>active(q)&&!done(q)&&loc(q)===map;
   const qList=[s,mainQ,...tasks().filter(q=>count(q)>0),...tasks()].filter((q,i,a)=>here(q)&&a.indexOf(q)===i);
   for(let q of qList){
    const t=next(q),name=t.target,fight=['fight','boss'].includes(t.action),find=t.action==='find';
    const at=Sites.spot(map,t.at,name),priority=q===s;
    if(seen.has(trueName(name))||!priority&&out.some(p=>p.at.f===at.f&&Roads.dist(p.at,at)<1.32))continue;
    if(!priority&&q!==mainQ&&qList.length>3&&out.length>=4)continue;
    const type=fight?'foe':find?'clue':'person';
    const marker=find?(/燈|火/.test(name)?'lantern':/書|紙|信|帖|狀|告示/.test(name)?'letter':'note'):null;
    const specific=find&&Assets.evidence.includes(name);
    const url=specific?'evidence/'+name+'.webp':fight?'foes/'+name+'.webp':marker?'art/'+marker+'.webp':art(name);
    out.push({key:q.id,q,title:name,at,type,url,focus:priority,size:find?objectSize(name):fight?1.65:Sites.scale(trueName(name))});
    const box=({'石門後的繩梯':[35,11,41,36],'喬小棹':[44,16,69,31],'米粒':[26,16,39,30],'傅小戲':[71,22,80,33]})[name];
    if(box&&['1e','12d'].includes(map.id))out.at(-1).box=box;
    seen.add(trueName(name))
   }
   for(let p of Sites.stash(map)){
    if(p.type==='foe'&&seen.has(p.title))continue;
    if(p.type==='shop'){p.url=p.url||art(p.title)}
    if(p.type==='foe')p.url='foes/'+p.title+'.webp';
    if(p.frames)p.url=p.frames[0];
    const full=map.id+'/'+p.key;
    if(p.type==='gather'&&state.collected[full]>Date.now())continue;
    if(state.opened[full]){
      if(p.type==='box'){p.icon+='Open';p.title='已開匣'}else if(p.type==='puzzle')continue
    }
    if(p.icon)p.url='art/'+p.icon+'.webp';
    if(p.type==='gather'){
      p.item=herbs[map.id];p.title=p.item;
      if(Assets.poses.includes(p.item))p.url='duel/'+p.item+'.webp';
      if(p.bundle){p.url='portraits/herbs.webp';p.title=p.item+'藥包'}
    }
    if(p.type==='puzzle'){
      const glyph='謎'+map.ch;
      if(Assets.poses.includes(glyph))p.glyph='duel/'+glyph+'.webp'
    }
    if(p.type==='box'){
      const label=map.id+(state.opened[full]?'-open':'');
      if(Assets.coffers.includes(label))p.url='coffers/'+label+'.webp'
    }
    if(map.id==='1d'&&p.edge?.to==='1e')p.box=[89,9,98,21];
    if(map.id==='1e'&&p.edge?.to==='1d')p.box=[3,58,13,75];
    if(map.id==='1d'&&p.edge?.to==='1c')p.box=[1,91,10,99];
    if(p.edge?.secret&&!state.seen[p.edge.to])p.title='探查岔路';
    out.push(p)
   }
   const folks=FOLK.filter(f=>f.ch===state.ch&&Atlas.locate(f.ch,f.at)===map&&count(mainQ)>=(f.minMain||0));
   folks.sort((a,b)=>+(b.name===state.selected)-+(a.name===state.selected));
   for(let f of folks){
    const name=f.name,key=trueName(name);
    const at=Sites.spot(map,f.at,name),chosen=name===state.selected;
    if(!chosen&&seen.has(key))continue;
    if(!chosen&&tasks().some(q=>active(q)&&!done(q)&&q===tracking()&&trueName(next(q).target)===key&&loc(q)!==map))continue;
    if(!chosen&&qList.some(q=>trueName(next(q).target)===key&&next(q).at!==f.at))continue;
    if(!chosen&&f.movement==='事件'&&state.read[map.ch+name])continue;
    if(!chosen&&out.some(p=>p.at.f===at.f&&Roads.dist(p.at,at)<1.36))continue;
    if(chosen){let old=out.findIndex(a=>a.q&&trueName(next(a.q).target)===key);if(old>=0)out.splice(old,1)}
    const p={key:'f'+name,title:name,type:'person',at,f,size:Sites.scale(name),url:art(name),focus:chosen};
    addGait(p,f);
    out.push(p);seen.add(key)
   }
   for(const p of out)if(p.q&&p.type==='person'){
    const f=folks.find(a=>trueName(a.name)===trueName(next(p.q).target));if(f)addGait(p,f)
   }
   for(const [key,title,u,v,box,text] of (map.landmarks||[])){
    out.push({key,title,type:'landmark',box,text,at:Sites.position(map,[u,v])});
   }
   items=out;player.fill(items)
 }
 function refresh(){if(!map)return;hud();people()}
 function changed(m){
  map=m;state.ch=m.ch;state.map=m.id;state.seen[m.id]=true;room=player.inside;setLocal();encounter=25+Math.random()*22;
  if(!active(quest(state.track)))state.track=main().id;state.furthest=Math.max(state.ch,state.furthest);
  refresh();save()
 }
 function battle(enemy,cb,boss=false){
  beforeOverlay();
  encounter=30+Math.random()*20;
  const info=QEncounter.make(map,enemy,boss,Roads.network(map).to(player.position()),state.rpg.level);
  QEncounter.preload(info,state.rpg.party);
  RPG.battle(info,result=>{if(cb)cb();else{save();refresh();toast('戰果已收進行囊。可再挑戰此地的對手。')}},why=>{save();toast(why==='lost'?'歇過一陣，隊伍已恢復。':'已退至安全處。')})
 }
 function wild(d){
  if(inspect)return;
  if(!map.enemies.length)return;
  encounter-=d;
  if(encounter<=0){
   encounter=42;
   const place=map;
   queueMicrotask(()=>{if(!blocked()&&map===place&&!player.loading){
    const enemy=map.enemies[Math.floor(Math.random()*map.enemies.length)];
    const resume=player.bookmark();
    battle(enemy,()=>{refresh();save();if(resume)resume()})
   }})
  }
 }
 // 行走圖只在地圖顯示，對話依人選擇胸像及構圖。
 const faces=window.PaintedCast||{};
 const child=new Set('阿豆 小滿 小姑娘 小男孩 喬家小囡 孩子們 孩子 小芋 小丫頭 湖港男孩 看戲的孩子 石灣小姑娘 換糖的男孩 病舍的孩子 小徒弟 小兒子 孫子 米粒 圓妹 阿佑'.split(' '));
 function likeness(name,ch,line=''){
   const actor=trueName(name,ch);
   let file=faces[actor];
   if(!file)return '';
   if(actor==='沈長風'){
     if(/我娘|墳|伯母|眼淚|我很想|我怕|我也怕|來不及了|沒能|對不住|我哭|是我害|我捨不得|我想哭/.test(line))file='sorrow';
     else if(/住手|放開|滾開|休想|不許你|罷手|放人！|給我停|怎麼回事|什麼？！|糟了|小心！|不好！|危險！|當心！|你說什麼/.test(line))file='warning';
     else if(/太好了|笑了|好啊|哈哈|多謝了|說定了|回家囉/.test(line))file='relief';
     else if(!line||/？/.test(line))file='listen';
   }
   const frame=actor==='沈長風'?'lead':/^hero/.test(file)?'ally':file==='xiaoman'?'little':file==='ahe'||file==='boss'||file==='yuan'?'innfolk':child.has(actor)?'young':actor==='白夜'?'wolf':actor==='糯米'?'pet':'guest';
   return '<img draggable="false" alt="'+h(name)+'" data-actor="'+h(actor)+'" class="inkface '+frame+'" src="'+window.qxPortrait(file)+'">';
 }
 function dialogLines(lines,choices,end,review=false,ch=state.ch,lantern=false){
   beforeOverlay();
   let index=0,selection,log=lines.slice(),other='',choosing=false;
   const face=name=>name!=='旁白'&&trueName(name,ch)!=='沈長風'&&faces[trueName(name,ch)];
   const finish=()=>{QSound.dialogue(false);talk.close();talk.innerHTML='';end(selection,log)};
   function advance(){
    if(choosing)return;
    if(++index<log.length)return draw();
    if(!choices?.length||selection!=null)return finish();
    choosing=true;pick('#talk footer').innerHTML='';
    pick('#talk .options').innerHTML=choices.map((c,i)=>button(h(c.label),'answer'+i)).join('')
   }
   function draw(){
    const [who,line]=log[index],speaker=trueName(who,ch),narr=who==='旁白';
    other=log.slice(0,index+1).reverse().map(a=>a[0]).find(face)||'';
    if(!other)other=log.slice(index).map(a=>a[0]).find(face)||'';
    const hero=speaker==='沈長風';
    let html='<figure class="pair"><div class="'+(hero?'now':'')+'">'+likeness('沈長風',ch,hero?line:'')+'</div><div class="'+(face(who)?'now':'')+'">'+(other?likeness(other,ch):'')+'</div></figure>';
    if(narr&&/此時，遠離青溪的地方，一本帳冊|帳上記著這些燈的用途|內庫的帳上，每送進一匣/.test(line)){
     html='<figure class="cutaway"><img src="portraits/ledger.webp" alt="燈下的帳冊與一匣封著紅紙的燈"></figure>';
    }
    html+='<section class="wood">'+(narr?'':'<h3>'+h(who)+'</h3>')+'<p>'+h(line)+'</p><div class="options"></div><footer><span>'+(review?'重溫　':'')+(index+1)+' / '+log.length+'</span><span>'+(index?button('上句','prev'):'')+' '+button(index+1===log.length&&(!choices?.length||selection!=null)?'收起':'繼續','read')+'</span></footer></section>';
    talk.innerHTML=html
   }
   talk.oncancel=e=>{e.preventDefault();if(review){if(sample)location.replace('./index.html');else finish()}};
   talk.onclick=e=>{
    let id=e.target.closest('button')?.dataset.do;
    if(id==='prev'&&index>0){index--;draw();return}
    if(choosing&&id?.startsWith('answer')){
      selection=Number(id.slice(6));const choice=choices[selection];choosing=false;
      log.push(['旁白',choice.label],...(choice.lines||[]));
      draw();return
    }
    if(!choosing)advance()
   };
   talk.onkeydown=e=>{
     if(e.key==='Enter'||e.key===' '){
      if(e.repeat){e.preventDefault();return}
     if(choosing||e.target.tagName==='BUTTON')return;e.preventDefault();if(!e.repeat)advance()
     }
   };
   if(!log.length){end();return}
   draw();talk.showModal();QSound.dialogue(true,lantern)
 }
 // 選擇在原地留下一段後話，回訪另一位當事人可聽到另一面。
 const visits={
   lamp7:'許恆',lamp8:'姚巧枝',lamp10:'余嬸',lamp11:'小葵',lamp13:'童牧',lamp14:'田來福',
   sidej1:'高九',sidej2:'關鳴',sidej3:'傅繡',sidej4:'何絮',lamp15:'何石頭',lamp16:'陳雙刀',
   lamp18:'柳潮生',lamp19:'小汀',lamp22:'杜燕',sidep1:'何六良',sidep2:'劉槳',sidep3:'郭蜆'
 };
 function afterword(q,step,choice){
   const c=step.choices?.[choice];if(!c)return;
   const narrator=q.id==='lamp13'||q.id==='lamp14';
   const actor=step.target;
   if(c.after)state.epilogue[q.ch+actor]=[[narrator?'旁白':actor,c.after]];
   const other=visits[q.id];
   if(c.revisit&&other)state.epilogue[q.ch+other]=[[other,c.revisit]]
 }
 function story(q){
  const step=next(q),index=count(q),key=q.id+'@'+index;
  if(!step||!active(q)||loc(q)!==map)return;
  const read=()=>dialogLines(step.lines,step.choices,(choice,lines)=>{
   if(index!==count(q))return;
   if(choice!=null){state.choices[key]=choice;afterword(q,step,choice)}
   if(step.item){
     if(step.action==='talk')delete state.clues[step.item];
     else state.clues[step.item]=[state.ch,q.name,step.at]
   }
   state.progress[q.id]=index+1;
   state.history.push({id:q.id,index,at:step.at,heading:step.target,lines});
   state.resume=null;state.selected='';
   const member=({ 'main2@4':'唐紫鈴','main5@1':'蘇晚晴','main6@2':'葉秋霜'})[key];
   updateScript();
   let msg='';
   if(q.kind==='主線')msg=RPG.reward('主線',{id:key,join:member});
   else if(done(q))msg=RPG.reward(q.kind,{id:q.id});
   if(step.item&&step.action!=='talk')msg='收好線索「'+step.item+'」　'+msg;
   if(done(q)){
    if(state.track===q.id)state.track=main().id;
    if(q.kind==='主線'&&state.ch===12)state.ending=chapterFlags.ending
   }
   refresh();save();
   if(done(q)&&q.kind==='主線')return departure(msg);
   if(msg){cue(q.kind==='百家燈'&&done(q)?'lamp':'get');toast((done(q)?q.name+'　·　':'')+msg,3600)}
   else toast('下一站　'+next(q).at+' · '+next(q).target)
  },false,state.ch,q.kind==='百家燈'||q.id==='main12'&&index===q.steps.length-1);
  if(['fight','boss'].includes(step.action)&&state.resume!==key){
   const target=map.enemies.find(a=>a.name===step.target);
   battle(target,()=>{
     let n=state.hunting[key]=(state.hunting[key]||0)+1;
     if(step.chance<1&&n<step.pity&&Math.random()>step.chance){
       toast('還沒找到'+step.item+'。再試'+(step.pity-n)+'次內必定取得。',3700);save();return
     }
     state.resume=key;save();read()
   },step.action==='boss')
  }else read()
 }
 async function crossing(edge,after){
   let m=Atlas.charts[edge.to];
   if(['1d','1e','4e','5c','5d','7d','8c','8d','9c','9d','10b','12c'].includes(m.id))cue('cave');
   else if(['3a','3b','3c','4a','4b','4c','11b','11c','12a'].includes(m.id))cue('boat');
   else if(['1c','2a','5b','7b'].includes(m.id))cue('woods');
   const entered=await player.enter(m,Sites.position(m,edge.dest));
   if(entered&&after)after()
 }
 function pathTo(place,finish){
  if(place===map){finish();return}
  const edge=Atlas.via(map.id,place.id)?.[0];
  if(!edge||!player.go(Sites.position(map,edge.p),()=>crossing(edge,()=>pathTo(place,finish)),true))toast('此處不通，請從輿圖選路。')
 }
 function visit(key,run=true){
  const p=items.find(a=>a.key===key);
  if(!p){toast('這段路的人事已有變化。');return}
  if(!player.approach(p,()=>interact(p),run))toast('請從另一側靠近。')
 }
 function follow(q){
   if(!active(q))return;
   if(done(q)){if(q.kind==='主線')departure();return}
   closeBook();state.track=q.id;state.selected='';refresh();save();
   pathTo(loc(q),()=>visit(q.id))
 }
 function interact(p){
  const full=map.id+'/'+p.key;
  if(p.q){state.track=p.q.id;story(p.q);return}
  if(p.f){
    let id=map.ch+p.title;
    const words=state.epilogue[id]||(state.read[id]&&p.f.revisit?.length?p.f.revisit:p.f.lines);
    dialogLines(words,null,()=>{
     state.selected='';state.read[id]=1;save();refresh()
    });return
  }
  if(p.type==='landmark'){
   if(p.key==='bell'||p.key==='echo'){
    player.ring(p.key==='bell'?[.132,.226]:[.68,.16]);cue('bronze');
    state.seen[full]=true;save()
   }else if(p.key==='water')cue('boat');
   toast(p.text,4100);return
  }
  if(p.type==='gate')return crossing(p.edge);
  if(p.type==='shop')return dialogLines(window.MERCHANT_TALK?.[p.title]||[[p.title,p.phrase]],null,()=>RPG.shop(p.shop));
  if(p.enemy)return battle(p.enemy,null);
  if(p.type==='cat'){
    cue('meow');if(state.opened[full])return dialogLines([['旁白','糯米把爪子搭在長風的鞋上，一雙眼睛直盯著他的口袋。'],['長風','記得呢，答應拿小魚跟你換的。你倒比掌櫃還會記帳。']],null,()=>{});dialogLines([['旁白','糯米把爪子探進石板縫。牠每往回勾一下，縫裡就叮一聲。'],['長風','讓我瞧瞧……是顆銅扣。別往嘴裡送，回頭我拿小魚跟你換。']],null,()=>{
     if(!state.opened[full]){state.opened[full]=true;toast(RPG.reward('拾取',{id:full,item:'銅扣'}));save()}
    });return
  }
  if(p.type==='gather'){
    if(state.collected[full]>Date.now())return;
    state.collected[full]=Date.now()+90000;toast(RPG.reward('採集',{item:p.item,qty:2}));cue('herb');refresh();save();return
  }
  if(state.opened[full])return toast('木匣已空。');
  if(p.type==='puzzle')return puzzle(p);
  if(p.type==='box'){
    state.opened[full]=true;
    let msg=RPG.reward('寶箱',{id:full});
    if(map.kind!=='安')msg+='　'+RPG.reward('裝備',{id:full+'/gear'});
    else msg+='　'+RPG.reward('拾取',{id:full+'/found'});
    cue('chest');toast(msg,4200);refresh();save()
  }
 }
 function closeBook(){if(book.open)book.close()}
 function panel(title,body,act,tabs=''){
   beforeOverlay();book.innerHTML='<header><b>'+title+'</b>'+button('收卷 ×','close')+'</header>'+tabs+'<div class="paper">'+body+'</div>';
   book.onclick=e=>{const cmd=e.target.closest('button')?.dataset.do;if(!cmd)return;if(cmd==='close'){closeBook();cue('close')}else act(cmd)};
   if(!book.open){book.showModal();cue('open')}book.querySelector('.paper').scrollTop=0
 }
 function puzzle(p,error=false){
   const [name,ask,answers,n,reason]=Riddles[state.ch];
   panel('機關匣 · '+name,(p.glyph?'<img class="mechanism" src="'+p.glyph+'" alt="">':'')+'<p>'+ask+'</p>'+answers.map((txt,i)=>button(txt,'a'+i)).join('')+(error?'<p>木栓卡住了，再想一想。</p>':''),cmd=>{
    if(cmd!=='a'+n){cue('denied');puzzle(p,true);return}
    let key=map.id+'/'+p.key;if(state.opened[key])return;
    state.opened[key]=1;let msg=RPG.reward('謎題',{id:key});refresh();save();cue('puzzle');
    panel('木栓鬆開了','<p>'+reason+'</p><h3>'+h(msg)+'</h3>'+button('收下','close',true),()=>{})
   })
 }
 function departure(msg=''){
   const ch=state.ch,last=ch===12;
   if(!done(main()))return;
   let body='<h3>'+main().name+'</h3>'+(msg?'<p>'+h(msg)+'</p>':'')+'<p>'+ (last?'這趟旅程留在渡口的，是你一路做過的選擇。可回看已讀對話，或回到舊地尋燈。':'此地尚有未盡的緣分。啟程後也可以從輿圖重返已走過的地方。')+'</p>';
   if(!last)body+=button('啟程 · '+Atlas.charts[ch+1+'a'].name,'depart',true);
   body+=button('留在此地','close')+button(last?'重溫結局':'看看百家燈',last?'ending':'lights');
   panel(last?'終章 · '+h(state.ending||chapterFlags.ending):'第'+sep[ch]+'章 · 完',body,c=>{
    if(c==='lights')return journal('百家燈');
    if(c==='ending')return replay(state.history.findLastIndex(v=>v.id===main().id));
    if(c==='depart'&&state.ch===ch&&done(main())&&!last)travel(ch+1,true)
   })
 }
 function travel(ch,depart=false){
   if(ch<1||ch>12||ch>state.furthest&&!(depart&&ch===state.ch+1&&done(main())))return;
   closeBook();const dest=Atlas.charts[ch+'a'];state.track='main'+ch;state.selected='';
   let start=ch===1?[0,4.75]:dest.lines[0][1];
   player.enter(dest,Sites.position(dest,start)).then(ok=>{
     if(!ok)return;
     state.furthest=Math.max(state.furthest,state.ch);save();cue('open');
     toast('第'+sep[state.ch]+'章　'+main().name,3100)
   })
 }
 function replay(index){
   const log=state.history[index];if(!log)return;
   const q=quest(log.id),step=q?.steps[log.index];
   let lines=log.lines;
   // Rebuild in the original time frame, so a lamp lit tomorrow cannot affect yesterday.
   if(step?.target===log.heading&&step.at===log.at){
     const past=state.history.slice(0,index),flags=past.filter(p=>p.index+1===quest(p.id)?.steps.length).map(p=>p.id);
     const selections=Object.fromEntries(past.map(p=>p.id+'@'+p.index).map(key=>[key,state.choices[key]]));
     const recorded=past.filter(p=>p.id===q.id).length===log.index;
     if(recorded)try{
       rememberStories(selections,flags);
       const snapshot=q.steps[log.index],id=state.choices[q.id+'@'+log.index],choice=snapshot.choices?.[id?.index??id];
       if(!snapshot.choices?.length||choice)lines=choice?[...snapshot.lines,['旁白',choice.label],...(choice.lines||[])]:snapshot.lines.slice()
     }finally{updateScript()}
   }
   closeBook();dialogLines(lines,null,()=>journal('舊事'),true,q?.ch,q?.kind==='百家燈'||log.id==='main12'&&log.index===q.steps.length-1)
 }
 function journal(tab='主線',all=false){
   const kinds=['主線','百家燈','支線','街坊','舊事'];
   let tabs='<div class="tabs">'+kinds.map(k=>button(k,'tab/'+k,k===tab)).join('')+'</div>',body='';
   const list=tasks().filter(q=>q.kind===tab);
   if(tab==='主線'){
     let q=main();body='<small>第'+sep[state.ch]+'章　・　'+count(q)+'／'+q.steps.length+'</small><h3>'+q.name+'</h3>';
     if(done(q))body+=button(state.ch===12?'重看章末':'啟程或留下','finish',true);
     else body+='<p>'+h(next(q).text)+'</p>'+button('前往 · '+next(q).at,'go/'+q.id,true);
     const evidence=Object.entries(state.clues);
     if(evidence.length)body+='<h3>隨身線索</h3>'+evidence.map(([id,[ch,title,at]])=>'<small>'+h(id)+'　·　'+h(title)+'　'+h(at)+'</small>').join('');
     body+='<h3>足跡</h3>'+state.history.map((v,i)=>v.id===q.id?button('重溫 · '+h(v.heading),'read/'+i):'').join('');
     if(!count(q))body+='<p>點左上主線可帶路。讀完一段對話，才會在此留下記錄。</p>'
   }else if(tab==='舊事'){
     body='<h3>曾經走過的路</h3>';
     if(!state.history.length)body+='<p>旅途中讀過的對話會保留在這裡。</p>';
     body+=state.history.map((v,i)=>'<article class="row"><div><small>'+h(v.at)+' · '+h(quest(v.id)?.name)+'</small>'+h(v.heading)+'</div>'+button('重溫','read/'+i)+'</article>').reverse().join('')
   }else if(tab==='街坊'){
     body='<p>拜訪'+map.name+'一帶的人。</p>';
     let n=0;
     FOLK.forEach((f,i)=>{
      if(f.ch!==state.ch||Atlas.locate(f.ch,f.at)!==map||count(main())<(f.minMain||0))return;
      n++;body+='<article class="row"><div><b>'+h(f.name)+'</b><small>'+h(f.at)+'　'+h(f.activity)+'</small></div>'+button(state.read[f.ch+f.name]?'再訪':'找人','folk/'+i)+'</article>'
     });
     if(!n)body+='<p>四下無人，有些人只在特定時候出現。</p>'
   }else{
     const local=q=>q.steps.some(t=>Atlas.locate(state.ch,t.at)===map);
     let chosen=list.filter(q=>all||local(q));
     body=button('本區 · '+map.name,'here',!all)+button('全章 · '+list.length+' 則','all',all);
     if(!chosen.length)body+='<p>這裡沒有相關的'+tab+'，可到全章尋訪其他地方的故事。</p>';
     chosen.sort((a,b)=>(done(a)?3:active(a)?0:1)-(done(b)?3:active(b)?0:1));
     for(let q of chosen){
       const s=next(q),can=active(q);
       body+='<article><small>'+(done(q)?'已完成':can?s.at:'尚待主線 '+q.minMain+'／'+main().steps.length)+'　·　'+count(q)+'／'+q.steps.length+'</small><div class="row"><b>'+h(q.name)+'</b>'+(done(q)?button('重溫','read/'+state.history.findLastIndex(r=>r.id===q.id)):can?button('帶路','go/'+q.id,q.id===state.track):'')+'</div>'+(can&&s?'<p>'+h(s.text)+'</p>':'')+'</article>'
     }
   }
   panel('行旅記事',body,cmd=>{
    const [what,v]=cmd.split('/');
    if(what==='tab')journal(v);
    if(what==='read')replay(+v);
    if(what==='go')follow(quest(v));
    if(what==='finish')departure();
    if(what==='all'||what==='here')journal(tab,what==='all');
    if(what==='folk'){closeBook();state.selected=FOLK[v].name;people();visit('f'+state.selected)}
   },tabs)
 }
 function maps(zone=map.id){
   const m=Atlas.charts[zone],group=Atlas.forCh(state.ch);
   const concealed=o=>!state.seen[o.id]&&o.links.every(a=>Atlas.charts[a.to].links.some(b=>b.to===o.id&&b.secret));
   const label=o=>concealed(o)?'未探岔路':o.name;
   const title=o=>({安:'安',野:'戰',祕:'祕'})[o.kind]+' · '+label(o);
   let body='<small>第'+sep[state.ch]+'章　'+main().name+'　／　所在 · '+map.name+'</small><h3>行經各地</h3>';
   body+=group.map(o=>button(title(o),'map/'+o.id,o===m)).join('');
   body+='<article><p>'+([map,...(Atlas.via(map.id,m.id)||[]).map(e=>Atlas.charts[e.to])].map(label).join('　›　'))+'</p>';
   if(m!==map)body+=button('沿路前往','walk/'+m.id,true);
   if(!concealed(m)){
     body+=Object.keys(m.places).map((n,i)=>button(h(n),'place/'+i)).join('');
     if(m.id==='1a')body+=button('二樓迴廊','loft')+button('石橋南岸','south');
     if(m.enemies.length)body+='<h3>野外對手</h3>'+m.enemies.map(e=>'<small>'+e.name+' · '+e.skill+'　　掉落 '+e.loot+'</small>').join('');
     if(map===m){
      body+='<h3>此地可尋</h3>'+items.filter(p=>p.type!=='gate'&&p.type!=='person'&&!p.q&&p.title!=='已開匣').map(p=>button((p.shop?p.shop+' · ':p.type==='gather'?'採 · ':'')+p.title,'item/'+p.key)).join('')+button('街坊','folk');
     }
   }
   body+='</article><article>'+button('世界輿圖','world')+button('重返舊地','back')+'</article>';
   panel('山川行路圖',body,cmd=>{
    let [op,key]=cmd.split('/');
    if(op==='map')return maps(key);
    if(op==='back')return returnTrips();
    if(op==='folk')return journal('街坊');
    closeBook();
    if(op==='world')return showWorld(state.ch,null,map.region);
    if(op==='item')return visit(key);
    if(op==='loft'||op==='south')return pathTo(m,()=>player.go(Sites.position(m,op==='loft'?[4.9,-8.82,1]:[0,21]),null,true));
    if(op==='walk'||op==='place')pathTo(m,()=>player.landmark(Sites.position(m,op==='place'?Object.values(m.places)[key]:m.lines?.[0][1]||[0,4.8]),null,true))
   })
 }
 function returnTrips(){
   let body='<p>已走過的章節可以重返。主線、沿途所得與各鎮限購記錄都會保留。</p><div class="chapter">';
   for(let i=1;i<=state.furthest;i++)body+=button(sep[i]+' · '+Atlas.chapter[i],''+i,i===state.ch);
   panel('重返舊地',body+'</div>',cmd=>{if(+cmd===state.ch)maps();else travel(+cmd)})
 }
 function soundControls(){
   const {vol,title}=QSound.inspect();
   const sliders=[['music','配樂'],['ambi','環境'],['fx','音效']].map(([key,label])=>
     '<label><span>'+label+'</span><input data-volume="'+key+'" type="range" min="0" max="100" step="1" value="'+vol[key]+'"><output>'+vol[key]+'%</output></label>').join('');
   return '<section class="score"><div class="row"><h3>聲音　<small>曲目 · '+h(title)+'</small></h3>'+button(state.sound?'全部靜音':'開啟聲音','sound')+'</div>'+sliders+'</section>'
 }
 book.addEventListener('input',e=>{
   const input=e.target,k=input.dataset.volume;if(!k)return;
   QSound.volume(k,Number(input.value));state.vol=QSound.inspect().vol;
   input.nextElementSibling.textContent=state.vol[k]+'%';save()
 });
 function settings(){
   const body='<h3>行在青溪</h3><p>點地面或用方向鍵、WASD 行走，Shift 跑步，滾輪調整遠近。點人名、物件或靠近按 E。點左上方任務可自動沿路前往，方向鍵能隨時停下。</p><p>左下角展開行旅卷，右上角查看輿圖、商店與沿路的對手。野外可直接挑戰，也會在走動時遇敵。每戰可選自動出招。</p><p>遇到多名對手，普攻和單體招式可以指定目標。點「技能」挑選招式，長風二級學會群攻「長溪分浪」。氣勢滿一百可施展奧義。隊友倒地後可用還魂散或晚晴的續脈引救起，也能先迎戰。</p><p>百家燈與支線可另行完成。讀完章末主線後，由你決定何時動身。</p>'+
     (map.kind==='安'?button('歇腳 · 回復全隊','rest'):'')+button('世界輿圖','world')+soundControls()+
     '<h3>行旅存檔</h3><p>進度會自動存在這個瀏覽器。換裝置前，請先匯出。</p>'+button('匯出進度','export')+button('匯入進度','import')+button('重新開始','reset');
   panel('行囊小記',body,cmd=>{
    if(cmd==='sound'){state.sound=!state.sound;QSound.mute(!state.sound);save();
      book.querySelector('[data-do=sound]').textContent=state.sound?'全部靜音':'開啟聲音'}
    if(cmd==='rest'){closeBook();toast(RPG.rest());cue('item')}
    if(cmd==='world'){closeBook();showWorld(state.ch,null,map.region)}
    if(cmd==='export'){
      save();let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([JSON.stringify(state)],{type:'application/json'}));link.download='青溪渡-第'+sep[state.ch]+'章.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2500)
    }
    if(cmd==='reset')replaceSave(fresh(),'重新開始會覆蓋本機進度。');
    if(cmd==='import'){
      let input=document.createElement('input');input.type='file';input.accept='.json';input.onchange=async()=>{
       try{
        let file=input.files[0];if(!file||file.size>5e6)throw Error();
        let value=JSON.parse(await file.text());
        if(!Number.isInteger(value?.ch)||!Array.isArray(value?.rpg?.party)||value.rpg.party.length>4||!value?.rpg?.party?.length||Atlas.charts[value.map]?.ch!==value.ch||!Array.isArray(value.history)||!value.choices||!value.progress||!Number.isInteger(value.furthest)||value.furthest>12||value.furthest<value.ch||/[<>]|"(__proto__|constructor|prototype)"\s*:/.test(JSON.stringify(value))||value.history.some(v=>!quest(v.id)||!Array.isArray(v.lines))||Object.entries(value.progress).some(([id,k])=>!quest(id)||!Number.isInteger(k)||k<0||k>quest(id).steps.length))throw Error();
        replaceSave(value,'讀取第'+sep[value.ch]+'章的存檔，覆蓋本機進度。')
       }catch{panel('存檔無法讀取','請選擇這趟旅程匯出的 JSON 存檔。',()=>{})}
      };input.click()
    }
   })
 }
 function replaceSave(v,why){
  if(sample)return toast('試閱期間不會改動正篇進度。');
  panel('確認進度','<p>'+why+'</p>'+button('確認','yes')+button('先不要','close',true),cmd=>{
   if(cmd==='yes'){localStorage.setItem(SAVE,JSON.stringify(v));suspend=true;location.reload()}
  })
 }
 let suspend=false;
 function ready(){
  const pointer=document.createElement('canvas');pointer.width=pointer.height=32;
  const b=pointer.getContext('2d');
  for(let [s,c] of [['M2 2L23 15L14 15L11 24Z','#ffe6a1'],['M3 3L14 15L11 20Z','#fff6d6'],['M13 14L22 23L20 25L11 17Z','#c78c45'],['M21 21L25 23L24 27L20 25Z','#bc3925']]){
   const d=new Path2D(s);b.fillStyle=c;b.strokeStyle='#33190e';b.lineWidth=1.4;b.lineJoin='round';b.fill(d);b.stroke(d)
  }
  document.body.style.setProperty('--arrow','url('+pointer.toDataURL()+') 2 2, auto');
  for(const [key,fn] of Object.entries({
   plaque:()=>maps(),map:()=>maps(),journal:()=>journal(),hero:()=>{beforeOverlay();RPG.open()},
   focus:()=>follow(tracking()),lights:()=>journal('百家燈'),side:()=>journal('支線'),more:settings,
   run:()=>{let fast=player.run();$('run').classList.toggle('on',fast);$('run').textContent=fast?'走路':'跑步'},
   stop:()=>{player.pause();toast('停在此處。')}
  }))$(key).onclick=()=>{if(!blocked()&&!player.loading)fn()};
  document.addEventListener('keydown',e=>{
   if(blocked()||player.loading||e.repeat||e.ctrlKey||e.altKey||e.metaKey)return;
   const name={Escape:'more',KeyJ:'journal',KeyM:'map',KeyI:'hero'}[e.code];
   if(name){e.preventDefault();$(name).click()}
  });
  window.addEventListener('pagehide',()=>{if(!suspend)save()});
  setInterval(()=>{if(player&&!suspend&&!player.loading&&!blocked()){
   save();
   const key=map.id+'/plant';if(state.collected[key]&&state.collected[key]<=Date.now()){
     delete state.collected[key];people()
   }
  }},5000)
 }
 function loading(txt){
   $('load').hidden=!txt;pick('#load span').textContent=txt;
   $('hud').hidden=$('things').hidden=!!txt
 }
 async function start(){
   if(sample){
    state.sound=!!inspect;QSound.mute(!inspect);
    if(inspect){
     state.map=inspect.id;state.ch=state.furthest=inspect.ch;state.track='main'+state.ch;
     state.rpg.level=Math.max(4,inspect.ch*3);
     const index=main().steps.findIndex(s=>Atlas.locate(inspect.ch,s.at)===inspect);
     if(index>=0)state.progress[main().id]=index;
     if(['1d','1e'].includes(inspect.id)){state.progress.main1=main().steps.length;state.progress.lamp5=3;state.track='lamp5'}
     if(inspect.id==='4e'){state.progress.main4=1;state.progress.cellar=1;state.track='cellar'}
     if(inspect.id==='7d'){state.progress.main7=1;state.progress.sleeves=1;state.track='sleeves'}
     if(inspect.id==='1a'&&['rooms','hall'].includes(params.get('floor')))state.pos=Sites.position(inspect,params.get('floor')==='rooms'?[3,-6.25,1]:[0,-1.5,0]);
     if(inspect.id==='1d')state.pos=Sites.position(inspect,[20,40]);
     if(inspect.id==='1e')state.pos=Sites.position(inspect,[17,80]);
    }else
    if(['party','ye','furnace','catalog'].includes(exhibit)){
     state.map='7a';state.ch=state.furthest=7;state.track='main7';state.rpg.level=21
    }else if(exhibit==='wolf'||exhibit==='market')state.map='1b';
    else if(exhibit==='letters'||exhibit==='trial'){
      state.ch=state.furthest=exhibit==='letters'?5:10;
      state.track='main'+state.ch;
      const scene=main().steps[2];
      state.map=Atlas.locate(state.ch,scene.at).id
    }
   }
   updateScript();await loadPaint();
   RPG.init({sample,state:()=>state,save,refresh,toast,art,battleArt,away:()=>state.ch===10?chapterFlags.depart:null,cue,battlePhase:QSound.battlePhase,lock:v=>{blockedByRoll=v;if(v)player.pause()}});
   player=makeStage({changed,loading,error:m=>{loading('');toast(m.name+'圖卷未能載入，請稍後再試。')},frame,blocked,toast,
    step:r=>cue(r||['3b','3d','3e','4c','6b','6d','11a'].includes(map.id)?'woodwalk':map.kind==='安'||['1d','1e','3c','4e','5d','7d','8c','8d','9c','9d','10b','12c'].includes(map.id)?'stonewalk':'step'),
    cross:(a,b)=>{if(a===0||b===0)cue('door',.21)},distance:wild,
    click:p=>{visit(p.key,false)}
   });
   const m=Atlas.charts[state.map];
   if(!sample&&state.pos&&state.roadRevision!==11){state.pos=Trails.migrate(m,state.pos,state.roadRevision);state.roadRevision=11}
   if(exhibit==='market')state.pos=Sites.position(m,[39,33]);
   if(exhibit==='wolf')state.pos=Sites.spot(m,'老碼頭','阿豆');
   if(exhibit==='letters'||exhibit==='trial')state.pos=Sites.spot(m,main().steps[2].at,main().steps[2].target);
   if(exhibit==='ledger')state.pos=Sites.spot(m,'柳岸石橋','腳夫');
   if(exhibit==='story')state.pos=Sites.spot(m,'周家客棧','阿禾');
   ready();await player.enter(m,state.pos||Sites.position(m,m.id==='1a'?[0,5.42]:m.lines[0][1]));
   if(sample){
    if(inspect){
     for(const [name,from] of [['唐紫鈴',2],['蘇晚晴',5],['葉秋霜',6]])if(state.ch>=from)RPG.join(name);
     RPG.rest();refresh();
     const jump=document.createElement('button');jump.id='tourbtn';jump.className='wood';jump.textContent='試走 · 換圖';
     jump.onclick=()=>{if(!blocked())tour()};$('hud').appendChild(jump);
     const tour=()=>{
      let list=Atlas.chapter.slice(1).map((n,i)=>'<article><h3>第'+sep[i+1]+'章　'+n+'</h3>'+Atlas.forCh(i+1).map(m=>button((Trails.newScenes.includes(m)?'新 · ':'')+m.name,'jump/'+m.id,map===m)).join('')+'</article>').join('');
      panel('試走選圖','<p>選圖會重設本次試走。手動點選敵人可戰鬥，走路不會隨機遇敵。此模式不寫入正篇。</p>'+button('對照行走區','review')+button('從第一章開始','fresh')+button('演武選場','fight')+list,cmd=>{
       if(cmd==='review')location.href='../index.html#'+(map.id==='1a'?['1a','hall','rooms'][room]:map.id);else if(cmd==='fresh')location.href='./index.html';else if(cmd==='fight')location.href='battle.html?map='+(map.enemies.length?map.id:'1e');
       else location.href='?inspect='+cmd.split('/')[1]
      })
     };
     if(inspect.id==='1d')toast('點銅鐘可叩鐘。右上通石室，西南乾路回霧林。',5000);
     else toast('試走不存檔　點敵人可交戰，點上方換圖。',3000);
     return
    }
    const home=()=>location.replace('./index.html');
    const sampleTalk=lines=>dialogLines(lines,null,home,true);
    if(['party','ye','furnace','catalog'].includes(exhibit)){
      for(const who of ['唐紫鈴','蘇晚晴','葉秋霜'])RPG.join(who);
      RPG.rest();
      if(['furnace','catalog'].includes(exhibit))RPG.previewFolio(exhibit);
      else RPG.open();
      if(exhibit==='ye')pick('#qxRoll button[data-cmd="member"][data-arg="3"]')?.click();
      $('qxRoll').addEventListener('close',home,{once:true});
    }else if(exhibit==='street'||exhibit==='market'){
      toast(exhibit==='market'?'試走不存檔　沿土路往右上田埂可到水車旁。':'試走不存檔　可到客棧前、橋頭與兩岸走走。');
    }else if(exhibit==='xiaoman'){
      const q=tasks().flatMap(t=>t.steps).find(s=>s.lines?.some(([n])=>n==='小滿'));
      sampleTalk(q.lines);
    }else if(exhibit==='smith')sampleTalk(window.MERCHANT_TALK?.陸鐵匠||[['陸鐵匠',Town[1][1][4]]]);
    else if(exhibit==='wolf')sampleTalk(main().steps[10].lines);
    else if(exhibit==='ledger')sampleTalk(main().steps[11].lines);
    else if(exhibit==='letters')sampleTalk(main().steps[2].lines);
    else if(exhibit==='trial')dialogLines(main().steps[2].lines,null,async()=>{
     const step=main().steps[6],place=Atlas.locate(state.ch,step.at);
     await player.enter(place,Sites.spot(place,step.at,step.target));
     sampleTalk(step.lines);
    },true);
    else {
     const scene=i=>{
      const step=main().steps[i];
      dialogLines(step.lines,step.choices,async answer=>{
       if(answer!=null){state.choices['main1@'+i]=answer;updateScript()}
       if(i===2)return home();
       const t=main().steps[i+1];
       await player.enter(m,Sites.spot(m,t.at,t.target));
       scene(i+1);
      },true);
     };
     scene(0);
    }
   }else if(!state.history.length)toast('點左上「少了一個姓」，進客棧找阿禾。',4300)
 }
 start().catch(e=>{console.error(e);loading('載入中斷，請開啟 WebGL 後重新整理')})
})();
