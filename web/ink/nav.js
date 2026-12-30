// 公尺制。樓梯以一樓座標行走，跨過最上階才換到二樓。
const Nav=(()=>{
  const R=SCALE.radius, EPS=1e-9
  const X=SCALE.stairX, bottom=SCALE.stairZ, top=bottom-SCALE.stairLen
  const left=X-1, right=X+1, bridge=SCALE.bridgeHalf
  const foot={x:X,z:bottom,f:0}, landing={x:X,z:top,f:1}
  const point=({x,z,f})=>({x,z,f})
  const same=(a,b)=>a.x===b.x && a.z===b.z && a.f===b.f
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
  const onStairs=(x,z)=>x>=left && x<=right && z>top && z<bottom
  const surface=p=>p.f===0 && onStairs(p.x,p.z) ? 2 : p.f
  const inGate=x=>x>=left+R-EPS && x<=right-R+EPS

  // [西、東、北、南]。梯頂平台下方為實牆，樓上從北面通行。
  const obstacles=[
    [
      [-9,-bridge,8,18],[bridge,9,8,18],
      [7.43,9,18,19.29],[7.52,9,6.92,8], // 兩岸伸進石街的鳶尾花圃
      [-9,-6.9,-10,0],[6.9,9,-10,0],
      [-7,-1.2,-.1,.1],[1.2,7,-.1,.1],
      [-2.65,-1.9,0,.75],[1.9,2.65,0,.75],
      [left,left,top,bottom],[right,right,top,bottom],[left,7,-10,top],
      [-5.35,-2.65,-4.35,-1.65],[1.25,3.65,-6.25,-3.85],
      [-3.85,-1.45,-7.25,-4.85],[-6.8,-2,-9.9,-7.55],[1.7,3.6,-9.9,-8.6]
    ],
    [
      [-7,-3.8,-5.07,-4.93],[-2.2,2.2,-5.07,-4.93],[3.8,4,-5.07,-4.93],
      [-.07,.07,-5,0],[3.88,4.02,-5,0],
      [3.95,left,top,-5],[right,7,top,0],[left,right,bottom,0],
      [-6.8,-4.8,-9.9,-9],[-6.8,-4.95,-3.25,-.35],
      [-1.6,-.2,-3.8,-1.75],[.2,1.72,-3.25,-.35]
    ]
  ]
  function valid(x,z,f){
    if(!Number.isFinite(x) || !Number.isFinite(z) || (f!==0 && f!==1)) return false
    if(onStairs(x,z)) return f===0 && inGate(x)
    if(z < -9.9+R-EPS || z > (f ? -.1 : 24)-R+EPS || Math.abs(x) > (f ? 6.9 : 8.5)-R+EPS) return false
    for(const [l,r,n,s] of obstacles[f]){
      if(Math.max(l-x,0,x-r)**2 + Math.max(n-z,0,z-s)**2 < (R-EPS)**2) return false
    }
    return true
  }
  function height(x,z,f){
    if(f===1) return SCALE.storey
    if(onStairs(x,z)) return SCALE.storey*(bottom-z)/SCALE.stairLen
    return bridgeY(z)
  }
  function zone({x,z,f}){
    if(f===1 && z>-5) return x>0 ? '東客房' : '西客房'
    return z<=0 ? '周家客棧' : '柳岸石橋'
  }

  // 兩端均已通過 valid。若線段未穿過矩形，最短距離必在端點或矩形角上取得。
  // 直接測整段掃過的圓盤，避免斜行或長距離拉直路徑時削過牆角。
  function clear(a,b,f){
    const dx=b.x-a.x, dz=b.z-a.z, len2=dx*dx+dz*dz, rad=R-EPS
    const xmin=Math.min(a.x,b.x), xmax=Math.max(a.x,b.x)
    const zmin=Math.min(a.z,b.z), zmax=Math.max(a.z,b.z)
    function nearCorner(x,z){
      const u=x-a.x, v=z-a.z, along=u*dx+v*dz
      return along>0 && along<len2 && (u*dz-v*dx)**2 < rad*rad*len2
    }
    for(const [l,r,n,s] of obstacles[f]){
      if(xmax<=l-rad || xmin>=r+rad || zmax<=n-rad || zmin>=s+rad) continue
      if(xmax>=l && xmin<=r && zmax>=n && zmin<=s &&
         Math.abs((l+r-2*a.x)*dz-(n+s-2*a.z)*dx) <= Math.abs(dz)*(r-l)+Math.abs(dx)*(s-n)) return false
      if(nearCorner(l,n) || nearCorner(l,s) || nearCorner(r,n) || nearCorner(r,s)) return false
    }
    return true
  }
  function move(p,dx,dz){
    const x=p.x+dx
    let z=p.z+dz
    if(Math.abs(z-top)<EPS) z=top
    if(Math.abs(z-bottom)<EPS) z=bottom
    const src=surface(p)
    const f=onStairs(x,z) ? 0 : src===2 ? +(z<=top) : src
    if(!valid(x,z,f)) return null
    const q={x,z,f}, dst=surface(q)
    if(src===dst) return src===2 || clear(p,q,f) ? q : null
    // 進出樓梯只可通過兩端的開口。後牆、側欄和樓上缺口均不可穿越。
    const floor=src===2 ? dst : src, edge=floor ? top : bottom
    const t=(edge-p.z)/(z-p.z)
    if(!(t>=0 && t<=1)) return null
    const gate={x:p.x+t*dx,z:edge,f:floor}
    return inGate(gate.x) && clear(src===2 ? q : p,gate,floor) ? q : null
  }
  function step(p,dx,dz){
    const direct=move(p,dx,dz)
    if(direct) return direct
    if(dx && dz){
      // 鏡頭斜看橋面與樓梯。沿欄前進時保留步長，迎面撞牆時只保留側向分量。
      const ax=Math.abs(dx), az=Math.abs(dz), stride=Math.hypot(dx,dz)
      if(ax!==az){
        const along=ax>az ? move(p,Math.sign(dx)*stride,0) : move(p,0,Math.sign(dz)*stride)
        if(along) return along
      }
      const slide=ax>=az ? move(p,dx,0)||move(p,0,dz) : move(p,0,dz)||move(p,dx,0)
      if(slide) return slide
    }
    return point(p)
  }

  // 每層快取一次障礙物外角的可視圖，只需動態連接起點、終點。
  const graphs=[]
  function buildGraph(f){
    const nodes=[], edges=[], pad=R+.09
    for(const [l,r,n,s] of obstacles[f]){
      for(const x of [l-pad,r+pad]) for(const z of [n-pad,s+pad]){
        const p={x,z,f}
        if(valid(x,z,f) && surface(p)===f && !nodes.some(q=>same(p,q))) nodes.push(p)
      }
    }
    for(let i=0;i<nodes.length;i++){
      edges.push([])
      for(let j=0;j<i;j++){
        if(clear(nodes[i],nodes[j],f)){
          const d=distance(nodes[i],nodes[j])
          edges[i].push([j,d])
          edges[j].push([i,d])
        }
      }
    }
    return {nodes,edges}
  }
  function planePath(a,b){
    if(same(a,b)) return []
    const f=a.f
    if(clear(a,b,f)) return [point(b)]
    const {nodes,edges}=graphs[f] ||= buildGraph(f)
    const cost=nodes.map(p=>clear(a,p,f) ? distance(a,p) : Infinity)
    const h=nodes.map(p=>distance(p,b)), prev=[], closed=[]
    // A*。最後一段可直接抵達時，直線估價就是實際成本。
    for(;;){
      let i=-1, best=Infinity
      for(let j=0;j<nodes.length;j++){
        if(!closed[j] && cost[j]+h[j]<best){
          i=j
          best=cost[j]+h[j]
        }
      }
      if(i<0) return null
      if(clear(nodes[i],b,f)){
        const result=[point(b)]
        for(;i!==undefined;i=prev[i]) result.push(point(nodes[i]))
        return result.reverse()
      }
      closed[i]=true
      for(const [j,d] of edges[i]){
        if(cost[i]+d<cost[j]){
          cost[j]=cost[i]+d
          prev[j]=i
        }
      }
    }
  }
  function path(start,target){
    if(!start || !target || !valid(start.x,start.z,start.f) || !valid(target.x,target.z,target.f)) return null
    if(same(start,target)) return []
    const src=surface(start), dst=surface(target)
    if(src===dst) return src===2 ? [point(target)] : planePath(start,target)
    const gates=[foot,landing]
    const route=src===2 ? [] : planePath(start,gates[src])
    const tail=dst===2 ? [] : planePath(gates[dst],target)
    if(!route || !tail) return null
    return [...route,point(dst===2 ? target : gates[dst]),...tail]
  }
  return {valid,height,path,step,zone}
})()
