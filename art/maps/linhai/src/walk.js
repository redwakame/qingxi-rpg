const $=sel=>document.querySelector(sel), $$=sel=>Array.from(document.querySelectorAll(sel))
const scene=$('#scene'),ctx=scene.getContext('2d',{alpha:false})
function layer(w,h,read=false){const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d',{willReadFrequently:read})}
const town=new Image(),sprite=new Image(), R=4, actor=layer(64*R,68*R,true)
const level=layer(1536,1024),crown=layer(330,165,true),statusLabel=$('#status')
const start=[23.7,20.58],player={p:start.slice(),facing:0,flip:false,step:0,moving:false,wall:false}
const camera={x:0,y:0,z:2,scale:1,wide:false}, views={tree:'榕樹',roof:'屋簷',gate:'城門'}
const tests={
 tree:[[23.25,22.5],[10.98,22.9],[11,25.65],[16.05,26.38],[19.85,32.80]],
 roof:[[19,11.25],[19,8.95],[25.05,8.92],[27.95,6.54],[29.66,8.88],[24.7,8.8],[19.02,9.1],[18.79,11.83]],
 gate:[[18.97,11.42],[19.06,6.55],[19.05,4.35],[18.83,.71],[18.76,4.48],[19.07,7.3],[18.9,11.82]]}
let routeName='', path=[], manual=new Set(),touch=[0,0],padID=null,slow=false,showGrid=false,peek=false,
 W=0,H=0,dpr=1,memo='',lastNow=0,noticeTimer,dirty=true,paused=false,shade=0,overlap='',targeted=null,blockedMark=null,stageReady=false
// Each frame records painted bounds, body centre and boot baseline in atlas coordinates.
const clips=[
 [107,18,231,300,169],[410,17,531,300,468],[718,18,829,298,773],[1018,18,1135,300,1077],
 [117,327,223,611,174],[403,329,555,607,471],[723,329,828,607,776],[1016,331,1167,608,1085],
 [111,642,228,924,170],[413,641,533,925,473],[728,642,834,924,780],[1026,643,1138,924,1082],
 [114,957,228,1235,173],[405,957,546,1233,473],[723,957,834,1228,777],[1017,956,1154,1235,1082]]
const cycles=[[1,2,3,0],[1,2,3,2],[1,2,1,0],[1,2,3,0]]
const shoes=[[-35,36],[14],[10],[-4],[-20,24],[-44],[-4],[-46,44],[-35,36],[0],[1],[3],[-30,34],[-26],[-10],[-32]]
function pose(){
 const phase=Math.floor(player.step)%4, col=player.moving?cycles[player.facing][phase]:0
 return [player.facing*4+col,player.facing===2?col===1&&phase===2:player.flip]
}
function measure(p){return 47.5*(.958+.084*p[1]/1024)}
function groundLine(z,x){
 const a=z.front
 for(let i=1;i<a.length;i++)if(x<=a[i][0]){
   const [l,u]=a[i-1],[r,v]=a[i]
   return u+(v-u)*clamp((x-l)/(r-l),0,1)
 }
 return a[a.length-1][1]
}
function prepare(){
 const ghost=document.createElementNS('http://www.w3.org/2000/svg','svg')
 ghost.style.cssText='position:absolute;left:-4000px;top:0;visibility:hidden';document.body.appendChild(ghost)
 for(const z of zones){
  z.shape=new Path2D(z.d)
  const s=document.createElementNS(ghost.namespaceURI,'path'); s.setAttribute('d',z.d);ghost.appendChild(s)
  let b=s.getBBox();z.box=[b.x,b.y,b.x+b.width,b.y+b.height]
  z.leaf=z.name==='榕樹・枝葉'
  if(z.leaf){
   crown.drawImage(town,525,438,330,165,0,0,330,165)
   const pic=crown.getImageData(0,0,330,165),dt=pic.data
   for(let y=0,k=0;y<165;y++)for(let x=0;x<330;x++,k+=4){
    let red=dt[k],green=dt[k+1],blue=dt[k+2]
    let fill=crown.isPointInPath(z.shape,525+x+.5,438+y+.5)
    let leaf=green>blue*1.28&&green>red*.96&&red<236
    let core=fill&&((red<170&&blue<120)||green>red*.97||((x-163)/110)**2+((y-85)/46)**2<1)
    dt[k+3]=(core||(leaf&&(fill||y>48&&x<310||x>76&&x<222&&y<50)))?255:0
   }
   crown.putImageData(pic,0,0)
  }
 }
 ghost.remove()
 // Cached floor overlay: show physical road surfaces, including the space
 // behind opaque foreground art, and clip the square grid to those streets.
 let floorPath=new Path2D()
 for(let j=0;j<size;j++)for(let i=0;i<size;){
  if(!base[j*size+i]){i++;continue}
  let a=i;while(i<size&&base[j*size+i])i++
  floorPath.moveTo(...point(a/sub,j/sub))
  floorPath.lineTo(...point(i/sub,j/sub));floorPath.lineTo(...point(i/sub,(j+1)/sub))
  floorPath.lineTo(...point(a/sub,(j+1)/sub));floorPath.closePath()
 }
 level.save();level.clip(floorPath)
 level.fillStyle='rgba(16,181,153,.26)';level.fillRect(0,0,1536,1024)
 level.lineWidth=.9;level.strokeStyle='#09594fbd';level.beginPath()
 for(let i=0;i<=N;i++){
  level.moveTo(...point(i,0));level.lineTo(...point(i,N))
  level.moveTo(...point(0,i));level.lineTo(...point(N,i))
 }
 level.stroke();level.restore()
 const av=$('#avatar').getContext('2d');av.imageSmoothingQuality='high';av.drawImage(sprite,111,13,116,116,0,0,140,140)
}
function dot(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
function shadow(g,x,y,w,h,a){
 g.save();g.translate(x,y);g.rotate(.1);g.scale(w,h)
 let brush=g.createRadialGradient(0,0,.1,0,0,1)
 brush.addColorStop(0,'rgba(53,29,17,'+a+')');brush.addColorStop(.64,'rgba(65,34,18,'+a*.62+')');brush.addColorStop(1,'rgba(75,39,21,0)')
 dot(g,0,0,1,brush);g.restore()
}
function footRing(g,p,r,tint){
 g.lineWidth=1.25/camera.z;g.strokeStyle=tint;g.beginPath()
 for(let i=0;i<=32;i++){const a=Math.PI*i/16;g.lineTo(...point(p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r))}
 g.stroke()
}
function footInk(p){
 let [x,y]=point(...p)
 footRing(ctx,p,radius+.025,'#4c2b20');footRing(ctx,p,radius,'#ffed86')
 dot(ctx,x,y,2.7/camera.z,'#493222');dot(ctx,x,y,1.55/camera.z,'#fff9b8')
}
const inkCache={}
function countInk(){
 let pix=actor.getImageData(12*R,4*R,40*R,57*R).data,weight=0
 for(let k=3;k<pix.length;k+=16)weight+=pix[k]
 return weight
}
function paintActor(foot){
 const [x,y]=foot,h=measure(foot),[tile,flip]=pose(),[l,t,r,b,cx]=clips[tile]
 const s=h/283,k=flip?-1:1
 actor.setTransform(R,0,0,R,32*R,58*R);actor.clearRect(-32,-58,64,68)
 actor.save()
 shadow(actor,2.25,.35,h*.305,h*.087,.53)
 for(let u of shoes[tile])shadow(actor,k*u*s,.14,4.1,1.48,.56)
 actor.scale(k,1);actor.imageSmoothingQuality='high'
 actor.drawImage(sprite,l-3,t-3,r-l+7,b-t+7,(l-cx-3)*s,(t-b-4)*s,(r-l+7)*s,(b-t+7)*s)
 actor.restore()
 // Match the painted shadow in the arch and the thin band under the crown.
 const arch=clamp((265-y)/26,0,1)*clamp((y-190)/30,0,1)*clamp((43-Math.abs(x-916))/12,0,1)
 const leaves=clamp((143-Math.abs(x-690))/41,0,1)*clamp((y-562)/45,0,1)*clamp((709-y)/39,0,1)
 if(arch+leaves>0){
  actor.save();actor.globalCompositeOperation='source-atop'
  actor.fillStyle='rgba(45,39,65,'+(.20*arch+.12*leaves)+')';actor.fillRect(-23,-54,46,57);actor.restore()
 }
 const active=zones.filter(z=>{let [a,b,c,d]=z.box;return x+16>=a&&x-16<=c&&y+3>=b&&y-h<=d&&y<groundLine(z,x)})
 shade=0;overlap=''
 if(active.length){
  let id=tile+'-'+Math.round(h*5)+(flip?'F':'')
  let original=inkCache[id]||(inkCache[id]=countInk())
  actor.save();actor.translate(-x,-y)
  actor.globalCompositeOperation='destination-out'
  for(const z of active){
   if(z.leaf)actor.drawImage(crown.canvas,525,438)
   else actor.fill(z.shape)
  }
  actor.restore()
  shade=clamp(1-countInk()/original,0,1)
  if(shade>.015)overlap=active.map(o=>o.name).join('、')
  if(peek&&shade>.01){
   actor.save();actor.globalCompositeOperation='destination-over';actor.globalAlpha=.53
   actor.scale(k,1);actor.drawImage(sprite,l-3,t-3,r-l+7,b-t+7,(l-cx-3)*s,(t-b-4)*s,(r-l+7)*s,(b-t+7)*s);actor.restore()
  }
 }
 ctx.drawImage(actor.canvas,x-32,y-58,64,68)
 if(showGrid)footInk(player.p)
 // Tracker above the hero remains independent of the physical sprite.
 if(shade>.63||camera.wide){
  ctx.save();ctx.translate(x,y-h-3-3/camera.z)
  const unit=clamp(1/camera.z,.5,3.4);ctx.scale(unit,unit)
  ctx.fillStyle='#ffe49d';ctx.strokeStyle='#673715';ctx.lineWidth=1.8
  ctx.beginPath();ctx.moveTo(-6,-7);ctx.lineTo(0,-17);ctx.lineTo(6,-7);ctx.lineTo(0,2);ctx.closePath();ctx.fill();ctx.stroke()
  dot(ctx,0,-7,2.3,'#174640');ctx.restore()
 }
}
function resize(){
 let rect=scene.getBoundingClientRect()
 W=rect.width;H=rect.height;dpr=Math.min(window.devicePixelRatio||1,2.25)
 scene.width=Math.round(W*dpr);scene.height=Math.round(H*dpr);dirty=true
 if(stageReady)draw()
}
function placeCamera(foot){
 const fit=Math.min(W/1536,H/1024),original=clamp(Math.min(W/445,H/300),1.5,2.13)
 camera.z=camera.wide?fit:Math.max(fit,original*camera.scale)
 const z=camera.z
 camera.x=W>=1536*z?(W-1536*z)/2:clamp(W*.5-foot[0]*z,W-1536*z,0)
 camera.y=H>=1024*z?(H-1024*z)/2:clamp(H*.51-(foot[1]-18)*z,H-1024*z,0)
}
function paintPath(){
 if(!path.length)return
 ctx.save()
 if(showGrid){
  ctx.strokeStyle='#125a57d9';ctx.lineWidth=2/camera.z;ctx.setLineDash([5/camera.z,5/camera.z])
  ctx.beginPath();ctx.moveTo(...point(...player.p))
  for(let dest of path)ctx.lineTo(...point(...dest))
  ctx.stroke()
 }
 if(targeted){
  const [x,y]=point(...targeted)
  ctx.setLineDash([]);footRing(ctx,targeted,.42,'#16483e');footRing(ctx,targeted,.35,'#fff6b7')
  dot(ctx,x,y,3/camera.z,'#165347')
 }
 ctx.restore()
}
function getStatus(){
 if(paused)return [shade>.018?"shade":"","暫停"+(shade>.018?" · "+Math.round(shade*100)+"%":"")]
 if(player.wall)return ['blocked','碰到邊界']
 if(shade>.018)return ['shade','遮擋 '+Math.round(shade*100)+'%']
 if(player.moving)return ['',routeName?(views[routeName]+'試走'):(slow?'慢走中':'行走中')]
 if(player.p[1]<1)return ['','北城門出口']
 if(player.p[0]<1)return ['','西商道出口']
 if(player.p[0]>38)return ['','東市街出口']
 return ['','站立']
}
function draw(){
 if(!stageReady||W<1||H<1)return
 const foot=point(...player.p)
 placeCamera(foot)
 ctx.setTransform(dpr,0,0,dpr,0,0)
 ctx.fillStyle='#f4e3c9';ctx.fillRect(0,0,W,H)
 ctx.translate(camera.x,camera.y);ctx.scale(camera.z,camera.z)
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality=camera.wide?'high':'low'
 ctx.drawImage(town,0,0);if(showGrid)ctx.drawImage(level.canvas,0,0)
 paintPath()
 if(blockedMark){
  let [x,y]=blockedMark,u=6/camera.z;ctx.beginPath();ctx.moveTo(x-u,y-u);ctx.lineTo(x+u,y+u);ctx.moveTo(x-u,y+u);ctx.lineTo(x+u,y-u)
  ctx.lineWidth=5/camera.z;ctx.strokeStyle='#fff0b1';ctx.stroke()
  ctx.lineWidth=2.6/camera.z;ctx.strokeStyle='#9a2a1b';ctx.stroke()
 }
 paintActor(foot)
 let [tone,label]=getStatus()
 if(memo!==label){statusLabel.textContent=label;statusLabel.dataset.tone=tone;memo=label}
 dirty=false
}
function notify(line,ms=1450){
 let node=$('#notice');clearTimeout(noticeTimer);node.textContent=line;node.hidden=!line
 if(line)noticeTimer=setTimeout(()=>{node.hidden=true;blockedMark=null;dirty=true},ms)
}
function pressed(btn,yes){btn.setAttribute('aria-pressed',String(yes))}
function freeze(active){
 paused=active
 const stop=$('#stop')
 stop.innerHTML=paused?'<svg viewBox="0 0 24 24"><path d="M6 3L20 12L6 21Z" fill="currentColor"/></svg>繼續':'<svg viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor" stroke="none"/></svg>停步'
 stop.title=paused?'繼續試走（空白鍵）':'立即停下（空白鍵）'
 dirty=true
}
function pauseOrStop(){
 if(path.length)freeze(!paused)
 else cancel()
}
function endTrip(){
 if(paused)freeze(false)
 routeName='';path=[];targeted=null;player.moving=player.wall=false
 for(let b of $$('[data-test]'))pressed(b,false)
 $('#stop').classList.remove('active');dirty=true
}
function reflectKeys(){
 let [dx,dy]=getInput()
 $$('#pad .key').forEach((a,i)=>a.classList.toggle('on',[-dy,dx,dy,-dx][i]>.2))
 $('#nub').style.transform='translate(-50%,-50%) translate('+(dx*46)+'%,'+(dy*46)+'%)'
}
function cancel(){
 manual.clear();touch=[0,0];padID=null;endTrip();reflectKeys();blockedMark=null;notify('')
}
function travel(locs,name=''){
 cancel()
 let last=player.p,stages=[]
 for(let mark of locs){
  let to=nearby(...mark,name ? .45 : .62),part=route(last,to)
  if(!part){notify('此處無法通行');return false}
  for(let next of part)if(dist(last,next)>.003){stages.push(next);last=next}
 }
 if(!stages.length)return true
 routeName=name;path=stages
 if(name)pressed($('[data-test="'+name+'"]'),true)
 else targeted=stages[stages.length-1]
 $('#stop').classList.add('active')
 dirty=true;return true
}
function getInput(){
 let x=touch[0]+Number(manual.has('d')||manual.has('arrowright'))-Number(manual.has('a')||manual.has('arrowleft'))
 let y=touch[1]+Number(manual.has('s')||manual.has('arrowdown'))-Number(manual.has('w')||manual.has('arrowup'))
 let len=Math.max(1,Math.hypot(x,y))
 return [x/len,y/len]
}
function setHeading(dx,dy){
 let vx=dx*28-dy*9.5,vy=dx*6.7+dy*16.75
 if(vy<0&&Math.abs(vy)>.42*Math.abs(vx)){
  player.facing=Math.abs(vx)<.32*Math.abs(vy)?2:3
 }else player.facing=vy>.8*Math.abs(vx)?0:1
 player.flip=(player.facing===1||player.facing===3)&&vx<0
}
function advance(dt){
 if(paused)return
 let [mx,my]=getInput(),a=player.p,run=player.moving,wall=player.wall
 if(!mx&&!my&&!path.length&&!run&&!wall)return
 let speed=slow?1.48:3.65,budget=dt*speed,grounded=0
 player.wall=false;player.moving=false
 if(mx||my){
  if(path.length)endTrip()
  let x=a[0],y=a[1],n=Math.ceil(budget*sub*2)
  for(let i=0;i<n;i++){
   let nx=x+mx*budget/n,ny=y+my*budget/n
   if(open(nx,y))x=nx
   if(open(x,ny))y=ny
  }
  player.p=[x,y];grounded=dist(a,player.p)
  player.wall=grounded<.00001
  setHeading(mx,my)
 }else if(path.length){
  while(path.length&&budget>0){
   let goal=path[0],s=player.p,d=dist(s,goal)
   if(d<.00001){path.shift();continue}
   let step=Math.min(budget,d),frac=step/d
   let next=[s[0]+(goal[0]-s[0])*frac,s[1]+(goal[1]-s[1])*frac]
   if(!open(...next)){endTrip();player.wall=true;break}
   setHeading(goal[0]-s[0],goal[1]-s[1]);player.p=next
   budget-=step;grounded+=step;if(d<=step)path.shift()
  }
  if(!path.length&&!player.wall){
   const show=routeName
   endTrip()
   if(show)notify(views[show]+'試走完成',1250)
   grounded=0
  }
 }
 player.moving=grounded>.00001
 if(player.moving)player.step=(player.step+grounded*3.05)%4
 else player.step=0
 dirty=dirty||grounded>0||run!==player.moving||wall!==player.wall||!!(mx||my)
}
function loop(now){
 let dt=lastNow?Math.min(.067,(now-lastNow)*.001):0
 lastNow=now
 if(dt>0)advance(dt);if(dirty)draw()
 requestAnimationFrame(loop)
}
function zoomUpdate(){
 pressed($('#whole'),camera.wide)
 $('#whole span').textContent=camera.wide?'跟隨':'全城'
 $('#minus').disabled=camera.wide;$('#plus').disabled=!camera.wide&&camera.scale>=2.1
 dirty=true;draw()
}
function zoom(by){
 if(camera.wide)camera.wide=false
 else if(by<0&&camera.scale<=.62)camera.wide=true
 else camera.scale=clamp(camera.scale*(by>0?1.28:1/1.28),.61,2.1)
 zoomUpdate()
}
function gridToggle(){showGrid=!showGrid;pressed($('#grid'),showGrid);$('#legend').hidden=!showGrid;dirty=true}
function togglePeek(){peek=!peek;pressed($('#reveal'),peek);dirty=true}
function toggleSlow(){slow=!slow;pressed($('#slow'),slow)}
function reset(){
 cancel();player.p=start.slice();player.step=player.facing=0;player.flip=false
 if(showGrid)gridToggle();if(peek)togglePeek();if(slow)toggleSlow()
 camera.wide=false;camera.scale=1;zoomUpdate()
}
function hooks(){
 $('#grid').onclick=gridToggle;$('#reveal').onclick=togglePeek;$('#slow').onclick=toggleSlow
 $('#stop').onclick=pauseOrStop;$('#reset').onclick=reset
 $('#minus').onclick=()=>zoom(-1);$('#plus').onclick=()=>zoom(1)
 $('#whole').onclick=()=>{camera.wide=!camera.wide;zoomUpdate()}
 for(let b of $$('[data-test]'))b.onclick=()=>{const name=b.dataset.test;if(routeName===name)cancel();else travel(tests[name],name)}
 scene.addEventListener('pointerdown',e=>{
  if(e.button!==0||!e.isPrimary)return
  e.preventDefault()
  const box=scene.getBoundingClientRect()
  let x=(e.clientX-box.left-camera.x)/camera.z,y=(e.clientY-box.top-camera.y)/camera.z
  const mark=inverse(x,y)
  let door=doors.find(d=>Math.abs(d.hinge[0]-x)<16&&Math.abs(d.hinge[1]-y-12)<23)
  if(door&&!open(...mark)){travel([[door.x+.5,door.y+.5]]);return}
  if(!travel([mark])){blockedMark=[x,y];dirty=true}
 })
 scene.addEventListener('contextmenu',e=>e.preventDefault())
 const moves=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright']
 window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey)return
  const k=e.key.toLowerCase()
  if(moves.includes(k)){
   e.preventDefault()
   if(!e.repeat){if(path.length)endTrip();manual.add(k);blockedMark=null;notify('');reflectKeys()}
  }else if(!e.repeat&&(k===' '||k==='escape')){
   e.preventDefault();if(k===' ')pauseOrStop();else cancel()
  }
 })
 window.addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(manual.delete(k))reflectKeys()})
 window.addEventListener('blur',()=>{manual.clear();touch=[0,0];padID=null;reflectKeys();lastNow=0})
 document.addEventListener('visibilitychange',()=>{lastNow=0})
 let pad=$('#pad')
 function finger(e){
  let b=pad.getBoundingClientRect(),dx=(e.clientX-b.left)/b.width-.5,dy=(e.clientY-b.top)/b.height-.5
  const len=Math.hypot(dx,dy)
  if(len<.085)touch=[0,0]
  else{
   const angle=Math.atan2(dy,dx),axis=Math.round(angle/(Math.PI/2))*Math.PI/2
   touch=Math.abs(angle-axis)<.32?[Math.round(Math.cos(axis)),Math.round(Math.sin(axis))]:[dx/len,dy/len]
  }
  reflectKeys()
 }
 pad.onpointerdown=e=>{if(padID!==null)return;e.preventDefault();cancel();padID=e.pointerId;pad.setPointerCapture(padID);finger(e)}
 pad.onpointermove=e=>{if(e.pointerId===padID)finger(e)}
 pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId===padID){padID=null;touch=[0,0];reflectKeys()}}
 new ResizeObserver(resize).observe($('#stage'))
}
async function init(){
 town.src=artSrc;sprite.src=heroSrc
 await Promise.all([town.decode(),sprite.decode()])
 prepare();hooks();stageReady=true;resize();window.ready=true;requestAnimationFrame(loop)
}
init().catch(err=>{notify('圖檔載入失敗，請重新開啟試走頁。',60000);console.error(err)})
