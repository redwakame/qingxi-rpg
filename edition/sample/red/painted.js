'use strict';
// Raw coordinates belong to the delivered painting. Project everything, including
// the foot mask and the camera, at one scale. Never stretch a panorama to 16:9.
const Painted=(()=>{
 const sets={
   village:['red/village',3200,1536,'candles-lit','candles-off','palanquin','foreground-well','foreground-bridge'],
   deck:['port/deck',1672,941,'battle-ground','wake','lead-boat','barrel'],
   gallery:['port/gallery',1672,941,'battle-ground','moonlight','ripple','low-tide']
 };
 const layers={};
 async function open(place,map,bitmap){
   const [folder,width,height,...items]=sets[place],unit=W/width;
   const row=layers[place]={unit};
   await Promise.all(['ground','walk-mask',...items].map(async key=>{
     row[key]=await bitmap(folder+'/'+key+(key==='ground'||key==='battle-ground'?'.webp':'.png'));
   }));
   map.height=Math.min(H,height*unit);
   if(row['battle-ground'])assets['battle-'+place]=row['battle-ground'];
   const mask=row['walk-mask'];
   if(mask.width!==width||mask.height!==height)throw Error('可走範圍尺寸不符');
   const sheet=document.createElement('canvas');
   sheet.width=width;sheet.height=height;
   const c=sheet.getContext('2d');c.drawImage(mask,0,0);
   const rgba=c.getImageData(0,0,width,height).data;
   map.mask=(x,y)=>rgba[4*(Math.round(y/unit)*width+Math.round(x/unit))+3]>108;
   return row.ground;
 }
 function paint(c,t,front=false){
   const row=layers[s.place];if(!row)return;
   c.save();c.scale(row.unit,row.unit);
   const draw=(k,...dim)=>c.drawImage(row[k],...dim);
   const beat=reduce?0:Math.sin(t/710);
   if(s.place==='village'){
     if(front){
       draw('foreground-bridge',0,470);
       if(s.y<155)draw('foreground-well',1994,380);
     }else{
       draw('candles-lit',1129,311,68,74);
       draw(s.red.phase>=5?'candles-lit':'candles-off',1943,292,66,72);
       if(s.red.phase===3){
         // The two paper bearers stop at the same seam in the paving.
         const feet=719;
         for(const [x,y,w,h] of [[1835,707,113,20],[1685,feet,28,7],[1738,feet,23,6],[1934,feet,26,7],[1987,feet,23,6]]){
           c.save();c.translate(x,y);c.scale(w,h);
           const shadow=c.createRadialGradient(0,0,0,0,0,1);
           shadow.addColorStop(0,'#53251091');shadow.addColorStop(1,'#54280d00');
           c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore();
         }
         const chair=row.palanquin,w=378,h=w*chair.height/chair.width;
         draw('palanquin',1640,feet-h*.97,w,h);
       }
     }
   }else if(!front&&s.place==='deck'&&s.red.port===1){
     draw('wake',702+beat*8,61,433,208);
     draw('lead-boat',948+beat*3,11+beat*4,491,263);
     draw('barrel',724-beat*24,172-beat*5,107,79);
   }else if(!front&&s.place==='gallery'){
     draw('low-tide',64,703,248,88);
     c.globalAlpha=.8+beat*.16;draw('ripple',49+beat*6,763+beat*3,280,137);
     c.globalAlpha=.54+beat*.19;draw('moonlight',423,173,145,92);
   }
   c.restore();
 }
 return {has:place=>Object.hasOwn(sets,place),open,paint};
})();
