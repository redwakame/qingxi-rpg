'use strict';
const state=QuestRules.create(),training=Field.create(),decisions={};
let tab=0,job=Jobs[0],foe=Field.encounters.find(e=>!e.once),serial=0;
const reader=$('reader'),tabs=[...$('tabs').children];
const qFor=j=>state.quests[j.id]||{step:0,tries:0,bag:{},done:false};
const here=id=>{
 const s=Plan.stops[id];
 return !sim.onStairs&&player.floor===s.floor&&Walk.dist(player.p,s.p)<.68;
};
const wild=id=>Plan.area(Plan.stops[id].p,Plan.stops[id].floor).combat;
const countWild=kind=>{
 const steps=Jobs.filter(j=>j.kind===kind).flatMap(j=>j.steps);
 return steps.filter(s=>wild(s.at)).length+'／'+steps.length;
};
const fight=s=>s.action==='defeat'||s.action==='drop';
const label=s=>s.verb||({talk:'交談',search:'調查',return:'回覆',drop:'擊退',defeat:'擊退'})[s.action];
const allowed=j=>j.kind!=='百家燈'||qFor(Jobs[0]).step>=11;
const current=j=>j.steps[qFor(j).step];
function changeTab(i){
 stop();tab=i;
 ['toursPage','quests','practice'].forEach((id,k)=>{
  $(id).hidden=k!==tab;tabs[k].setAttribute('aria-pressed',k===i);
 });
 drawJobs();drawPractice();refreshPanel();
}
tabs.forEach((b,i)=>b.onclick=()=>changeTab(i));
function renderList(id,items,active,content,click){
 const list=$(id);list.replaceChildren();
 for(const [i,s] of items.entries()){
  const b=document.createElement('button');
  b.innerHTML=content(s,i);b.classList.toggle('active',i===active);
  b.onclick=()=>click(s,i);list.append(b);
 }
 const b=list.children[active];
 if(b)list.scrollTop=b.offsetTop-list.children[0].offsetTop;
}
function drawJobs(){
 $('story').replaceChildren();
 for(const j of Jobs){
  const q=qFor(j);
  $('story').add(new Option(j.kind+' · '+j.name+(q.done?'　✓':''),j.id));
 }
 $('story').value=job.id;
 const q=qFor(job);
 $('ratio').textContent=job.kind+'戰鬥區段落 '+countWild(job.kind)+'　'+(job.period||'')+'　'+q.step+'／'+job.steps.length;
 $('bag').textContent=!allowed(job)?'先完成主線第 11 幕，回到老碼頭聽孩子說完經過。':
   (Object.keys(q.bag).length?(job.id==='main'&&q.step>=11?'已用線索　':'攜帶　')+Object.keys(q.bag).join('、'):'點已讀段落可重溫對話');
 renderList('beats',job.steps,Math.min(q.step,job.steps.length-1),(s,i)=>{
  if(i>q.step||!allowed(job))return '<small>'+ (i+1)+'　待查</small><b>尚未發現的線索</b>';
  const odds=s.action==='drop'?(s.chance===1?'必得':(s.chance*100)+'% · 第'+s.pity+'場必得'):'';
  return '<small>'+(i<q.step?'✓ ':'')+(i+1)+'　'+(wild(s.at)?'山野':'鄉鎮')+' · '+Plan.stops[s.at].name+'</small><b>'+label(s)+' · '+s.target+'</b>'+
   '<span>'+s.text+'</span>'+(s.item?'<small>'+s.item+'　'+odds+'</small>':'');
 },(s,i)=>{
   if(i<q.step){stop();return showScene(job,i,true)}
   if(!allowed(job))return notify('先完成主線第 11 幕，再回來點燈。');
   if(i!==q.step)return notify('先完成第 '+(q.step+1)+' 段');
   goHere(s.at);
 });
}
$('story').onchange=()=>{
 stop();job=Jobs.find(j=>j.id===$('story').value);drawJobs();refreshPanel();
};
function drawPractice(){
 const all=Field.encounters.filter(e=>!e.once);
 const a=Combat.stats('長風',training.level);
 $('stats').textContent='長風　'+training.level+' 級　經驗 '+training.exp+'　勝 '+state.wins+' 場　氣血 '+a.hp+'　靈力 '+a.mp;
 $('materials').textContent=Object.entries(training.bag).map(([k,v])=>k+' × '+v).join('、')||'選擇目標，走到當地後開始戰鬥。';
 renderList('foes',all,all.indexOf(foe),e=>'<b>'+e.target+'</b>　'+Plan.stops[e.at].name+
 '<small>經驗 ＋'+e.exp+'　'+e.loot+'　已勝 '+(training.wins[e.at]||0)+' 場</small>',e=>{
  foe=e;goHere(e.at);drawPractice();
 });
}
function refreshPanel(){
 if(!tab)return;
 const s=tab===1?current(job):foe;
 const t=!s?'重溫故事':tab===1&&!allowed(job)?'追蹤主線':!here(s.at)?'前往 · '+Plan.stops[s.at].name:
  tab===2||fight(s)?'迎戰 · '+s.target:label(s)+' · '+s.target;
 const b=$(tab===1?'event':'grind');if(b.textContent!==t)b.textContent=t;
}
function showScene(j,i,replay=false){
 const s=j.steps[i];
 const key=j.id+'@'+i,lines=Dialogue.spoken(j,i,decisions),options=s.options;
 reader.setAttribute('aria-label',replay?'重溫對話':'故事對話');
 $('lines').replaceChildren();$('answers').replaceChildren();
 function say([name,text]){
  const p=document.createElement('p'),who=document.createElement('strong');
  if(name==='旁白')p.className='narration';
  who.textContent=name;p.append(who,text);$('lines').append(p);
 }
 function button(label,fn){
  const b=document.createElement('button');b.textContent=label;b.onclick=fn;$('answers').append(b);
 }
 lines.forEach(say);
 const close=()=>reader.close();
 if(options&&!replay){
  options.forEach(([label,name,result],index)=>button(label,()=>{
   decisions[key]={index,label,name,result};say(['所選',label]);say([name,result]);$('answers').replaceChildren();button('收起',close);
   reader.scrollTop=reader.scrollHeight;
  }));
 }else{
  if(options&&decisions[key]){
   const {label,name,result}=decisions[key];say(['所選',label]);say([name,result]);
  }
  button('收起',close);
 }
 reader.oncancel=e=>{if(options&&!replay&&!decisions[key])e.preventDefault()};
 reader.showModal();reader.scrollTop=0;
}
function resolve(practice){
 const s=practice?foe:current(job);
 if(!s)return showScene(job,job.steps.length-1,true);
 if(!practice&&!allowed(job)){job=Jobs[0];drawJobs();refreshPanel();return}
 if(!here(s.at))return goHere(s.at);
 stop();
 const uid=++serial,rows=practice?Jobs.filter(j=>allowed(j)&&!!qFor(j).step):[job];
 let event={uid,at:s.at,target:s.target,action:s.action};
 if(practice||fight(s)){
   const e=Field.available(training,s.at,rows.map(current).filter(Boolean)).find(e=>e.target===s.target);
   if(!e)return notify('此處已經平靜了');
   return enterBattle(e,training.level,qFor(Jobs[0]).step>=11,()=>{
   const result=Field.win(training,e,uid);
   if(result.blocked)return;
   event=result.event;notify('經驗 ＋'+e.exp+'　取得'+e.loot+(result.leveled?'　升至 '+training.level+' 級':''));
   finishStep(s,rows,event);
   });
 }
 finishStep(s,rows,event);
}
function finishStep(s,rows,event){
 if(s.at==='cache'&&s.action==='search')reveal();
 const result=QuestRules.apply(state,rows,event);
 for(const change of result.changes){
  if(change.id==='lamp5'&&change.step===7){
    const resident=sim.crowd.find(n=>n.name==='守洞人');
    const p=[-24.3,10.25];
    if(resident)Object.assign(resident,{name:'阿慶',p,home:[p],index:0,path:[],aside:false,wait:0});
  }
  if(!change.advanced)notify('尚未取得'+Jobs.find(j=>j.id===change.id).steps[change.step].item+'，再試一次。已挑戰 '+change.attempt+' 場');
  else if(!reader.open)showScene(Jobs.find(j=>j.id===change.id),change.step-1);
 }
 drawJobs();drawPractice();refreshPanel();
}
$('event').onclick=()=>resolve(false);$('grind').onclick=()=>resolve(true);

const mode=new URLSearchParams(location.search).get('story');
if(mode==='1'||mode==='battle')changeTab(mode==='1'?1:2);
