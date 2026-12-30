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
 function pave(){
  let g=canvas(1024),s=g.canvas.width;
  g.fillStyle='#807963';g.fillRect(0,0,s,s);
  g.lineJoin='round';g.lineCap='round';
  function path(p){
   g.beginPath();p.forEach(([x,y])=>g.lineTo(x,y));g.closePath();
  }
  const shades=['#c8bfa8','#c7bda8','#bcb8a7','#d3c4ae','#cbc3ad','#b5b4a3','#c5bfae','#c8bda6','#ccc1ab'];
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
     path(p);g.fillStyle=shade;g.fill();g.clip();
     g.strokeStyle='rgba(98,77,56,.22)';g.lineWidth=5;g.stroke();
     g.translate(0,1.7);g.beginPath();g.moveTo(...p[0]);g.lineTo(...p[1]);g.lineTo(...p[2]);g.strokeStyle='rgba(255,247,208,.75)';g.lineWidth=1.5;g.stroke();
     for(let k=0;k<23;k++) {
      g.fillStyle=pick(['rgba(89,78,52,.06)','rgba(255,254,220,.095)','rgba(91,109,71,.04)']);
      g.beginPath();g.ellipse(x+w*rnd(),y+h*rnd(),range(1,16),range(.5,5),range(-.8,.8),0,tau);g.fill();
     }
     if(rnd()<.18){
      let a=x+w*r,b=y0;g.beginPath();g.moveTo(a,b);
      for(let i=0;i<6;i++)g.lineTo(a+=range(-6,9),b+=range(1,5));
      g.strokeStyle='#6f624861';g.lineWidth=1;g.stroke();
     }
     g.restore();
    }xx=x1;
   }y+=h;
  }
  mineral(g); return tex(g);
 }
 const pavement=new T.MeshLambertMaterial({map:pave()});
 // Stone edging inlaid with a repeating 回紋. The small rosette at the apex
 // uses the same chisel lines as the end pillars.
 function spanTiles(){
  let g=canvas(512,1280);
  g.drawImage(pavement.map.image,14,0,512,1024,0,0,512,1024);
  g.drawImage(pavement.map.image,14,0,512,256,0,1024,512,256);
  g.fillStyle='#77928f30';g.fillRect(0,0,512,1280);
  function looped(f){
   g.strokeStyle='#736f5cbd';g.lineWidth=2;f();g.save();
   g.translate(0,1.7);g.strokeStyle='#fffad1b2';g.lineWidth=1.56;f();g.restore();
  }
  for(let i of [-1,1]){
   g.save();if(i===1){g.translate(512,0);g.scale(-1,1)}
   g.fillStyle='#b7b29e';g.fillRect(0,0,41,1280);
   looped(()=>{
    g.beginPath();g.moveTo(41,0);g.lineTo(41,1280);g.moveTo(36,0);g.lineTo(36,1280);
    for(let y=0;y<1280;y+=64){
     g.moveTo(9,y);g.lineTo(9,y+56);g.lineTo(24,y+56);g.lineTo(24,y+40);g.lineTo(17,y+40);g.lineTo(17,y+48);
     g.moveTo(32,y+64);g.lineTo(32,y+8);g.lineTo(17,y+8);g.lineTo(17,y+24);g.lineTo(24,y+24);g.lineTo(24,y+16);
     g.moveTo(9,y+32);g.lineTo(32,y+32);
    }g.stroke();
   });
   let soft=g.createLinearGradient(0,0,69,0);soft.addColorStop(0,'#4a463b97');soft.addColorStop(1,'#55483900');
   g.fillStyle=soft;g.fillRect(0,0,69,1280);g.restore();
  }
  g.translate(256,640);g.beginPath();g.arc(0,0,87,0,tau);
  g.fillStyle='#aea996';g.fill();
  looped(()=>{
   for(let r of [87,81,74,27,22,7]){g.beginPath();g.arc(0,0,r,0,tau);g.stroke()}
   for(let i=0;i<12;i++){
    g.rotate(tau/12);g.beginPath();g.moveTo(0,28);
    g.bezierCurveTo(17,35,13,48,0,71);g.bezierCurveTo(-13,48,-17,35,0,28);
    g.moveTo(0,36);g.lineTo(0,60);g.stroke();
   }
  });
  g.resetTransform();
  let end=g.createLinearGradient(0,0,0,1280);
  end.addColorStop(0,'#4e4f3977');end.addColorStop(.04,'#6d604400');end.addColorStop(.96,'#6d604400');end.addColorStop(1,'#4e4f3977');
  g.fillStyle=end;g.fillRect(0,0,512,1280);
  return new T.MeshLambertMaterial({map:tex(g)});
 }
 const spanSurface=spanTiles();
 const raw=canvas(384);raw.fillStyle='#ffffff';raw.fillRect(0,0,384,384);
 for(let i=0;i<1200;i++){
  raw.fillStyle=pick(['#7664510f','#7664510c','#7d826701','#74786309']);
  raw.beginPath();raw.ellipse(rnd()*384,rnd()*384,range(1,24),range(1,5),range(-1,1),0,tau);raw.fill();
 }
 const chalk=tex(raw);
 // Chisel marks run with the arch blocks and the panels between the uprights.
 const seams=canvas(240,96);
 seams.fillStyle='#efe9dc';seams.fillRect(0,0,240,96);
 for(let [c,y] of [['#ac9a7d',0],['#fffcf0',2]]){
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
 const stone=new Set([...lime,cap,trim,cream]);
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
 function lamp(x,z) {
  let parent=staticArt;
  staticArt=new T.Group();staticArt.position.y=.241;parent.add(staticArt);
  const soot=0x435358,tile=0x536367,line=0x89958a;
  let shine=new T.MeshLambertMaterial({color:0xffdeb0,emissive:0xffac42,emissiveIntensity:.74});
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
   for(let [w,c,d] of [[.22,shadow,.276],[.18,cap,.288],[.113,trim,.30],[.069,cap,.314]]){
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
   lathe(cap,x,a+1.03,z,[[.14,0],[.101,.03],[.091,.065],[.128,.129],[.094,.199],[0,.276]]);
   for(let r of [-1,1]){
    box(trim,x+.12*r,a+.58,z,.009,.43,.139);
    box(lime[3],x+.128*r,a+.58,z,.008,.389,.107);
    box(shadow,x+.136*r,a+.58,z,.009,.083,.083).rotation.x=PI/4;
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
 water.onBeforeCompile=shader=>{
  shader.uniforms.currentTime=time;
  shader.uniforms.riverGrain={value:noise};
  shader.vertexShader='varying vec2 stream;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   stream=vec2(position.x,13.-position.y);
  `);
  shader.fragmentShader=`
   uniform float currentTime;
   uniform sampler2D riverGrain;
   varying vec2 stream;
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
    vec3 water=mix(vec3(.024,.238,.239),vec3(.076,.479,.42),pool.r);
    water=mix(water,vec3(.14,.53,.428),shallow*.77);
    water=mix(water,vec3(.042,.209,.16),reed*shallow*.61);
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
    vec3 clouds=vec3(.304,.734,.693)*(.87+sky.g*.19);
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
    vec2 ripples=p+.041*warp;
    float rings=circles(ripples-vec2(4.67,10.07),t*.219)
               +circles(ripples-vec2(-5.41,15.58),t*.314+.42)
               +circles(ripples-vec2(9.32,12.16),t*.198+.62)
               +circles(ripples-vec2(-8.91,10.82),t*.268+.36);
    vec3 lit=water*(.44+.63*lighting);
    lit+=vec3(.61,.94,.86)*rings*(.22+.21*curl.g);
    lit*=.91+.145*sky.r;
    lit+=vec3(.037,.092,.11)*smoothstep(.26,.86,pool.b)*curl.b;
    return lit+vec3(.87,.991,.883)*(glitter+.49*foam);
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
  boat.position.y=river+.022*sin(1.57*t);
  boat.rotation.x=.017*cos(.918*t);
  boat.rotation.z=.009*sin(1.12*t);
 }};
}
