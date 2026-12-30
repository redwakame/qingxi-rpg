'use strict';
// World geometry in metres. Keep art, camera, elapsed time and other actors out.
const Streets=(()=>{
 const step=.25,eps=1e-9;
 const sq=(x,y)=>x*x+y*y;
 function segment(a,b){
   const x=a[0],y=a[1],u=b[0]-x,v=b[1]-y;
   return {x,y,u,v,len:sq(u,v)};
 }
 function at(e,t){return [e.x+t*e.u,e.y+t*e.v]}
 function proj(e,x,y){return Math.max(0,Math.min(1,((x-e.x)*e.u+(y-e.y)*e.v)/e.len))}
 function d2(e,x,y){
   const t=proj(e,x,y);
   return sq(x-e.x-e.u*t,y-e.y-e.v*t);
 }
 function touches(a,b,r2){
   // Two segments either intersect or have a closest pair at an endpoint.
   const dx=b.x-a.x,dy=b.y-a.y,det=a.u*b.v-a.v*b.u;
   if(det){
     const t=(dx*b.v-dy*b.u)/det,s=(dx*a.v-dy*a.u)/det;
     if(t>=0&&t<=1&&s>=0&&s<=1)return true;
   }
   return d2(a,b.x,b.y)<r2||d2(a,b.x+b.u,b.y+b.v)<r2||
          d2(b,a.x,a.y)<r2||d2(b,a.x+a.u,a.y+a.v)<r2;
 }
 function poly(points){
   const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
   const edges=points.map((p,i)=>segment(p,points[(i+1)%points.length])).filter(e=>e.len>eps);
   return {edges,l:Math.min(...xs),r:Math.max(...xs),t:Math.min(...ys),b:Math.max(...ys)};
 }
 function rect([x,y,w,h]){return poly([[x,y],[x+w,y],[x+w,y+h],[x,y+h]])}
 function capsule(a,b,r){
   // Inscribe the semicircles, at most one millimetre inside the true cap.
   const n=Math.max(8,2*Math.ceil(Math.PI/(4*Math.acos(1-Math.min(.001/r,1)))));
   const start=Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/2,pts=[];
   for(let j=0;j<2;j++){
     const [x,y]=j?b:a;
     for(let i=0;i<=n;i++){
       const angle=start+Math.PI*(j+i/n);
       pts.push([x+r*Math.cos(angle),y+r*Math.sin(angle)]);
     }
   }
   return poly(pts);
 }
 function inside(p,x,y){
   if(x<p.l-eps||x>p.r+eps||y<p.t-eps||y>p.b+eps)return false;
   for(const e of p.edges)if(e.u*(y-e.y)-e.v*(x-e.x)<-eps)return false;
   return true;
 }
 // Clip the outward side of each edge against all other convex pieces.
 // Erode only the outside of the union. Shared room sills must stay open.
 function outline(parts){
   const walls=[];
   for(const p of parts)for(const e of p.edges){
     const cuts=[];
     for(const q of parts){
       if(q===p||q.l>p.r||q.t>p.b||q.r<p.l||q.b<p.t)continue;
       let lo=0,hi=1;
       for(const f of q.edges){
         const v=f.u*e.v-f.v*e.u,c=f.u*(e.y-f.y)-f.v*(e.x-f.x);
         if(Math.abs(v)<eps){
           // Coincident edges are internal only if their normals oppose.
           if(c<-eps||(Math.abs(c)<=eps&&f.u*e.u+f.v*e.v>0)){hi=0;break}
         }else if(v>0)lo=Math.max(lo,-c/v);
         else hi=Math.min(hi,-c/v);
         if(hi<=lo)break;
       }
       if(lo<hi)cuts.push([lo,hi]);
     }
     let start=0;
     for(const [a,b] of cuts.sort((a,b)=>a[0]-b[0])){
       if(a>start+eps)walls.push(segment(at(e,start),at(e,a)));
       start=Math.max(start,b);
     }
     if(start<1-eps)walls.push(segment(at(e,start),at(e,1)));
   }
   return walls;
 }
 function build({roads=[],rooms=[],blocks=[]},radius=.38){
   const parts=rooms.map(rect),obstacles=blocks.map(rect);
   for(const {points,width} of roads){
     for(let i=1;i<points.length;i++)parts.push(capsule(points[i-1],points[i],width/2));
   }
   if(!parts.length)throw Error('Need a road or room');
   const walls=outline(parts).concat(...obstacles.map(p=>p.edges));
   const r2=Math.max(1e-14,radius*radius-eps);
   const x0=Math.floor(Math.min(...parts.map(p=>p.l))/step)-1;
   const y0=Math.floor(Math.min(...parts.map(p=>p.t))/step)-1;
   const w=Math.ceil(Math.max(...parts.map(p=>p.r))/step)-x0+2;
   const h=Math.ceil(Math.max(...parts.map(p=>p.b))/step)-y0+2;
   // Store a small spatial index, not a rasterised collision map.
   const bucket=4,bins=new Map();
   const key=(u,v)=>u+v*65536;
   for(const e of walls){
     const u1=Math.floor((e.x+Math.max(0,e.u)+radius)/bucket);
     const v1=Math.floor((e.y+Math.max(0,e.v)+radius)/bucket);
     for(let u=Math.floor((e.x+Math.min(0,e.u)-radius)/bucket);u<=u1;u++)
       for(let v=Math.floor((e.y+Math.min(0,e.v)-radius)/bucket);v<=v1;v++){
         const k=key(u,v);
         if(!bins.has(k))bins.set(k,[]);
         bins.get(k).push(e);
       }
   }
   const nearby=(x,y)=>bins.get(key(Math.floor(x/bucket),Math.floor(y/bucket)))||[];
   function contains([x,y]){
     if(!Number.isFinite(x+y)||!parts.some(p=>inside(p,x,y))||obstacles.some(p=>inside(p,x,y)))return false;
     for(const e of nearby(x,y))if(d2(e,x,y)<r2)return false;
     return true;
   }
   function free(a,b){
     const line=segment(a,b);
     if(!line.len)return true;
     const n=Math.ceil(Math.max(Math.abs(line.u),Math.abs(line.v))/(bucket*.5));
     // Consecutive samples can touch diagonally adjacent bins. Check both
     // orthogonal neighbours too so that no tiny corner can be missed.
     let lastU,lastV;
     for(let i=0;i<=n;i++){
       const u=Math.floor((a[0]+line.u*i/n)/bucket),v=Math.floor((a[1]+line.v*i/n)/bucket);
       if(lastU===u&&lastV===v)continue;
       const check=k=>bins.get(k)?.some(e=>touches(line,e,r2));
       if(check(key(u,v))||(i&&lastU!==u&&lastV!==v&&(check(key(lastU,v))||check(key(u,lastV)))))return false;
       lastU=u;lastV=v;
     }
     return true;
   }
   function clear(a,b){return contains(a)&&contains(b)&&free(a,b)}
   // Quarter metre lattice for search only. Endpoints and movement stay exact.
   const state=new Int8Array(w*h);
   const pos=i=>[(x0+i%w)*step,(y0+Math.floor(i/w))*step];
   function usable(i){
     if(!state[i])state[i]=contains(pos(i))?1:-1;
     return state[i]===1;
   }
   function nearest(p,visible){
     const x=Math.max(0,Math.min(w-1,Math.round(p[0]/step)-x0));
     const y=Math.max(0,Math.min(h-1,Math.round(p[1]/step)-y0));
     let best=-1,dist=Infinity;
     function visit(u,v){
       if(u<0||v<0||u>=w||v>=h)return;
       const i=u+v*w,q=pos(i),d=sq(q[0]-p[0],q[1]-p[1]);
       if(d<dist&&usable(i)&&(!visible||free(p,q))){dist=d;best=i}
     }
     for(let r=0;r<=Math.max(w-x,h-y,x,y)&&sq((r-.5)*step,0)<=dist;r++){
       for(let u=x-r;u<=x+r;u++){visit(u,y-r);visit(u,y+r)}
       for(let v=y-r+1;v<y+r;v++){visit(x-r,v);visit(x+r,v)}
     }
     return best;
   }
   function limit(a,b){
     const e=segment(a,b);
     let lo=0,hi=1;
     for(let i=0;i<22;i++){
       const t=(lo+hi)/2;
       if(clear(a,at(e,t)))lo=t;else hi=t;
     }
     return at(e,lo);
   }
   function snap(p){
     if(contains(p))return p.slice();
     const i=nearest(p,false);
     if(i<0)throw Error('No walkable ground');
     // Remove the lattice's sideways offset when clicking a straight bank.
     let q=limit(pos(i),p);
     let best=sq(q[0]-p[0],q[1]-p[1]);
     for(const e of nearby(...q)){
       const [x,y]=at(e,proj(e,...p));
       const vx=p[0]-x,vy=p[1]-y,d=Math.hypot(vx,vy);
       if(d<eps)continue;
       for(const k of [radius/d,-radius/d]){
         const r=[x+vx*k,y+vy*k],v=sq(r[0]-p[0],r[1]-p[1]);
         if(v<best&&contains(r)){q=r;best=v}
       }
     }
     return q;
   }
   // Reuse search memory. Only cells visited by this route have a current stamp.
   const parent=new Int32Array(w*h),cost=new Float64Array(w*h),stamp=new Int32Array(w*h);
   let run=0;
   const dirs=[1,-1,w,-w,w-1,w+1,-w-1,-w+1];
   function route(a,b){
     if(!contains(a)||!contains(b)||a[0]===b[0]&&a[1]===b[1])return [];
     if(free(a,b))return [b.slice()];
     const start=nearest(a,true),end=nearest(b,true);
     if(start<0||end<0)return [];
     const heap=[];
     function push(i,g,from){
       const dx=Math.abs(i%w-end%w),dy=Math.abs(Math.floor(i/w)-Math.floor(end/w));
       const f=g+Math.max(dx,dy)+(Math.SQRT2-1)*Math.min(dx,dy);
       stamp[i]=run;parent[i]=from;cost[i]=g;
       let k=heap.length;
       while(k>0){
         const j=(k-1)>>1;
         if(heap[j].f<=f)break;
         heap[k]=heap[j];k=j;
       }
       heap[k]={i,f};
     }
     function pop(){
       const i=heap[0].i,last=heap.pop();
       if(heap.length){
         let k=0;
         while(k*2+1<heap.length){
           let j=k*2+1;
           if(j+1<heap.length&&heap[j+1].f<heap[j].f)j++;
           if(heap[j].f>=last.f)break;
           heap[k]=heap[j];k=j;
         }
         heap[k]=last;
       }
       return i;
     }
     if(++run===2147483647){stamp.fill(0);run=1}
     push(start,0,-1);
     while(heap.length){
       const i=pop();
       if(stamp[i]===-run)continue;
       stamp[i]=-run;
       if(i===end){
         const path=[b.slice()];
         for(let j=i;j!==-1;j=parent[j])path.push(pos(j));
         // Skip grid zigzags only if the entire swept disc fits.
         const out=[];
         let prev=a;
         for(let j=path.length-1;j>=0;){
           let k=0;
           while(k<j&&!free(prev,path[k]))k++;
           if(prev[0]!==path[k][0]||prev[1]!==path[k][1])out.push(path[k]);
           prev=path[k];j=k-1;
         }
         return out;
       }
       const p=pos(i);
       for(let k=0;k<8;k++){
         const j=i+dirs[k],next=cost[i]+(k<4?1:Math.SQRT2);
         if(stamp[j]===-run||(stamp[j]===run&&cost[j]<=next+eps)||!usable(j))continue;
         if(free(p,pos(j)))push(j,next,i);
       }
     }
     return [];
   }
   function walk(a,dx,dy){
     if(!contains(a))return snap(a);
     const b=[a[0]+dx,a[1]+dy];
     if(clear(a,b))return b;
     // Sweep all the way to contact. Keep the unused part of this frame
     // for motion along the nearest wall, never past a second obstacle.
     const p=limit(a,b);
     let e,d=Infinity;
     for(const wall of nearby(...p)){
       const dist=d2(wall,...p);
       if(dist<d){d=dist;e=wall}
     }
     if(!e||d<eps)return p;
     const [x,y]=at(e,proj(e,...p));
     const tx=(y-p[1])/Math.sqrt(d),ty=(p[0]-x)/Math.sqrt(d);
     const along=(b[0]-p[0])*tx+(b[1]-p[1])*ty;
     const q=[p[0]+tx*along,p[1]+ty*along];
     return clear(p,q)?q:limit(p,q);
   }
   return {contains,clear,snap,route,walk};
 }
 return {build};
})();
if(typeof module!=='undefined')module.exports=Streets;
