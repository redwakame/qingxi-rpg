'use strict';
// Each fight owns its actors, including current HP and energy. Field.win is the
// sole source of experience/loot and is called by the host after a victory.
const Combat=(()=>{
  // Role, base HP/energy/attack/defence, per-level gains, signature art.
  const cast={
    長風:['劍客',[86,13,19,8],[10,2,3,2],'飛泉斷浪','劍氣破甲，無視一半防禦。'],
    白夜:['靈狼',[95,15,21,6],[12,2,3,1.5],'霜牙逐影','撲咬對手，回復傷害三成的氣血。'],
    唐紫鈴:['鈴師',[72,20,17,7],[8,3,2.8,1.7],'月下清鈴','鈴音傷敵，削弱這一回的敵招。'],
    蘇晚晴:['醫者',[76,23,15,7],[9,3,2.5,1.7],'青蘿引春','以銀針制敵，為全隊療傷。']
  };
  // Name, level, HP, energy, attack, defence, light/heavy move, attack rhythm.
  const enemies={
    wolf:   ['霧狼',1,96,  9,20,5,'探爪','撲喉','·重·'],
    pine:   ['棘背狼',1,75, 8,18,5,'衝撞','棘背橫掃','··重'],
    fork:   ['山魈',2,89,  9,20,6,'擲石','墜岩','重··'],
    ambush: ['攔路人',2,95,10,21,6,'掃腿','當頭一棍','·重重·'],
    pool:   ['水魈',2,105,11,21,6,'水箭','翻江浪','·重·'],
    cache:  ['岩甲蜥',3,117,9,21,10,'噬咬','碎石甩尾','··重'],
    hidden: ['石螢群',3,115,13,23,7,'流光','萬點飛星','重·重·'],
    spring: ['回聲狼影',4,145,15,23,8,'影爪','千壑狼嘯','·重·重']
  };
  function unit(name,level,role,[hp,mp,atk,def],resource='靈力'){
    return {name,level,role,hp,mp,atk,def,maxHp:hp,maxMp:mp,resource};
  }
  function stats(name='長風',level=1){
    if(name==='沈長風')name='長風';
    if(!Object.hasOwn(cast,name))throw Error('未知隊員');
    if(!Number.isInteger(level))throw Error('等級須為整數');
    level=Math.max(1,Math.min(99,level));
    const [role,base,gain]=cast[name],n=level-1;
    return unit(name,level,role,base.map((a,i)=>a+Math.floor(gain[i]*n)));
  }
  function create(encounter,level=1,party=['長風']){
    const at=encounter?.at;
    if(!Object.hasOwn(enemies,at)||enemies[at][0]!==encounter.target)throw Error('敵人不在這裡');
    const actors=party.map(name=>stats(name,level));
    if(!actors.length||new Set(actors.map(p=>p.name)).size!==actors.length)throw Error('出戰名冊有誤');
    const [name,rank,hp,mp,atk,def]=enemies[at];
    const enemy=unit(name,rank,encounter.enemy,[hp,mp,atk,def],encounter.enemy==='人'?'體力':'靈力');
    const b={at,enemy,party:actors,round:1,turn:0,status:'active',log:['遇見'+name+'。']};
    predict(b);
    return b;
  }
  function actions(b){
    if(b.status!=='active')return [];
    const p=b.party[b.turn],[,,,art,hint]=cast[p.name];
    return [
      ['attack','普攻',0,'攻擊，回復 2 點靈力。'],
      ['skill',art,5,hint],
      ['guard','守勢',0,'本回合減傷八成，回復 5 點靈力。'],
      ['heal','調息',4,'回復自身四成氣血。',p.hp===p.maxHp],
      ['escape','撤退',0,'離開戰鬥，不獲經驗或戰利品。']
    ].map(([id,name,cost,hint,locked=false])=>({id,name,cost,hint,disabled:locked||cost>p.mp}));
  }
  function predict(b){
    const [,,,,,,light,strong,pattern]=enemies[b.at],e=b.enemy;
    const cost=e.resource==='體力'?5:6;
    const heavy=pattern[(b.round-1)%pattern.length]==='重'&&e.mp>=cost;
    // Rotate through conscious targets. The preview also locks in this turn's target.
    const alive=b.party.filter(p=>p.hp);
    const victim=alive[(b.round-1)%alive.length];
    const name=heavy?strong:light;
    b.threat={target:b.party.indexOf(victim),name,heavy,cost:heavy?cost:0};
    b.intent=(heavy?'重招':'普攻')+'「'+name+'」將攻向'+victim.name+'。';
  }
  function restore(p,key,amount){
    const before=p[key],cap=key==='hp'?p.maxHp:p.maxMp;
    p[key]=Math.min(cap,before+Math.round(amount));
    return p[key]-before;
  }
  function strike(p,amount){
    const dealt=Math.min(p.hp,Math.max(1,Math.round(amount)));
    p.hp-=dealt;
    return dealt;
  }
  function enemyTurn(b){
    const e=b.enemy,t=b.threat,victim=b.party[t.target];
    if(t.cost)e.mp-=t.cost;
    else restore(e,'mp',e.resource==='體力'?2:3);
    const power=e.atk*(t.heavy?1.85:1)-victim.def;
    const dealt=strike(victim,power*(victim.guarding ? .2 : 1)*(b.weakened ? .6 : 1));
    b.log.push(e.name+'使出「'+t.name+'」，'+victim.name+(victim.guarding?'格擋後':'')+'受傷 '+dealt+'。');
    if(!victim.hp)b.log.push(victim.name+'暫時無法再戰。');
    for(const p of b.party)p.guarding=false;
    b.weakened=false;
    const next=b.party.findIndex(p=>p.hp>0);
    if(next<0){
      b.status='lost';b.log.push('力竭，先退回安全處。');
    }else{
      b.turn=next;b.round++;predict(b);
    }
  }
  function act(b,id){
    const move=actions(b).find(a=>a.id===id);
    if(!move||move.disabled)return b;
    const p=b.party[b.turn],e=b.enemy;
    p.mp-=move.cost;
    const line=p.name+'使出「'+move.name+'」，';
    if(id==='escape'){
      b.status='escaped';b.log.push('收起兵刃，全隊撤離。');
    }else if(id==='guard'){
      p.guarding=true;b.log.push(line+'回復 '+restore(p,'mp',5)+' 點靈力。');
    }else if(id==='heal'){
      b.log.push(line+'回復 '+restore(p,'hp',p.maxHp*.4)+' 點氣血。');
    }else{
      const skill=id==='skill';
      const armour=skill&&p.name==='長風'?e.def*.5:e.def;
      const damage=strike(e,p.atk*(skill?1.7:1)-armour);
      b.log.push(line+e.name+'受傷 '+damage+'。');
      if(!skill)restore(p,'mp',2);
      else if(p.name==='白夜')b.log.push('白夜回復 '+restore(p,'hp',damage*.3)+' 點氣血。');
      else if(p.name==='唐紫鈴')b.weakened=true;
      else if(p.name==='蘇晚晴'){
        for(const ally of b.party)if(ally.hp)restore(ally,'hp',p.atk*.8);
        b.log.push('銀針回轉，眾人傷勢稍緩。');
      }
      if(!e.hp){
        b.status='won';
        b.log.push(b.at==='wolf'?'黑符剝落，霧狼收起利爪，竄入林中。':
          b.at==='ambush'?'木棍落地，攔路人側身讓路。':e.name+'退去。');
      }
    }
    if(b.status==='active'){
      const next=b.party.findIndex((a,i)=>i>b.turn&&a.hp>0);
      if(next>=0)b.turn=next;
      else enemyTurn(b);
    }
    if(b.status!=='active')b.intent='';
    if(b.log.length>12)b.log.splice(0,b.log.length-12);
    return b;
  }
  return {stats,create,actions,act};
})();
if(typeof module!=='undefined')module.exports=Combat;
