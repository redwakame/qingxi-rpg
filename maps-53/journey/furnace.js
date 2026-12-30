// 青溪渡 • 入爐前只記錄配藥順序；開爐時再核對庫存，費用與材料一併結算。
(()=>{
'use strict';
const count=(s,n)=>Number.isSafeInteger(s.bag[n])&&s.bag[n]>0?s.bag[n]:0;
const blank=(i=0,filter='全錄',herb='')=>({i,filter,herb,heat:0,chosen:{},result:''});
const ready=(s,r)=>s.level>=r[1]&&Object.entries(r[3]).every(([n,q])=>count(s,n)>=q);
function quote(s,r,k){
 const [name,min,cost,mats,base=100]=r;
 const fee=cost+(k.heat?Math.ceil(cost*.6):0);
 const rate=Math.min(100,base+Math.min(10,Math.max(0,s.level-min))+(k.heat?12:0));
 const pending=Object.entries(mats).filter(([n,q])=>k.chosen[n]!==q);
 const reason=s.level<min?'需 '+min+' 級':!ready(s,r)?'材料不足':s.gold<fee?'金幣不足':pending.length?'尚未備齊':'';
 return {fee,rate,pending,reason,name};
}
function list(s,recipes,k){
 return recipes.map((r,i)=>({r,i})).filter(({r})=>
   (!k.herb||Object.hasOwn(r[3],k.herb))&&(k.filter==='全錄'||(k.filter==='可煉'?ready(s,r)&&s.gold>=r[2]:s.level>=r[1])));
}
function act(s,v,recipes,cmd,arg){
 const k=v.kiln??=blank(), r=recipes[k.i];
 k.result='';
 if(cmd==='herb'){
   let i=recipes.findIndex(r=>Object.hasOwn(r[3],arg));if(i<0)return;
   v.target=null;v.tab='煉丹';v.kiln=blank(i,'全錄',arg);return;
 }
 if(cmd==='filter'){
   const next=blank(0,arg);
   next.i=list(s,recipes,next)[0]?.i??0;v.kiln=next;return;
 }
 if(cmd==='select'){
   if(recipes[+arg])v.kiln=blank(+arg,k.filter,k.herb);return;
 }
 if(cmd==='heat'){k.heat=+arg===1?1:0;return}
 if(cmd==='clear'){k.chosen={};return}
 if(cmd==='fill'){for(const [n,q] of Object.entries(r[3]))k.chosen[n]=Math.min(q,count(s,n));return}
 if(!Object.hasOwn(r[3],arg))return;
 const value=(k.chosen[arg]||0)+(cmd==='add'?1:-1);
 if(value>=0&&value<=Math.min(count(s,arg),r[3][arg]))k.chosen[arg]=value;
}
function fire(s,v,recipes,id,give,roll=Math.random){
 const k=v.kiln,r=recipes[id];
 if(!r||!k||v.tab!=='煉丹'||id!==k.i)return '';
 const {reason,rate,fee,name}=quote(s,r,k);
 if(reason)return '';
 const success=rate===100||roll()*100<rate;
 for(const [n,q] of Object.entries(r[3]))give(s,n,-q);
 s.gold-=fee;
 if(success)give(s,name,1);
 k.chosen={};
 k.result=success?'成丹':'散爐';
 return (success?'煉成「'+name+'」一份':'「'+name+'」未能成丹')+'　消耗 '+Object.entries(r[3]).map(([n,q])=>n+' ×'+q).join('、')+'，爐火費 '+fee+' 金。';
}
function render(s,v,recipes,goods,btn,icon){
 const k=v.kiln??=blank(),r=recipes[k.i],{reason,rate,fee,name}=quote(s,r,k);
 const options=list(s,recipes,k),prod=goods[name],base=r[4]??100;
 const button=(label,cmd,arg='',cls='',off=false,attr='')=>btn(label,'kiln-'+cmd,arg,cls,off,attr);
 const choices=['全錄','已解鎖','可煉'].map(x=>button(x,'filter',x,!k.herb&&k.filter===x?'picked':'')).join('');
 const left='<aside class="kf-lib"><header><strong>丹方譜</strong><span>'+options.length+' 方</span></header>'+
  '<nav>'+choices+'</nav>'+(k.herb?button('藥引 · '+k.herb+'　清除','filter','全錄','kf-tag'):'')+
  '<div class="kf-recipes">'+(options.map(({r:[n,l,g],i})=>button(icon(goods[n])+'<span>'+n+'<small>'+(l>s.level?l+' 級解鎖':!ready(s,recipes[i])?'尚缺藥材':s.gold<g?'金幣不足':'可開爐')+'</small></span>','select',i,i===k.i?'picked':'',false,'aria-pressed="'+(i===k.i)+'"')).join('')||'<p>目前沒有符合的丹方。可切回全錄查看配方。</p>')+'</div></aside>';
 const mats=Object.entries(r[3]).map(([n,q])=>{
   const have=count(s,n),added=k.chosen[n]||0;
   return '<div class="kf-mat '+(added>=q?'full':have<q?'short':'')+'">'+icon(goods[n])+'<span>'+n+'<small>'+(have<q?'缺 '+(q-have)+' 份':'持有 '+have)+'</small></span>'+
     button('−','sub',n,'kf-step',!added,'aria-label="取回一份'+n+'"')+'<b>'+added+' / '+q+'</b>'+button('＋','add',n,'kf-step',added>=Math.min(have,q),'aria-label="放入一份'+n+'"')+'</div>';
 }).join('');
 const dropped=Object.values(k.chosen).reduce((a,b)=>a+b,0),total=Object.values(r[3]).reduce((a,b)=>a+b,0);
 const middle='<article class="kf-vessel '+(k.result?'finished':'')+'"><header><span>爐中　'+dropped+' / '+total+'</span><b>'+ (k.result||'凝丹')+'</b></header>'+
   '<div class="kf-image"><img src="portraits/kiln.webp" alt="鎏金三足丹爐"></div>'+
   '<div class="kf-fire"><div>成功率 <strong>'+rate+'%</strong>　爐火費 <b>'+fee+' 金</b></div>'+
   '<div class="kf-switch">'+button('常火','heat',0,k.heat?'':'picked')+(base<100?button('精炭　＋12%','heat',1,k.heat?'picked':'',!k.heat&&rate===100):'')+'</div>'+
   btn(reason||'開爐煉丹','craft',k.i,'kf-brew',!!reason)+'<small>'+(rate<100?'失敗仍扣除本爐全部材料與費用。':'此方必成，開爐消耗所列材料與費用。')+'</small></div></article>';
 const right='<section class="kf-blend"><header>'+icon(prod)+'<span><strong>'+name+'</strong><small>'+r[1]+' 級　·　每爐一份　·　持有 '+count(s,name)+'</small></span></header><p>'+prod.desc+'</p>'+
  '<div class="kf-title">入爐藥材<span>已放 / 所需</span></div>'+mats+
  '<div class="kf-tools">'+button('取回','clear','','',!dropped)+button('按方放入','fill','','picked',dropped===total||!Object.keys(r[3]).some(n=>count(s,n)>(k.chosen[n]||0)))+'</div>'+
  '<small>道具舖第 '+Math.max(1,...Object.keys(r[3]).map(n=>goods[n].region||1))+' 章起備齊。'+(base<100?'基礎 '+base+'%，超過丹方等級每級加 1%，最多加 10%。':'')+'</small></section>';
 return '<div class="kf">'+left+middle+right+'</div>';
}
window.Furnace=Object.freeze({act,fire,render,quote});
})();
