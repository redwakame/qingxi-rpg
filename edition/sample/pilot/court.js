// A01 is only one frontage. It has its own temporary save and collision data.
const Court=(()=>{
 const enabled=new URLSearchParams(location.search).get('court')==='1'&&!window.Expedition;
 const original=zones.town;
 const scene={name:'柳岸長街 · 客棧前',intro:'客棧門口新鋪了石板。',
 paths:[[14,13,268,167,259,289,268,470,256,696,236,819,229],
        [17,302,170,302,269],[15,479,35,471,92,419,176,391,246]],
 rooms:[[91,253,287,211,434,170,552,205,670,234,825,210,825,330,772,339,690,310,587,345,586,397,727,436,794,387,825,339,825,453,484,458,257,370,202,310,133,296],
 [326,273,800,225,807,314,718,306,623,311,370,378],
 [600,372,495,413,812,458,812,315,770,313,724,405]],
 spots:[
  ['inn','上樓看東房',304,155,304,175,'door','upper'],
  ['host','周掌櫃',252,202,245,228,'npc',1],
  ['tea','桌上茶盞',124,198,150,256,'look'],
  ['tree','老花樹',692,355,687,308,'look'],
  ['path','回柳岸長街',33,269,33,269,'look']
 ]};
 const active=()=>enabled&&s.place==='town';
 if(enabled)zones.town=scene;
 async function load(){
   if(!enabled)return;
   await Promise.all(['ground','tree'].map(async id=>{
     const img=new Image();img.src='pilot/A01-'+id+'.png';await img.decode();
     assets[id==='ground'?'town':'courtyardTree']=img;
   }));
 }
 function tree(c){
    c.drawImage(assets.courtyardTree,499,138,284,249);
 }
 function act(a){
   if(a.id==='path'){location.search='?lantern=4';return true}
   if(a.id==='host')speak(['周掌櫃|你那間朝東，往裡上了樓便是。']);
   else if(a.id==='tree')tell('風從河面吹過來，幾朵花落在肩上。');
   else if(a.id==='tea')tell('茶還溫著，杯底沉了一朵小白花。');
   else return false;
   return true;
 }
 return {active,enabled,load,tree,act};
})();
