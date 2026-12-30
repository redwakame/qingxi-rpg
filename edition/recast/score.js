'use strict';
const Score=(()=>{
 const tracks=['01-bowls','02-under-mist','03-guarding-the-den','04-stone-echo','05-sails','06-thread'];
 const names=['碗底春光','霧林留步','白夜守洞','石中回聲','百帆開市','一線回家'];
 let zone=0,fighting=false,quiet=false,puzzle=false,current,request;
 const preferred=()=>fighting?2:zone;
 function adjust(track,to,seconds){
   const param=track.gain.gain,now=track.gain.context.currentTime;
   const value=param.value;
   param.cancelScheduledValues(now);param.setValueAtTime(value,now);
   param.linearRampToValueAtTime(to,now+seconds);
 }
 function level(){
   if(current)adjust(current,puzzle?0:quiet?.094:fighting?.31:.235,puzzle||quiet?.18:.75);
 }
 async function refresh(){
   const ac=sound.context,index=preferred();
   if(!ac||s.mute||s.noMusic||document.hidden)return stop();
   if(request?.index===index)return;
   request?.abort.abort();request=null;
   if(current?.index===index)return;
   const job=request={index,abort:new AbortController()};
   try{
     const res=await fetch('sound/'+tracks[index]+'.mp3',{signal:job.abort.signal});
     if(!res.ok)throw Error(res.status);
     const data=await ac.decodeAudioData(await res.arrayBuffer());
     if(request!==job)return;
     const source=ac.createBufferSource(),gain=ac.createGain();
     source.buffer=data;source.loop=true;source.connect(gain);gain.connect(ac.destination);
     gain.gain.value=0;
     if(current){
       adjust(current,0,.72);
       current.source.stop(ac.currentTime+.76);
     }
     current={source,gain,index};source.start();level();
   }catch(e){
     if(e.name!=='AbortError')console.warn('配樂未能載入',names[index],e.message);
   }finally{if(request===job)request=null}
 }
 function stop(){
   request?.abort.abort();request=null;
   if(current){current.source.stop();current=null}
 }
 function scene(place){
   zone=place==='forest'?1:['grotto','hold'].includes(place)?3:
     ['pier','deck','store','loft'].includes(place)?4:
     ['hall','home','gallery'].includes(place)||s.story?.clock>=2&&!inRed()?5:0;
   refresh();
 }
 document.addEventListener('visibilitychange',refresh);
 return {refresh,scene,
   get title(){return names[preferred()]},
   get playing(){return current?names[current.index]:null},
   get volume(){return current?.gain.gain.value||0},
   dialogue(value){quiet=value;level()},
   puzzle(value){puzzle=value;level()},
   battle(value){fighting=value;refresh()}
 };
})();
