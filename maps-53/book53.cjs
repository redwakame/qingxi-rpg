'use strict';
// Rebuild with node book53.cjs. The source data and navigation come from read.cjs.
const fs=require('fs'),sharp=require('sharp'),{Atlas,Sites,Roads,Trails,STORIES,FOLK,Patrols}=require('./read.cjs');
const rounds=n=>Math.round(n*100)/100;
const notes={...require('./east.json'),...require('./north.json'),...require('./west.json'),...Trails.notes};
const sceneNames=['柳岸長街','周家客棧・大堂','周家客棧・二樓'];
const chapters=Atlas.chapter;
const rooms=['1a','hall','rooms'];
const pages=[];
async function makePage(m,r=0){
 const n=Roads.network(m),inn=m.id==='1a',w=1152,h=inn&&r===0?864:768;
 const id=inn?rooms[r]:m.id;
 const base=inn?'../willow/changfeng/'+['bank','hall','rooms'][r]+'.png':'art/'+m.id+'.webp';
 const picture='data:image/webp;base64,'+(await sharp(base).resize(w,h,{fit:'fill'}).webp({quality:84}).toBuffer()).toString('base64');
 const floor=pos=>!inn?0:pos.f||n.height(pos.x,pos.z,pos.f)>2.13?2:pos.z<=.19?1:0;
 function uv(p){
  if(!inn)return n.to(p).map(rounds);
  let {x,z,f}=p;
  const dy=n.height(x,z,f)-(r===2?4.58:r?1.14:1.45);z-=r?-4.7:9.95;
  return [50+(Roads.C*x-Roads.S*z)*100/(r?21:32),50+((Roads.S*x+Roads.C*z)*Roads.V-dy*Math.cos(Roads.E))*100/(r?14:24)].map(rounds)
 }
 const mask=Buffer.alloc(w*h);
 if(inn){
  for(let x=-8.5;x<8.5;x+=.009)for(let z=r?-10:.19;z<(r?.2:24);z+=.009){
   const stairs=x>=4&&x<=6&&z< -2&&z> -8;
   const f=r===2&&!stairs?1:0;
   if(!n.valid(x,z,f))continue;
   let p={x,z,f};if(floor(p)!==r)continue;
   const [u,v]=uv(p),i=Math.floor(u*w/100),j=Math.floor(v*h/100);
   if(i>=0&&i<w&&j>=0&&j<h)mask[i+j*w]=255;
  }
 }else for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const p=n.from([(x+.5)/w*100,(y+.5)/h*100]);
  if(n.valid(p.x,p.z,p.f))mask[x+y*w]=255;
 }
 const coverage='data:image/png;base64,'+(await sharp(mask,{raw:{width:w,height:h,channels:1}}).toColourspace('b-w').png({compressionLevel:9}).toBuffer()).toString('base64');
 const doors=[],marks=[],positions=[],starts=[];
 function gate(to,name,xy,secret=false){
  const p=n.from(xy);starts.push(p);doors.push({to,name,at:uv(p),secret})
 }
 if(inn){
  if(!r)gate('hall','客棧大堂',[0,.4]);
  if(r===1){gate('1a','柳岸長街',[0,-.32]);gate('rooms','客棧二樓',[5,-5.5])}
  if(r===2)gate('hall','客棧大堂',[5,-6.55])
 }
 if(!r)for(const link of m.links)gate(link.to,Atlas.charts[link.to].name,link.p,!!link.secret);
 function mark(tag,name,p,txt='',more='',patrol){
   if(floor(p)!==r)return;
   marks.push({tag,name,at:uv(p),txt,more,patrol:patrol?uv(patrol):undefined});positions.push(p)
 }
 const pageNote=notes[m.id];
 for(let [u,v,name] of pageNote.points)mark('地標',name,n.from([u,v]));
 for(const [key,title,x,y,box,msg] of (m.landmarks||[])){
   if(!pageNote.points.some(a=>a[0]===x&&a[1]===y))mark('地標',title,n.from([x,y]),msg)
 }
 if(r===1)for(const k of ['阿禾','周掌櫃','櫃檯上的狀紙'])mark('地標',k,n.from(Sites.first[k]));
 if(r===2)for(const k of ['周遠','缺角的狀紙','窗下的證人'])mark('地標',k,n.from(Sites.first[k]));
 for(const q of STORIES)if(q.ch===m.ch)q.steps.forEach((s,i)=>{
   if(Atlas.locate(q.ch,s.at)!==m)return;
   mark(q.kind,s.target,Sites.spot(m,s.at,s.target),s.text,'《'+q.name+'》 第 '+(i+1)+' 步')
 });
 for(const f of FOLK)if(f.ch===m.ch&&Atlas.locate(f.ch,f.at)===m)mark('人物',f.name,Sites.spot(m,f.at,f.name),f.activity,'街坊');
 for(const s of Sites.stash(m)){
   if(s.type==='gate')continue;
   mark(s.type==='shop'||s.type==='cat'?'人物':'物件',s.title,s.at,s.type==='foe'?'招式「'+s.enemy.skill+'」　掉落 '+s.enemy.loot:s.pose||'',s.shop?s.shop+'商人':s.type==='foe'?'遭遇':'',s.path)
 }
 const routes=starts.map(src=>positions.map(dest=>{
   let p=n.path(src,dest);if(!p)return null;
   const line=[src,...p].flatMap((e,i)=>{
     if(!i)return [uv(e)];
     const a=i===1?src:p[i-2],len=inn?Math.max(1,Math.ceil(Roads.dist(a,e)/.2)):1;
     return Array.from({length:len},(_,j)=>uv(j+1===len?e:Roads.lerp(a,e,(j+1)/len)))
   });
   return line
 }));
 const note=r===1?'進門找阿禾，再繞過桌凳到櫃檯找周掌櫃。門右通往木梯，沿梯而上進二樓。':r===2?'西房找周遠，東房追查缺角的狀紙。兩房之間隔著整面牆，需回到北側迴廊換房。':pageNote.note;
 pages.push({id,ch:m.ch,chapter:chapters[m.ch],name:inn?sceneNames[r]:m.name,kind:({安:'安全區',野:'戰鬥區',祕:'祕境'})[m.kind],note,picture,coverage,w,h,doors,marks,routes,isNew:Trails.newScenes.some(a=>a.id===id),no:Atlas.list.indexOf(m)+1});
}
async function main(){
 for(const m of Atlas.list){await makePage(m);if(m.id==='1a'){await makePage(m,1);await makePage(m,2)}}
 const file=__dirname+'/results/Qingxi-53.html';
 const data=JSON.stringify(pages).replace(/</g,'\\u003c');
 fs.writeFileSync(__dirname+'/index.html',layout.replace('<div class="tools">','<div class="tools"><button id="walk" class="on">入圖試走 ↗</button>')+'<script>('+client.toString()+')('+data+')</script></body></html>');
 fs.writeFileSync(file,layout+'<script>('+client.toString()+')('+data+')</script></body></html>');
 console.log('unreachable',pages.flatMap(p=>p.routes.flat().filter(x=>!x)).length);console.log(file,pages.length,'pages',pages.reduce((s,p)=>s+p.marks.length,0),'marks',Math.round(fs.statSync(file).size/1024),'KiB');
}
const layout=String.raw`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>青溪渡｜山河行路圖</title>
<style>
:root{color-scheme:dark;--gold:#e6c382;--pale:#f6ead0;--muted:#a4bdb6;--jade:#75dfc3;--line:#c3a97047;--paper:#122d2c}
*{box-sizing:border-box}body{margin:0;background:radial-gradient(ellipse at 21% 13%,#214442 0,transparent 42%),linear-gradient(145deg,#0d2626,#0b1c20 82%);font:15px/1.6 "Noto Serif CJK TC","Songti TC","PMingLiU",serif;color:var(--pale);min-height:100dvh}
button,select,input,textarea{font:inherit;color:inherit;border:1px solid var(--line);background:#0c2324a6;border-radius:3px;padding:6px 12px;max-width:100%}button,select{cursor:pointer}select option{background:#0c2524}button:hover,select:hover,button.on{border-color:var(--gold);color:#ffe0a1;background:#77562f47}button:focus-visible,select:focus-visible{outline:2px solid #ffc56b;outline-offset:2px}button:disabled{opacity:.37;cursor:default}button:disabled:hover{border-color:var(--line)}h1,h2,h3,p{margin:0}header,.line,nav,footer,.tools,.row{display:flex;align-items:center;flex-wrap:wrap;gap:8px}.end{margin-left:auto}small,.tiny,.sans{font:13px/1.5 'Noto Sans CJK TC','PingFang TC',sans-serif;color:var(--muted)}
main{width:min(1480px,95vw);margin:auto;padding:21px 0}header{padding-bottom:17px;border-bottom:1px solid var(--line);gap:15px}.seal{border:1px solid #dfad79;background:#a33628;color:#ffe2b2;box-shadow:0 0 0 2px #963326;writing-mode:vertical-rl;letter-spacing:2px;line-height:1.5;padding:3px 1px;transform:rotate(-3deg);margin-left:4px}h1{font-size:23px;letter-spacing:4px;font-weight:600;color:var(--pale)}header select{min-width:155px}#progress{color:var(--gold);font-variant-numeric:tabular-nums}nav{padding:14px 0}nav button{font-size:14px;padding:4px 14px;background:none}nav .on{color:#ffe0a6;background:#87533236}i,b{font-style:normal;font-weight:500}i{font-size:11px;padding:1px 4px;margin-left:7px;border-radius:2px;background:#a13e2c;color:#ffebcd}nav b{margin-left:6px;color:var(--jade)}nav b.no{color:#f59884}
.layout{display:grid;grid-template-columns:minmax(0,1fr) clamp(327px,26vw,395px);gap:22px;align-items:start}.map{min-width:0}.frame{position:relative;background:#0c1e23;border:1px solid #b69966;box-shadow:0 9px 30px #020a0c59;isolation:isolate}#painting,#tint,#paths,#pins,.rule{width:100%;height:100%;position:absolute;inset:0;border:0}#painting{object-fit:fill}#tint,#paths,.rule{pointer-events:none}.rule{box-shadow:inset 0 0 0 4px #10242b4a,inset 0 0 0 5px #d0af7377}.tools{padding:13px 0;gap:6px}.tools button{font-size:14px}.tools .on,.tabs .on{background:#215854;color:#f3eed8;border-color:#8db5a3}.tools button:first-child.on{background:#66402e;border-color:#e6c382}.spot{position:absolute;transform:translate(-50%,-50%);border-radius:50%;width:26px;height:26px;display:grid;place-items:center;text-align:center;padding:0;line-height:1;font-family:Georgia,serif;font-size:13px;color:#fff0c9;background:#1e342ee8;border:1px solid #fff2bf;box-shadow:0 2px 7px #081417c7;z-index:1}.spot.on,.spot:hover{z-index:5;background:#b5402d;color:#fff;border-color:#ffc77c;box-shadow:0 0 0 3px #fff9c35c}.gate,.gate:hover{z-index:3;width:26px;height:26px;background:#8b361f;border:2px solid #ffd18b;box-shadow:0 2px 8px #1c1105be}.gate svg{width:15px}.gate span{position:absolute;white-space:nowrap;pointer-events:none;top:calc(100% + 5px);padding:5px 9px;background:#122525ed;border:1px solid #d9b171;color:#ffdc9e;font:600 13px/1.25 "Noto Serif CJK TC",serif;box-shadow:0 1px 6px #0d161b99}.gate.r span{right:0}.gate.l span{left:0}.gate.up span{top:auto;bottom:calc(100% + 5px)}#focus{padding:14px 18px;background:#071a1c78;border-left:2px solid var(--gold);font-size:15px;line-height:1.7}#focus strong{margin-right:12px;color:#ffe0a3}#focus small{color:var(--jade)}.ghost{color:var(--muted)}.key{display:inline-flex;align-items:center;gap:7px;font-size:13px;color:var(--muted)}.key:before{content:'';width:11px;height:11px;background:var(--jade);border:1px solid #dbf8e5;opacity:.78}
aside{position:relative;background:linear-gradient(155deg,#183433f5,#102725);border:1px solid var(--line);padding:19px 20px 20px}aside:before,aside:after{content:'';position:absolute;height:16px;width:16px;border:1px solid var(--gold);pointer-events:none}aside:before{top:4px;left:4px;border-right:none;border-bottom:none}aside:after{bottom:4px;right:4px;border-left:none;border-top:none}h2{font-size:26px;letter-spacing:2px;color:#ffdfaa;font-weight:600}.overline{font-size:13px;letter-spacing:.08em;color:#b5cec2}.intro{color:#e7e5ce;margin:10px 0 16px;font-size:15px;line-height:1.85}.line{gap:9px}#from{font-size:14px;flex:1;min-width:110px}#next{font-size:13px}.tabs{display:flex;border-top:1px solid var(--line);margin-top:16px;padding-top:12px;gap:4px;flex-wrap:wrap}.tabs button{padding:4px 7px;flex:auto;font-size:14px;white-space:nowrap}.tabs sup{color:#accaaf;margin-left:3px;font:12px Georgia}.list{max-height:clamp(175px,29vh,330px);overflow:auto;scrollbar-color:#967f55 transparent;margin-top:8px}.list button{display:flex;text-align:left;align-items:center;width:100%;gap:10px;border:none;border-bottom:1px solid #bcae8d26;background:none;padding:9px 5px}.list button:hover,.list button.on{background:#dbb37717;color:var(--gold)}.list button.on:after{content:'◆';color:#efae66;margin-left:auto}.num{border-radius:50%;border:1px solid #dec59288;display:grid;place-items:center;min-width:23px;height:23px;color:#ebc688;font:13px Georgia}.on .num{background:#a64230;color:white}.list small{display:block;font-size:12px}.review{margin-top:15px;border-top:1px solid var(--line);padding-top:14px}.review .line button{flex:1;font-size:14px;padding:6px 0}#pass.on{color:#c1f6d9;background:#23574a;border-color:#7acfa7}#hold.on{background:#83382a;border-color:#f29d7d;color:#ffe6d5}textarea{display:block;width:100%;margin-top:9px;resize:vertical;font-size:14px;min-height:42px}
footer{border-top:1px solid var(--line);padding-top:13px;margin-top:17px}footer button{font-size:13px}.trail{fill:none;stroke:#ffeaba;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:7 6;filter:drop-shadow(0 1px 2px #183c34);animation:flow 5s linear infinite}@keyframes flow{to{stroke-dashoffset:-65}}@media(prefers-reduced-motion:reduce){.trail{animation:none}}
@media(max-width:1120px){header{gap:8px}header select{min-width:0;max-width:230px}.layout{gap:14px;grid-template-columns:minmax(0,1fr) 310px}aside{padding:16px}.gate span{font-size:12px}.key{display:none}}
@media(max-width:900px){.layout{grid-template-columns:1fr}main{padding-top:12px}.gate span{font-size:11px}.spot{width:23px;height:23px}.tools{padding:10px 0}.tools button{font-size:13px;padding:6px 10px}.intro{margin:6px 0 12px}header select{font-size:14px}nav{overflow:auto;flex-wrap:nowrap}nav button{white-space:nowrap}.list{max-height:250px}header .end{margin-left:0}.line.review{flex-wrap:nowrap}}
@media(max-width:550px){h1{font-size:20px}header{padding-bottom:10px}header .line{width:100%}header select{flex:1;max-width:100%;width:0;padding:6px}#progress{margin-left:auto}.spot{width:20px;height:20px;font-size:11px}.gate span{display:none}nav button{padding:4px 8px}nav{padding:9px 0}#focus{font-size:14px;padding:10px}.tools .end{margin-left:0}.tools{justify-content:space-between}.tools button{padding:6px 8px}}
</style></head><body>
<main>
<header><span class="seal">青溪</span><h1>山河行路圖</h1><small id="progress"></small><div class="line end"><select id="chapter" aria-label="選擇章節"></select><select id="page" aria-label="選擇地圖"></select><button id="fresh">只看新增</button></div></header>
<nav id="areas" aria-label="本章地圖"></nav>
<div class="layout"><section class="map">
<div class="frame"><img id="painting"><canvas id="tint"></canvas><svg id="paths" preserveAspectRatio="none"></svg><div id="pins"></div><div class="rule"></div></div>
<div class="tools"><button id="art">原圖</button><button id="road">行走區</button><button id="toggle">標記</button><span class="key">可落腳地面</span><button class="end" id="prev">‹ 上一幅</button><button id="after">下一幅 ›</button></div>
<div id="focus" aria-live="polite"></div>
</section>
<aside><div class="overline" id="eyebrow"></div><div class="line"><h2 id="name"></h2><span class="end" id="badge"></span></div><p class="intro" id="note"></p>
<div class="line"><small>從</small><select id="from" aria-label="選擇起點"></select><small>出發</small><button id="next">前往此處 ↗</button></div>
<div class="tabs" id="tabs"></div><div class="list" id="list"></div>
<div class="review"><div class="line"><button id="pass">可放行</button><button id="hold">需調整</button><button id="undo">未審</button></div><textarea rows="1" placeholder="這一幅的審圖意見…" aria-label="審圖意見" id="memo"></textarea></div>
</aside></div>
<footer><small id="state">本機審閱紀錄只供對照，不會更動遊戲。點出口換圖，點編號看路線。</small><button class="end" id="unread">下一幅未審</button><button id="save">匯出審閱單</button></footer></main>`;
function client(pages){
 const $=id=>document.getElementById(id), html=(id,string)=>$(id).innerHTML=string;
 const esc=s=>String(s??'').replace(/[<>&"]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;'})[c]);
 const key='QX.maps.11.review',byId=Object.fromEntries(pages.map(p=>[p.id,p])),storage=()=>{try{localStorage.setItem(key,JSON.stringify(reviews))}catch{$('state').textContent='瀏覽器未開放本機儲存，離開前請匯出審閱單。'}};
 let reviews={};try{reviews=JSON.parse(localStorage.getItem(key))||{}}catch{}
 let page,subset=pages,filter=false,marks=true,roads=true,section='地標',start=0,target=-1,raw=false;
 const option=(id,name,value)=>'<option value="'+esc(id)+'" '+(value===id?'selected':'')+'>'+esc(name)+'</option>';
 function active(id,ok){$(id).classList.toggle('on',ok);$(id).setAttribute('aria-pressed',String(ok))}
 function menus(){
  const group=[...new Set(subset.map(p=>p.ch))],p=page;
  html('chapter',group.map(ch=>option(ch,'第 '+ch+' 章 · '+pages.find(p=>p.ch===ch).chapter,p.ch)).join(''));
  html('page',subset.map(m=>option(m.id,String(m.no).padStart(2,'0')+'　'+m.name+(m.isNew?'　新':''),p.id)).join(''));
  html('areas',subset.filter(m=>m.ch===p.ch).map(m=>'<button data-goto="'+m.id+'" class="'+(m.id===p.id?'on':'')+'">'+esc(m.name)+(m.isNew?'<i>新</i>':'')+flag(m.id)+'</button>').join(''));
  active('fresh',filter);
  const count=Object.values(reviews).filter(x=>x.vote).length;
  $('progress').textContent='53 圖 ＋ 客棧兩層　已審 '+count+' / '+pages.length;
  $('unread').disabled=!subset.some(x=>!reviews[x.id]?.vote)
 }
 function flag(id){return reviews[id]?.vote==='可放行'?'<b>✓</b>':reviews[id]?.vote==='需調整'?'<b class="no">✎</b>':''}
 function review(){
  active('pass',reviews[page.id]?.vote==='可放行');active('hold',reviews[page.id]?.vote==='需調整');active('undo',!reviews[page.id]?.vote);
  $('memo').value=reviews[page.id]?.memo||'';
 }
 function vote(v){reviews[page.id]={...reviews[page.id],vote:v};storage();menus();review()}
 function open(id,back){
  const prev=page;page=byId[id]||byId['1d'];const p=page;
  if(filter&&!p.isNew){subset=pages;filter=false}
  section='地標';target=-1;start=Math.max(0,p.doors.findIndex(d=>d.to===back));
  if(back)raw=false;
  try{history.replaceState(null,'','#'+p.id)}catch{}
  menus();review();
  if($('walk'))$('walk').onclick=()=>{const key=['hall','rooms'].includes(p.id)?'1a&floor='+p.id:p.id;location.href='journey/index.html?inspect='+key};
  $('eyebrow').textContent='第 '+p.ch+' 章  ／  '+p.chapter;
  $('name').textContent=p.name;$('note').textContent=p.note;
  html('badge','<small>'+p.kind+'</small>'+(p.isNew?'<i>新增</i>':''));
  $('painting').src=p.picture;$('painting').alt=p.name+'原畫';$('painting').parentNode.style.aspectRatio=p.w+'/'+p.h;
  const canvas=$('tint');canvas.width=p.w;canvas.height=p.h;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const img=new Image();img.onload=()=>{
   if(page!==p)return;
   ctx.drawImage(img,0,0);const pix=ctx.getImageData(0,0,p.w,p.h),data=pix.data;
   for(let i=0;i<data.length;i+=4){
    const on=data[i],edge=on&&(data[i-4]===0||data[i+4]===0||data[i-4*p.w]===0||data[i+4*p.w]===0);
    if(edge){data[i]=185;data[i+1]=255;data[i+2]=224;data[i+3]=230}
    else{data[i]=on?33:4;data[i+1]=on?229:15;data[i+2]=on?189:24;data[i+3]=on?76:61}
   }
   ctx.putImageData(pix,0,0)
  };img.src=p.coverage;
  html('from',p.doors.map((d,i)=>option(i,d.name+(d.secret?' · 隱道':''),start)).join(''));
  $('paths').setAttribute('viewBox','0 0 '+p.w+' '+p.h);
  draw();if(prev&&window.innerWidth<=900)window.scrollTo(0,0)
 }
 function draw(){
  const p=page,list=p.marks.map((m,i)=>({...m,i})).filter(m=>m.tag===section);
  active('art',raw);active('road',roads&&!raw);active('toggle',marks&&!raw);
  $('tint').hidden=raw||!roads;$('pins').hidden=raw||!marks;$('paths').style.display=raw||!marks?'none':'block';
  html('tabs',['地標','主線','百家燈','支線','人物','物件'].map(t=>{
    let count=p.marks.filter(e=>e.tag===t).length;
    return count?'<button data-tag="'+t+'" class="'+(section===t?'on':'')+'">'+t+'<sup>'+count+'</sup></button>':''
  }).join(''));
  html('list',list.map((e,j)=>'<button class="'+(target===e.i?'on':'')+'" data-pt="'+e.i+'"><span class="num">'+(j+1)+'</span><span>'+esc(e.name)+(e.more?'<small>'+esc(e.more)+'</small>':'')+'</span></button>').join(''));
  const style=([x,y])=>'style="left:'+x+'%;top:'+y+'%"';
  let pins=p.doors.map(d=>'<button class="spot gate '+(d.at[1]>75?'up ':'')+(d.at[0]>65?'r':d.at[0]<35?'l':'')+'" '+style(d.at)+' data-goto="'+d.to+'" title="往'+esc(d.name)+'" aria-label="往'+esc(d.name)+'"><svg viewBox="0 0 16 16"><path d="M3 13 13 3M4 3h9v9" stroke="#ffe9b9" stroke-width="2" fill="none"/></svg><span>'+esc(d.name)+'</span></button>').join('');
  const vis=[];
  list.filter(e=>target===-1||target===e.i).forEach(e=>{
    if(vis.some(v=>Math.hypot(v[0]-e.at[0],v[1]-e.at[1])<3.3))return;
    vis.push(e.at);
    pins+='<button class="spot '+(target===e.i?'on':'')+'" '+style(e.at)+' data-pt="'+e.i+'" title="'+esc(e.name)+'" aria-label="'+esc(e.name)+'">'+(list.indexOf(e)+1)+'</button>'
  });
  html('pins',pins);
  const chosen=p.marks[target],path=p.routes[start]?.[target];
  const line=points=>'<polyline class="trail" points="'+points.map(q=>[q[0]*p.w/100,q[1]*p.h/100].join(',')).join(' ')+'"/>';
  html('paths',path?line(path)+(chosen.patrol?line([chosen.at,chosen.patrol]):''):'');
  html('focus',chosen?'<strong>'+esc(chosen.name)+'</strong><small>'+esc(chosen.more||section)+'</small><p>'+esc(chosen.txt||'')+'</p><small>'+(path?'從'+esc(p.doors[start].name)+'方向進入，依虛線前往。':'此處為景物，請從鄰近路面查看。')+'</small>':'<strong>通往</strong>'+p.doors.map(d=>'<button data-goto="'+d.to+'">'+esc(d.name)+' ↗</button>').join(' ')+'<p class="tiny" style="margin-top:7px">點地標編號看路線。選主線、支線或百家燈，可按任務步驟核對落點。</p>')
 }
 function step(n){open(subset[(subset.indexOf(page)+n+subset.length)%subset.length].id)}
 document.addEventListener('click',e=>{
  const btn=e.target.closest('button');if(!btn)return;
  if(btn.dataset.goto)return open(btn.dataset.goto,page.id);
  if(btn.dataset.tag){section=btn.dataset.tag;target=-1;raw=false;marks=true;$('list').scrollTop=0;draw()}
  if(btn.dataset.pt!==undefined){
   const index=+btn.dataset.pt;target=target===index?-1:index;raw=false;marks=true;draw();
   const m=$('list').querySelector('.on');if(m){const box=$('list').getBoundingClientRect(),r=m.getBoundingClientRect();if(r.top<box.top||r.bottom>box.bottom)$('list').scrollTop+=r.top-box.top-15}
  }
 });
 $('chapter').onchange=e=>open(subset.find(p=>p.ch===+e.target.value).id);
 $('page').onchange=e=>open(e.target.value);
 $('fresh').onclick=()=>{filter=!filter;subset=filter?pages.filter(p=>p.isNew):pages;open(subset.includes(page)?page.id:(subset.find(m=>m.ch===page.ch)||subset[0]).id)};
 $('prev').onclick=()=>step(-1);$('after').onclick=()=>step(1);
 $('from').onchange=e=>{start=+e.target.value;raw=false;marks=true;draw()};
 $('next').onclick=()=>open(page.doors[start].to,page.id);
 $('art').onclick=()=>{raw=!raw;draw()};
 $('road').onclick=()=>{roads=raw?true:!roads;raw=false;draw()};
 $('toggle').onclick=()=>{marks=raw?true:!marks;raw=false;draw()};
 $('memo').oninput=e=>{reviews[page.id]={...reviews[page.id],memo:e.target.value};storage()};
 $('pass').onclick=()=>vote('可放行');$('hold').onclick=()=>vote('需調整');$('undo').onclick=()=>vote('');
 $('unread').onclick=()=>{let i=subset.indexOf(page);for(let j=1;j<=subset.length;j++){const p=subset[(i+j)%subset.length];if(!reviews[p.id]?.vote)return open(p.id)}};
 $('save').onclick=()=>{
  const txt=['青溪渡　山河行路圖審閱單',...pages.map(p=>[String(p.no).padStart(2,'0'),p.name,p.isNew?'新增':'原圖',reviews[p.id]?.vote||'未審',reviews[p.id]?.memo||''].join('　'))].join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',txt],{type:'text/plain;charset=UTF-8'}));a.download='青溪渡-地圖審閱單.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 };
 addEventListener('keydown',e=>{if(e.target.closest('input,select,textarea')||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1);if(e.key==='Escape'){raw=false;target=-1;marks=true;draw()}});
 open(location.hash.slice(1)||'1d');
}
main().catch(e=>{console.error(e);process.exitCode=1});
