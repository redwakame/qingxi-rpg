/* 青溪渡 • 聲景。三路音量，音樂、環境各只保留一個播放位置。 */
(() => {
 'use strict';
 const zones={
  '1e':'vault grotto','2d':'trail pass','3d':'vault port','3e':'harbor inn','4d':'trail port','4e':'vault grotto',
  '5d':'vault brook','6d':'trail pine','7d':'vault grotto','7e':'trail inn','8d':'vault brook','9d':'vault grotto',
  '9e':'lantern street','10d':'willow street','11d':'lantern brook','12d':'lantern port',
  '1a':'willow brook','1b':'harbor street','1c':'trail pine','1d':'vault grotto',
  '2a':'trail pine','2b':'willow street','2c':'trail pass',
  '3a':'harbor port','3b':'trail port','3c':'vault brook',
  '4a':'harbor port','4b':'trail port','4c':'vault port',
  '5a':'willow inn','5b':'trail pine','5c':'vault grotto',
  '6a':'harbor street','6b':'trail pass','6c':'trail street',
  '7a':'trail pass','7b':'trail pine','7c':'vault pass',
  '8a':'lantern street','8b':'trail brook','8c':'vault grotto',
  '9a':'harbor street','9b':'trail street','9c':'vault inn',
  '10a':'vault inn','10b':'vault grotto','10c':'lantern pass',
  '11a':'willow inn','11b':'trail port','11c':'lantern brook',
  '12a':'lantern port','12b':'vault pass','12c':'lantern grotto'
 };
 const titles={willow:'柳岸春早',harbor:'百舸趕集',trail:'山徑聽風',vault:'石上留聲',duel:'短兵相接',storm:'風雷動',lantern:'一燈照歸人'};
 const defaults={music:50,ambi:36,fx:70},vol={...defaults};
 const keep=new Set('page select guard jade heal coins meow bird stonewalk woodwalk step cavern water door'.split(' '));
 const url=id=>'sounds/'+(keep.has(id)?'':'silk/')+id+'.mp3';
 let field='',ambient='',upstairs=false,mode='field',talk=false,vow=false,muted=false,started=false,hidden=document.hidden;
 let ctx,output,epoch=0,action=0;
 const buses={},live={},positions=new Map(),pending=new Map(),decoding=new Map(),fail=new Set();
 const pool={music:new Map(),ambi:new Map(),fx:new Map()},effects=new Set(),tails=new Set(),recent=new Map();
 const plan=()=>({
  music:mode==='result'?'':mode==='fight'?'duel':mode==='boss'?'storm':vow?'lantern':field,
  ambi:ambient
 });
 const ready=()=>!!ctx&&started&&!muted&&!hidden;
 function level(node,v,fade=.05){
  const t=ctx.currentTime,p=node.gain;
  if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);
  else {const v0=p.value;p.cancelScheduledValues(t);p.setValueAtTime(v0,t)}
  p.linearRampToValueAtTime(v,t+fade)
 }
 function gain(dst,value){
  const g=ctx.createGain();g.gain.value=value;g.connect(dst);return g
 }
 function volume(bus,value){
  if(!Object.hasOwn(defaults,bus)||!Number.isFinite(+value))return;
  vol[bus]=Math.round(Math.max(0,Math.min(100,+value)));
  if(ctx){level(buses[bus],vol[bus]/100);sync()}
 }
 function activate(e){
  if(!e.isTrusted||hidden||e.repeat)return;
  if(!ctx){
   const AudioEngine=window.AudioContext||window.webkitAudioContext;
   if(!AudioEngine)return;
   try{ctx=new AudioEngine({latencyHint:'interactive'})}catch{return}
   // Gentle peak protection when several attacks land at once.
   output=ctx.createDynamicsCompressor();
   output.threshold.value=-5;output.knee.value=5;output.ratio.value=6;
   output.attack.value=.003;output.release.value=.15;output.connect(ctx.destination);
   for(const k in vol)buses[k]=gain(output,vol[k]/100)
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{});
  if(!started){started=true;sync()}
  else if(fail.size)sync()
 }
 async function load(id,bus){
  const list=pool[bus];
  if(list.has(id)){const a=list.get(id);list.delete(id);list.set(id,a);return a}
  if(decoding.has(id))return decoding.get(id);
  const promise=(async()=>{
   try{
    const r=await fetch(url(id));if(!r.ok)throw Error(r.status);
    const buffer=await ctx.decodeAudioData(await r.arrayBuffer());
    list.set(id,buffer);fail.delete(id);
    const cap=bus==='fx'?48:bus==='music'?2:3;
    while(list.size>cap)list.delete(list.keys().next().value);
    return buffer
   }catch{fail.add(id);return null}
   finally{decoding.delete(id)}
  })();
  decoding.set(id,promise);return promise
 }
 function silence(s,fade=0){
  if(fade>0)level(s.g,0,fade);
  s.src.stop(ctx.currentTime+fade)
 }
 function stopBus(k,fade){
  const s=live[k];if(!s)return;
  // The field tune continues from its previous phrase after a fight.
  if(!['duel','storm'].includes(s.id))positions.set(s.id,(s.offset+ctx.currentTime-s.t)%s.src.buffer.duration);
  tails.add(s);silence(s,fade);delete live[k]
 }
 function amount(k){
  if(k==='music')return talk ? .54:1;
  return (upstairs ? .43:1)*(talk ? .64:mode==='field'?1:mode==='result' ? .75:.26)
 }
 function sync(){
  if(!ctx)return;
  const target=plan();
  for(const k of ['music','ambi']){
   const id=target[k],fade=mode==='field'?(k==='music' ? .95:.66):.27;
   if(!ready()||!id||!vol[k]){
    pending.delete(k);stopBus(k,ready()&&vol[k]?fade:0);continue
   }
   if(live[k]?.id===id){
    pending.delete(k);level(live[k].g,amount(k),.29);continue
   }
   if(pending.get(k)===id)continue;
   pending.set(k,id);
   // Never leave the boss score playing underneath post-battle lines.
   if(k==='music'&&mode!=='field')stopBus(k,.24);
   load(id,k).then(buf=>{
    if(pending.get(k)!==id||!ready()||plan()[k]!==id)return;
    pending.delete(k);
    if(!buf){stopBus(k,.4);return}
    stopBus(k,fade);
    const src=ctx.createBufferSource(),g=gain(buses[k],0),offset=positions.get(id)||0;
    src.buffer=buf;src.loop=true;src.connect(g);
    const s=live[k]={id,src,g,t:ctx.currentTime,offset};
    src.onended=()=>{tails.delete(s);src.disconnect();g.disconnect()};
    src.start(s.t,offset);level(g,amount(k),fade)
   })
  }
 }
 function clear(){
  epoch++;pending.clear();recent.clear();
  for(const s of [...effects,...tails])silence(s);
  stopBus('music',0);stopBus('ambi',0)
 }
 function mute(value){
  muted=!!value;
  if(muted)clear();else sync()
 }
 function visibility(paused){
  if(paused===hidden)return;
  hidden=paused;
  if(paused)clear();
  else if(ctx){
   if(ctx.state!=='running')ctx.resume().catch(()=>{});
   sync()
  }
 }
 function scene(id,room=0){
  [field,ambient]=(id==='1a'&&room?'willow inn':zones[id]||'willow brook').split(' ');
  upstairs=id==='1a'&&room===2;
  sync()
 }
 function dialogue(active,theme=false){
  talk=!!active;vow=talk&&!!theme;sync()
 }
 function battlePhase(phase,info={}){
  action++;
  mode=phase==='start'?(info.boss?'boss':'fight'):phase==='end'?'field':'result';
  sync()
 }
 const cues={
  bronze:[['ring',.42],['ring',.15,.44]],
  open:[['page',.63]],close:[['select',.19]],tab:[['select',.13]],denied:[['guard',.20]],
  buy:[['coin',.65]],sell:[['coins',.68]],equip:[['buckle',.78]],item:[['elixir',.4],['heal',.18,.08]],
  brew:[['smelt',.41],['bubbles',.46,.2],['crystal',.25,1.14]],
  herb:[['herb',.71]],get:[['coin',.54]],chest:[['chest',.54],['coin',.45,.32]],
  puzzle:[['puzzle',.78],['ring',.29,.35]],lamp:[['smelt',.4],['wish',.67,.22]],
  meow:[['meow',.36]],cave:[['cavern',.36]],boat:[['water',.28]],woods:[['bird',.18]],
  door:[['door',.27]],woodwalk:[['woodwalk',.24]],stonewalk:[['stonewalk',.34]],step:[['step',.22]],
  guard:[['block',.36]],win:[['jade',.33],['coin',.42,.23]],lose:[['fall',.52]],escape:[['flick',.36]]
 };
 const attacks={'劍':'cut','鈴':'bells','針':'darts','盾':'bash'};
 const moves={
  飛泉斷浪:[['flick',.55],['blade',.51,.04]],橫舟式:[['cut',.52],['block',.34,.15]],
  叩泉式:[['blade',.48],['bash',.32,.16]],九曲潮音:[['cut',.56],['frost',.41],['blade',.36,.19]],
  月下清鈴:[['bells',.42]],引靈鈴:[['bells',.32],['ring',.22,.22]],
  破甲符:[['kindle',.57],['blow',.38,.18]],狐火千燈:[['bells',.33],['kindle',.65],['thunder',.32,.17]],
  青蘿引春:[['darts',.52],['heal',.23,.12]],凝露訣:[['darts',.51],['frost',.46]],
  百草生:[['herb',.57],['crystal',.33,.09]],續脈引:[['ring',.26],['heal',.27,.13]],
  破陣盾:[['bash',.57],['blow',.35,.18]],回身援護:[['block',.41],['bash',.36,.1]],
  金城陣:[['block',.46],['thunder',.31,.11]],鎮岳:[['bash',.55],['thunder',.48,.12]]
 };
 // Each opponent's regular hit and special use the material of the attack.
 const foes={
  霧狼:['claw','blow'],棘背狼:['blow','claw'],攔路人:['flick','cut'],回聲狼影:['claw','frost'],
  銜印紙鷂:['darts','flick'],剪紙魘:['cut','herb'],持槌船工:['bash','block'],碑中影:['ring','crystal'],
  赤背水蠍:['buckle','darts'],食墨蠹:['herb','claw'],毒蕈獸:['herb','frost'],劫車刀客:['cut','blade'],
  寨中武師:['blow','bash'],伏倉弩手:['quiver','darts'],雪魈:['frost','thunder'],吞聲魈:['flick','fall'],
  鏽劍靈:['blade','block'],掘渠傀:['bash','thunder'],私販:['flick','blade'],牽燈偶:['darts','kindle'],
  引雷獸:['ring','thunder'],逆流蛟:['claw','water'],渦螺:['blow','water'],無相:['crystal','frost'],夜遊火:['kindle','smelt']
 };
 function sequence(key,d){
  if(key==='item'&&['breath','breathe'].includes(d.style))return [['heal',.27]];
  if(d.skill&&moves[d.skill]&&key!=='hurt')return moves[d.skill];
  if(key==='skill'||key==='hit')return [[attacks[d.weapon]||'cut',d.weapon==='鈴' ? .26:.47]];
  if(key==='hurt'){
   if(d.guarded)return [['block',.36]];
   const [light,strong]=foes[d.enemy]||(d.kind==='人'?['flick','blade']:['claw','blow']);
   return d.heavy?[[light,.34],[strong,.39,.12]]:[[light,.33]]
  }
  return cues[key]||[]
 }
 function cue(key,volume,d={}){
  if(!ready()||!vol.fx)return;
  const step=/walk|step/.test(key),now=performance.now(),ver=epoch,round=action;
  if(now-(recent.get(key)??-Infinity)<(step?125:key==='denied'?210:65))return;
  recent.set(key,now);
  const parts=sequence(key,d);
  Promise.all(parts.map(([id])=>load(id,'fx'))).then(buffers=>{
   if(ver!==epoch||round!==action||!ready()||!vol.fx||performance.now()-now>(step?155:650))return;
   const t=ctx.currentTime;
   parts.forEach(([,v,delay=0],i)=>{
    if(!buffers[i])return;
    if(effects.size>=14){const oldest=effects.values().next().value;silence(oldest,.015);effects.delete(oldest)}
    const src=ctx.createBufferSource(),g=gain(buses.fx,volume??v),s={src,g};
    src.buffer=buffers[i];src.connect(g);effects.add(s);
    src.onended=()=>{effects.delete(s);src.disconnect();g.disconnect()};src.start(t+delay)
   })
  })
 }
 function init(state){
  muted=state.sound===false;
  for(const k in vol)volume(k,state.vol?.[k]??defaults[k]);
  for(const evt of ['pointerdown','touchend','keydown','click'])window.addEventListener(evt,activate,{capture:true,passive:true});
  document.addEventListener('visibilitychange',()=>visibility(document.hidden));
  window.addEventListener('pagehide',()=>visibility(true));
  window.addEventListener('pageshow',()=>visibility(document.hidden))
 }
 function inspect(){
  const p=plan();
  return {...p,title:titles[p.music],mode,dialogue:talk,muted,vol:{...vol},playing:ctx?.state==='running'?Object.keys(live).length:0,failed:[...fail]}
 }
 window.QSound={init,scene,dialogue,battlePhase,cue,inspect,mute,volume}
})();
