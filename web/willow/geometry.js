// Flatten rigid parts in the local space of their parent. Keep UV seams and shading.
const T=THREE, vec=(x,y,z)=>new T.Vector3(x,y,z), PI=Math.PI, TAU=PI*2;
function batch(parent){
 const groups=new Map(), inv=new T.Matrix4(), work=new T.Matrix4(), v=vec(), norm=new T.Matrix3(),rgb=new T.Color();
 parent.updateWorldMatrix(true,true);inv.copy(parent.matrixWorld).invert();
 const old=[];
 parent.traverse(m=>{
  if(!m.isMesh||m.isInstancedMesh||!m.visible||Array.isArray(m.material))return;
  const mat=m.material, geo=m.geometry;
  if(!mat.color||!geo.attributes.normal||mat.isShaderMaterial)return;
  const key=[mat.type,mat.map?.uuid,mat.side,mat.transparent,mat.opacity,mat.alphaTest,mat.depthWrite,mat.emissive?.getHex(),mat.emissiveIntensity,mat.roughness,mat.metalness,mat.flatShading,m.castShadow,m.receiveShadow,m.renderOrder,mat.polygonOffset,mat.blending].join('/');
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(m);
 });
 for(const meshes of groups.values()){
  if(meshes.length===1)continue;
  let vertices=0,count=0;
  for(const m of meshes){let n=m.geometry.attributes.position.count;vertices+=n;count+=m.geometry.index?.count||n}
  let p=new Float32Array(3*vertices),n=new Float32Array(p.length),c=new Float32Array(p.length),u=new Float32Array(2*vertices),i=new (vertices>65535?Uint32Array:Uint16Array)(count);
  let offset=0,at=0;
  for(const m of meshes){
   const g=m.geometry,a=g.attributes,d=a.position.count,idx=g.index;
   work.multiplyMatrices(inv,m.matrixWorld);norm.getNormalMatrix(work);
   for(let k=0;k<d;k++){
    let j=(offset+k)*3;
    v.fromBufferAttribute(a.position,k).applyMatrix4(work).toArray(p,j);
    v.fromBufferAttribute(a.normal,k).applyNormalMatrix(norm).toArray(n,j);
    rgb.copy(m.material.color);
    if(m.material.vertexColors&&a.color){rgb.r*=a.color.getX(k);rgb.g*=a.color.getY(k);rgb.b*=a.color.getZ(k)}
    rgb.toArray(c,j);
    if(a.uv){u[2*(offset+k)]=a.uv.getX(k);u[2*(offset+k)+1]=a.uv.getY(k)}
   }
   let swap=work.determinant()<0;
   for(let k=0;k<(idx?.count||d);k++){let a=swap?k+(k%3===1?1:k%3===2?-1:0):k;i[at++]=offset+(idx?idx.getX(a):a)}
   offset+=d;old.push(m);
  }
  const g=new T.BufferGeometry(), src=meshes[0];
  for(let [name,arr,size] of [['position',p,3],['normal',n,3],['color',c,3],['uv',u,2]])g.setAttribute(name,new T.BufferAttribute(arr,size));
  g.setIndex(new T.BufferAttribute(i,1));const mat=src.material.clone();mat.color.setHex(0xffffff);mat.vertexColors=true;
  const complete=new T.Mesh(g,mat);complete.castShadow=src.castShadow;complete.receiveShadow=src.receiveShadow;complete.renderOrder=src.renderOrder;parent.add(complete);
 }
 old.forEach(m=>m.removeFromParent());
 return parent;
}
