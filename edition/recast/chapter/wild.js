'use strict';
// Wild duels have a scratch pack of their own. Their victory or withdrawal
// cannot set the guard, rescue, lamp or chapter flags in the main story.
const Wild=(()=>{
 const ranges={
   forest:[
     ['thorn','棘背狼',1,89,17,81,38,['撲喉','探爪','伏耳'],{herbs:1,fur:.22}],
     ['grey','灰鬃狼',2,118,20,94,51,['撲身','掃尾','伏身'],{fur:1,herbs:.4}],
     ['wind','逐風狼',3,142,22,119,68,['躍撲','疾咬','繞步'],{herbs:1,potions:.3}]
   ],
   grotto:[
     ['rock','伏岩狼',2,131,20,84,55,['撲肩','扯袖','伏身'],{herbs:1,fur:.55}],
     ['echo','回聲狼影',3,156,24,102,76,['追影','咬足','斂息'],{potions:.5,herbs:1}],
     ['night','玄鬃狼王',4,202,30,117,112,['裂石撲','噬腕','磨爪'],{potions:1,fur:1}]
   ]
 };
 function choose(area,rng=Math.random){
   const roll=rng();
   const [id,name,level,hp,atk,speed,xp,moves,drops]=ranges[area][roll<.5?0:roll<.85?1:2];
   return {id,name,level,hp,atk,speed,xp,moves,drops,form:'beast',dodge:3,crit:4,def:0};
 }
 // The first stretch after entering or escaping is always safe. Standing
 // still, zooming and walking against a wall never roll for an encounter.
 function trail(rng=Math.random){
   let left;
   function next(escape=false){left=(escape?285:145)+Math.floor(120*rng())}
   function walk(d){
     if(!Number.isFinite(d)||d<=0)return false;
     left-=d;
     if(left>0)return false;
     next();return true;
   }
   next();return {next,walk};
 }
 const distanceLeft=trail();
 const low=(hp,max)=>hp<=Math.ceil(max*.4);
 function tactic(b){
   if(b.ended||low(b.hp,b.hero.hp))return null;
   if(b.foe<=Math.floor(b.hero.atk*(1-b.enemy.def/100)))return 'attack';
   if(Duel.intent(b)===b.enemy.moves[0])return 'guard';
   if(Duel.allowed(b,'surge')&&b.foe>b.hero.atk*2.4)return 'surge';
   return Duel.allowed(b,'cut')?'cut':'attack';
 }
 function settle(state,round){
   if(!round.wild||!round.won||round.settled||round.area!==state.place)return '';
   round.settled=true;
   const c=state.story;
   Object.assign(c.pack,round.pack);
   c.bouts??={};c.bouts[round.area]=(c.bouts[round.area]||0)+1;
   return Progression.gain(state);
 }
 let running=false,pending,button,lastMap;
 function refresh(){
   if(!button)return;
   button.setAttribute('aria-pressed',String(running));
   button.textContent=running?'收劍停練':'野外遇敵 · 掛練';
 }
 function stop(){
   clearTimeout(pending);pending=null;running=false;refresh();
 }
 function unsafe(state){return low(state.story.pack.hp,Gear.stats(state.story.pack).hp)}
 function battle(state){
   if(busy()||gate||!ranges[state.place])return stop();
   const area=state.place;
   const round={area,phase:'guard',wild:true,pack:{...state.story.pack},enemy:choose(area)};
   halt();tell('');
   Chapter.match(round,won=>{
     distanceLeft.next(!won);
     if(!won){stop();tell('退到避風處，趁狼群未追來，先行離開。',2200);return}
     const note=round.note||'';
     update();
     const exhausted=unsafe(state);
     if(exhausted||state.story.pack.level>=Progression.cap())stop();
     tell((running?'再候一陣。':'長風收劍。')+note+(exhausted?'氣血不足，先歇一歇。':''),1700);
     if(running)pending=setTimeout(()=>{
       if(!running||state!==s||state.place!==area||busy()||gate||document.hidden||unsafe(state))return stop();
       battle(state);
     },1900);
   });
 }
 function training(state){
   if(running){stop();tell('長風收勢，稍歇片刻。',1200);return}
   if(busy()||gate||!ranges[state.place])return;
   if(unsafe(state))return tell('氣血所餘不多，先療傷再來。',2000);
   speak(['|此地有狼群出沒。留在原處練劍，會接連迎戰。氣血只餘四成便停手，藥物須親手用。'],[
     ['留在此處掛練',()=>{running=true;refresh();battle(state)}],
     ['照常趕路',()=>{}]
   ]);
 }
 function mount(state){
   lastMap=state.place;
   if(!button){
     button=document.createElement('button');button.id='wildTrain';button.type='button';
     button.onclick=()=>training(s);$('hud').append(button);
     window.addEventListener('blur',stop);
     document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
     window.addEventListener('keydown',e=>{if(e.key==='Escape'&&!Chapter.overlay())stop()});
   }
   button.hidden=!state.story||!ranges[state.place];
   button.classList.toggle('cave',state.place==='grotto');
   refresh();
 }
 function reset(){
   stop();distanceLeft.next();
   if(typeof document!=='undefined')mount(s);
 }
 function step(state,distance){
   if(lastMap!==state.place)reset();
   if(!ranges[state.place]||!state.story||busy()||gate||distance<=0)return;
   if(running)stop();
   if(target||leg||unsafe(state))return;
   if(spots.some(a=>(a.kind==='exit'||a.kind==='foe')&&distanceNear(state,a.dest)))return;
   if(distanceLeft.walk(distance))battle(state);
 }
 function distanceNear(a,b){return b&&Math.hypot(a.x-b.x,a.y-b.y)<37}
 return {step,reset,stop,training,active:()=>running,settle,choose,trail,tactic,low};
})();
if(typeof module!=='undefined')module.exports=Wild;
