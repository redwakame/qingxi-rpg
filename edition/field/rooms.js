function room(ctx,id,night){
 const c=ctx,k=id==='kiln',r=(x,y,w,h,a)=>{c.fillStyle=a;c.fillRect(x,y,w,h)},e=(x,y,w,h,a)=>{c.fillStyle=a;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()},light=(x,y,s,a)=>{let g=c.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,a);g.addColorStop(1,'#ffa14400');r(x-s,y-s,s*2,s*2,g)}
 c.save()
 r(0,0,1670,941,k?'#28373b':'#442722')
 for(let i=0;i<22;i++)for(let j=-1;j<22;j++){
 let y=i*26,x=j*96+(i%2)*48
 r(x,y,94,24,k?'#576465':'#763f29');r(x,y,94,2,'#ffffff24');r(x,y,94,24,'rgba(0,0,0,'+Math.abs(Math.sin(i*j+j)*.2)+')')
 }
 r(0,355,1670,590,k?'#374043':'#512b1f')
 for(let i=0;i<15;i++)for(let j=-1;j<14;j++){
 let w=k?132:326,x=j*w+(i%3)*47,y=360+i*43
 r(x,y,w-2,41,k?'#788080':'#996441');r(x,y,w-2,3,'#fff2c734')
 for(let n=0;n<8;n++)r(x+Math.abs(Math.sin(i*n+j))*w*.5,y+n*5,w*.43,2,'#21171914')
 }
 if(k){
 for(let x of [420,835,1250]){
 e(x,296,172,185,'#252e32');r(x-171,291,342,64,'#232c30')
 for(let t=-1.55;t<1.6;t+=.16){
 c.save();c.translate(x+Math.sin(t)*175,294-Math.cos(t)*184);c.rotate(t);r(-13,-26,26,49,'#78827d');r(-13,-26,26,3,'#bdc0ab');c.restore()}
 e(x,340,153,19,'#141e24');light(x,333,103,'#b1d9f327')
 }
 }else{
 for(let x of [390,830,1260]){
 r(x-152,60,304,202,'#321c16');r(x-140,73,280,178,night?'#617388':'#efd28b')
 for(let i=-130;i<=130;i+=26)r(x+i,73,6,178,'#633823')
 for(let y of [97,115,208,226])r(x-140,y,280,6,'#633823')
 }
 r(180,260,1310,118,'#4b2820');r(175,255,1320,41,'#a76534')
 for(let j=0;j<12;j++){let x=260+99*j;e(x,281,43,10,'#21191977');e(x,255,29,28,j%3?'#516359':'#995231');e(x,237,20,7,'#c5986a');e(x,236,16,5,'#302927')}
 }
 for(let x of [116,1554]){
 r(x-44,0,88,817,k?'#434c4d':'#55271b');r(x-35,0,13,802,'#ffe0ad33')
 r(x-64,709,128,118,'#373839');r(x-70,708,140,11,'#807d69')
 }
 for(let x of [237,1433]){
 r(x,0,4,161,'#39241a');light(x,164,260,'#ffae47bb');e(x,165,36,54,'#bd4325');e(x,165,25,52,'#ffac45');e(x,165,12,51,'#ffdd87');for(let y of [107,214])r(x-23,y,46,10,'#51331c')
 }
 r(0,0,1670,46,'#301d19')
 for(let x of [0,1030]){r(x,838,640,103,'#362924');r(x,830,640,16,'#905939')}
 if(night)r(0,0,1670,941,'#08153355')
 light(823,539,670,k?'#fff5e122':'#fdc36b36')
 c.restore()
}

