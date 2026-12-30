'use strict';
const Walk=(()=>{
 const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const add=(a,b,k)=>[a[0]+b[0]*k,a[1]+b[1]*k];
 function advance(actor,amount) {
  let travel=0;
  while(actor.path.length&&amount>0) {
   const goal=actor.path[0],d=dist(actor.p,goal),step=Math.min(d,amount);
   if(d>1e-7)actor.facing=[(goal[0]-actor.p[0])/d,(goal[1]-actor.p[1])/d];
   actor.p=step===d?actor.path.shift():add(actor.p,actor.facing,step);
   amount-=step;travel+=step;
  }
  return travel;
 }
 function simulation(){
  const nav=Plan.floors.map(f=>Streets.build(f)),S=Plan.stops;
  const player={p:S.front.p.slice(),floor:0,path:[],facing:[0,-1],metres:0};
  const crowd=Plan.people.map(([name,...points],i)=>({
    name,p:points[0],home:points,path:[],index:0,dir:1,wait:i*.24,
    facing:[0,1],speed:1.1+.13*(i%3),aside:false}));
  let queue=[],notify=null,stairs=null,done=false;
  function next(){
    if(!queue.length)return;
    const q=queue[0];
    if(q.floor!==player.floor){
     const target=S[Plan.change[player.floor]];
     if(dist(player.p,target.p)<.001){
       const other=S[Plan.change[1-player.floor]];
       stairs={start:target.p,end:other.p,d:0,length:Math.hypot(dist(target.p,other.p),3.1)};
       return;
     }
     queue.unshift(target);
    }
    const end=queue[0].p;
    if(dist(player.p,end)<1e-6)return;
    player.path=nav[player.floor].route(player.p,end);
    if(!player.path.length)throw Error('無法抵達 '+end);
  }
  function go(stops,fn){
   player.path=[];queue=stops.slice();notify=fn;done=false;
   if(!stairs)next();
  }
  function stop(){queue=[];player.path=[];notify=null}
  function move(seconds,pace,direction){
   if(stairs){
    const a=stairs;
    a.d=Math.min(a.length,a.d+pace*seconds);
    player.p=[a.start[0],a.start[1]+(a.end[1]-a.start[1])*a.d/a.length];
    if(a.d>=a.length){
     player.metres+=a.length;player.floor=1-player.floor;
     player.p=a.end;stairs=null;next();
    }
   }else if(direction){
    stop();
    const [dx,dy]=direction,r=Math.hypot(dx,dy)||1;
    player.facing=[dx/r,dy/r];
    const to=nav[player.floor].walk(player.p,pace*seconds*dx/r,pace*seconds*dy/r);
    player.metres+=dist(player.p,to);player.p=to;
   }else if(queue.length){
    player.metres+=advance(player,seconds*pace);
    if(!player.path.length){
     const step=queue.shift();done=!queue.length;
     notify?.(step,done);next();
    }
   }
  }
  function pedestrians(dt,visible){
   const street=visible&&!player.floor&&!stairs;
   const manual=street&&!player.path.length&&!queue.length&&pedestrians.last&&dist(player.p,pedestrians.last)>1e-6;
   pedestrians.last=street?player.p:null;
   // Reserve the approaching traveller's actual polyline, not a point at
   // their shoulder. At corners a tangent alone can pick the wrong pavement.
   function clearance(p,a){
    let best=dist(p,a.p),remaining=a===player?4:2;
    let q=a.p;
    const path=a===player&&manual?[add(q,a.facing,remaining)]:a.path;
    for(const r of path){
      const x=r[0]-q[0],y=r[1]-q[1],d=Math.hypot(x,y);
      if(!d)continue;
      const t=Math.max(0,Math.min(1,remaining/d,((p[0]-q[0])*x+(p[1]-q[1])*y)/(d*d)));
      best=Math.min(best,Math.hypot(p[0]-q[0]-x*t,p[1]-q[1]-y*t));
      remaining-=d;
      if(remaining<=0)break;
      q=r;
    }
    return best;
   }
   function room(n,q){
    return !crowd.some(b=>b!==n&&dist(q,b.p)<.81);
   }
   function retreat(n,priority){
    // Try small steps first. Only choose a straight, unobstructed retreat
    // reachable without crossing another person or the kerb.
    let best=null,score=clearance(n.p,priority);
    for(let ring=1;ring<=12;ring++){
      for(let j=0;j<24;j++){
        const angle=Math.PI*j/12;
        const q=add(n.p,[Math.cos(angle),Math.sin(angle)],.16*ring);
        const d=clearance(q,priority);
        if(d<=score||!room(n,q)||!nav[0].clear(n.p,q))continue;
        if(priority!==player&&street&&clearance(q,player)<.94)continue;
        score=d;best=q;
      }
      if(score>=.89)break;
    }
    return best;
   }
   for(const [index,n] of crowd.entries()){
    n.wait=Math.max(0,n.wait-dt);
    const near=street&&dist(n.p,player.p)<4;
    // Right of way is deterministic even if two patrols meet head-on.
    // A travelling resident takes precedence over a stationary bystander.
    const passing=crowd.find((b,i)=>b!==n&&b.home.length>1&&!b.aside&&b.path.length&&
      (n.home.length===1||i<index)&&dist(b.p,n.p)<2.1&&clearance(n.p,b)<.87);
    const priority=near&&clearance(n.p,player)<.845?player:passing;
    let speed=n.speed;
    if(priority){
      if(!n.aside||!n.path.length||clearance(n.path[0],priority)<.845){
        const q=retreat(n,priority);
        n.path=q?[q]:[];
      }
      if(!n.aside)n.yieldFrom=n.p;
      n.guest=priority===player?-1:crowd.indexOf(priority);
      n.aside=true;n.wait=.4;
      speed=priority===player?2.6:1.65;
    }else{
      if(n.wait>0)continue;
      if(n.aside){
        // Do not step back into a slower traveller's reserved lane.
        const guest=n.guest===-1?(street?player:null):crowd[n.guest];
        if((guest&&clearance(n.yieldFrom,guest)<.94)||(near&&dist(n.p,player.p)<1.5))continue;
        n.path=nav[0].route(n.p,n.home[n.index]);n.aside=false;
      }
      if(!n.path.length){
        if(n.home.length===1)continue;
        if(!n.home[n.index+n.dir])n.dir=-n.dir;
        n.index+=n.dir;n.path=nav[0].route(n.p,n.home[n.index]);
      }
    }
    if(!n.path.length)continue;
    const q=n.path[0],d=dist(n.p,q),step=Math.min(speed*dt,d);
    const next=step===d?q:add(n.p,[(q[0]-n.p[0])/d,(q[1]-n.p[1])/d],step);
    if(!room(n,next))continue;
    advance(n,step);
    if(!n.path.length&&!n.aside)n.wait=.8;
   }
  }
  function reset(){stop();stairs=null;done=false;pedestrians.last=null}
  return {nav,player,crowd,go,stop,reset,move,pedestrians,get onStairs(){return !!stairs},get target(){return queue[0]},get done(){return done}};
 }
 return {simulation,dist};
})();
if(typeof module!=='undefined')module.exports=Walk;
