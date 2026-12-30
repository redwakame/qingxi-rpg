'use strict';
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
const elMap=id=>document.getElementById(id),atlas=elMap('atlas'),editor=typeof overview!=='undefined';
function sky(known){
 const c=elMap('sky').getContext('2d');
 c.clearRect(0,0,1536,1024);if(editor)return;
 c.fillStyle='#202f36';c.fillRect(0,0,1536,1024);
 let n=107;
 const rng=()=>((n=n*16807%2147483647)/2147483647);
 c.save();c.scale(1,.62);
 for(let i=0;i<1460;i++){
  let x=rng()*1800-120,y=rng()*1900-140,R=45+rng()*118;
  const g=c.createRadialGradient(x,y,0,x,y,R);
  g.addColorStop(0,i%2?'#131e28af':'#81909296');g.addColorStop(.7,i%2?'#283c4456':'#62747759');g.addColorStop(1,'#333c4300');
  c.fillStyle=g;c.fillRect(x-R,y-R,R*2,R*2);
 }
 c.restore();
 c.globalCompositeOperation='destination-out';
 for(const i of known){
  const [x,y]=[[1015,499],[1295,308]][i];
  for(let j=0;j<13;j++){
   const a=j*Math.PI/6,dx=x+Math.cos(a)*(50+32*rng()),dy=y+Math.sin(a)*(43+15*rng());
   const g=c.createRadialGradient(dx,dy,0,dx,dy,149);
   g.addColorStop(.31,'#000');g.addColorStop(.65,'#0009');g.addColorStop(1,'#0000');
   c.fillStyle=g;c.fillRect(dx-150,dy-150,300,300)
  }
 }
 c.globalCompositeOperation='source-over';
}
function showWorld(current,place,known){
 const pins=elMap('pins'),aside=elMap('sheet'),hide=elMap('hideTags');
 const names=vis=>{pins.hidden=!vis;hide.textContent=vis?'隱去題籤':'顯示題籤'};
 pins.replaceChildren();names(true);aside.hidden=true;
 sky(known);
 const pick=(i,more)=>{
  document.querySelectorAll('.pin').forEach(x=>x.classList.toggle('sel',Number(x.dataset.id)===i&&!editor&&i!==current));
  elMap('localName').textContent=lands[i][0]+' · '+lands[i][1];elMap('words').textContent=lands[i][2];
  if(editor&&more){
   const info=elMap('more'), [z,label,count,a,b,c,d,total]=overview.tot[i];
   const add=(tag,txt,p=info)=>{const v=document.createElement(tag);v.textContent=txt;p.append(v);return v};
   info.replaceChildren();aside.hidden=false;aside.scrollTop=0;
   add('h2',label);add('div',lands[i][2]);add('p',count+' 處場景　·　'+total+' 位人物');
   for(const [k,t,q] of [['甲','主要人物',a],['乙','地方分支',b],['丙','日常交談',c],['丁','街景',d]]){
    if(!q)continue;let row=add('details','');
    add('summary',t+'　'+q+' 位',row);
    for(const v of overview.actors.filter(v=>v[1]===label&&v[3]===k))add('p',v[2]+'　·　'+v[7]+'　'+v[8]+(v[8]===v[9]?'':' → '+v[9])+'。'+v[10]+'。',row);
   }
   for(const r of overview.maps.filter(v=>v[1]===label)){
    add('h3',r[2]+'　·　'+r[3]);add('div',r[4]+'。'+r[5]+'。');add('div',r[6]+'。'+r[7]+'。');
    if(r[8]!=='區域主圖')add('div','由'+r[8]+'進入。'+r[9]+'。')
   }
  }
 };
 elMap('location').textContent=editor?'全境閱覽　·　點題籤看風物與人物':'所在　'+lands[current][0]+(place===lands[current][0]?'':'　／　'+place);
 elMap('goBack').hidden=elMap('locate').hidden=editor;
 for(const i of known){
  const tag=document.createElement('button');tag.textContent=lands[i][0];tag.className='pin';
  tag.style.left=coords[i][0]/15.36+'%';tag.style.top=coords[i][1]/10.24+'%';tag.dataset.id=i;
  if(!editor&&i===current)tag.setAttribute('aria-current','true');
  tag.onclick=()=>pick(i,true);pins.append(tag)
 }
 elMap('exitInfo').onclick=()=>aside.hidden=true;
 atlas.oncancel=e=>{if(editor){e.preventDefault();aside.hidden=true}};
 hide.onclick=()=>{names(pins.hidden);aside.hidden=true};
 elMap('locate').onclick=()=>{names(true);pick(current);pins.querySelector('[aria-current]').focus()};
 elMap('goBack').onclick=()=>atlas.close();
 pick(current);atlas.showModal();document.activeElement?.blur()
}
if(editor)showWorld(0,'',lands.map((_,i)=>i))
