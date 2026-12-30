const {Atlas,Roads,Sites,STORIES,Patrols,FOLK,Trails,rememberStories}=require('./read.cjs'),fs=require('fs');
const data=require('./checked.json'), notes={...require('./east.json'),...require('./north.json'),...require('./west.json'),...Trails.notes};
const first=Atlas.forCh(1).reduce((s,m)=>s+m.area,0);
const ledger=[['章','地圖編號','地名','地圖版本','路線與地標','區域','可通往','主線步驟','百家燈與支線步驟','街坊','可遇敵','行走面積','本章相對第一章','測試路徑數']];
const chains=[['章','任務','名稱','步驟','出發地','轉場順序','目標所在地圖','地點','目標','提示','驗證']];
const write=(name,a)=>fs.writeFileSync(__dirname+'/results/'+name+'.csv','\ufeff'+a.map(r=>r.map(s=>'"'+String(s).replaceAll('"','""')+'"').join(',')).join('\r\n'));
rememberStories({},[]);
let crossings=0,count=0,total=0,errors=[];
for(let m of Atlas.list){
 const qs=STORIES.filter(q=>q.ch===m.ch).flatMap(q=>q.steps.map((s,j)=>({s,j,q}))).filter(({s,q})=>Atlas.locate(q.ch,s.at)===m);
 const rel=Atlas.forCh(m.ch).reduce((s,m)=>s+m.area,0)/first;
 if(rel>1.4)errors.push('面積上限 '+m.ch);
 const steps=main=>qs.filter(({q})=>(q.kind==='主線')===main).map(({s,j,q})=>q.name+' 第'+(j+1)+'步 '+s.target).join('、')||'—';
 ledger.push([m.ch,m.id,m.name,Trails.newScenes.includes(m)?'新增':'原圖調整',notes[m.id].note,({'安':'安全區','野':'野外','祕':'祕境'})[m.kind],m.links.map(e=>Atlas.charts[e.to].name).join('、'),steps(true),steps(false),FOLK.filter(f=>f.ch===m.ch&&Atlas.locate(f.ch,f.at)===m).map(f=>f.name).join('、')||'—',m.enemies.map(e=>e.name).join('、')||'—',m.area.toFixed(2),(rel*100).toFixed(2)+'%',data.find(d=>d.id===m.id).trips])
}
for(let q of STORIES){
 let m=Atlas.charts[q.ch+'a'],p=Sites.position(m,q.ch===1?[0,4.75]:m.lines[0][1]);
 const step=dest=>{const n=Roads.network(m),a=n.path(p,dest);
   if(!a)throw Error('no path '+m.id);
   for(let end of a){const start=p,parts=Math.max(1,Math.ceil(Roads.dist(p,end)/.04));for(let j=1;j<=parts;j++){
      const k=Roads.lerp(start,end,j/parts);p=n.step(p,k.x-p.x,k.z-p.z);total++;
      if(Roads.dist(p,k)>.012||!n.valid(p.x,p.z,p.f))throw Error('step '+q.id)
   }}if(Roads.dist(p,dest)>.02||p.f!==dest.f)throw Error('end '+m.id);p=dest
 };
 q.steps.forEach((s,j)=>{
   const name=m.name,goal=Atlas.locate(q.ch,s.at);let sequence=[];
   for(const l of Atlas.via(m.id,goal.id)){
      step(Sites.position(m,l.p));m=Atlas.charts[l.to];sequence.push(m.name);p=Sites.position(m,l.dest);crossings++;
   }
   step(Sites.spot(m,s.at,s.target));count++;
   chains.push([q.ch,q.kind,q.name,j+1,name,sequence.join(' → ')||'同圖',m.name,s.at,s.target,s.text,'連通'])
 })
}
console.log({crossings,count,total,errors});if(errors.length)process.exit(1)
write('Qingxi-Maps-53',ledger);write('Qingxi-Story-324',chains);
