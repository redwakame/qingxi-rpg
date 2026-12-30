'use strict';
const RedPlaces=(()=>{
 const door=(id,title,x,y,u,v,to)=>[id,title,x,y,u,v,'door',to];
 const look=(id,title,x,y,u,v)=>[id,title,x,y,u,v,'look'];
 const maps={
  post:{name:'山道驛站',intro:'馬蹄印一路伸到廄門。挑夫放下扁擔，往驛道中央招了招手。「關鳴，有人來問那捆紅紙！」',
   paths:[[21,432,444,402,376,350,313,385,239,437,165,459,119,496,82,449,61],[15,46,239,153,254,340,308,480,321,617,301,790,256],[16,137,239,243,202,221,175]],
   rooms:[[37,238,145,224,311,200,406,185,492,194,638,228,773,224,813,242,749,276,577,319,504,372,568,447,352,448,275,355,143,301]],
   spots:[look('sparPost','驛前切磋',266,342,294,329),door('villageRoad','往紅燭村',459,113,444,146,'village'),door('stairs','上驛樓',112,198,128,232,'lodge'),
    look('trough','馬槽缺口',562,178,551,224),look('N061','杏仁',739,183,758,242),look('rest','簷下歇腳',225,160,226,185),look('southRoad','回青溪',435,441,438,417)]},
  lodge:{name:'驛站樓房',indoor:true,tile:2,intro:'房門開著，榻上的被褥鋪得齊整。窗邊的簿子上壓著一隻銅鈴，底下還露著一截紅紙。',paths:[],
   rooms:[[117,229,232,184,441,137,525,171,542,196,671,216,745,253,475,386,262,283]],
   spots:[door('descend','下樓',97,320,163,246,'post'),look('bedroll','上房被褥',235,92,254,201),look('register','驛鈴下的簿子',635,90,570,209),look('straw','翻看行囊',725,173,688,247)]},
  village:{name:'紅燭村街',intro:'橋下水聲大，過了橋才聽見嗩吶。井邊散著一地紅紙屑，風一吹，全貼在鞋上。',paths:[],
   spots:[door('roadBack','回山驛',22,113,35,114,'post'),door('hallDoor','入喜堂',461,40,457,60,'hall'),door('homeDoor','進許家',345,99,347,119,'home'),door('paperDoor','進喜紙庫',596,92,589,105,'paper'),
    look('wick','看喜燭',301,90,318,130),look('gazebo','聽橋下水聲',164,151,149,131),look('villageBox','撿遺落的喜錢',372,367,378,358),
    look('sedan','看花轎',472,167,425,180),look('eastWell','探井口',573,144,596,175),look('pine','尋松下足跡',232,33,236,34),
    look('southBend','往湖港',423,392,419,374)]},
  paper:{name:'喜紙庫房',indoor:true,tile:0,intro:'風打西窗鑽進來，案上的紙一張張翻了面。',paths:[],rooms:[[134,297,406,172,665,116,577,295,590,368,375,447,222,403]],
   spots:[look('sparPaper','燭下試劍',430,259,406,275),door('paperOut','回村街',261,428,310,398,'village'),look('wind','合上風窗',417,95,405,200),look('bundleRed','翻喜帖',255,157,268,258),look('cut','拾紙角',669,307,551,333)]},
  hall:{name:'紅燭喜堂',indoor:true,tile:1,intro:'龍鳳燭淌下兩行紅淚。堂外嗩吶吹過三遍，裡頭一聲應答也沒有。',paths:[],rooms:[[57,368,256,244,432,226,698,268,662,414,181,441]],
   spots:[door('hallOut','出喜堂',99,419,157,401,'village'),look('blank','婚書空欄',623,135,552,260),look('kin','翻舊譜',370,142,354,251),look('effigy','瞧紙人',182,197,234,304)]},
  home:{name:'許家小院',indoor:true,tile:3,intro:'紅綢換過幾遭，門楣上那兩顆釘子還是舊的。',paths:[],rooms:[[112,297,249,222,409,187,663,238,548,384,368,437,192,396]],
   spots:[door('homeOut','回村街',116,394,191,373,'village'),look('threads','理紅綢',295,141,295,243),look('cakes','看糕點',589,138,572,238)]}
 };
 // Locations below are feet, not destinations. A moving villager pauses when approached.
 const names='許恆 梅娘 姚巧枝 阿梨 念春 余小蝶 余嬸 蕭平 小葵 秦大眼 童牧 杏仁 田來福 春桃 族老 樊紙娘 樊景 高九 官阿杏 齊嫂 - - - - - - - 姜喜嫂 關鳴 宋粉箋 姚來敏 傅繡 梁花剪 何絮 范老針 田小喜 章三'.split(' ');
 Object.assign(maps,Port.maps);
 names.push(...'何石頭 金掌櫃 陳雙刀 陳三刀 尹豆花 柳潮生 汐娘 小汀 顧婆婆 潘綠蓑 江婆 杜燕 杜老爹 高福 藍姐 葛秤生 楊長纜 樂平舟 何六良 崔芷 劉槳 桑蘆 郭蜆 宋伯 汪和'.split(' '));
 const id=n=>typeof n==='number'?'N'+String(n).padStart(3,'0'):n;
 function cast(r){
   const joined=r.phase===9,free=r.phase>=8;
   const rows={
    post:[[60,11,624,242,550,239],[62,1,265,216,301,214],[66,24,719,270,577,298],[67,21,300,312,226,284],[78,12,409,240,430,202],[80,4,146,261,97,242],[72,5,452,381,529,425],[73,24,40,240,270,268],[85,3,495,321,445,364]],
    lodge:[[68,13,392,204,278,232],[86,5,564,276,446,318]],
    village:[[65,15,367,145],[79,23,265,137],[81,13,88,125,156,132],[82,20,444,285,426,352],[77,4,424,105],[71,11,664,155,626,142],[75,24,382,245,406,273]],
    paper:[[59,21,570,182],[70,5,208,313],[74,24,437,353]],
    hall:[[64,2,458,290],[69,15,635,350]],
    home:[[83,13,424,218,518,249],[84,0,265,309],[76,5,385,377]]
   };
   if(r.phase>3)rows[free?'village':'hall'].push(free?[63,13,327,143]:[63,13,311,302]);
   if(r.phase>=3)rows[r.phase===3||joined?'village':'hall'].push(r.phase===3||joined?['bellGirl',20,417,183]:['bellGirl',20,183,361]);
   if(joined){
     rows.post.push([55,13,328,227,365,259]);
     rows.home=[[50,1,192,288],[51,15,319,248],[83,13,462,238,529,259],[84,0,391,369]];
     rows.paper[1]=[56,0,246,276,357,228];
     rows.village.push([52,4,509,196],[53,13,492,130],[54,0,379,321,432,310],[57,1,233,67,242,87],[58,3,208,130,248,135],[76,5,672,155,600,170]);
   }
   return Object.assign(rows,Port.cast(r));
 }
 function populate(list,nav){
   const r=s.red;
   if(Port.has(s.place)){
     const unlock={skiff:1,waterStairs:3,slip:2};
     list=list.filter(a=>r.port>=(unlock[a.id]||0));
     if(r.port>1&&s.place==='deck'){list=list.filter(a=>a.id!=='barrel');list.find(a=>a.id==='cable').label='看木槌'}
     if(r.echoWon&&s.place==='gallery')list.find(a=>a.id==='reflection').label='再試碑影';
   }
   if(r.phase!==3)list=list.filter(a=>a.id!=='sedan');
   if(r.phase<9)list=list.filter(a=>a.id!=='southBend');
   if(s.place==='paper'&&r.phase!==4)list.find(a=>a.id==='wind').label='察看窗閂';
   if(r.phase<5)list=list.filter(a=>a.id!=='sparPaper');
   if(r.phase<6)list=list.filter(a=>!['blank','kin','effigy'].includes(a.id));
   for(const [n,m,x,y,u,v] of cast(r)[s.place]){
     const p=nav.snap(point(x,y)),ambient=n>=70&&n<=76;
     list.push({...p,n,id:id(n),label:({bellGirl:r.phase===3?'攔轎姑娘':'唐紫鈴',partner:'唐紫鈴',doctor:r.port<5?'女大夫':'蘇晚晴',63:r.clues.includes('kin')?'春桃':'新娘'})[n]||names[n-50],dest:p,kind:'npc',
       fixed:!u,ambient,to:[Math.floor(m/10),m%10],rounds:u?[nav.snap(point(u,v)),p]:null});
   }
   return list;
 }
 const sheets={};
 async function scene(place){
   const bitmap=src=>sheets[src]??=(async()=>{const a=new Image();a.src=src;await a.decode();return a})().catch(error=>{delete sheets[src];throw error});
   if(place==='paper')assets.paperWind=await bitmap('red/paper-wind.webp');
   if(['lodge','hall','hold'].includes(place))return bitmap('red/'+place+'.webp');
   if(Painted.has(place))return Painted.open(place,maps[place],bitmap);
   if(place==='post'){
     const [base,horse,gate,dust]=await Promise.all(['ground','horse','gate','dust'].map(k=>bitmap('red/station/'+k+(k==='ground'?'.webp':'.png'))));
     Object.assign(assets,{horse,halfDoor:gate,dust});return base;
   }
   if(place==='pier'){
     const keys=['steps-dry','post','tide-high','hawser','bow'];
     await Promise.all(keys.map(async k=>assets['pier-'+k]=await bitmap('port/'+k+'.png')));
     return bitmap('port/ground.webp');
   }
   const a=await bitmap('world/art/inside'+(place==='hold'?0:Port.has(place)?3:2)+'.webp');
   const q=maps[place].tile,c=document.createElement('canvas'),w=c.width=a.width/2,h=c.height=a.height/2;
   c.getContext('2d').drawImage(a,q%2*w,Math.floor(q/2)*h,w,h,0,0,w,h);return c;
 }
 function draw(c,t){
   Painted.paint(c,t);
   if(s.place==='pier'){
     for(const k of ['steps-dry','post',...(s.red.port<3?['tide-high','hawser','bow']:[])])
       c.drawImage(assets['pier-'+k],0,0,W,H);
   }
   if(s.place==='post'){
     c.drawImage(assets.horse,680.5,105.5,125.5,108.5);
     c.drawImage(assets.halfDoor,663.5,150,159.5,79);
     const k=(t%5100)/1000;
     if(!reduce&&k<1.4&&!s.red.done[13]){
       c.save();c.globalAlpha=Math.sin(k*Math.PI/1.4)*.8;
       c.drawImage(assets.dust,666.5-6*k,192.5-4*k,90,47.5);c.restore();
     }
   }
 }
 return {maps,cast,id,names,populate,scene,draw};
})();
