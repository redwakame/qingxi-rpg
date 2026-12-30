'use strict';
// Independent stage inspector: the production quest and its saved state are never imported.
window.Expedition=(()=>{
 const data=worldData, entries=Object.entries(data);
 const interior=[[147,268,398,207,705,265,686,378,480,425,203,401]];
 const first={'01-01':'town','01-04':'river','01-07':'forest','01-m':'market','01-f':'field','01-08':'upper','01-09':'suite'};
 const layout={};
 for(const [id,v] of entries){
  const base=zones[first[id]];
  const high=/街|田|林|山|灘/.test(v.title)?10:0;
  // The painted paths on the outer sheets run between two looping side lanes.
  const row=231+high;
  const paths=base?.paths||(v.outdoor?[
   [15,16,row,130,row,255,row+3,418,row,584,row-3,710,row,820,row],
   [14,130,row,177,148,248,109,420,94,567,104,659,158,710,row],
   [14,130,row,189,322,295,364,440,379,583,352,672,298,710,row]
  ]:[]);
  const rooms=base?.rooms||(v.outdoor?[]:interior);
  layout[id]={name:v.title,paths,rooms,indoor:!v.outdoor,intro:v.event[1],spots:[]};
 }
 // A representative field figure opens the local roster. Their story appearance
 // still belongs to the quest script, not this art inspection route.
 const roles={
  '01-01':[0,0],'01-03':[0,4],'01-02':[0,5],'01-04':[1,0],'01-05':[-1,2],
  '03-01':[0,5],'05-01':[0,4],'07-01':[2,1],'07-02':[2,0],'07-a':[2,2],
  '07-03':[2,1],'07-04':[1,2],'12-04':[2,5],'12-05':[2,3],
  '12-09':[2,5],'12-11':[2,3],'14-05':[0,1],'14-06':[0,4]
 };
 function role(id,v){
  if(roles[id])return roles[id];
  if(/牢房|水潭|分水口|舊橋|斷橋|石洞|雪嶺|遺址|內廷|窖|西驛道/.test(v.title))return null;
  if(/林口|霧林/.test(v.title))return [-1,5];
  if(/藥圃|藥道|藥廊/.test(v.title))return [1,3];
  if(/診房/.test(v.title))return [1,4];
  if(/關|馬道|軍倉|箭樓|御牆/.test(v.title))return [1,2];
  if(/船|埠|渡|淺灘|碼頭/.test(v.title))return [1,0];
  if(/學堂|書閣/.test(v.title))return [0,2];
  if(/灶/.test(v.title))return [0,4];
  if(/城外|村|田|場|工地/.test(v.title))return [2,4];
  if(/秤|市|棧房/.test(v.title))return [1,1];
  if(/紙|喜|街|巷/.test(v.title))return [1,5];
  return [0,1];
 }
 function build(id){
  const v=data[id],zone=layout[id];
  const nav=ground(zone.paths,zone.rooms);
  const add=(name,label,x,y,kind,to)=>{
    const a=nav.snap(point(x,y));
    zone.spots.push([name,label,a.x,a.y,a.x,a.y,kind,to]);
  };
  const [x,y]=v.outdoor?[488,360]:[566,305];
  add('detail',v.event[0],x,y,'look');
  if(v.outdoor){
    add('west',data[v.west].title,10,234,'exit',v.west);
    add('east',data[v.east].title,825,234,'exit',v.east);
  }else add('return','回'+data[v.back].title,223,381,'door',v.back);
  v.rooms.forEach((r,i)=>add('door'+i,data[r].title,150+(i+1)*538/(1+v.rooms.length),v.outdoor?104:200,'door',r));
  if(Residents[id]){
    const model=role(id,v);
    add('locals','此地人物',v.outdoor?277:302,v.outdoor?231:286,model?'npc':'look',model);
  }
 }
 const sheets=new Map();
 async function scene(id,assets){
  const [art,index]=data[id].art;
  const group=Residents[id]&&role(id,data[id])?.[0];
  if(group>=0&&!assets['folk'+group]){
    const sprite=new Image();
    sprite.src='world/figures/folk'+group+'.png';
    await sprite.decode();assets['folk'+group]=sprite;
  }
  if(!layout[id].spots.length)build(id);
  if(assets[id])return assets[id];
  if(!sheets.has(art)){
    const im=new Image();im.src='world/'+art+'.png';
    sheets.set(art,im.decode().then(()=>im));
    if(sheets.size>3)sheets.delete(sheets.keys().next().value);
  }
  const src=await sheets.get(art);
  for(const old of Object.keys(assets))if(data[old]&&old!==id)delete assets[old];
  if(index<0)return assets[id]=src;
  const w=Math.floor(src.width/2),h=Math.floor(src.height/2);
  const tile=document.createElement('canvas');tile.width=w-6;tile.height=h-6;
  tile.getContext('2d').drawImage(src,-3-index%2*w,-3-Math.floor(index/2)*h);
  return assets[id]=tile;
 }
 function boot(state){
  const key=new URLSearchParams(location.search).get('scene');
  if(Object.hasOwn(data,key)){
    Object.assign(state,{place:key,x:388,y:233});
    // Treat a gallery link as a one-time entry. A later refresh uses the actual saved spot.
    const clean=new URL(location.href);
    clean.searchParams.delete('scene');
    try{history.replaceState(history.state,'',clean)}catch{}
  }
  $('help').title='各地圖錄（G）';
  $('tips').textContent='點地行走　·　G 各地圖錄　·　M 輿圖';
  window.addEventListener('keydown',e=>{if(e.code==='KeyG'&&!e.repeat)panel('help')});
 }
 function arrive(id){
  const v=data[id];
  $('area').textContent='第'+v.chapter+'章 · '+v.region;
  $('header').querySelector('.seal').textContent=v.region.slice(0,2);
 }
 function update(state,spots){
  const v=data[state.place];
  $('goalTitle').textContent=v.event[0];
  $('hint').textContent=state.seen[state.place]?'再去瞧瞧':v.event[2];
  for(const a of spots)a.btn.classList.toggle('goal',a.id==='detail');
 }
 async function jump(id,from){
  closePanel();const start=point(from==='west'?775:from==='east'?61:414,from?235:308);
  if(!layout[id].spots.length)build(id);
  if(from){
   const exit=layout[id].spots.find(a=>a[7]===s.place);
   if(exit)Object.assign(start,point(exit[4],exit[5]));
  }
  await enter(id,start);
 }
 function act(a){
  halt();tell('');
  if(a.kind==='exit'||a.kind==='door')return jump(a.to,a.kind==='exit'?a.id:null);
  if(a.id==='locals')return panel('locals');
  const id=s.place, [name,line,doIt,reply,again,prize]=data[id].event;
  if(s.seen[id])return speak([again]);
  speak([line],[[doIt,()=>{
    if(!s.seen[id]){
      s.seen[id]=true;s.bag[id]=prize;sound.play('jade');update(s,spots);save();
    }
    speak([reply+'　〔'+prize+'〕']);
  }],['先不動它',()=>{}]]);
 }
 function menu(mode,inside,text,button){
  const title=$('panel').querySelector('h2');
  function open(mode){closePanel();panel(mode)}
  if(mode==='book'){
    title.textContent='隨身見聞';
    text('足跡　'+Object.keys(s.visits).length+' 處　·　已訪 '+Object.keys(s.seen).length+' 件小事');
    text('行囊　'+(Object.values(s.bag).join('、')||'暫無所得'));
    if(Residents[s.place])button('此地人物',()=>open('locals'));
    button('各地圖錄',()=>open('help'));
    for(const id of Object.keys(s.seen))text(data[id].title+'　'+data[id].event[4]);
  }else if(mode==='locals'){
    title.textContent=data[s.place].title+' · 人物起處';
    button('回到此地',closePanel);
    text('此為人物畫稿。行止依時辰、見聞而異。');
    for(const person of Residents[s.place]||[]){
      const p=document.createElement('p');
      const crop=document.createElement('span'),i=person.idx;
      crop.style.cssText='float:left;width:4.5em;height:4.5em;margin:0 .95em .6em 0;border:1px solid #c9a05b;background-size:600% 400%';
      crop.style.backgroundImage='url("world/art/faces'+Math.floor(i/24)+'.png")';
      crop.style.backgroundPosition=(i%6)*20+'% '+(Math.floor(i/6)%4)*100/3+'%';
      const exact={N004:'p-inn.webp',N006:'p-girl.webp',N007:'kitten.png',N008:'p-boat.webp',N012:'p-smith.webp',N044:'../world/figures/p-king.webp'}[person.id];
      const animal=['N061','N283','N367','N370'].indexOf(person.id);
      if(exact){
        crop.style.backgroundSize='cover';crop.style.backgroundImage='url("art/'+exact+'")';
      }else if(animal>=0){
        crop.style.backgroundImage='url("world/figures/animals.png")';
        crop.style.backgroundSize='200% 200%';
        crop.style.backgroundPosition=(animal%2)*100+'% '+Math.floor(animal/2)*100+'%';
      }
      p.style.cssText='display:flow-root;clear:both';
      p.append(crop,person.name+'　·　'+person.home,document.createElement('br'),person.mode+'　'+person.when);
      inside.append(p);
    }
  }else{
    title.textContent='山川圖錄 · 勘景';
    text('選一地落腳。點左上題籤循路，按 M 觀路，J 看人物與行囊。此冊單獨記下足跡。');
    if(Residents[s.place])button('此地人物',()=>open('locals'));
    const show=ch=>{
      inside.replaceChildren();button('回各章',()=>open('help'));
      for(const [id,v] of entries.filter(([,v])=>v.chapter===ch).sort(([a],[b])=>a.localeCompare(b))){
        button((s.seen[id]?'◆ ':'')+v.title,()=>jump(id));
      }
      inside.scrollTop=0;
    };
    for(let i=1;i<=12;i++){
      const regions=[...new Set(entries.filter(([,v])=>v.chapter===i).map(([,v])=>v.region))];
      button('第'+i+'章　'+regions.join('、'),()=>show(i));
    }
  }
 }
 Object.assign(zones,layout);
 return {data,scene,boot,arrive,act,menu,update,build};
})();
