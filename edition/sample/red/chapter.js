'use strict';
const Red=(()=>{
 const {maps,cast,id}=RedPlaces;
 const lamps={...RedPost,...RedLampA,...RedLampB,...PortEast,...PortWest,...PortSouth},all={...lamps,...RedJobs,...PortJobs};
 const atLake=()=>Port.has(s.place);
 const jobKeys=()=>Object.keys(atLake()?PortJobs:RedJobs);
 const lakeOrder=Object.keys({...PortEast,...PortWest,...PortSouth});
 const order=(lake=atLake())=>lake?lakeOrder:['13','14','7','8','9','10','11','12'];
 const create=()=>({phase:0,clues:[],steps:{},done:{},pin:'main',found:{},party:['沈長風']});
 const active=place=>Object.hasOwn(maps,place);
 function validate(d){
   const r=d.red;
   if(!r)return !active(d.place);
   if((Port.has(d.place)&&r.port==null)||(r.port!=null&&(!Number.isInteger(r.port)||r.port<0||r.port>6||r.phase!==9||
      d.place==='gallery'&&r.port<3||d.place==='deck'&&r.port<1)))return false;
   const validAnchor=(a,red)=>a&&Object.hasOwn(zones,a.place)&&active(a.place)===red&&Number.isFinite(a.x)&&Number.isFinite(a.y);
   if(!validAnchor(r.home,false)||r.away&&!validAnchor(r.away,true))return false;
   if(r.phase===9&&(!r.tang||r.tang.id!=='tang'||!Number.isInteger(r.tang.level)||r.tang.level<1||r.tang.level>99))return false;
   if(!d.story.ready||!Number.isInteger(r.phase)||r.phase<0||r.phase>9||
     ![r.done,r.steps,r.found].every(x=>x&&typeof x==='object'&&!Array.isArray(x))||
     !Array.isArray(r.party)||r.party.join('/')!==(r.phase===9?'沈長風/唐紫鈴':'沈長風')||
     !Array.isArray(r.clues)||new Set(r.clues).size!==r.clues.length||
     !r.clues.every(key=>Object.hasOwn(RedStory.clues,key))||
     (r.phase<6?r.clues.length:r.phase===6?r.clues.length>2:r.clues.length!==3))return false;
   return (r.pin==='main'||r.pin==='idle'||Object.hasOwn(all,r.pin))&&
     Object.entries(r.steps).every(([k,i])=>Object.hasOwn(all,k)&&Number.isInteger(i)&&i>=0&&i<all[k].steps.length)&&
     Object.entries(r.done).every(([k,v])=>Object.hasOwn(all,k)&&['a','b'].includes(v)&&(PortJobs[k]||Number(k)>=15?r.port>=minimum(k):(!lamps[k]||k>=13||r.phase===9)));
 }
 const minimum=k=>Number(k)===24?5:[18,21].includes(Number(k))||k==='p3'?3:0;
 function available(k,r){
   if(!Object.hasOwn(all,k)||r.done[k])return false;
   if(PortJobs[k]||Number(k)>=15)return atLake()&&r.port>=minimum(k);
   if(atLake())return false;
   if(k==='j2')return r.phase>0;
   if(RedJobs[k])return true;
   return Number(k)>=13||r.phase===9;
 }
 function taskFor(k,r=s.red){
   const main=k==='main',row=all[k];
   if(main?(atLake()?r.port===6:r.phase===9):!available(k,r))return null;
   const [person,note]=main?(atLake()?Lake.goals[r.port]:RedStory.goal(r)):row.steps[r.steps[k]||0];
   const spot=id(person);
   const place=Object.keys(maps).find(p=>maps[p].spots.some(a=>a[0]===spot))||
     Object.entries(cast(r)).find(([,rows])=>rows.some(a=>a[0]===person))?.[0];
   if(!place)return null;
   const name=maps[place].name;
   return {key:k,id:spot,place,title:main?atLake()?Lake.goals[r.port][2]:['誰領了舊印','雁十七','紅紙兩用','攔轎人','風裡的婚書','娘家哥哥','她的名字','春桃','半張糧單'][r.phase]:row.title,
     hint:name+' · '+(main?note:'尋'+(typeof person==='number'?(person===61?'杏仁':RedPlaces.names[person-50]):'上房被褥')),
     note,step:place===s.place?spot:Guide.first(zones,s.place,place)};
 }
 const target=()=>s.red.pin==='idle'?null:taskFor(s.red.pin);
 function choose(k){
   const q=taskFor(k);if(!q)return;
   s.red.pin=k;closePanel();update();follow(q)
 }
 function finish(k,value){
   const r=s.red,row=all[k];
   if(r.done[k])return;
   r.done[k]=value;r.pin='idle';
   if(row.reward)s.bag['red_'+k]=row.reward;
   update();sound.play('jade');
   readDetail(row.title,row.reward?'收下了'+row.reward+'。':'燈已點亮。'+row.wish);
 }
 function request(k){
   const r=s.red,row=all[k],i=r.steps[k]||0;
   const lines=row.steps[i][2].slice();
   if(!i&&r.phase===9&&(k==='13'||k==='14'))lines.unshift('紫鈴|我在驛舍喝碗茶，替你看著行李。你去幫忙吧，回來記得說給我聽。');
   if(i+1<row.steps.length)return speak(lines,null,()=>{
     r.steps[k]=i+1;r.pin=k;update();tell(taskFor(k).note);
   });
   speak(lines,row.choices.map(([label,value,reply])=>[label,()=>speak(reply.slice(),null,()=>finish(k,value))]));
 }
 function commit(delta){
   const r=s.red;
   const before=r.phase;
   Object.assign(r,delta,{pin:'main'});
   const gain=before!==r.phase&&[2,5,8].includes(r.phase)?Progression.gain(s,40):'';
   if(r.phase===9){
     r.party.push('唐紫鈴');
     r.tang=Growth.get('tang',Math.max(1,s.story.pack.level-1));
     s.bag.redPaper='喜帖與沉城印婚書';
   }
   makeSpots();
   tell(r.phase===9?'紫鈴答應同行到湖港。可先到許家還喜盤，也能回山驛點燈。':target().hint+gain);
 }
 const details={
   N061:'杏仁用鼻尖頂了頂門閂。童牧就在馬槽邊。',trough:'缺口磨得溜光。槽沿擱著一小把杏核。',rest:'青溪來的挑夫睡著了，肩頭的紅印還沒褪。',
   bedroll:'床頭靠著一根扁擔，上頭刻了行小字。「來福，莫再寄錢，家裡夠用。」',
   register:'陸衡簽收的舊驛印已打孔。收紙簿另記「雁十七」，湖港來的六捆紙，一半糊燈，一半裁帖。',
   straw:'一捆油紙散了。長風拾起一段麻繩，將它重新紮好。',
   gazebo:'橋下有人練嗩吶。吹到末尾總差一口氣，一旁的小孩倒先替他哼完了。',
   sedan:'紙糊的轎夫一前一後，肩上穩穩架著兩根長槓。轎簾開了一線，一隻手緊攥著紅綢。',
   eastWell:'井繩上打了個雙喜結。摸摸繩頭，連一點水氣也沒有。',
   pine:'根底留下兩行小小的鞋印。去的時候步子碎，回來一步便跨過了樹根。',
   wick:'燭芯偏了。長風取了根細枝輕輕一挑，火苗又直起來。',
   villageBox:'石縫裡壓著半張報帖，裡頭包著一枚喜錢。',wind:'這扇窗的插銷缺了一角，風大時得用手抵著。',
   bundleRed:'一面寫著百年好合，翻過來是三升糙米。',cut:'剪剩的紅紙角，疊起來像朵小花。',
   threads:'門邊紅綢散了線。長風替人挽了個活結，餘下一截紅絲線，恰好能纏住劍穗。',cakes:'兩碟糕蒸得雪白，唯獨左邊那碟少一枚。碟底壓著紙條。「這碟沒放糖，留給爹。」'
 };
 function act(a){
   const r=s.red,k=a.id;
   if(a.ambient)return;
   if(k==='sparPost'||k==='sparPaper')return FieldCombat.start(s.place);
   if(k==='southBend')return Thread.travel();
   if(r.pin!=='main'&&r.pin!=='idle'&&taskFor(r.pin)?.id===k)return request(r.pin);
   if(k==='southRoad')return back();
   if(atLake()&&(a.kind!=='npc'&&k!=='N088'||['partner','doctor','N111'].includes(k)))return Lake.act(a);
   const main=taskFor('main');
   if(main?.id===k||(r.phase===6&&Object.hasOwn(RedStory.clues,k)&&!r.clues.includes(k))){
     return RedStory.play(k,r,s.story,commit);
   }
   if(Object.hasOwn(RedStory.clues,k)){
     if(r.phase<8)return speak(RedStory.clues[k][1].slice());
     return speak([{
       blank:'|婚書上還是兩個空格。下頭有人添了一行字，「樊春桃本人當堂退婚，齊氏為證。」',
       kin:r.name==='pen'?'|家譜上多了三個字。「桃」的最後一撇，長長地伸到了格子外頭。':'|族老在「樊春桃」旁邊夾好退熱藥方，把兩頁紙細細縫在一起。',
       effigy:'|兩張薄紙安安靜靜，任風吹過，也不再傳出催轎的聲音。'
     }[k]]);
   }
   const requestKey=[r.pin,...Object.keys(all)].find(key=>key!=='main'&&taskFor(key)?.id===k);
   if(requestKey)return request(requestKey);
   const speaker=k==='N088'?'金掌櫃':a.kind==='npc'?a.label:'';
   for(const key of Object.keys(all)){
     const row=all[key],result=r.done[key];
     if(!result)continue;
     const text=id(row.steps.at(-1)[0])===k?row.after[result]:
       id(row.steps[0][0])===k?row.revisit?.[result]:null;
     if(text)return speak([speaker+'|'+text]);
   }
   if(k==='bellGirl'){
     if(r.port===6)return speak(['紫鈴|去石灣那天，你可別忘了帶上那張領糧單。那艘擱淺的船，得拿船號一個字一個字地對。']);
     if(r.port!=null)return speak(['紫鈴|我把半張押運憑據貼身收著了。要接著查船，咱們就從村南回湖港。']);
     if(r.phase===9)return speak([r.promise==='ask'?'紫鈴|到了湖港，先讓我問。說好了的。':'紫鈴|咱們一人半張。你再摸摸看，喜帖有沒有掉在路上？']);
     if(r.phase===4)return speak(['紫鈴|我留在喜堂陪她。你往村街東頭看，飄紅紙出來的那間就是紙庫。','長風|妳也來吧。得由妳認哪張才是妳要找的帖子。','紫鈴|好，等我把她交給齊嫂。']);
     if(r.phase===5)return speak(['紫鈴|婚書在咱們手裡，家譜還鎖著。去同族老說說吧。']);
     return speak(['紫鈴|她坐在堂裡聽得一清二楚。咱們有什麼發現，記得先跟她說一聲。']);
   }
   if(speaker){
     const open=Object.keys(all).find(j=>r.steps[j]&&available(j,r)&&id(all[j].steps[0][0])===k);
     if(open){
       const task=taskFor(open),reminder=all[open].resume;
       return speak([reminder?speaker+'|'+reminder:'|'+task.note],[['循路去找',()=>choose(open)],['稍後再去',()=>{}]]);
     }
     if(k==='N088')return Lake.act(a);
     const visit=RoadTalk(a,r);if(visit)return speak(visit);
     const voice=atLake()?PortVoices[a.n][r.port>=3?1:0]:RedVoices[a.n][r.phase>=8?1:0];
     return speak(Array.isArray(voice)?voice.slice():[speaker+'|'+voice]);
   }
   if(k==='register'&&r.phase===0)return tell('一摞新舊簿冊，先問問關鳴該找哪一本。');
   if(k==='wind'&&r.phase>4)return readDetail(a.label,'窗閂已扣牢。窗縫裡還夾著一根紅紙纖維。');
   if(k==='straw'&&s.story.lights[4])return tell(details.straw+(s.story.lights[4]==='basket'?'還是那天綁魚筐的結。':'繩結裡沾著那天補窯頂的瓦灰。'));
   const item={villageBox:'喜錢',cut:'喜紙角',threads:'紅絲線'}[k];
   if(item&&!r.found[k]){
     r.found[k]=true;s.bag['red_'+k]=item;update();sound.play('jade');
   }
   readDetail(a.label,details[k]+(item?'　〔'+item+'〕':''));
 }
 function depart(){
   if(busy()||gate||!campaign||!Journey.cleared(s.story)||active(s.place))return;
   s.red??=create();
   s.red.home={place:s.place,x:s.x,y:s.y};
   const dest=s.red.away||{place:'post',x:437,y:427};
   return enter(dest.place,dest);
 }
 function back(){
   const r=s.red;
   r.away={place:s.place,x:s.x,y:s.y};closePanel();return enter(r.home.place,r.home);
 }
 const jobs=()=>jobKeys().map(k=>taskFor(k)).filter(Boolean);
 const lit=(r,lake=atLake())=>order(lake).filter(k=>r.done[k]).length;
 function refresh(){
   $('trailBar').hidden=false;
   $('lampCount').textContent=lit(s.red)+'／'+order().length;
   $('localCount').textContent=jobs().filter(j=>j.place===s.place).length;
   const q=target();
   $('goalTitle').dataset.type=q?.key==='main'?'主':lamps[q?.key]?'燈':'支';
   $('area').textContent=s.red.phase>=8?'春汛 · 申時':'春汛 · 未時';
   document.title=atLake()?'第三章 · 湖港海市':'第二章 · 山驛與紅燭村';
 }
 function render(mode,inside,text,button){
   const r=s.red,lampMode=mode==='lights';
   const areaName=atLake()?'湖港海市':'山驛與紅燭村';
   const label={book:'同行與見聞',nearby:z.name+' · 支線',allJobs:areaName+' · 支線',lights:'百家燈 · '+areaName};
   $('panel').querySelector('h2').textContent=label[mode];
   const change=key=>{closePanel();panel(key)};
   if(mode==='book'){
     if(atLake()&&r.port===6){
       text('第三章已畢　·　紫鈴仍與你同行，蘇大夫另走山路。此行暫歇於湖港。');
       text('船工已放下木槌。'+(r.echoWon?'拓片已收好。':'退潮後的碑廊，水中還有一道人影。')+'各地仍可回訪。');
     }else text((atLake()?'第三章　':'第二章　')+(taskFor('main')?.title||(atLake()?'與紫鈴續行石灣':'同行至湖港')));
     const a=s.story.pack,stats=Growth.get('shen',a.level);
     text(Progression.describe(a));
     text('氣血 '+a.hp+'／'+stats.hp+'　靈力 '+a.mp+'／'+stats.mp+'　金瘡藥 ×'+a.potions+'　止血草 ×'+a.herbs);
     text(r.tang?'　　唐紫鈴　'+r.tang.level+' 級　氣血 '+r.tang.hp+'　靈力 '+r.tang.mp:'　獨行');
     if(r.phase>=1)text('去年代送舊驛印的人簽名「陸衡」，曾在官渡抄名冊。');
     if(r.phase>=2)text('舊印已打孔，燈紙上的印卻沒有孔。陸衡在同批紙上寫了「雁十七」，還不能憑印定罪。');
     if(r.phase>=6)text('喜堂所見　'+(r.clues.map(k=>({kin:'夾頁藥方',blank:'婚書空欄',effigy:'紙袖桃花'})[k]).join('、')||'待查'));
     if(r.phase===9)text('喜帖背面能補全十二年前的押糧憑據，船號是雁字十七號。婚書背面的沉城記指向湖港。');
     if(r.port>=3)text('雁字十七號　十二年前的領糧單上，又蓋了今年三月的朱印。');
     if(r.port>=4)text('碑廊　兩尾魚和紙背的水印相合。船去時有兩人，回時只剩一人。');
     if(r.port===6)text('掌櫃認得號牌。退潮後，與紫鈴步行去石灣，找那條擱淺的糧船。');
     text('行囊　'+(Object.values(s.bag).join('、')||'輕裝'));
     text('青溪已燃 '+Object.keys(s.story.lights).length+'／6　山驛與紅燭村 '+lit(r,false)+'／8　湖港 '+lit(r,true)+'／10');
     FieldCombat.journal(text,button);
     if(atLake())button('回紅燭村',()=>Lake.travel(false));
     else if(r.phase===9)button('第三章 · 往湖港',()=>{closePanel();Thread.travel()});
     button('存檔與讀取',openLedger);button('回青溪探訪舊友',back);
   }
   const nav=document.createElement('nav');nav.className='trailTabs';inside.append(nav);
   for(const key of ['nearby','allJobs','lights']){
     const tab=document.createElement('button');tab.textContent=({nearby:'本區支線',allJobs:'各地支線',lights:'百家燈'})[key];
     tab.setAttribute('aria-pressed',key===mode);tab.onclick=()=>change(key);nav.append(tab);
   }
   const main=taskFor('main');
   if(main)button('續走主線　'+main.hint,()=>choose('main'));
   if(mode==='book')return;
   if(lampMode)text(atLake()?'退潮後可下碑廊。樓上還有一盞燈，得等大夫來了再去。':r.phase<9?'山驛兩盞可隨時回訪。等紫鈴同行，再訪村中六盞。':'點燈名可循路前往。山驛兩盞仍可補訪。');
   let count=0;
   for(const k of lampMode?order():jobKeys()){
     const q=taskFor(k),row=all[k],done=r.done[k];
     if(mode==='nearby'&&q?.place!==s.place)continue;
     count++;
     const line=document.createElement(q?'button':'div');line.className='trailRow';
     const part=(tag,t)=>{const e=document.createElement(tag);e.textContent=t;line.append(e)};
     part('small',done?(lampMode?'已燃':'已了'):q?(r.steps[k]?'續行':'可訪'):'未至');
     part('b',(lampMode?String(k).padStart(3,'0')+'　':'')+row.title);
     part('span',done?row.wish||'所得　'+row.reward:q?q.note:(atLake()?(k==='24'?'待樓上的大夫來。':'待潮水退下。'):lampMode?'待紫鈴答應同行。':'先向關鳴查去年的交件簿。'));
     if(q){part('i','›');line.onclick=()=>choose(k)}
     inside.append(line);
   }
   if(!count)text('這裡眼下沒有託付。可翻看各地支線。');
 }
 return {active,create,validate,target,taskFor,act,refresh,render,depart,lit,choose};
})();
