// Zones are shorelines, leaf clusters and spillways in the paintings' coordinates.
const Wind=(()=>{
 const pools={
  town:[[7,236,83,256,130,284,82,305,61,270,15,264],[162,321,194,316,213,348,250,351,300,378,390,418,450,419,456,461,299,448,255,403,189,394,195,370,159,346]],
  river:[[157,272,178,251,218,257,250,291,258,332,299,361,401,390,407,447,289,454,250,387,216,360,151,355,159,320],
   [113,127,160,92,215,84,244,143,227,170,167,169,123,186],[124,8,181,5,173,63,150,78,124,83]],
  field:[[685,362,717,359,760,372,703,393,637,411,647,384],[46,30,148,31,101,46,67,49],[225,422,245,399,280,389,245,426,239,460,212,458]],
  forest:[[455,250,483,240,519,243,495,273,450,283],[430,321,455,323,437,339,407,341],[411,378,444,371,472,395,454,429,424,426]],
  upper:[[89,167,120,153,122,183,175,187,125,208,89,191]],
  market:[[405,330,418,330,417,333,405,333]]
 };
 const branches={
  town:[[21,33,38],[81,23,30],[328,183,16],[354,177,21],[377,194,15],[309,209,13],[287,130,12],[455,104,12],[568,113,22],[606,132,10],[806,161,18],[635,32,24],[291,426,16]],
  river:[[42,65,24],[136,83,25],[186,21,33],[343,22,21],[497,119,25],[607,232,27],[617,59,19],[807,281,21],[173,382,30],[227,411,22]],
  forest:[[19,53,30],[80,28,21],[152,28,26],[245,40,20],[348,104,18],[452,32,17],[533,111,27],[645,150,15],[711,58,21],[758,216,11],[724,399,31],[349,344,19],[237,339,16],[172,259,15],[57,337,16],[395,401,21]],
  field:[[66,56,26],[292,25,16],[467,61,16],[486,139,24],[558,166,14],[601,61,18],[631,286,25],[747,184,18],[123,390,28],[160,330,18],[23,312,32]],
  market:[[92,33,31],[366,93,16],[445,84,17],[560,62,23],[768,160,21],[38,277,19],[289,282,24],[340,394,26],[599,315,12],[807,374,18]],
  upper:[[44,143,38],[351,40,16],[462,36,22]],
  suite:[[223,144,20],[777,372,31],[237,67,23]]
 };
 const sin=Math.sin,cos=Math.cos,TAU=2*Math.PI;
 const visible=(x,y,r)=>x>cam.x-r&&x<cam.x+vw+r&&y>cam.y-r&&y<cam.y+vh+r;
 function koi(c,x,y,r,t,key){
   const art=assets[key];
   if(!art)return;
   const turn=t*.38, angle=Math.atan2(.46*cos(turn),-sin(turn));
   const length=key==='amber'?14:18;
   c.save();
   c.translate(x+cos(turn)*r,y+.46*r*sin(turn));
   c.rotate(angle+sin(t*4)*.05);
   c.globalAlpha=.78+.07*cos(turn);
   c.drawImage(art,-length*.48,-length*.23,length,length*.46);
   c.restore();
 }
 function pool(c,poly,t,i){
  const X=poly.filter((_,i)=>i%2===0),Y=poly.filter((_,i)=>i%2),x=Math.min(...X),y=Math.min(...Y);
  const w=Math.max(...X)-x,h=Math.max(...Y)-y;
  if(!visible(x+w/2,y+h/2,Math.max(w,h)/2))return;
  c.save();c.beginPath();for(let j=0;j<X.length;j++)c.lineTo(X[j],Y[j]);c.closePath();c.clip();
  if(s.place==='town'&&i===1||s.place==='river'&&!i){
   const [xx,yy]=s.place==='town'?[244,382]:[206,305];
   koi(c,xx,yy,23,t,'vermilion');koi(c,xx+6,yy+4,13,t+3,'amber');
  }
  for(let j=0;j<Math.min(170,10+w*h/170);j++){
    const v=(t*.62+j*.791)%1,px=x+(j*73.37)%w+v*6,py=y+(j*37.9)%h+sin(t*2+j)*.9;
    const r=(1+sin(j*26)*.45)*5*sin(v*Math.PI);
    c.lineWidth=.55;c.strokeStyle=j%3?'#fffbd3':'#a8e9dd';c.globalAlpha=sin(Math.PI*v)*.77;
    c.beginPath();c.moveTo(px-r,py);c.bezierCurveTo(px-r*.3,py-1,px+r*.45,py+1,px+r,py-.5);c.stroke();
  }
  for(let j=0;j<4;j++){
    const f=(t*.5+j*.27)%1;
    c.globalAlpha=.84*(1-f);c.lineWidth=.5;c.strokeStyle='#e4fff7';
    c.beginPath();c.ellipse(x+w*(.24+j*.14),y+h*(.55+.23*sin(j*4)),f*13+.1,f*4+.1,.08,0,TAU);c.stroke();
  }
  c.restore();
 }
 function sprig(c,x,y,r,t,index){
  if(!visible(x,y,r*1.8))return;
  // Each twig hinges at its node. The tips trail the gust rather than translating the tree.
  const breeze=.16*sin(t*2+x*.029)+.083*sin(t*3.6+y*.21);
  const willow=(s.place==='town'&&index<2)||(s.place==='river'&&[1,2,5,7,8,9].includes(index))||(s.place==='upper'&&index===0);
  const blossom=({town:[2,3,4,5,6,10,11],market:[1,3,4,6,7],field:[0,1,3,6,8,9],forest:[0,1],river:[0,4],suite:[0,1,2],upper:[1]})[s.place]?.includes(index);
  const shades=blossom?['#9a3d54','#dc7382','#ef9ba6','#ffe1dc']:s.place==='forest'?['#28432a','#576928','#89a236','#cdd44c']:['#48521e','#758825','#b4be36','#e9df6f'];
  c.save();c.translate(x,y);c.globalAlpha=willow?.66:blossom?.34:.47;
  for(let n=-2;n<=2;n++){
   const arm=r*(.37+.09*cos(n*127))*(willow?2.5:1.25);
   c.save();c.translate(n*r*.26,r*.08*cos(n*9));c.rotate((willow?.06:.59)*n+breeze+(blossom?Math.PI:0));
   c.lineWidth=willow?.31:.46;c.strokeStyle=willow?'#726c2d':'#664128';c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(2,arm*.47,breeze*arm*.56,arm);c.stroke();
   for(let j=1;j<=8;j++){
    const f=j/8,side=j%2?1:-1,l=clamp(r*.117,1.35,4.7);
    c.save();c.translate(f*f*breeze*arm*.56+4*f*(1-f),arm*f);
    c.rotate(side*(willow?.36:.90)+.18*sin(t*4+x+j*5));
    const tip=willow?l*2.6:l*1.46, width=l*(blossom?.56:.43);
    c.fillStyle=shades[(j+n+5)%4];c.beginPath();c.moveTo(0,0);
    c.quadraticCurveTo(-width,tip*.6,.1,tip);c.quadraticCurveTo(width,tip*.52,0,0);
    c.fill();c.restore();
   }
   c.restore();
  }
  c.restore();
 }
 function draw(c,ms,place){
  const t=ms/1000;
  (pools[place]||[]).forEach((p,i)=>pool(c,p,t,i));
  (branches[place]||[]).forEach(([x,y,r],i)=>sprig(c,x,y,r,t,i));
  if(place==='forest'){
   c.save();c.lineWidth=.73;
   for(const [x,y] of [[441,302],[428,362],[471,265]]){
    for(let i=0;i<22;i++){
     const f=(t*1.9+i*.32)%1,px=x+i%12-7,py=y+f*14;
     c.globalAlpha=.68*sin(f*Math.PI);c.strokeStyle='#fffef2';
     c.beginPath();c.moveTo(px,py);c.lineTo(px-1.2,py+3);c.stroke();
    }
   }
   c.restore();
  }
  c.save();
  for(let i=0;i<39;i++){
   const x=(i*139+t*5)%W+6*sin(t+i),y=(i*89+t*8.5)%H;
   if(!visible(x,y,4))continue;
   c.fillStyle=indoor()?'#fff2bc9c':place==='forest'?'#eed774b8':'#ffcad6cc';
   c.beginPath();c.ellipse(x,y,indoor()?1.3:1.05,.48,i+t*2,0,TAU);c.fill();
  }
  c.restore();
 }
 return {draw};
})();
