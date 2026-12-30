'use strict';
const Street=(()=>{
 const rounds={
  host:[[203,162],[231,196],[252,191],[221,184]],
  cat:[[726,341],[690,329],[667,313],[693,327]],
  girl:[[616,307],[637,319],[654,310]],
  boat:[[399,314],[369,301],[343,280],[355,294]],
  guard:[[418,146],[389,192],[371,203],[400,179]],
  aunt:[[294,232],[331,237],[380,241],[364,230]]
 };
 function settle(actors){
  actors.forEach((a,i)=>Object.assign(a,{track:[],pause:1+i*.72,stop:0,motion:Gait.start(),phase:0,dir:a.id==='smith'||a.id==='girl'?-1:1}));
 }
 function move(a,dt){
  a.walking=false;
  // Retain the route data for unrigged residents but don't slide a still
  // through the street. They work in place and turn to speak.
  if(a.fixed||(!a.leads&&!Bearing.mobile(a)))return;
  if(!a.leads&&distance(s,a)<(a.avoiding?22:14)&&a.id!=='smith'&&target!==a){
   if(!a.avoiding){a.avoiding=true;a.track=nav.route(a,beside(a));a.pause=0}
  }else a.avoiding=false;
  if(target===a||(!a.leads&&((a.pause-=dt)>0||(!a.avoiding&&distance(s,a)<22))))return;
  if(!a.track.length){
    const r=a.rounds||rounds[a.id];
    if(!r||a.leads)return;
    const q=r[a.stop++%r.length];
    a.track=nav.route(a,a.rounds?q:point(...q));
  }
  if(a.rounds&&a.track.length&&!a.avoiding){
    const q=a.track[0],length=distance(a,q)||1;
    const pred=point(a.x+(q.x-a.x)*3/length,a.y+(q.y-a.y)*3/length);
    if(actors.some(b=>b!==a&&distance(b,pred)<14&&distance(a,b)>distance(b,pred))){
      a.pause=.45;a.track=[];return;
    }
  }
  const d=process(a,a.track,dt*(a.leads?a.id==='cat'?79:58:a.id==='cat'?25:Math.max(17,actorHeight(a)*.6)));
  a.walking=d>.01;
  Gait.advance(a.motion,d,actorHeight(a),false,null,a.kind==='cat'?1.05:[14,45,58].includes(a.n)?Boots.length(a.n):.41);
  a.phase=a.motion.steps*Math.PI;
  if(!a.track.length)a.pause=2.2+(a.x%4);
 }
 function beside(a){
  const choices=[],r=Math.max(24,actorHeight(s)*.67);
  for(let i=0;i<16;i++){
    const angle=i*Math.PI/8;
    const q=nav.snap(point(a.x+Math.cos(angle)*r,a.y+Math.sin(angle)*r*.875));
    if(distance(a,q)<r*.70||actors.some(p=>p!==a&&distance(p,q)<16))continue;
    choices.push([distance(s,q)+.65*Math.abs(q.y-a.y)+Math.max(0,r*.78-Math.abs(q.x-a.x))*2,q]);
  }
  return choices.sort((a,b)=>a[0]-b[0])[0]?.[1]||a.dest;
 }
 // Align the bottom of both stone feet with the paving. Banners attach to lintels.
 function props(c,t){
  const m=assets.street;
  if(m&&['market','town'].includes(s.place)){
   const a=getSpot('tales')||getSpot('notice');
   c.save();c.imageSmoothingQuality='high';
   c.translate(a.x,a.y);c.transform(1,-.16,0,1,0,0);
   c.fillStyle='#532c1655';c.beginPath();c.ellipse(4,17.4,18,2,.1,0,7);c.fill();
   c.drawImage(m,40,5,565,605,-16,-17,32,36);c.restore();
   if(s.place==='town'){
    c.save();c.imageSmoothingQuality='high';
    c.drawImage(m,728,5,448,604,161,88,20,29);
    c.drawImage(m,67,635,493,610,448,130,22,29);
    c.restore();
   }
  }
  for(const a of spots)if(a.kind==='chest'&&s.seen[a.id]&&m){
   const [x,y,w,h]=({basket:[-.7,16,32,32],cedar:[-1.5,15,32,31],rope:[1,14,31,31],hay:[.6,15,31,31]})[a.id];
   c.save();c.imageSmoothingQuality='high';c.translate(a.x+x,a.y+y);
   if(a.id!=='basket')c.scale(-1,1);
   // The raised lid sits slightly farther back than the base.
   c.drawImage(m,650,628,590,300,-w*.52,-h,w*1.14,h*.51);
   c.drawImage(m,650,902,590,316,-w/2,-h*.535,w,h*.535);
   const f=reduce?1:clamp((t-(a.opened??-999))/420,0,1);
   if(f<1){c.fillStyle='#fff6ba';c.globalAlpha=1-f;c.beginPath();c.ellipse(0,-15-f*13,8,4,0,0,Math.PI*2);c.fill()}
   c.restore();
  }
 }
 return {settle,move,beside,props};
})();
