// Same sun direction in world coordinates, even when an actor turns.
const Figures=(()=>{
 const cache=new WeakMap(),plates=new WeakMap();
 function box(w,h){
   const el=document.createElement('canvas');el.width=Math.ceil(w);el.height=Math.ceil(h);return el.getContext('2d');
 }
 function memo(store,obj,id,make){
   let bucket=store.get(obj);if(!bucket)store.set(obj,bucket=new Map());
   if(!bucket.has(id))bucket.set(id,make());
   return bucket.get(id);
 }
 // Register each pose at the sole of the boot, not the centre of a padded atlas cell.
 function frame(img,kind,i){
  return memo(cache,img,i,()=>{
   if(kind==='resident'){
     const cellHeight=img.width===320?img.height:img.height/2,foot=cellHeight-19;
     const cut=box(320,foot);
     cut.drawImage(img,i%4*320,Math.floor(i/4)*cellHeight,320,foot,0,0,320,foot);
     return {cut:cut.canvas,pivot:160};
   }
   if(kind==='kui'){
     // The standing pose and all eight steps share a fixed ground line.
     const cut=box(288,413),cell=img.width===288?0:i;
     cut.drawImage(img,cell%4*288,Math.floor(cell/4)*432,288,413,0,0,288,413);
     return {cut:cut.canvas,pivot:144};
   }
   const walking=kind==='dailyWalk',daily=kind==='daily'||walking,pet=kind==='cat',lead=kind==='hero',cols=daily?4:kind==='boots'?4:kind==='villager'?3:2;
   const w=kind==='companion'?img.width/4:Math.floor(img.width/cols),h=kind==='companion'?img.height:Math.floor(img.height/(walking?4:daily?3:2)),c=box(w,h);
   c.drawImage(img,-Math.floor(i%cols*w),-Math.round(Math.floor(i/cols)*img.height/(walking?4:daily?3:2)));
   if(kind==='boots'){
     // Keep the same height reference for all frames, preserving bent knees.
     const cut=box(w,488);cut.drawImage(c.canvas,0,0);
     return {cut:cut.canvas,pivot:210};
   }
   const a=c.getImageData(0,0,w,h).data;
   let top=h,bottom=0;
   for(let y=0;y<h;y++){
    let count=0;for(let x=0;x<w;x++)if(a[(y*w+x)*4+3]>85)count++;
    if(count>4){top=Math.min(top,y);bottom=y}
   }
   if(bottom<=top)throw Error('缺少人物圖 '+i);
   let pivot=0,sum=0;
   for(let y=bottom-Math.round((bottom-top)*.08);y<=bottom;y++)
     for(let x=0;x<w;x++)if(a[(y*w+x)*4+3]>120){pivot+=x;sum++}
   pivot=pet?w*.5:lead?w*.545:pivot/sum;
   if(daily){
     const cut=box(w,bottom-top+1);
     cut.drawImage(c.canvas,0,-top);
     // The feet change order. Anchor at the pelvis instead of following
     // the ankle on the floor, which otherwise snaps left and right.
     const stridePivot=[159,163,160,162,164,161,167,165,157,157,161,160,164,161,161,161];
     return {cut:cut.canvas,pivot:walking?stridePivot[i]:pivot};
   }
   // Preserve the painted face, shorten the torso and legs to the field character scale.
   const head=kind==='companion'?.25:lead?.26:[.34,.30,.29,.33,.29,.28][i],height=bottom-top+1;
   const neck=pet?height:Math.round(head*height);
   const body=pet?0:Math.min(height-neck,Math.round(neck*1.91));
   const ratio=pet?1:Math.min(1,(body+neck)/height+.13),aW=Math.ceil(w*ratio);
   const cut=box(aW,neck+body);
   cut.drawImage(c.canvas,0,top,w,neck,0,0,aW,neck);
   if(body)cut.drawImage(c.canvas,0,top+neck,w,height-neck,0,neck,aW,body);
   return {cut:cut.canvas,pivot:pivot*ratio};
  });
 }
 function shade({cut,pivot},zone,sign){
   return memo(plates,cut,zone.tint.join()+sign,()=>{
    const [sun,fill,bounce,sx,sy]=zone.tint;
    const w=cut.width,h=cut.height,lit=box(w,h);
    if(sign<0){lit.translate(w,0);lit.scale(-1,1);pivot=w-pivot}
    lit.drawImage(cut,0,0);lit.resetTransform();
    lit.globalCompositeOperation='source-atop';
    const stain=lit.createLinearGradient(sx<0?w:0,0,sx<0?0:w,h);
    stain.addColorStop(0,sun);stain.addColorStop(.49,fill);stain.addColorStop(1,bounce);
    lit.fillStyle=stain;lit.fillRect(0,0,w,h);
    const size=256,floor=box(size*2,size*.5);
    floor.translate(size,32);floor.transform(1,0,-sx,-sy,0,0);
    floor.drawImage(lit.canvas,-pivot*size/h,-size,w*size/h,size);
    floor.resetTransform();floor.globalCompositeOperation='source-in';
    const umbra=floor.createLinearGradient(0,32,0,32+sy*size);
    umbra.addColorStop(0,'#3a2015a1');umbra.addColorStop(.45,'#41302666');umbra.addColorStop(1,'#52352619');
    floor.fillStyle=umbra;floor.fillRect(0,0,512,128);
    const soft=box(512,128);soft.filter='blur(5px)';soft.drawImage(floor.canvas,0,0);soft.filter='none';
    // Occlusion is concentrated along the footprint, fading into the cast shadow.
    soft.translate(256,32);soft.rotate(sx*.21);soft.scale(1,.23);
    const contact=soft.createRadialGradient(0,0,0,3,0,55);
    contact.addColorStop(0,'#341b10a6');contact.addColorStop(.6,'#48281a55');contact.addColorStop(1,'#40241b00');
    soft.fillStyle=contact;soft.fillRect(-58,-58,116,116);
    return {body:lit.canvas,shadow:soft.canvas,anchor:pivot/h};
   });
 }
 return function draw(c,img,kind,i,x,y,height,dir,zone,lift=0,phase=0,sole=0,facing=dir){
   const {body,shadow,anchor}=shade(frame(img,kind,i),zone,dir<0?-1:1);
   c.save();c.imageSmoothingQuality='high';
   c.drawImage(shadow,x-height,y-height/8,2*height,height/2);
   const single=kind==='villager'&&phase;
   if(single||sole){
     // Keep the trunk on the collision centre. Distribute registration
     // through the knees, without detaching and rotating the boot bitmap.
     const h=body.height,w=body.width,scale=height/h;
     const knee=Math.floor(h*(single?.78:.69));
     c.translate(x-anchor*height,y-height);c.scale(scale,scale);
     const bob=lift/scale;
     c.drawImage(body,0,0,w,knee,0,-bob,w,knee+bob);
     const columns=single?2:1,mid=clamp(Math.round(anchor*h),1,w-1);
     for(let side=0;side<columns;side++){
       const left=side?mid:0,right=single&&!side?mid:w;
       const step=(phase/Math.PI+side)%2;
       const swing=Math.max(0,step-1);
       const stride=swing?-.5+swing*swing*(3-2*swing):.5-step;
       const shift=single?stride*facing*.176*h:sole*dir;
       const rise=single?.034*h*Math.sin(swing*Math.PI):0;
       for(let row=0;row<14;row++){
         const y0=Math.round(knee+(h-knee)*row/14),y1=Math.round(knee+(h-knee)*(row+1)/14);
         const u=Math.min(1,row/11),weight=u*u*(3-2*u);
         const strip=y1-y0;
         c.drawImage(body,left,y0,right-left,strip,left+shift*weight,y0-rise*weight,right-left,strip+.6);
       }
     }
   }else c.drawImage(body,x-anchor*height,y-height-lift,body.width*height/body.height,height+lift);
   c.restore();
 };
})();
