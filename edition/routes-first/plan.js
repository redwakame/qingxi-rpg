'use strict';
// All dimensions are in metres. One origin, camera orientation and collision
// surface across all outdoor districts. Nothing in the plan depends on a texture.
const Plan=(()=>{
 const lane=(name,width,...points)=>({name,width,points});
 const roads=[
  lane('橋頭大街',4.6,[-39,0],[-24,0],[-9,0],[8,0]),
  lane('客棧門前',4,[0,0],[0,-6.5]),
  lane('客棧門檻',2.4,[0,-6],[0,-9.5]),
  lane('桃樹北側',3.8,[8,0],[11,-5],[19,-5],[22,0]),
  lane('桃樹南側',3.8,[8,0],[11,5],[19,5],[22,0]),
  lane('柳岸長街至舊市集',4.6,[22,0],[39,0],[54,0],[73,0]),
  lane('藥鋪',2.6,[26,0],[26,-5]),
  lane('鐵鋪',2.8,[35,0],[35,-5]),
  lane('冷窯小路',2.6,[24,0],[24,8],[32,8],[36,5],[36,0]),
  lane('染坊後巷',3,[43,0],[43,-10],[48,-15],[61,-15],[67,-9],[67,0]),
  lane('井邊巷',2.9,[45,0],[45,8],[49,12],[58,12],[64,7],[64,0]),
  lane('南市小徑',3,[64,7],[68,16],[63,24],[47,29],[32,30]),
  lane('河堤',3.6,[-28,13],[-28,0],[-28,-11],[-29,-26]),
  lane('老碼頭',3,[-36,0],[-36,12],[-28,12],[-23,12]),
  lane('石階',2.6,[-28,-10],[-24,-10]),
  lane('渡口上游',3.3,[-29,-26],[-24,-26],[-9,-26],[2,-26],[15,-26]),
  lane('北街',4,[15,-5],[15,-26],[15,-38]),
  lane('北林西徑',3.3,[15,-38],[5,-45],[5,-56],[13,-62],[20,-62]),
  lane('北林東徑',3.5,[15,-38],[22,-43],[26,-52],[20,-62]),
  lane('山祠石階',2.5,[5,-53],[-4,-53]),
  lane('入洞',2.8,[20,-62],[30,-63],[37,-65],[43,-65]),
  lane('外洞',3.5,[43,-65],[48,-61],[56,-61],[60,-66],[60,-73]),
  lane('回聲廊',2.6,[48,-61],[48,-72],[53,-76],[60,-73]),
  lane('斷纜處',2.5,[60,-73],[68,-73]),
  lane('松林獵徑',2.6,[5,-45],[-5,-43],[-9,-49],[-4,-53]),
  lane('廢車道',2.8,[22,-43],[33,-45],[34,-55],[26,-52]),
  lane('洞窟支流',2.6,[56,-61],[62,-55],[71,-59],[70,-67],[60,-66]),
  lane('南郊',3.8,[15,5],[15,17],[15,29],[15,39]),
  lane('水車田埂',2.8,[15,17],[6,21],[-5,21],[-7,30],[3,35],[15,39]),
  lane('茶園田埂',3,[15,17],[25,21],[32,30],[25,36],[15,39])
 ];
 const ground={roads,rooms:[[-7.5,-20,16,12],[-31,9,7,6],[-4,-55,4,4],[64,-76,6,6]],
  blocks:[[-6.7,-19.4,4,4],[-1.8,-18,4,1.6],[4.4,-19,3.55,2.45],[6.45,-13.65,2,4.25],[-6,-13,3.9,3],[2.4,-13,3.6,3],[12.3,-2.3,5.4,4.6]]};
 const covered={...ground,roads:roads.slice(),rooms:ground.rooms.slice()};
 roads.push(lane('石龕暗道',2.4,[70,-67],[78,-67],[83,-70]),
  lane('回音石室',3,[83,-70],[83,-78],[94,-78],[96,-67],[86,-62],[83,-70]));
 ground.rooms.push([79,-81,9,7],[92,-71,7,8]);
 const upper={roads:[
   lane('廊道',2.8,[-6,-10],[7.35,-10]),...[-5,0,5].map(x=>lane('房門',1.8,[x,-10],[x,-14]))],
   rooms:[[-7.25,-20,4.5,7],[-2.25,-20,4.5,7],[2.75,-20,4.5,7]],
   blocks:[-5,0,5].flatMap(x=>[[x-2,-19.85,1.55,2.5],[x+.45,-19.8,1.5,1]])};
 const at=(name,x,y,floor=0)=>({name,p:[x,y],floor});
 const stops={
  front:at('客棧門前',0,-4),meal:at('客棧前堂',-1.1,-12),letter:at('客棧櫃檯',.5,-15),
  stairs:at('上樓',7.35,-14.4),landing:at('下樓',7.35,-10,1),
  west:at('西客房',-4.7,-15.4,1),middle:at('中客房',0,-15.4,1),east:at('東客房',5,-15.4,1),
  bridge:at('柳岸石橋',-16.5,0),pier:at('老碼頭',-25,12),tracks:at('河岸石階',-24,-10),
  ferry:at('上游木橋',-16.5,-26),cross:at('北街口',15,-26),wood:at('北林口',15,-38),
  wolf:at('霧狼坡',5,-47),shrine:at('山祠',-3,-53),fork:at('林中岔口',20,-62),
  cave:at('石洞入口',39,-65),sound:at('聽水石',48,-72),rescue:at('斷纜處',67,-73),
  hidden:at('回音石室',83,-70),keeper:at('高臺',83,-77),spring:at('暗泉',96,-67),
  pine:at('松林獵徑',-5,-43),fern:at('溪畔藥草',-9,-49),ambush:at('廢車道',33,-45),
  cart:at('斷轅車',34,-55),pool:at('石潭',62,-55),cache:at('舊石龕',70,-67),
  tea:at('桃樹下',15,5),herb:at('藥鋪',26,-5),forge:at('鐵鋪',35,-5),kiln:at('冷窯',30,8),
  market:at('舊市集',54,0),dye:at('染坊',53,-15),well:at('水井旁',53,12),end:at('市集東口',72,0),
  field:at('田埂',15,29),mill:at('水車',-6,26),garden:at('茶園',32,30),road:at('石橋西頭',-28,0)
 };
 const change=['stairs','landing'];
 const tours=[
  ['主線試走','從客棧櫃檯追查招工的緣由，沿河入林尋人，再護送孩子回鎮。',['front','meal','letter','front','bridge','pier','tracks','ferry','cross','wood','pine','wolf','fork','cave','sound','rescue','cave','fork','wood','cross','ferry','pier','road']],
  ['趕集','穿過桃樹廣場，走染坊後巷，從井邊回來。',['front','tea','herb','forge','market','dye','end','well','kiln','front']],
  ['客棧內外','同一扇門進出，樓梯通往三間客房。',['front','meal','stairs','landing','west','middle','east','landing','stairs','front']],
  ['練功環線','西林採藥，入洞探潭，沿廢車道回鎮。',['front','cross','wood','wolf','pine','fern','shrine','fork','cave','pool','cache','sound','cave','fork','cart','ambush','wood','front']],
  ['田間小徑','從南郊走到茶園，接舊市集的南口。',['front','tea','field','mill','garden','well','market','front']],
  ['石龕探祕','從舊石龕開啟暗道，登上高臺，沿暗泉繞回。',['front','cross','wood','fork','cave','cache','hidden','keeper','spring','hidden','cache']]
 ];
 // People rest off the main traffic line. Passers-by share the same surface.
 const people=[
  ['阿禾',[-1.45,-13.35]],['周掌櫃',[1.65,-15.75]],['段篙',[-23.75,12.7]],
  ['小滿',[34,-4.3]],['六婆',[25.25,-4.7]],['柳嬌杏',[55,-.98]],
  ['挑夫',[6,1.38],[-9,1.38],[-24,1.38],[-27,3.4],[-27,9.5]],
  ['藥童',[11,-5.65],[19,-5.65],[23,-1.28],[30,-1.28],[42,-1.28],[59,-1.28]],
  ['巡更人',[15.9,-9],[15.9,-25],[2,-26.86],[-8,-26.86],[-24,-26.86],[-29,-23]],
  ['布販',[43.8,-3],[43.8,-9.5],[48.5,-14.3],[61,-14.3],[66.3,-9],[66.3,-1]],
  ['守洞人',[81.6,-77.6]]
 ];
 const river=[-21,-83,9,136], bridges=[[-23,0,-10,4.6],[-23,-26,-10,3.3]];
 function district([x,y],floor=0){
  if(floor)return '二樓客房';
  if(y< -37&&x>75)return '回音石室';
  if(y< -37)return x>=39?'祠後石洞':'霧林野道';
  if(y>17)return '郊外田埂';
  if(x< -21)return '河岸碼頭';
  if(x< -12)return y< -12?'上游木橋':'柳岸石橋';
  if(x>=39)return '舊市集';
  if(x>=-7.5&&x<=8.5&&y<=-8&&y>=-20)return '周家客棧';
  return '柳岸長街';
 }
 const secret=['hidden','keeper','spring'];
 function area(p,floor=0){
  const name=district(p,floor);
  const hidden=name==='回音石室';
  const combat=hidden||name==='霧林野道'||name==='祠後石洞';
  const safe=hidden&&Math.hypot(p[0]-83,p[1]+77)<4;
  return {name,hidden,combat,safe,encounters:combat&&!safe};
 }
 return {area,secret,covered,floors:[ground,upper],stops,tours,change,people,district,river,bridges};
})();
if(typeof module!=='undefined')module.exports=Plan;
