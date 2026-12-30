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
 const dapple=tex(1024,512,(c,w,h)=>{
   for(let j=0;j<108;j++){
     const t=rand()*TAU,x=512+cos(t)*445*Math.sqrt(rand()),y=256+sin(t)*171*Math.sqrt(rand());
     c.save();c.translate(x,y);c.rotate(rand()*.48-.34);c.scale(1,.57);
     const g=c.createRadialGradient(0,0,0,0,0,66);
     g.addColorStop(0,'#31314253');g.addColorStop(1,'#2c374600');c.fillStyle=g;c.fillRect(-66,-66,132,132);
     for(let k=0;k<18;k++){
       c.beginPath();c.fillStyle=rand()>.4?'#25323a47':'#37455c4f';
       c.ellipse(rand()*106-53,rand()*74-37,6+22*rand(),5+rand()*12,rand()*PI,0,TAU);c.fill();
     }
     c.restore()
   }
   c.globalCompositeOperation='destination-out';
   for(let j=0;j<550;j++){
     c.beginPath();c.fillStyle='#0008';
     c.ellipse(rand()*1024,rand()*512,10+22*rand(),6+rand()*9,rand()*.5-.25,0,TAU);c.fill()
   }
 });
 const courtyard=[];
 for(let s of [-1,1]){
   for(let z of [2.8,6,19.65,22.5]){
     const shade=lay('柳蔭',s*6.51,.007,z,10.56,5.02,dapple,.48);
     shade.rotation.z=rand()*.42-.24;
     courtyard.push([shade,shade.position.x,shade.rotation.z])
   }
   for(let z of [1.2,19.3,23]){
     const o=lay('細葉',s*3.41,.008,z,7.9,3.16,dapple,.24);
     courtyard.push([o,o.position.x,0]);
   }
 }
 const lattice=tex(768,512,(c,w,h)=>{
    c.translate(45,79);c.transform(1,0,.32,.62,0,0);
    const g=c.createLinearGradient(0,0,366,429);
    g.addColorStop(0,'#ffcc5e32');g.addColorStop(.63,'#ffdc8296');g.addColorStop(1,'#ffe9a886');
    c.fillStyle=g;c.shadowColor='#ffac56';c.shadowBlur=18;
    for(let i=0;i<7;i++)for(let j=0;j<4;j++){
      c.fillRect(i*80,j*122,68,106);
    }
    c.globalCompositeOperation='destination-out';c.lineWidth=8;c.strokeStyle='#0009';c.shadowBlur=8;
    for(let i=0;i<7;i++){
      c.beginPath();c.moveTo(i*80,64);c.lineTo(i*80+34,2);c.lineTo(i*80+68,64);c.stroke();
    }
 });
 const rooms=[];
 for(const f of [0,1]){
   const y=3.4*f;
   for(const [x,z,w,d,a,b] of (f?[[2.74,-2.86,2.2,3.9,-.3,.56],[-3.74,-1.64,2.76,3,-.5,.55],[1.75,-7.5,4,3.38,.3,.49],[-3.5,-7.56,4,3.38,.3,.53]]:[[-4.68,-2.82,3.8,3.27,-.42,.52],[.52,-2.44,3.4,4.8,-.23,.67],[2.59,-6.6,3.9,3.18,.28,.44],[-4.34,-6.7,3.17,2.6,-.4,.42]])){
    const o=lay('窗櫺',x,y+.029,z,w,d,lattice,b*.73,true);o.rotation.z=a;
    const glow=lay('日光',x,y+.027,z,w*1.46,d*1.49,pool,.098,true);
    rooms.push([o,glow,f])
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
 function update(t,x,y,z,f){
   const inside=(z<.28&&Math.abs(x)<1.16||z<0)&&Math.abs(x)<7.38;
   const floor=!!f||y>1.72;
   for(let [j,[item,p,r]] of courtyard.entries()){
     item.position.x=p+.126*sin(t*.93+j*3.4);item.rotation.z=r+.019*sin(t*1.79+j);
   }
   for(let [pane,glow,k] of rooms)pane.visible=glow.visible=inside&&floor===!!k;
   for(let [i,[billow,k]] of lamps.entries()){
     billow.visible=k===3||(inside?(k===(floor?2:1)):k===0);
     billow.material.opacity=.37+.023*sin(2.76*t+i)+.015*cos(5.1*t+i);
   }
 }
 return {update}
}
