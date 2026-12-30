// Each atlas faces right. Samples are the centre of the loaded sole in cell
// pixels at contact, roll, passing and push-off, first right then left.
const Boots=(()=>{
 const profiles={
   lead:[210,472,224,[328,254,199,144,327,247,211,124]],
   14:[160,385,180,[241,181,138,108,251,209,141,88]],
   45:[160,392,154,[224,182,136,118,235,168,149,70]],
   58:[144,386,150,[219,168,136,106,230,153,146,65]]
 };
 function length(id){
   const p=profiles[id];
   return p?p[2]/p[1]:.176;
 }
 function pose(steps,id='lead'){
   const [centre,,stride,sole]=profiles[id];
   const first=(Math.floor(steps)%2)*4;
   const contact=centre+(.5-steps%1)*stride;
   let i=first;
   while(i<first+3&&contact<(sole[i]+sole[i+1])/2)i++;
   return {i,offset:contact-sole[i]};
 }
 return {pose,length,ratio:length('lead')};
})();
if(typeof module!=='undefined')module.exports=Boots;
