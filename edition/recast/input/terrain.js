// The map is the painting. The walkable mask and quest anchors never enter this layer.
function drawMap(c,big=false){
 const {width,height}=c.canvas,unit=big?30:37;
 c.save();c.setTransform(1,0,0,1,0,0);
 c.imageSmoothingQuality='high';
 c.drawImage(assets[s.place],0,0,width,height);
 c.translate(clamp(s.x/W*width,unit*.51,width-unit*.51),clamp(s.y/(z.height||H)*height,unit*.51,height-unit*.51));
 c.shadowColor='#271606';c.shadowBlur=6;c.rotate(s.bearing??(s.dir<0?Math.PI:0));
 c.scale(unit/2,unit/2);
 c.beginPath();c.moveTo(1,0);c.lineTo(-.83,.6);c.lineTo(-.48,0);c.lineTo(-.83,-.6);c.closePath();
 c.lineJoin='round';c.lineWidth=.35;c.strokeStyle='#502412';c.stroke();
 c.lineWidth=.20;c.strokeStyle='#fff6cd';c.stroke();
 c.shadowBlur=0;c.fillStyle='#bf2114';c.fill();
 c.beginPath();c.moveTo(1,0);c.lineTo(-.48,0);c.lineTo(-.83,-.6);c.closePath();
 c.fillStyle='#ffad47';c.fill();c.restore();
}
let pointer=null,press=null;
function worldPoint(p){return point(cam.x+vw*p.x,cam.y+vh*p.y)}
function hitAt(q){
 if(!Court.active()&&s.place==='town'&&Math.abs(q.x-171)<12&&Math.abs(q.y-102)<17)return getSpot('inn');
 if(!Court.active()&&s.place==='town'&&Math.abs(q.x-462)<12&&Math.abs(q.y-145)<16)return getSpot('herb');
 let best=1,choice;
 for(const a of spots){
   if(a.ambient)continue;
   const body=a.kind==='npc'||a.kind==='cat',h=body?actorHeight(a):0;
   const r=a.kind==='cache'?(a.id==='cabinet'?38:20):indoor()?38:a.kind==='exit'?21:['notice','tales'].includes(a.id)?17:a.kind==='chest'?16:a.kind==='gate'||a.kind==='door'?19:11;
   const dx=(q.x-a.x)/(body?Math.max(10,h*.35):r);
   const dy=(q.y-a.y+h*.47)/(body?h*.57:r);
   const score=dx*dx+dy*dy;
   if(score<best){best=score;choice=a}
 }
 return choice;
}
// Share one classification across sprites, their nameplates and the maps.
function setCue(el,a){
 const cue=!a?'':a.kind==='npc'||a.kind==='cat'?'talk':'inspect';
 if((el.dataset.cue||'')===cue)return;
 if(cue)el.dataset.cue=cue;
 else delete el.dataset.cue;
}
function clearHover(){
 pointer=null;cv.classList.remove('aim');setCue(cv,null);
}
function faceCursor(){
 const q=pointer&&worldPoint(pointer),a=q&&!busy()&&!gate?hitAt(q):null;
 cv.classList.toggle('aim',!!a);
 setCue(cv,a);
 return a;
}
// Scenery uses world-space offsets. Actors follow the same transform from their feet.
// Reserve for the longest label even after the player opens a chest.
function plaque(a){
 const margin=indoor()?W:600;
 const dx=({deskBox:-36,paper:28,herb:14})[a.id]||0;
 const dy=({well:20,tally:-23,sign:22,deskBox:-18,paper:0,drawer:10,
   cabinet:-18,tales:-28,notice:-28,herb:-22,cloth:-14})[a.id] ??
   (a.kind==='chest'||a.prop==='box'?-26:indoor()?-19:-14);
 const pad=margin*(.011+Math.max(a.label.length,a.kind==='chest'?3:0)*.0057+
   (['exit','gate','door'].includes(a.kind)?.0072:0));
 return point(clamp(a.x+dx,pad,W-pad),clamp(a.y+dy,12,H-12));
}
// Names have exactly one parent in the scene. Overlap changes depth only.
function marks(){
 const selected=faceCursor();
 for(const a of spots){
   if(a.ambient)continue;
   const el=a.btn, actor=actors.includes(a);
   const p=actor?point(a.x,a.y-actorHeight(a)-(indoor()?15:8)):plaque(a);
   const x=(p.x-cam.x)/vw,y=(p.y-cam.y)/vh;
   el.hidden=x<0||x>1||y<0||y>1;
   if(el.hidden)continue;
   el.classList.toggle('hot',a===selected);
   el.style.left=x*100+'%';el.style.top=y*100+'%';
   el.style.zIndex=a===selected?'4':el.classList.contains('goal')?'3':actor?'1':'2';
 }
}
function landing(c,t){
 if(!press)return;
 const f=Math.max(0,(t-press.time)/(reduce?190:510));
 if(f>=1){press=null;return}
 c.save();c.translate(press.x,press.y);c.scale(vw/400,vw/680);
 // A washed outer rim and a second, delayed glint. No path or endpoint pin.
 for(const lag of reduce?[0]:[0,.19]){
   if(f<lag)continue;
   const u=(f-lag)/(1-lag),r=reduce?6:2+(lag?9:13)*(1-(1-u)**2);
   c.globalAlpha=(1-u*u)*(lag?.55:.84);
   const ink=c.createRadialGradient(0,0,0,0,0,r+1);
   ink.addColorStop(0,'#ffe7a508');ink.addColorStop(.74,'#ffe09722');
   ink.addColorStop(.94,'#f9da8e63');ink.addColorStop(1,'#8a4a1800');
   c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=ink;c.fill();
   c.strokeStyle='#6b390fb0';c.lineWidth=1.18;c.stroke();
   c.strokeStyle='#ffedb8';c.lineWidth=.63;c.stroke();
 }
 c.restore();
}
function mapExit(q){
 return spots.find(a=>!a.ambient&&a.kind==='exit'&&distance(q,a.dest)<22);
}
function walkTo(q,fromMap){
 const a=fromMap?mapExit(q):hitAt(q);
 if(a)return go(a);
 const end=nav.snap(q);
 if(distance(end,q)>(indoor()?85:36))return;
 halt(false);path=nav.route(s,end);tell('');
 if(path.length)press={...q,time:performance.now()};
}
function bindMap(map){
 const location=e=>{const p=pick(e);return point(W*p.x,(z.height||H)*p.y)};
 map.onpointermove=e=>setCue(map,z&&!locked&&!gate&&mapExit(location(e)));
 map.onpointerleave=()=>setCue(map,null);
 map.onclick=e=>{
   const dest=location(e);
   closePanel();setCue(map,null);
   if(!gate&&!busy())walkTo(dest,true);
 };
}
function outdoorWidth(){
 return clamp(s.view||(inRed()?s.place==='village'?334:s.place==='pier'?500:555:Math.round(cv.clientWidth*.28)),VIEW,600);
}
function zoom(delta,reset=false){
 if(!z||Court.active()||indoor()||busy()||gate)return;
 if(!reset)s.view=clamp(vw+delta,VIEW,600);
 vw=outdoorWidth();vh=vw*9/16;resize();cam=focusPoint(s);save();
}
function controls(){
 cv.onpointermove=e=>{pointer=pick(e);faceCursor()};
 cv.onpointerleave=cv.onpointercancel=clearHover;
 cv.onclick=e=>{if(!busy()&&!gate)walkTo(worldPoint(pick(e)),false)};
 cv.addEventListener('wheel',e=>{
  if(e.ctrlKey||busy()||gate||indoor())return;
  e.preventDefault();zoom(clamp(e.deltaY,-100,100)*.46);
 },{passive:false});
}

