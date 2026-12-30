const quickMoves={
  霧狼:'探爪',棘背狼:'側身撞',攔路人:'掃腿',回聲狼影:'追影咬',
  銜印紙鷂:'啄擊',剪紙魘:'剪紙刃',持槌船工:'落槌',碑中影:'墨痕',
  赤背水蠍:'夾鉗',食墨蠹:'噬咬',毒蕈獸:'撒孢',劫車刀客:'斜劈',
  寨中武師:'寸拳',伏倉弩手:'發矢',雪魈:'擲冰',吞聲魈:'掩喉',
  鏽劍靈:'劍刺',掘渠傀:'鑿擊',私販:'袖刃',牽燈偶:'拋線',
  引雷獸:'觸角生電',逆流蛟:'擺尾',渦螺:'殼撞',無相:'抹名',夜遊火:'燙灼'
};
// 0–3 保留舊存檔的故事招式編號。第 4 式在指定等級學會，與任務獎勵分開。
const areaMoves={
  沈長風:[2,'長溪分浪',7,'tide','劍氣分流，斬擊全體敵人。'],
  唐紫鈴:[6,'四野聞鈴',9,'chime','震傷全體敵人，各消去 3 點靈力或體力。'],
  蘇晚晴:[15,'杏雨飛針',10,'needles','銀針散射全體敵人，為傷勢最重的同伴回復兩成氣血。'],
  葉秋霜:[18,'橫掃千軍',10,'sweep','橫盾掃過敵陣，替每名敵人留下 1 次破甲。']
};
const ultimates={
  沈長風:['一劍截江','穿透單體防禦，留下 3 次破甲。','one','torrent'],
  唐紫鈴:['萬燈回響','震擊全體敵人，並打斷本輪重招。','all','chorus'],
  蘇晚晴:['春滿人間','全隊存活者回復六成氣血與 12 點靈力。','team','blossom'],
  葉秋霜:['不動如山','重擊一敵，全隊本輪減傷八成。','one','bastion']
};
for(const n of names)cast[n].moves[4]=areaMoves[n].slice(1);
function learnArea(s){
  for(const p of s.party){
    const rule=areaMoves[p.name];
    if(rule&&s.level>=rule[0]&&!p.learned.includes(4))p.learned.push(4);
  }
}
function teachStorySkill(s){
  // 依已學的故事招式數選人，排除等級招式，避免舊檔漏學或重複領同一式。
  const options=s.party.map(p=>({p,missing:[0,1,2,3].filter(i=>!p.learned.includes(i))}))
    .sort((a,b)=>b.missing.length-a.missing.length);
  if(!options[0]?.missing.length)return '';
  const {p,missing:[i]}=options[0];
  p.learned.push(i);p.learned.sort((a,b)=>a-b);
  return p.name+'習得「'+cast[p.name].moves[i][0]+'」';
}
// 重招的附帶效果獨立於章節招式名。同一種敵人換地區後仍保有其戰鬥特性。
const traits={
  霧狼:'pierce',棘背狼:'stagger',攔路人:'stagger',回聲狼影:'drain',銜印紙鷂:'arc',剪紙魘:'drain',
  持槌船工:'stagger',碑中影:'siphon',赤背水蠍:'pierce',食墨蠹:'drain',毒蕈獸:'siphon',劫車刀客:'pierce',
  寨中武師:'stagger',伏倉弩手:'arc',雪魈:'arc',吞聲魈:'drain',鏽劍靈:'pierce',掘渠傀:'arc',
  私販:'pierce',牽燈偶:'siphon',引雷獸:'arc',逆流蛟:'arc',渦螺:'stagger',無相:'drain',夜遊火:'siphon'
};
const traitText={pierce:'穿甲',stagger:'削減氣勢',drain:'損耗靈力',siphon:'傷敵回氣血',arc:'波及鄰位'};
function makeEnemy(spec,n,index,total){
  const level=limit(Math.floor(Number(spec.level)||1),1,99),boss=!!spec.boss;
  const name=spec.name||'無名客';
  const human=spec.kind==='人'||/(賊|匪|匠|船工|弩手|私販|捕快|幫眾|攔路|刺客|守衛|兵|哨|武師|押運|刺史|侍衛|刀客|家丁|鏢師|術士|殺手)/.test(name);
  const plated=/(甲|盾|岩|鐵|石|傀|螺)/.test(name),swift=/(狼|豹|鷹|狐|鳥|隼|蝶|蛇)/.test(name);
  // 護衛的氣血和傷害按陣容分攤。先扣防禦再算倍率，避免後期護衛永遠只能打 1 點。
  const share=index?(total===2?.45:.36):total===1?1:total===2?.89:.82;
  const damageScale=index?(total===2?.58:.48):total===1?1:total===2?.84:.75;
  const maxHp=Math.round((64+level*11)*(1+.66*(n-1))*(boss?(n===1?1.58:2.15):1)*(plated?1.12:swift?.9:1)*share);
  const maxMp=(boss?17:9)+Math.floor(level*.7);
  const heavy=spec.skill?.name||String(spec.skill||'')||(human?'橫掃千軍':plated?'碎岩擊':swift?'霜牙追月':'霧中突襲');
  const trait=traits[name]||'pierce';
  return {name,level,boss,index,kind:human?'人':'魔物',resource:human?'體力':'靈力',art:spec.art,background:spec.background,loot:spec.loot,place:spec.place,
    maxHp,maxMp,hp:maxHp,mp:maxMp,atk:Math.round((15+level*2.56)*(boss?1.09:1)),def:Math.floor(3+level*1.54)+(plated?2:0),
    attack:quickMoves[name]||(human?'探手':'撲擊'),heavy,interval:boss||swift?2:3,cost:human?5:6,
    trait,effect:traitText[trait],stage:1,damageScale,breach:0,weak:false,power:false,target:null};
}
function setupRound(f){
  const live=f.s.party.filter(p=>p.hp>0);
  f.turn=f.s.party.indexOf(live[0]);
  f.guard=new Set();f.cover=null;f.dodge=new Set();
  for(const e of f.enemies){
    e.weak=false;
    e.target=live[(f.round-1+e.index)%live.length]||null;
    // 錯開增援出重招的回合。首領換段後每輪都能蓄力，直至耗盡資源。
    e.power=!!e.hp&&e.mp>=e.cost&&(e.stage===2||(f.round+e.index)%e.interval===0);
  }
}
function encounter(spec,win,lose){
  const s=JSON.parse(JSON.stringify(data()));
  const roster=s.party,away=host.away?.();
  if(away&&roster.length>1)s.party=roster.filter(p=>p.name!==away);
  if(!s.party.some(p=>p.hp>0))s.party[0].hp=1;
  const troops=[spec,...(spec.adds||[]).slice(0,2)];
  const enemies=troops.map((entry,i)=>makeEnemy(entry,s.party.length,i,troops.length));
  const f={s,roster,enemies,e:enemies[0],win,lose,round:1,log:[],auto:false,page:'act',busy:false,phase:'play',
    morale:s.party.map(()=>20),lastDodge:s.party.map(()=>-1),
    get target(){return this.e.target},get power(){return this.e.power},get breach(){return this.e.breach},get weak(){return this.e.weak}};
  setupRound(f);return f;
}
function addLog(f,msg){f.log.push(msg);if(f.log.length>8)f.log.shift();}
function heal(p,h,m,l){
  const old=p.hp,a=stats(p,l);
  p.hp=Math.min(a.maxHp,p.hp+Math.max(0,Math.round(h)));
  p.mp=Math.min(a.maxMp,p.mp+Math.max(0,Math.round(m)));return p.hp-old;
}
function canSkill(s,i,skill){
  const p=s.party[i],act=cast[p.name].moves[skill];
  if(!act||!p.hp||!p.learned.includes(skill)||act[1]>p.mp)return false;
  if(act[2]==='revive')return s.party.some(p=>!p.hp);
  if(act[2]==='cure')return s.party.some(p=>p.hp&&p.hp<stats(p,s.level).maxHp);
  return true;
}
function ability(f,key,arg){
  const {s,turn}=f,p=s.party[turn],a=stats(p,s.level);
  let name='',desc='',cost=0,scope='self',reason='',style=key;
  switch(key){
    case 'strike':name='普攻';desc='攻擊一名敵人，回復 2 點靈力。';scope='one';style='normal';break;
    case 'guard':name='守勢';desc='本輪減傷八成，回復 5 點靈力。';break;
    case 'breath':name='調息';desc='回復自身 38% 氣血。';cost=4;if(p.hp===a.maxHp)reason='氣血已滿';break;
    case 'dodge':
      name='閃避';desc='避開本輪所有攻擊，下輪無法再閃避。';
      if(f.round-f.lastDodge[turn]<2)reason='下輪可再閃避';
      break;
    case 'ultimate':
      [name,desc,scope,style]=ultimates[p.name];
      if(f.morale[turn]<100)reason='氣勢未滿';
      else if(scope==='team'&&!s.party.some(t=>t.hp&&(t.hp<stats(t,s.level).maxHp||t.mp<stats(t,s.level).maxMp)))reason='全隊狀態已滿';
      break;
    case 'skill':{
      const move=cast[p.name].moves[arg];
      if(!move){reason='尚未習得';break}
      [name,cost,style,desc]=move;
      scope=style==='revive'?'down':style==='cure'?'team':arg===4?'all':'one';
      if(!p.learned.includes(arg))reason='尚未習得';
      else if(!canSkill(s,turn,arg))reason=scope==='down'?'無人倒下':'氣血已滿';
      break;
    }
    case 'use':
      name=arg;desc=goods[name]?.desc||'';scope=goods[name]?.revive?'down':'one';
      if(!s.party.some(t=>canTake(s,name,t,true)))reason='無可用對象';
      break;
    default:reason='招式不存在';
  }
  if(p.mp<cost)reason='靈力不足';
  if(!p.hp||f.phase!=='play')reason='無法行動';
  return {name,desc,cost,scope,style,reason,enabled:!reason};
}
function changeMorale(f,i,n){f.morale[i]=limit(f.morale[i]+n,0,100)}
function battleHit(side,index,label,positive=false,dodge=false){return {side,index,label,positive,dodge}}
function playerMove(f,key,arg,to){
  const {s,turn}=f,p=s.party[turn];
  if(!p?.hp||f.phase!=='play')return;
  const {enabled,style,name,cost,scope}=ability(f,key,arg);
  if(!enabled)return;
  const a=stats(p,s.level),hits=[];
  const text=(i,msg)=>hits.push(battleHit('hero',i,msg,true));
  const valid=(q)=>key==='use'?canTake(s,arg,q,true):scope==='down'?!q.hp:q.hp>0;
  const options=key==='use'||scope==='down'?s.party:f.enemies;
  if(to==null)to=options.findIndex(valid);
  if((scope==='one'||scope==='down')&&(!options[to]||!valid(options[to])))return;
  const allyMove=key==='use'||scope==='team'||scope==='self'||scope==='down';
  const action={hits,style,to:allyMove?(key==='use'||scope==='down'?to:turn):-1,skill:key==='skill'||key==='ultimate'||key==='strike'?name:'',label:name,
    cue:key==='guard'||key==='dodge'?'guard':allyMove?'item':key==='strike'?'hit':'skill'};
  const restore=(i,h,m=0)=>{
    const t=s.party[i],old=t.mp,gain=heal(t,h,m,s.level);
    if(gain||t.mp!==old)text(i,[gain?'+'+gain:'',t.mp>old?'靈 +'+(t.mp-old):''].filter(Boolean).join(' '));
    return gain;
  };
  if(key==='use'){
    const t=s.party[to],h=t.hp,m=t.mp;
    const msg=take(s,arg,t,true);if(!msg)return;
    text(to,[t.hp>h?'+'+(t.hp-h):'',t.mp>m?'靈 +'+(t.mp-m):''].filter(Boolean).join(' '));
    addLog(f,p===t?msg:p.name+'相助，'+msg);
    return action;
  }
  p.mp-=cost;
  changeMorale(f,turn,key==='ultimate'?-100:key==='strike'?26:key==='skill'?24:key==='guard'?20:0);
  if(key==='guard'){
    f.guard.add(p);heal(p,0,5,s.level);text(turn,name);
    addLog(f,p.name+'守住身前，本輪減傷八成。');return action;
  }
  if(key==='dodge'){
    f.dodge.add(p);f.lastDodge[turn]=f.round;text(turn,name);
    addLog(f,p.name+'錯步閃避，本輪免傷。');return action;
  }
  if(key==='breath'){
    const h=restore(turn,a.maxHp*.38);addLog(f,p.name+'調息，氣血 +'+h+'。');return action;
  }
  if(scope==='down'){
    const t=s.party[to];restore(to,stats(t,s.level).maxHp*.5);
    addLog(f,p.name+'使出「'+name+'」，扶起了'+t.name+'。');return action;
  }
  if(scope==='team'){
    for(const [i,t] of s.party.entries())if(t.hp)restore(i,stats(t,s.level).maxHp*(style==='blossom'?.6:.4),style==='blossom'?12:0);
    addLog(f,p.name+'使出「'+name+'」，眾人傷勢稍緩。');return action;
  }
  const victims=scope==='all'?f.enemies.filter(q=>q.hp):[f.enemies[to]];
  const scales={normal:1,pierce:1.85,brace:1.5,breach:1.52,surge:3,weaken:1.6,echo:1.5,spring:1.48,cover:1.6,howl:1.7,
    tide:1.45,chime:1.36,needles:1.3,sweep:1.32,torrent:3.45,chorus:2.45,bastion:3};
  const notes=[];
  let sum=0;
  for(const e of victims){
    const scale=style==='finish'?(e.hp*2<e.maxHp?3.75:2.15):scales[style];
    let power=a.atk*scale-e.def*(style==='torrent'?0:style==='pierce'?.5:1);
    if(e.breach>0){power*=1.4;e.breach--}
    const hit=Math.min(e.hp,Math.max(1,Math.round(power)));
    e.hp-=hit;sum+=hit;
    hits.push(battleHit('enemy',e.index,'−'+hit));
    if(!e.hp){notes.push(e.name+'敗退');continue}
    if(e.boss&&e.stage===1&&e.hp*2<=e.maxHp){
      e.stage=2;e.mp=Math.min(e.maxMp,e.mp+e.cost);
      notes.push(e.name+'變招，重招加快');
    }
    switch(style){
      case 'breach':case 'torrent':e.breach=3;notes.push('破甲');break;
      case 'sweep':e.breach=Math.max(1,e.breach);break;
      case 'weaken':e.weak=true;notes.push('削弱');break;
      case 'howl':case 'chime':case 'chorus':
        e.mp=Math.max(0,e.mp-(style==='chime'?3:6));
        if(e.power&&(style!=='chime'||e.mp<e.cost)){e.power=false;notes.push('斷招')}
        break;
    }
  }
  switch(style){
    case 'normal':heal(p,0,2,s.level);break;
    case 'brace':f.guard.add(p);notes.push('架劍護身');break;
    case 'cover':f.cover=p;notes.push('援護');break;
    case 'bastion':for(const t of s.party)if(t.hp)f.guard.add(t);notes.push('全隊守勢');break;
    case 'spring':for(const [i,t] of s.party.entries())if(t.hp)restore(i,a.atk*.74);break;
    case 'echo':for(const [i,t] of s.party.entries())if(t!==p&&t.hp)restore(i,0,5);break;
    case 'needles':{
      const weakest=s.party.map(t=>stats(t,s.level)).reduce((k,t,i,all)=>t.hp&&(!all[k].hp||t.hp/t.maxHp<all[k].hp/all[k].maxHp)?i:k,turn);
      restore(weakest,stats(s.party[weakest],s.level).maxHp*.2);
      break;
    }
  }
  action.label='−'+sum;
  addLog(f,p.name+'「'+name+'」傷敵 '+sum+'。'+[...new Set(notes)].join('、'));
  return action;
}
function enemyMove(f,i=0){
  const {s}=f,e=f.enemies[i];
  if(!e?.hp||f.phase!=='play')return;
  if(!e.target?.hp)e.target=s.party.find(p=>p.hp);
  if(!e.target)return;
  const defended=f.cover?.hp&&!f.dodge.has(e.target);
  const target=defended?f.cover:e.target,to=s.party.indexOf(target);
  const heavy=e.power&&e.mp>=e.cost,skill=heavy?e.heavy:e.attack;
  if(heavy)e.mp-=e.cost;else e.mp=Math.min(e.maxMp,e.mp+3);
  const hits=[],notes=[];
  function hitAt(t,scale){
    const index=s.party.indexOf(t),guarded=f.guard.has(t);
    if(f.dodge.has(t)){
      hits.push(battleHit('hero',index,'閃避',true,true));
      notes.push(t.name+'閃過');return 0;
    }
    const b=stats(t,s.level),armor=b.def*(heavy&&e.trait==='pierce'?.7:1);
    const dmg=(e.atk*(heavy?1.68:1)-armor)*e.damageScale*(e.stage===2?1.12:1)*scale;
    const protect=guarded?.2:defended&&t===target?.4:1;
    const hit=Math.min(t.hp,Math.max(1,Math.round(dmg*(e.weak?.6:1)*protect)));
    t.hp-=hit;
    changeMorale(f,index,10);
    if(heavy&&protect===1){
      if(e.trait==='drain')t.mp=Math.max(0,t.mp-3);
      if(e.trait==='stagger')changeMorale(f,index,-22);
    }
    hits.push(battleHit('hero',index,'−'+hit));
    notes.push(t.name+(protect!==1?'格擋':'')+' −'+hit+(t.hp?'':' 倒下'));
    return hit;
  }
  const hit=hitAt(target,1);
  if(heavy&&e.trait==='arc'&&!defended){
    // 相鄰角色才會被波及，倒地的空位不補人。
    const neighbor=[s.party[to+1],s.party[to-1]].find(t=>t?.hp);
    if(neighbor)hitAt(neighbor,.4);
  }
  if(heavy&&e.trait==='siphon'&&hit){
    const gain=Math.min(e.maxHp-e.hp,Math.ceil(hit*.3));e.hp+=gain;
    if(gain)hits.push(battleHit('enemy',i,'+'+gain,true));
  }
  addLog(f,e.name+'「'+skill+'」'+notes.join('、')+'。');
  return {cue:'hurt',label:hits[0].label,skill,to,heavy,enemy:true,index:i,hits,style:heavy?e.trait:'normal'};
}
function advance(f){
  if(!f.enemies.some(e=>e.hp))return 'won';
  if(!f.s.party.some(p=>p.hp))return 'lost';
  const next=f.s.party.findIndex((p,i)=>i>f.turn&&p.hp>0);
  if(next<0)return 'enemy';
  f.turn=next;return 'play';
}
function battlePay(f){
  if(f.payment)return f.payment;
  if(f.enemies.some(e=>e.hp))return null;
  const {s,e}=f;
  // 每場只累計一勝，護衛另給部分金幣和歷練、各自掉落，但不另發任務或首領獎勵。
  let gold=0,exp=0;
  const loot=[];
  function drop(n){if(give(s,n))loot.push(n)}
  for(const foe of f.enemies){
    gold+=Math.round((20+8*foe.level)*(foe.boss?3:foe.index?.4:1));
    exp+=Math.round((45+foe.level*13+foe.level*foe.level*.5)*(foe.boss?1.9:foe.index?.25:1));
    if(typeof foe.loot==='string'&&foe.loot)drop(foe.loot);
  }
  s.gold+=gold;s.wins++;
  const list=e.kind==='人'?['銅扣','麻繩','水囊','金瘡藥']:['止血草','石鱗','青蘿','螢砂','青螺殼','靈芝','寒泉石'];
  drop(list[(s.wins+e.name.charCodeAt(0))%list.length]);
  if(e.boss||s.wins%4===0){
    const slot=s.wins%3===0?4:s.wins%3===1?5:names.indexOf(s.party[s.wins%s.party.length].name);
    drop(tiers[rank()][slot]);
  }
  const learned=e.boss?teach(s):'';
  const up=gain(s,exp);
  if(up)for(const p of f.roster)if(!s.party.includes(p))refill(p,s.level);
  if(!up)for(const p of s.party){
    const t=stats(p,s.level);
    heal(p,t.maxHp*(p.hp?.14:.24),Math.max(4,t.maxMp*.12),s.level);
  }
  const msg=['金幣 +'+gold,'歷練 +'+exp,...loot,learned,up].filter(Boolean).join('　');
  f.payment={gold,exp,loot,summary:msg};return f.payment;
}
function settleVictory(f){
  if(!f.payment||f.settled)return;
  f.s.party=f.roster;f.settled=true;
  state().rpg=f.s;
}
function decide(f){
  const {s,turn}=f,p=s.party[turn],m=stats(p,s.level);
  const live=f.enemies.filter(e=>e.hp);
  const e=live.reduce((best,q)=>q.hp<best.hp?q:best);
  const danger=live.some(q=>q.power);
  const groupRisk=s.party.some(t=>t.hp&&t.hp<stats(t,s.level).maxHp*.52);
  if(canSkill(s,turn,3)&&cast[p.name].moves[3][2]==='revive')return ['skill',3,s.party.findIndex(t=>!t.hp)];
  if(ability(f,'ultimate').enabled&&(p.name!=='蘇晚晴'||groupRisk))return ['ultimate',0,e.index];
  if(p.hp<m.maxHp*.24&&p.mp>=4&&e.hp>m.atk*.8&&live.length===1)return ['breath'];
  let pick=-1,score=0;
  for(const i of p.learned){
    if(!canSkill(s,turn,i))continue;
    const act=cast[p.name].moves[i][2];
    const desirability=i===4?(live.length>1?10:0):
      ({pierce:6,brace:e.power?7:4,breach:e.breach?3:6,surge:9,finish:9,howl:e.power?8:4,
       echo:3,cover:danger?8:3,weaken:6,spring:7,revive:12,cure:groupRisk?8:0}[act]||0);
    if(desirability>score){pick=i;score=desirability;}
  }
  return score?['skill',pick,e.index]:['strike',0,e.index];
}
