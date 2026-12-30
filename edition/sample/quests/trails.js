'use strict';
// The HUD and the guide read the same flags. Only the player's click selects
// a trail. Lamp decisions, time changes and item transfers stay in dialogue.
const Trails=(()=>{
 const lampIds=()=>campaign?[1,2,3,4,5,6]:[4];
 const lit=i=>campaign?!!s.story.lights[i]:!!s.reported;
 const unlocked=()=>!campaign||!!s.story.rescueDay;
 const near=q=>q.place===s.place;
 function refresh(){
   const bar=$('trailBar');
   if(!bar)return;
   bar.hidden=!!(atlas||Court.enabled||gate||!unlocked());
   if(campaign)$('goalTitle').dataset.type='主';
   if(bar.hidden)return;
   const ids=lampIds();
   $('lampCount').textContent=ids.filter(lit).length+'／'+ids.length;
   $('localCount').textContent=Guide.outings(s).filter(near).length;
   $('goalTitle').dataset.type=leadQuest()?(/^(lamp|bend)/.test(leadQuest().key)?'燈':'支'):
     campaign&&Chapter.follows()?'主':'燈';
 }
 function render(mode,body){
   const lampMode=mode==='lights',c=s.story,rows=Guide.outings(s);
   const list=document.createElement('section');list.className='trailList';body.append(list);
   const make=(tag,name,value,box=list)=>{
     const a=document.createElement(tag);a.className=name;a.textContent=value;box.append(a);return a;
   };
   const nav=make('nav','trailTabs','');
   function tab(id,caption){
     const b=make('button','',caption,nav);
     b.setAttribute('aria-pressed',mode===id);
     b.onclick=()=>{closePanel();panel(id)};
   }
   tab('nearby','本區支線');tab('allJobs','各地支線');tab('lights','百家燈');
   function row(state,title,hint,action){
     const a=make(action?'button':'div','trailRow','');
     make('small','',state,a);make('b','',title,a);make('span','',hint,a);
     if(action){make('i','','›',a);a.onclick=action}
   }
   function start(q){
     s.guide=q?.key||'home';
     if(c){c.tracking=!q;c.browsing=true}
     update();closePanel();$('quest').click();
   }
   if(lampMode){
     const ids=lampIds(),done=ids.filter(lit);
     make('p','trailNote',campaign?'先看時辰，點燈名便可帶路。若還早，周掌櫃那兒能歇腳。':'糯米篇有一盞燈。回鐵舖告訴小滿，才算安頓好了。');
     const strip=make('div','lightStrip','');
     for(const id of ids){
       const mark=make('i',lit(id)?'lit':'','',strip);
       mark.setAttribute('aria-hidden','true');
     }
     make('span','','已燃 '+done.length+'／'+ids.length,strip);
     const open=ids.filter(i=>!lit(i)).map(i=>[i,Guide.lamp(s,i)]);
     open.sort((a,b)=>Number(a[1]?.id==='host')-Number(b[1]?.id==='host'));
     for(const [i,q] of open){
       const hint=q?.hint||focusCat();
       const waiting=q?.id==='host'||(!q&&c?.clock===3&&s.place==='town');
       row(waiting?'候時':q&&q.place!==s.place?'他處':'可往',Chapter.lamps[i],hint,()=>start(q));
     }
     for(const i of done)row('已燃',Chapter.lamps[i],'燈火已留在這戶人家。');
   }else{
     const visible=rows.filter(q=>mode==='allJobs'||near(q));
     visible.sort((a,b)=>Number(near(b))-Number(near(a))||Number(!!b.started)-Number(!!a.started));
     make('p','trailNote',visible.length?'點選一樁事便可帶路。接不接、怎麼回話，都由你作主。':
       rows.length?'此地暫無可辦的事。翻到「各地支線」，看看別處的託付。':'眼下的託付都已了結。');
     for(const q of visible)row(q.key===s.guide?'引路':q.started?'續辦':'打聽',q.title,q.hint,()=>start(q));
   }
   if(c&&!c.ready){
     const b=make('button','trailReturn','回到主線　'+Journey.stops[c.phase][3]+' ›');
     b.onclick=()=>{s.guide='home';c.tracking=false;c.browsing=false;update();closePanel();$('quest').click()};
   }else if(leadQuest()){
     make('button','trailReturn',s.reported?'暫停引路':'回看糯米的事').onclick=()=>{
       s.guide='home';if(c)c.tracking=true;update();closePanel();
     };
   }
   $('panel').scrollTop=0;
 }
 function focusCat(){
   const [id,hint]=task(s);
   return s.story?.clock===3&&s.place==='town'&&!getSpot(id)?'找周掌櫃歇到明早':hint;
 }
 return {refresh,render};
})();
