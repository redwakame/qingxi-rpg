// Logical square units, projected through the four corners of the existing map.
const N=39, sub=12, size=N*sub, radius=.30, stride=size, planes=N*N;
function point(x,y){return [446+1059*x/N-396*y/N+64*x*y/planes,34+251*x/N+645*y/N+18*x*y/planes]}
function inverse(u,v){
 let x=19.5,y=19.5;
 for(let k=0;k<4;k++){
  const [a,b]=point(x,y),e=u-a,f=v-b,[h,i]=point(x+1,y),[m,n]=point(x,y+1)
  const d=(h-a)*(n-b)-(m-a)*(i-b)
  x+=((n-b)*e-(m-a)*f)/d;y+=((h-a)*f-(i-b)*e)/d
 }return [x,y]
}
const base=new Uint8Array(size*size),free=new Uint8Array(base.length)
const idx=(x,y)=>Math.floor(y*sub)*size+Math.floor(x*sub)
const pos=i=>[(i%size+.5)/sub,(Math.floor(i/size)+.5)/sub];
const inside=(x,y)=>x>=0&&x<N&&y>=0&&y<N;
const open=(x,y)=>inside(x,y)&&free[idx(x,y)]===1;
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v))
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
// Streets follow the same square axes as the planning sheet. Subdivide edge
// cells to trim ledges and keep clear of low objects outside house walls.
function polygon(p,paint=1){
 const px=p.map(a=>a[0]),py=p.map(a=>a[1])
 const x0=Math.max(0,Math.floor(Math.min(...px)*sub)),x1=Math.min(size,Math.ceil(Math.max(...px)*sub))
 const y0=Math.max(0,Math.floor(Math.min(...py)*sub)),y1=Math.min(size,Math.ceil(Math.max(...py)*sub))
 for(let j=y0;j<y1;j++)for(let i=x0;i<x1;i++){
  const x=(i+.5)/sub,y=(j+.5)/sub;let yes=false
  for(let n=0,m=p.length-1;n<p.length;m=n++){
   if((py[n]>y)!=(py[m]>y)&&x<px[n]+(px[m]-px[n])*(y-py[n])/(py[m]-py[n]))yes=!yes
  }
  if(yes)base[j*size+i]=paint
 }
}
function rect(x,y,w,h,val=1){polygon([[x,y],[w,y],[w,h],[x,h]],val)}
function block(points){polygon(points.map(p=>inverse(...p)),0)}
function layout(){
 // Passage through the arch between the two lions, then the streets by
 // the northern row of houses, the salt warehouse and the eastern shops.
 polygon([[18.12,0],[19.96,0],[19.92,3.65],[20.47,5.6],[20.6,8.75],[17.98,8.75],[18.18,6.1],[18.02,4.05]])
 rect(2.4,7.55,18.8,10.42);rect(9.95,6.95,12.18,8)
 rect(19,7.6,25,9.8);rect(23.4,6.75,35.98,9.31)
 rect(27,6.02,28.6,7.5);rect(33.9,5.98,35.56,7.2)
 block([[802,274],[868,289],[870,206],[798,205]])
 block([[950,290],[1010,305],[1028,245],[953,217]])
 rect(11.22,9.2,12.9,20);rect(10.97,15.7,13.45,20)
 rect(17.68,8.7,20.08,19.75)
 rect(12.5,18.1,20.56,20.5)
 // Main avenue and two lateral exits.
 rect(0,20,39,21.13);rect(2.5,19.65,10.95,21.89)
 rect(3.66,18.72,5.71,20.2);rect(9.1,18,11.9,20.5)
 rect(9.65,19.2,26.17,23.6);rect(24.1,19.14,37.93,21.75)
 rect(23.63,18.69,25.75,20);rect(27.55,18.49,29.38,20);
 rect(31.55,18.52,33.44,20);rect(35.43,18.26,37.38,20)
 block([[829,482],[854,505],[887,511],[907,450],[835,438]])
 block([[610,417],[633,430],[657,425],[648,388],[629,392]])
 // West residential alley and fishing nets.
 rect(4.29,21,5.94,32.84);rect(1.62,31.12,6.1,33.14)
 rect(5.65,31.65,12.64,33.46);rect(9.87,21,13.15,34.82)
 block([[280,406],[243,558],[268,540],[276,520],[300,489],[321,454],[327,424]])
 block([[371,471],[328,496],[326,540],[424,554],[452,514],[450,479]])
 block([[292,594],[382,617],[401,613],[415,577],[325,538]])
 // Square, market, back lane of the timber yard.
 rect(11.5,22.5,26.7,34.96)
 rect(26,25.13,27.66,34.96);rect(27,33.2,37.3,35.43)
 rect(33.79,30.48,36.3,33.78)
 block([[611,654],[619,627],[650,611],[717,612],[752,633],[752,656],[744,675],[700,694],[648,686],[614,666]])
 block([[473,627],[563,645],[588,621],[587,602],[499,578],[472,607]])
 block([[490,719],[575,738],[603,725],[602,692],[512,670],[491,702]])
 block([[783,643],[860,669],[886,650],[885,621],[806,597],[784,618]])
 block([[731,753],[819,763],[843,745],[842,722],[760,701],[731,723]])
 block([[900,766],[929,797],[970,797],[979,666],[914,666]])
 block([[939,787],[1058,808],[1096,809],[1092,790],[1088,760],[989,671],[950,685]])
 block([[1134,774],[1169,802],[1220,831],[1219,746],[1134,744]])
 // Minkowski erosion for an actual round foot contact rather than a head or
 // a rectangular hit-box. Movement and navigation share the resulting field.
 const ring=[]
 for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++)if(Math.hypot(a,b)<=radius*sub+.53)ring.push([a,b])
 outer:for(let k=0;k<base.length;k++)if(base[k]){
  let u=k%size,v=Math.floor(k/size)
  for(const [a,b] of ring)if(u+a<0||u+a>=size||v+b<0||v+b>=size||!base[k+a+b*size])continue outer
  free[k]=1
 }
}
layout()
function clear(a,b){
 // Traverse each crossed subcell, even if the line just grazes a corner.
 const x0=a[0]*sub,y0=a[1]*sub,x1=b[0]*sub,y1=b[1]*sub
 let x=Math.floor(x0),y=Math.floor(y0),u=Math.floor(x1),v=Math.floor(y1)
 const sx=Math.sign(u-x),sy=Math.sign(v-y)
 const dx=sx?1/Math.abs(x1-x0):0,dy=sy?1/Math.abs(y1-y0):0
 let tx=Math.abs(x+(sx>0?1:0)-x0)*dx,ty=Math.abs(y+(sy>0?1:0)-y0)*dy
 if(!free[y*size+x])return false
 while(x!==u||y!==v){
  if(x!==u&&y!==v&&Math.abs(tx-ty)<1e-8){
   if(!free[y*size+x+sx]||!free[(y+sy)*size+x])return false
   x+=sx;y+=sy;tx+=dx;ty+=dy
  }else if(x!==u&&(y===v||tx<ty)){x+=sx;tx+=dx}
  else{y+=sy;ty+=dy}
  if(!free[y*size+x])return false
 }
 return true
}
function nearby(x,y,rad=.75){
 if(open(x,y))return [x,y]
 let m=rad,best=null
 for(let j=Math.max(0,Math.floor((y-rad)*sub));j<Math.min(size,Math.ceil((y+rad)*sub));j++)
 for(let i=Math.max(0,Math.floor((x-rad)*sub));i<Math.min(size,Math.ceil((x+rad)*sub));i++)if(free[j*size+i]){
  let p=pos(j*size+i),d=Math.hypot(x-p[0],y-p[1]);if(d<m){m=d;best=p}
 }
 return best
}
// Search on the clearance field. Only shortcut a corner if the entire
// line still fits. No teleporting even on the demonstration paths.
const prev=new Int32Array(base.length), queue=new Int32Array(base.length)
function route(a,b){
 if(!b||!open(...a)||!open(...b))return null
 if(clear(a,b))return [b]
 let start=idx(...a),end=idx(...b),n=1
 prev.fill(-1);prev[start]=start;queue[0]=start
 for(let k=0;k<n&&prev[end]<0;k++){
  let here=queue[k]
  for(let t of [here+1,here-1,here-size,here+size])if(free[t]&&prev[t]<0){prev[t]=here;queue[n++]=t}
 }
 if(prev[end]<0)return null
 let line=[b]
 for(let k=end;;k=prev[k]){line.push(pos(k));if(k===start)break}
 let out=[],ptr=line.length-1
 while(ptr>=0){
  let i=0;while(i<ptr&&!clear(a,line[i]))i++
  out.push(a=line[i]);ptr=i-1
 }return out
}
