'use strict';
// One unit of phase is one step, with the heel striking at an integer.
// Speeds, braking and step lengths live in map space, independent of zoom.
const Gait=(()=>{
 const paceIndex=k=>k===0||k===2?k:1;
 const pace=k=>[1,1.45,1.8][paceIndex(k)];
 function start(){return {speed:0,steps:.5,heading:0,dx:0,dy:0,travel:0}}
 function stop(g){
   g.speed=g.dx=g.dy=0;
   g.steps=Math.floor(g.steps)+.5;
 }
 function drive(g,dt,base,run,dx,dy,left=Infinity){
   const len=Math.hypot(dx,dy);
   if(len){
     if(g.dx*dx+g.dy*dy<-.3*len)g.speed*=.22;
     g.dx=dx/len;g.dy=dy/len;
   }
   const brake=base*10;
   const desired=len?Math.min(base*(run?1.52:1),Math.sqrt(2*brake*left)):0;
   const v=g.speed;
   g.speed=desired>v?Math.min(desired,v+dt*base*7):Math.max(desired,v-dt*brake);
   return Math.min(left,dt*(g.speed+v)/2);
 }
 function advance(g,dist,height,run,contact,ratio=.34){
   if(dist<=0)return;
   let next=g.steps+dist/(height*ratio*(run?1.18:1));
   if(Math.abs(next-Math.round(next))<1e-9)next=Math.round(next);
   for(let n=Math.floor(g.steps)+1;n<=next;n++)contact?.(n%2);
   g.steps=next;g.travel+=dist;
 }
 function frame(g,count=4){
   const index=Math.round(g.steps*count/2)%count;
   return count===4?[1,2,3,0][index]:index;
 }
 function surface(place,inside){
   return inside?'wood':place==='forest'||place==='field'?'dirt':'stone';
 }
 function direction(rad){return (Math.round(rad*4/Math.PI)+8)%8}
 return {paceIndex,pace,start,stop,drive,advance,frame,surface,direction};
})();
if(typeof module!=='undefined')module.exports=Gait;
