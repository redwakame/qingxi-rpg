'use strict';
// Model codes preserve the cast's identity. Hands remain with their own work
// (a guard keeps his armour, a porter his load) when the player moves past.
const Bearing=(()=>{
 const replies={0:0,1:1,2:2,3:3,4:4,10:5,12:6,13:7,23:8,21:9,24:10,33:11};
 const rest=new Set([0,1,3,12]);
 const model=p=>Array.isArray(p.to)?10*p.to[0]+p.to[1]:30+p.to;
 const name=p=>p.n||p.id;
 const steps={1:0,10:1,13:2,3:3};
 const walkRow=p=>steps[model(p)];
 const mobile=p=>p.kind==='cat'||[14,45,58].includes(p.n)||walkRow(p)!=null;
 function pose(p){
   const m=model(p),i=replies[m],dx=s.x-p.x;
   const speaking=dialog&&p.label===$('speaker').textContent;
   const near=Math.abs(dx)<actorHeight(p)*1.1&&Math.abs(s.y-p.y)<actorHeight(p)*.7;
   const facing=(!p.walking&&(speaking||near)&&Math.abs(dx)>3)?Math.sign(dx):p.dir||1;
   const engaged=!!speaking||near&&[0,1,3,10,12,13,21,33].includes(m);
   if(i!=null&&(engaged||rest.has(m)&&!p.walking&&name(p)!==1))return ['talk',i,facing];
   if(m<=15)return ['work',(m>5?m-4:m),facing];
   return ['street',m>25?m-24:m-20,facing];
 }
 async function load(){
   await Promise.all(['work','street','talk','stride'].map(async key=>{
     const img=new Image();img.src='residents/poses/'+key+'.png';
     await img.decode();assets['daily-'+key]=img;
   }));
 }
 return {load,pose,model,walkRow,mobile};
})();
