'use strict';
// Only ordinary materials belong here. QuestRules owns story items, chances
// and guarantees. Pass the successful event to QuestRules under the same uid.
const Field=(()=>{
  const fight=(at,target,exp,loot,once=false,enemy='魔物')=>
    Object.freeze({at,enemy,target,exp,loot,once});
  const encounters=Object.freeze([
    fight('wolf','霧狼',60,'止血草',true),
    fight('pine','棘背狼',40,'松脂'),
    fight('fork','山魈',42,'山藤'),
    fight('ambush','攔路人',45,'麻繩',true,'人'),
    fight('pool','水魈',48,'青螺殼'),
    fight('cache','岩甲蜥',52,'石鱗'),
    fight('hidden','石螢群',56,'螢砂'),
    fight('spring','回聲狼影',64,'寒泉石')
  ]);
  const create=()=>({level:1,exp:0,bag:{},seen:{},wins:{}});
  const match=(a,b)=>a.at===b?.at&&a.target===b.target&&a.enemy===b.enemy;
  // The two scripted encounters may only spawn at their active quest step.
  // Exploration can always start another ordinary encounter with a new uid.
  function available(state,at,steps=[]){
    return encounters.filter(e=>e.at===at&&(!e.once||
      (!state.wins[at]&&steps.some(step=>match(e,step)))));
  }
  // Mirror the shared cumulative XP curve without loading recast's game world.
  function levelFor(exp){
    let level=1;
    for(let k=0;k<98;k++){
      const cost=100+20*k+2*k*(k-1);
      if(exp<cost)break;
      exp-=cost;
      level++;
    }
    return level;
  }
  function win(state,encounter,uid){
    if(!(typeof uid==='string'&&uid.trim())&&!(Number.isSafeInteger(uid)&&uid>=0))
      throw new TypeError('缺少戰鬥編號');
    const e=encounters.find(row=>match(row,encounter));
    if(!e)throw new TypeError('戰鬥地點和對手不符');
    const {at,enemy,target,exp,loot}=e;
    const duplicate=Object.hasOwn(state.seen,uid);
    if(duplicate||(e.once&&state.wins[at]))
      return {duplicate,blocked:true,event:null,exp:0,loot:'',level:state.level,leveled:false};
    const total=state.exp+exp;
    if(!Number.isSafeInteger(total))throw new RangeError('歷練數值有誤');
    const level=levelFor(total),leveled=level>state.level;
    state.exp=total;
    state.level=level;
    state.bag[loot]=(state.bag[loot]||0)+1;
    state.wins[at]=(state.wins[at]||0)+1;
    Object.defineProperty(state.seen,uid,{value:true,enumerable:true});
    const event={uid,action:'win',at,enemy,target};
    return {duplicate:false,blocked:false,event,exp,loot,level,leveled};
  }
  return Object.freeze({encounters,create,available,win});
})();
if(typeof module!=='undefined')module.exports=Field;
