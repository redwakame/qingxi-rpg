// 柳岸石橋 · 米制。拱券、望柱和烏篷船以同一座標系建造。
function createBridge(scene) {
 const T=THREE, tau=Math.PI*2, river=-1.45;
 let staticArt=new T.Group();
 staticArt.name='柳岸石橋'; scene.add(staticArt);
 let seed=5179;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const range=(a,b)=>a+(b-a)*rnd(), pick=a=>a[Math.floor(rnd()*a.length)];
 const {sin,cos,PI,sqrt,abs}=Math;
 const canvas=(w,h=w)=>{let el=document.createElement('canvas');el.width=w;el.height=h;return el.getContext('2d')};
 function tex(ctx) {
  let t=new T.CanvasTexture(ctx.canvas);
  t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t;
 }
 function mineral(ctx) {
  // Layer pigments at decreasing sizes. One tile covers eight metres.
  let c=ctx.canvas;
  ctx.save();ctx.globalCompositeOperation='overlay';
  for(let n of [8,21,42,96,213,400,768]){
   let g=canvas(n),d=g.createImageData(n,n),k=d.data;
   for(let i=0;i<k.length;i+=4){let a=rnd()*255;k[i]=k[i+1]=k[i+2]=a;k[i+3]=255}
   g.putImageData(d,0,0);ctx.globalAlpha=n<64?.085:.116;
   ctx.drawImage(g.canvas,0,0,c.width,c.height);
  }ctx.restore();
 }
 // Stone wear uses an independent stream so retouching one slab never moves a reed or rock.
 let patinaSeed=293;
 const fleck=()=>((patinaSeed=Math.imul(patinaSeed,1664525)+1013904223>>>0)/4294967296);
 function weather(g,x,y,w,h){
  g.save();g.translate(x,y);
  const face=g.createLinearGradient(0,0,0,h);
  for(const [p,c] of [[0,'#fff4d88c'],[.14,'#fcf3d623'],[.5,'#cde9e800'],[.82,'#64584010'],[.97,'#6f6b5059'],[1,'#4e514663']])face.addColorStop(p,c);
  g.fillStyle=face;g.fillRect(-1,-1,w+1,h+1);
  // Lengthwise quartz seams and chips in the arris.
  if(fleck()<.68){
   const a=fleck()*w,b=fleck()*h,drift=12*fleck()-6;
   for(let j=0;j<4;j++){
    g.beginPath();g.moveTo(a-68,b+7*j);
    g.bezierCurveTo(a-27,b+22+drift*j,a+24,b-26+drift*j,a+80,b-16+8*j);
    g.lineWidth=1+fleck()*5;g.strokeStyle=j%2?'#fefbe124':'#394f5311';g.stroke();
   }
  }
  for(let i=0;i<18;i++){
   const p=w*fleck(),q=h*fleck(),r=.4+1.7*fleck();
   g.fillStyle='#fff3ca5c';g.fillRect(p,q+1.2,1.6*r,r);
   g.fillStyle='#524e3742';g.fillRect(p,q,1.7*r,r);
  }
  for(let i=0;i<7;i++){
   const p=w*fleck(),q=fleck()<.43?0:h-3,r=1+fleck()*4;
   g.fillStyle='#6c664847';g.beginPath();g.moveTo(p-r,q);g.lineTo(p,q+(q>0?-r:r));g.lineTo(p+2*r,q);g.fill();
  }
  if(fleck()<.42){
   let x0=fleck()<.5?0:w-6,y0=fleck()<.5?1:h-3;
   const iles=g.createRadialGradient(x0,y0,0,x0,y0,35);
   iles.addColorStop(0,'#67743d78');iles.addColorStop(1,'#7e925600');
   g.fillStyle=iles;g.fillRect(x0-36,y0-36,72,72);
   for(let i=0;i<24;i++){
    g.fillStyle=['#66804564','#445f4261','#afbc6d73','#7b8c468c'][i%4];
    g.beginPath();g.ellipse(x0+(fleck()-.5)*67,y0+(fleck()-.5)*13,1+fleck()*6,.75+fleck()*2.5,0,0,tau);g.fill();
   }
  }
  g.restore();
 }
 function pave(){
  let g=canvas(1024),s=g.canvas.width;
  g.fillStyle='#807963';g.fillRect(0,0,s,s);
  g.lineJoin='round';g.lineCap='round';
  function path(p){
   g.beginPath();p.forEach(([x,y])=>g.lineTo(x,y));g.closePath();
  }
  const shades=['#c7c0aa','#cbbfac','#b8b9ad','#d3c4ae','#c6c3ad','#acb4ab','#c5bfae','#c5bba6','#c7c2af'];
  let y=0;
  for(let row=0;row<15;row++){
   let h=row===14?1024-y:Math.round(1024/15+range(-8,8));
   let n=pick([6,7,8]),offset=range(-108,-12),xx=offset;
   for(let col=0;col<n;col++){
    let x1=col===n-1?s+offset:Math.round(offset+((col+1)*s/n)+range(-24,24));
    let w=x1-xx,x=xx+1.2,y0=y+1.1,e=x1-1.1,f=y+h-1;
    let p=[[x+range(1,6),y0],[e-range(2,6),y0],[e,y0+range(1,5)],[e,f-range(2,7)],[e-range(1,6),f],[x+range(1,5),f],[x,f-range(1,5)],[x,y0+range(1,7)]];
    let shade=pick(shades),r=range(.35,.75);
    for(let shift of xx<0?[0,s]:[0]){
     g.save();g.translate(shift,0);
     path(p);g.fillStyle=shade;g.fill();g.clip();weather(g,x,y0,w,h);
     g.strokeStyle='rgba(98,77,56,.22)';g.lineWidth=5;g.stroke();
     g.translate(0,1.7);g.beginPath();g.moveTo(...p[0]);g.lineTo(...p[1]);g.lineTo(...p[2]);g.strokeStyle='rgba(255,247,208,.75)';g.lineWidth=1.5;g.stroke();
     for(let k=0;k<23;k++) {
      g.fillStyle=pick(['rgba(89,78,52,.06)','rgba(255,254,220,.095)','rgba(91,109,71,.04)']);
      g.beginPath();g.ellipse(x+w*rnd(),y+h*rnd(),range(1,16),range(.5,5),range(-.8,.8),0,tau);g.fill();
     }
     if(rnd()<.18){
      let a=x+w*r,b=y0;g.beginPath();g.moveTo(a,b);
      for(let i=0;i<6;i++)g.lineTo(a+=range(-6,9),b+=range(1,5));
      g.strokeStyle='#fbeec782';g.lineWidth=3.4;g.stroke();
      g.strokeStyle='#504b40ab';g.lineWidth=1.6;g.stroke();
     }
     g.restore();
    }xx=x1;
   }y+=h;
  }
  mineral(g); return tex(g);
 }
 const pavement=new T.MeshLambertMaterial({map:pave()});
 // 芙蓉照水。回紋邊條、雲頭與橋心蓮瓣均嵌在石面內，不改變落腳高度。
 function spanTiles(){
  const g=canvas(512,1280);
  g.drawImage(pavement.map.image,14,0,512,1024,0,0,512,1024);
  g.drawImage(pavement.map.image,14,0,512,256,0,1024,512,256);
  g.fillStyle='#759fa64a';g.fillRect(0,0,512,1280);
  g.lineJoin=g.lineCap='round';
  // Cut the recess first, then the bronze and its worn upper lip.
  function etch(path,width=3,tint='#d7bd85'){
   g.save();
   g.strokeStyle='#4f5048c9';g.lineWidth=width+2.3;g.stroke(path);
   g.translate(0,.7);g.strokeStyle=tint;g.lineWidth=width;g.stroke(path);
   g.translate(0,-1.45);g.strokeStyle='#fff5cf9e';g.lineWidth=.85;g.stroke(path);
   g.restore();
  }
  function disc(x,y,r,fill,border=0,ink){
   const p=new Path2D();p.arc(x,y,r,0,tau);
   if(fill){g.fillStyle=fill;g.fill(p)}
   if(border)etch(p,border,ink);
  }
  const key=new Path2D('M7 0 V46 H23 V36 H16 M34 64 V18 H18 V28 H25 M7 8 H26 Q34 8 34 0 M34 56 H15 Q7 56 7 64');
  for(let side of [-1,1]){
   g.save();if(side===1){g.translate(512,0);g.scale(-1,1)}
   g.fillStyle='#696f63';g.fillRect(0,0,48,1280);
   g.fillStyle='#738d82';g.fillRect(3,0,36,1280);
   for(let i=0;i<20;i++){
    g.save();g.translate(0,i*64);etch(key,2.8,'#dcc79a');g.restore();
   }
   etch(new Path2D('M42 0 V1280 M49 0 V1280'),2.4);
   for(let i=0;i<10;i++){
    g.fillStyle='#433f3559';g.fillRect(0,i*128,51,2);
    g.fillStyle='#fff5cf50';g.fillRect(0,i*128+2,51,1);
   }
   const soft=g.createLinearGradient(0,0,99,0);
   soft.addColorStop(0,'#24282169');soft.addColorStop(.55,'#42473d2c');soft.addColorStop(1,'#53553d00');
   g.fillStyle=soft;g.fillRect(0,0,99,1280);g.restore();
  }
  const cloud=new Path2D('M4 21 C16 20 20 7 28 5 C39 1 49 9 46 18 C43 30 27 29 27 18 C27 11 38 10 37 18 M31 31 C45 38 49 20 68 19 Q58 19 56 12 Q69 16 84 6');
  // The same cloud scroll turns inward from the ends of the deck.
  for(let s of [-1,1])for(let t of [-1,1]){
   g.save();g.translate(256+s*201,640+t*629);g.scale(-s*1.13,-t*1.13);
   etch(cloud,2.35,'#cab78d');g.scale(.87,.87);g.transform(0,1,1,0,0,0);etch(cloud,2.2,'#d7c79b');g.restore();
  }
  g.save();g.translate(256,640);
  for(let j=0;j<4;j++){
   g.save();g.rotate(PI*(.25+j*.5));g.translate(-9,-186);g.rotate(PI*.36);
   etch(cloud,2.5,'#c7b381');g.restore();
  }
  const jade=g.createRadialGradient(0,0,22,0,0,116);
  jade.addColorStop(0,'#98ab97');jade.addColorStop(.65,'#7e988d');jade.addColorStop(1,'#678078');
  disc(0,0,119,'#999b85',3.3,'#ded1a3');
  disc(0,0,111,jade,3.4);disc(0,0,93,'#848b79',2.7);
  const outer=new Path2D('M0 -24 C-13 -37 -14 -56 0 -84 C14 -56 13 -37 0 -24Z');
  const petal=new Path2D('M0 -20 C-25 -35 -20 -55 0 -79 C20 -55 25 -35 0 -20Z');
  const vein=new Path2D('M0 -32 Q-10 -42 0 -65 Q10 -42 0 -32 Z');
  for(let j=0;j<8;j++){
   g.rotate(PI/4);
   g.save();g.rotate(PI/8);g.fillStyle='#6e8276';g.fill(outer);etch(outer,2.6,'#c3b78f');g.restore();
   g.fillStyle='#acb299';g.fill(petal);etch(petal,3.8,'#e7c887');
   g.fillStyle='#839889';g.fill(vein);etch(vein,1.7,'#eee1bb');
  }
  for(let j=0;j<32;j++){
   g.rotate(PI/16);
   if(j%4===0)disc(0,102,4.25,'#d08f61',1.7);
   else{
    const line=new Path2D('M-6 102 L0 99 L6 102 L0 105 Z');
    g.fillStyle='#d4c896';g.fill(line);
   }
  }
  disc(0,0,25,'#869485',3.8);disc(0,0,17,'#b48967',2.4);disc(0,0,8,'#d9bf8c',1.6);
  g.restore();
  // Granite grain crosses both glaze and metal. Keep the planting stream intact.
  const keep=seed;mineral(g);seed=keep;
  const end=g.createLinearGradient(0,0,0,1280);
  end.addColorStop(0,'#45464160');end.addColorStop(.06,'#55533300');end.addColorStop(.94,'#55533300');end.addColorStop(1,'#45464160');
  g.fillStyle=end;g.fillRect(0,0,512,1280);
  return new T.MeshLambertMaterial({map:tex(g)});
 }
 const spanSurface=spanTiles();
 const raw=canvas(384);raw.fillStyle='#ffffff';raw.fillRect(0,0,384,384);
 for(let i=0;i<1200;i++){
  raw.fillStyle=pick(['#7664510f','#7664510c','#7d826701','#74786309']);
  raw.beginPath();raw.ellipse(rnd()*384,rnd()*384,range(1,24),range(1,5),range(-1,1),0,tau);raw.fill();
 }
 // Soft bevel around the individual coping stones.
 const saved=seed;
 raw.fillStyle='#81989814';raw.fillRect(0,0,384,384);
 mineral(raw);seed=saved;
 for(let i=0;i<4;i++){
  const bevel=raw.createLinearGradient(0,0,0,26);
  bevel.addColorStop(0,'#443b3766');bevel.addColorStop(.12,'#a3866d4f');bevel.addColorStop(1,'#72635300');
  raw.fillStyle=bevel;raw.fillRect(0,0,384,26);
  raw.translate(384,0);raw.rotate(PI/2);
 }
 const chalk=tex(raw);
 // Chisel marks run with the arch blocks and the panels between the uprights.
 const seams=canvas(240,96);
 seams.fillStyle='#c4c4b6';seams.fillRect(0,0,240,96);
 for(let [c,y] of [['#686e63',0],['#fff0c4',3]]){
  seams.save();seams.translate(0,y);seams.strokeStyle=c;seams.lineWidth=2.75;
  seams.strokeRect(9,9,222,78);
  seams.beginPath();seams.moveTo(120,22);seams.lineTo(147,48);seams.lineTo(120,73);seams.lineTo(93,48);seams.closePath();seams.stroke();
  for(let sign of [1,-1]){
   seams.save();seams.translate(120,48);seams.scale(sign,1);
   seams.beginPath();seams.moveTo(6,-24);seams.bezierCurveTo(40,-24,35,-3,56,-3);seams.bezierCurveTo(77,-3,84,-24,102,-22);
   seams.moveTo(31,4);seams.bezierCurveTo(37,30,75,30,85,13);seams.bezierCurveTo(95,-5,66,-4,75,11);seams.stroke();
   seams.restore();
  }
  seams.restore();
 }
 mineral(seams);
 const chisel=new T.MeshLambertMaterial({map:tex(seams),side:T.DoubleSide});
 const mats=new Map(),cube=new T.BoxGeometry(),v=(x,y,z)=>new T.Vector3(x,y,z);
 function mat(c){
  if(c.isMaterial)return c;
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c,map:stone.has(c)?chalk:null}));
  return mats.get(c);
 }
 function mesh(geo,color,x=0,y=0,z=0,group=staticArt){
  let m=new T.Mesh(geo,mat(color));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;group.add(m);return m;
 }
 function box(c,x,y,z,w,h,d){
  let m=mesh(cube,c,x,y,z);m.scale.set(w,h,d);return m;
 }
 function cyl(c,x,y,z,top,bot,h,n=8){
  return mesh(new T.CylinderGeometry(top,bot,h,n),c,x,y,z);
 }
 function rod(c,a,b,r=.02,n=6){
  let d=v(...b).sub(v(...a)),p=d.clone().multiplyScalar(.5).add(v(...a));
  let m=cyl(c,p.x,p.y,p.z,r,r,d.length(),n);
  m.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());return m;
 }
 function quad(c,p,q,r,s,w=1,h=1){
  let geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([...p,...q,...r,...s],3));
  geo.setAttribute('uv',new T.Float32BufferAttribute([0,0,w,0,w,h,0,h],2));
  geo.setIndex([0,1,2,0,2,3]);geo.computeVertexNormals();
  return mesh(geo,c);
 }
 function lathe(c,x,y,z,lines,n=8,phase=0) {
  return mesh(new T.LatheGeometry(lines.map(([r,h])=>new T.Vector2(r,h)),n,phase),c,x,y,z);
 }
 const basalt=[0x7b8078,0x898775,0x828479,0x8b8b79,0x8e8c7a,0x939586,0x737a70],
       lime=[0xcdc3aa,0xc4baa0,0xc4bca7,0xd2c5aa,0xbab6a6,0xbbb7a2],cap=0xe1d4b8,
       trim=0xaba692,shadow=0x817f6f,cream=0xd6ccb1,slate=0x626e68;
 const stone=new Set([...lime,cap,trim,cream,slate,shadow]);
 const rocks=basalt.map(color=>new T.MeshLambertMaterial({color,map:chalk}));
 for(let bank of [0,18]){
  let north=bank===0,z=north?8:18,dir=north?1:-1;
  quad(pavement,[-38,0,bank+8],[38,0,bank+8],[38,0,bank],[-38,0,bank],9.5,1).castShadow=false;
  box(0x545e56,0,-.93,z-.34*dir,76,1.72,.55);
  for(let i=0;i<4;i++){
   let x=-38.5;
   while(x<38){
    let w=range(.66,1.27);
    box(i===3?slate:pick(rocks),x+w/2,-.315-.36*i,z-dir*range(.211,.253),w-.018,.35,.485);
    x+=w;
   }
  }
  for(let s of [-1,1]){
   for(let x=2.3;x<38;){
    let w=range(.85,1.55);
    box(pick(lime),s*(x+w/2),-.0926,z-dir*.14,w-.017,.185,.47);
    box(trim,s*(x+w/2),-.174,z-dir*.12,w-.022,.055,.37);
    x+=w;
   }
  }
 }
 // The extrados follows bridgeY exactly. Voussoirs below the fascia fan out
 // from an ellipse, with separate recessed joints and a projecting keystone.
 const top=u=>bridgeY(13+u);
 function ledge(c,x0,x1,z0,z1,b0,b1,t0,t1){
  const a=[x0,b0,z0],b=[x1,b0,z0],d=[x0,b1,z1],e=[x1,b1,z1],
        f=[x0,t0,z0],g=[x1,t0,z0],h=[x0,t1,z1],j=[x1,t1,z1];
  quad(c,h,j,g,f);quad(c,a,b,e,d);quad(c,d,e,j,h);
  quad(c,b,a,f,g);quad(c,a,d,h,f);quad(c,e,b,g,j);
 }
 for(let i=0;i<30;i++){
  let u=-5+i/3,w=u+1/3,a=top(u),b=top(w);
  let low=q=>-.83+1.41*sqrt(Math.max(0,1-(q/4.32)**2));
  ledge(pick(rocks),-2.22,2.22,13+u,13+w,low(u),low(w),a-.06,b-.06);
  for(let s of [-1,1]){
   let x=s*2.185;
   ledge(pick(lime),x-.185,x+.185,13+u+.004,13+w-.004,a-.22,b-.22,a+.075,b+.075);
   ledge(trim,x-.18,x+.18,13+u,13+w,a-.26,b-.26,a-.20,b-.20);
  }
  let m=quad(spanSurface,[-2,a,13+u],[2,a,13+u],[2,b,13+w],[-2,b,13+w]);
  m.geometry.setIndex([0,2,1,0,3,2]);m.geometry.computeVertexNormals();
  m.geometry.attributes.uv.set([0,(5-u)/10,1,(5-u)/10,1,(5-w)/10,0,(5-w)/10]);
 }
 for(let s of [-1,1]){
  box(slate,0,-1.25,13+4.64*s,4.48,.87,.83);
  for(let r of [-1,1])for(let j=0;j<5;j++){
   let z=13+4.64*s;
   box(pick(rocks),r*2.21,-1.44+j*.3,z,.26,.285,.89);
  }
 }
 for(let i=0;i<27;i++){
  let a=(i+.016)*PI/27,b=(i+.984)*PI/27,c=pick(lime),key=i===13;
  let arch=(s,a,h)=>[s*(key?2.395:2.302),-.85+(1.412+h)*sin(a),13-(4.29+h)*cos(a)];
  for(let s of [-1,1]){
   let A=arch(s,a,0),B=arch(s,b,0),C=arch(s,b,key?.45:.36),D=arch(s,a,key?.45:.36);
   quad(key?cap:c,...(s>0?[B,A,D,C]:[A,B,C,D]));
   quad(trim,A,B,arch(s,b,.025).map((x,j)=>j?x:x-.024*s),arch(s,a,.025).map((x,j)=>j?x:x-.024*s));
   let inset=p=>[2.192*s,p[1],p[2]];
   quad(c,C,D,inset(D),inset(C));
   quad(shadow,...(s>0?[inset(A),inset(D),D,A]:[A,D,inset(D),inset(A)]));
   quad(shadow,...(s>0?[B,C,inset(C),inset(B)]:[inset(B),inset(C),C,B]));
   if(key)for(let [r,x,k] of [[.155,2.411,shadow],[.136,2.431,lime[1]],[.071,2.447,slate],[.046,2.458,cap]]){
    let m=cyl(k,x*s,.795,13,r,r,.028,8);m.rotation.z=PI/2;
   }
  }
  quad(shadow,arch(-1,a,0),arch(1,a,0),arch(1,b,0),arch(-1,b,0));
 }
 // Oiled silk glows amber where it meets the frame.
 const silk=canvas(96,128),amber=silk.createRadialGradient(48,64,9,48,64,74);
 amber.addColorStop(0,'#fffcde');amber.addColorStop(.51,'#ffdba0');amber.addColorStop(1,'#ca6633');
 silk.fillStyle=amber;silk.fillRect(0,0,96,128);
 for(let j=1;j<33;j++){
  silk.fillStyle=j%4?'#ac6b3122':'#ae6c3040';silk.fillRect(0,j*4,96,1);
 }
 const paper=tex(silk);
 const shine=new T.MeshLambertMaterial({map:paper,emissiveMap:paper,emissive:0xffbf66,emissiveIntensity:.66});
 // 望柱頂的八瓣蓮苞，紋理隨車製輪廓收尖。
 const bud=canvas(512,160),glaze=bud.createLinearGradient(0,0,0,160);
 for(const [p,c] of [[0,'#f4e3bf'],[.29,'#e7d5ad'],[.52,'#d8caac'],[.59,'#b9b595'],[.63,'#928669'],[.68,'#c99b55'],[.72,'#ead3a2'],[.8,'#999679'],[1,'#e4d8bc']])glaze.addColorStop(p,c);
 bud.fillStyle=glaze;bud.fillRect(0,0,512,160);
 const budSeam=new Path2D('M0 9 Q1 80 32 98 Q63 80 64 9 M19 38 Q20 72 32 78 Q44 72 45 38');
 for(let i=0;i<8;i++){
  bud.strokeStyle='#71613da3';bud.lineWidth=4.5;bud.stroke(budSeam);
  bud.translate(3,-2);bud.strokeStyle='#fff8d2ce';bud.lineWidth=3.1;bud.stroke(budSeam);
  bud.translate(61,2);
 }
 const finial=new T.MeshLambertMaterial({map:tex(bud)});
 function lamp(x,z) {
  let parent=staticArt;
  staticArt=new T.Group();staticArt.position.y=.241;parent.add(staticArt);
  const soot=0x324c50,tile=0x446163,line=0xb39e6d;

  box(shadow,x,.137,z,.536,.34,.536);
  box(trim,x,.123,z,.566,.13,.566);
  box(cream,x,.373,z,.502,.465,.502);
  lathe(cream,x,.05,z,[[.42,0],[.42,.10],[.355,.14],[.355,.47],[.27,.53],[.255,.73],[.32,.81],[.37,.83],[.37,.89],[0,.89]],4,PI/4);
  box(slate,x,.929,z,.58,.065,.58);
  box(line,x,.975,z,.54,.033,.54);
  box(shine,x,1.225,z,.398,.485,.398);
  for(let s of [-1,1]){
   for(let r of [-1,1])box(soot,x+.209*s,1.22,z+.209*r,.061,.51,.061);
   for(let i of [-1,1]){
    box(tile,x+.21*s,1.22,z+.074*i,.02,.47,.015);
    box(tile,x+.074*i,1.22,z+.21*s,.015,.47,.02);
   }
   for(let y of [1.065,1.38]){
    box(tile,x+.214*s,y,z,.02,.022,.46);
    box(tile,x,y,z+.214*s,.46,.022,.02);
   }
   for(let [a,b] of [[1,-1],[-1,1]]){
    box(tile,x+.211*s,1.216,z,.017,.211,.018).rotation.x=a*PI/4;
    box(tile,x,1.216,z+.211*s,.018,.211,.017).rotation.z=b*PI/4;
   }
   // Relief inset carved on every face of the base.
   for(let [w,c,d] of [[.22,shadow,.276],[.18,cap,.288],[.113,0x617b72,.30],[.069,0xdeb26d,.314]]){
    box(c,x+s*d,.396,z,.021,w,w).rotation.x=PI/4;
    box(c,x,.396,z+s*d,w,w,.021).rotation.z=PI/4;
   }
  }
  box(soot,x,1.466,z,.54,.052,.54);
  for(let j=0;j<4;j++){
   let u=cos(PI*j/2),w=sin(PI*j/2);
   let roof=(r,p,y=0)=>[x+r*(u-p*w),1.879-Math.pow(r/.402,.38)*.382+.083*Math.pow(abs(p),3)*(r/.402)**2+y,z+r*(w+p*u)];
   for(let k=0;k<10;k++){
    let p=k/5-1;
    for(let [r,a] of [[.405,.28],[.28,.145],[.145,.045]]) {
     quad(k%2?tile:soot,roof(r,p),roof(a,p),roof(a,p+.2),roof(r,p+.2));
     if(k===0)rod(line,roof(r,p,.012),roof(a,p,.012),.024);
    }
    quad(slate,roof(.405,p+.2),roof(.405,p+.2,-.045),roof(.405,p,-.045),roof(.405,p));
   }
  }
  lathe(tile,x,1.668,z,[[.13,0],[.096,.075],[.058,.09],[.096,.156],[.081,.22],[0,.31]],8);
  staticArt=parent;
 }
 for(let s of [-1,1]){
  let x=2.168*s;
  lamp(s*2.31,8.309);lamp(s*2.31,17.691);
  for(let end of [-1,1]){
   let z=13+end*4.676;
   box(trim,s*2.31,-.012,z,.616,.559,.638);
   box(cream,s*2.31,.20,z,.638,.099,.65);
   box(shadow,s*2.31,-.33,z,.533,.12,.604);
   box(pick(rocks),s*2.304,-.955,z,.448,1.127,.573);
  }
  // Continuous handrail, mortise blocks, secondary balusters and lotus buds.
  for(let n=0;n<10;n++){
   let z=8+n,a=bridgeY(z);
   for(let j=0;j<2;j++){
    if(n===0&&j===0||n===9&&j===1)continue;
    let u=z+j*.5,y=bridgeY(u),v=bridgeY(u+.5);
    ledge(cream,x-.092,x+.092,u,u+.5,y+.737,v+.737,y+.84,v+.84);
    ledge(cap,x-.114,x+.114,u,u+.5,y+.834,v+.834,y+.885,v+.885);
    ledge(trim,x-.086,x+.086,u,u+.5,y+.114,v+.114,y+.201,v+.201);
    ledge(cream,x-.119,x+.119,u,u+.5,y+.19,v+.19,y+.224,v+.224);
   }
   for(let k of [1/3,2/3]){
    if(n===0&&k<.5||n===9&&k>.5)continue;
    let t=z+k,y=bridgeY(t);
    lathe(pick(lime),x,y,t,[[.10,.175],[.1,.269],[.055,.313],[.074,.37],[.069,.591],[.053,.624],[.104,.689],[.104,.798]],4,PI/4);
    lathe(cap,x,y,t,[[.068,.57],[.081,.593],[.081,.611],[.058,.623]],4,PI/4);
   }
   let lo=13+(n===0?-4.427:n-5),hi=13+(n===9?4.427:n-4);
   let panel=(z,q)=>[s*2.373,bridgeY(z)+q,z];
   quad(chisel,panel(lo,-.172),panel(hi,-.172),panel(hi,.039),panel(lo,.039));
   if(n===0)continue;
   box(cream,x,a+.527,z,.241,.946,.242);
   box(trim,x,a+.143,z,.321,.212,.321);
   box(cap,x,a+.242,z,.344,.066,.344);
   box(trim,x,a+.927,z,.263,.055,.263);
   box(cream,x,a+.991,z,.321,.086,.321);
   lathe(finial,x,a+1.03,z,[[.14,0],[.101,.03],[.091,.065],[.128,.129],[.094,.199],[0,.276]]);
   for(let r of [-1,1]){
    box(trim,x+.12*r,a+.58,z,.009,.43,.139);
    box(lime[3],x+.128*r,a+.58,z,.008,.389,.107);
    box(0x778879,x+.136*r,a+.58,z,.009,.083,.083).rotation.x=PI/4;
   }
  }
 }
 // 烏篷船. Separate rigid hull for the small rocking motion at the mooring.
 const fixed=staticArt,boat=new T.Group();
 staticArt=boat;scene.add(boat);
 boat.name='烏篷船';boat.position.set(-6,river,10.08);boat.rotation.y=-.081;
 const timber=[0x77472b,0x885134,0x834825,0x995934],pine=0xbd884f,bamboo=0xcd9755,
       tar=0x443329,iron=0x304346,red=0xb5391a;
 const width=u=>.764-.652*u**4, lift=u=>.344+.249*u**4;
 const hull=(u,s,h=1)=>[u*2.62,lift(u)-.68*(1-h),s*width(u)*(.62+.38*h)];
 for(let i=0;i<22;i++){
  let a=i/11-1,b=a+1/11;
  quad(pick(timber),hull(a,1,.8),hull(b,1,.8),hull(b,-1,.8),hull(a,-1,.8));
  for(let s of [1,-1]){
   for(let [h,k,c] of [[.1,.52,tar],[.52,.73,pick(timber)],[.73,.77,tar],[.77,.92,pick(timber)],[.92,.96,pine],[.96,1,tar]]){
    let points=[hull(a,s,h),hull(b,s,h),hull(b,s,k),hull(a,s,k)];
    quad(c,...(s>0?points:points.reverse()));
   }
   rod(tar,hull(a,s),hull(b,s),.051);
   quad(pine,hull(b,s),hull(a,s),hull(a,s*.92,.80),hull(b,s*.92,.80)).material.side=T.DoubleSide;
  }
 }
 for(let s of [-1,1]){
  box(tar,s*2.624,.38,0,.071,.53,.22);
  box(pine,s*2.627,.605,0,.11,.09,.316);
  for(let u of [.693,.78,.866]){
   box(pick([0x9d663d,0xab784e,0xb27e4c]),s*u*2.62,lift(u)-.059,0,.21,.055,width(u)*1.91).rotation.z=.38*u**3*s;
  }
  box(timber[2],s*1.482,.327,0,.238,.103,1.337);
 }
 // Woven oiled bamboo, bound over a set of ribs.
 const matting=canvas(512);
 matting.fillStyle='#394a48';matting.fillRect(0,0,512,512);
 for(let i=0;i<140;i++){
  matting.fillStyle=pick(['#65716a','#576660','#4d5a57','#657269','#6a7469']);
  matting.fillRect(0,512*i/140,512,2.65);
 }
 for(let i=0;i<512;i+=12){
  matting.fillStyle='#18190724';matting.fillRect(i,0,1,512);
 }
 mineral(matting);
 const cover=new T.MeshLambertMaterial({map:tex(matting),side:T.DoubleSide});
 let canopy=(x,a,k=0)=>[x,.44+sin(a)*(.946+k),cos(a)*(.791+k)];
 for(let s of [-1,1]){
  let c=s*.74-.164;
  for(let i=0;i<18;i++){
   let a=i*PI/18,b=a+PI/18;
   let m=quad(cover,canopy(c-.72,a),canopy(c+.72,a),canopy(c+.72,b),canopy(c-.72,b));
   m.geometry.attributes.uv.set([0,i/18,1,i/18,1,(i+1)/18,0,(i+1)/18]);
   for(let j of [-1,0,1]){
    let x=c+.716*j,k=j?.016:.009;
    rod(j?pine:iron,canopy(x,a,k),canopy(x,b,k),j?.033:.026);
    if(j!==0)rod(tar,canopy(x-.056*j,a,.012),canopy(x-.056*j,b,.012),.021);
   }
  }
  for(let r of [-1,1]){
   box(tar,c,.403,.742*r,1.44,.134,.064);
   rod(bamboo,[c-.74,.466,.802*r],[c+.74,.466,.802*r],.032);
  }
 }
 for(let i=0;i<10;i++)rod(i%2?pine:bamboo,[1.257,1.316-i*.024,-.324],[1.257,1.316-i*.024,.325],.017);
 for(let s of [1,-1])rod(tar,[1.283,1.363,.21*s],[1.283,1.09,.21*s],.013);
 // Lacquered sculling oar, coiled hawser and a scarlet, ribbed lantern.
 rod(pine,[-3.29,.055,.88],[-1.197,.631,.405],.037,8);
 rod(tar,[-2.14,.34,.622],[-1.96,.423,.59],.05);
 let blade=box(timber[3],-3.27,.081,.868,.676,.171,.058);
 blade.rotation.set(0,.207,.251);
 for(let i=0;i<3;i++)mesh(new T.TorusGeometry(.137+i*.023,.017,5,15),bamboo,1.831,.38+i*.019,-.043).rotation.x=PI/2;
 rod(tar,[1.412,.337,.47],[1.412,1.348,.47],.031);
 rod(pine,[1.34,1.316,.467],[1.834,1.316,.467],.023);
 rod(tar,[1.732,1.316,.467],[1.732,1.153,.467],.013);
 const ochre=new T.MeshLambertMaterial({color:0xf04922,emissive:0xd82606,emissiveIntensity:.28});
 lathe(ochre,1.732,.784,.467,[[.072,0],[.119,.048],[.15,.137],[.151,.212],[.133,.289],[.082,.344]],14);
 for(let i=0;i<5;i++)cyl(red,1.732,.848+.055*i,.467,.156-.006*(i-2)**2,.156-.006*(i-2)**2,.009,14);
 for(let y of [.771,1.128])cyl(tar,1.732,y,.467,.095,.095,.051);
 cyl(red,1.732,.678,.467,.015,.035,.144);
 batch(boat);staticArt=fixed;
 for(let s of [-1,1]){
  let x=-6+2.12*s;
  cyl(tar,x,-.724,8.44,.099,.134,1.684,9);
  cyl(pine,x,.119,8.44,.086,.088,.014);
  for(let i=0;i<3;i++)cyl(bamboo,x,.025-.044*i,8.44,.112,.112,.03);
  let rope=u=>[x+.35*u*s,-.027-.861*u-.225*sin(u*PI),8.44+u*(1.631+.194*s)];
  for(let i=0;i<6;i++)rod(pine,rope(i/6),rope((i+1)/6),.017);
 }
 // The cupped pads, veins and two petal whorls use independent vertex tints.
 const pigment=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 function petalMesh(points,colors,indices){
  let g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors.flatMap(c=>new T.Color(c).toArray()),3));
  g.setIndex(indices);g.computeVertexNormals();return mesh(g,pigment);
 }
 const haze=canvas(64),fade=haze.createRadialGradient(32,32,4,32,32,32);
 fade.addColorStop(0,'#fff');fade.addColorStop(.61,'#ffffffcb');fade.addColorStop(1,'#ffffff00');
 haze.fillStyle=fade;haze.fillRect(0,0,64,64);
 const poolShade=new T.MeshBasicMaterial({map:tex(haze),color:0x13564f,transparent:true,opacity:.79,depthWrite:false});
 function pad(x,z,r,y){
  let axis=rnd()*tau,phase=rnd()*tau,points=[[x,y,z]],colors=[0x92ba4d],idx=[];
  let c=pick([0x467f46,0x568f42,0x599947,0x547c32,0x97ac38,0x6a9f49,0x98bc5c]);
  for(let n=0;n<=18;n++){
   let a=axis+n*(tau-.336)/18,dx=cos(a)*r,dz=sin(a)*r;
   let h=y+r*(.093*sin(3*a+phase)+.047*sin(7*a+axis)+.132);
   points.push([x+dx,h,z+dz]);colors.push(n%3?c:0x85ae47);
   if(n>0)idx.push(0,n+1,n);
  }
  petalMesh(points,colors,idx).castShadow=false;
  if(y>river+.109)rod(0x406a3b,[x+.044,river,z+.037],[x,y,z],.013);
  let m=mesh(new T.CircleGeometry(r*1.28,14),poolShade,x+.044,river+.004+r*.014,z+.021);
  m.rotation.x=-PI/2;m.castShadow=false;
 }
 function blossom(x,z,h,k){
  let y=river+h;
  rod(0x629137,[x-.033,river,z+.097],[x,y,z],.013);
  let pts=[],col=[],idx=[];
  for(let n=0;n<16;n++){
   let a=n*tau/8+(n>=8?.362:0),radius=n>=8?.077:.155,height=n>=8?.18:.118;
   let dx=cos(a)*k,dz=sin(a)*k,start=pts.length;
   for(let [r,w,q,c] of [[0,0,0,0xffdcad],[.6,-.046,.29,0xff9ba5],[.63,.046,.29,0xffc6c7],[.9,-.032,.73,0xf77792],[.9,.032,.73,0xff96b6],[1,0,1,0xdd4972]]){
    pts.push([x+dx*radius*r+dz*w,y+k*q*height,z+dz*radius*r-dx*w]);col.push(c);
   }
   idx.push(...[0,1,2,1,3,2,2,3,4,3,5,4].map(i=>start+i));
  }
  petalMesh(pts,col,idx);
  cyl(0xffb633,x,y+.104*k,z,.047*k,.031*k,.046*k);
 }
 for(let [cx,cz,count] of [[4.4,9.32,19],[7.15,9.95,16],[11.52,8.95,12],[-4.36,16.93,14],[-6.25,15.83,11],[-9.42,17.08,16],[8.2,16.88,15],[-10.93,9.51,13],[3.54,17.03,7],[13,16.81,13],[-17,16.71,15]]){
  for(let i=0;i<count;i++){
   let a=i*2.4,w=sqrt(i)*.306,x=cx+cos(a)*w*1.31,z=cz+sin(a)*w*.64,r=range(.114,.32);
   pad(x,z,r,river+(i%4===0?range(.131,.295):range(.025,.073)));
   if(i%7===0)blossom(x+.122,z-.164,range(.193,.481),range(.74,1.26));
  }
 }
 // Reed beds and the brown spindles of flowering cattails.
 for(let [x,z] of [[3.02,8.28],[3.36,8.32],[6.71,8.22],[7.11,8.35],[9.51,8.24],[-4.27,17.69],[-4.85,17.62],[-7.56,17.72],[5.03,17.64],[-10.25,8.38],[12.74,8.26]]){
  let pts=[],idx=[],col=[];
  for(let j=0;j<24;j++){
   let a=tau*rnd(),dx=cos(a),dz=sin(a),k=range(.34,.876),r=range(.11,.597),w=range(.018,.042),n=pts.length;
   for(let [u,v,height,c] of [[0,0,-.06,0x2d683e],[.29,-1,.72,0x488336],[.29,1,.72,0x68a72b],[.62,-.68,1,0x89b538],[.62,.68,1,0xabc544],[1,0,.879,0xcdd55d]]){
    pts.push([x+dx*u*r+dz*v*w,river+height*k,z+dz*u*r-dx*v*w]);col.push(c);
   }
   idx.push(...[0,1,2,1,3,2,2,3,4,3,5,4].map(i=>n+i));
  }
  petalMesh(pts,col,idx);
  for(let j=0;j<3;j++){
   let a=range(-.23,.23),h=range(.56,1.05),point=y=>[x+a*y,river+y,z+.098*y];
   rod(0x7b863e,point(0),point(h+.053),.011);
   rod(0xba8143,point(h-.176),point(h),.026);
  }
 }
 // A tidemark and trailing stonecrop soften the meeting of wall and water.
 const pebble=new T.OctahedronGeometry(1,0);
 for(let sign of [1,-1])for(let i=0;i<43;i++){
  let x=pick([-1,1])*range(2.7,19),z=13+4.97*sign;
  for(let j=0;j<7;j++){
   let y=river+range(-.06,.05),m=mesh(pebble,pick([0x59724b,0x64804a,0x487453,0x465c50]),x+range(-.29,.29),y,z);
   m.scale.set(range(.069,.236),range(.064,.216),range(.087,.183));m.rotation.y=rnd()*PI;
  }
  if(i%3===0){
   for(let j=0;j<6;j++){
    let d=range(.08,.448),w=range(-.205,.205);
    for(let k=0;k<d;k+=.072){
     let m=mesh(pebble,pick([0x59913e,0x79983d,0x556f33,0x80ab4e]),x+w+range(-.041,.041),.011-k,z-.039*sign);
     m.scale.set(range(.045,.097),.069,.048);m.rotation.y=rnd()*PI;
    }
   }
  }
 }
 batch(staticArt);
 // Several scales of drifting pigment share one noise texture. The distorted
 // reflections are drawn in plan, avoiding an additional render of the village.
 let d=new Uint8Array(4*256*256);
 for(let i=0;i<d.length;i++)d[i]=rnd()*256;
 const noise=new T.DataTexture(d,256,256);
 noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.minFilter=noise.magFilter=T.LinearFilter;noise.needsUpdate=true;
 const water=new T.MeshLambertMaterial(),time={value:0};
 // 紅白錦鯉的三格原畫，按魚頭中線對齊。只沿水面平移和轉向。
 const koi=typeof inks!=='undefined'&&inks.koi;
 const koiCels=[[242,12,423],[624,429,810],[1011,816,1245],[624,429,810]];
 // 中心、兩軸、角速度、起始相位、魚長（公尺）。西側一對，東側一尾。
 const paths=[
  [-6.16,13.22,2.04,1.42,.268,1.58,.67],
  [-6.16,13.17,1.72,1.06,.268,.87,.49],
  [4.91,13.14,1.72,2.13,.232,2.34,.57]
 ];
 const headings=paths.map(()=>new T.Vector4()),frames=paths.map(()=>new T.Vector4());
 function swim(t){
  paths.forEach(([x,z,w,h,rate,start,size],i)=>{
   const a=t*rate+start+.098*sin(t*.87+i),b=2*a+.46*i;
   const dx=-w*sin(a)+.38*cos(b),dz=h*cos(a)-.22*sin(b);
   const scale=1020/(size*Math.hypot(dx,dz));
   headings[i].set(x+w*cos(a)+.19*sin(b),z+h*sin(a)+.11*cos(b),dx*scale,dz*scale);
   const stroke=t*(4.8+i*.31)+.51*sin(t*1.65+i)+i;
   frames[i].set(...koiCels[Math.floor(stroke)%4],.90+.075*cos(2*a+i));
  });
 }
 if(koi){water.defines={USE_KOI:1};swim(0)}
 water.onBeforeCompile=shader=>{
  shader.uniforms.currentTime=time;
  shader.uniforms.riverGrain={value:noise};
  if(koi){
   shader.uniforms.koiPaint={value:koi};
   shader.uniforms.koiHeadings={value:headings};
   shader.uniforms.koiFrames={value:frames};
  }
  shader.vertexShader='varying vec2 stream;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   stream=vec2(position.x,13.-position.y);
  `);
  shader.fragmentShader=`
   uniform float currentTime;
   uniform sampler2D riverGrain;
   varying vec2 stream;
   #ifdef USE_KOI
   uniform sampler2D koiPaint;
   uniform vec4 koiHeadings[3],koiFrames[3];
   vec3 beneathSurface(vec3 water,vec2 p,vec4 pose,vec4 frame){
    vec2 d=p-pose.xy;
    vec2 pixel=vec2(612.,frame.x)+vec2(dot(d,pose.zw),dot(d,vec2(-pose.w,pose.z)));
    vec2 uv=vec2(pixel.x,1254.-pixel.y)/1254.;
    #ifdef texture2DGradEXT
    vec2 du=dFdx(uv),dv=dFdy(uv);
    #endif
    if(pixel.x<55.||pixel.x>1170.||pixel.y<frame.y||pixel.y>frame.z)return water;
    #ifdef texture2DGradEXT
    vec4 ink=texture2DGradEXT(koiPaint,uv,du,dv);
    #else
    vec4 ink=texture2D(koiPaint,uv);
    #endif
    return mix(water,ink.rgb,frame.w*ink.a);
   }
   #endif
   vec3 wash(vec2 p) {
     vec2 q=floor(p),a=fract(p);
     return texture2D(riverGrain,(q+.5+a*a*(3.-2.*a))/256.).rgb;
   }
   float border(float h, float w) {return 1.-smoothstep(0.,w,abs(h));}
   float circles(vec2 q, float phase){
    float f=fract(phase);
    float r=length(q)-f*.935;
    float rings=border(r,.036)+.63*border(r+.11,.031)+.26*border(r+.225,.024);
    return rings*smoothstep(.02,.34,f)*(1.-smoothstep(.37,.99,f));
   }
   vec3 jade(vec2 p, vec3 lighting){
    float t=currentTime;
    vec3 sky=wash(p*.72+vec2(-t*.065,0.));
    vec3 pool=wash(p*.247+.24*sky.xy);
    vec3 curl=wash(p*vec2(1.56,5.7)+vec2(-t*.5,t*.19)+sky.gb*.81);
    vec3 rill=wash(p*vec2(3.,14.)+vec2(-t*.78,-t*.325)+.59*curl.bg);
    vec3 streak=wash(p*vec2(5.74,28.1)+vec2(-t,t*.42)+.84*curl.gb);
    vec2 warp=(curl.gb*.58+rill.rb*.55+streak.gr*.24-.685);
    float bank=5.-abs(p.y-13.);
    vec2 boat=p-vec2(-6.,10.08);
    float bow=length(vec2(boat.x*.318,boat.y-boat.x*.081))-.655;
    float pier=max(abs(p.x)-2.24,bank-.72);
    float shores=min(bow,min(bank,pier));
    float arch=abs(p.x-.3)-2.05;
    float reed=smoothstep(.12,.68,sky.r*.41+pool.g*.68+.39*warp.y);
    float shallow=1.-smoothstep(0.,3.5,bank+.52*warp.x);
    vec3 water=mix(vec3(.019,.19,.229),vec3(.073,.447,.406),pool.r);
    water=mix(water,vec3(.14,.53,.428),shallow*.77);
    water=mix(water,vec3(.042,.209,.16),reed*shallow*.61);
    #ifdef USE_KOI
    for(int i=0;i<3;i++)water=beneathSurface(water,p,koiHeadings[i],koiFrames[i]);
    #endif
    // The bridge, masonry quay and canopy are reflected in broken bands.
    float rim=p.y-8.+warp.y*1.47;
    float mirror=1.-smoothstep(.0,2.41,rim);
    vec3 shade=mix(vec3(.061,.173,.127),vec3(.17,.254,.182),sky.b);
    water=mix(water,shade,mirror*.75);
    float reflected=1.-smoothstep(-.12,.47,arch+warp.x*1.23-.69);
    float covered=1.-smoothstep(-.02,.074,bow+warp.y*.4-.41*step(0.,boat.y));
    water=mix(water,vec3(.022,.127,.128),reflected*.72);
    water=mix(water,vec3(.038,.116,.113),covered*.87);
    water*=.62+.38*smoothstep(-.06,.45,shores);
    float skyLit=smoothstep(.47,.84,sky.g*.64+pool.b*.39+.225*warp.x);
    float flatness=smoothstep(.46,.62,.75*curl.g+.25*rill.g);
    vec3 clouds=vec3(.337,.756,.702)*(.87+sky.g*.19);
    float lightGap=smoothstep(-.44,.56,min(arch+.7*warp.x,shores));
    water=mix(water,clouds,skyLit*(.19+.52*flatness)*lightGap);
    water*=.87+.16*curl.r+.12*rill.g;
    float fleck=.42*streak.g+.38*rill.b+.2*curl.r;
    float streaks=smoothstep(.646,.717,fleck);
    float sparkle=smoothstep(.724,.818,fleck);
    float foam=border(shores-.066-.087*warp.y,.053)*smoothstep(.12,.4,rill.r)
              +border(shores-.236+.144*warp.y,.032)*smoothstep(.45,.84,curl.b);
    float glints=smoothstep(.24,.76,sky.b+.19*pool.r);
    float glitter=(streaks*.123+sparkle*.88)*lightGap*(.076+.924*glints);
    // The orthographic view projects a reflection roughly (.61,1.40) metres
    // along the water for every metre above it. Break the edges with the ripples.
    vec2 echo=p+vec2(.57,.59)*warp+.075*(streak.rg-.5);
    float rightArch=clamp(1.-.046*pow(abs(echo.y-16.6),2.),0.,1.);
    float stoneLine=echo.x-3.19-.74*rightArch;
    float railFoot=border(stoneLine,.245)+.52*border(stoneLine-.47,.112);
    float baluster=border(fract(echo.y+.2*rightArch)-.5,.17)*border(stoneLine-.25,.42);
    float railMask=smoothstep(10.2,11.8,echo.y)*smoothstep(0.,1.,shores);
    water=mix(water,vec3(.26,.42,.326),(.30*railFoot+.27*baluster)*railMask);
    // Willow and rock silhouettes near the shore. The warm strokes belong
    // to the north lamps and the smaller red one on the covered boat.
    vec3 leaf=wash(vec2(p.x*2.67,p.y*.72)+.89*warp+.061*vec2(t,-t));
    float willow=smoothstep(.36,.73,.46*leaf.g+.31*reed+.34*sky.b);
    float hang=1.-smoothstep(.37,3.12,bank+warp.y-.48*pool.r);
    water=mix(water,vec3(.052,.201,.151),willow*hang*.51);
    float sunlit=smoothstep(.66,.87,leaf.r*.54+curl.b*.46)*hang;
    water+=vec3(.17,.144,.037)*sunlit;
    vec2 paperLight=(echo-vec2(-3.75,12.06))*vec2(3.8,1.42);
    vec2 lampLight=vec2(abs(echo.x-1.79)-2.31,echo.y-12.41)*vec2(2.43,1.12);
    float scintillation=smoothstep(.48,.76,.52*rill.g+.36*streak.b+.12*curl.g);
    float boatGlow=1.-smoothstep(.02,1.13,length(paperLight));
    float bridgeGlow=1.-smoothstep(.16,1.47,length(lampLight));
    water=mix(water,vec3(.76,.132,.061),boatGlow*(.42+.55*scintillation));
    water+=vec3(.78,.48,.16)*bridgeGlow*(.13+.69*scintillation);
    // Thin arcs of refracted sun. Keep them just visible beneath the broader
    // reflection, and suppress them in the boat and arch shadows.
    vec3 facets=wash(2.2*p+.51*curl.rg+.44*sky.gb+vec2(-.17*t,.09*t));
    vec2 lens=facets.rg-facets.gb;
    float lace=border(min(abs(lens.x),abs(lens.y)),.066)*smoothstep(.19,.75,facets.b);
    water+=vec3(.068,.106,.077)*lace*lightGap*(.23+.77*shallow);
    vec2 hullWake=vec2(boat.x*.319,boat.y-boat.x*.081)+.11*warp;
    float wakeDist=length(hullWake)-.84;
    float wake=border(wakeDist,.019)+.52*border(wakeDist-.115,.014);
    water+=vec3(.29,.381,.31)*wake*smoothstep(.35,.73,curl.r);
    vec2 ripples=p+.041*warp;
    float rings=circles(ripples-vec2(4.67,10.07),t*.219)
               +circles(ripples-vec2(-5.41,15.58),t*.314+.42)
               +circles(ripples-vec2(9.32,12.16),t*.198+.62)
               +circles(ripples-vec2(-8.91,10.82),t*.268+.36)
               +.64*circles(ripples-vec2(3.76,16.51),t*.204+.17)
               +.57*circles(ripples-vec2(-3.76,10.91),t*.248+.48);
    vec3 lit=water*(.44+.63*lighting);
    lit+=vec3(.61,.94,.86)*rings*(.22+.21*curl.g);
    lit*=.91+.145*sky.r;
    lit+=vec3(.037,.092,.11)*smoothstep(.26,.86,pool.b)*curl.b;
    return lit+vec3(.91,.988,.854)*(glitter+.31*foam);
   }
  `+shader.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight=jade(stream,outgoingLight);
   #include <opaque_fragment>
  `);
 };
 const riverPlane=new T.Mesh(new T.PlaneGeometry(76,10.2),water);
 riverPlane.name='清溪';riverPlane.position.set(0,river,13);riverPlane.rotation.x=-PI/2;riverPlane.receiveShadow=true;
 scene.add(riverPlane);
 return {update(t){
  time.value=t;
  if(koi)swim(t);
  boat.position.y=river+.022*sin(1.57*t);
  boat.rotation.x=.017*cos(.918*t);
  boat.rotation.z=.009*sin(1.12*t);
 }};
}
