'use strict';
// The book is only available on the field. A manual load never resumes a partial click or fight.
function openLedger(){
 if(locked||gate||dialog||atlas||Court.enabled||(campaign&&Chapter.overlay()))return;
 const pane=$('inside'),sheet=$('panel'),labels=['壹','貳','參'],periods=['卯時','午時','酉時','戌時'];
 function reset(){
   pane.replaceChildren();sheet.scrollTop=0;
   sheet.querySelector('h2').textContent=(campaign?(inRed()?Port.has(s.place)?'第三章':'第二章':'第一章'):'糯米篇')+' · 存檔與讀取';
 }
 function add(parent,tag,label,action){
   const el=document.createElement(tag);el.textContent=label;
   if(action){el.className='choice';el.onclick=action}
   parent.append(el);return el;
 }
 const line=message=>add(pane,'p',message);
 const button=(label,fn)=>add(pane,'button',label,fn);
 function inspect(id){
   try{return SaveSlots.inspect(localStorage,saveKey,id,valid)}
   catch{return {state:'unavailable'}}
 }
 function summary(data){
   const c=data.story;
   const stage=data.red&&Red.active(data.place)?(Port.has(data.place)?'第三章 · ':'第二章 · ')+data.red.party.join('、')+' · 已燃 '+Red.lit(data.red,Port.has(data.place))+(Port.has(data.place)?'／10':'／8'):c?'第'+c.day+'日 '+periods[c.clock]+' · '+c.pack.level+'級 · 已燃 '+Object.keys(c.lights).length+' 盞':
    data.reported?'已燃燈':data.ending?'回報小滿':task(data)[1];
   return zones[data.place].name+'　'+stage;
 }
 function confirm(id,slot,writing){
   reset();
   const title='第'+labels[id-1]+'欄';
   line(writing?'要把眼下的足跡記在'+title+'，覆蓋原有存檔嗎？':'要讀取'+title+'嗎？讀取後將以這段進度接續遊戲，並更新自動存檔。');
   if(slot.entry)line('欄內　'+summary(slot.entry.data));
   line('眼下　'+summary(s));
   button(writing?'確定覆寫':'確定讀取',()=>apply(id,slot,writing));
   button('取消',()=>list());
 }
 async function apply(id,slot,writing){
   if(locked||gate||dialog||sheet.hidden||(campaign&&Chapter.overlay()))return;
   const current=inspect(id);
   if(JSON.stringify(current)!==JSON.stringify(slot))return list('這一欄已有變動，請重新選取。');
   if(writing){
     let ok=false;
     try{ok=SaveSlots.put(localStorage,saveKey,id,s,valid)}catch{}
     return list(ok?'已記在第'+labels[id-1]+'欄。':'未能寫入。請查看瀏覽器的儲存空間。');
   }
   if(!current.entry)return list('這一欄暫時無法讀取。');
   const next={...fresh(),...current.entry.data,mute:s.mute};
   locked=true;
   try{await load(next.place)}
   catch{locked=false;delete loaded[next.place];return list('景物未能載入。原來的足跡仍在。')}
   halt();closePanel();s=next;volume();await enter(next.place,next,false);
   if(!warning)tell('已讀取第'+labels[id-1]+'欄。',1900);
 }
 function list(message){
   reset();
   line(message||'另記一份足跡，日後可從此處重走。存檔只留在這個瀏覽器。').setAttribute('aria-live','polite');
   for(const id of SaveSlots.numbers){
     const slot=inspect(id),entry=slot.entry;
     const row=add(pane,'section','');
     row.className='saveRow';
     const caption=add(row,'div','');
     const state={empty:'尚未留筆',unavailable:'儲存空間未開放',damaged:'紀錄不全，無法讀取'};
     add(caption,'b',labels[id-1]+'　'+(entry?summary(entry.data):state[slot.state]));
     if(entry){
       add(caption,'small',(slot.state==='backup'?'備份 · ':'')+
         new Date(entry.time).toLocaleString('zh-TW',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'}));
       add(row,'button','讀取',()=>confirm(id,slot,false));
     }
     if(slot.state!=='unavailable')add(row,'button',slot.state==='empty'?'存檔':'覆寫',()=>{
       if(slot.state==='empty')apply(id,slot,true);else confirm(id,slot,true);
     });
   }
   button('回到行囊',()=>{closePanel();panel('book')});
 }
 list();
}
