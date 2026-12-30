'use strict';
const by=id=>document.getElementById(id);
const world=by('world'),ui=by('note');
const manual=!!window.QX_FRAME_TEST;
function ready(){
 const cursor=document.createElement('canvas');cursor.width=cursor.height=32;
 const b=cursor.getContext('2d');
 for(let [s,c] of [['M2 2L23 15L14 15L11 24Z','#ffe6a1'],['M3 3L14 15L11 20Z','#fff6d6'],['M13 14L22 23L20 25L11 17Z','#c78c45'],['M21 21L25 23L24 27L20 25Z','#bc3925']]){
  const d=new Path2D(s);b.fillStyle=c;b.strokeStyle='#33190e';b.lineWidth=1.4;b.lineJoin='round';b.fill(d);b.stroke(d);
 }
 document.body.style.setProperty('--arrow','url('+cursor.toDataURL()+') 2 2, auto');
 document.querySelectorAll('.box').forEach(a=>{if(a.id==='plaque')a.insertAdjacentHTML('beforeend','<i class="corner"></i>'.repeat(4))});
}
ready();
function runGame(){
 const renderer=new T.WebGLRenderer({canvas:world,antialias:!window.QX_MOVIE,preserveDrawingBuffer:manual,powerPreference:'high-performance'});
 const camera=new T.OrthographicCamera(-8,8,5,-5,.1,110);
 const scene=new T.Scene();
 scene.background=new T.Color(0xc7ad89);
 const sun=new T.DirectionalLight(0xffe1a6,2.07);
 const sky=new T.HemisphereLight(0xfff8ef,0xe3c2bf,1.87);
 scene.add(sun,sky,sun.target);
 renderer.shadowMap.enabled=false;renderer.shadowMap.type=window.QX_MOVIE?T.BasicShadowMap:T.PCFShadowMap;
 sun.castShadow=true;
 const edge=manual&&window.QX_MOVIE?1024:2048;
 sun.shadow.mapSize.set(edge,edge);Object.assign(sun.shadow.camera,{left:-16,right:16,bottom:-16,top:16,near:.1,far:65});
 sun.shadow.normalBias=.014;sun.shadow.bias=-.00009;
 const hero=createHero();scene.add(hero.rig);
 const scroll=makeScroll(scene),sunlight=makeSunlight(scene);
 const ground=(x,z,f)=>Nav.height(x,z,f);
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
 let pos,view,heading=0,clock=0,speed=0,mileage=0,queue=[],route=[],tour=false,sprint=false,dwell=0;
 let zoom=1,slider=1,close=false,angle=Math.PI/4,az=.41,elev=.578,measure=false,timeout=0,stance=0;
 let size=1,acting=false,tab=0,footPoint=vec();
 let runRequested=false,targetName='',keys=new Set(),goal=null;
 const stops=[
  ['南岸',0,21,0],['石橋中央',0,13,0],['客棧門前',0,4.36,0],['一樓大堂',0,-2.62,0],
  ['櫃檯',-1.32,-7.84,0],['樓梯口',5,-1.15,0],['二樓迴廊',4.86,-8.83,1],['東客房',2.95,-2,1],
  ['西客房',-3.05,-2.2,1],['烏篷船旁',-5.8,7.1,0]];
 const label=(txt,t=1.9)=>{ui.textContent=txt;ui.hidden=!txt;timeout=t};
 function setPause(){
  by('auto').textContent=tour?'中止試走':'全程試走';
  by('pick').textContent=goal&&!tour?'停步':'選地點';
 }
 function cancel(){
  tour=false;queue=[];route=[];goal=null;dwell=0;targetName='';label('');setPause();
 }
 function target(point,name=''){
  route=Nav.path(pos,point);
  if(route===null){cancel();label('這裡走不過去，請點選路面。');return}
  goal={...point};targetName=name;setPause();
 }
 function visit(i){
  let [name,x,z,f]=stops[i];target({x,z,f},name);
 }
 function reset(){
  cancel();keys.clear();sprint=false;by('fast').textContent='跑步';by('fast').classList.remove('on');
  if(close)toggleModel();
  if(acting)endAct();
  stance=0;sizes(false);
  pos={x:0,z:21,f:0};speed=0;mileage=0;view=vec(0,1.08,20.64);heading=1.35;
  slider=zoom;az=.41;elev=.578;setMenu(false);
 }
 function play(){
  if(tour){cancel();return}
  reset();tour=true;queue=[2,3,5,6,7,8,6,5,3,2,0];dwell=0;setPause();
 }
 const stone=supportY;
 const ripple=new T.Mesh(new T.RingGeometry(.945,1,48),new T.MeshBasicMaterial({color:0xffedab,transparent:true,opacity:.69,depthWrite:false,side:T.DoubleSide}));
 scene.add(ripple);let rippleAge=4;
 const pressed=(a,b)=>+(keys.has(a)||keys.has(b));
 const screenVec=(x,z)=>[x*Math.cos(az)+z*Math.sin(az),-x*Math.sin(az)+z*Math.cos(az)];
 function walk(dt){
  let ix=pressed('KeyD','ArrowRight')-pressed('KeyA','ArrowLeft'),iz=pressed('KeyS','ArrowDown')-pressed('KeyW','ArrowUp');
  const stairs=pos.x>4&&pos.x<6&&pos.z< -1.85&&pos.z> -8.1;
  const fast=!tour&&(sprint||pressed('ShiftLeft','ShiftRight')),pace=stairs?(fast?2.74:2.12):fast?SCALE.run:SCALE.walk;
  runRequested=!!fast;
  let go=pace*dt,dx=0,dz=0,d=0;
  if(tour&&goal===null){
   dwell-=dt;
   if(dwell<=0){if(queue.length)visit(queue.shift());else{cancel();label('已走回南岸　·　全程 '+mileage.toFixed(1)+' 公尺',3)}}
  }
  if(ix||iz){
   const [a,b]=screenVec(ix,iz),n=go/Math.hypot(ix,iz),q=Nav.step(pos,a*n,b*n);
   dx=q.x-pos.x;dz=q.z-pos.z;d=Math.hypot(dx,dz);pos=q;
  }else if(goal){
   while(route.length&&go>1e-7){
    let p=route[0],a=p.x-pos.x,b=p.z-pos.z,L=Math.hypot(a,b);
    if(L>1e-8){dx=a;dz=b}
    let moved=Math.min(go,L);go-=moved;d+=moved;
    if(moved===L){pos=route.shift()}
    else{
     let q=Nav.step(pos,a*moved/L,b*moved/L);
     if(Math.hypot(q.x-pos.x,q.z-pos.z)<moved-.00001){cancel();label('前方受阻，請重新選擇落腳處。');break}
     pos=q;
    }
   }
   if(goal&&!route.length){
    goal=null;setPause();dwell=targetName.includes('客房')?1.8:targetName==='樓梯口'?.28:targetName==='石橋中央'?0:1;
    if(tour&&targetName==='客棧門前')dwell=1.55;
   }
  }
  mileage+=d;
  if(d>.000001){
   let delta=Math.atan2(dx,dz)-heading;
   heading+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*23));
  }
  speed=d>1e-6?pace:0;
  return d;
 }
 function update(dt){
  if(timeout>0&&(timeout-=dt)<=0)ui.hidden=true;
  const n=Math.max(1,Math.ceil(dt*125)),sub=dt/n;
  for(let i=0;i<n;i++){
   clock+=sub;rippleAge+=sub;
   const d=close||acting?0:walk(sub);
   const {x,z,f}=pos,y=ground(x,z,f);
   hero.move(d,close||acting?0:speed,size,x>4&&x<6&&z< -2&&z> -8,runRequested);
   const damp=(a,b,r)=>T.MathUtils.damp(a,b,r,sub);
   view.x=damp(view.x,x,13);view.z=damp(view.z,z-.36,13);view.y=damp(view.y,y+1.08,11);
   slider=damp(slider,zoom,11);
   az=.41;elev=close?.025:.578;
  }
 }
 // Inspect the exact same cels as the map, at their original aspect ratio.
 const studio=new T.Scene();studio.background=new T.Color(0xecd4ab);
 const key=new T.DirectionalLight(0xffefcc,2.24),fill=new T.HemisphereLight(0xfff7ee,0xf9cfbe,1.94);
 studio.add(key,fill,key.target);
 const paper=document.createElement('canvas');paper.width=paper.height=512;
 const pctx=paper.getContext('2d');
 const g=pctx.createRadialGradient(255,202,0,256,256,358);
 g.addColorStop(0,'#fff4d8');g.addColorStop(.52,'#efdcbb');g.addColorStop(1,'#b89772');
 pctx.fillStyle=g;pctx.fillRect(0,0,512,512);
 for(let i=0;i<36000;i++){
  pctx.fillStyle=i%2?'#7a34130a':'#fffffe15';pctx.fillRect(512*Math.random(),512*Math.random(),Math.random()*3,1);
 }
 studio.background=new T.CanvasTexture(paper);studio.background.colorSpace=T.SRGBColorSpace;
 const blob=document.createElement('canvas');blob.width=blob.height=128;
 const bctx=blob.getContext('2d'),sh=bctx.createRadialGradient(64,64,0,64,64,64);
 sh.addColorStop(0,'#2d1512bb');sh.addColorStop(.46,'#321a1466');sh.addColorStop(1,'#36151100');
 bctx.fillStyle=sh;bctx.fillRect(0,0,128,128);
 const contact=new T.Mesh(new T.PlaneGeometry(.98,.62),new T.MeshBasicMaterial({map:new T.CanvasTexture(blob),transparent:true,depthWrite:false}));
 contact.rotation.x=-PI/2;scene.add(contact);
 function resize(){
  renderer.setPixelRatio(Math.min(devicePixelRatio,2,2140/innerWidth));
  renderer.setSize(innerWidth,innerHeight);
 }
 function render(){
  const {x,z,f}=pos, y=ground(x,z,f),aspect=innerWidth/innerHeight;
  let hh=close?1.48:4.6/slider;
  if(aspect<1.16)hh*=Math.min(1.55,Math.sqrt(1.16/aspect));
  if(close&&stance>=9&&aspect<.8)hh=Math.max(hh,1.77/aspect);
  const center=close?vec(x,y+1.01,z):view.clone();
  if(!close)hh=scroll.frame(clock,x,y,z,f,center,hh,aspect);
  Object.assign(camera,{left:-hh*aspect,right:hh*aspect,top:hh,bottom:-hh});
  camera.updateProjectionMatrix();

  if(close&&stance>=9){
   center.addScaledVector(vec(Math.cos(az),0,-Math.sin(az)),(aspect<.8?.42:.22)*hh*aspect);
  }
  const dir=vec(Math.cos(elev)*Math.sin(az),Math.sin(elev),Math.cos(elev)*Math.cos(az));
  camera.position.copy(center).addScaledVector(dir,40);camera.lookAt(center);camera.updateMatrixWorld();
  const ratio=close?1:size;
  const off=hero.display(az,elev,close||acting?angle:heading-az,close||acting?stance:null,clock,ratio,close);
  let sx=x+Math.cos(az)*off,sz=z-Math.sin(az)*off;
  let sy=close?y:stone(sx,sz,f);
  // A wide stance next to a stair wall cannot transfer support through that wall.
  if(!close&&(Math.abs(sy-y)>.23||((x>4&&x<6&&z<-2&&z>-8)!==(sx>4&&sx<6&&sz<-2&&sz>-8)&&Math.min(Math.abs(z+2),Math.abs(z+8))>.2))){
    sx=x;sz=z;sy=stone(x,z,f);
  }
  footPoint.set(sx,sy,sz);
  hero.rig.position.set(x,sy,z);
  const onStep=!close&&sx>=4&&sx<=6&&sz<=-1.98&&sz>=-8;
  contact.position.set(onStep?sx:x+(sx-x)*.45,sy+.007,onStep?sz:z+(sz-z)*.45);contact.rotation.x=-PI/2;
  contact.scale.set(ratio*(speed>0&&!onStep?1.27:1),ratio*(onStep?.43:1),1);
  if(!close&&sz>8&&sz<18)contact.rotation.x+=Math.atan(.096*(sz-13));
  if(close){key.target.position.copy(center);key.position.copy(center).add(vec(5*Math.sin(az-.76),6,5*Math.cos(az-.76)))}
  else{
   sun.target.position.set(0,0,Math.floor((z+4)/8)*8);
   sun.position.copy(sun.target.position).add(vec(-12,24,15));
   sunlight.update(clock,x,y,z,f);
   ripple.visible=rippleAge<.7;
   if(ripple.visible){ripple.scale.setScalar(.072+rippleAge*.95);ripple.material.opacity=1-rippleAge/.7}
  }
  renderer.render(close?studio:scene,camera);hud();
 }
 function hud(){
  let {x,z,f}=pos,y=ground(x,z,f);
  const label=close?'沈長風':z>=8?'柳岸石橋':'周家客棧';
  let loc=close?hero.describe():f?z<-5?'二樓迴廊':x>0?'東客房':'西客房':y>0&&z<0?'木梯':z<=0?'一樓大堂':z<8?'門前石街':z<18?'橋上':'南岸';
  by('scene').textContent=(plates.runB?'B 微 Q':'A 原比例')+' · '+loc;by('location').textContent=label;
  by('stats').hidden=by('scales').hidden=!measure;
  if(!measure)return;
  const shown=SCALE.height*(close?1:size);
  by('stats').innerHTML='<b>顯示 '+shown.toFixed(2)+' m</b>　'+speed.toFixed(1)+' m/s<br>行程 '+mileage.toFixed(1)+' m　標高 '+y.toFixed(2)+' m';
  const marks=[];
  function ruler(x,y,z,h,caption){
   const p=vec(x,y,z).project(camera),q=vec(x,y+h,z).project(camera);
   const u=(p.x+1)*innerWidth*.5,v=(1-q.y)*innerHeight*.5;
   if(u<8||u>innerWidth-99||v<3||v>innerHeight-100)return;
   marks.push('<div class="ruler" style="left:'+u+'px;top:'+v+'px;height:'+((q.y-p.y)*innerHeight*.5)+'px"><span>'+caption+'</span></div>');
  }
  ruler(x+.47*Math.cos(az),footPoint.y,z-.47*Math.sin(az),shown,shown.toFixed(2)+' m');
  if(!close){
   if(z>=1.48&&z<10)ruler(-1.17,0,0,2.15,'門 2.15 m');
   if(z<1.48&&!f&&y<1.72)ruler(-3.4,0,-3,.76,'桌 0.76 m');
   if(f)ruler(-3.76,3.4,-5,2.15,'門 2.15 m');
  }
  by('scales').innerHTML=marks.join('');
 }
 function setMenu(on){by('places').hidden=!on;by('pick').setAttribute('aria-expanded',String(on))}
 const pages=[[0,1,2,3,4],[5,6,7,8],[9,10,11,12]];
 function showAction(i){
  hero.stepFrame(i===4&&stance===4);stance=i;tab=stance>=9?2:stance>=5?1:0;
  by('poses').innerHTML=pages[tab].map(j=>'<button data-pose="'+j+'" class="'+(j===i?'on':'')+'">'+hero.actions[j]+'</button>').join('');
  for(const b of by('tabs').children)b.classList.toggle('on',+b.dataset.tab===tab);
  by('portrait').hidden=!(close&&tab===2);
  if(!by('portrait').hidden){
   by('portrait').style.backgroundImage='url('+(plates.clearMood||plates.mood||plates.feeling)+')';
   by('portrait').style.backgroundPosition=((stance-9)*100/3)+'% 100%';
   by('portrait').setAttribute('aria-label','沈長風・'+hero.actions[i]);
  }
 }
 function changeTurn(n){
  if(!tab)angle=Math.round(angle*4/PI+n)*PI/4;
  else angle=Math.atan2(Math.sin(angle),Math.cos(angle))<0?PI/4:-PI/4;
 }
 function sizes(open){
  by('sizePanel').hidden=!open;by('sizes').setAttribute('aria-expanded',String(open));
  by('sizes').classList.toggle('on',open);
  by('viewSize').textContent=Math.round(zoom*100)+'%';
  by('heroSize').textContent=Math.round(size*100)+'%';
 }
 by('sizes').onclick=()=>sizes(by('sizePanel').hidden);
 by('sizePanel').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.hero)size=clamp(Math.round(size*100+5*(+b.dataset.hero))/100,.75,1);
  if(b.dataset.zoom)zoom=clamp(Math.round(zoom*100+10*(+b.dataset.zoom))/100,.75,1.8);
  sizes(true);
 };
 function syncMode(){
  document.body.classList.toggle('studio',close);
  document.body.classList.toggle('acting',acting);
  by('model').textContent=close?'回到路上':'近看長風';
  by('expression').hidden=by('sizes').hidden=close;
  by('expression').classList.toggle('on',acting);
  by('posebar').hidden=!close&&!acting;
  by('finish').textContent=close?'返回':'收起';
  sizes(false);setMenu(false);keys.clear();speed=0;cancel();
  showAction(stance);
 }
 function endAct(){acting=false;stance=0;syncMode()}
 function toggleModel(){
  if(!close&&!acting){angle=PI/4;stance=0}
  close=!close;
  (close?studio:scene).add(hero.rig,contact);
  syncMode();
 }
 by('measure').onclick=()=>{measure=!measure;by('measure').classList.toggle('on',measure)};
 by('model').onclick=toggleModel;
 by('expression').onclick=()=>{
  if(acting){endAct();return}
  acting=true;angle=PI/4;stance=9;syncMode();
 };
 by('posebar').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='finish'){if(close)toggleModel();else endAct()}
  else if(b.dataset.turn)changeTurn(+b.dataset.turn);
  else if(b.dataset.tab!==undefined){angle=PI/4;showAction(pages[+b.dataset.tab][0])}
  else showAction(+b.dataset.pose);
 };
 by('reset').onclick=reset;by('auto').onclick=play;
 by('pick').onclick=()=>{if(goal&&!tour)cancel();else setMenu(by('places').hidden)};
 by('fast').onclick=()=>{if(tour)cancel();sprint=!sprint;by('fast').classList.toggle('on',sprint);by('fast').textContent=sprint?'改走路':'跑步'};
 stops.forEach(([name],i)=>{
  let b=document.createElement('button');b.textContent=name;by('places').append(b);
  b.onclick=()=>{cancel();setMenu(false);visit(i)};
 });
 function click(px,py){
  if(acting)endAct();
  sizes(false);
  // Intersect the true height field, including the bridge and stair flight.
  const ray=new T.Raycaster();ray.setFromCamera({x:px/innerWidth*2-1,y:1-py/innerHeight*2},camera);
  const p=vec(),floor=+(pos.f||ground(pos.x,pos.z,pos.f)>1.72);
  let best=null;
  for(let h=3.4;h>=-.0001;h-=.01){
   ray.ray.at((h-ray.ray.origin.y)/ray.ray.direction.y,p);
   const {x,z}=p,stair=x>4&&x<6&&z>-8&&z<-2,f=stair?0:floor;
   if(Math.abs(h-ground(x,z,f))<.01&&Nav.valid(x,z,f)){best={x,z,f};break}
  }
  cancel();
  if(!best){label('請選擇能落腳的地方。',1.2);return}
  target(best);
  rippleAge=0;const {x,z,f}=best;
  ripple.position.set(x,stone(x,z,f)+.036,z);
  ripple.rotation.x=-PI/2+(z>8&&z<18?Math.atan(.096*(z-13)):0);
 }
 let drag=null;
 world.addEventListener('pointerdown',e=>{
  setMenu(false);
  if(e.button!==0)return;
  if(close){drag=e.clientX;world.setPointerCapture(e.pointerId)}
  else click(e.clientX,e.clientY);
 });
 world.addEventListener('pointermove',e=>{if(drag!==null){angle-=(e.clientX-drag)*.012;drag=e.clientX}});
 world.addEventListener('lostpointercapture',()=>drag=null);
 world.addEventListener('wheel',e=>{
  e.preventDefault();if(!close){zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.75,1.8);sizes(!by('sizePanel').hidden)}
 },{passive:false});
 const ixKey=c=>['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(c);
 addEventListener('keydown',e=>{
  if(e.code==='Escape'){close?toggleModel():acting?endAct():cancel();sizes(false);setMenu(false);return}
  if(e.code.startsWith('Arrow')||['KeyW','KeyA','KeyS','KeyD'].includes(e.code)){
   e.preventDefault();if(close){
    if(e.repeat)return;
    if(ixKey(e.code))changeTurn(['ArrowLeft','KeyA'].includes(e.code)?-1:1);
    else showAction((stance+(['KeyW','ArrowUp'].includes(e.code)?-1:1)+hero.actions.length)%hero.actions.length);
    return
   }
   if(acting)endAct();cancel();setMenu(false);
  }
  keys.add(e.code);
 });
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>keys.clear());
 addEventListener('resize',resize);
 reset();resize();update(0);render();by('wait').hidden=true;
 let last=0;
 document.addEventListener("visibilitychange",()=>last=0);
 function loop(t){
  if(!document.hidden){update(last?Math.min((t-last)/1000,.2):0);render()}
  last=t;requestAnimationFrame(loop);
 }
 if(!manual)requestAnimationFrame(loop);
 else window.probe={
  play,visit,reset,click,update,render,
  set(x,z,f=0,h=2.42){cancel();pos={x,z,f};heading=h;view.set(x,ground(x,z,f)+1,z);update(1);render()},
  step(t,draw=true){update(t);if(draw)render();return this.read()},
  read(){return {...pos,size,zoom,stance,close,acting,cel:hero.rig.children[0].name,feet:footPoint.toArray(),y:ground(pos.x,pos.z,pos.f),tour,goal,targetName,remaining:queue.length,clock,heading,speed,mileage,visible:hero.rig.visible,zone:by('scene').textContent,calls:renderer.info.render.calls,tri:renderer.info.render.triangles}},
  hero,scene,renderer,camera,footPoint
 };
}
function failGame(e){by('wait').innerHTML='無法啟動試走<small>請使用支援 WebGL 2 的瀏覽器，並開啟硬體加速。</small>';console.error(e);throw e}
loadPaint().then(runGame).catch(failGame);
