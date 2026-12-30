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
// Each exposure is a drawing, held for its share of a stride measured in metres.
// Number pairs after the support point cut along a natural garment seam.
// Below the seam, the opposite boot can lead without flipping the head, sash or sword.
Object.assign(cels,{
 stepsA:['steps',0,441,[[199,478,107],[199,477,258],[199,479,198],[199,478,110]]],
 stepsB:['steps',1,441,[[199,479,67],[199,480,261],[199,480,199],[199,481,272]]],
 forwardA:['approach',0,470,[[215,506,240],[215,505,229],[215,505,210],[215,487,206]]],
 forwardB:['approach',1,470,[[215,509,250,379,202],[215,507,222,378,206],[215,507,209,380,209],[215,481,200,376,205]]],
 northA:['return',0,458,[[216,490,192],[216,490,201],[216,483,200],[216,483,202]]],
 northB:['return',1,458,[[216,493,194],[216,493,199],[216,493,190],[216,485,198]]],
 northOtherA:['return',0,458,[[216,490,192],[216,490,201,372,207],[216,483,200,368,208],[216,483,202,373,210]]],
 northOtherB:['return',1,458,[[216,493,194,379,212],[216,493,199,380,211],[216,493,190,379,205],[216,485,198,377,208]]]
});
// Stride timing is measured on the path. Only the passage and contact drawings
// belong in the loop. A stationary pose is reserved for an actual stop.
cels.frontPass=['axis',0,451,[[205,480,183],[205,486,202],[205,483,199,361,205],[205,483,199]]];
const approachCycle=[['forwardA',0],['forwardA',1],['forwardA',2],['forwardB',3],['forwardB',0],['forwardB',1],['forwardB',2],['forwardA',3]];
const profileCycle=[['stepsA',0],['stepsA',1],['stepsA',2],['stepsA',3],['stepsB',0],['stepsB',1],['stepsB',2],['stepsB',3]];
const returnCycle=[['away',1],['away',2],['away',3],['away',2]];
const faceCycle=[['front',1],['front',2],['front',3],['frontPass',2]];
const gaitBook=[
 {rest:['front',0],walk:faceCycle,run:faceCycle},
 {rest:['right',0],walk:approachCycle,run:approachCycle},
 {rest:['side',0],walk:profileCycle,run:profileCycle},
 {rest:['away',0],walk:returnCycle,run:returnCycle},
 {rest:['northA',0],walk:[['northA',1],['northA',2],['northA',3],['northB',2],['northOtherA',1],['northOtherA',2],['northOtherA',3],['northOtherB',2]],
   run:[['northB',0],['northB',1],['northB',3],['northB',2],['northOtherB',0],['northOtherB',1],['northOtherB',3],['northOtherB',2]]}
];
function createHero(){
 const rig=new T.Group();rig.name='沈長風';
 const mat=new T.MeshBasicMaterial({map:inks.diagonal,side:T.DoubleSide,alphaTest:.34,alphaToCoverage:true});
 const plane=new T.Mesh(new T.PlaneGeometry(),mat);rig.add(plane);
 plane.castShadow=true;
 let progress=0,moving=false,lastFacing=1,caption='',lastKey='',running=false,manualFrame=0;
 const actions=['站定','行走','跑步','慢放','逐格','抱拳','察看','戒備','沉思','驚嚇','哭泣','生氣','難過'];
 const pool=new Map();
 function move(d,pace,size=1,stair=false){
   if(pace&&d>0){
     running=pace>SCALE.walk;
     const stride=stair?1.20:(running?2.52:1.905)*size;
     progress=(progress+d/stride)%1;moving=true
   }else{moving=running=false;progress=0}
 }
 // Rigid, authored UV rectangles. No interpolation between painted faces.
 function panel(view,frame){
   let id=view+'/'+frame;
   if(pool.has(id))return pool.get(id);
   const [name,row,px,anchors]=cels[view];
   const [cx,cy,sole,seam,centre]=anchors[frame];
   const shift=name==='feeling'&&frame>=2?13:0;
   const top=row&&name==='profile'?-17:0;
   const bottom=!row&&name==='profile'?495:512;
   const width=shift&&frame===3?384-shift:384;
   const geo=new T.BufferGeometry(),points=[],uv=[],ids=[];
   function cut(l,r,t,b,flip=0){
     let start=points.length/3;
     for(const [tx,ty] of [[l,t],[l,b],[r,b],[r,t]]){
       points.push((flip?2*flip-tx:tx)-cx,cy-ty,0);
       uv.push((384*frame+tx)/1536,1-(row*512+ty)/1024)
     }
     ids.push(start,start+1,start+2,start,start+2,start+3)
   }
   // The rear view has an independent arm pass, cropped below the shoulder plate.
   if(view.startsWith('northOther')&&frame!==2){
     const mid=216,armpit=186;
     cut(0,384,top,armpit);
     cut(0,104,armpit,277);
     cut(104,171,armpit,277,mid);cut(261,384,armpit,277,mid);
     cut(171,261,armpit,277);cut(0,384,277,seam);
   }else cut(shift,shift+width,top,seam||bottom);
   if(seam)cut(0,384,seam,bottom,centre);
   geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
   geo.setIndex(ids);
   const info={geo,name,px,cx,cy,foot:seam?2*centre-sole:sole};
   pool.set(id,info);return info
 }
 function display(az,elev,radians,pose,clock,size,studio){
   const a=Math.atan2(Math.sin(radians),Math.cos(radians)),b=Math.abs(a);
   const sector=b<.46?0:b<1.1?1:b<1.96?2:b<2.62?3:4;
   const face=sector===4?4:sector*Math.sign(a);
   const turn=Math.abs(Math.atan2(Math.sin(a-lastFacing*PI/4),Math.cos(a-lastFacing*PI/4)));
   const target=pose!==null||turn>.47?face:lastFacing;lastFacing=target;
   const stance=pose??(moving?running?2:1:0),acting=stance>=5;
   const dir=acting?1:Math.abs(target),left=acting?a<0:target<0;
   const book=gaitBook[dir],seq=stance===2?book.run:book.walk;
   const cycle=pose===null?progress:clock*(stance===3?.38:stance===2?2.18:1.84)%1;
   const index=stance===4?manualFrame%seq.length:Math.floor(cycle*seq.length);
   const [view,frame]=acting?[stance>=9?'feeling':'action',(stance-5)%4]:stance===0?book.rest:seq[index];
   const cell=panel(view,frame),unit=SCALE.height*size/cell.px,projectX=unit*Math.cos(elev);
   const sign=left?-1:1;
   rig.rotation.y=az;
   const key=[view,frame,left,studio,size].join('/');
   if(key!==lastKey){
     plane.scale.set(sign*projectX,unit,1);
     plane.geometry=cell.geo;mat.map=inks[cell.name];
     plane.name=key;lastKey=key;
   }
   const facing=dir===0?'正面':dir===4?'背面':(left?'左':'右')+['','前','側','後'][dir];
   const n=stance===4?' '+(index+1)+'／'+seq.length:'';
   caption=facing+'　·　'+actions[stance]+n;
   return (cell.foot-cell.cx)*sign*projectX
 }
 return {rig,move,display,actions,describe:()=>caption,stepFrame:(advance)=>{manualFrame=advance?manualFrame+1:0}};
}