function roomDetail(c,id,night,t=0){
 if(!['inn','upper','suite','kitchen','cellar'].includes(id))return
 const d='#351f1b',w='#90502c',h='#d49a55',b='#602d21',r=(x,y,a,f,k)=>{c.fillStyle=k;c.fillRect(x,y,a,f)},e=(x,y,a,f,k)=>{c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,f,0,0,7);c.fill()},beam=(x,y,u,v,s,k)=>{c.strokeStyle=k;c.lineWidth=s;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()},shadow=(x,y,a)=>e(x,y,a,21,'#21131a66')
 c.save()
 if(id==='inn'||id==='upper'){
 shadow(1180,385,167)
 r(1035,48,290,332,d)
 for(let j=0;j<2;j++){
 let x=1052+j*130
 r(x,75,126,294,b)
 r(x+10,90,106,136,night?'#6f7282':'#f9d485')
 for(let i=0;i<5;i++)r(x+18+i*21,90,5,136,w)
 for(let y of [103,118,197,212])r(x+10,y,106,5,w)
 r(x+10,255,106,100,d);r(x+14,259,98,92,w)
 e(x+(j?19:107),240,9,9,h)
 }
 for(let y of [50,371]){r(1018,y,324,18,w);r(1018,y,324,4,h)}
 r(1115,41,130,39,d);c.fillStyle='#f2ce8d';c.font='bold 24px serif';c.textAlign='center';c.fillText(id==='inn'?'後 廚':'東 廂',1180,69)
 if(id==='inn'){
 shadow(450,449,167)
 r(319,46,262,328,'#22151b')
 for(let j=0;j<12;j++){
 let y=62+j*32,a=93+j*4
 r(450-a,y,a*2,32,d);r(450-a,y,a*2,18,w);r(450-a,y,a*2,4,h)
 }
 for(let s of [-1,1]){
 for(let j=0;j<4;j++){let x=450+s*(107+j*13),y=82+j*113;r(x-10,y-77,20,120,b);r(x-6,y-77,4,120,h);e(x,y-77,15,13,w)}
 beam(450+s*106,6,450+s*146,350,20,b);beam(450+s*106,6,450+s*146,350,5,h)
 }
 }
 }
 if(id==='suite'){
 shadow(1140,392,257);r(906,54,468,333,d);r(932,92,416,205,'#612337')
 r(924,290,432,65,'#e0b981');r(937,273,119,40,'#fae3af');r(1061,279,290,75,'#547267')
 for(let x=1076;x<1348;x+=35)e(x,313,6,6,h)
 for(let x of [922,1310])for(let y=78;y<330;y++){let a=32+22*Math.cos((y-78)/56);r(x+20-a/2,y,a,1,'#ad4035');r(x+20-a/2,y,4,1,h)}
 r(898,52,484,35,w);r(898,82,484,5,h)
 for(let j=0;j<4;j++){
 let x=314+j*94,y=117+j%2*13
 shadow(x+46,y+265,62);r(x,y,94,270,d);r(x+7,y+8,80,227,'#e6bd7e')
 for(let i=0;i<7;i++){beam(x+21+i*5,y+225-i*28,x+26+i*5,y+197-i*28,5,'#516448');e(x+25+i*5+(-1)**i*14,y+196-i*28,15,4,'#758056')}
 }
 }
 if(id==='kitchen'){
 shadow(570,557,157);r(433,465,274,150,d)
 for(let i=0;i<8;i++){r(441+i*32,472,30,135,w);r(441+i*32,472,3,135,h)}
 for(let y of [485,578])r(442,y,256,12,'#443737')
 e(570,551,17,13,d);e(570,551,10,7,h)
 shadow(1140,389,210);r(969,218,342,169,'#706257')
 for(let y=226;y<385;y+=32)for(let i=0;i<4;i++)r(974+i*84,y,81,29,'#ada080')
 e(1140,220,173,30,'#d6b991');e(1140,205,109,42,'#292c2e');e(1140,190,110,23,'#59605a');e(1140,189,99,16,d)
 e(1140,333,74,50,d);r(1066,330,148,55,d)
 for(let i=-2;i<=2;i++){let a=26+9*Math.sin(t*.009+i*4);e(1140+i*21,380-a,15,a,'#ee6129');e(1140+i*21,369,10,15,'#ffce58')}
 }
 if(id==='cellar'){
 r(166,46,1340,343,'#28282a')
 for(let j=0;j<9;j++)for(let i=0;i<12;i++)r(170+i*107+j%2*49,51+j*37,104,34,(i+j)%3?'#575655':'#626058')
 for(let x of [670,827,1320]){
 shadow(x,380,88);e(x,311,74,83,'#402324');e(x,308,65,75,'#773e29');e(x-22,291,21,41,'#985736');e(x,245,59,17,d);e(x,240,57,15,'#b13b29');r(x-52,245,104,7,h)
 }
 for(let x of [394,506]){r(x-10,46,20,369,w);r(x-7,46,4,369,h)}
 for(let y=68;y<400;y+=40){r(388,y,124,14,w);r(388,y,124,4,h)}
 shadow(1090,386,90);c.translate(1090,43);c.rotate(Math.sin(t*.0018)*.064)
 for(let x of [-67,67])beam(0,0,x,213,5,h)
 e(0,223,75,60,w);for(let y=210;y<282;y+=10)e(0,y,Math.sqrt(285-y)*8,7,h)
 e(0,205,79,18,w);e(0,204,70,12,d)
 }
 c.restore()
}
