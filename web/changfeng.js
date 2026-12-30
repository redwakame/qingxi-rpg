// 每格只取原畫的 UV 範圍。全部採用同一個世界身高，不因房型、方向或跑速而伸縮。
const inks={};
async function loadPaint(){
 await Promise.all(Object.entries(plates).map(async ([name,src])=>{
   const image=new Image();
   image.src=src;await image.decode();
   const ink=inks[name]=new T.Texture(image);
   ink.colorSpace=T.SRGBColorSpace;
   ink.anisotropy=4;
   ink.needsUpdate=true;
 }));
}
// 每組資料為 [畫稿、列、頭頂至靴底像素、各格的身體中線和落地線]，髮束不計入身高。
const cels={
  // [中心 x, 靴底 y, 支撐腳 x]，皆以格內像素記。格子邊緣的頭髮另留裁切空間。
  front:['axis',0,451,[[205,480,183],[205,486,202],[205,483,199],[205,483,199]]],
  back:['axis',1,451,[[209,485,194],[209,488,205],[208,489,216],[208,489,210]]],
  right:['diagonal',0,437,[[229,474,209],[224,470,280],[225,475,212],[227,472,315]]],
  away:['diagonal',1,452,[[220,490,235],[219,487,135],[220,487,201],[224,492,134]]],
  side:['profile',0,439,[[214,475,214],[215,471,297],[215,475,199],[215,474,304]]],
  action:['profile',1,449,[[202,489,197],[190,488,242],[199,489,62],[206,489,177]]],
  feeling:['feeling',0,480,[[212,509,127],[208,506,143],[217,505,70],[218,509,195]]],
};
function createHero(){
 const rig=new T.Group();rig.name='沈長風';
 const mat=new T.MeshBasicMaterial({map:inks.diagonal,side:T.DoubleSide,alphaTest:.34,alphaToCoverage:true});
 const plane=new T.Mesh(new T.PlaneGeometry(1,1),mat);rig.add(plane);
 plane.castShadow=true;
 let progress=0,moving=false,lastFacing=1,caption='',lastKey='';
 const actions=['站定','行走','跨步','收腿','換腳','抱拳','察看','戒備','沉思','驚嚇','哭泣','生氣','難過'];
 function move(d,pace){
   if(pace&&d>0){progress=(progress+d/(pace>SCALE.walk?2.38:1.68))%1;moving=true}
   else{moving=false;progress=0}
 }
 function display(az,elev,radians,pose,clock,size,studio){
   const a=Math.atan2(Math.sin(radians),Math.cos(radians)),b=Math.abs(a);
   const sector=b<.49?0:b<1.21?1:b<1.94?2:b<2.65?3:4;
   const face=(sector===4?4:sector*Math.sign(a));
   const target=pose!==null||Math.abs(Math.atan2(Math.sin(a-lastFacing*PI/4),Math.cos(a-lastFacing*PI/4)))>.47?face:lastFacing;
   lastFacing=target;
   const stance=pose??(moving?1:0),acting=stance>=5;
   const dir=acting?1:Math.abs(target),left=acting?a<0:target<0;
   const view=stance>=9?'feeling':acting?'action':['front','right','side','away','back'][dir];
   const cycle=pose!==null?(clock*.88)%1:progress;
   // Front and back passes have boots together. Never hold the last stride at a stop.
   const seq=dir===4||dir===0?[1,0,3,0]:[1,2,3,2];
   const frame=acting?(stance-5)%4:stance===0?0:stance===1?seq[Math.floor(4*cycle)]:stance-1;
   const [name,row,px,anchors]=cels[view];
   const texture=inks[name],w=texture.image.width/4;
   // The next row of the profile artwork starts 17 px early. Allow room for the tips.
   const split=name==='profile'?495:512;
   const h=row?1024-split:split;
   const [cx,cy,sole]=anchors[frame],unit=SCALE.height*size/px,projectX=unit*Math.cos(elev);
   const sign=left?-1:1;
   rig.rotation.y=az;
   const key=[view,frame,left,studio,size].join('/');
   if(key!==lastKey){
     // The angry pose extends seven pixels into the next column at the tip of its boot.
     const shift=name==='feeling'&&frame>=2?13:0;
     const width=shift&&frame===3?w-shift:w;
     plane.scale.set(sign*width*projectX,h*unit,1);
     plane.position.set(sign*(width/2+shift-cx)*projectX,(cy+row*(512-split)-h/2)*unit,0);
     mat.map=texture;
     texture.repeat.set(width/1536,h/1024);
     texture.offset.set((frame*w+shift)/1536,row?0:1-h/1024);
     texture.updateMatrix();
     plane.name=key;lastKey=key;
   }
   const facing=dir===0?'正面':dir===4?'背面':(left?'左':'右')+['','前','側','後'][dir];
   caption=facing+'　·　'+actions[stance];
   return (sole-cx)*sign*projectX;
 }
 return {rig,move,display,actions,describe:()=>caption};
}
