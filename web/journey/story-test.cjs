'use strict';
const fs=require('node:fs'), assert=require('node:assert/strict'),A=require('./atlas.js'),path=require('node:path');
global.window={};
require('./stories.js');
const {STORIES:Q,FOLK:F,rememberStories:apply}=window;
const mains=Q.filter(q=>q.kind==='主線'), side=Q.filter(q=>q.kind==='支線'), lamps=Q.filter(q=>q.kind==='百家燈');
assert.equal(new Set(Q.map(q=>q.id)).size,Q.length);
assert.deepEqual(mains.map(q=>q.id),Array.from({length:12},(_,i)=>'main'+(i+1)));
assert.equal(side.length,24);
assert.equal(lamps.length,100);
for(let n=1;n<=100;n++)assert(lamps.some(q=>q.id==='lamp'+n));
// Compare each source line, allowing just the explicitly reviewed edits.
const revisions = new Map(require('./journey-revisions.json'));
for(let {id,lines} of require('../../edition/sample/campaign/lamps.json'))assert.deepEqual(lamps.find(q=>q.id==='lamp'+(+id.slice(1))).steps.flatMap(s=>s.lines),lines.map(([name,t])=>[(+id.slice(1)===42&&name==='孩子')?'病舍的孩子':name,revisions.get(t)??t]));
const row=x=>x.map(a=>'"'+String(a).replaceAll('"','""')+'"').join(',');
function csv(file,rows){fs.writeFileSync(path.join(__dirname,'audit',file),'\uFEFF'+rows.map(row).join('\r\n')+'\r\n')}
const cast=new Map(), routes=[['章','類別','編號','名稱','序','可接主線進度','圖','地區','目標','互動','提示','句數','選項數']];
require('./alias.js');const alias=window.CAST_ALIAS;
function actor(ch,at,name,job,mode,task){
 if(!name||['旁白','狀紙','告示','信上的字','船上的字','楊老二的字','窗邊的聲音','水底的聲音'].includes(name))return;
 name=window.CAST_SCENE[ch]?.[name]||alias[name]||name;
 const key=ch+' '+name;
 if(!cast.has(key))cast.set(key,{at:new Set(),job:new Set(),mode:new Set(),task:new Set()});
 const r=cast.get(key);
 r.at.add(at);r.job.add(job);r.mode.add(mode);if(task)r.task.add(task);
}
function ok(lines,id){
 assert(lines.length,id);
 for(const items of lines)assert(items.length===2&&items.every(a=>typeof a==='string'&&a.trim()&&!a.includes('undefined')),id+JSON.stringify(items));
}
const stats={},chapters=[['章','主線步驟','支線','百家燈','閒談','初始對話句數','首場劇情戰鬥']];
for(const q of Q){
 const tally=stats[q.kind]??={all:0,field:0};
 let previous=A.forCh(q.ch)[0].id;
 assert(q.steps.length&&q.name);
 assert((q.minMain||0)<=mains[q.ch-1].steps.length);
 for(const [i,s] of q.steps.entries()){
  const m=A.locate(q.ch,s.at);assert(m?.places[s.at],q.id+':'+s.at);
  assert(A.via(previous,m.id));previous=m.id;
  tally.all++;if(m.enemies.length)tally.field++;
  assert(s.text&&s.target&&['talk','find','fight','boss'].includes(s.action),q.id);
  if(['fight','boss'].includes(s.action))assert(m.enemies.some(e=>e.name===s.target),q.id+' '+s.target);
  routes.push([q.ch,q.kind,q.id,q.name,i+1,q.minMain||0,m.id,s.at,s.target,s.action,s.text,s.lines.length,s.choices?.length||0]);
  const note=q.kind+' '+q.name;
  if(s.action==='talk')actor(q.ch,s.at,s.target,note,'駐點');
  for(const lines of [s.lines,...(s.choices||[]).map(c=>c.lines)]){
   ok(lines,q.id);
   for(const [n] of lines)actor(q.ch,s.at,n,note,'對白');
  }
 }
}
for(const f of F){
 assert(A.locate(f.ch,f.at)?.places[f.at],f.name);
 ok(f.lines,f.name);
 actor(f.ch,f.at,f.name,'閒談',f.movement,f.activity);
 for(const [n] of [...f.lines,...(f.revisit||[])])actor(f.ch,f.at,n,'閒談','對白');
}
for(const m of mains){
 const same=q=>q.ch===m.ch;
 assert(side.some(same)&&lamps.some(same)&&F.some(same));
 const count=Q.filter(same).flatMap(q=>q.steps).flatMap(s=>s.lines).length+F.filter(same).flatMap(f=>f.lines).length;
 const first=m.steps.find(s=>['fight','boss'].includes(s.action));assert(first);
 chapters.push([m.ch,m.steps.length,side.filter(same).length,lamps.filter(same).length,F.filter(same).length,count,first.at+'・'+first.target]);
}
console.log(stats);
const baseline=mains.map(q=>q.steps.length),snapshot=JSON.stringify(Q);
let seed=666,rand=n=>((seed=(1664525*seed+1013904223)>>>0)%n);
const endings=new Set(),depart=new Set();
for(let i=0;i<48;i++){
 const choices={};for(const q of Q)q.steps.forEach((s,j)=>{if(s.choices)choices[q.id+'@'+j]=rand(s.choices.length)});
 const state=apply(choices,Q.filter(()=>rand(15)<6).map(x=>x.id));
 assert.deepEqual(mains.map(q=>q.steps.length),baseline);
 for(const m of mains)for(const s of m.steps){ok(s.lines,m.id);for(const a of (s.choices||[])){assert(a.label);ok(a.lines,m.id)}}
 const guard=mains.find(q=>q.id==='main10').steps.find(t=>t.key==='culvert');
 assert(!JSON.stringify(guard.lines).includes(state.depart.slice(1)),'旅伴已經先去北渡');
 assert(guard.lines.some(([who])=>who===(state.depart==='唐紫鈴'?'晚晴':'紫鈴')),'在場者提醒長風不要應聲');
 endings.add(state.ending);depart.add(state.depart)
}
for(let i=0;i<3;i++){
 const choice={'main12@0':0,'main12@1':1,'main12@8':1,'main12@10':i};
 const state=apply(choice);endings.add(state.ending);
 assert.equal(state.ending,i===2?'相約者犧牲':'萬家同渡');
}
const breakState=apply({'main12@8':1,'main12@10':1});assert.equal(breakState.ending,'長夜無明');endings.add(breakState.ending);
const other=apply({'main12@0':3,'main12@1':1,'main12@8':1,'main12@10':2});assert.equal(other.ending,'渡印之代');endings.add(other.ending);
apply();assert.deepEqual(JSON.parse(snapshot),JSON.parse(JSON.stringify(Q)),'reset after mixed saves');
console.log('endings',endings,'departures',depart);
csv('story-routes.csv',routes);
csv('chapter-dialogue.csv',chapters);
csv('cast.csv',[['章','角色','出現地點','互動','關聯劇情','初始動作或位置'],...[...cast.entries()].sort(([a],[b])=>parseInt(a)-parseInt(b)).map(([k,v])=>[...k.split(' '),...[v.at,v.mode,v.job,v.task].map(t=>[...t].join('、'))])]);
console.log(chapters);
