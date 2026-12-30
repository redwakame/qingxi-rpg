// node --test support.test.cjs
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const THREE=require('./three.min.js')

// Keep the real scene builders, batching, materials and triangles. Only the
// texture painters need browser APIs. Preserve their seeded random sequences.
const gradient=()=>({addColorStop(){}})
const pixels=(w,h)=>({data:new Uint8ClampedArray(4*w*h)})
const document={createElement(tag){
  assert.equal(tag,'canvas')
  return {getContext(){
    return new Proxy({canvas:this,createLinearGradient:gradient,createRadialGradient:gradient,
      createImageData:pixels,getImageData:(x,y,w,h)=>pixels(w,h)
    },{get:(obj,key)=>obj[key]??(()=>{})})
  }}
}}
const source=['scale','geometry','nav','inn','bridge','changfeng']
  .map(file=>readFileSync(join(__dirname,file+'.js'),'utf8')).join('\n')
const {Nav,supportY,createInn,createBridge,createHero,inks,cels}=
  new Function('THREE','document','Path2D',source+'\nreturn {Nav,supportY,createInn,createBridge,createHero,inks,cels}')(THREE,document,class Path2D{arc(){}})
const scene=new THREE.Scene()
createInn(scene)
createBridge(scene)
scene.updateMatrixWorld(true)
const bridge=scene.getObjectByName('柳岸石橋'), stairs=scene.getObjectByName('樓梯')
const floors=[scene.getObjectByName('大堂'),scene.getObjectByName('樓廊')]
const ray=new THREE.Raycaster()
ray.ray.direction.set(0,-1,0)

// Start just above the navigation plane to exclude the ceiling, upper storey
// and furniture. The expected contact comes from the first actual triangle.
function check(x,z,f=0){
  ray.ray.origin.set(x,Nav.height(x,z,f)+.24,z)
  const surfaces=z>0?[bridge]:x>=4&&z<-2?[stairs]:[stairs,floors[f]]
  const [hit]=ray.intersectObjects(surfaces)
  const where='('+[x,z,f].join(', ')+')'
  assert.ok(hit,'missing floor at '+where)
  const y=supportY(x,z,f)
  assert.ok(Math.abs(y-hit.point.y)<.000002,
    where+': supportY='+y+', mesh='+hit.point.y+' ('+hit.object.parent.name+')')
}

test('all thirty bridge panels, both ends and banks',()=>{
  for(const x of [-1.72,0,1.72]){
    for(let i=0;i<30;i++){
      for(const u of [0,.5])check(x,8+(i+u)/3)
    }
    for(const z of [7.999,8.001,17.999,18,18.001])check(x,z)
  }
  for(const z of [7.719,18.281])for(const x of [-5,-3,3,5])check(x,z)
})

test('each tread and both sides of the timber and brass edges',()=>{
  for(const x of [4.28,5,5.72]){
    for(let i=0;i<20;i++){
      for(const dz of [-.15,.013,.015,.02,.027,.028])check(x,-2-.3*i+dz)
    }
    for(const z of [-7.999,-8,-8.001,-8.3])check(x,z,+(z<=-8))
  }
})

test('all four rugs, adjacent floorboards and the same positions on the other storey',()=>{
  for(const [x,z,w,d,f] of [[0,-2.08,2.11,3.87,0],[0,-6.919,7.33,1.48,1],
                              [-3.3,-2.35,1.93,3.27,1],[2.827,-2.35,1.93,3.27,1]]){
    check(x,z,f)
    for(const s of [-1,1])for(const delta of [-.001,.001]){
      check(x+s*(w/2+delta),z,f)
      check(x,z+s*(d/2+delta),f)
    }
  }
  check(0,-6.919,0)
  check(2.827,-2.35,0)
  check(.6,-2.08,1)
})

for(const {sheet} of Object.values(cels).flat())inks[sheet]=new THREE.Texture(sheet==='runB'?{width:1024,height:1536}:{width:1536,height:1024})
inks.sabre=new THREE.Texture({width:2172,height:724})

test('the supporting boot can cross the top landing before the body',()=>{
  // The offset comes from the selected cel, in camera-right coordinates.
  const hero=createHero(), az=.41
  for(const f of [0,1]){
    const z=f?-8.001:-7.999
    const off=hero.display(az,.578,f?-.8:.8,2,0,1,false)
    const sx=5+Math.cos(az)*off, sz=z-Math.sin(az)*off
    assert.ok(f?sz>-8:sz<-8,'expected the boot to straddle the landing')
    check(sx,sz,+(sz<=-8))
    assert.equal(supportY(sx,sz,f),supportY(sx,sz,+(sz<=-8)))
  }
})
