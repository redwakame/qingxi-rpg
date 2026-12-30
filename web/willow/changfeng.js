// 沈長風 B 版。先在原始解析度判斷圖稿覆蓋率，再將遮色片和原色送入顯示卡。
// 在縮小之後才剔除半透明像素，會讓相鄰的底色滲進髮梢。
const inks={};
function cutoutTexture(image,name){
 const {width:w,height:h}=image;
 const canvas=document.createElement('canvas'); canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(image,0,0);
 const {data}=ctx.getImageData(0,0,w,h);
 const threshold=name==='clearThree'?176:54;
 for(let k=0;k<data.length;k+=4){
   const coverage=Math.max(0,Math.min(1,(data[k+3]-threshold)/(234-threshold)));
   data[k+3]=Math.round(255*coverage);
   // 透明區的 RGB 在低解析度層級也只取描線色，防止白暈。
   if(coverage<1)for(let j=0;j<3;j++)data[k+j]=Math.round(data[k+j]*coverage+[59,32,27][j]*(1-coverage));
 }
 const tx=new T.DataTexture(new Uint8Array(data.buffer),w,h,T.RGBAFormat);
 tx.generateMipmaps=true;tx.minFilter=T.LinearMipMapLinearFilter;tx.magFilter=T.LinearFilter;
 return tx
}
async function loadPaint(){
 await Promise.all(Object.entries(plates).map(async ([name,src])=>{
   const image=new Image(); image.src=src;await image.decode();
   const tex=inks[name]=/^(clear|runB|sabre)/.test(name)?cutoutTexture(image,name):new T.Texture(image);
   tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;tex.needsUpdate=true;
 }));
}
// 各畫格使用圖稿的絕對像素。左右界、頭頂至靴底高度、腰帶中心 x/y、鞋底 x/y。
// 可選的手臂定位是袖口至手背。所有圖稿本身都不帶佩劍。
const cels={};
function row(id,sheet,top,bottom,height,cuts,records){
 cels[id]=records.map(([x,y,sx,sy,arm,flipBoot],i)=>({
   sheet,top,bottom,height,l:cuts[i],r:cuts[i+1],x,y,sx,sy,arm,flipBoot
 }));
}
const regular=[0,380,760,1146,1536];
row('front','clearAxis',0,512,456,regular,[
 [216,273,153,501],[567,273,533,502],[953,273,951,501],[1337,273,1348,502]]);
row('back','clearAxis',512,1024,456,regular,[
 [213,785,158,1015],[567,785,580,1015],[951,785,942,1014],[1336,785,1348,1014,null,909]]);
row('right','clearThree',0,512,460,[0,366,750,1122,1536],[
 [228,276,187,505,[180,271,191,336,22]],[585,276,652,504,[543,267,567,324,22]],
 [968,275,939,504,[915,266,974,309,21]],[1340,287,1399,506,[1366,262,1424,272,23]]]);
row('away','clearThree',512,1024,462,[0,361,740,1127,1536],[
 [220,782,164,1019,[272,783,297,844,21]],[576,782,502,1020,[628,775,666,816,22]],
 [955,780,921,1017,[1001,772,1046,827,20]],[1346,784,1238,1019,[1392,753,1455,748,24]]]);
row('side','clearSide',0,512,416,[0,373,764,1123,1536],[
 [234,272,215,485,[214,264,235,321,22]],[585,275,649,482,[570,271,558,322,21]],
 [969,274,955,483,[957,256,1013,298,20]],[1318,284,1369,481,[1362,264,1398,264,22]]]);
row('action','clearSide',512,1024,426,[0,362,744,1141,1536],[
 [228,785,194,1000],[526,834,558,999,[520,803,575,856,21]],
 [955,785,836,999,[883,766,933,801,20]],[1356,786,1316,1000,[1345,786,1400,778,20]]]);