// The foot of the garden steps is separated from the road by a creek.
// Continue its existing plank deck over the gap using the original paint.
function paintCrossing(c){
 const img=assets[s.place];
 // A second boardwalk reaches the peach tree across the rock outcrop.
 // Draw each span between its ground endpoints, overlapping the joins.
 for(const [x,y,x2,y2] of z.crossing){
   c.save();
   c.translate(x,y);
   c.transform((x2-x)/40,(y2-y-6)/40,0,1,0,0);
   c.beginPath();c.moveTo(0,0);c.lineTo(7,-6);c.lineTo(48,0);
   c.lineTo(42,9);c.lineTo(0,4);c.closePath();c.clip();
   c.drawImage(img,834,664,100,46,0,-9,50,23);
   c.restore();
 }
}

// Composite the sill, never the full rectangular texture. Protect the face when
// walking behind a tall arch and taper the correction at both ends of the path.
function paintOverhang(c){
 const img=assets[s.place];
 for(const [front,polygon,rail] of z.foreground){
   const xs=polygon.filter((_,i)=>i%2===0),ys=polygon.filter((_,i)=>i%2);
   const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
   if(x>cam.x+vw||x+w<cam.x||y>cam.y+vh||y+h<cam.y)continue;
   const overlap=[s,...actors].filter(a=>a.x>x-15&&a.x<x+w+15&&a.y>=y-6&&a.y<front&&a.y-actorHeight(a)<y+h);
   if(!overlap.length)continue;
   c.save();c.beginPath();
   for(let i=0;i<polygon.length;i+=2)c.lineTo(polygon[i],polygon[i+1]);
   c.closePath();c.clip();
   if(!rail){
     const near=overlap.includes(s)?s:overlap[0],d=actorHeight(near);
     // Draw in small bands only within the lintel, with the face nearly clear.
     for(let j=0;j<h;j+=3){
       const v=clamp((y+j-near.y+d)/d,0,1);
       c.globalAlpha=.09+.64*v*v;
       c.drawImage(img,x*2,(y+j)*2,w*2,6,x,y+j,w,3);
     }
   }else c.drawImage(img,x*2,y*2,w*2,h*2,x,y,w,h);
   c.restore();
 }
}
