'use strict';
// This encounter is a check of resolve. The wolf flees at zero resolve.
// Only the result may be committed to the field. Escape discards the attempt.
const Duel=(()=>{
 const wolf={id:'M001',name:'霧狼',moves:['撲咬','試探','伏耳'],level:1,hp:208,atk:35,def:0,speed:84,dodge:4,crit:6,xp:60};
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 const rate=(actor,opponent)=>({
   dodge:clamp(actor.dodge+.42*(actor.level-opponent.level)+.025*(actor.speed-opponent.speed),1,18),
   crit:clamp(actor.crit+.36*(actor.level-opponent.level)+.034*(actor.level-1),2,25),
   speed:actor.speed*(actor.level>opponent.level?1.1:1)*(1+(actor.haste||0))
 });
 const xp=(exp,higher)=>Math.max(1,Math.round(exp/(1+Math.max(0,higher)*.2)));
 const base=()=>({hp:122,mp:32,potions:2,coins:30,xp:0,level:1,fur:0,herbs:0});
 function create(stats,pack,enemy=wolf){
   return {hero:{...stats,dodge:5,crit:7},hp:pack.hp,mp:pack.mp,potions:pack.potions,herbs:pack.herbs||0,
     enemy,foe:enemy.hp,assistMode:'strike',round:1,ended:'',log:[],result:null};
 }
 const intent=b=>b.enemy.moves[(b.round-1)%3];
 function allowed(b,id){
   if(b.ended)return false;
   switch(id){
    case 'attack':case 'guard':case 'wait':return true;
    case 'surge':return b.hero.level>=3&&b.mp>=10;
    case 'cut':return b.mp>=6;
    case 'breath':return b.hp<b.hero.hp&&b.mp>=4;
    case 'herb':return b.hp<b.hero.hp&&b.herbs>0;
    case 'medicine':return b.hp<b.hero.hp&&b.potions>0;
    default:return false;
   }
 }
 function act(b,id,random=Math.random){
   if(!allowed(b,id))return false;
   b.log=[];
   const a=b.hero,enemy=b.enemy,move=intent(b),events=b.log;
   const strong=move===enemy.moves[0],isWolf=enemy===wolf;
   function strike(source,target,n,guard){
     const dodged=random()*100<rate(target,source).dodge;
     const crit=!dodged&&random()*100<rate(source,target).crit;
     const hit=dodged?0:Math.max(1,Math.round(n*(1-target.def/100)*(guard?.30:1)*(crit?1.5:1)));
     const incoming=source===enemy,victim=incoming?'hp':'foe';
     b[victim]=Math.max(0,b[victim]-hit);
     // The battle view uses 'wolf' for the enemy position, regardless of its portrait.
     const attackSound=incoming?(isWolf||enemy.form==='beast'?'wolf':'slash2'):(id==='surge'?'critical':id==='cut'?'tidecut':'edge');
     events.push({actor:incoming?'wolf':'shen',victim:incoming?'shen':'wolf',hit,crit,dodged,guard,sound:dodged?'dodge':guard?'parry':crit?'critical':attackSound,
       text:(incoming?enemy.name+move:id==='surge'?'長風使出「迴瀾三疊」':id==='cut'?'長風使出「分水斬」':'長風出招')+(dodged?'，閃過了':(crit?'，暴擊':'')+(guard?'，架住':'')+' −'+hit)});
     return !dodged;
   }
   function heal(points,label){
     const n=Math.min(points,a.hp-b.hp);
     b.hp+=n;events.push({actor:'shen',sound:id==='breath'?'stillwater':id==='medicine'?'bottle':'heal',text:label+' ＋'+n});
   }
   function hero(){
    if(id==='guard'){
      const n=Math.min(a.mp-b.mp,Math.ceil(a.mp*.15));b.mp+=n;
      events.push({actor:'shen',text:'橫劍護身，靈力 ＋'+n});
    }else if(id==='wait')events.push({actor:'shen',text:'屏息待機'});
    else if(id==='herb'){b.herbs--;heal(Math.ceil(a.hp*.2),'止血草')}
    else if(id==='medicine'){b.potions--;heal(Math.round(a.hp*.35),'金瘡藥')}
    else if(id==='breath'){b.mp-=4;heal(Math.ceil(a.hp*.15),'靜水訣')}
    else{
      b.mp=id==='surge'?b.mp-10:id==='cut'?b.mp-6:Math.min(a.mp,b.mp+1);
      // Flat of the sword, metal against wood. Landing a parry breaks the charge.
      strike(a,enemy,id==='surge'?a.atk*3.6:id==='cut'?a.atk*2.4:a.atk,false);
    }
   }
   function foe(){
     if(move===enemy.moves[2]){
       events.push({actor:'wolf',text:enemy.name+move+(isWolf?'，蓄勢欲撲':'')});
       return;
     }
     const caught=strike(enemy,a,enemy.atk*(strong?1.45:.66),id==='guard');
     if(caught&&b.hp>0&&strong&&id==='guard'){
       b.foe=Math.max(0,b.foe-38);
       events.push({actor:'shen',victim:'wolf',hit:38,sound:'counter',text:'借力卸勢 −38'});
     }
   }
   const faster=rate(a,enemy).speed>=rate(enemy,a).speed;
   for(const turn of faster?[hero,foe]:[foe,hero]){
     turn();if(!b.hp||!b.foe)break;
   }
   if(enemy.assist&&b.round%2===0&&b.hp&&b.foe){
     if(b.assistMode==='protect'&&b.hp<a.hp){
       const n=Math.min(a.hp-b.hp,Math.ceil(a.hp*.09));
       b.hp+=n;
       events.push({actor:'zi',sound:'heal',text:'紫鈴振鈴護心，氣血 ＋'+n});
     }else{
       b.foe=Math.max(0,b.foe-20);
       events.push({actor:'zi',victim:'wolf',hit:20,sound:'jade',text:'紫鈴甩出銅鈴，擊亂對手步法 −20'});
     }
   }
   if(!b.hp)b.ended='lost';
   else if(!b.foe){
      b.ended='won';
      const earned=xp(enemy.xp,a.level-enemy.level);
      if(enemy.drops){
        b.result={xp:earned};
        for(const [key,chance] of Object.entries(enemy.drops))if(random()<chance)b.result[key]=1;
      }else b.result=isWolf?{xp:earned,fur:1,potions:2,herbs:+(random()<.35)}:{xp:earned,herbs:1};
      b.result.coins=6+enemy.level*3;
   }else{
     b.round++;
     if(id==='wait')heal(Math.max(12,Math.round(a.hp*.05)),'歇定');
   }
   return true;
 }
 function claim(b,story){
   if(story.phase!=='guard'||b.ended!=='won'||!b.result||story.won)return false;
   story.won=true;
   Object.assign(story.pack,{hp:b.hp,mp:b.mp,potions:b.potions,herbs:b.herbs});
   for(const [field,n] of Object.entries(b.result))story.pack[field]=(story.pack[field]??0)+n;
   return true;
 }
 return {wolf,base,create,rate,intent,xp,allowed,act,claim};
})();
if(typeof module!=='undefined')module.exports=Duel;
