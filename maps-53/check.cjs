const {Atlas,Roads,Sites,STORIES,Patrols,FOLK,Trails,rememberStories,QArena,QEncounter}=require('./read.cjs'),fs=require('fs');
let total=0,steps=0,gate=0,tests=[],failures=0,extras=0;
const report=(...args)=>{if(failures++<35)console.log('FAIL',...args)};
const fixed=[];
rememberStories({},[]);
for (const q of STORIES) for(const s of q.steps){
 let m=Atlas.locate(q.ch,s.at);
 if(!m||!m.places[s.at])report(q.id,s.at);
 else if(['fight','boss'].includes(s.action)&&!m.enemies.some(e=>e.name===s.target))report(q.id,s.at,s.target);
}
for (let m of Atlas.list){
 let n=Roads.network(m),valid=p=>n.valid(p.x,p.z,p.f),beg=total,st=steps;
 const way=m.links.map(l=>n.from(l.p)),markers=Object.entries(m.places).map(([k,v])=>[k,n.from(v)]);
 for(const l of m.links){
   let back=Atlas.charts[l.to].links.find(x=>x.to===m.id);gate++;
   if(!back||String(back.p)!==String(l.dest)||!valid(n.from(l.p)))report('出口',m.id,l);
 }
 const qs=STORIES.filter(q=>q.ch===m.ch).flatMap(q=>q.steps).filter(s=>Atlas.locate(m.ch,s.at)===m);
 const people=FOLK.filter(f=>f.ch===m.ch&&Atlas.locate(m.ch,f.at)===m);
 for(let f of [...people,...qs]){
  let name=f.name||f.target,pt=Sites.spot(m,f.at,name),raw=Sites.stops[m.id]?.[f.at]?.[name]||Sites.posts[m.id]?.[name];
  if(raw&&!valid(n.from(raw)))report('修正站位',m.id,name,raw);
  if(f.name&&['往返','短走'].includes(f.movement)&&Patrols.beats[f.name]){
   let tour=Patrols.plan(m,f);if(!tour)report('巡線',m.id,f.name);
   else for(let i=0;i<=50;i++){let p=Roads.lerp(tour.home,tour.dest,i/50);if(!valid(p))report('巡線出界',m.id,f.name)}
  }
  markers.push([name,pt])
 }
 const active=Sites.stash(m);
 for(let obj of active){markers.push([obj.title,obj.at]);if(obj.path)markers.push([obj.title+'路線',obj.path])}
 if(m.id!=='1a')for(let coord of Sites.lots[m.id].filter(Boolean))if(!valid(n.from(coord)))report('固定',m.id,coord);
 for(const [key,title,x,y] of (m.landmarks||[])){
    const pt=n.from([x,y]);if(!valid(pt))report('地標',m.id,title);markers.push([title,pt])
 }
 for(const p of n.points||[])markers.push(['路點',p]);
 if(!fs.existsSync('art/'+m.id+'.webp')&&m.id!=='1a')report(m.id,'art');
 if(!Atlas.via(m.ch+'a',m.id))report('無法從章首到達',m.id);
 if(m.enemies.length)for(const e of m.enemies){
   let info=QEncounter.make(m,e,false,[50,50],20);
   if(!QArena.backdrop(m.id,info.background,[50,50]).includes('data-area="'+m.id+'"'))report('場景',m.id);
   for(let f of [info,...info.adds])if(!fs.existsSync(f.art))report(m.id,f.art);
 }
 function walk(a,b,label){
  let path=n.path(a,b);total++;
  if(!path){report(m.id,label,n.to?.(a),n.to?.(b));return}
  let p=a;
  for(const dest of path){
   let from=p,count=Math.max(1,Math.ceil(Roads.dist(from,dest)/.06));
   for(let k=1;k<=count;k++){
     const q=Roads.lerp(from,dest,k/count);p=n.step(p,q.x-p.x,q.z-p.z);steps++;
     if(!valid(p)||Roads.dist(p,q)>.012){report('步進',m.id,label,from,dest);return}
   }
  }
  if(Roads.dist(p,b)>.012||p.f!==b.f)report('終點',m.id,label)
 }
 for(let a of way)for(let b of way)walk(a,b,'路口');
 for(const [label,p] of markers){walk(way[0],p,label);walk(p,way[0],label)}
 for(const a of active)for(const b of active)if(a.key<b.key&&a.at.f===b.at.f&&Roads.dist(a.at,b.at)<1.28)fixed.push([m.id,a.title,b.title,+Roads.dist(a.at,b.at).toFixed(2)]);
 tests.push({id:m.id,name:m.name,ch:m.ch,area:+m.area.toFixed(2),links:way.length,quests:qs.length,residents:people.length,items:active.length-way.length,trips:total-beg,steps:steps-st})
}
console.log({failures,steps,total,gate,fixed,chapters:Atlas.chapter.slice(1).map((v,i)=>Math.round(Atlas.forCh(i+1).reduce((s,m)=>s+m.area,0)))});
fs.writeFileSync('../checked.json',JSON.stringify(tests,null,1));if(failures)process.exit(1);
