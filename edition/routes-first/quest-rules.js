'use strict';
// Feed this reducer the active quest rows and confirmed field events only.
// A win has one durable uid per encounter, even if its result is displayed
// twice. Rematches get a fresh uid. The entire state survives a JSON round trip.
// Each event may resolve one step in EACH eligible quest, never the next step
// of that same quest. Only the owner's return step consumes its quest items.
// Repeated ordinary victories still count; they never reopen a finished tale.
const QuestRules=(()=>{
 const kinds=['主線','百家燈','支線'];
 const actions=['talk','search','return','drop','defeat'];
 const enemyTypes=['人','魔物'];
 const named=k=>typeof k==='string'&&!!k.trim();
 const key=k=>named(k)||(Number.isSafeInteger(k)&&k>=0);
 const expects=a=>a==='drop'||a==='defeat'?'win':a;
 const fresh=()=>({step:0,tries:0,bag:{},done:false});
 const create=()=>({quests:{},seen:{},wins:0});
 function check(rows){
   const ids=new Set();
   for(const row of rows){
     if(!row||!key(row.id)||ids.has(String(row.id))||!kinds.includes(row.kind)||
        !Array.isArray(row.steps)||row.steps.length===0)throw new TypeError('任務編號重複或缺少步驟');
     ids.add(String(row.id));
     for(const step of row.steps){
       if(!step||!actions.includes(step.action)||!named(step.at)||!named(step.target)||
          (step.enemy!==undefined&&!enemyTypes.includes(step.enemy))||
          (step.item!==undefined&&typeof step.item!=='string'))throw new TypeError('任務步驟有誤 · '+row.id);
       if(step.action==='drop'){
         const {chance=1,pity=3}=step;
         if(!named(step.item)||!Number.isFinite(chance)||chance<0||chance>1||
            !Number.isSafeInteger(pity)||pity<1)throw new TypeError('掉落規則有誤 · '+row.id);
       }
     }
   }
 }
 function matches(step,event){
   return step.at===event.at&&step.target===event.target&&expects(step.action)===event.action&&
     (event.action!=='win'||step.enemy===undefined||step.enemy===event.enemy);
 }
 function roll(step,attempt,rng){
   if(step.action!=='drop'||(step.chance??1)===1)return {advanced:true,pity:false};
   if(attempt>=(step.pity??3))return {advanced:true,pity:true};
   const chance=rng();
   if(!Number.isFinite(chance)||chance<0||chance>1)throw new RangeError('掉落判定超出範圍');
   return {advanced:chance<step.chance,pity:false};
 }
 // Stage the effects before publishing. A corrupt rule or failed random draw
 // cannot leave half an event in the save or consume the uid on a failed call.
 function apply(state,rows,event,rng=Math.random){
   if(!event||!key(event.uid)||!named(event.at)||!named(event.target)||
      !['win','talk','search','return'].includes(event.action)||
      (event.action==='win'&&!enemyTypes.includes(event.enemy)))throw new TypeError('缺少事件識別或合法行動');
   if(Object.hasOwn(state.seen,event.uid))return {duplicate:true,changes:[]};
   check(rows);
   const quests={...state.quests},changes=[];
   // Main-story rolls take precedence, independent of optional row order.
   for(const row of rows.slice().sort((a,b)=>kinds.indexOf(a.kind)-kinds.indexOf(b.kind))){
     const {id,kind,steps}=row;
     if(!Object.hasOwn(quests,id))Object.defineProperty(quests,id,{value:fresh(),writable:true,enumerable:true,configurable:true});
     const q=quests[id];
     if(q.done)continue;
     const step=steps[q.step];
     if(!step||!matches(step,event))continue;
     const {action,item=''}=step;
     const bag={...q.bag};
     if(action==='return'&&item&&!(Object.hasOwn(bag,item)&&bag[item]>0))continue;
     const attempt=q.tries+1;
     const {advanced,pity}=roll(step,attempt,rng);
     const next=q.step+Number(advanced),done=next===steps.length;
     if(action==='return'){
       if(!item)for(const name of Object.keys(bag))delete bag[name];
       else if(--bag[item]===0)delete bag[item];
     }else if(advanced&&item){
       const count=Object.hasOwn(bag,item)?bag[item]:0;
       Object.defineProperty(bag,item,{value:count+1,writable:true,enumerable:true,configurable:true});
     }
     quests[id]={step:next,tries:advanced?0:attempt,bag,done};
     changes.push({id,kind,action,step:next,attempt,advanced,done,item:advanced?item:'',pity});
   }
   Object.defineProperty(state.seen,event.uid,{value:true,enumerable:true});
   state.quests=quests;
   if(event.action==='win')state.wins++;
   return {duplicate:false,changes};
 }
 return Object.freeze({create,apply});
})();
if(typeof module!=='undefined')module.exports=QuestRules;
