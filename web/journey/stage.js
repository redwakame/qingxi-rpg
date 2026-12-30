'use strict';
// 以同一把公尺尺規定位墨稿、鞋底、遮擋、點選和角色名牌。
const plates={};
for(const name of ['bank','hall','rooms','botany','koi','clearAxis','clearSide','clearThree','clearMood','runB','sabre'])
 plates[name]='../willow/'+(/^(clear|sabre|run)/.test(name)?'brush':'changfeng')+'/'+name+'.png';
function makeStage(api){
 const canvas=document.getElementById('scene'),layer=document.getElementById('things');
 const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
 const camera=new T.OrthographicCamera(-8,8,5,-5,.1,175),scene=new T.Scene(),inn=new T.Group(),cast=new T.Group();
 scene.add(inn,cast);
 const hero=Footing.hero(createHero()),scroll=makeScroll(inn),sunlight=makeSunlight(inn);
 traceLanterns(inn);
 const {A,E,V,C,S,dist}=Roads,H=Math.cos(E),right=vec(C,0,-S),up=vec(-S*V,H,-C*V),dir=vec(S*H,V,C*H);
 const clamp=T.MathUtils.clamp,clock={value:0};
 const pane=new T.MeshBasicMaterial({depthTest:false,depthWrite:false});
 // 冷色水面碎光、火色燈暈與岩壁落塵，只改動當地光色。
 const weather=makeWeather(scene,{right,up,dir});
 // 範圍使用各自原畫的百分比。沒有水域與窗燈的地方關閉該通道，雪地、樹葉和衣服不受水光影響。
 const regions={
   '1b':[[0,70,49,100]],'1d':[[44,43,66,56],[54,82,100,100]],
   '3a':[[0,77,100,100]],'3b':[[0,0,74,29],[62,44,100,100]],'3c':[[16,76,100,100],[79,42,100,81]],
   '4a':[[0,74,100,100]],'4b':[[0,0,59,36],[0,73,100,100]],'5a':[[89,82,100,100]],
   '5b':[[22,75,81,100]],'5c':[[12,33,90,66]],'6b':[[0,0,23,63],[67,60,100,100]],
   '8a':[[0,79,100,100]],'8b':[[0,50,17,93],[14,82,72,100]],
   '10b':[[0,40,49,100],[49,76,100,100]],'11a':[[23,71,100,100]],
   '11b':[[0,21,100,37],[0,63,100,100]],'11c':[[0,71,100,100]],
   '12a':[[35,0,100,39]],'12b':[[0,0,39,24],[64,37,100,100]],'12c':[[54,54,100,100]]
 };
 const lamps={
   '1b':[0,0,48,41],'1d':[71,15,98,35],'2a':[0,6,51,39],'2b':[0,0,100,39],
   '3a':[0,0,94,27],'3c':[80,0,99,20],'4c':[0,74,100,100],'5a':[0,0,24,26],
   '5c':[58,0,92,30],'6a':[11,16,27,41],'7a':[6,16,19,36],'7c':[10,51,19,69],
   '8a':[0,0,46,32],'8b':[4,29,18,49],'8c':[11,11,27,40],'9a':[0,0,100,44],
   '9c':[39,7,61,22],'10a':[3,1,95,28],'10b':[1,2,99,30],'10c':[0,0,100,100],
   '11a':[3,13,33,38],'12a':[0,0,33,27],'12c':[0,0,100,43]
 };
 const patch1={value:new T.Vector4()},patch2={value:new T.Vector4()},lit={value:new T.Vector4()};
 const water={value:0},dust={value:0},snow={value:0},spark={value:0};
 pane.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{chi:clock,patch1,patch2,lit,wet:water,grit:dust,frost:snow,firefly:spark});
  shader.fragmentShader='uniform vec4 patch1, patch2, lit; uniform float chi,wet,grit,frost,firefly;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #include <map_fragment>
   vec2 st=vMapUv;
   vec3 ink=diffuseColor.rgb;
   float ripple=sin(364.*st.y+5.*sin(st.x*32.+chi)+1.53*chi)*sin(71.*st.x+chi*1.2);
   vec2 uv=vec2(st.x,1.-st.y)*100.;
   vec4 bias=vec4(2.,2.,2.,2.);
   vec4 pos=vec4(uv,-uv),polarity=vec4(1.,1.,-1.,-1.);
   vec4 a=smoothstep(patch1*polarity-bias,patch1*polarity+bias,pos);
   vec4 b=smoothstep(patch2*polarity-bias,patch2*polarity+bias,pos);
   vec4 l=smoothstep(lit*polarity-bias,lit*polarity+bias,pos);
   float river=wet*max(a.x*a.y*a.z*a.w,b.x*b.y*b.z*b.w)*smoothstep(.02,.14,min(ink.b,ink.g)-ink.r)*smoothstep(.04,.30,ink.g);
   float fire=l.x*l.y*l.z*l.w*smoothstep(.55,.93,ink.r)*smoothstep(.1,.7,ink.r-ink.b);
   diffuseColor.rgb+=river*(.038*ripple+.12*pow(max(ripple,0.),8.))+fire*(.045*sin(chi*3.4+st.x*26.)+.026*sin(chi*7.1));
   vec2 fall=vec2(st.x*260.+.1*sin(chi),st.y*112.+chi*3.6);
   float rain=step(.993,fract(42461.2*sin(dot(floor(fall),vec2(13.,45.)))))*(1.-smoothstep(.0,.33,length((fract(fall)-.5)*vec2(2.,1.))));
   diffuseColor.rgb+=grit*rain*vec3(.53,.39,.26);
   if (frost>0.){
    for(int i=0;i<2;i++){
     float n=float(i);
     vec2 field=st*vec2(46.,31.)*(n+.74)+vec2(chi*1.23+.23*sin(chi+st.y*6.),chi*(1.6+1.28*n));
     float seed=fract(4165.2*sin(dot(floor(field),vec2(83.24,292.36))));
     vec2 offset=fract(field)-vec2(.5+.31*sin(seed*13.+chi*1.3),.12+.75*seed);
     float flake=(1.-smoothstep(.0,.083,length(offset)))*step(.74,seed);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.96,.982,1.),.86*flake);
    }
   }
   if (firefly>0.){
    vec2 glen=st*vec2(23.,15.);
    float seed=fract(17353.*sin(dot(floor(glen),vec2(51.,39.))));
    float pulse=pow(max(.0,cos(chi*2.4+seed*33.)),3.)*step(.61,seed);
    float beacon=length(fract(glen)-vec2(.5)-.29*vec2(sin(chi+seed*42.),cos(chi*.45+seed*18.)));
    float bright=1.-smoothstep(.001,.033,beacon);
    diffuseColor.rgb+=(bright+.14*exp(-beacon*8.))*pulse*vec3(.9,.93,.36);
   }
  `);
 };
 const picture=new T.Mesh(new T.PlaneGeometry(1,1),pane);
 picture.rotation.set(-E,A,0,'YXZ');picture.position.copy(dir).multiplyScalar(-42);picture.renderOrder=-1000;scene.add(picture,hero.rig);
 const shadow=document.createElement('canvas');shadow.width=shadow.height=92;
 const b=shadow.getContext('2d'),shade=b.createRadialGradient(46,46,0,46,46,46);
 shade.addColorStop(0,'#2c1614aa');shade.addColorStop(.5,'#32181466');shade.addColorStop(1,'#38131000');
 b.fillStyle=shade;b.fillRect(0,0,92,92);
 const foot=new T.Mesh(new T.PlaneGeometry(1,.63),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true,depthWrite:false}));
 foot.rotation.x=-PI/2;scene.add(foot);
 const touch=new T.Mesh(new T.RingGeometry(.935,1,48),new T.MeshBasicMaterial({color:0xffe6a2,transparent:true,depthWrite:false,side:T.DoubleSide}));
 scene.add(touch);touch.visible=false;touch.rotation.x=-PI/2;
 const scenery=makeScenery(scene,foot,{right,up,dir});
 const views=new Map(),textures=new Map();
 function tex(url,cache=views){
   if(cache.has(url))return cache.get(url);
   const result=new T.TextureLoader().load(url);
   result.colorSpace=T.SRGBColorSpace;result.anisotropy=4;
   cache.set(url,result);return result
 }
 const pauses=new Map();let held=null;
 let m,nav,pos,heading=1.26,cameraTarget=vec(),pace=0,session=0,tick=0,h=5,zoom=1,scale=1,group=[],route=[],arrive=null,fast=false,stepLength=0,age=0,loading=true,auto=false;
 const keys=new Set(),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 const height=p=>nav.height(p.x,p.z,p.f);
 const inside=p=>inn.visible?(p.f||height(p)>2.13?2:p.z<=.19?1:0):0;
 const ground=(x,z,f)=>inn.visible?supportY(x,z,f):0;
 function cancel(){
  if(held){
   const shift=pauses.get(held.id);
   shift.offset+=tick-shift.frozen;shift.frozen=null;
   held=null
  }
  route=[];arrive=null;auto=false
 }
 function pause(){cancel();keys.clear()}
 async function enter(map,point){
  const i=++session;pause();loading=true;api.loading(map.name);
  let bg;
  if(map.id!=='1a'){
   const url='art/'+map.id+'.webp';bg=views.get(url);
   if(!bg){
    try{bg=await new T.TextureLoader().loadAsync(url)}
    catch(e){if(i===session){loading=false;api.error(map)}return false}
    bg.colorSpace=T.SRGBColorSpace;views.set(url,bg);
    if(views.size>4){let old=[...views.keys()].find(k=>views.get(k)!==pane.map&&views.get(k)!==bg);views.get(old).dispose();views.delete(old)}
   }
  }
  let materials;
  try{materials=await scenery.prepare(map)}catch(e){if(i===session){loading=false;api.error(map)}return false}
  if(i!==session)return false;
  m=map;nav=Roads.network(map);inn.visible=m.id==='1a';picture.visible=!inn.visible;
  scenery.arrange(m,nav,materials);
  if(!inn.visible){
   picture.scale.set(nav.w,nav.h,1);pane.map=bg;
   const patches=regions[m.id]||[],none=[-5,-5,-5,-5];
   water.value=patches.length?1:0;patch1.value.set(...(patches[0]||none));patch2.value.set(...(patches[1]||none));
   lit.value.set(...(lamps[m.id]||none));
   snow.value=m.ch===7?1:0;spark.value=['5b','5c','10c','12c'].includes(m.id)?1:0;
   dust.value=/窟|洞|艙|塚|室|庫|塵/.test(m.air+m.name)?.85:0
  }
  pos=point&&nav.valid(point.x,point.z,point.f)?{...point}:nav.from(Object.values(m.places)[0]);
  if(!inn.visible&&point&&!nav.valid(point.x,point.z,point.f)&&Number.isFinite(point.x+point.z))pos=nav.nearest(point,.06);
  cameraTarget.set(pos.x,height(pos)+1.08,pos.z-.36);pace=0;stepLength=0;loading=false;
  api.changed(m,pos);render();api.loading('');return true
 }
 const panel=new T.PlaneGeometry(1,1).translate(0,.5,0);
 function locate(a){
   const {p}=a;
   if(!p.path)return;
   const shift=pauses.get(a.id),time=(shift.frozen??tick)-shift.offset;
   if(p.patrol)Object.assign(a,Patrols.frame(p,time,shift.frozen!=null));
   else{
    const t=time/p.time%1*2;
    a.at=Roads.lerp(p.at,p.path,t<1?t:2-t);
    a.flip=t>=1;a.pic=Math.floor(time*7.4)%p.frames.length
   }
 }
 // 調查物以場上可見的實物定尺，避免紙片、木勺、袖口與桌子一樣高。
 const clueHeight={
   垂到地上的桌布:.89,小紅襖的袖裡:.37,簷下的長柄木勺:.47,櫃檯上的狀紙:.32,
   缺角的狀紙:.32,窗下的證人:.43,會走的被窩:.62,冷窯的舊棉襖:.48,
   船篷下的新紅結:.43,浮起的紙燈:.43,石階旁的腳印:.4,石階下的杯子:.28,貼反的小帖:.38,
   竹刺上的一縷紅線:.34,松脂黏住的書頁:.39,車底的七號竹籌:.32,石縫裡的油紙:.35,
   轆轤垂繩:1.09,門邊的桌子:.91,婚書:.38,收紙簿:.37,紙轎夫的袖口:.42,
   舊糧倉的鎖:.32,兩道凹槽:.44,掛在樹上的鈴:.35,馬韁:.45,河上的紙燕:.36
 };
 function fill(people){
  for(let a of group)a.body?.material.dispose();
  group=[];cast.clear();layer.replaceChildren();
  for(let p of people){
   if(p.type==='clue'&&clueHeight[p.title])p.size=clueHeight[p.title];
   if(p.type==='foe'&&p.q){
    const wild=m.enemies.find(e=>e.name===p.title);
    if(wild)p.size=Sites.enemySize(wild.name);
   }
   const btn=document.createElement('button');btn.type='button';btn.className='pin '+p.type+(p.focus?' focus':'');btn.dataset.key=p.key;
   btn.setAttribute('aria-label',p.title);btn.innerHTML='<span>'+p.title+'</span>';
   btn.onclick=()=>{if(!api.blocked())api.click(p)};
   layer.append(btn);
   const id=m.id+'@'+p.key;
   if(p.path&&!pauses.has(id))pauses.set(id,{offset:0,frozen:null});
   const a={p,btn,at:p.at,id};
   if(p.url){
    let texs=(p.frames||[p.url]).map(x=>tex(x,textures)),body=new T.Mesh(panel,new T.MeshBasicMaterial({map:texs[0],alphaTest:.44,alphaToCoverage:true,side:T.DoubleSide}));
    body.rotation.set(-E,A,0,'YXZ');
    const base=foot.clone();base.scale.set(p.size*.74,p.size*.7,1);
    cast.add(body,base);Object.assign(a,{body,base,texs})
   }
   locate(a);group.push(a)
  }
  if(textures.size>92)for(let [url,t] of textures)if(!group.some(a=>a.texs?.includes(t))){t.dispose();textures.delete(url)}
 }
 function go(to,cb=null,run=false){
  if(loading)return false;
  const road=nav.path(pos,to);if(!road)return false;
  pause();arrive=cb;route=road.slice();auto=run;return true
 }
 // 從輿圖帶路時，最後一程停在角色或寶箱旁，仍可直接點地面自選位置。
 function landmark(goal,cb=null,run=true){
   const clear=q=>!group.some(a=>{
     if(!a.body||q.f!==a.at.f||inside(a.at)!==inside(q))return false;
     const dx=q.x-a.at.x,dz=q.z-a.at.z;
     const span=a.p.type==='foe'?1.31:.93;
     return dist(q,a.at)<.96||(Math.abs(dx*C-dz*S)<span&&Math.abs((dx*S+dz*C)*V-(height(q)-height(a.at))*H)<1.62)
   });
   if(!clear(goal)){
     for(let r of [1.12,1.52,2.05,2.58])for(let i=0;i<12;i++){
       const u=Math.PI*i/6-A;
       const q={x:goal.x+r*Math.cos(u),z:goal.z+r*Math.sin(u),f:goal.f};
       if(clear(q)&&nav.valid(q.x,q.z,q.f)&&Math.abs(height(q)-height(goal))<.35&&go(q,cb,run))return true
     }
   }
   return go(goal,cb,run)
 }
 function bookmark(){
    if(!route.length)return null;
    const goal=route.at(-1),cb=arrive,current=m,sprint=auto,key=held?.p.key;
    return ()=>{
      if(current!==m||loading||route.length)return;
      let npc=key&&group.find(a=>a.p.key===key);
      if(npc)return api.click(npc.p);
      go(goal,cb,sprint)
    }
 }
 function distanceTo(p){return pos.f===p.f?dist(pos,p):Infinity}
 // 在腳點所在的同一面找交談位置。以鏡頭水平距離讓出兩人的臉，
 // 另驗證最後一段能直接通過，防止隔牆、跨櫃、越橋欄與樓板對話。
 function beside(aim,from,target){
  const span=target.type==='foe'?1.48:1.2;
  const side=(from.x-aim.x)*C-(from.z-aim.z)*S<0?-1:1;
  const candidate=(x,z)=>{
   const q={x:aim.x+x*C+z*S,z:aim.z-x*S+z*C,f:aim.f};
   if(!nav.valid(q.x,q.z,q.f)||inside(q)!==inside(aim)||Math.abs(height(q)-height(aim))>.37)return;
   if(group.some(a=>{
    if(!a.body||target===a.p||a.at.f!==q.f||inside(a.at)!==inside(q))return false;
    if(a.p.size<.95)return dist(q,a.at)<.60;
    const dx=q.x-a.at.x,dz=q.z-a.at.z;
    return dist(q,a.at)<.83||(Math.abs(dx*C-dz*S)<(a.p.type==='foe'?1.25:.89)&&
       Math.abs((dx*S+dz*C)*V-(height(q)-height(a.at))*H)<1.54)
   }))return;
   if(nav.path(aim,q)?.length===1)return q
  };
  for(const [w,z] of [[span,.09],[span,.58],[span,-.55],[span*.86,.95],[span*.86,-.95],[.96,1.35],[.96,-1.35],[.98,.46],[.89,.25],[.89,-.48],[1.52,.75],[1.52,-.85],[.78,1.54],[.78,-1.54]]){
   const q=candidate(w*side,z)||candidate(-w*side,z);
   if(q)return q
  }
 }
 function approach(p,cb,run=false){
  const actor=group.find(a=>a.p===p);
  let aim=actor?.at||p.at;
  const road=nav.path(pos,aim);
  if(!road)return false;
  let stop=aim;
  if(p.url){
   const from=road[road.length-2]||pos;
   const length=dist(from,aim);
   const near=beside(aim,from,p);
   if(near)stop=near;
   else if(length>.001&&from.f===aim.f){
    const q=Roads.lerp(aim,from,Math.min(1,.96/length));
    if(inside(aim)===inside(q))stop=q
   }
  }
  const ok=go(stop,()=>{cancel();if(distanceTo(aim)>.03)heading=Math.atan2(aim.x-pos.x,aim.z-pos.z);cb()},run);
  if(ok&&actor&&p.path){held=actor;pauses.get(actor.id).frozen=tick}
  return ok
 }
 function keyboard(e){
  if(e.type==='keyup'){keys.delete(e.code);return}
  if(api.blocked()||loading||e.altKey||e.metaKey||e.ctrlKey)return;
  if(/^(Key[WASD]|Arrow|Shift)/.test(e.code)){
   if(!e.code.startsWith('Shift'))cancel();
   keys.add(e.code);e.preventDefault()
  }else if(e.code==='KeyE'){
   const n=group.filter(a=>inside(a.at)===inside(pos)&&distanceTo(a.at)<2.4).sort((a,b)=>distanceTo(a.at)-distanceTo(b.at))[0];
   if(n)api.click(n.p);else api.toast('靠近人物或物件，按 E 互動。')
  }
 }
 document.addEventListener('keydown',keyboard);document.addEventListener('keyup',keyboard);
 window.addEventListener('blur',()=>keys.clear());
 canvas.onpointerup=e=>{
  if(e.button||loading||api.blocked())return;
  const ray=new T.Raycaster();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera);
  const hit=scenery.target(ray,group.filter(a=>a.body?.visible).map(a=>a.body));
  if(hit){api.click(group.find(a=>a.body===hit.object).p);return}
  const plane=new T.Plane(vec(0,1,0)),q=vec();
  let point=null,nearest=Infinity;
  if(inn.visible){
   const mode=inside(pos);
   for(const floor of [0,1])for(let i=0;i<=120;i++){
    let y=i*SCALE.storey/120;plane.constant=-y;ray.ray.intersectPlane(plane,q);
    const s={x:q.x,z:q.z,f:floor};
    if(!nav.valid(s.x,s.z,s.f)||mode===0&&s.f||mode===1&&s.f&&s.x<4||mode===2&&!floor&&s.x<4)continue;
    let score=Math.abs(y-height(s))+(inside(s)===mode?0:.19);
    if(score<nearest){point=s;nearest=score}
   }
   if(nearest>.35)point=null
  }else{
   ray.ray.intersectPlane(plane,q);point=nav.nearest(q,.04);
   if(dist(q,point)>1.85)point=null
  }
  if(point&&go(point)){
   touch.position.set(point.x,height(point)+.027,point.z);touch.visible=true;age=0
  }else api.toast('這裡無法落腳。點地圖可選擇相通的路。')
 };
 canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.68,1.51)};
 const down=(a,b)=>+(keys.has(a)||keys.has(b));
 const stairs=p=>inn.visible&&p.x>4&&p.x<6&&p.z< -1.85&&p.z> -8.1;
 function move(dt){
  const ix=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'),iz=down('KeyS','ArrowDown')-down('KeyW','ArrowUp');
  const sprint=auto||fast||!!down('ShiftLeft','ShiftRight'),v=stairs(pos)?(sprint?2.74:2.12):sprint?SCALE.run:SCALE.walk;
  const before=pos;
  let left=dt*v;
  if(ix||iz){
   const t=left/Math.hypot(ix,iz);
   pos=nav.step(pos,(ix*C+iz*S)*t,(-ix*S+iz*C)*t)
  }else while(route.length&&left>0){
    const a=route[0],d=dist(pos,a);
    if(left>=d){pos=route.shift();left-=d}
    else {pos=nav.step(pos,(a.x-pos.x)*left/d,(a.z-pos.z)*left/d);left=0;
      if(dist(pos,before)<1e-8){pause();api.toast('請改從另一側靠近。')}
    }
  }
  const d=dist(before,pos);pace=d>1e-6?v:0;
  if(pace){
   let turn=Math.atan2(pos.x-before.x,pos.z-before.z)-heading;
   heading+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*23));stepLength+=d;
   if(stepLength>(sprint?1.26:.952)){stepLength=0;api.step(inside(pos))}
   if(inside(before)!==inside(pos))api.cross(inside(before),inside(pos));
   api.distance(d)
  }
  hero.move(d,pace,1,stairs(pos),sprint);
  const damp=(a,b,r)=>T.MathUtils.damp(a,b,r,dt);
  cameraTarget.x=damp(cameraTarget.x,pos.x,13);cameraTarget.z=damp(cameraTarget.z,pos.z-.36,13);
  cameraTarget.y=damp(cameraTarget.y,height(pos)+1.08,11);
  scale=damp(scale,zoom,11)
 }
 const hudAreas=[...document.querySelectorAll('#north,#map,#hero,#hud nav,#stop')];
 // 延伸到畫面邊緣的田埂與驛道，讓主角接近時上方介面平移到空側。
 // 以未位移的矩形檢查，避免下一幀又移回來蓋住角色。
 const shifts=new WeakMap();
 function corner(area,hero){
  const box=area.getBoundingClientRect();
  if(!box.width||!(area.id==='map'||area.id==='north'))return box;
  const old=shifts.get(area)||{dx:0,dy:0};
  const left=box.left-old.dx,top=box.top-old.dy;
  const touching=hero.top-hero.y<top+box.height+8&&hero.top+hero.y>top-8&&
   hero.left+hero.w>left-8&&hero.left-hero.w<left+box.width+8;
  let dx=0,dy=0;
  if(touching){
   const direction=area.id==='map'?-1:1;
   // 手機直立時上排沒有第三個空位。移到人物下方，仍可以點開原按鈕。
   if(innerWidth<3.2*box.width+64||innerWidth<innerHeight){
    dy=Math.min(Math.round(innerHeight*.39),Math.ceil(innerHeight-top-box.height-80));
   }else{
    dx=direction*Math.ceil(box.width+hero.w*2+28)
   }
  }
  if(old.dx!==dx||old.dy!==dy){
   area.style.translate=dx||dy?dx+'px '+dy+'px':'';
   shifts.set(area,{dx,dy});
   return area.getBoundingClientRect()
  }
  return box
 }
 function render(){
  let {x,z,f}=pos,y=height(pos),r=innerWidth/innerHeight,center=cameraTarget.clone();
  h=(inn.visible?4.95:Math.min(7.4,nav.w*.147))/scale*Math.max(1,Math.min(1.55,Math.sqrt(1.16/r)));
  if(inn.visible){
   h=scroll.frame(tick,x,y,z,f,center,h,r);sunlight.update(tick,x,y,z,f)
  }else{
   h=Math.min(h,nav.w/2/r-.01,nav.h/2-.01);
   for(let [axis,max] of [[right,nav.w/2-h*r],[up,nav.h/2-h]]){
     const cur=center.dot(axis);center.addScaledVector(axis,clamp(cur,-max,max)-cur)
   }
  }
  Object.assign(camera,{left:-h*r,right:h*r,top:h,bottom:-h});camera.updateProjectionMatrix();
  camera.position.copy(center).addScaledVector(dir,78);camera.lookAt(center);camera.updateMatrixWorld();
  weather(m,nav,tick);
  const off=hero.display(A,E,heading-A,null,tick,1,false);
  let sx=x+C*off,sz=z-S*off,sy=ground(sx,sz,f);
  if(Math.abs(sy-y)>.23||(stairs(pos)!==stairs({x:sx,z:sz})&&Math.min(Math.abs(z+2),Math.abs(z+8))>.2)){sx=x;sz=z;sy=ground(x,z,f)}
  // 客棧是分層立面；在平面原畫上保持相同投影高度，頭和腳以同一深度參與遮擋。
  hero.rig.rotation.set(inn.visible?0:-E,A,0,'YXZ');hero.rig.scale.y=inn.visible?1:H;
  hero.rig.position.set(x,sy,z);
  const onStep=stairs(pos);
  foot.position.set(onStep?sx:x+(sx-x)*.45,sy+.007,onStep?sz:z+(sz-z)*.45);
  foot.scale.set(pace&&!onStep?1.27:1,onStep?.43:1,1);foot.rotation.x=-PI/2+(inn.visible&&sz>8&&sz<18?Math.atan(.096*(sz-13)):0);
  Footing.shadow(hero,foot,onStep);
  if(touch.visible){touch.scale.setScalar(.07+age*.93);touch.material.opacity=1-age/.65;touch.visible=age<.65}
  scenery.group.updateMatrixWorld();
  const plaques=[],heads=[],pixels=innerHeight/(2*h);
  for(let a of group){
   let {p,btn,body,base,texs}=a;
   locate(a);
   const q=a.at,visible=inside(q)===inside(pos),py=ground(q.x,q.z,q.f);
   if(body){
    base.visible=body.visible=visible;
    if(visible){
      Footing.place(a,py,right,up)
    }
   }
   const ink=a.inkHeight??p.size??0;
   const screen=vec(q.x,py,q.z).addScaledVector(up,ink+.075).project(camera);
   const left=(screen.x+1)*innerWidth*.5,top=(1-screen.y)*innerHeight*.5;
   btn.hidden=!visible||left<1||left>innerWidth-1||top<2||top>innerHeight||
    (body&&scenery.covered(q,p.size*.86)&&scenery.covered(q,p.size*.56));
   if(!btn.hidden){
     if(body?.visible&&['person','shop','foe'].includes(p.type)){
       heads.push({left,top:top+pixels*(ink*.48+.075),w:pixels*ink*.2,y:pixels*ink*.45})
     }
     const rank=p.focus?5:p.q?4:p.type==='gate'?3:p.type==='shop'?2:1;
     plaques.push({btn,left,top,rank});
     btn.style.transform='translate3d('+left.toFixed(2)+'px,'+top.toFixed(2)+'px,0) translate(-50%,-100%)'}
  }
  // 躲讓只收起擠在一起的次要牌，絕不更動錨點或將牌貼到螢幕邊。
  // 先保留主角臉部和胸肩，牌子擠到角色時收起，離開後仍在原錨點。
  const face=vec(x,y+1.64,z).project(camera);
  const occupied=[{left:(face.x+1)*innerWidth*.5,top:(1-face.y)*innerHeight*.5+.56*innerHeight/(2*h),
    w:.43*innerHeight/(2*h),y:.84*innerHeight/(2*h)}];
  occupied.push(...heads);
  for(const area of hudAreas){
    const box=corner(area,occupied[0]);
    if(box.width&&box.height)occupied.push({left:box.left+box.width/2,top:box.bottom,w:box.width/2,y:box.height})
  }
  for(const item of plaques.sort((a,b)=>b.rank-a.rank)){
    const {left,top,btn}=item;
    const w=btn.offsetWidth/2+2,y=btn.offsetHeight+1;
    const collide=left<w||left+w>innerWidth||top<y||occupied.some(other=>Math.abs(other.left-left)<w+other.w&&top>other.top-other.y&&top-y<other.top);
    btn.style.visibility=collide?'hidden':'';
    if(!collide)occupied.push({left,top,w,y})
  }
  renderer.render(scene,camera);api.frame(m,pos,inside(pos))
 }
 function resize(){renderer.setPixelRatio(Math.min(devicePixelRatio,2,2200/innerWidth));renderer.setSize(innerWidth,innerHeight)}
 addEventListener('resize',resize);resize();
 let last=performance.now();
 function update(now){
   const dt=clamp((now-last)/1000,0,.125);last=now;
   if(!loading&&!api.blocked()){
    tick+=dt;age+=dt;clock.value=reduced.matches?0:tick;
    const n=Math.max(1,Math.ceil(125*dt));
    for(let i=0;i<n;i++)move(dt/n);
    render();
    if(!route.length&&arrive){let fn=arrive;arrive=null;auto=false;fn()}
   }
   requestAnimationFrame(update)
 }
 requestAnimationFrame(update);
 return {enter,fill,go,landmark,bookmark,approach,pause,cancel,distanceTo,position:()=>pos,moving:()=>route.length>0,run:()=>fast=!fast,get loading(){return loading},get inside(){return inside(pos)}}
}
