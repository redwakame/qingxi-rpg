'use strict';
// 使用實際入鏡的 alpha 門檻。只平移畫格與調整地面陰影，不重切、拉伸或重繪人物。
const Footing=(()=>{
 // 目前只有朝右步格。單手拿物、分持兩件物品、紙上有字或抱持有明確朝向的物件，
 // 都保留本人的原地工作圖。先在 addGait 排除，點選、追蹤與停步仍用同一個位置。
 const atWork=new Set('李芒 段篙 余小蝶 余嬸 蕭平 小葵 童牧 樊景 高九 官阿杏 姚來敏 梁花剪 范老針 田小喜 章三 陳雙刀 陳三刀 柳潮生 汐娘 小汀 顧婆婆 江婆 藍姐 楊長纜 何六良 劉槳 桑蘆 值哨老兵 巧姑'.split(' '));
 const working=name=>atWork.has(name);
 const clamp=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));
 // 以最後一列有墨的像素下緣為鞋底。取接近地面的橫向範圍，避開頭髮與手持物。
 function edge(image,cutoff,l,r,t,b,depth){
  const {data,width}=image;
  let low=-1,left=r,right=l;
  for(let y=b-1;y>=t&&(low<0||y>=low-depth);--y){
   for(let x=l,k=(width*y+l)*4+3;x<r;x++,k+=4){
    if(data[k]<cutoff)continue;
    if(low<0)low=y+1;
    left=Math.min(x,left);right=Math.max(x+1,right)
   }
  }
  return low<0?null:{low,x:(left+right)/2,span:right-left}
 }
 function hero(model){
  const [body,sword,arm]=model.rig.children,cache=new WeakMap(),draw=model.display;
  model.display=function(...args){
   const fallback=draw(...args);
   let contact=cache.get(body.geometry);
   if(!contact){
    const [view,index]=body.name.split('/'),c=cels[view][index],rest=Number(index)===0&&/^(front|back|side|right|away)$/.test(view);
    // 站立取兩靴中心，行走取原畫已標記的支撐腳。共用圖集需限定本格，另有局部翻靴的步格。
    const radius=Math.ceil(.054*c.height);
    const l=rest?c.l:Math.max(c.l,c.sx-radius),r=rest?c.r:Math.min(c.r,c.sx+radius+1);
    const ink=edge(body.material.map.image,Math.ceil(body.material.alphaTest*255),l,r,Math.max(c.top,c.sy-radius),c.bottom,Math.ceil(c.height*(rest?.023:.009)));
    if(!ink)return fallback;
    contact={dy:ink.low-c.sy,dx:(ink.x-c.x)*(c.flipBoot?-1:1),rest};
    cache.set(body.geometry,contact)
   }
   // display 每次都從腰帶重設劍和近側袖口，三層共用完全相同的微量位移。
   const dy=contact.dy*body.scale.y;
   body.position.y=dy;sword.position.y+=dy;if(arm.visible)arm.position.y=dy;
   model.sole=contact.dx*body.scale.x;model.resting=contact.rest;
   return model.sole
  };
  return model
 }
 function shadow(model,foot,onStep){
  // 保留 stage 依樓層和斜率選定的支撐面。平地長軸沿畫面水平，梯上維持原本的窄影。
  if(onStep){foot.rotation.z=0;return}
  const yaw=model.rig.rotation.y,offset=model.sole||0;
  foot.position.x=model.rig.position.x+Math.cos(yaw)*offset;
  foot.position.z=model.rig.position.z-Math.sin(yaw)*offset;
  foot.rotation.z=yaw;
  foot.scale.set(model.resting?.94:.80,.76,1)
 }
 const bounds=new WeakMap();
 let ctx;
 function measure(image,threshold){
  if(bounds.has(image))return bounds.get(image);
  if(!ctx)ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
  const {width:w,height:h}=image;
  ctx.canvas.width=w;ctx.canvas.height=h;ctx.drawImage(image,0,0);
  const rgba=ctx.getImageData(0,0,w,h),cutoff=Math.ceil(255*threshold);
  const contact=depth=>edge(rgba,cutoff,0,w,0,h,Math.ceil(depth*h));
  const feet=contact(.052),base=contact(.18);
  let top=0;
  while(top<h&&rgba.data.subarray(top*w*4,(top+1)*w*4).every((v,i)=>i%4!==3||v<cutoff))top++;
  const metric={cap:top/h,margin:feet?(h-feet.low)/h:0,feet:feet?(feet.x-w/2)/h:0,
   base:base?(base.x-w/2)/h:0,span:base?base.span/h:w/h};
  // 走路的畫幅會隨步幅變寬，以上身中線保持軀幹穩定，鞋底只帶動陰影。
  let total=0,count=0;
  for(let y=Math.floor(h*.26);y<h*.53;y++)for(let x=0,k=4*w*y+3;x<w;x++,k+=4){
   if(rgba.data[k]>=cutoff){total+=x+.5;count++}
  }
  metric.torso=count?(total/count-w/2)/h:0;
  bounds.set(image,metric);return metric
 }
 function place(a,py,right,up){
  const {p,body,base,texs,at:q}=a;
  const tex=texs[a.pic??0];
  // 未到齊時只用原朝向的工作立繪，避免翻轉替補圖。無畫面時也不留孤立腳影。
  const active=tex?.image?tex:texs.at(-1);
  const image=active.image;
  if(!image){body.visible=base.visible=false;return}
  body.material.map=active;
  const sign=a.flip&&tex===active?-1:1;
  const m=measure(image,body.material.alphaTest);
  const animal=p.type==='cat'||/\/(杏仁|白夜|白狼|糯米)\.webp$/.test(p.url);
  const person=!animal&&(p.type==='person'||p.type==='shop');
  // 保留共用圖幅的開箱動畫、步格與貓的尾巴高度，僅獨立商販圖按有效像素定尺。
  const extent=clamp(1-m.cap-m.margin,.1,1);
  const size=p.type==='shop'?p.size/extent:p.size;
  a.inkHeight=size*extent;
  const walking=p.patrol&&a.pic!==4&&tex===active;
  const center=person?clamp(walking?m.torso:m.feet,-.12,.12):0;
  const ground=person?m.feet:m.base;
  const anchor=clamp(ground-center,-.15,.15)*size*sign;
  body.scale.set(sign*size*image.width/image.height,size,1);
  body.position.set(q.x,py+.005,q.z).addScaledVector(right,-center*size*sign).addScaledVector(up,-m.margin*size);
  base.position.set(q.x,py+.005,q.z).addScaledVector(right,anchor);
  const width=person?clamp(m.span+.23,walking?.66:.5,.86):animal?image.width/image.height*.87:clamp(m.span+.19,.51,image.width/image.height+.19);
  base.scale.set(width*size,size*(person?.45:animal?.53:.68),1);
  const slope=a.id.startsWith('1a@')&&q.z>8&&q.z<18?Math.atan(.096*(q.z-13)):0;
  base.rotation.set(-Math.PI/2+slope,0,Math.atan2(-right.z,right.x),'XYZ')
 }
 return Object.freeze({hero,shadow,place,working})
})();