row('feeling','clearMood',0,525,471,[0,375,751,1134,1536],[
 [238,282,174,517,[167,261,225,273,21]],[581,282,516,517,[526,282,538,340,23]],
 [959,287,853,516,[892,275,896,332,21]],[1330,289,1294,517,[1290,294,1306,365,22]]]);
// 跑姿的身高沿用站定時的量尺，讓屈膝時肩膀和腰自然降低。
const runCuts=[0,263,512,778,1024];
row('jogFront','runB',0,310,284,runCuts,[
 [149,176,136,305],[407,189,402,305],[663,176,669,304],[918,188,900,304]]);
row('jogRight','runB',310,615,285,runCuts,[
 [152,477,181,611,[97,444,89,469,12]],[404,487,399,611,[362,476,393,497,13]],
 [668,480,722,611,[646,464,680,463,13]],[919,486,883,611,[883,468,904,493,13]]]);
row('jogSide','runB',615,915,282,runCuts,[
 [155,771,226,896,[132,720,102,761,13]],[402,782,378,910,[377,765,404,798,13]],
 [663,776,744,902,[682,760,724,749,14]],[915,782,871,910,[892,768,944,781,13]]]);
row('jogAway','runB',915,1223,284,runCuts,[
 [150,1062,223,1196],[403,1075,371,1214,[423,1081,451,1100,12]],
 [663,1064,729,1199],[912,1076,856,1214]]);
row('jogBack','runB',1223,1536,284,runCuts,[
 [149,1374,115,1521],[402,1388,396,1521],[661,1375,641,1527,null,1432],[910,1387,908,1525]]);
