// Art-space coordinates. One unit corresponds to five outdoor world pixels.
const W=836,H=W*9/16,VIEW=320, SPEED=52, STEP=3;
const point=(x,y)=>({x,y}), distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function ground(paths,rooms=[],mask=null){
  const nx=Math.ceil(W/STEP), ny=Math.ceil(H/STEP), n=nx*ny, ok=new Uint8Array(n);
  const idx=({x,y})=>Math.round(y/STEP)*nx+Math.round(x/STEP);
  const at=i=>point(i%nx*STEP,Math.floor(i/nx)*STEP);
  const contains=p=>p.x>=8&&p.x<W-8&&p.y>=10&&p.y<H-8&&!!ok[idx(p)];
  // A zero-width link joins two door sills. Never rasterize the tiled roof
  // between them as walkable terrain, even for an old save or a map click.
  const segments=[],links=new Map();
  for(const [r,...line] of paths)for(let k=2;k<line.length;k+=2){
    if(r===0){
      const a=idx(point(line[k-2],line[k-1])),b=idx(point(line[k],line[k+1]));
      links.set(a,b);links.set(b,a);continue;
    }
    const dx=line[k]-line[k-2],dy=line[k+1]-line[k-1];
    segments.push([r,line[k-2],line[k-1],dx,dy,dx*dx+dy*dy||1]);
  }
  function inside(poly,x,y){
    let odd=false;
    for(let i=0,j=poly.length-2;i<poly.length;j=i,i+=2){
      if((poly[i+1]>y)!=(poly[j+1]>y)&&x<(poly[j]-poly[i])*(y-poly[i+1])/(poly[j+1]-poly[i+1])+poly[i])odd=!odd;
    }
    return odd;
  }
  const valid=[];
  for(let i=0;i<n;i++){
    const {x,y}=at(i);
    if(x<9||x>W-9||y<11||y>H-11)continue;
    if(mask?mask(x,y):rooms.some(a=>inside(a,x,y))||segments.some(([r,a,b,u,v,s])=>{
      const t=clamp(((x-a)*u+(y-b)*v)/s,0,1);
      return (x-a-t*u)**2+(y-b-t*v)**2<=r*r;
    })){ok[i]=1;valid.push(i)}
  }
  for(const i of links.keys())if(!ok[i])throw Error('Door sill outside street '+i);
  function passage(a,b){
    return links.size>0&&links.get(idx(a))===idx(b)&&distance(a,at(idx(a)))<1e-5&&distance(b,at(idx(b)))<1e-5;
  }
  function snap(p){
    if(contains(p))return point(p.x,p.y);
    let best=Infinity, winner;
    for(const i of valid){
      const d=(i%nx*STEP-p.x)**2+(Math.floor(i/nx)*STEP-p.y)**2;
      if(d<best){best=d;winner=i}
    }
    return at(winner);
  }
  // Visit every cell touched by a segment. Fixed-distance probes miss small
  // slivers at turns. At an exact corner both neighbouring cells must be floor.
  function clear(a,b){
    if(!contains(a)||!contains(b))return false;
    let x=Math.round(a.x/STEP),y=Math.round(a.y/STEP);
    const endX=Math.round(b.x/STEP),endY=Math.round(b.y/STEP);
    const dx=b.x-a.x,dy=b.y-a.y,sx=Math.sign(dx),sy=Math.sign(dy);
    while(x!==endX||y!==endY){
      const tx=x===endX?Infinity:((x+sx*.5)*STEP-a.x)/dx;
      const ty=y===endY?Infinity:((y+sy*.5)*STEP-a.y)/dy;
      if(Math.abs(tx-ty)<1e-9){
        if(!ok[y*nx+x+sx]||!ok[(y+sy)*nx+x])return false;
        x+=sx;y+=sy;
      }else if(tx<ty)x+=sx;
      else y+=sy;
      if(!ok[y*nx+x])return false;
    }
    return true;
  }
  function route(from,to){
    const a=snap(from),b=snap(to);
    if(clear(a,b))return [b];
    const start=idx(a),end=idx(b),prev=new Int32Array(n).fill(-1),queue=new Int32Array(n);
    let h=0,t=1;
    queue[0]=start;prev[start]=start;
    while(h<t&&prev[end]<0){
      const i=queue[h++],across=links.get(i);
      if(across!==undefined&&prev[across]<0){prev[across]=i;queue[t++]=across}
      for(const d of [1,-1,nx,-nx,nx-1,nx+1,-nx-1,-nx+1]){
        const j=i+d;
        if(Math.abs(d)>1&&Math.abs(d)!==nx){
          const vertical=Math.sign(d)*nx;
          if(!ok[i+vertical]||!ok[j-vertical])continue;
        }
        if(ok[j]&&prev[j]<0){prev[j]=i;queue[t++]=j}
      }
    }
    if(prev[end]<0)return [];
    let list=[b];
    for(let j=end;j!==start;j=prev[j])list.push(at(j));
    list.push(at(start),a);
    const result=[];
    for(let i=list.length-1;i>0;){
      let j=0;
      while(j<i-1&&!clear(list[i],list[j]))j++;
      result.push(list[j]);i=j;
    }
    return result;
  }
  function walk(p,dx,dy){
    // Approach a threshold head on. A sideways walk past an arch must not enter.
    for(const [start,end] of links){
      const a=at(start),b=at(end);
      if(distance(p,a)>9)continue;
      const u=b.x-a.x,v=b.y-a.y;
      if(dx*u+dy*v>.82*Math.hypot(dx,dy)*distance(a,b))return b;
    }
    for(const angle of [0,.44,-.44,.83,-.83,1.19,-1.19]){
      const c=Math.cos(angle),s=Math.sin(angle);
      const q=point(p.x+dx*c-dy*s,p.y+dx*s+dy*c);
      if(clear(p,q))return q;
    }
    return p;
  }
  return {contains,route,snap,walk,clear,passage};
}
if(typeof module!=='undefined')module.exports={W,H,VIEW,SPEED,ground,distance,point};
