'use strict';
const Roads=(()=>{
 const E=.578,V=Math.sin(E),A=.41,C=Math.cos(A),S=Math.sin(A);
 const vec2=(x,z,f=0)=>({x,z,f});
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const lerp=(a,b,t)=>vec2(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,a.f);
 const cache={};
 // 舊版存檔是公尺座標，依同一張底圖的相對位置換算一次。
 const previous={"1b":0.356528402,"1c":0.424237701,"1d":0.391083758,"2a":0.397882321,"2b":0.377056474,"2c":0.488523048,"3a":0.530460648,"3b":0.533182999,"3c":0.531995396,"4a":0.435989841,"4b":0.467327527,"4c":0.424566032,"5a":0.399590138,"5b":0.54985965,"5c":0.61336087,"6a":0.521673561,"6b":0.665622862,"6c":0.368983213,"7a":0.477184582,"7b":0.596252388,"7c":0.506848548,"8a":0.651213618,"8b":0.521710692,"8c":0.443739391,"9a":0.638564045,"9b":0.41794464,"9c":0.402277517,"10a":0.448724948,"10b":0.591498159,"10c":0.405430661,"11a":0.56797189,"11b":0.657539473,"11c":0.489531497,"12a":0.548493329,"12b":0.50840215,"12c":0.426237319};
 function upgrade(m,pos){
   if(!pos||!previous[m.id])return pos;
   const k=Widths[m.id]/previous[m.id];
   return {...pos,x:pos.x*k,z:pos.z*k}
 }
 // Capsule union sampled at compile time at 1/10 of an art percent.
 function network(m,calculate=false){
   if(m.id==='1a')return {from:([x,z,f=0])=>vec2(x,z,f),...Nav};
   if(cache[m.id]&&!calculate)return cache[m.id];
   const ratio=2/3/V;
   const flat=([u,v])=>vec2(u-50,(v-50)*ratio);
   const segments=[],nodes=[];
   for(const [iLine,line] of m.lines.entries()){
     const radius=m.radii?.[iLine]??m.rad;
     const pts=line.map(flat);
     pts.forEach((a,i)=>{
       if(!nodes.some(o=>dist(o,a)<.00001))nodes.push(a);
       if(i)segments.push([pts[i-1],a,radius])
     })
   }
   function inside(x,z){
     if(Math.abs(x)>50||Math.abs(z)>50*ratio)return false;
     for(let i=0;i<segments.length;i++){
       let N=segments[i][2],a=segments[i][0],b=segments[i][1],dx=b.x-a.x,dz=b.z-a.z,u=x-a.x,v=z-a.z,t=Math.min(1,Math.max(0,(u*dx+v*dz)/(dx*dx+dz*dz||1)));
       if((u-t*dx)**2+(v-t*dz)**2<=N*N)return true
     }
     return false
   }
   let constant;
   if(calculate){
     let count=0;
     for(let i=0;i<1000;i++)for(let j=0;j<1000;j++)if(inside(i*.1-49.95,(j*.1-49.95)*ratio))count++;
     constant=Math.sqrt(m.area/(count*.01*ratio))
   }else constant=Widths[m.id];
   const forward=p=>vec2((p.x*C+p.z*S)*constant,(-p.x*S+p.z*C)*constant);
   const from=p=>forward(flat(p));
   const to=({x,z})=>[(x*C-z*S)/constant+50,(x*S+z*C)/(constant*ratio)+50];
   const points=nodes.map(forward);
   // 障礙用跟插畫同源的落地錨點。各步道寬度獨立，點選、碰撞和自動尋路共用。
   const blocks=(m.props||[]).map(([,u,v,,r])=>({...from([u,v]),r}));
   const around=[];
   const free=(x,z)=>blocks.every(c=>(x-c.x)**2+(z-c.z)**2>=c.r*c.r);
   function valid(x,z,f=0){return f===0&&free(x,z)&&inside((x*C-z*S)/constant,(x*S+z*C)/constant)}
   // Intersect the swept segment with every corridor rectangle and endcap.
   // Cover the whole interval [0,1], so a hairline gap cannot strand the walker.
   function clear(p,q){
     if(blocks.length){
       const x=q.x-p.x,z=q.z-p.z,d=x*x+z*z||1;
       for(const c of blocks){
         const t=Math.max(0,Math.min(1,((c.x-p.x)*x+(c.z-p.z)*z)/d));
         if((p.x+x*t-c.x)**2+(p.z+z*t-c.z)**2<c.r*c.r-1e-10)return false
       }
     }
     const px=(p.x*C-p.z*S)/constant,pz=(p.x*S+p.z*C)/constant;
     const dx=(q.x*C-q.z*S)/constant-px,dz=(q.x*S+q.z*C)/constant-pz;
     const denom=dx*dx+dz*dz,spans=[];
     if(denom<1e-14)return true;
     for(let [a,b,N] of segments){
       const u=px-a.x,v=pz-a.z,h=b.x-a.x,k=b.z-a.z,len=h*h+k*k;
       let low=0,high=1;
       function slab(c,d,r,t){
         if(Math.abs(d)<1e-12){if(c<r||c>t)low=2;return}
         const f=(r-c)/d,g=(t-c)/d;low=Math.max(low,Math.min(f,g));high=Math.min(high,Math.max(f,g))
       }
       const half=N*Math.sqrt(len);
       slab(u*h+v*k,dx*h+dz*k,0,len);slab(u*k-v*h,dx*k-dz*h,-half,half);
       if(len&&low<=high){if(low<=0&&high>=1)return true;spans.push([low,high])}
       for(let c of [a,b]){
          const x=px-c.x,z=pz-c.z,t=-(x*dx+z*dz)/denom;
          const det=(N*N-(x+t*dx)**2-(z+t*dz)**2)/denom;
          if(det>=0){const r=Math.sqrt(det);if(t-r<=0&&t+r>=1)return true;spans.push([t-r,t+r])}
       }
     }
     spans.sort((u,v)=>u[0]-v[0]);let t=0;
     for(let [l,h] of spans){
       if(l>t+1e-8)return false;t=Math.max(h,t);if(t>=.999999999)return true
     }
     return false
   }
   function nearest(p,margin=0){
     let best=null,low=Infinity;
     for(let [s,e,N] of segments){
       let a=forward(s),b=forward(e),dx=b.x-a.x,dz=b.z-a.z,t=Math.min(1,Math.max(0,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)));
       let q=lerp(a,b,t),d=dist(q,p);
       const score=d-N*constant;
       if(score<low){best=lerp(q,p,Math.max(0,Math.min(1,(N*constant-margin-.0001)/(d||1))));low=score}
     }
     for(const c of blocks){
       if(dist(c,best)>c.r+margin)continue;
       const a=Math.atan2(best.z-c.z,best.x-c.x),r=c.r+margin+.0001;
       let hit=null,cost=Infinity;
       for(let k=0;k<32;k++){
         const t=a+(k%2?1:-1)*Math.ceil(k/2)*Math.PI/16;
         const q=vec2(c.x+r*Math.cos(t),c.z+r*Math.sin(t));
         if(valid(q.x,q.z)&&dist(p,q)<cost){hit=q;cost=dist(p,q)}
         if(!k&&hit)break
       }
       if(hit)return hit
     }
     return valid(best.x,best.z)?best:nodes.map(forward).filter(v=>valid(v.x,v.z)).sort((a,b)=>dist(p,a)-dist(p,b))[0]
   }
   for(const c of blocks)for(let i=0;i<16;i++){
     const t=Math.PI*i/8,r=c.r/Math.cos(Math.PI/16)+.012;
     const q=vec2(c.x+r*Math.cos(t),c.z+r*Math.sin(t));
     if(valid(q.x,q.z))around.push(q)
   }
   // Detour vertices stay out of the public itinerary of named road junctions.
   const waypoints=points.concat(around);
   const links=waypoints.map(a=>waypoints.flatMap((b,j)=>a!==b&&clear(a,b)?[j]:[]));
   function path(a,b){
     if(!valid(a.x,a.z,a.f)||!valid(b.x,b.z,b.f))return null;
     if(clear(a,b))return [b];
     let d=waypoints.map(p=>clear(a,p)?dist(a,p):Infinity),prev=waypoints.map(()=>-1),used=new Set(),last=-1,score=Infinity;
     for(let k=0;k<waypoints.length;k++){
       let i=-1,min=Infinity;
       for(let j=0;j<waypoints.length;j++)if(!used.has(j)&&d[j]<min){min=d[j];i=j}
       if(i<0||min>=score)break;
       used.add(i);
       if(d[i]+dist(waypoints[i],b)<score&&clear(waypoints[i],b)){last=i;score=d[i]+dist(waypoints[i],b)}
       for(let j of links[i]){
         let alt=d[i]+dist(waypoints[i],waypoints[j]);if(alt<d[j]){prev[j]=i;d[j]=alt}
       }
     }
     if(last<0)return null;
     const answer=[b];while(last>=0){answer.unshift(waypoints[last]);last=prev[last]}
     return answer
   }
   function step(p,dx,dz){
     let q=vec2(p.x+dx,p.z+dz);
     if(valid(q.x,q.z)&&clear(p,q))return q;
     const near=nearest(q);
     return dist(near,p)<=Math.hypot(dx,dz)+.00005&&clear(p,near)?near:p
   }
   return cache[m.id]={valid,path,step,height:()=>0,from,to,constant,w:100*constant,h:100*constant*2/3,points,nearest}
 }
 return {upgrade,network,lerp,dist,E,A,C,S,V,vec2};
})();
