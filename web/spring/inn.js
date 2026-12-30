// 周家客棧。樓板、踏面與門楣依同一套公尺座標放樣。
function createInn(scene){
 const T=THREE,H=SCALE.storey,PI=Math.PI,DUO=[-1,1],V=(...a)=>new T.Vector3(...a)
 let seed=82491
 const rand=()=>((seed=1664525*seed+1013904223>>>0)/4294967296)
 const parts=[],group=name=>{const q=new T.Group();q.name=name;parts.push(q);scene.add(q);return q}
 const lower=group('大堂'),upper=group('樓廊'),front=group('門面及屋脊'),stairs=group('樓梯'),cut=group('樓梯剖面'),
       behind=group('後牆'),west=group('西廂'),east=group('東廂'),divider=group('客房隔扇'),upstairs=group('臥房')
 const materials=new Map(),cube=new T.BoxGeometry(),globe=new T.SphereGeometry(1,8,5)
 let g=front
 function paint(c){
   if(c.isMaterial)return c
   if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}))
   return materials.get(c)
 }
 function obj(geo,m,x=0,y=0,z=0,cast=true){
   const o=new T.Mesh(geo,paint(m));o.position.set(x,y,z);o.receiveShadow=true;o.castShadow=cast;g.add(o);return o
 }
 function b(x,y,z,w,h,d,m,cast=true){const o=obj(cube,m,x,y,z,cast);o.scale.set(w,h,d);return o}
 function ball(x,y,z,w,h,d,m){const o=obj(globe,m,x,y,z);o.scale.set(w,h,d);return o}
 function pole(a,p,w,d,m){
   const v=V(...p).sub(V(...a)),o=b((a[0]+p[0])/2,(a[1]+p[1])/2,(a[2]+p[2])/2,w,v.length()+.012,d,m)
   o.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return o
 }
 function jar(x,y,z,profile,m,n=12){
   return obj(new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r,h)),n),m,x,y,z)
 }
 function tube(x,y,z,r,h,c,n=10){return obj(new T.CylinderGeometry(r,r,h,n),c,x,y,z)}
 function panel(w,h,draw,options={}){
   const can=document.createElement('canvas');can.width=w;can.height=h
   const c=can.getContext('2d');draw(c,w,h)
   const im=c.getImageData(0,0,w,h),p=im.data
   for(let i=0;i<p.length;i+=4){
     const l=21*(rand()-.5);p[i]+=l;p[i+1]+=l;p[i+2]+=l
   }
   c.putImageData(im,0,0)
   const map=new T.CanvasTexture(can);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   return new T.MeshLambertMaterial({map,...options})
 }
 function rect(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function grain(c,x,y,w,h,base){
   rect(c,x,y,w,h,base);c.save();c.beginPath();c.rect(x,y,w,h);c.clip()
   const j=x+w*rand(),k=y+h*.6
   for(let i=0;i<Math.max(h,60);i++){
     const t=rand()*h+y,a=x+rand()*w*.95
     c.beginPath();c.moveTo(a,t);c.bezierCurveTo(a+.15*w,t-2,a+.22*w,t+3,a+rand()*w,t)
     c.strokeStyle=rand()<.5?'rgba(255,196,133,.16)':'rgba(50,15,12,.18)';c.lineWidth=.4+rand()*1.7;c.stroke()
   }
   for(let i=0;i<6;i++){c.beginPath();c.ellipse(j,k,4+i*4,1+i*.65,0,0,2*PI);c.strokeStyle='#42221b28';c.stroke()}
   c.restore()
 }
 const wood=col=>panel(512,128,(c,w,h)=>{grain(c,0,0,w,h,col)})
 const oak=wood('#804634'),chestnut=wood('#a55d3b'),dark=wood('#55302a')
 const post=panel(128,512,c=>{c.translate(128,0);c.rotate(PI/2);grain(c,0,0,512,128,'#80402a')})
 const trim=0x562c23,gold=0xe0a456,bronze=0x986033,jade=0x2c5f5b,ink=0x253644,red=0xb82e25,cream=0xf7deaf,stone=0x797979
 const plaster=panel(256,256,(c,w,h)=>{
   rect(c,0,0,w,h,'#f3dfb7')
   for(let i=0;i<1600;i++)rect(c,w*rand(),h*rand(),rand()*20,rand()*8,rand()<.6?'#955d2a08':'#ffefdc20')
   let l=c.createLinearGradient(0,0,0,256)
   l.addColorStop(0,'#76402069');l.addColorStop(.32,'#76402000');l.addColorStop(.8,'#76402000');l.addColorStop(1,'#78583359')
   c.fillStyle=l;c.fillRect(0,0,w,h)
 })
 const planks=panel(1024,1024,(c,w,h)=>{
   for(let i=0;i<32;i++)for(let j=-1;j<5;j++){
     const x=j*256+(i%3)*84,y=i*32;grain(c,x,y,256,32,['#bd794c','#ae6945','#b2714a','#b77752','#aa643d'][Math.floor(rand()*5)])
     rect(c,x,y,256,1.9,'#4c251a9c');rect(c,x,y,1.5,32,'#552826b0');rect(c,x,y+2,256,1.1,'#ffda969a')
     for(let k of [6,26])rect(c,x+4,y+k,1.7,1.7,'#40201485')
   }
 })
 // 樓板縫隙、牆根與家具接地處壓暗，保留日光投影。
 function floorboards(up){
   const canvas=document.createElement("canvas");canvas.width=canvas.height=1024
   const ctx=canvas.getContext('2d');ctx.drawImage(planks.map.image,0,0)
   ctx.scale(1024/(up?10.95:14),1024/10);ctx.translate(7,10)
   function shade(x,z,w,d,t=.53){
     ctx.save();ctx.translate(x,z);ctx.scale(w,d)
     const f=ctx.createRadialGradient(0,0,.02,0,0,1)
     f.addColorStop(0,'rgba(38,13,15,'+t+')');f.addColorStop(.53,'rgba(38,13,15,'+t*.71+')');f.addColorStop(1,'rgba(38,13,15,0)')
     ctx.fillStyle=f;ctx.fillRect(-1,-1,2,2);ctx.restore()
   }
   for(let x of [-7,up?3.95:7])shade(x,-5,.79,16,.45)
   for(let z of [0,-10])shade(0,z,16,.93,.44)
   if(up){
     shade(0,-2.5,.58,4);shade(-5.4,-5,2.4,.56);shade(0,-5,2.86,.56)
     shade(-5.75,-9.41,1.36,.78);shade(-.664,-2.81,1,1.46)
     for(let x of [-5.924,.969])shade(x,-1.83,1.17,1.86,.69)
   }else{
     for(let [x,z,r] of [[-4,-3,1.1],[2.45,-5.05,.99],[-2.65,-6.05,.99]]){
       shade(x,z,1.32,1.32,.58)
       for(let s of DUO){shade(x+s*r,z,.38,.71,.42);shade(x,z+s*r,.71,.38,.42)}
     }
     shade(-4.33,-8,3.48,1.17,.68);shade(2.53,-9,1.39,1.17)
     for(let x of [4,6])shade(x,-5,.81,4.75)
     shade(5,-2,1.46,.62)
   }
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   return new T.MeshLambertMaterial({map})
 }
 // 折枝花與纏枝綾紋，用於綾邊、箱櫃及帳內的花心。
 function peony(c,x,y,r,base='#8c3427',tip='#fdc273'){
   c.save();c.translate(x,y);c.scale(r,r)
   c.lineWidth=.023;c.strokeStyle='#f8d48f'
   for(let j=0;j<2;j++){
     for(let i=0;i<8;i++){
       c.rotate(PI/4);c.beginPath();c.moveTo(0,0)
       c.bezierCurveTo(-.28,-.23,-.56,-.85,-.21,-.94)
       c.quadraticCurveTo(-.12,-1.05,0,-.94)
       c.bezierCurveTo(.36,-1.05,.45,-.4,0,0)
       c.fillStyle=j?tip:base;c.fill();c.stroke()
     }
     c.rotate(.18);c.scale(.57,.57)
   }
   c.beginPath();c.arc(0,0,.51,0,2*PI);c.fillStyle='#f1be59';c.fill();c.restore()
 }
 function vine(c,x,y,w,col){
   c.save();c.translate(x,y);c.scale(w/100,w/100);c.strokeStyle=col;c.lineWidth=1.5
   c.beginPath();c.moveTo(-50,0);c.bezierCurveTo(-5,42,43,6,29,-12)
   c.bezierCurveTo(20,-21,10,-12,15,-7);c.stroke()
   for(let k=0;k<4;k++){
     c.beginPath();c.ellipse(-21+k*14,12+Math.sin(k*.8)*5,3.1,7.2,-.94+k*.42,0,2*PI)
     c.fillStyle=k%2?col:'#93ad84';c.fill()
   }
   c.restore()
 }
 function border(col){
   return panel(512,96,(c,w,h)=>{
     const l=c.createLinearGradient(0,0,0,h)
     l.addColorStop(0,'#1f171b');l.addColorStop(.34,col);l.addColorStop(.68,col);l.addColorStop(1,'#2e1c21')
     rect(c,0,0,w,h,l)
     for(let y of [3,10,83,90])rect(c,0,y,512,y===3||y===90?4:2,'#d7a456')
     for(let i=0;i<4;i++){
       const x=64+i*128
       vine(c,x,48,128,'#f1c980')
       c.save();c.translate(x,48);c.rotate(PI);vine(c,0,0,128,'#dfad64');c.restore()
       peony(c,x,48,19,col==='#285553'?'#bf4b33':'#356361')
     }
   })
 }
 const inlay=border('#285553'),marquetry=border('#8f4027')
 const gilt=panel(384,384,(c,w,h)=>{
   grain(c,0,0,w,h,'#512b25')
   for(let r of [8,19,47]){
     c.strokeStyle=r===19?'#341922':'#c78940';c.lineWidth=r===19?12:4
     c.strokeRect(r,r,w-2*r,h-2*r)
   }
   for(let x of [55,329])for(let y of [55,329])peony(c,x,y,19,'#27605e')
   c.translate(192,192)
   for(let r of [122,108,76]){
     c.beginPath();c.arc(0,0,r,0,2*PI);c.fillStyle=r===108?'#7f3729':'#234746';c.fill()
     c.lineWidth=r===122?7:3;c.strokeStyle='#d39743';c.stroke()
   }
   for(let i=0;i<12;i++){
     c.rotate(PI/6);peony(c,0,92,14,'#e09045')
   }
   peony(c,0,0,68,'#bb542f')
 })
 function bamboo(c,x,bend,alpha){
   c.save();c.translate(x,295);c.rotate(bend);c.globalAlpha=alpha
   for(let k=0;k<5;k++){
     const y=-77*k
     rect(c,-4,y-74,8,72,'#546055')
     if(k===0)continue
     const s=k%2?-1:1
     c.beginPath();c.moveTo(0,y);c.quadraticCurveTo(56*s,y-52,116*s,y-44)
     c.strokeStyle='#485046';c.lineWidth=2.2;c.stroke()
     for(let j=0;j<9;j++){
       c.save();c.translate(s*(j*10+27),y-19-3*j);c.rotate(s*((j%2?-.5:1)+.067*j-.26))
       c.beginPath();c.moveTo(0,0);c.bezierCurveTo(9*s,7,17*s,40,6*s,63)
       c.quadraticCurveTo(7*s,48,0,0);c.fillStyle='#4a5542';c.fill();c.restore()
     }
   }
   c.restore()
 }
 const paper=panel(384,256,(c,w,h)=>{
   const l=c.createLinearGradient(0,0,80,h)
   for(const [v,col] of [[0,'#cc7841'],[.45,'#ffdd8b'],[.85,'#ffedb4'],[1,'#e7924d']])l.addColorStop(v,col)
   c.fillStyle=l;c.fillRect(0,0,w,h)
   bamboo(c,54,.32,.16);bamboo(c,371,-.36,.14)
   function line(a,p,x,y){rect(c,a+1,p+2,x+2,y+2,'#8b45229a');rect(c,a,p,x,y,'#633129')}
   for(let i=0;i<=12;i++)line(i*32-2,0,5,256)
   for(let i=0;i<=8;i++)if(i<3||i>5||i===4)line(0,i*32-2,384,5)
   for(let i=0;i<6;i++)for(let y of [32,224]){c.save();c.translate(32+i*64,y);c.rotate(PI/4);c.lineWidth=5;c.strokeStyle='#633129';c.strokeRect(-12,-12,24,24);c.restore()}
 },{emissive:0x3d220b})
 function plaque(c,w,h){
   grain(c,0,0,w,h,'#391f1a')
   for(let [t,l] of [[6,9],[21,3]]){
     c.lineWidth=l;c.strokeStyle='#e1a65b';c.strokeRect(t,t,w-2*t,h-2*t)
   }
   for(let x of [35,w-35])for(let y of [35,h-35]){
     c.save();c.translate(x,y);c.rotate(PI/4);rect(c,-11,-11,22,22,'#db9d51');c.restore()
   }
   c.textBaseline='middle';c.textAlign='center';c.font='bold 174px "BiauKai","DFKai-SB","KaiTi","Noto Serif CJK TC",serif'
   const l=c.createLinearGradient(0,36,0,210);l.addColorStop(0,'#fff2b3');l.addColorStop(.55,'#ffc34e');l.addColorStop(1,'#d88a36')
   Array.from('周家客棧').forEach((s,i)=>{
     c.fillStyle='#170f15';c.fillText(s,w*(i+.5)/4,h*.55+5);c.fillStyle=l;c.fillText(s,w*(i+.5)/4,h*.55)
   })
   rect(c,w-62,h-90,26,35,'#b93624');c.strokeStyle='#ffd098';c.lineWidth=2;c.strokeRect(w-58,h-86,18,27)
 }
 const sign=panel(1024,256,plaque,{emissive:0x261304})
 const rug=panel(512,512,(c,w,h)=>{
   const shade=c.createRadialGradient(218,198,15,256,256,331)
   shade.addColorStop(0,'#a93b2a');shade.addColorStop(.73,'#8d3027');shade.addColorStop(1,'#401b21')
   rect(c,0,0,w,h,shade)
   for(let t of [3,9,23,35,41,50]){
     c.lineWidth=t===23?22:t===41?6:2;c.strokeStyle=t===23?'#234046':'#e0ae6d'
     c.strokeRect(t,t,w-2*t,h-2*t)
   }
   for(let i=0;i<14;i++)for(let j=0;j<14;j++){
     c.save();c.translate(62+i*30,62+j*30);c.rotate(PI/4);c.strokeStyle='#e69e5260'
     c.lineWidth=2;c.strokeRect(-5,-5,10,10);c.restore()
   }
   for(let k=0;k<4;k++){
     for(let i=0;i<14;i++){
       const x=48+i*32;c.beginPath();c.moveTo(x-16,24);c.lineTo(x,16);c.lineTo(x+16,24);c.lineTo(x,32)
       c.closePath();c.lineWidth=1.6;c.strokeStyle='#f3c478';c.stroke();rect(c,x-3,21,6,6,'#bd5940')
     }
     peony(c,23,23,15)
     c.beginPath();c.moveTo(50,50);c.lineTo(172,50);c.quadraticCurveTo(99,93,50,171);c.closePath()
     c.fillStyle='#284a48';c.fill();c.strokeStyle='#efbb71';c.lineWidth=3;c.stroke()
     peony(c,78,78,23,'#bd4e37');vine(c,148,77,116,'#de9d5e')
     c.translate(512,0);c.rotate(PI/2)
   }
   c.save();c.translate(256,256)
   for(let i=0;i<12;i++){
     c.rotate(PI/6);c.beginPath();c.ellipse(0,88,27,56,0,0,2*PI)
     c.fillStyle=i%2?'#344949':'#20575b';c.fill();c.strokeStyle='#e3a75f';c.lineWidth=3;c.stroke()
     peony(c,0,115,17,'#a83836')
   }
   peony(c,0,0,87,'#9f3c2c','#d87f42');peony(c,0,0,42,'#255452');c.restore()
   for(let y=0;y<512;y+=3)rect(c,0,y,512,1,'#200e2020')
 })
 // 絹本山水。遠山逐層疊染，枝頭點梅。
 function landscape(c,w,h){
   const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#dbc999');sky.addColorStop(.46,'#f6e1b2');sky.addColorStop(.7,'#ece0bf');sky.addColorStop(1,'#a7c0af')
   rect(c,0,0,w,h,sky)
   c.beginPath();c.arc(.72*w,.317*h,.119*w,0,2*PI);c.fillStyle='#d05634';c.fill()
   for(let [y,m,a] of [[.47,'#93a49b',.19],[.54,'#6c867b',.15],[.61,'#466460',.14],[.75,'#314f4c',.09],[.92,'#213b39',.082]]){
     c.beginPath();c.moveTo(0,y*h)
     let v=0
     for(let x=0;x<=w;x++){
       v=.925*v+(rand()-.5)*.017
       const drift=(Math.sin(9*x/w+y*77)*.5+Math.sin(17*x/w+8*y)*.27+Math.sin(39*x/w+61*y)*.11)*a
       c.lineTo(x,h*(y+drift+v))
     }
     c.lineTo(w,(y+a)*h);c.lineTo(0,(y+a)*h);c.closePath()
     const fog=c.createLinearGradient(0,(y-a*.39)*h,0,(y+a)*h)
     fog.addColorStop(0,m);fog.addColorStop(.96,m+'00');c.fillStyle=fog;c.fill()
   }
   for(let i=0;i<74;i++)rect(c,rand()*w,h*(.62+.19*rand()),rand()*78,.85+rand(),rand()<.7?'#69816b99':'#f6debbaa')
   function branch(x,y,a,l,d){
     let u=x+Math.cos(a)*l,v=y+Math.sin(a)*l
     c.strokeStyle='#382f28';c.lineWidth=d*2.1;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
     if(d>1)for(let k of DUO)branch(u,v,a+k*(.23+rand()*.75),l*(.44+.44*rand()),d-1)
     else for(let j=0;j<12;j++){
       c.beginPath();c.arc(u+26*rand()-13,v+26*rand()-13,.9+rand()*4,0,2*PI);c.fillStyle=['#a33925','#cb492f','#eb815b','#ffeac5'][j%4];c.fill()
     }
   }
   branch(-7,h*.87,-1.01,w*.37,6)
   rect(c,w-64,38,19,25,'#a93421');c.strokeStyle='#f7d8a5';c.lineWidth=1.7;c.strokeRect(w-60,42,11,17)
 }
 const scrollMat=panel(384,512,landscape)
 function scroll(x,y,z,a=false){
   const w=1.16
   function frame(dy,w,h,d,m){const o=b(x,y+dy,z,w,h,d,m);if(a)o.rotation.y=PI/2}
   frame(0,w+.164,2.08,.052,jade)
   for(const s of DUO){
     frame(s*.856,w+.191,.022,.077,gold);frame(s*1.04,w+.302,.068,.092,trim)
     frame(s*.801,w+.08,.023,.081,cream)
   }
   const o=b(x+(a?.047:0),y,z+(a?0:.047),w,1.568,.038,scrollMat)
   if(a)o.rotation.y=PI/2
 }
 // 暖紅紗燈
 const silk=panel(256,128,(c,w,h)=>{
   let l=c.createLinearGradient(0,0,0,h)
   l.addColorStop(0,'#94231b');l.addColorStop(.52,'#ff6740');l.addColorStop(1,'#ad201d');c.fillStyle=l;c.fillRect(0,0,w,h)
   for(let i=0;i<w;i+=16){rect(c,i,0,2,h,'#8c231386');rect(c,i+2,0,1,h,'#ffb65572')}
   for(let x=32;x<256;x+=64)peony(c,x,64,20,"#ba2a16","#fb9441")
   for(let y of [10,16,112,118])rect(c,0,y,w,3,'#ffb44e')
 },{emissive:0x6f1305})
 function lamp(x,y,z,r,drop){
   tube(x,y+drop*.5,z,.017,drop,trim,6);y-=r*1.15
   jar(x,y,z,[[.46,-1.1],[.8,-.9],[1,-.45],[1,.45],[.8,.9],[.46,1.1]].map(([a,b])=>[a*r,b*r]),silk,16)
   for(const s of DUO){
     tube(x,y+s*1.13*r,z,r*.56,r*.21,trim)
     tube(x,y+s*1.04*r,z,r*.63,r*.1,gold)
   }
   tube(x,y-r*1.46,z,.019,r*.6,gold,6);ball(x,y-1.68*r,z,.052,.068,.052,gold)
   for(let i=-1;i<=1;i++)tube(x+i*.043,y-2.13*r,z,.029,r*.82,red,6)
 }
 function pillar(x,y,z){
   b(x,y+1.62,z,.22,3.24,.22,post)
   for(let [u,w,h,m] of [[.1,.34,.2,stone],[.25,.28,.11,0xb2a593],[.34,.24,.04,bronze],[2.7,.23,.06,gold],[2.8,.32,.12,trim],[2.94,.42,.15,jade],[3.05,.54,.08,gold]])b(x,y+u,z,w,h,w,m)
 }
 function windowFrame(x,y,z,w,side=false){
   function bar(dx,dy,dz,a,h,d,m){b(x+(side?dz:dx),y+dy,z+(side?dx:dz),side?d:a,h,side?a:d,m)}
   bar(0,1.64,0,w+.025,1.682,.15,paper)
   for(const i of [-.5,0,.5])bar(w*i,1.64,0,.09,1.74,.24,post)
   for(const u of [.8,2.46])bar(0,u,0,w+.14,.12,.33,oak)
   bar(0,.67,0,w,.095,.23,jade)
   for(let i of DUO)bar(i*w*.25,.48,0,w*.435,.273,.221,marquetry)
   bar(0,2.615,0,w,.198,.226,inlay)
   for(let u of [.685,2.506,2.727])bar(0,u,0,w,.022,.242,bronze)
 }
 // 門面、外廊
 for(let k of [0,1]){
   let y=H*k
   for(let s of DUO) {
     for(const x of [2.78,5.52]){
       windowFrame(x*s,y,0,2.5)
       b(x*s,y+.39,0,2.72,.78,.16,oak)
     }
     for(let x of [1.37,4.16,6.9])pillar(x*s,y,.02)
     b(s*4.11,y+2.81,0,5.52,.62,.2,plaster)
     b(s*4.11,y+3.18,0,5.82,.26,.38,dark)
     b(s*4.11,y+3.04,.21,5.82,.06,.12,gold)
     if(k===0){
       b(s*1.28,1.1,.08,.16,2.2,.36,post)
       b(s*1.34,1.11,.276,.18,1.65,.025,red)
       b(s*1.34,1.11,.295,.029,1.44,.018,gold)
     }
     for(let j=0;j<4;j++){
       const z=-1.25-2.5*j
       g=s>0?front:k?upstairs:lower
       windowFrame(s*6.98,y,z,2.22,true)
       b(s*6.98,y+.39,z,.18,.78,2.5,oak)
       b(s*6.98,y+2.87,z,.18,.768,2.5,plaster)
       b(s*6.98,y+3.19,z,.35,.28,2.5,dark)
       pillar(s*6.98,y,z-1.25)
       g=front
     }
   }
   if(k===1){
     windowFrame(0,y,0,2.57);b(0,y+.39,0,2.72,.78,.16,oak);b(0,y+2.86,0,2.72,.77,.16,plaster)
   }else b(0,2.62,0,2.72,.94,.27,oak)
   b(0,3.23+y,0,2.93,.35,.48,dark)
 }
 for(let s of DUO){
   for(let x of [1.38,4.15,6.9]){
     pole([x*s,2.57,.1],[x*s,3.16,1.18],.12,.12,oak)
     b(x*s,3.11,.71,.17,.15,1.58,dark)
     b(x*s,3.2,.9,.24,.095,1.3,jade)
     b(x*s,3.04,1.42,.11,.06,.12,gold)
     lamp(s*(x===1.38?2.05:x),2.97,1.31,x===1.38?.27:.223,.15)
   }
   for(let x of [1.45,5.54])lamp(s*x,6.14,.74,.225,.26)
   b(s*1.12,3.05,1.74,.063,.52,.083,bronze)
 }
 // 門柱楹聯，檻下包銅。門檻嵌在地面，保留淨空。
 for(let s of DUO){
   const couplet=panel(64,512,(c,w,h)=>{
     grain(c,0,0,w,h,'#9f241a')
     c.strokeStyle='#e8ab56';c.lineWidth=2;c.strokeRect(4,4,56,504)
     c.fillStyle='#ffe1a0';c.font='bold 43px "BiauKai","KaiTi","Noto Serif CJK TC",serif'
     c.textAlign='center';c.textBaseline='middle'
     Array.from(s>0?'一盞清茶迎遠客':'滿樓燈火暖歸人').forEach((v,i)=>c.fillText(v,32,57+i*66))
     peony(c,32,19,10);peony(c,32,492,10)
   })
   b(s*1.34,1.17,.308,.221,1.675,.028,couplet)
   for(let h of [.231,.298,2.089])b(s*1.34,h,.196,.279,.053,.293,h===.298?bronze:gold)
   for(let x of [1.39,4.16,6.9]){
     b(s*x,2.83,.174,.398,.151,.274,inlay)
     for(let d of DUO){
       pole([s*x,2.426,.205],[s*x+.409*d,2.858,.205],.084,.123,trim)
       ball(s*x+.31*d,2.72,.271,.052,.052,.028,gold)
     }
   }
 }
 b(0,2.388,.147,2.406,.372,.074,inlay)
 b(0,2.182,.163,2.45,.045,.086,bronze)
 b(0,.002,-.043,2.392,.004,.138,marquetry,false)
 const lintel=group('門前匾額')
 g=lintel
 b(0,2.705,1.715,3.33,.9,.17,dark)
 b(0,2.705,1.812,3.26,.83,.032,sign)
 g=front
 // 沿街茶酒幌子
 for(let s of DUO){
   const fabric=panel(256,512,(c,w,h)=>{
     rect(c,0,0,w,h,'#244958')
     c.strokeStyle='#e5bc76';c.lineWidth=6;c.strokeRect(10,8,w-20,h-23)
     c.lineWidth=2;c.strokeRect(20,17,w-40,h-42)
     c.beginPath();c.arc(w/2,206,96,0,PI*2);c.fillStyle='#f4ddb1';c.fill()
     c.lineWidth=5;c.strokeStyle='#a63720';c.beginPath();c.arc(w/2,206,88,0,PI*2);c.stroke()
     c.fillStyle='#412018';c.textAlign='center';c.textBaseline='middle'
     c.font='bold 137px "BiauKai","DFKai-SB","KaiTi","Noto Serif CJK TC",serif'
     c.fillText(s<0?'茶':'酒',w/2,209)
     c.strokeStyle='#ecbc71';c.lineWidth=3
     for(let i=0;i<3;i++)for(let j=-1;j<4;j++){
       let x=j*64+32*(i%2)+21
       for(let r of [12,21,29]){
         c.beginPath();c.arc(x,416+i*27,r,PI,2*PI);c.stroke()
       }
     }
     for(let i=0;i<4;i++)rect(c,43+i*50,49,19,19,'#cca769')
   },{side:T.DoubleSide})
   const x=s*5.57
   b(x,2.743,.45,.12,.11,.99,oak);b(x,2.681,.87,.978,.073,.073,dark)
   for(let k of DUO){
     b(x+.47*k,2.681,.87,.068,.093,.093,gold)
     b(x+.266*k,2.59,.87,.083,.177,.054,jade)
     tube(x+.332*k,.897,.948,.018,.196,gold,6)
     tube(x+.332*k,.741,.946,.03,.224,red,6)
   }
   const cloth=new T.PlaneGeometry(.715,1.514,24,12),p=cloth.attributes.position
   for(let i=0;i<p.count;i++){
     let u=p.getX(i),v=p.getY(i)
     p.setZ(i,.038*Math.sin(28*u+v*.84)+.017*Math.sin(59*u)+.056*(.757-v))
   }
   cloth.computeVertexNormals();obj(cloth,fabric,x,1.773,.87)
 }
 // 翹簷。筒瓦每列獨立起伏，椽端與簷口隨屋坡。
 const tile=panel(1024,512,(c,w,h)=>{
   for(let j=0;j<16;j++)for(let i=0;i<48;i++){
     const x=i*w/48,y=j*32,l=c.createLinearGradient(x,0,x+w/48,0)
     l.addColorStop(0,'#26303b');l.addColorStop(.14,'#869299');l.addColorStop(.28,'#546270');l.addColorStop(.35,'#293d4a');l.addColorStop(.86,'#536472');l.addColorStop(1,'#273945')
     rect(c,x,y,w/48+1,32,l);rect(c,x,y,w/48+1,32,'rgba(233,210,156,'+(rand()*.12)+')')
     rect(c,x,y,w/48+1,4,'#1b242992');rect(c,x,y+29,w/48+1,2,'#c8d6c874')
   }
 },{side:T.DoubleSide})
 function slope(z0,z1,high,low,main){
   const nx=48,nz=main?10:4,hw=main?8.18:7.82
   function p(i,t){
     const bend=Math.pow(Math.max(0,Math.abs(2*i/nx-1)-.72)/.28,2)
     return [hw*(i*2/nx-1),low+(high-low)*(.53*(1-t)+.47*(1-t)**2)+bend*(.15+(main?.56:.32)*t*t),z0+(z1-z0)*t]
   }
   let pos=[],uv=[],index=[]
   for(let i=0;i<=nx;i++)for(let j=0;j<=nz;j++){
     const v=i*(nz+1)+j;pos.push(...p(i,j/nz));uv.push(i/nx,1-(main?1:.31)*j/nz)
     if(i*j){let idx=[v-1,v,v-nz-2,v-nz-2,v,v-nz-1];if(z1<z0)idx.reverse();index.push(...idx)}
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(index);geo.computeVertexNormals();obj(geo,tile)
   for(let i=0;i<=nx;i++){
     const [x,y,z]=p(i,1)
     let lip=tube(x,y-.015,z,.079,.14,0x334857,10);lip.rotation.x=PI/2
     lip=tube(x,y-.015,z+Math.sign(z1-z0)*.079,.042,.016,0x879394,8);lip.rotation.x=PI/2
     if(i){
       const [a,l,t]=p(i-1,1)
       for(let [dy,w,d,m] of [[-.124,.15,.15,ink],[-.216,.062,.11,0xd39853],[-.3,.12,.16,trim]])
         pole([a,l+dy,t-.075],[x,y+dy,z-.075],w,d,m)
     }
     if(i===0||i===nx||i%3===0){
       const edge=i===0||i===nx
       for(let j=0;j<nz;j++){
         const a=p(i,j/nz),b=p(i,(j+1)/nz)
         a[1]-=edge?.015:.122;b[1]-=edge?.015:.122
         pole(a,b,edge?.223:.108,edge?.223:.125,edge?ink:trim)
       }
     }
   }
 }
 slope(-5,1.32,8.96,6.49,true);slope(-5,-11.32,8.96,6.49,true);slope(-.12,1.72,4.06,3.38,false)
 b(0,8.99,-5,16.35,.29,.33,ink);b(0,9.16,-5,16.45,.09,.41,0x475a65)
 for(let s of DUO){
   pole([7.25*s,9.12,-5],[8.33*s,9.53,-5],.205,.33,ink)
   ball(8.33*s,9.57,-5,.145,.19,.16,ink)
   for(let j=0;j<22;j++){
     let t=Math.abs((j+.5)/11-1)*5/6.32,dy=2.47*(.53*(1-t)+.47*(1-t)**2)
     b(6.98*s,6.43+dy/2,-10+(j+.5)*10/22,.19,dy+.15,.462,plaster)
   }
   b(6.98*s,7.54,-5,.28,2.59,.26,post)
   for(let d of DUO)pole([6.98*s,6.66,-5+d*4.55],[6.98*s,8.42,-5],.2,.19,oak)
 }
 // 釉陶、桌案、花器
 function vase(x,y,z,r,h,m){
   jar(x,y,z,[[.62,0],[.67,.06],[.83,.13],[1,.56],[.98,.71],[.63,.88],[.63,.95],[.72,.97],[.72,1],[.49,1],[.49,.92],[0,.92]].map(([a,b])=>[a*r,b*h]),m)
   for(let v of [.12,.73,.94])tube(x,y+v*h,z,r*(v===.12?.84:v===.73?.966:.65),h*.047,gold)
 }
 function blooms(x,y,z,h=1){
   vase(x,y,z,.26*h,.5*h,jade)
   for(let i=0;i<10;i++){
     let a=i*2.4,u=.18+rand()*.26,w=x+h*u*Math.sin(a),d=z+h*u*Math.cos(a),t=y+h*(.74+rand()*.43)
     pole([x,y+h*.46,z],[w,t,d],.012,.014,0x375335)
     for(let j=0;j<3;j++){
       const f=.45+j*.18
       let l=ball(x+(w-x)*f,y+(t-y)*(.69+.07*j),z+(d-z)*f,.045*h,.14*h,.049*h,j%2?0x60813c:0x85983d)
       l.rotation.set(.65*Math.cos(a),a*.3,.9*Math.sin(a+j))
     }
     let m=[0xd44d34,0xffabab,0xf8c058][i%3]
     for(let j=0;j<4;j++)ball(w+h*.051*Math.sin(j*1.57),t,d+h*.051*Math.cos(j*1.57),.05*h,.046*h,.05*h,m)
     ball(w,t+.04*h,d,.034*h,.034*h,.034*h,0xffe478)
   }
 }
 g=lower
 // 門前牡丹。釉色、纏枝金彩與重瓣花冠各自繪製，葉脈與花瓣沿曲面展開。
 const glaze=panel(1024,384,(c,w,h)=>{
   const colour=c.createLinearGradient(0,0,0,h)
   for(let [t,v] of [[0,'#153339'],[.10,'#3a7478'],[.23,'#194e56'],[.42,'#3c8c87'],[.54,'#397975'],[.76,'#16535c'],[1,'#092938']])colour.addColorStop(t,v)
   rect(c,0,0,w,h,colour)
   for(let i=0;i<4800;i++){
     c.fillStyle=rand()<.5?'#a2ece50f':'#112f3a0e';c.beginPath();c.ellipse(rand()*w,rand()*h,rand()*6,rand()*12,rand(),0,PI*2);c.fill()
   }
   for(let j=0;j<8;j++){
     const x=j*128+64
     c.save();c.translate(x,194)
     c.strokeStyle='#ffdb84';c.lineWidth=3
     c.beginPath();c.moveTo(-64,0);c.bezierCurveTo(-16,-83,16,83,64,0);c.stroke()
     for(let s of DUO){
       c.rotate(PI)
       c.beginPath();c.moveTo(-61,-3);c.bezierCurveTo(-49,-66,46,-89,41,-47);c.bezierCurveTo(39,-25,5,-31,15,-45);c.stroke()
       for(let k=0;k<4;k++){
         c.beginPath();c.ellipse(-36+k*15,-52-Math.sin(k*.75)*12,5,13,-1+k*.21,0,2*PI)
         c.fillStyle=k%2?'#9fc188':'#e5b958';c.fill()
       }
     }
     for(let k=0;k<8;k++){
       c.rotate(PI/4);c.beginPath();c.ellipse(0,15,7,14,0,0,2*PI)
       c.fillStyle=k%2?'#eb8461':'#d85d4e';c.fill();c.lineWidth=1.6;c.stroke()
     }
     c.fillStyle='#ffe595';c.beginPath();c.arc(0,0,7,0,2*PI);c.fill();c.restore()
   }
   for(let y of [17,29,85,93,289,299,348,358])rect(c,0,y,w,4,'#e6b055')
   for(let j=0;j<32;j++){
     c.strokeStyle='#f6d078';c.lineWidth=3;c.beginPath();c.arc(16+j*32,310,16,0,PI);c.stroke()
     c.beginPath();c.arc(16+j*32,310,10,0,PI);c.stroke()
     c.beginPath();c.arc(16+j*32,79,16,PI,2*PI);c.stroke()
   }
 })
 const foliage=panel(128,256,(c,w,h)=>{
   const l=c.createLinearGradient(0,0,34,h)
   for(let [a,b] of [[0,'#aec451'],[.37,'#658934'],[.78,'#276142'],[1,'#16362a']])l.addColorStop(a,b)
   rect(c,0,0,w,h,l);rect(c,0,0,63,h,'#173d2628')
   c.strokeStyle='#e0d66e99';c.lineWidth=2
   for(let i=0;i<10;i++)for(let s of DUO){
     let y=52+i*21;c.beginPath();c.moveTo(64,y);c.quadraticCurveTo(64+s*39,y-14,64+s*65,y-57);c.stroke()
   }
   rect(c,62,0,4,256,'#dde394ac')
 },{side:T.DoubleSide})
 function petalPaint(colours){
   return panel(128,128,(c,w,h)=>{
     const l=c.createLinearGradient(0,0,0,h)
     colours.forEach((a,i)=>l.addColorStop([0,.08,.42,1][i],a));rect(c,0,0,w,h,l)
     for(let i=0;i<85;i++){
       const u=w*rand();c.strokeStyle=rand()<.63?'#fff3bb26':'#9a2a3a1f';c.lineWidth=.5+rand()
       c.beginPath();c.moveTo(62+rand()*5,h);c.bezierCurveTo(64,77,u+13,70+30*rand(),u,9*rand());c.stroke()
     }
   },{side:T.DoubleSide,emissive:0x26080a})
 }
 const petals=[petalPaint(['#ffdfce','#ffafb1','#ed577a','#8e123a']),petalPaint(['#fff1cb','#ffbb75','#ed6741','#ab2418']),petalPaint(['#fff6dc','#ffddd2','#f58da2','#ae275c'])]
 const shadow=panel(128,128,(c,w,h)=>{
   let l=c.createRadialGradient(64,64,3,64,64,64)
   l.addColorStop(0,'#27111aeb');l.addColorStop(.49,'#311b1dbb');l.addColorStop(1,'#331a1800');rect(c,0,0,w,h,l)
 },{transparent:true,depthWrite:false})
 function patch(w,h,at,m){
   let p=[],uv=[],idx=[]
   for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
     let u=i/w,v=j/h;p.push(...at(u,v).toArray());uv.push(u,v)
     let k=j*(w+1)+i;if(i*j)idx.push(k-w-2,k-w-1,k,k-w-2,k,k-1)
   }
   let geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);geo.computeVertexNormals()
   obj(geo,m)
 }
 function leaf(origin,a,length,slope){
   const curl=.14+rand()*.61,twist=rand()-.5
   patch(4,5,(u,v)=>{
     const side=(2*u-1)*Math.sin(v*PI)*(.74+v*.33),r=length*v
     return origin.clone().add(V(r,length*(v*slope+Math.sin(PI*v)*curl*.44+side*twist*.14+.078*Math.abs(side)),length*side*.272).applyAxisAngle(V(0,1,0),a))
   },foliage)
 }
 function bloom(p,r,turn,tilt,mat){
   const n=V(Math.sin(turn)*tilt,1,Math.cos(turn)*tilt).normalize(),axis=V(0,1,0)
   const q=new T.Quaternion().setFromUnitVectors(axis,n)
   const offset=(x,y,z)=>p.clone().add(V(x,y,z).applyQuaternion(q))
   for(let j=0;j<3;j++){
     const count=9-j*2
     for(let k=0;k<count;k++){
       const a=k*2*PI/count+j*1.3+rand()*.19,R=r*(.89+.22*rand()),h=.26+rand()*.22
       patch(8,4,(u,v)=>{
         const s=u*2-1,t=v*(1.092-.242*s*s+.035*Math.sin(16*u+a)),rad=R*(.036+t*(1-.282*j))
         const y=R*(h*t+.19*j*t+.18*Math.sin(PI*t)+.155*s*s*t+.046*Math.cos(17*u)*t*t)
         const w=R*s*(.08+.454*Math.sin(t*2))*(1-.112*j)
         return offset(rad*Math.cos(a)-w*Math.sin(a),y,rad*Math.sin(a)+w*Math.cos(a))
       },mat)
     }
   }
   for(let j=0;j<13;j++){
     const a=j*2.4,v=(.09+rand()*.125)*r,e=offset(v*Math.sin(a),r*(.51+rand()*.22),v*Math.cos(a))
     pole(p.toArray(),e.toArray(),.003,.003,0xffc240)
     const head=obj(new T.IcosahedronGeometry(.0058,0),0xffdc65,...e.toArray());head.scale.y=1.38
   }
 }
 for(let s of DUO){
   const x=2.3*s,z=.45
   const profile=[[.04,0],[.165,0],[.19,.013],[.194,.033],[.184,.05],[.192,.072],[.232,.116],[.274,.188],[.299,.257],[.305,.322],[.299,.381],[.28,.436],[.243,.474],[.226,.493],[.23,.518],[.256,.533],[.266,.547],[.266,.567],[.252,.579],[.226,.579],[.218,.563],[.219,.529],[.19,.472]]
   const pot=jar(x,0,z,profile,glaze,40)
   const uv=pot.geometry.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setY(i,profile[i%profile.length][1]/.579)
   tube(x,.525,z,.218,.016,0x29191a,24)
   for(let [r,y] of [[.194,.033],[.253,.569],[.228,.516],[.28,.436],[.229,.115]]){
     const hoop=obj(new T.TorusGeometry(r,.005,5,40),gold,x,y,z);hoop.rotation.x=PI/2
   }
   const shade=obj(new T.PlaneGeometry(.79,.69),shadow,x,.008,z,false);shade.rotation.x=-PI/2
   for(let j=0;j<13;j++)leaf(V(x,.557+rand()*.06,z),j*2.4,.266+rand()*.145,-.49+rand()*.83)
   const flowers=[[-.097,1.36,-.082,.151,.44],[.157,1.185,-.16,.142,-.33],[-.284,1.112,.042,.139,-.54],[.264,1.009,.13,.172,.81],[-.071,.917,.237,.169,-.18],[.027,1.144,.113,.151,.4]]
   flowers.forEach(([a,h,d,r,t],j)=>{
     const end=V(x+s*a,h+(rand()-.5)*.08,z+d)
     const curve=new T.CatmullRomCurve3([V(x+a*.12,.515,z+d*.19),V(x+s*a*.47+.035,.638,z+d*.49),V(x+s*a*.79,.75+.11*rand(),z+d*.92),V(end.x-.03,end.y-.113,end.z-.034),end])
     obj(new T.TubeGeometry(curve,10,.008,5,false),0x536631)
     for(let k=0;k<4;k++)leaf(curve.getPoint(.25+.174*k),j*1.62+2.29*k,(k===3?.123:.206)+rand()*.075,.03+rand()*.71)
     bloom(end,r,t*s+.25,.75+rand()*.61,petals[(j+(s>0?1:0))%3])
   })
 }

 function stand(x,y,z,w,h,d){
   b(x,y+h-.056,z,w,.112,d,chestnut)
   b(x,y+h-.162,z,w-.12,.1,d-.12,oak)
   for(let i of DUO){
     for(let j of DUO){
       b(x+i*(w/2-.115),y+(h-.12)/2,z+j*(d/2-.115),.106,h-.12,.106,post)
       b(x+i*(w/2-.115),y+.055,z+j*(d/2-.115),.116,.06,.116,bronze)
     }
     b(x,y+.176,z+i*(d/2-.115),w-.164,.065,.06,oak)
     b(x+i*(w/2-.115),y+.176,z,.06,.065,d-.164,oak)
   }
 }
 const blue=0x427887,china=0xe2dfc5
 function tea(x,y,z){
   b(x,y+.014,z,.61,.027,.39,dark)
   y+=.03
   ball(x-.095,y+.117,z,.129,.113,.129,blue)
   tube(x-.095,y+.213,z,.094,.024,china);ball(x-.095,y+.247,z,.036,.035,.036,blue)
   obj(new T.TorusGeometry(.06,.016,6,12),blue,x-.228,y+.139,z)
   pole([x,y+.13,z],[x+.104,y+.224,z],.051,.051,blue)
   for(let s of DUO){
     tube(x+.173,y+.01,z+s*.103,.08,.018,china)
     jar(x+.173,y+.02,z+s*.103,[[.032,0],[.051,.035],[.058,.076],[.044,.076],[.042,.064],[0,.054]],china,8)
     tube(x+.173,y+.082,z+s*.103,.044,.005,0x7b3717,8)
   }
 }
 function table(x,z,r,style){
   const side=style===1?-.46:.46
   stand(x,0,z,1.4,SCALE.table,1.36)
   for(let s of DUO){
     stand(x+s*r,0,z,.33,.445,.99)
     stand(x,0,z+s*r,.99,.445,.33)
   }
   const runner=style===2?marquetry:inlay
   b(x,.766,z,1.398,.012,.45,runner)
   for(let s of DUO){
     b(x+s*.699,.615,z,.019,.304,.45,runner)
     for(let i=-3;i<=3;i++)b(x+s*.699,.428,z+i*.063,.014,.085,.017,gold)
     b(x,.604,z+s*.619,1.19,.084,.031,marquetry)
   }
   if(style!==1)tea(x,.773,z)
   else{
     // 鮮筍、蒸籠與小菜
     tube(x,.816,z,.232,.091,0xba7c40,16)
     tube(x,.87,z,.242,.075,0xd69b55,16)
     tube(x,.908,z,.218,.011,0x845431,16)
     for(let k=0;k<6;k++)ball(x+.126*Math.cos(k*PI/3),.949,z+.126*Math.sin(k*PI/3),.062,.067,.062,cream)
     ball(x,.955,z,.069,.075,.069,cream)
   }
   if(style>0){
     vase(x+side,.773,z,.099,.241,style===2?blue:0x882e22)
     for(let j of DUO)tube(x+side-.101*j,.795,z+.174*j,.052,.072,china,8)
   }
   for(let s of DUO){
     jar(x+.23*s,.76,z+.435*s,[[.11,0],[.181,.035],[.187,.058],[.13,.055],[.11,.035],[0,.035]],china)
     for(let k=0;k<3;k++)ball(x+.23*s+.063*Math.sin(k*2.1),.845,z+.435*s+.063*Math.cos(k*2.1),.061,.059,.061,style===1?(s>0?0xe59947:0x7c8c3c):style===2?(s>0?0xffc573:0xd55536):s>0?cream:0xe2963c)
     for(let j of [0,.033])b(x-.18*s,.77,z+.426*s+j,.33,.018,.014,trim)
   }
 }
 // 大堂與高低兩層後牆
 g=lower
 b(0,-.092,-5,14,.184,10,floorboards(false))
 table(-4,-3,1.1,0);table(2.45,-5.05,.99,1);table(-2.65,-6.05,.99,2)
 b(0,.008,-2.08,2.11,.016,3.87,rug)
 for(let k of [0,1]){
   const y=k*H
   g=k?upstairs:lower
   for(let j=0;j<5;j++){
     let x=2.8*j-5.6
     b(x,y+.405,-10,2.8,.81,.17,oak)
     b(x,y+2.88,-10,2.8,.71,.17,plaster)
     windowFrame(x,y,-10,2.57)
     pillar(x+1.4,y,-10)
   }
   scroll(k?-2.79:-1.93,y+1.616,-9.794)
   b(0,y+3.25,-10,14,.29,.34,oak)
   b(0,y+2.96,-9.873,14,.08,.13,jade)
   for(let x of [-5.2,.58,3.4]){b(x,y+2.83,-9.56,.095,.09,.93,dark);lamp(x,y+2.66,-9.16,.214,.16)}
   if(k===0)for(let z of [-2.6,-6]){b(-6.6,y+2.86,z,.92,.1,.1,dark);lamp(-6.29,y+2.65,z,.24,.19)}
   if(k){
     b(-1.525,y+.15,0,10.95,.3,.2,dark);b(-1.525,y+.325,0,10.95,.06,.26,chestnut)
   }
   if(!k)for(let s of DUO){
     b(4.13*s,y+.15,0,5.74,.3,.2,dark);b(4.13*s,y+.325,0,5.74,.06,.26,chestnut)
     {b(7*s,y+.15,-5,.2,.3,10,dark);b(7*s,y+.325,-5,.26,.06,10,chestnut)}
   }
 }
 g=lower
 b(-4.33,.497,-8,4.63,.994,.8,dark)
 for(let j=0;j<5;j++){
   let x=-6.13+.9*j
   b(x,.485,-7.593,.81,.705,.047,gilt)
   for(let h of [.079,.901])b(x,h,-7.581,.892,.052,.081,bronze)
   for(let s of DUO)b(x+s*.423,.485,-7.561,.04,.766,.091,oak)
 }
 b(-4.33,.99,-8,4.78,.11,.86,chestnut);b(-4.33,.87,-7.58,4.7,.061,.051,gold)
 blooms(-6.02,1.045,-8,.83);tea(-2.74,1.045,-8)
 for(let i=0;i<4;i++)b(-4.18+i*.022,1.075+i*.051,-7.93,.5,.05,.365,i%2?cream:blue).rotation.y=i*.12
 for(let i=0;i<4;i++){
   b(-6.54+i*1.15,1.083,-9.57,.09,2.16,.49,dark)
   b(-4.8,.375+i*.61,-9.57,3.58,.083,.56,oak)
 }
 for(let j=0;j<3;j++)for(let i=0;i<9;i++){
   let x=-6.344+Math.floor(i/3)*1.15+(i%3)*.37
   vase(x,.416+j*.61,-9.56,.143,.294+.18*rand(),[blue,trim,jade,0xba4c30][(j+i)%4])
 }
 for(let i=0;i<4;i++){
   const x=2.14+(i%2)*.8,z=-9.48+Math.floor(i/2)*.62
   vase(x,0,z,.315,.77,0x65372c);tube(x,.785,z,.245,.05,red);b(x,.465,z+.316,.196,.196,.016,red).rotation.z=PI/4
 }
 // 樓梯由南向北；收口為樓板標高，踏步中央對齊行走斜面。
 g=stairs
 const stairH=H/SCALE.stairCount,stairD=SCALE.stairLen/SCALE.stairCount
 for(let i=0;i<SCALE.stairCount;i++){
   let y=stairH*(i+1),z=SCALE.stairZ-(i+.5)*stairD
   b(5,(y-.055)/2,z,1.99,y-.055,stairD,oak)
   b(5,y-.031,z,2,.062,stairD+.028,chestnut)
   b(5,y-.022,z+stairD*.5+.02,2,.025,.015,0xebad62)
 }
 function railing(x,z,t,h,a,n){
   for(let i=0;i<=n;i++){
     let major=i===0||i===n||i%5===0,w=major?.126:.054,y=h+a*i/n,d=z+(t-z)*i/n
     b(x,y+.376,d,w,1.095,w,post)
     if(major){
       b(x,y+.927,d,.174,.072,.174,bronze)
       b(x,y+.971,d,.15,.03,.15,gold)
       jar(x,y+.977,d,[[.082,0],[.102,.045],[.083,.106],[.04,.149],[.001,.153]],jade,10)
       tube(x,y+1.041,d,.101,.019,gold)
       ball(x,y+1.147,d,.042,.046,.042,bronze)
       b(x,y+.31,d,.145,.102,.145,jade)
     }
   }
   for(let dy of [.19,.84])pole([x,h+dy,z],[x,h+a+dy,t],.1,.105,oak)
   pole([x,h+.889,z],[x,h+a+.889,t],.117,.038,bronze)
   for(let i=0;i<n;i++){
     const y=h+a*(i+.5)/n+.526,d=z+(t-z)*(i+.5)/n
     b(x,y,d,.057,.141,.141,bronze).rotation.x=PI/4
     b(x,y,d,.071,.091,.091,jade).rotation.x=PI/4
   }
 }
 railing(4,-2,-8,.075,H,20);railing(6,-2,-8,.075,H,20)
 b(5.475,H-.118,-9,3.05,.236,2,planks)
 b(5.48,1.551,-9,2.972,3.102,1.98,oak)
 b(5.48,3.133,-9,3,.143,2.003,dark)
 for(let x of [4.027,5.975,6.89])b(x,1.55,-8.03,.112,3.1,.13,post)
 b(6.459,1.5,-7.998,.77,2.75,.084,dark)
 for(let y of [.84,2.16])b(6.459,y,-7.941,.657,1.202,.054,chestnut)
 b(6.459,1.492,-7.891,.152,.152,.044,gold).rotation.z=PI/4
 for(let x of [4,6]){
   pole([x,.21,-2.125],[x,3.6,-8.08],.085,.138,dark)
   pole([x,.098,-2.125],[x,3.488,-8.08],.062,.064,bronze)
 }
 // 樓梯下方的木護壁，斜撐順踏步排布。
 for(let [i,x] of [[-1,3.986],[1,6.014]]){
   for(let j=0;j<6;j++){
     const z=-2.575-j,h=.5667*(j+.36)
     b(x,h*.5,z,.07,h,.084,dark)
     if(j<2)continue
     const d=z+.5,span=h-.616
     b(x,.204+span*.5,d,.038,span,.831,oak)
     for(let u of [.194,.198+span])b(x,u,d,.077,.068,.921,dark)
     const len=Math.min(.63,span*.73)
     b(x+i*.023,.197+span*.5,d,len,len,.032,gilt).rotation.y=i*PI/2
   }
   pole([x,.097,-2.32],[x,3.317,-8.02],.103,.14,dark)
   b(x,.119,-5.34,.121,.124,5.45,trim)
 }
 g=cut
 b(5,.106,-5.07,1.99,.21,5.86,dark)
 b(5.5,.106,-9,3,.21,2,dark)
 for(let i=0;i<19;i++)b(5,.221,-2.445-i*.3,1.918,.027,.277,oak)
 b(5.5,.221,-9,2.92,.027,1.9,oak)

 // 二樓
 g=upper
 b(-1.525,H-.118,-5,10.95,.236,10,floorboards(true))
 const runner=rug.clone();runner.map=rug.map.clone();runner.map.wrapS=T.RepeatWrapping;runner.map.repeat.x=5;runner.map.needsUpdate=true
 b(0,H+.01,-6.919,7.33,.02,1.48,runner)
 stand(-5.75,H,-9.418,1.98,.83,.68);blooms(-6.27,H+.83,-9.41,.84);tea(-5.4,H+.83,-9.42)
 for(let x of [0,3.95]){
   b(x,H+.17,-2.5,.145,.34,5,oak);b(x,H+.361,-2.5,.18,.068,5,dark)
   for(let z of [-4.92,-.13])b(x,H+.282,z,.187,.564,.187,post)
 }
 for(let [l,r] of [[-7,-3.8],[-2.2,2.2],[3.8,3.95]]){
   const w=r-l,x=(l+r)/2
   b(x,H+.17,-5,w,.34,.14,oak);b(x,H+.361,-5,w,.065,.194,dark)
   for(let s of DUO){
     b(x+s*(w/2-.068),H+.28,-5,.138,.56,.177,post)
     b(x+s*(w/2-.068),H+.57,-5,.156,.032,.201,gold)
   }
   if(w<.5)continue
   g=behind
   b(x,H+1.75,-5,w,2.74,.14,plaster)
   for(let s of DUO)b(x+s*(w/2-.068),H+1.61,-5,.136,3.22,.177,post)
   windowFrame(x,H,-5,w-.32)
   g=upper
 }
 g=behind
 b(3.875,H+1.651,-5,.15,3.15,.176,post)
 for(let x of [-3,3]){
   b(x,H+2.564,-5,1.6,.828,.14,oak)
   b(x,H+2.213,-5,1.74,.125,.21,dark)
   const bracket=x<0?-4.22:1.792
   b(bracket,H+2.777,-4.715,.086,.095,.581,dark)
   pole([bracket,H+2.531,-4.972],[bracket,H+2.756,-4.48],.062,.072,oak)
   lamp(bracket,H+2.524,-4.505,.179,.214)
   for(let s of DUO){b(x+s*.711,H+2.514,-4.86,.103,.66,.08,jade);b(x+s*.714,H+2.275,-4.8,.092,.038,.05,gold)}
 }
 b(-1.525,H+3.08,-5,10.95,.297,.27,dark)
 g=divider
 b(0,H+1.72,-2.5,.14,2.7,5,plaster)
 for(let z of [-4.9,-2.5,-.1])b(0,H+1.7,z,.184,3.1,.188,post)
 b(0,H+3.081,-2.5,.18,.19,5,oak)
 scroll(.111,H+1.641,-3.531,true)
 // 架子床，帳幔與枕被
 const drape=panel(256,256,(c,w,h)=>{
   for(let x=0;x<w;x++)rect(c,x,0,1,h,'hsl(32,53%,'+(72+14*Math.sin(x*.21)+5*Math.cos(x*.34))+'%)')
   for(let y of [5,10,240,246])rect(c,0,y,w,3,'#89412b')
 },{side:T.DoubleSide})
 function damask(m){
   return panel(384,448,(c,w,h)=>{
     rect(c,0,0,w,h,m)
     for(let i=0;i<10;i++)for(let j=0;j<9;j++){
       c.save();c.translate((i%2?24:0)+j*48,9+48*i)
       c.fillStyle='#edd6776b';c.fillRect(-3,-3,6,6)
       c.lineWidth=1.2;c.strokeStyle='#e9cc8463'
       for(let k=0;k<6;k++){
         c.rotate(PI/3);c.beginPath();c.ellipse(0,10,3.5,6.6,0,0,2*PI);c.stroke()
       }
       c.restore()
     }
     for(let s of DUO){
       const x=s>0?w-34:34
       rect(c,x-16,0,32,h,'#542835a0')
       for(let d of [-17,-11,11,17])rect(c,x+d,0,2,h,'#dda45d')
       for(let i=0;i<10;i++)peony(c,x,i*51+32,10,'#b17c3b')
     }
     c.save();c.translate(192,230)
     for(let i=0;i<8;i++){
       c.rotate(PI/4);vine(c,0,83,67,'#edcd88')
       peony(c,0,67,15,'#c77d3e')
     }
     peony(c,0,0,51,'#d48747','#f2c17a')
     c.restore()
     const l=c.createLinearGradient(0,0,w,0)
     for(const [t,a] of [[0,.64],[.09,0],[.18,.09],[.25,0],[.71,0],[.8,.08],[.9,0],[1,.64]])l.addColorStop(t,'rgba(29,11,18,'+a+')')
     rect(c,0,0,w,h,l)
   },{side:T.DoubleSide})
 }
 // 內帳的月洞窗畫，沿床架四周縫回紋滾邊。
 const bedScreen=panel(384,384,(c,w,h)=>{
   rect(c,0,0,w,h,'#214b49')
   for(let y=0;y<384;y+=20)for(let x=0;x<384;x+=20){
     c.strokeStyle='#ae976448';c.lineWidth=1.4
     c.strokeRect(x+1,y+1,18,18);c.strokeRect(x+5,y+5,10,10)
   }
   c.save();c.beginPath();c.arc(192,200,139,0,2*PI);c.clip()
   c.translate(51,59);landscape(c,282,282);c.restore()
   for(let r of [140,151]){
     c.beginPath();c.arc(192,200,r,0,2*PI);c.lineWidth=r===140?6:2;c.strokeStyle='#eaba74';c.stroke()
   }
   c.strokeRect(12,12,360,360)
   for(let x of [39,345])for(let y of [47,339])peony(c,x,y,26,'#ab4133')
 })
 function bed(x,cover,high){
   g=upper
   const z=-1.83,quilt=damask(x<0?'#a4382b':'#236165')
   stand(x,H,z,1.42,.536,2.51)
   b(x,H+.608,z,1.383,.158,2.448,cream)
   b(x,H+.713,z+.28,1.34,.086,1.69,cover)
   // 被面自然隆起，垂下的四邊與枕頭包角都有體積。
   patch(24,22,(u,v)=>{
     const a=u*2-1,d=v*2-1
     const h=.846-.144*a**8-.124*d**8+.012*Math.cos(23*a+d*4)+.006*Math.sin(15*d+a*9)
     return V(x+.7*(1.22*a-.22*a**3),H+h,z+.28-.877*(1.2*d-.2*d**3))
   },quilt)
   for(let [dz,r,h,m] of [[-.437,.088,.835,drape],[-.264,.019,.831,cover],[-.231,.013,.821,gold]]){
     const roll=tube(x,H+h,z+dz,r,1.357,m,14)
     roll.scale.z=dz===-.437?1.94:1;roll.rotation.z=PI/2
   }
   const bolster=tube(x,H+.797,z-.92,.131,1.066,quilt,20)
   bolster.scale.z=1.33;bolster.rotation.z=PI/2
   b(x,H+.596,z+1.225,1.358,.153,.047,inlay)
   for(let j of DUO){
     for(let [s,r,m] of [[.452,.134,gold],[.472,.137,cover],[.509,.135,gold],[.547,.104,marquetry]]){
       const edge=tube(x+j*s,H+.797,z-.92,r,.028,m,16)
       edge.scale.z=1.31;edge.rotation.z=PI/2
     }
     b(x+j*.694,H+.589,z,.031,.175,2.382,marquetry)
     for(let i of DUO){
       b(x+j*.655,H+.481,z+i*1.193,.091,.949,.091,post)
       b(x+j*.655,H+.969,z+i*1.193,.117,.067,.117,gold)
     }
   }
   g=high
   for(let i of DUO){
     for(let j of DUO){
       let a=x+i*.655,d=z+j*1.193
       b(a,H+1.646,d,.091,1.414,.091,post)
       b(a,H+2.26,d,.137,.078,.137,gold)
       ball(a,H+2.456,d,.058,.074,.058,bronze)
       b(a,H+2.397,d,.15,.042,.15,gold)
       // 帳幔上下片在腰帶處束起。
       for(let s of DUO){
         const w=s>0?.49:.29
         const geo=new T.PlaneGeometry(w,1,16,8),pos=geo.attributes.position
         for(let k=0;k<pos.count;k++){
           const f=pos.getY(k)+.5,fx=pos.getX(k)+w/2
           pos.setXYZ(k,a+i*(.038+.026*Math.cos(52*fx)+.076*Math.sin(PI*f)),H+1.185+f*(s>0?1.066:-.638),d-j*(fx*(.206+.794*f*f)-.064))
         }
         geo.computeVertexNormals();obj(geo,drape)
       }
       b(a,H+1.19,d,.203,.073,.149,cover)
       tube(a+i*.066,H+1.096,d,.015,.181,gold,7)
       tube(a+i*.066,H+.971,d,.028,.155,cover,7)
     }
     const veil=new T.PlaneGeometry(2.39,.25,32,1),v=veil.attributes.position
     for(let j=0;j<v.count;j++){
       let u=v.getX(j),wave=.61+.39*Math.cos(2*PI*u/2.39)
       v.setXYZ(j,x+i*(.67+.015*Math.cos(u*44)),H+2.308-(.125-v.getY(j))*(1.24-.74*wave),z+u)
     }
     veil.computeVertexNormals();obj(veil,drape)
     b(x+i*.655,H+2.34,z,.129,.132,2.53,oak)
     b(x,H+2.34,z+i*1.19,1.439,.132,.129,inlay)
     b(x+i*.655,H+2.34,z,.139,.095,2.38,inlay)
     for(let j of DUO){
       pole([x+i*.655,H+2.071,z+j*1.19],[x+i*.41,H+2.299,z+j*1.19],.044,.067,bronze)
       ball(x+i*.645,H+2.223,z+j*.852,.035,.044,.035,gold)
     }
   }
   b(x,H+2.16,z-1.19,1.424,.22,.05,drape)
   b(x,H+2.203,z+1.19,1.327,.148,.044,drape)
   b(x,H+1.4,z-1.19,1.28,1.47,.037,bedScreen)
 }
 bed(-5.924,0xb04d43,west);bed(.969,0x457c80,east)
 g=upper
 for(let x of [-3.3,2.827])b(x,H+.008,-2.35,1.93,.016,3.27,rug)
 stand(-.664,H,-2.81,.827,.78,1.893)
 stand(-1.339,H,-2.81,.438,.457,.626)
 tea(-.671,H+.78,-2.79);blooms(-.693,H+.78,-3.45,.661)
 for(let i=0;i<3;i++)b(-.68,H+.805+i*.046,-2.164,.461,.047,.312,i%2===0?blue:cream).rotation.y=.12*i
  // 線裝簿冊、硯池、筆筒、印泥，落在案面原有範圍內。
 function ledger(x,y,z,turn){
   b(x,y+.014,z,.446,.03,.314,0xe2c995).rotation.y=turn
   b(x,y+.037,z,.459,.017,.321,ink).rotation.y=turn
   function top(u,v,w,d,col){
     b(x+u*Math.cos(turn)+v*Math.sin(turn),y+.049,z+v*Math.cos(turn)-u*Math.sin(turn),w,.008,d,col).rotation.y=turn
   }
   top(.141,-.013,.075,.212,cream);top(.142,.059,.032,.035,red)
   for(let i=0;i<4;i++){
     top(-.201,i*.08-.12,.063,.011,0xf0d5a9)
     top(.141,i*.033-.091,.027,.009,ink)
   }
 }
 function brushes(x,y,z){
   tube(x,y+.106,z,.081,.21,jade,12)
   for(const h of [.011,.201])tube(x,y+h,z,.083,.014,gold,12)
   tube(x,y+.213,z,.075,.013,ink,12)
   for(let i=0;i<6;i++){
     const a=i*2.4,r=.115+.045*Math.sin(i)
     const u=r*Math.sin(a),v=r*Math.cos(a),end=[x+u,y+.36+.091*Math.cos(5*i),z+v]
     pole([x+u*.2,y+.177,z+v*.2],end,.015,.015,i%2?trim:gold)
     ball(end[0],end[1]+.018,end[2],.014,.035,.014,ink)
   }
   b(x+.216,y+.019,z-.02,.218,.038,.142,ink)
   ball(x+.233,y+.039,z-.033,.071,.009,.052,0x110f15)
   tube(x+.198,y+.014,z+.136,.066,.028,bronze)
   tube(x+.198,y+.033,z+.136,.062,.015,red)
 }
 g=lower
 ledger(-4.132,1.253,-7.961,.24);brushes(-5.18,1.046,-8.151)
 // 一架算盤
 b(-3.565,1.068,-7.987,.48,.043,.28,dark)
 for(let i=0;i<10;i++){
   const x=-3.762+i*.0435
   b(x,1.092,-7.987,.008,.011,.249,bronze)
   for(let k=0;k<5;k++){
     const z=-8.086+k*.037+(k>(i*3)%5?.049:0)
     b(x,1.101,z,.034,.021,.027,k===0?0xb14620:gold)
   }
 }
 b(-3.565,1.112,-8.04,.477,.022,.016,trim)
 g=upper
 ledger(-.677,H+.923,-2.163,.21)
 brushes(-.89,H+.78,-3.058)
 for(let s of DUO){
   const x=3*s
   g=behind
   const doorLabel=panel(256,112,(c,w,h)=>{
     grain(c,0,0,w,h,'#422721')
     c.lineWidth=4;c.strokeStyle='#d8a355';c.strokeRect(5,5,246,102);c.lineWidth=2;c.strokeRect(12,12,232,88)
     c.fillStyle='#ffdb8a';c.font='bold 63px "BiauKai","KaiTi","Noto Serif CJK TC",serif'
     c.textAlign='center';c.textBaseline='middle';c.fillText(s<0?'聽雨':'望月',128,55)
     for(let x of [36,220])peony(c,x,56,16)
   })
   b(x,H+2.554,-4.889,1.049,.462,.065,doorLabel)
   for(let i of DUO){
     b(x+.835*i,H+1.279,-4.999,.068,1.95,.195,post)
     b(x+.839*i,H+2.111,-4.999,.076,.19,.209,bronze)
   }
 }
 for(let part of parts)batch(part)
 // 僅沿入口退去匾額與屋面，繞過花盆和側窗時保持整棟外觀。
 function fadePart(part){
   const mats=part.children.filter(m=>m.isMesh).map(m=>{
     const mat=m.material.clone()
     m.material=mat
     return {mat,opacity:mat.opacity,transparent:mat.transparent}
   })
   let last=1
   return a=>{
     if(a===last)return
     for(const {mat,opacity,transparent} of mats){
       const blending=transparent||a<1
       if(mat.transparent!==blending){mat.transparent=blending;mat.needsUpdate=true}
       mat.opacity=a*opacity
     }
     last=a
   }
 }
 const frontFade=fadePart(front),signFade=fadePart(lintel),upperFade=fadePart(upper)
 function update(x,y,z,floor){
   const width=Math.abs(x),smooth=T.MathUtils.smoothstep
   const inside=(width<1.16&&z<.28||z<0)&&width<7.38&&z>-10.36
   const top=!!floor||y>1.72
   const fade=inside?0:Math.max(smooth(width,1.02,1.36),smooth(z,.28,.61))
   const overDoor=Math.max(smooth(width,1,1.44),smooth(z,.67,1.56))
   frontFade(fade);upperFade(top?1:fade)
   signFade(overDoor)
   lintel.visible=!inside&&overDoor>0
   front.visible=!inside
   // 從西側走到樓梯後方時，依正交鏡頭的視線切至低剖面。
   const dz=Math.max(0,(3.68-x)/Math.tan(.41))
   cut.visible=inside&&!top&&x<4&&z+dz<-1.98&&dz*.711<1.13+(-z-dz-2)*.567
   stairs.visible=!cut.visible
   upper.visible=upstairs.visible=!inside||top
   behind.visible=inside&&top&&z>-4.48
   divider.visible=inside&&top&&x>.14&&z>-4.91
   west.visible=inside&&top&&(x>-4.82||z>-3.38)
   east.visible=inside&&top&&(x>1.84||x<-.76||z>-3.38)
 }
 update(0,0,11,0)
 return {update}
}
