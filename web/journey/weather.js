'use strict';
// 花與柳的細節從 B 版原畫透明圖層取樣。粒子都活在世界座標，鏡頭捲動不會帶著走。
function makeWeather(scene,axes){
 const {right,up}=axes;
 const textures=[[436,545,18,18],[539,352,12,15],[574,120,21,22],[560,10,26,23]].map(([x,y,w,h])=>{
   const tex=inks.botany.clone();
   tex.offset.set(x/1254,1-(y+h)/1254);tex.repeat.set(w/1254,h/1254);tex.needsUpdate=true;
   return tex
 });
 const breeze=new T.Group();scene.add(breeze);
 const foliage={
  '1b':[17,19,93,74,0xfff5e3], '1c':[8,8,61,69,0xb3df69], '2a':[64,15,99,63,0xffc562],
  '2b':[5,13,91,84,0xffb5a6], '2c':[6,16,89,72,0xff8937], '3c':[3,2,58,76,0xffe39b],
  '4a':[8,23,56,72,0xffc85a], '5a':[79,12,93,42,0xfad1ff], '5b':[8,10,81,71,0xf0e3ff],
  '6a':[3,12,67,66,0xfce66a], '6b':[4,7,93,58,0xffbb77], '6c':[4,8,91,74,0xe53b28],
  '8a':[4,9,82,79,0xffbbec], '8b':[3,17,91,58,0xf49ced], '9a':[5,11,74,85,0xff725a],
  '10a':[1,21,17,75,0xfff5ea], '11a':[7,7,89,72,0xff9744], '11b':[1,14,71,66,0xf6b554],
  '11c':[3,12,67,89,0xf98424], '12a':[3,10,87,78,0xeb5518]
 };
 const fall=Array.from({length:62},(_,i)=>{
  const o=new T.Sprite(new T.SpriteMaterial({map:textures[i%4],depthWrite:false,transparent:true}));
  breeze.add(o);return o
 });
 const low=matchMedia('(prefers-reduced-motion: reduce)');
 function update(m,nav,t){
  const c=foliage[m.id];breeze.visible=!!c&&!low.matches;
  if(!breeze.visible)return;
  const [u,v,r,b,hue]=c;
  fall.forEach((o,i)=>{
    const a=i*1.89,life=(t*(.121+.0083*(i%5))+i*.63731)%1;
    const x=(u+(r-u)*(1+Math.cos(a*4.33))/2)/100-.5;
    const y=.5-(v+(b-v)*(1+Math.sin(a*.57))/2)/100;
    const d=.099+(i%4)*.012;
    o.position.copy(right).multiplyScalar(x*nav.w+2.1*life+.44*Math.sin(t*1.8+a))
     .addScaledVector(up,y*nav.h+(1-life)*4.1+.14*Math.sin(t*2+a))
     .addScaledVector(axes.dir,2.6+Math.cos(a)*6.4);
    o.material.color.setHex(hue);o.material.rotation=a+t*1.3+Math.sin(t*1.6+i)*.64;
    o.material.opacity=.84*Math.min(1,life*8,(1-life)*6);
    o.scale.set(d*(.21+.79*Math.abs(Math.cos(t*2.3+a))),d,1)
  })
 }
 return update
}
