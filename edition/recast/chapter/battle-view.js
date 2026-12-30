'use strict';
const BattleView=(()=>{
 let combat,stage,back,menu,animating,attempt,auto,timer;
 function el(tag,cls,text,parent=stage){
   const e=document.createElement(tag);e.className=cls;
   if(text)e.textContent=text;parent.append(e);return e;
 }
 function picture(id,cls,parent){
   const img=el('img',cls,'',parent);
   img.alt='';img.src='chapter/'+id+'.webp';return img;
 }
 function open(c,finish){
   window.music?.battle(true);
   halt();attempt=c;back=finish;animating=false;
   auto=!!c.wild&&Wild.active();
   combat=Duel.create(Gear.stats(c.pack),c.pack,c.enemy);
   stage=document.createElement('section');stage.id='duel';
   $('game').append(stage);
   for(const id of ['hud','marks'])$(id).hidden=true;
   if(c.area&&c.area!=='forest'){
     const ship=c.area==='deck',bg=assets['battle-'+c.area]||assets[c.area];
     const backdrop=el('canvas','battleBack');
     backdrop.width=bg.width;backdrop.height=bg.height;
     backdrop.getContext('2d').drawImage(bg,0,0);
     if(c.enemy.form==='beast')picture('b-wolf','duelist wolf');
     else {
       const foe=el('canvas','duelist wolf human');
       const brush=foe.getContext('2d');
       const [x,w]=({post:[0,366],paper:[366,374],deck:[708,395]})[c.area]||[1103,433];
       // The paper robe flares over the boatman's column above the knee.
       // Select the two silhouettes along the gap, never across a shoe.
       if(assets.rivals){
         foe.width=w;foe.height=790;
         brush.save();brush.translate(-x,-134);
         if(ship||c.area==='paper'){
           const right=ship?1103:366;
           brush.beginPath();brush.moveTo(right,134);brush.lineTo(739,134);
           brush.lineTo(739,651);brush.lineTo(710,713);brush.lineTo(710,925);
           brush.lineTo(right,925);brush.closePath();brush.clip();
         }
         brush.drawImage(assets.rivals,0,0);brush.restore();
       }else{
         foe.width=foe.height=512;
         if(!ship){brush.translate(512,0);brush.scale(-1,1)}
         brush.drawImage(ship?assets.cast2:assets.folk1,1024,0,512,512,0,0,512,512);
       }
       stage.classList.add(ship?'ship':c.area==='post'?'road':c.area==='paper'?'paper':'mirror');
     }
   }else picture('b-wolf','duelist wolf');
   if(c.enemy?.assist)picture('b-zi','duelist zi');
   picture('b-shen','duelist shen');
   el('div','foeRow');el('div','status');
   el('div','recap').setAttribute('aria-live','polite');
   el('nav','commands');
   render();
 }
 function leave(won){
   clearTimeout(timer);auto=false;
   window.music?.battle(false);
   stage.remove();stage=null;
   for(const id of ['hud','marks'])$(id).hidden=false;
   back(won);
 }
 function escape(){
   if(!stage)return;
   if(auto){manual();return}
   if(animating)return;
   if(combat.ended)leave(combat.ended==='won');
   else render(menu==='main'?'retreat':'main');
 }
 function button(id,label,fn,enabled=true){
   const btn=el('button','',label,stage.querySelector('.commands'));
   btn.type='button';btn.dataset.action=id;btn.disabled=!enabled;
   btn.onclick=()=>{if(stage&&!animating&&btn.isConnected){if(auto)manual();fn()}};
 }
 function manual(){
   clearTimeout(timer);auto=false;Wild.stop();
   stage?.querySelector('.autoDuel')?.remove();
   const finish=stage?.querySelector('[data-action=continue]');
   if(finish)finish.textContent='收劍';
   if(stage&&!animating)offerAuto();
 }
 function offerAuto(){
   clearTimeout(timer);
   stage.querySelector('.autoDuel')?.remove();
   if(combat.ended&&!auto)return;
   if(combat.ended==='lost'||(!combat.ended&&Wild.low(combat.hp,combat.hero.hp))){
     if(auto){
       auto=false;Wild.stop();
       stage.querySelector('.recap').textContent='氣血只餘四成，已停下。可用金瘡藥，亦可先退開。';
     }
     return;
   }
   const toggle=el('button','autoDuel',auto?(Wild.active()?'停止掛練':'改用手動'):'自動交手');
   toggle.dataset.action='auto';toggle.setAttribute('aria-pressed',String(auto));
   toggle.onclick=()=>{
     if(auto){manual();return}
     if(!animating&&!combat.ended){auto=true;render()}
   };
   if(auto)timer=setTimeout(()=>{
     if(document.hidden||!stage||!auto||animating)return manual();
     if(combat.ended==='won')return leave(true);
     const action=Wild.tactic(combat);
     if(action)turn(action);else manual();
   },combat.ended?1500:600);
 }
 if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&auto)manual();
 });
 if(typeof window!=='undefined')window.addEventListener('blur',()=>{if(auto)manual()});
 function render(mode='main'){
   const b=combat;
   stage.querySelector('button.retreat')?.remove();
   stage.querySelector('button.support')?.remove();
   if(b.enemy.assist&&!b.ended){
     const ward=b.assistMode==='protect';
     const status=ward?'護心':'破勢';
     const swap=el('button','support','紫鈴 · '+status+'　換招');
     swap.title='偶數回合出手。破勢削去二十點氣勢。護心回復九分氣血，無傷則破勢。';
     swap.onclick=()=>{
       if(animating)return;
       b.assistMode=ward?'strike':'protect';render(menu);
       stage.querySelector('.recap').textContent=ward?'紫鈴逢雙回合破勢，削去二十點氣勢。':'紫鈴逢雙回合護心，回復 9% 氣血。無傷則破勢。';
     };
   }
   menu=mode;const nav=stage.querySelector('.commands');
   nav.className='commands '+(mode==='retreat'?'confirm':mode);nav.replaceChildren();
   const log=stage.querySelector('.recap');
   log.textContent=b.log.map(l=>l.text).join('　')||(attempt.area?(b.enemy.assist?'橫劍借力，紫鈴逢雙回合出手相助。':'看準「'+b.enemy.moves[0]+'」那一招，橫劍可借力回擊。'):(attempt.practice?'試劍不計入行囊。':'')+'牠伏低雙耳，正要撲來。橫劍可卸力。');
   offerAuto();
   const intent=Duel.intent(b);
   stage.style.setProperty('--vital',100*b.hp/b.hero.hp+'%');
   stage.style.setProperty('--resolve',100*b.foe/b.enemy.hp+'%');
   stage.querySelector('.foeRow').textContent='第 '+b.round+' 回合　　'+b.enemy.name+'　'+b.enemy.level+' 級　氣勢 '+b.foe+'／'+b.enemy.hp+'　'+(b.ended?'':intent==='伏耳'?'正伏耳蓄勢':'將要'+intent);
   stage.querySelector('.status').textContent='沈長風　'+b.hero.level+' 級　　氣血 '+b.hp+'／'+b.hero.hp+'　 靈力 '+b.mp+'／'+b.hero.mp;
   if(b.ended){
     nav.className='commands final';
     if(b.ended==='lost'){
       log.textContent='手腕一麻，長風往後退開。此戰未記入行囊。';
       button('retry','重整架勢',()=>{combat=Duel.create(b.hero,attempt.pack,attempt.enemy);render()});
       button('back',attempt.practice?'結束試劍':attempt.area?'暫且退開':'退回山道',()=>leave(false));
     }else {
       const info=el('div','rewards',attempt.practice?'試劍得勝　·　不計入行囊':'歷練 ＋'+b.result.xp+'　錢 ＋'+b.result.coins+' 文',nav);
       for(const [id,name,qty] of [['item-potion','金瘡藥',b.result.potions],['item-fur','霧絨',b.result.fur],['prop-herb',attempt.area?'止血草':'偶得 · 止血草',b.result.herbs]]){
         if(!qty||attempt.practice)continue;
         picture(id,'',info);el('span','',name+' ×'+qty,info);
       }
       if(attempt.wild&&attempt.note)el('span','growthNote',attempt.note,info);
       button('continue',Wild.active()?'收劍停練':'收劍',()=>leave(true));
     }
     return;
   }
   const action=(id,name)=>button(id,name,()=>turn(id),Duel.allowed(b,id));
   const branch=(id,name)=>button(id,name,()=>render(id));
   if(mode==='main'){
     action('attack','攻擊');branch('arts','劍術');action('guard','防禦');
     branch('items','道具');branch('rest','待命');
     const run=el('button','retreat','撤離');run.onclick=()=>{if(auto)manual();escape()};
   }else{
     if(mode==='arts'){
       action('cut','分水斬　重擊　耗 6');
       action('surge',b.hero.level<3?'迴瀾三疊　三級領悟':'迴瀾三疊　強攻　耗 10');
       action('breath','靜水訣　回 15%　耗 4');
       log.textContent=attempt.area?'分水斬由下往上斜斬。敵人蓄勢時，留神下一擊。':'分水斬傷敵，靜水訣調息療傷。防禦能回復靈力。';
     }
     if(mode==='items'){
       action('medicine','金瘡藥 ×'+b.potions+'　回 35% 氣血');
       if(b.herbs)action('herb','止血草 ×'+b.herbs+'　回 20% 氣血');
     }
     if(mode==='rest')action('wait','歇一輪，回 '+Math.max(12,Math.round(b.hero.hp*.05))+' 氣血');
     if(mode==='retreat')button('retreat','放棄這次交手',()=>leave(false));
     branch('main','返回');
   }
 }
 async function turn(id){
   if(!Duel.act(combat,id))return;
   if(combat.result&&!attempt.practice){
     const room=Progression.limit()-attempt.pack.xp;
     combat.result.xp=Math.max(0,Math.min(combat.result.xp,room));
   }
   animating=true;
   stage.querySelectorAll('button:not(.autoDuel[aria-pressed=true])').forEach(b=>b.disabled=true);
   if(combat.ended==='won'&&Duel.claim(combat,attempt)&&!attempt.practice){
     if(!attempt.area){Progression.gain(s);save()}
     if(attempt.wild){
       attempt.note=Wild.settle(s,attempt);
       save();
     }
   }
   for(const entry of combat.log){
     stage.querySelector('.recap').textContent=entry.text;
     if(reduce){if(entry.sound)sound.play(entry.sound);continue}
     const fig=stage.querySelector('.'+entry.actor),dir=entry.actor==='wolf'?-1:1;
     const target=entry.victim&&stage.querySelector('.'+entry.victim);
     const length=target&&entry.actor!=='zi'?32:1.8;
     const delay=n=>new Promise(r=>setTimeout(r,n));
     fig.animate([{translate:'0'},{translate:(length*dir)+'cqw -0.5cqw',offset:.44},{translate:'0'}],{duration:490,easing:'ease-in-out'});
     await delay(175);
     if(entry.sound)sound.play(entry.sound);
     if(target){
       const label=entry.dodged?'閃':(entry.crit?'暴擊 ':'')+(entry.guard?'擋 ':'')+'−'+entry.hit;
       const hit=el('b','hurt '+(entry.crit?'critical':''),label);
       hit.style.left=(target.offsetLeft+target.offsetWidth/2)+'px';
       hit.style.top=target.offsetTop+'px';
       hit.animate([{translate:'-50% 0',opacity:1},{translate:'-50% -4cqw',opacity:0}],{duration:690}).onfinish=()=>hit.remove();
       target.animate([{translate:'0'},{translate:(dir*(entry.dodged?4:1))+'cqw',filter:entry.dodged?'none':'brightness(1.8)'},{translate:'0'}],{duration:225});
     }
     await delay(340);
   }
   stage.querySelector('button.retreat')?.remove();
   animating=false;render();
 }
 return {open,escape};
})();
