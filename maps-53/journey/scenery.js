'use strict';
// 原畫前後層共用世界座標。固定物先寫入深度，人物再依鞋底排序，樹枝間保留透空。
function makeScenery(scene,foot,axes){
 const {right,dir,up}=axes,{E,A,V}=Roads,H=Math.cos(E);
 const group=new T.Group(),ink=new Map(),plane=new T.PlaneGeometry(1,1).translate(0,.5,0);
 const invisible=new T.MeshBasicMaterial({colorWrite:false,side:T.DoubleSide});
 const loader=new T.TextureLoader(),sample=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
 const anchors={pine:.56,pink:.43,light:.25,flag:.35,vow:.47,wall:.47,nets:.46,stone:.46};
 // 底座深度以石腳、木根或桶底計，不把整片樹冠當成地上陰影。
 const leaves={pine:.05,pink:.043,vow:.054,snow:.044,light:.035,flag:.04,wall:.083,nets:.07,rack:.048};
 const footprint={pink:.48,pine:.66,vow:.65,snow:.67,light:.43,flag:.5,wall:.92,stone:.72};
 const cache=new WeakMap();
 let papers=[],screens=[];
 scene.add(group);
 function load(key){
   if(!ink.has(key))ink.set(key,loader.loadAsync('sets/'+key+'.webp').then(texture=>{
     texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
     return new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,alphaTest:.33,alphaToCoverage:true})
   }).catch(err=>{ink.delete(key);throw err}));
   return ink.get(key)
 }
 function prepare(m){return Promise.all((m.props||[]).map(([name])=>load(name)))}
 function arrange(m,nav,materials){
   for(const a of screens)a.geometry.dispose();
   papers=[];screens=[];group.clear();group.visible=m.id!=='1a';
   if(!group.visible)return;
   (m.props||[]).forEach(([name,u,v,h,r],i)=>{
     const material=materials[i],im=material.map.image;
     const o=new T.Mesh(plane,material),point=nav.from([u,v]),w=h*im.width/im.height;
     o.name=name;o.rotation.set(-E,A,0,'YXZ');o.scale.set(w,h,1);
     o.position.set(point.x,0,point.z).addScaledVector(right,(.5-(anchors[name]??.5))*w).addScaledVector(up,-(leaves[name]??.06)*h);
     // 立足點在影子內部，讓鞋尖和樹根在靠近時仍有先後。
     const base=foot.clone();base.rotation.set(-Math.PI/2,0,A,'XYZ');
     base.position.set(point.x,.006,point.z);base.scale.set(Math.max(r*2.23,w*(footprint[name]??.92)),r*2.57,1);
     group.add(base,o);papers.push(o)
   });
   for(const [v0,...outline] of (m.screens||[])){
     const polygon=[],xyz=[];
     for(let j=0;j<outline.length;j+=2){
       const u=outline[j],v=outline[j+1],q=nav.from([u,v]);
       polygon.push(new T.Vector2(u,v));
       const anchor=Array.isArray(v0)?v0[0]+(u-v0[1])*v0[2]:v0;
       const vertex=vec(q.x,0,q.z).addScaledVector(dir,(anchor-v)*nav.h*.01*H/V);
       xyz.push(vertex.x,vertex.y,vertex.z)
     }
     const geom=new T.BufferGeometry();
     geom.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
     geom.setIndex(T.ShapeUtils.triangulateShape(polygon,[]).flat());
     const o=new T.Mesh(geom,invisible);o.renderOrder=-60;
     screens.push(o);group.add(o)
   }
 }
 // 提示和點擊也遵守墨色邊界，不能從空白處點到身旁的人。
 function opaque(hit){
   const obj=hit.object,im=obj.material.map?.image;
   if(!im||!hit.uv)return !obj.material.map;
   if(!cache.has(im)){
     sample.canvas.width=im.width;sample.canvas.height=im.height;
     sample.drawImage(im,0,0);
     cache.set(im,sample.getImageData(0,0,im.width,im.height).data)
   }
   const x=Math.min(im.width-1,Math.floor(hit.uv.x*im.width)),y=Math.min(im.height-1,Math.floor((1-hit.uv.y)*im.height));
   return cache.get(im)[4*(x+y*im.width)+3]>=255*obj.material.alphaTest
 }
 const ray=new T.Raycaster(),aim=vec();
 function covered(at,h){
   if(!group.visible)return false;
   aim.set(at.x,0,at.z).addScaledVector(up,h).addScaledVector(dir,.025);
   ray.set(aim,dir);
   return ray.intersectObjects(screens,false).length>0||ray.intersectObjects(papers,false).some(opaque)
 }
 function target(test,bodies){
   const hits=test.intersectObjects(group.visible?[...bodies,...papers,...screens]:bodies,false);
   const first=hits.find(opaque);
   return first&&bodies.includes(first.object)?first:null
 }
 return {group,prepare,arrange,covered,target}
}
// 共用柳岸原畫不改檔。以四盞橋燈各自的屋脊、燈腹及石腳取代原先超出畫面的矩形深度。
function traceLanterns(inn){
 const {A,E,V,C,S}=Roads,H=Math.cos(E),axis=vec(S*H,V,C*H),right=vec(C,0,-S),up=vec(-S*V,H,-C*V);
 const lamps=[
  [-1,8, 491,336, 495,341,506,346,512,346,507,355,501,359,502,369,506,371,507,396,496,406,476,402,476,376,480,374,480,358,472,355,470,351,477,351,488,342],
  [1,8, 638,368,641,374,651,378,658,378,654,386,648,391,648,403,651,406,652,426,644,440,624,435,624,407,627,405,627,391,619,389,617,385,625,384,635,373],
  [-1,18,365,497,369,503,380,506,386,506,382,515,376,520,376,533,380,536,379,561,370,577,350,573,350,543,355,538,355,521,346,518,344,514,354,512,362,503],
  [1,18,509,530,513,535,523,539,529,539,526,545,519,551,519,565,523,568,523,592,514,609,493,605,493,576,497,569,497,553,489,550,487,546,497,544,506,535]
 ];
 inn.traverse(part=>{
   if(!part.isMesh||part.material.colorWrite!==false)return;
   const origin=part.position,pair=lamps.find(([sign,z])=>Math.abs(origin.x-sign*2.21)<.001&&origin.z===z);
   if(!pair)return;
   const poly=[],xyz=[];
   for(let j=2;j<pair.length;j+=2){
     const u=pair[j],v=pair[j+1];
     poly.push(new T.Vector2(u,v));
     const p=vec(0,1.45,9.95).sub(origin).addScaledVector(right,(u-543)*32/1086).addScaledVector(up,(407.25-v)*32/1086);
     p.addScaledVector(axis,.23-p.dot(axis));xyz.push(p.x,p.y,p.z)
   }
   part.geometry.dispose();part.geometry=new T.BufferGeometry();
   part.geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
   part.geometry.setIndex(T.ShapeUtils.triangulateShape(poly,[]).flat())
 })
}
