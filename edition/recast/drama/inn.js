'use strict';
// Contact marks measured in each original painting, in the same 836-unit art space.
// The player and every adult use the same local scale. A door has two distinct
// positions: its visible handle and the safe approach on this side of the sill.
const Inn=(()=>{
 function install(){
  zones.town.spots=zones.town.spots.filter(a=>a[0]!=='host');
  zones.town.spots.find(a=>a[0]==='inn')[7]='innhall';
  zones.innhall={name:'周家客棧 · 前堂',indoor:true,intro:'灶間水滾了，阿禾正等著你。',paths:[],
    rooms:[[100,260,171,239,226,237,275,256,505,213,549,212,620,230,634,270,726,296,712,333,644,369,636,396,535,396,535,437,324,437,324,387,247,364,229,311,168,282]],
    spots:[
      ['back','回柳岸長街',425,445,425,416,'door','town'],
      ['up','上樓看客房',707,210,669,301,'door','upper'],
      ['host','周掌櫃',443,239,510,258,'npc',1],
      ['ledger','櫃上帳簿',375,153,378,254,'look'],
      ['stove','聞湯香',139,170,157,251,'look'],
      ['bowl','兩碗陽春麵',108,286,235,308,'look'],
      ['teaPot','添茶',614,148,601,238,'look']
    ]};
  zones.upper={name:'周家客棧 · 二樓',indoor:true,intro:'廊東擱著一碟魚乾。',paths:[[10,105,291,182,298]],
    rooms:[[153,282,245,277,269,265,466,259,496,241,698,227,740,219,808,220,808,247,636,287,245,363,206,335]],
    spots:[
      ['down','下樓',91,331,124,290,'door','innhall'],
      ['rail','倚窗看水',108,169,179,293,'look'],
      ['westRoom','西客房',281,163,286,286,'look'],
      ['basketRoom','廊下竹籃',407,231,409,278,'look'],
      ['familyRoom','中客房',543,151,547,252,'look'],
      ['suite','進東客房',744,134,740,235,'door','suite'],
      ['fish','魚乾碟',797,175,774,231,'look']
    ]};
  Object.assign(clues,{
   westRoom:['門上掛著一雙濕草鞋。裡頭有人含糊地說了聲「再睡一刻」。','長風輕輕帶上了門。'],
   familyRoom:['門縫底下塞了塊舊布，隔著門還聽得見拍孩子睡覺的聲音。','一個很小的聲音說：「娘，你拍慢些。」'],
   basketRoom:['竹籃裡疊著洗好的小衣裳，袖口用紅線各縫了一種花樣。'],
   rail:['從這扇窗望出去，剛好能瞧見石橋。水還沒退，橋洞底下只容得一隻小船過。']
  });
 }
 const landing={up:[185,300],corridor:[718,243],inn:[426,394],back:[211,177],down:[653,297],suite:[175,350]};
 function enterAt(a){
   const foot=landing[a.id];
   if(foot)return point(...foot);
   const back=zones[a.to].spots.find(row=>row[7]===s.place);
   return point(back[4],back[5]);
 }
 return {install,enterAt};
})();
