'use strict';
const $=id=>document.getElementById(id),cv=$('plane'),c=cv.getContext('2d'),sim=Walk.simulation(),player=sim.player;
let secretOpen=false;
const fullNav=sim.nav[0];
sim.nav[0]=Streets.build(Plan.covered);
function reveal(){
 if(secretOpen)return;
 secretOpen=true;sim.nav[0]=fullNav;
 notify('石龕後有風。推開鬆石，暗道開了。');
}
function isSecret(s){return Plan.secret.some(k=>s===Plan.stops[k])}
let W,H,dpr,zoom,centre=[7,-1],tracking=false,selected=0,progress=0,running=false,paused=false,tourActive=false;
let labels=[],timer,tourPath=[],drag,keys=new Set(),time=0;
const face='"Noto Serif TC","Noto Serif CJK TC","Songti TC",PMingLiU,serif';
const pos=([x,y])=>[W/2+zoom*(x-centre[0]),H/2+zoom*(y-centre[1])];
const at=(x,y)=>[centre[0]+(x-W/2)/zoom,centre[1]+(y-H/2)/zoom];
const fmt=n=>n.toFixed(n<10?1:0)+' 公尺';
function notify(t){
 clearTimeout(timer);$('toast').textContent=t;$('toast').hidden=false;
 timer=setTimeout(()=>$('toast').hidden=true,1900);
}
function focus(on){
 tracking=on;$('focus').classList.toggle('on',on);$('whole').classList.remove('on');
 if(on){centre=player.p.slice();zoom=Math.max(zoom,Math.min(W/36,H/28))}
}
function overview(){
 focus(false);$('whole').classList.add('on');
 centre=player.floor?[.5,-14]:[29,-18];
 zoom=player.floor?Math.min(W/22,H/16):Math.min(W/154,H/137);
}
function reset(){
 sim.reset();Object.assign(player,{floor:0,p:[0,-4],metres:0,facing:[0,-1]});
 centre=[8,-1];zoom=Math.min(W/84,H/56);
 focus(false);progress=0;running=paused=tourActive=false;selectTour(selected);
}
function resize(){
 const box=cv.getBoundingClientRect();
 W=box.width;H=box.height;dpr=Math.min(2,window.devicePixelRatio||1);
 cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);
 zoom=zoom||Math.min(W/84,H/56);
}
function changeZoom(factor,x=W/2,y=H/2){
 const p=at(x,y);
 zoom=Math.max(Math.min(W/138,H/140),Math.min(58,zoom*factor));
 if(!tracking){centre=[p[0]-(x-W/2)/zoom,p[1]-(y-H/2)/zoom];focus(false)}
}
function stop(){
 running=paused=tourActive=false;sim.stop();
 $('start').textContent='開始試走';
}
function highlight(){
 const list=$('list'),btn=list.children[progress];
 for(const b of list.children)b.classList.toggle('active',b===btn);
 if(btn)list.scrollTop=Math.max(0,btn.offsetTop-list.children[0].offsetTop-list.clientHeight*.36);
}
function goHere(id){
 stop();focus(true);
 let target=Plan.stops[id==='stairs'?'landing':id==='landing'?'stairs':id];
 if(!secretOpen&&isSecret(target)){
   notify('先到舊石龕找暗道');
   sim.go([Plan.stops.cache],()=>{reveal();sim.go([target])});return;
 }
 sim.go([target],(q,last)=>{if(last)notify('已抵達　'+target.name)});
}
function start(){
 if(running){running=false;paused=true;$('start').textContent='繼續試走';return}
 if(!paused){
  if(progress>=tourPath.length)progress=0;
  if(!secretOpen&&isSecret(Plan.stops[tourPath[progress]]))progress=tourPath.indexOf('cache');
  sim.go(tourPath.slice(progress).map(id=>Plan.stops[id]),(q,done)=>{
    if(q===Plan.stops.cache&&selected===5)reveal();
    if(q===Plan.stops[tourPath[progress]])progress++;
    if(done){stop();notify('走完了　'+Plan.tours[selected][0]);$('start').textContent='再走一次'}
    highlight();
  });
 }
 paused=false;running=tourActive=true;$('start').textContent='暫停試走';focus(true);highlight();
}
function selectTour(i){
 stop();selected=i;progress=0;
 const [name,about,ids]=Plan.tours[i];tourPath=ids;
 $('title').textContent=name;$('about').textContent=about;
 [...document.querySelectorAll('.tours button')].forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
 $('list').replaceChildren();
 for(const [j,id] of ids.entries()){
  const btn=document.createElement('button'),s=Plan.stops[id];
  const prev=Plan.stops[ids[j-1]];
  let len=0;
  if(prev){
   let p=prev.p;
   if(prev.floor!==s.floor)len=Math.hypot(3.1,Walk.dist(p,s.p));
   else for(const q of (s.floor?sim.nav[1]:fullNav).route(p,s.p)){len+=Walk.dist(p,q);p=q}
  }
  btn.innerHTML='<b>'+String(j+1).padStart(2,'0')+'</b>'+s.name+'<small>'+(j?fmt(len):'起點')+'</small>';
  btn.onclick=()=>{goHere(id);progress=j;highlight()};$('list').append(btn);
 }
 highlight();
}
for(const [i,[name]] of Plan.tours.entries()){
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>selectTour(i);
 document.querySelector('.tours').append(b);
}
const line=(pts,width,color)=>{
 c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
 c.lineWidth=width;c.strokeStyle=color;c.stroke();
};
function rect(data,fill,edge,weight=.1){
 c.fillStyle=fill;c.fillRect(...data);
 if(edge){c.strokeStyle=edge;c.lineWidth=weight;c.strokeRect(...data)}
}
const blocks=[[-9,-21,18,13.5],[21,-17,9,10],[31,-15,8,8],[27,10.2,6,5],
 [46,-11,7,7],[54,-11,9,7],[48,3,5,5],[55,3,5,5],[50,-22,9,5],
 [-39,-18,7,12],[-34,16,9,5],[-10,-59,7,4],[-9,16,6,3],[22,25,5,7]];
