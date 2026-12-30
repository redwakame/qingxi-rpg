/* 演武只用獨立的記憶體隊伍。進出這一頁均不讀寫正篇進度。 */
(()=>{
  const pointer=document.createElement('canvas');pointer.width=pointer.height=32;
  const b=pointer.getContext('2d');
  for(let [s,c] of [['M2 2L23 15L14 15L11 24Z','#ffe6a1'],['M3 3L14 15L11 20Z','#fff6d6'],['M13 14L22 23L20 25L11 17Z','#c78c45'],['M21 21L25 23L24 27L20 25Z','#bc3925']]){
   const d=new Path2D(s);b.fillStyle=c;b.strokeStyle='#33190e';b.lineWidth=1.4;b.lineJoin='round';b.fill(d);b.stroke(d)
  }
  document.body.style.setProperty('--arrow','url('+pointer.toDataURL()+') 2 2, auto');
 const picker=document.getElementById('picker'),list=document.getElementById('list');
 const chiefs=['1d','2c','4c','5c','8b','9b','10b','11b','12b'];
 const maps=Atlas.list.filter(m=>m.enemies.length);
 const params=new URLSearchParams(location.search);
 let state,previous;
 QSound.init({sound:params.get('sound')!=='off'});
 const art=n=>'cast/'+n+'.webp';
 RPG.init({practice:true,state:()=>state,art,battleArt:(n,a,e)=>QEncounter.pose(n,a,e,art),save(){},refresh(){},
   lock:v=>picker.hidden=v,battlePhase:QSound.battlePhase,cue:QSound.cue});
 function trial(id,mode=''){
   const m=maps.find(v=>v.id===id)||Atlas.charts['11b'];
   const rpg=RPG.create();state={map:m.id,ch:m.ch,rpg};previous=[m.id,mode];
   rpg.level=m.ch===1?3:m.ch*3;
   for(const [i,name] of ['唐紫鈴','蘇晚晴','葉秋霜'].entries())if(m.ch>=[2,5,6][i])RPG.join(name);
   RPG.rest();
   for(const p of rpg.party)p.learned=[0,1,2,3].concat(p.learned.includes(4)?[4]:[]);
   if(mode==='rescue')rpg.party[0].hp=0;
   rpg.bag.還魂散=3;
   const index=mode==='pack'||mode==='second'?1:mode==='third'?2:0;
   const opponent=m.enemies[index]||m.enemies[0];
   const point=mode==='east'?[95,55]:mode==='west'?[5,55]:Object.values(m.places)[0];
   const info=QEncounter.make(m,opponent,opponent===m.enemies[0]&&chiefs.includes(m.id),point,rpg.level);
   QEncounter.preload(info,rpg.party);
   QSound.scene(m.id,0);
   RPG.battle(info);
 }
 function option(id,mode,name,note){
   const b=document.createElement('button');b.textContent=name;const small=document.createElement('small');
   small.textContent=note;b.appendChild(small);b.onclick=()=>trial(id,mode);list.append(b);
 }
 option('11b','rescue','回燈閘 · 救援','長風倒地，試用還魂散或續脈引');
 option('1c','pack','霧林野道 · 狼群','長風單人，試用長溪分浪');
 for(const m of maps){
  const squad=QEncounter.make(m,m.enemies[0],chiefs.includes(m.id),null,3*m.ch);
  option(m.id,'',m.name,(squad.boss?'首領 ':'')+squad.name+'　·　敵方 '+(squad.adds.length+1)+' 位');
 }
 document.getElementById('again').onclick=()=>trial(...previous);
 trial(params.get('map'),params.get('mode'));
})();
