'use strict';
function enterBattle(encounter,level,ally,award){
 const b=Combat.create(encounter,level,ally?['長風','白夜']:['長風']);
 const dialog=$('battle');
 function stat(p){
  return '<div class="unit"><strong>'+p.name+'　'+p.level+' 級</strong><small>攻 '+p.atk+'　防 '+p.def+'</small>'+
  '<div>氣血　'+p.hp+' / '+p.maxHp+'</div><meter max="'+p.maxHp+'" value="'+p.hp+'"></meter>'+
  '<div>'+p.resource+'　'+p.mp+' / '+p.maxMp+'</div><meter max="'+p.maxMp+'" value="'+p.mp+'"></meter></div>';
 }
 const ending={won:'得勝',lost:'力竭',escaped:'撤退'};
 function update(){
  const ready=b.status==='active',won=b.status==='won';
  $('round').textContent=Plan.stops[b.at].name+'　／　第 '+b.round+' 回合　'+(ready?b.party[b.turn].name+'行動':ending[b.status]);
  $('roster').innerHTML=[...b.party,b.enemy].map(stat).join('');
  $('intent').textContent=ready?b.intent:won?'經驗 ＋'+encounter.exp+'　取得'+encounter.loot:'回到原地休整，沒有戰利品。';
  $('history').replaceChildren(...b.log.slice(-3).map(t=>{
    const p=document.createElement('div');p.textContent=t;return p;
  }));
  $('moves').replaceChildren();
  for(const m of Combat.actions(b)){
    const a=document.createElement('button');
    a.dataset.move=m.id;a.disabled=m.disabled;
    a.innerHTML=m.name+(m.cost?'　靈 '+m.cost:'')+'<small>'+m.hint+'</small>';
    a.onclick=()=>{Combat.act(b,m.id);update()};
    $('moves').append(a);
  }
  $('claim').hidden=ready;$('claim').textContent=won?'收下戰果':'返回原地';
  $('claim').onclick=()=>{
    if(!dialog.open||ready)return;
    dialog.close();if(won)award();
  };
 }
 dialog.oncancel=e=>e.preventDefault();update();dialog.showModal();
}
