'use strict';
// Each manual slot is an independent journal entry. Checkpoints owns backup rotation.
const SaveSlots=(()=>{
 const numbers=[1,2,3];
 const validEntry=(entry,valid)=>entry?.version===1&&Number.isSafeInteger(entry.time)&&
   entry.time>0&&entry.time<=8640000000000000&&!!entry.data&&valid(entry.data);
 function key(base,id){
   if(!numbers.includes(id))throw new RangeError('存檔欄位超出範圍');
   return base+':slot:'+id;
 }
 function inspect(storage,base,id,valid){
   const name=key(base,id);
   let present=false;
   try{
     for(const suffix of ['',':bak']){
       const raw=storage.getItem(name+suffix);
       if(raw===null)continue;
       present=true;
       try{
         const entry=JSON.parse(raw);
         if(validEntry(entry,valid))return {state:suffix?'backup':'saved',entry};
       }catch{ /* Try the other copy. */ }
     }
     return {state:present?'damaged':'empty'};
   }catch{return {state:'unavailable'}}
 }
 function put(storage,base,id,data,valid,now=Date.now()){
   return Checkpoints.write(storage,key(base,id),{version:1,time:now,data},e=>validEntry(e,valid));
 }
 return {numbers,inspect,put};
})();
if(typeof module!=='undefined')module.exports=SaveSlots;