function drawFloor(floor){
 const f=!floor&&!secretOpen?Plan.covered:Plan.floors[floor];
 const ground=c.createLinearGradient(0,-75,0,36);
 ground.addColorStop(0,'#a9aa89');ground.addColorStop(.4,'#c0c09f');ground.addColorStop(.52,'#dfcca5');ground.addColorStop(.84,'#dfcca5');ground.addColorStop(1,'#c4bc8c');
 rect([-500,-500,1000,1000],floor?'#bf9d79':ground);
 if(!floor){
  c.save();
  // Land-use shading. Every road is painted from its actual collision width.
  for(const [x,y,w,h] of [[2,-59,21,16],[59,-68,21,15],[-1,29,16,6],[24,31,13,6]]){
    for(let i=0;i<7;i++){
     c.beginPath();c.ellipse(x,y,w+i*1.3,h+i*1.1,-.22,0,Math.PI*2);
     c.lineWidth=.08;c.strokeStyle='#56623b39';c.stroke();
    }
  }
  rect([39,-83,62,42],'#74685045');
  rect([-21,-500,9,1000],'#689999');
  for(let x=-20.5;x<-12;x+=1.1){
   const a=[];for(let y=-100;y<90;y+=.5)a.push([x+.19*Math.sin(.46*y+x*.25),y]);
   line(a,.06,'#f4f3d756');
  }
  for(const b of blocks){
   rect(b,'#bd8e6570','#9465469c',.13);
   const [x,y,w,h]=b;rect([x+.37,y+.37,w-.74,h-.74],'#e4ba8f84','#f1d5a678');
  }
  c.restore();
 }
 c.lineJoin='round';c.lineCap='round';
 for(const [w,color] of [[.48,'#976c4d'],[.25,'#cda971'],[0,'#fff3d8']]){
  for(const r of f.roads)line(r.points,r.width+w,color);
  for(const [x,y,a,b] of f.rooms)rect([x-w/2,y-w/2,a+w,b+w],color);
 }
 if(!floor){
   for(const [a,y,b,w] of Plan.bridges){
    rect([a,y-w/2,b-a,w],y?'#d8ae7e':'#f9ecd0');
    for(let i=a;i<=b;i+=y?.54:1.3)line([[i,y-w/2],[i,y+w/2]],.075,'#86614187');
    for(const edge of [y-w/2,y+w/2])line([[a,edge],[b,edge]],.31,'#74492d');
   }
   for(const n of [-7.95,-7.45,-6.95])line([[-1.2,n],[1.2,n]],.075,'#896038');
 }
 for(const block of f.blocks)rect(block,'#a97751','#784225',.09);
 if(!floor){
  rect([12.45,-2.15,5.1,4.3],'#818557');
  if(zoom>=10)note('桃樹',[15,0],'#fff6d2',12.5,0,false);
 }
 rect([6.45,-13.65,1.8,4.25],'#be9464','#71412d');
 for(let i=-13.55;i< -9.53;i+=.42)line([[6.5,i],[8.2,i]],.055,'#74492d');
}
function note(label,p,color,size,dy,boxed=true,bg='#482a1ce6'){
 c.save();c.translate(...p);c.scale(1/zoom,1/zoom);
 c.font='600 '+size+'px '+face;c.textBaseline='middle';c.textAlign='center';
 const width=Math.ceil(c.measureText(label).width)+14;
 if(boxed){
   c.fillStyle=bg;c.strokeStyle='#c39961';c.lineWidth=1;
   c.beginPath();c.roundRect(-width/2,dy-size*.87,width,size*1.74,2);c.fill();c.stroke();
 }
 c.fillStyle=color;c.fillText(label,0,dy+.6);c.restore();
 return width;
}
function marker(p,name,hero,dir){
 const r=hero?Math.max(.43,10/zoom):Math.max(.34,5/zoom);
 c.save();c.translate(...p);c.beginPath();c.arc(0,0,r,0,2*Math.PI);
 c.fillStyle=hero?'#aa3622':'#445955';c.fill();
 c.lineWidth=1.5/zoom;c.strokeStyle='#ffebc5';c.stroke();
 if(hero){
   c.rotate(Math.atan2(dir[1],dir[0]));
   c.beginPath();c.moveTo(r*.75,0);c.lineTo(-r*.38,r*.46);c.lineTo(-r*.14,0);c.lineTo(-r*.38,-r*.46);c.closePath();
   c.fillStyle='#ffedbb';c.fill();
 }
 c.restore();
 if(hero||zoom>25)note(name,p,'#fff4d4',hero?14:12,-r*zoom-15,true,hero?'#8b3222':'#3c504aef');
}
const major=['front','pier','market','wood','cave','field','rescue','shrine','ferry','wolf','mill','kiln','bridge','herb','forge','stairs','meal','dye','well','garden','cart','pool','pine'];
function paint(){
 c.setTransform(dpr*zoom,0,0,dpr*zoom,dpr*(W/2-zoom*centre[0]),dpr*(H/2-zoom*centre[1]));
 drawFloor(player.floor);
 labels=[];
 const [px,py]=pos(player.p);
 const taken=[[px-24,py-49,px+24,py+12],[0,0,190,63],[W-70,H-111,W,H]];
 const active=Object.entries(Plan.stops).find(([,s])=>s===sim.target)?.[0];
 const people=$('crowd').checked&&!player.floor?sim.crowd.filter(n=>secretOpen||n.name!=='守洞人'):[];
 for(const n of people){
   const [x,y]=pos(n.p);
   marker(n.p,n.name,false,n.facing);
   if(zoom>25)taken.push([x-28,y-zoom*.34-28,x+28,y+9]);
 }
 for(const k of new Set([active,...major,...Object.keys(Plan.stops)])){
  const s=Plan.stops[k];
  if(!s||!secretOpen&&isSecret(s)||s.floor!==player.floor||zoom>25&&people.some(n=>n.name===s.name))continue;
  const [x,y]=pos(s.p),size=zoom<8?12:14;
  const dy=['well','tea','letter','landing','bridge','ferry','wolf','market'].includes(k)?20:-20;
  const w=size*s.name.length/2+9, box=[x-w,y+dy-14,x+w,y+dy+14];
  if(box[0]<2||box[2]>W-2||box[1]<2||box[3]>H-2)continue;
  if(taken.some(([a,b,u,v])=>box[2]>a&&box[0]<u&&box[3]>b&&box[1]<v))continue;
  taken.push(box);labels.push({box,k});
  note(s.name,s.p,'#fff1d1',size,dy,true,active===k?'#a33925':'#49301fea');
 }
 marker(player.p,'長風',true,player.facing);
 $('zone').textContent=sim.onStairs?'客棧樓梯':Plan.district(player.p,player.floor);
 const scale=[1,2,5,10,20,50].find(x=>x*zoom>=40)||50;
 $('scale').textContent=scale+' 公尺';$('scale').style.width=scale*zoom+'px';
 $('walked').textContent=fmt(player.metres);
}
const keysMove={ArrowDown:[0,1],ArrowUp:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0],KeyW:[0,-1],KeyS:[0,1],KeyA:[-1,0],KeyD:[1,0]};
window.addEventListener('keydown',e=>{
 if(document.querySelector('dialog[open]'))return;
 if(e.code==='Escape'){stop();keys.clear()}
 if(e.ctrlKey||e.metaKey||e.altKey||!keysMove[e.code]||e.target.tagName==='SELECT')return;
 e.preventDefault();keys.add(e.code);stop();if(!tracking)focus(true);
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>keys.clear());
cv.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 cv.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,from:centre.slice(),moved:false};
};
cv.onpointermove=e=>{
 if(!e.isPrimary||!drag)return;
 const x=e.clientX-drag.x,y=e.clientY-drag.y;
 if(!drag.moved&&Math.hypot(x,y)<5)return;
 drag.moved=true;focus(false);centre=[drag.from[0]-x/zoom,drag.from[1]-y/zoom];
};
cv.onpointercancel=()=>drag=null;
cv.onpointerup=e=>{
 if(!e.isPrimary||!drag)return;
 const click=!drag.moved;drag=null;
 if(!click)return;
 const {left,top}=cv.getBoundingClientRect(),x=e.clientX-left,y=e.clientY-top;
 const hit=labels.find(({box:[a,b,u,v]})=>a<=x&&u>=x&&b<=y&&v>=y);
 if(hit)return goHere(hit.k);
 const q=at(x,y),p=sim.nav[player.floor].snap(q);
 if(!p||Walk.dist(q,p)>1.15)return notify('請點淺色路面或地名');
 if(Walk.dist(p,Plan.stops[Plan.change[player.floor]].p)<.82)return goHere(Plan.change[player.floor]);
 stop();sim.go([{p,floor:player.floor}]);
};
cv.onwheel=e=>{e.preventDefault();changeZoom(Math.exp(-Math.sign(e.deltaY)*.19),e.offsetX,e.offsetY)};
$('home').onclick=reset;$('start').onclick=start;$('focus').onclick=()=>focus(!tracking);
$('whole').onclick=overview;$('plus').onclick=()=>changeZoom(1.3);$('minus').onclick=()=>changeZoom(1/1.3);
function tick(now){
 let dt=Math.min(.1,(now-time)/1000);time=now;
 const dir=keys.size?[...keys].reduce(([x,y],k)=>[x+keysMove[k][0],y+keysMove[k][1]],[0,0]):null;
 const floor=player.floor;
 while(!paused&&dt>0){
  const step=Math.min(dt,.025);
  sim.move(step,+$('pace').value,dir);
  sim.pedestrians(step,$('crowd').checked);dt-=step;
 }
 if(floor!==player.floor){focus(true);zoom=Math.min(W/(player.floor?21:37),H/(player.floor?18:29))}
 if(tracking)centre=player.p.slice();
 if(typeof refreshPanel==='function')refreshPanel();
 paint();requestAnimationFrame(tick);
}
resize();reset();new ResizeObserver(resize).observe(cv);requestAnimationFrame(tick);
