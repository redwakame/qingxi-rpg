const Kui=(()=>{
 let stand,walk;
 async function pose(name,w,h){
   const img=new Image();
   img.src='red/kui-'+name+'.png';
   await img.decode();
   if(img.naturalWidth!==w||img.naturalHeight!==h)throw Error('小葵圖幅不合 '+name);
   return img;
 }
 async function load(){
   [stand,walk]=await Promise.all([pose('stand',288,432),pose('walk',1152,864)]);
 }
 function draw(p,h){
   const active=p.walking&&!busy()&&!reduce;
   const step=active?Boots.pose(p.motion.steps,58):{i:0,offset:0};
   Figures(ctx,active?walk:stand,'kui',step.i,p.x,p.y,h*413/386,p.dir||1,illumination,0,0,step.offset);
 }
 return {load,draw};
})();
