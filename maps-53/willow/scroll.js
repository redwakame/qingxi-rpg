// 畫面原點取自正交構圖，公尺制的座標、視角、角色深度與道路保持一致。
function makeScroll(scene){
 const az=.41,el=.578,C=Math.cos(az),S=Math.sin(az),H=Math.cos(el),V=Math.sin(el);
 const {sin,cos}=Math;
 const right=vec(C,0,-S),up=vec(-S*V,H,-C*V),toward=vec(S*H,V,C*H);
 const koi=typeof inks!=='undefined'&&inks.koi;
 const koiCels=[[242,12,423],[624,429,810],[1011,816,1245],[624,429,810]];
 // 中心、兩軸、角速度、起始相位、魚長（公尺）。西側一對，東側一尾。
 const paths=[
  [-6.16,13.22,2.04,1.42,.268,1.58,.67],
  [-6.16,13.17,1.72,1.06,.268,.87,.49],
  [4.91,13.14,1.72,2.13,.232,2.34,.57]
 ];
 const headings=paths.map(()=>new T.Vector4()),frames=paths.map(()=>new T.Vector4());
 function swim(t){
  paths.forEach(([x,z,w,h,rate,start,size],i)=>{
   const a=t*rate+start+.098*sin(t*.87+i),b=2*a+.46*i;
   const dx=-w*sin(a)+.38*cos(b),dz=h*cos(a)-.22*sin(b);
   const scale=1020/(size*Math.hypot(dx,dz));
   headings[i].set(x+w*cos(a)+.19*sin(b),z+h*sin(a)+.11*cos(b),dx*scale,dz*scale);
   const stroke=t*(4.8+i*.31)+.51*sin(t*1.65+i)+i;
   frames[i].set(...koiCels[Math.floor(stroke)%4],.90+.075*cos(2*a+i));
  });
 }

 const clock={value:0};
 function picture(map,x,y,z,w,h,stream=false){
  const mid=vec(x,y,z),m=new T.MeshBasicMaterial({map,depthWrite:false,depthTest:false});
  if(stream)m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,{pulse:clock,koiPaint:{value:koi},koiHeadings:{value:headings},koiFrames:{value:frames}});
   shader.fragmentShader=`
    uniform float pulse;
   uniform sampler2D koiPaint;
   uniform vec4 koiHeadings[3],koiFrames[3];
   vec3 beneathSurface(vec3 water,vec2 p,vec4 pose,vec4 frame){
    vec2 d=p-pose.xy;
    vec2 pixel=vec2(612.,frame.x)+vec2(dot(d,pose.zw),dot(d,vec2(-pose.w,pose.z)));
    vec2 uv=vec2(pixel.x,1254.-pixel.y)/1254.;
    #ifdef texture2DGradEXT
    vec2 du=dFdx(uv),dv=dFdy(uv);
    #endif
    if(pixel.x<55.||pixel.x>1170.||pixel.y<frame.y||pixel.y>frame.z)return water;
    #ifdef texture2DGradEXT
    vec4 ink=texture2DGradEXT(koiPaint,uv,du,dv);
    #else
    vec4 ink=texture2D(koiPaint,uv);
    #endif
    return mix(water,ink.rgb,frame.w*ink.a);
   }
    vec3 waves(vec3 paint,vec2 uv){
      float t=pulse;
      float across=32.*(uv.x-.5);
      float depth=(24.*(.5-uv.y)-2.90*.83755)/.54636;
      vec2 p=vec2(.91712*across+.39861*depth,9.95-.39861*across+.91712*depth);
      // 僅對河道內的青綠水色疊上游魚與碎光，橋柱、船和花木保留原筆觸。
      float mask=smoothstep(.018,.08, min(paint.b,paint.g)-paint.r)*
           smoothstep(2.22,2.58,abs(p.x))*smoothstep(0.,.40,5.-abs(p.y-13.));
      if(mask<.006)return paint;
      vec3 river=paint;
      for(int i=0;i<3;i++)river=beneathSurface(river,p,koiHeadings[i],koiFrames[i]);
      vec2 u=p*vec2(4.72,30.);
      float light=sin(u.x+1.53*t+sin(u.y*1.15-t))*cos(u.y+.98*t+cos(u.x*.47-t));
      float spec=smoothstep(.71,.999, light)*(.5+.5*sin(p.x*2.9+3.64*p.y-t));
      float wake=0.;
      for(int i=0;i<3;i++){
        float k=fract(t*.415+float(i)*.81);
        float r=length(p-koiHeadings[i].xy);
        wake+=.21*spec*(1.-smoothstep(.1,.53,r))*(.5+.5*sin(k*6.28+light));
      }
      return mix(paint,river*(1.+.09*light)+vec3(.82,.97,.79)*(.22*spec+wake),mask);
    }
   `+shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     diffuseColor.rgb=waves(diffuseColor.rgb,vMapUv);
   `);
  };
  const panel=new T.Mesh(new T.PlaneGeometry(w,h),m);
  panel.position.copy(mid).addScaledVector(toward,-17);
  panel.rotation.set(-el,az,0,'YXZ');panel.renderOrder=-1000;
  scene.add(panel);
  return {mid,panel,w,h};
 }
 const views=[picture(inks.bank,0,1.45,9.95,32,24,true),
              picture(inks.hall,0,1.14,-4.7,21,14),
              picture(inks.rooms,0,4.58,-4.7,21,14)];
 // 立體遮擋只寫入深度，顏色全部取自分區原畫。
 const occlusion=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide});
 const edges=views.map(()=>{const g=new T.Group();scene.add(g);return g});
 // 花枝在客棧東側石街的上方。從同一幅原畫讀花瓣和葉色，罩回走在下方的衣襬。
 const canopy=views[0].panel.clone();
 canopy.material=new T.MeshBasicMaterial({map:inks.bank,transparent:true,depthTest:false,depthWrite:false});
 canopy.material.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
     #include <map_fragment>
     vec3 c=diffuseColor.rgb;
     vec2 p=vec2(vMapUv.x,1.-vMapUv.y)*vec2(724.,543.);
     float garden=smoothstep(511.,536.,p.x)*smoothstep(157.,213.,p.y)*(1.-smoothstep(270.,293.,p.y));
     float bloom=smoothstep(.025,.104,min(c.b-c.g+.022,c.r-c.g));
     float leaf=smoothstep(.025,.12,min(c.g-c.b,c.g-c.r+.068));
     float bank=smoothstep(600.,644.,p.x)*smoothstep(175.,195.,p.y)*(1.-smoothstep(309.,340.,p.y));
     diffuseColor.a=.74*max(garden*bloom,bank*leaf);
   `);
 };
 canopy.renderOrder=5;edges[0].add(canopy);
 function block(k,x,y,z,w,h,d){
   const o=new T.Mesh(new T.BoxGeometry(w,h,d),occlusion);
   o.position.set(x,y+h*.5,z);o.renderOrder=-60;edges[k].add(o);return o;
 }
 for(let s of [-1,1]){
   for(let j=0;j<30;j++){
    const z=8+(j+.5)/3;
    const o=block(0,s*2.155,bridgeY(z)-.15,z,.26,.89,.34);
    o.rotation.x=Math.atan(.096*(z-13))
   }
   for(let z of [8,18])block(0,s*2.21,-.01,z,.48,1.52,.49);
   block(0,s*2.32,0,.42,.54,.81,.58);
   block(1,s*2.32,0,.42,.54,.81,.58);
 }
 for(const [x,z] of [[-4,-3],[2.45,-5.05],[-2.65,-6.05]]){
   block(1,x,0,z,1.39,.805,1.28);
   for(const s of [-1,1]){
    block(1,x+s,0,z,.31,.42,.97);block(1,x,0,z+s,.97,.42,.31)
   }
 }
 block(1,-4.36,0,-8.34,4.71,1.02,1.34);
 // 正交鏡頭下，從二樓原畫輪廓反投影到物件所在平面。深度測試會自動區分
 // 迴廊與室內，門洞透空，穿過門檻後不會再被門楣切掉。只寫深度，不加色。
 const wallPoints=[],wallIndices=[];
 function trace(axis,at,pairs,dx=0,dy=0){
   const start=wallPoints.length,outline=pairs.map(([u,v])=>new T.Vector2(u+dx,v+dy));
   for(const {x:u,y:v} of outline){
     const p=views[2].mid.clone()
        .addScaledVector(right,(u-768)*21/1536)
        .addScaledVector(up,(512-v)*14/1024);
     wallPoints.push(p.addScaledVector(toward,(at-p[axis])/toward[axis]));
   }
   for(const tri of T.ShapeUtils.triangulateShape(outline,[]))
      for(const index of tri)wallIndices.push(start+index);
 }
 // 聽雨、望月兩間的窗牆、三段門柱和兩塊匾額有同一條木樑。
 trace('z',-4.94,[
   [314,263],[1045,432],[1044,637],[1029,633],
   [1029,507],[1016,505],[1016,502],[935,484],[935,488],[926,486],
   [926,608],[919,611],[625,541],[625,411],[613,409],[613,405],
   [531,387],[531,390],[524,388],[524,506],[519,513],[310,463]
 ]);
 // 兩房間及樓梯旁的木門檻，僅遮到畫中實際的高度。
 trace('x',.07,[[627,722],[759,555],[769,558],[636,734],[627,732]]);
 trace('x',3.99,[[891,785],[1032,608],[1046,610],[1046,623],[901,802],[891,797]]);
 // 床帳的開口須能透見後方的人。分開描出床頭屏、前簾、左右帳頂橫桿。
 for(const [x,dx,dy] of [[.969,0,0],[-5.924,-461,-107]]){
   trace('z',-3.02,[[731,496],[837,523],[840,579],[845,635],[836,636],[834,674],
     [827,673],[827,644],[738,625],[739,652],[731,650],[731,613],[722,610],[725,521]],dx,dy);
   trace('z',-.64,[[661,586],[769,608],[767,682],[770,725],[766,725],[765,758],
     [755,756],[755,725],[750,725],[755,682],[752,631],[681,615],[673,659],[672,736],
     [663,734],[663,709],[658,706],[662,660],[657,625]],dx,dy);
   trace('x',x-.655,[[658,592],[736,496],[744,507],[674,601]],dx,dy);
   trace('x',x+.655,[[751,609],[827,522],[839,528],[765,619]],dx,dy);
   block(2,x,3.73,-1.83,1.41,.47,2.49);
 }
 const roomDepth=new T.Mesh(new T.BufferGeometry().setFromPoints(wallPoints).setIndex(wallIndices),occlusion);
 roomDepth.name='二樓隔扇與床帳深度';roomDepth.renderOrder=-60;edges[2].add(roomDepth);
 block(2,-.664,3.4,-2.81,.827,.78,1.893);
 block(2,-1.339,3.4,-2.81,.438,.457,.626);
 for(let f of [1,2])for(let j=0;j<20;j++){
   let z=-2-.3*(j+.5);
   block(f,5.92,(j+1)*.17-.17,z,.09,.845,.31);
 }
 // 粉瓣沿著河岸落下。每片繞自己的葉柄旋轉，落地、出界才換一片。
 const petals=new T.Group();scene.add(petals);
 // 取桃花枝原畫邊緣的散瓣，不在場景中繪製色塊或代用花形。
 const splinters=[[436,545,18,18],[539,352,12,15],[574,120,21,22],[560,10,26,23]].map(([x,y,w,h])=>{
   const map=inks.botany.clone();
   map.offset.set(x/1254,1-(y+h)/1254);
   map.repeat.set(w/1254,h/1254);map.needsUpdate=true;
   return map
 });
 const drifting=[];
 for(let i=0;i<72;i++){
   const flower=new T.Sprite(new T.SpriteMaterial({map:splinters[i%4],transparent:true,depthWrite:false}));
   petals.add(flower);
   flower.scale.set(.074+(i%4)*.009,.083,1);
   drifting.push(flower);
 }
 const willows=[];
 const base=inks.botany;
 if(base)for(const [px,py,len,tilt] of [[202,184,3.9,-.11],[301,158,3.18,.08],[403,210,3.67,-.17],[1348,470,3.7,.05],[1399,461,3.14,-.1],[881,680,2.74,-.02],[1008,737,2.58,.16]]){
   const map=base.clone();
   map.offset.set(1/1254,3/1254);map.repeat.set(573/1254,634/1254);map.needsUpdate=true;
   const leaf=new T.Mesh(new T.PlaneGeometry(len*.58,len).translate(0,-len*.5,0),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,color:0xffecb8,opacity:.84}));
   leaf.position.copy(views[0].mid).addScaledVector(right,px/45.25-16).addScaledVector(up,12-py/45.25).addScaledVector(toward,-11);
   petals.add(leaf);willows.push([leaf,tilt]);
 }
 function tick(t,mode){
   clock.value=t;if(koi)swim(t);
   petals.visible=mode===0;
   if(!petals.visible)return;
   willows.forEach(([leaf,a],i)=>leaf.rotation.set(-el,az,a+.044*sin(t*1.94+i*1.74)+.019*sin(t*3.75+i*.42),'YXZ'));
   drifting.forEach((o,i)=>{
     const a=i*2.172,f=(t*(.105+i%6*.007)+i*.61803)%1;
     const dy=5.65-f*5.65;
     o.position.set(8.9*sin(a*1.069)+f*3.4-.49*cos(t*1.64+a),dy,11.5+11.1*sin(1.7*a)+.32*cos(t*1.34+a));
     o.material.rotation=i-t*1.37+.42*sin(t*1.73+a);
     o.scale.x=(.074+(i%4)*.009)*(.32+.68*Math.abs(cos(t*1.83+i)));
     o.material.opacity=Math.min(1,f*9,(1-f)*6)*.92
   });
 }
 function frame(t,x,y,z,f,center,hh,aspect){
   const mode=f||y>2.13?2:z<=.19?1:0;
   const v=views[mode];
   tick(t,mode);
   for(const [i,entry] of views.entries())entry.panel.visible=edges[i].visible=mode===i;
   const pad=.035;
   hh=Math.min(hh,(v.h*.5-pad),(v.w*.5-pad)/aspect);
   const delta=center.clone().sub(v.mid);
   for(const [basis,cap] of [[right,v.w*.5-hh*aspect-pad],[up,v.h*.5-hh-pad]]){
      const cur=delta.dot(basis);
      center.addScaledVector(basis,T.MathUtils.clamp(cur,-cap,cap)-cur)
   }
   return hh
 }
 return {frame}
}
