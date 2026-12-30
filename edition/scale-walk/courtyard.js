// 柳蔭與花窗投下的光斑，隨風緩移。繪在實際地面，避免亮紋落到人物身上。
function makeSunlight(scene) {
 let seed=7413851;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const {sin,cos}=Math;
 const tex=(w,h,draw)=>{
   let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
   const pen=canvas.getContext('2d');draw(pen,w,h);
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2;
   return map
 };
 const patches=[];
 function lay(name,x,y,z,w,d,map,opacity,light=false){
   const m=new T.MeshBasicMaterial({map,opacity,side:T.DoubleSide,transparent:true,depthWrite:false,
     blending:light?T.AdditiveBlending:T.NormalBlending});
   const o=new T.Mesh(new T.PlaneGeometry(w,d),m);
   o.rotation.x=-PI/2;o.position.set(x,y,z);o.name=name;scene.add(o);
   patches.push(o);return o
 }
 const pool=tex(512,512,(c,w,h)=>{
    const g=c.createRadialGradient(256,256,0,256,256,241);
    g.addColorStop(0,'#ffdf92');g.addColorStop(.37,'#ffb74e79');g.addColorStop(1,'#ffbe6b00');
    c.fillStyle=g;c.fillRect(0,0,w,h);
 });
 // 柳影直接取自柳冠原畫的透明通道。
 const dapple=inks.botany.clone();
 dapple.offset.set(.501,.499);dapple.repeat.set(.498,.50);dapple.needsUpdate=true;
 const courtyard=[];
 for(let s of [-1,1]){
   for(let z of [2.8,6,19.65,22.5]){
     const shade=lay('柳蔭',s*6.51,.007,z,10.56,5.02,dapple,.119);shade.material.color.set(0x213049);
     shade.rotation.z=rand()*.42-.24;
     courtyard.push([shade,shade.position.x,shade.rotation.z])
   }
   for(let z of [1.2,19.3,23]){
     const o=lay('細葉',s*3.41,.008,z,7.9,3.16,dapple,.079);o.material.color.set(0x223145);
     courtyard.push([o,o.position.x,0]);
   }
 }
 // 花窗光紋已繪入室內原畫，僅微調周圍光暈。
 const rooms=[];
 for(const f of [0,1]){
   const y=3.4*f;
   for(const [x,z,w,d,a,b] of (f?[[2.74,-2.86,2.2,3.9,-.3,.56],[-3.74,-1.64,2.76,3,-.5,.55],[1.75,-7.5,4,3.38,.3,.49],[-3.5,-7.56,4,3.38,.3,.53]]:[[-4.68,-2.82,3.8,3.27,-.42,.52],[.52,-2.44,3.4,4.8,-.23,.67],[2.59,-6.6,3.9,3.18,.28,.44],[-4.34,-6.7,3.17,2.6,-.4,.42]])){
    const glow=lay('日光',x,y+.027,z,w*1.46,d*1.49,pool,.098,true);
    glow.rotation.z=a;
    rooms.push([glow,b,f])
   }
 }
 const lamps=[];
 function lamp(x,y,z,w,zone){
   const halo=new T.Sprite(new T.SpriteMaterial({map:pool,blending:T.AdditiveBlending,depthWrite:false,opacity:.48}));
   halo.position.set(x+.082,y+.086,z+.183);halo.scale.set(w,w,1);scene.add(halo);lamps.push([halo,zone])
 }
 for(let s of [1,-1]){
   for(let x of [2.05,4.15,6.9])lamp(s*x,2.67,1.4,2.08,0);
   for(let x of [1.45,5.54])lamp(x*s,5.88,.8,1.62,0);
   for(let z of [8,18])lamp(s*2.196,1.54,z,1.72,3);
 }
 for(let k of [0,1])for(let x of [-5.2,.58,3.4])lamp(x,2.41+k*3.4,-9.06,1.88,k+1);
 // 蒸籠、青瓷茶盅與日光下的微塵。依桌面和窗邊座標取樣，只在所屬樓層顯示。
 const steam=new T.Group(),motes=[new T.Group(),new T.Group()];
 scene.add(steam,...motes);
 const steamDot=tex(64,64,(c)=>{
   const g=c.createRadialGradient(32,32,0,32,32,31);
   g.addColorStop(0,'#fff7de');g.addColorStop(.5,'#fffaea77');g.addColorStop(1,'#fffaea00');
   c.fillStyle=g;c.fillRect(0,0,64,64);
 });
 function mote(color,size,opacity,parent){
   const s=new T.Sprite(new T.SpriteMaterial({color,map:steamDot,transparent:true,opacity,depthWrite:false}));
   s.scale.setScalar(size);parent.add(s);
   return s;
 }
 const puffs=[],dust=[];
 for(const [x,y,z,w] of [[2.45,1.01,-5.05,.20],[-3.827,.90,-2.9,.075],[-2.477,.90,-6.15,.075]]){
    for(let j=0;j<11;j++)puffs.push([mote(0xfff8ec,w,.16,steam),x,y,z,w,j/11])
 }
 for(const [pane,,k] of rooms)for(let j=0;j<8;j++){
   const s=mote(0xffe08a,.034+rand()*.027,.39,motes[k]);
   dust.push([s,pane.position.x+rand()*2.1-1,k*3.4+.3+rand()*1.9,pane.position.z+rand()*1.76-.9,rand()*TAU]);
 }
 function update(t,x,y,z,f){
   const inside=(z<.19&&Math.abs(x)<1.16||z<0)&&Math.abs(x)<7.38;
   const floor=!!f||y>2.13;
   steam.visible=motes[0].visible=inside&&!floor;motes[1].visible=inside&&floor;
   if(steam.visible)for(const [s,tx,ty,tz,w,phase] of puffs){
     const k=(t*.524+phase)%1,drift=sin(t*2.34-k*5.38+tx);
     s.position.set(tx+(drift*.59+.52)*w*k,ty+k*(w*2.58+.19),tz+w*.49*cos(t*1.52-k*5.8));
     s.scale.set(w*(.59+1.46*k),w*(.78+1.96*k),1);
     s.material.opacity=.145*sin(PI*k)*(1-.48*k);
   }
   if(inside)for(const [s,px,py,pz,phi] of dust){
     s.position.set(px+sin(t*.74+phi)*.16,py+.14*cos(t*.68+phi),pz+sin(t*.29+phi)*.07);
     s.material.opacity=.22+.21*cos(phi+t*1.43)
   }
   for(let [j,[item,p,r]] of courtyard.entries()){
     item.visible=!inside;item.position.x=p+.126*sin(t*.93+j*3.4);item.rotation.z=r+.019*sin(t*1.79+j);
   }
   for(let [glow,b,k] of rooms){
     glow.visible=inside&&floor===!!k;
     glow.material.opacity=b*(.19+.048*sin(t*.94+glow.position.x));
   }
   for(let [i,[billow,k]] of lamps.entries()){
     billow.visible=(!inside&&k===3)||(inside?(k===(floor?2:1)):k===0);
     billow.material.opacity=.37+.023*sin(2.76*t+i)+.015*cos(5.1*t+i);
   }
 }
 return {update}
}
