// Full original map. Markers are coordinates in the 1536 × 1024 source plate.
(() => {
'use strict';
const paint = new URL('river.png',document.currentScript?.src || document.baseURI).href;
const lands = [
  ['青溪鎮','柳下的石拱橋','清早渡船一靠埠，周掌櫃就把第一鍋麵下了。沿街往東，聽得見鐵舖落錘。'],
  ['霧林山神祠','北林口往返半日','過了祠後那道石坎，霧就漫到腳邊。溪聲最響的地方，有一行孩子的濕腳印。'],
  ['山驛與紅燭村','紙道通湖港','山驛的馬鈴隔兩道坡都聽得見。雨過天晴，家家門口又曬起了大紅喜帖。'],
  ['湖港海市','鏡月湖畔','船家看船舷吃水，腳夫看秤。等到日頭偏西，湖裡才露出半截石碑來。'],
  ['石灣','西汊一程船','退潮時，孩子們跑到灘頭撿船板。長的好補屋，短的抱回去，給幾家共用的灶添把火。'],
  ['青蘿谷','循藥香入山','簷下掛著一排藥篩。走過煎藥廊，門邊有張空凳，是留給接班的人坐的。'],
  ['南嶺山寨','藥隊換馱處','水車一響，銀匠就支起攤子。山雨來得急，趕路的人都往有棚的馱道上擠。'],
  ['雁門關','關外便是北梁','風從垛口灌進來，吹得哨旗直響。日落以前，關下人家要去糧倉領米。'],
  ['青丘','兩界山道','人家的果園挨著學堂。入夜，隔河有人先挑起一盞燈，對岸那盞才慢慢亮起來。'],
  ['鑄劍山莊','外道通舊橋','劍爐隔著一道山壁，還聽得見風箱聲。想借劍試招，得從松下那道小門進去。'],
  ['舊橋','上游渡埠','舊橋邊的纜樁磨出深槽。順流搭船可經青溪到湖港，回來仍在此處上岸。'],
  ['長安','京城西驛','城門一開，車隊便排上長街。西驛有家麵攤，夜深了還留著一口熱湯。'],
  ['北渡驛舍','出城半日','馬棚外有兩條路，一條沿河回青溪，另一條折入山裡。等人的都坐在岔路邊上。'],
  ['青溪渡','老碼頭外','暮色一落，背風灘上就有人架粥棚。船還繫在岸邊，若有話沒說完，這會兒還來得及。']
];
const coords=[[1012,444],[1290,245],[1384,409],[1298,846],[960,924],[620,953],[204,640],[266,102],[490,137],[810,83],[1010,216],[456,550],[672,669],[927,776]];
// Several chapters share the same region. Store the order independently from
// the plate so a selected marker can never change the player's chapter or map.
const chapters = [
 null,
 [[1,2],'青溪鎮','客棧門前往東是舊市集，過石橋走南岸也能入霧林。兩條路在林中會合，循水聲可到祠後石洞。'],
 [[3],'山驛與紅燭村','從山道驛站順著曬紙的竹架走，能到紅燭村。繞過村後的山坡，紙鳶谷另有小路通回驛站。'],
 [[4],'湖港海市','下山先到湖港。從碼頭登船可追向湖心，沿岸邊棧道走則通往鏡月湖碑廊。'],
 [[5],'石灣','從西汊靠岸，過水寨往淺灘走。退潮時，擱淺糧船的桅杆在礁石間露了出來。'],
 [[6],'青蘿谷','離石灣循採藥人踩出的山徑入谷。從診房穿過煎藥廊便是藥圃，沿山坡往上才到藥材窖。'],
 [[7],'南嶺山寨','藥隊在南嶺換馱。從銀匠街穿過關口能上棧道，過了水車，走到轉彎處便聽得見鼓聲。'],
 [[8],'雁門關','從關樓下的糧倉往西，驛道盡頭是雪嶺。風雪遮住路時，沿來路的車轍退回關內。'],
 [[9,10,11],'青丘與舊橋','穿過青丘燈市往祠外走，順上游可見舊橋的斷垣。沿山莊外道折返，腳下的青石留著劍痕。'],
 [[12],'長安西驛','進長安先到西驛。穿過花燈街可往軍庫，也能繞道外城。抬石的工人清早就從外城開工。'],
 [[12],'長安御前','從金殿公堂往宮牆下走，暗渠在石階底下分岔。穿過水道，另一頭通往觀星臺。'],
 [[13],'北渡驛舍','出長安，在驛舍前的岔道轉向河岸。回燈閘下游便是故渡。'],
 [[14],'青溪渡','過回燈閘，沿河返回青溪。背風灘旁是秋分渡臺，從渡臺往分水口走，兩界河床已露出水面。']
];
const numeral=['','一','二','三','四','五','六','七','八','九','十','十一','十二'];
const chapterTitle=ch=>'第'+numeral[ch]+'章';
window.showWorld=function(ch,onClose,region){
 const here=Number(ch);
 const chapter=Number.isInteger(here)&&here>0&&here<=12?here:1;
 const [regions,where,travel]=chapters[chapter];
 const current=regions.includes(+region)?(+region)-1:regions[0]-1;
 if(document.querySelector('#qxWorld[open]'))return;
 const book=document.createElement('dialog');
 book.id='qxWorld';
 book.setAttribute('aria-labelledby','qxWorldTitle');
 book.innerHTML=`
 <div class="qw-bar">
   <strong id="qxWorldTitle">山河圖</strong>
   <span class="qw-here"></span>
   <button type="button" data-qw="labels" aria-pressed="true">隱去題籤</button>
   <button type="button" data-qw="close" autofocus>收卷</button>
 </div>
 <div class="qw-body">
   <div class="qw-land">
    <img width="1536" height="1024" alt="山河全圖，青溪鎮在河東，西通長安，向北可往雁門關。" draggable="false">
    <div class="qw-tags" role="group" aria-label="十四處山河風物"></div>
   </div>
   <div class="qw-notes">
    <div class="qw-road">
     <div class="qw-seal">行程</div><strong></strong>
     <p></p>
     <div class="qw-next"></div>
    </div>
    <div class="qw-page" aria-live="polite">
      <div class="qw-seal">風物</div><strong></strong>
      <div class="qw-legend"></div>
      <p></p>
    </div>
    <div class="qw-controls">
      <button type="button" data-qw="prev" aria-label="前一處風物">‹</button>
      <button type="button" data-qw="locate">尋我所在</button>
      <button type="button" data-qw="next" aria-label="後一處風物">›</button>
    </div>
   </div>
 </div>`;
 const find=sel=>book.querySelector(sel);
 const command=key=>find('[data-qw="'+key+'"]');
 const tags=find('.qw-tags');
 const notes=find('.qw-notes');
 const btn=command('labels');
 find('.qw-land img').src=paint;
 find('.qw-here').textContent='所在　'+lands[current][0];
 find('.qw-road strong').textContent=chapterTitle(chapter)+' · '+where;
 find('.qw-road p').textContent=travel;
 find('.qw-next').textContent=chapter===12?'終程　青溪渡':'下一程　'+chapters[chapter+1][1];
 let index=current;
 const markers=lands.map(([name],i)=>{
   const marker=document.createElement('button');
   marker.type='button';
   marker.className='qw-pin';
   marker.textContent=name;
   marker.style.left=(coords[i][0]/1536*100)+'%';
   marker.style.top=(coords[i][1]/1024*100)+'%';
   if(i===current)marker.setAttribute('aria-current','location');
   marker.addEventListener('click',()=>select(i));
   tags.appendChild(marker);
   return marker;
 });
 function select(i){
   index=(i+lands.length)%lands.length;
   const [name,sub,text]=lands[index];
   find('.qw-page strong').textContent=name;
   find('.qw-legend').textContent=sub;
   find('.qw-page p').textContent=text;
   markers.forEach((m,n)=>m.setAttribute('aria-pressed',String(n===index)));
   if(notes.scrollHeight>notes.clientHeight)notes.scrollTop=index===current?0:notes.scrollHeight;
 }
 function showLabels(visible){
   tags.hidden=!visible;
   btn.setAttribute('aria-pressed',String(visible));
   btn.textContent=visible?'隱去題籤':'顯示題籤';
 }
 btn.onclick=()=>showLabels(tags.hidden);
 command('locate').onclick=()=>{showLabels(true);select(current)};
 command('prev').onclick=()=>{showLabels(true);select(index-1)};
 command('next').onclick=()=>{showLabels(true);select(index+1)};
 command('close').onclick=()=>book.close();
 book.addEventListener('keydown',e=>{
   e.stopPropagation();
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
     e.preventDefault();showLabels(true);select(index+(e.key==='ArrowLeft'?-1:1));
     markers[index].focus({preventScroll:true});
   }
 });
 for(const key of ['click','wheel','pointerdown','pointerup'])book.addEventListener(key,e=>e.stopPropagation());
 book.addEventListener('close',()=>{
   book.remove();
   if(typeof onClose==='function')onClose();
 },{once:true});
 document.body.appendChild(book);
 select(current);
 book.showModal();
};
})();
