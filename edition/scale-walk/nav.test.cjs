// node --test nav.test.cjs
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const {join}=require('node:path')
const source=['scale.js','nav.js'].map(file=>readFileSync(join(__dirname,file),'utf8')).join('\n')
const {Nav,SCALE,itinerary}=new Function(source+'\nreturn {Nav,SCALE,itinerary}')()
const pos=(x,z,f=0)=>({x,z,f})
const valid=({x,z,f})=>Nav.valid(x,z,f)
const height=({x,z,f})=>Nav.height(x,z,f)
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} ≠ ${b}`)
const stops=itinerary.map(coords=>pos(...coords))

// Drive each segment exactly as the player would, without teleporting to waypoints.
function walk(from,to,stride=.047){
  const points=Nav.path(from,to)
  assert.ok(points,`no route from ${JSON.stringify(from)} to ${JSON.stringify(to)}`)
  let here=from
  const trail=[here]
  for(const waypoint of points){
    assert.ok(valid(waypoint))
    const len=Math.hypot(waypoint.x-here.x,waypoint.z-here.z)
    assert.ok(len>0)
    const n=Math.ceil(len/stride)
    for(let i=n;i>0;i--){
      const dx=(waypoint.x-here.x)/i, dz=(waypoint.z-here.z)/i
      const next=Nav.step(here,dx,dz)
      assert.notEqual(next,here)
      assert.ok(valid(next))
      near(next.x,here.x+dx)
      near(next.z,here.z+dz)
      assert.ok(Math.abs(height(next)-height(here))<=stride*.57+1e-8)
      if(next.f!==here.f){
        assert.ok(Math.abs(next.z+8)<=stride+1e-8 && Math.abs(next.x-5)<=.72+1e-8)
      }
      trail.push(next)
      here=next
    }
    assert.equal(here.f,waypoint.f)
  }
  near(here.x,to.x)
  near(here.z,to.z)
  assert.equal(here.f,to.f)
  return trail
}

test('the itinerary works in both directions',()=>{
  for(let i=1;i<stops.length;i++){
    walk(stops[i-1],stops[i])
    walk(stops[i],stops[i-1],.05)
  }
  assert.equal(Nav.zone(stops[1]),'柳岸石橋')
  assert.equal(Nav.zone(stops[3]),'周家客棧')
  assert.equal(Nav.zone(stops[6]),'東客房')
  assert.equal(Nav.zone(stops[7]),'西客房')
  assert.equal(height(stops[1]),1.2)
  assert.equal(height(stops[3]),0)
  assert.equal(height(stops[6]),3.4)
})

test('both guest rooms connect to the opposite bank through stairs and doors',()=>{
  for(const side of [-1,1]){
    const bank=pos(-side*8,22), room=pos(side*3,-2,1)
    for(const trail of [walk(bank,room),walk(room,bank)]){
      for(const [z,f,x,r] of [[13,0,0,1.72],[0,0,0,.92],[-5,0,5,.72],[-5,1,3*side,.52]]){
        assert.ok(trail.some(p=>Math.abs(p.z-z)<.03 && p.f===f && Math.abs(p.x-x)<=r+1e-8))
      }
      assert.equal(trail.filter((p,i)=>i && p.f!==trail[i-1].f).length,1)
    }
  }
})

test('the landing is solid and the rear hall connects to the corridor via stairs',()=>{
  const rear=pos(1,-8.6), landing=pos(1,-8.6,1), mid=pos(5,-5)
  assert.ok(!valid(pos(5,-8.6)) && valid(pos(5,-8.6,1)))
  walk(pos(6.4,-7.72),pos(5,-8.6,1))
  assert.equal(height(rear),0)
  near(height(mid),1.7)
  assert.equal(height(landing),3.4)
  for(let i=0;i<=20;i++) near(height(pos(5,-2-i*.3,+(i===20))),i*.17)
  assert.ok(walk(rear,landing).some(p=>p.z>=-2))
  assert.ok(walk(landing,rear).some(p=>p.z>=-2))
  for(const p of [landing,rear,pos(4.3,-7.98),pos(5.71,-2.01)]){
    walk(mid,p)
    walk(p,mid)
  }
  assert.equal(Nav.step(pos(5,-8,1),0,.01).f,0)
  assert.equal(Nav.step(pos(5,-7.99),0,-.01).f,1)
})

test('blocked clicks, radius, precision at jambs, rooms and furnishings',()=>{
  for(const p of [
    pos(1.721,15),pos(-2,8),pos(0,23.73),pos(-8.23,5),pos(.921,0),
    pos(-2.25,.55),pos(2.25,.55),pos(4.27,-3),pos(5,-8),pos(5,-7,1),pos(5,-1,1),
    pos(2.47,-5,1),pos(-3.53,-5,1),pos(0,-2,1),pos(3.61,-2,1),
    pos(-4,-3),pos(2,-4),pos(-2,-7),pos(-4,-8),pos(2,-9),
    pos(-5,-9,1),pos(-6,-1,1),pos(-1,-2,1),pos(1,-2,1),
    pos(NaN,8),pos(0,Infinity),pos(0,1,2)
  ]){
    assert.equal(valid(p),false,JSON.stringify(p))
    assert.equal(Nav.path(stops[0],p),null)
    assert.equal(Nav.path(p,stops[0]),null)
  }
  for(const p of [pos(.92,0),pos(1.72,12),pos(-3.52,-5,1),pos(2.48,-5,1),pos(5,-8,1)]){
    assert.ok(valid(p))
    assert.deepEqual(Nav.path(p,p),[])
  }
})

test('a grazing segment cannot cut a rounded corner even between valid endpoints',()=>{
  // Tangent to the south-west corner of the eastern pot, displaced 0.5 mm inwards.
  const d=(SCALE.radius-.0005)/Math.SQRT2
  const a=pos(1.9-d-.017,.75+d-.017), b=pos(a.x+.034,a.z+.034)
  assert.ok(valid(a) && valid(b))
  assert.notDeepEqual(Nav.step(a,.034,.034),b)
  assert.ok(Nav.path(a,b).length>1)
  walk(a,b)
  const rail=Object.freeze(pos(1.72,12))
  assert.deepEqual(Nav.step(rail,.04,0),rail)
  assert.deepEqual(Nav.step(rail,.03,.03),pos(1.72,12.03))
  assert.deepEqual(Nav.step(pos(6.4,-7.72),0,-.04),pos(6.4,-7.72))
})

test('walking and running along a rail keep the same pace as open ground',()=>{
  // W and S follow the camera. Both reach a side rail before the far end.
  for(const pace of [SCALE.walk,SCALE.run]) for(const dir of [-1,1]){
    const stride=pace/125, dx=dir*Math.sin(.41)*stride, dz=dir*Math.cos(.41)*stride
    for(const [start,endZ,endFloor] of [
      dir<0 ? [pos(0,21),7,0] : [pos(0,7),19,0],
      dir<0 ? [pos(5,-1.15),-8.5,1] : [pos(5,-8.8,1),-1.5,0]
    ]){
      let p=start
      while((endZ-p.z)*dir>0){
        const q=Nav.step(p,dx,dz)
        assert.ok(valid(q))
        near(Math.hypot(q.x-p.x,q.z-p.z),stride)
        assert.ok((q.z-p.z)*dir>=Math.abs(dz)-1e-8)
        assert.ok(Math.abs(height(q)-height(p))<=stride*.57+1e-8)
        p=q
      }
      assert.equal(p.f,endFloor)
    }
  }
})

test('waypoints are deterministic, independent of previous calls and caller mutations',()=>{
  const first=Nav.path(stops[0],stops.at(-1))
  assert.deepEqual(first,Nav.path(stops[0],stops.at(-1)))
  const saved=structuredClone(first)
  first.forEach(p=>p.x=99)
  assert.deepEqual(Nav.path(stops[0],stops.at(-1)),saved)
  assert.deepEqual(Nav.path(stops[0],stops[3]),[stops[3]])
})

test('鳶尾花圃擋住腳步，垂枝下的石街維持雙向連通',()=>{
  assert.ok(!valid(pos(7.6,19.1))&&!valid(pos(7.65,7.35)))
  for(const z of [19,7]){
    walk(pos(6.9,z),pos(0,z))
    walk(pos(0,z),pos(6.9,z))
  }
})
