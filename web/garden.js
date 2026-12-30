// 柳岸的曲枝、垂葉和桃花按岸線分區，枝葉隨風，樹幹與駁岸不動。
function createGarden(scene){
 let seed=2931;const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const pick=a=>a[Math.floor(rand()*a.length)],R=(a,b)=>a+(b-a)*rand(),C=Math.cos,S=Math.sin;
 const all=new T.Group();scene.add(all);all.name='兩岸春色';
 const boxes=new T.BoxGeometry(1,1,1),sphere=new T.IcosahedronGeometry(1,0),mats=new Map();
 const mat=c=>{if(c.isMaterial)return c;if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));return mats.get(c)};
 function prop(g,c,x,y,z,w=1,h=1,d=1,cast=false,parent=all){
  const a=new T.Mesh(g,mat(c));a.position.set(x,y,z);a.scale.set(w,h,d);a.receiveShadow=!c.map||c.map===moss;a.castShadow=cast;parent.add(a);return a;
 }
 function texture(size,draw){
  let q=document.createElement('canvas');q.width=q.height=size;draw(q.getContext('2d'),size);
  let map=new T.CanvasTexture(q);map.colorSpace=T.SRGBColorSpace;return map;
 }
 const moss=texture(512,(b,n)=>{
  b.fillStyle='#718248';b.fillRect(0,0,n,n);
  for(let i=0;i<37000;i++){
   b.fillStyle=pick(['#bac34f33','#d0b95644','#35493433','#68923755']);
   let r=R(1,7);b.fillRect(n*rand(),n*rand(),r,r*.61);
  }
 });
 moss.wrapS=moss.wrapT=T.RepeatWrapping;moss.repeat.set(15,15);
 for(let [z,l] of [[-18,36],[38,24]])prop(boxes,new T.MeshLambertMaterial({map:moss}),0,-.155,z,92,.28,l);
 const twigs=texture(128,(b,n)=>{
  b.lineWidth=1.1;b.strokeStyle='#59652b';b.beginPath();b.moveTo(64,0);
  for(let i=0;i<20;i++){
   let y=i*6,x=64+7*S(i*.34);b.lineTo(x,y);
  }b.stroke();
  for(let i=0;i<19;i++){
   let y=i*6,x=64+7*S(i*.34),s=i%2?1:-1,l=s*R(17,42);
   b.fillStyle=pick(['#bad340','#add24b','#dae864','#82ad25','#73ab2f']);
   b.beginPath();b.moveTo(x,y);b.quadraticCurveTo(x+l*.64,y-3,x+l,y+18);b.quadraticCurveTo(x+l*.32,y+8,x,y);b.fill();
  }
 });
 function petals(pink){
  return texture(256,(b,n)=>{
   for(let j=0;j<220;j++){
    let a=rand()*TAU,r=109*Math.sqrt(rand()),x=128+r*C(a),y=128+r*S(a);
    b.fillStyle=pick(pink?(y<138?['#ffe3ce','#fff5e2','#ffaab2','#ffd2c9']:['#f98495','#f0577b','#bf436a','#ffd0c4']):y<130?['#b8d54c','#afc740','#89b73e','#73953f']:['#547a34','#4b792a','#618331','#408057']);
    if(pink&&j%3===0){
     for(let k=0;k<5;k++){b.beginPath();b.arc(x+8*S(k*1.2566),y+8*C(k*1.2566),7,0,TAU);b.fill()}
     b.fillStyle='#fdd578';b.fillRect(x-3,y-3,6,6);
    }else{
     b.beginPath();b.ellipse(x,y,R(5,11),R(8,23),rand()*PI,0,TAU);b.fill();
    }
   }
  });
 }
 const stamp=map=>new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.36});
 const peach=stamp(petals(true)),leaf=stamp(petals(false)),willow=stamp(twigs);
 const sheet=new T.PlaneGeometry();
 function timber(p,q,r,h){
  const mid=p.clone().lerp(q,.5),delta=q.clone().sub(p);
  let o=prop(new T.CylinderGeometry(h,r,1,7),pick([0x5f3626,0x543426,0x694130]),mid.x,mid.y,mid.z,1,delta.length()+.02,1,true);
  o.quaternion.setFromUnitVectors(vec(0,1,0),delta.normalize());
 }
 const clusters=[];
 function tree(x,z,size,pink,lean=1){
  const base=vec(x,.12,z),mid=vec(x+.28*lean*size,size*1.41,z-.29),tip=vec(x+lean*.68*size,2.44*size,z);
  timber(base,mid,.265*size,.18*size);timber(mid,tip,.19*size,.131*size);
  let crown=new T.Group();crown.position.copy(tip);all.add(crown);
  for(let j=0;j<9;j++){
   let a=j*2.4,R0=size*R(1,2.4),span=size*R(.64,1.38);
   let pt=tip.clone().add(vec(R0*C(a),size*R(.64,2.25),R0*S(a)));
   let elbow=tip.clone().lerp(pt,.6);elbow.y-=R(.14,.49);
   let fork=j%3===0?mid:tip;
   timber(fork,elbow,.124*size,.082*size);timber(elbow,pt,.086*size,.024*size);
   for(let k=0;k<4;k++){
    let b=k*2+.34,c=pt.clone().add(vec(C(b)*span*.79,R(.07,.7)*size,span*S(b)*.77));
    timber(pt,c,.037*size,.009*size);
    const local=c.clone().sub(tip);
    for(let m=0;m<3;m++){
     let w=span*R(1.12,1.64),o=prop(sheet,pink?peach:leaf,local.x+R(-.34,.34),local.y+R(-.31,.31),local.z+R(-.29,.29),w,w*R(.58,.94),1,m===0,crown);
     o.rotation.set(-R(.17,1.37),R(-1.28,1.62),R(-1,1));
    }
    if(!pink)for(let m=0;m<3;m++){
     let len=R(1.65,3.89)*size,drop=prop(sheet,willow,local.x+R(-.45,.45),local.y-len*.44,local.z+R(-.46,.46),R(.4,.75),len,1,false,crown);
     drop.rotation.y=R(-.83,1.57);drop.rotation.z=R(-.19,.16);
    }
   }
  }
  crown.removeFromParent();scene.add(crown);batch(crown);clusters.push({crown,base,x,z});
 }
 // Garden walls and distant foliage frame the section without entering the path.
 const colors=[0x768931,0x809844,0x53753e,0x6a9236,0x324f32];
 function bush(x,z,w,h,flowers=false){
  let c=prop(sphere,pick(colors),x,h*.32,z,w*.77,h*.36,w*.77,false);
  c.rotation.y=rand()*PI;
  for(let j=0;j<8;j++){
   let a=TAU*rand(),r=.8*rand(),o=prop(sheet,flowers&&j%4===0?peach:leaf,x+C(a)*r*w,h*(.84-r*.52),z+S(a)*r*w,w*1.36,w*1.09,1);
   o.rotation.set(-R(.15,1.4),rand()*PI,R(-.6,.5));
  }
 }
 for(let s of [-1,1]){
  for(let [a,b] of [[-15,0],[0,8],[18,26]]){
   let x=s*(a<0?7.63:9.01),l=b-a;
   prop(boxes,0x736556,x,.13,(a+b)/2,1,.26,l,true);
   prop(boxes,0xb2a080,x,.264,(a+b)/2,1.04,.072,l);
   for(let i=a+.35;i<b;i+=.86)bush(x+R(-.14,.14),i,R(.53,.86),R(.77,1.23),rand()>.55);
  }
  for(let i=-19;i<30;i+=1.73)if(i<7||i>19)bush(11*s,i,2.32,R(1.5,3.01),rand()>.6);
  for(let i=0;i<45;i++){
   let x=R(4.8,8.3)*s,z=pick([R(.15,.38),R(7.7,7.94),R(18.13,18.31)]);
   prop(sphere,0x91aa42,x,.005,z,.13,.008,.061);
  }
 }
 for(let i=-17;i<18;i+=1.34){
  prop(boxes,0x93806b,i,.15,24.55,1.34,.3,1.16);
  prop(boxes,0xccbc97,i,.29,24.55,1.33,.058,1.18);
  bush(i,24.61,.62,R(.64,.79),true);bush(i,26.14,1.5,R(1.06,1.35));
  bush(i,-11.08,1.37,R(2.42,3.37),i>2);
  bush(i,-13.2,2.75,R(3,5.9),rand()<.48);
 }
 for(let i=-14;i<=14;i+=2.45)for(let z of [-5,30]){
  if(z<0&&Math.abs(i)<11)continue;
  for(let j=0;j<3;j++)bush(i+R(-1.8,1.8),z+R(-3,3),R(1,2),R(1.7,4.61),rand()<.21);
 }
 for(let [x,z,size,pink,s] of [[-9.37,6.7,1.23,false,1],[9.26,5.19,1.08,true,-1],[9.3,18.79,1.13,false,-1],[-9.4,20.1,1.05,true,1],[-7.97,-3.4,1.12,true,-1],[8.47,-4.59,1.24,true,1],[-4.27,-12.01,1.34,false,-1],[-12.9,18.8,1.26,false,-1],[12.7,6.88,1.27,false,1]])tree(x,z,size,pink,s);
 for(let s of [-1,1])for(let i=0;i<270;i++){
  const x=s*(1.1+7.5*Math.sqrt(rand())),z=rand()>.47?R(.14,7.8):R(18.18,24);
  let o=prop(sheet,pick([0xf67477,0xffb6c2,0xffb1ae,0xfbd7d2]),x,.016,z,R(.025,.067),R(.04,.088),1);
  o.rotation.set(-PI/2,0,rand()*TAU);
 }
 batch(all);
 const seeds=[],pts=new T.BufferGeometry(),buf=new Float32Array(3*99);
 for(let i=0;i<99;i++)seeds.push([R(-10,10),R(0,7),R(-1,26),R(.46,1.05)]);
 pts.setAttribute('position',new T.BufferAttribute(buf,3));
 const falling=new T.Points(pts,new T.PointsMaterial({size:.065,color:0xffc8c7,transparent:true,opacity:.91,depthWrite:false}));
 falling.frustumCulled=false;scene.add(falling);
 return {update(t,x,z){
   for(let [i,{crown,base}] of clusters.entries()){
    crown.rotation.z=.028*S(t*1.81+i*7.11)+.012*S(t*3.18+i);
    crown.rotation.x=.018*C(t*1.47+i);
    const d=base.z-z;
    crown.visible=d<0||d>11||Math.abs(base.x-x-d*.43)>3.7;
   }
   seeds.forEach(([x,y,z,s],i)=>{
    buf[i*3]=x+1.47*C(s*t+i)+.71*S(.41*t);buf[i*3+1]=7-((y+t*s)%7);buf[i*3+2]=z+.45*S(s*t*2);
   });
   pts.attributes.position.needsUpdate=true;
 }};
}