const gaitBook=['front','right','side','away','back'].map((name,dir)=>{
 const runName='jog'+name.charAt(0).toUpperCase()+name.slice(1);
 const pass=name+'Other';
 cels[pass]=[{...cels[name][2],flipBoot:dir===0?397:dir===4?909:0}];
 return {rest:[name,0], walk:[[name,1],[name,2],[name,3],[pass,0]],run:[0,1,2,3].map(i=>[runName,i])}
});
function createHero(){
 const rig=new T.Group();rig.name='沈長風';
 const paper=()=>new T.MeshBasicMaterial({map:inks.clearAxis,side:T.DoubleSide,alphaTest:.42,alphaToCoverage:true});
 const mat=paper(),plane=new T.Mesh(new T.PlaneGeometry(),mat);
 rig.add(plane);
 const sword=new T.Mesh(new T.PlaneGeometry(1,1).translate(-.247,0,0),paper());
 sword.name='佩劍';sword.material.map=inks.sabre;rig.add(sword);
 const arm=new T.Mesh(plane.geometry,paper());arm.name='近側袖口';rig.add(arm);
 const ends={value:new T.Vector4()},radius={value:1},dims={value:new T.Vector2()};
 arm.material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{ends,radius,dims});
  shader.fragmentShader='uniform vec4 ends; uniform vec2 dims; uniform float radius;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec2 a=vMapUv*dims-ends.xy, b=ends.zw-ends.xy;
    if(length(a-b*clamp(dot(a,b)/max(dot(b,b),1.),0.,1.))>radius)discard;
  `)
 };
 const pool=new Map();
 function panel(view,frame){
   const key=view+'/'+frame;
   if(pool.has(key))return pool.get(key);
   const c=cels[view][frame],{l,r,top,bottom,x,y,sx,sy,flipBoot}=c;
   const {width:w,height:h}=inks[c.sheet].image;
   const geo=new T.BufferGeometry(),points=[],uv=[],ids=[];
   function cut(t,b,mirror){
    const start=points.length/3;
    for(const [tx,ty] of [[l,t],[l,b],[r,b],[r,t]]){
      points.push((mirror?x-tx:tx-x),sy-ty,0);
      uv.push(tx/w,ty/h)
    }
    ids.push(start,start+1,start+2,start,start+2,start+3)
   }
   cut(top,flipBoot||bottom,false);
   if(flipBoot)cut(flipBoot,bottom,true);
   geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ids);
   const info={...c,geo,w,h,foot:flipBoot?2*x-sx:sx};
   pool.set(key,info);return info
 }
 let phase=0,moving=false,running=false,caption='',manualFrame=0,previewRun=false;
 const actions=['站定','行走','跑步','慢放','逐格','抱拳','察看','戒備','沉思','驚嚇','哭泣','生氣','難過'];
 function move(d,pace,size=1,stair=false,fast=false){
   if(!pace||d<=0){moving=running=false;phase=0;return}
   moving=true;running=fast;
   const stride=stair?1.20:(running?2.52:1.905)*size;
   phase=(phase+d/stride)%1
 }
 // 佩劍掛點以人物自身左腰為準。只鏡像身體和手臂，佩劍沿面向投影，並在遠側被身體擋住。
 function wear(c,target,unit,cs,sign,size,jog,index){
   const yaw=target*PI/4,cos=Math.cos(yaw),sin=Math.sin(yaw);
   const side=Math.abs(sin)<1e-5?0:Math.sign(sin),near=side<=0,offsetX=cos*.19;
   Object.assign(sword.userData,{hip:'left',side,near,cos,offsetX});
   const hem=jog&&index%2===0?.028:0;
   sword.position.set(offsetX*cs*size,(c.sy-c.y)*unit-.017*size,near?.009:-.009);
   const dx=(.83*sin-.164*cos)*cs,dy=(jog?.302:.374)+hem;
   sword.rotation.z=Math.atan2(dy,dx/cs);
   sword.scale.set(size*cs*Math.hypot(dx/cs,dy),size*.454,1);
   arm.visible=near&&!!c.arm;
   if(arm.visible){
     arm.geometry=c.geo;arm.material.map=mat.map;arm.scale.copy(plane.scale);
     arm.position.set(0,0,.016);
     ends.value.set(...c.arm.slice(0,4));radius.value=c.arm[4];dims.value.set(c.w,c.h);
   }
 }
 function display(az,elev,radians,pose,clock,size,studio){
   const a=Math.atan2(Math.sin(radians),Math.cos(radians)),b=Math.abs(a);
   const sector=b<.37?0:b<1.14?1:b<2.00?2:b<2.77?3:4;
   const stance=pose??(moving?running?2:1:0),acting=stance>=5;
   const target=acting?(a<0?-1:1):sector===4?4:sector*Math.sign(a);
   const dir=Math.abs(target),left=target<0;
   if(pose!==null&&stance<3)previewRun=stance===2;
   const jog=stance===2||((stance===3||stance===4)&&previewRun);
   const book=gaitBook[dir],seq=jog?book.run:book.walk;
   const cycle=pose===null?phase:clock*(stance===3?.38:jog?2.18:1.84)%1;
   const index=stance===4?manualFrame%seq.length:Math.floor(cycle*seq.length);
   const [view,frame]=acting?[stance>=9?'feeling':'action',(stance-5)%4]:stance===0?book.rest:seq[index];
   const cell=panel(view,frame),unit=SCALE.height*size/cell.height,cs=Math.cos(elev),sign=left?-1:1;
   rig.rotation.y=az;
   plane.geometry=cell.geo;mat.map=inks[cell.sheet];
   plane.scale.set(sign*unit*cs,unit,1);plane.name=[view,frame,left,studio,size].join('/');
   wear(cell,target,unit,cs,sign,size,jog,index);
   const name=dir===0?'正面':dir===4?'背面':(left?'左':'右')+['','前','側','後'][dir];
   caption=name+' · '+(stance===3||stance===4?(jog?'跑步':'行走'):'')+actions[stance]+(stance===4?' '+(index+1)+'／'+seq.length:'');
   return (cell.foot-cell.x)*sign*unit*cs
 }
 return {rig,move,display,actions,describe:()=>caption,stepFrame:advance=>{manualFrame=advance?manualFrame+1:0}}
}
