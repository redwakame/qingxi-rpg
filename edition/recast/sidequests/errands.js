// The ferryman's father needs a signal he can recognise in the mist.
// The pieces stay in the normal bag until the player gives one away.
const Errands={
 interact(id,s,{tell,speak,update}){
  const k=s.seen, bag=s.bag;
  const change=(flag,lines)=>{
   k.crossing=flag;s.guide='crossing';
   update();
   speak(lines);
  };
  if(id==='basket'&&k.sentBell){
   tell('布包已空。隔著兩條街，倒像還聽得見那鈴兒響。');
   return true;
  }
  if(id==='boat'){
   k.boat=true;
   if(['asked','ready'].includes(k.crossing)){s.guide='crossing';update()}
   if(!k.crossing){
    const first=k.warehouse?'你瞧見貨棧那個紅結了？':'我爹往年隔著半條河，都認得我船頭那個紅結。';
    speak(['段篙|'+first,'段篙|今兒霧重，老人家沒看清，跟著人家一路坐到下游去了。','長風|那就換個聽得見的記號。','段篙|他耳朵倒靈。你往市集後巷去時，替我問問柳嬌杏，可有個響物？'],[
     ['這趟我去問問',()=>change('asked',['段篙|多謝！老人家要是問起，只說我怕走錯渡口，給我留點臉面。'])],
     ['待我過了河再說',()=>tell('段篙把船攏到石階旁，伸手扶了你一把。')]
    ]);
    return true;
   }
   if(k.crossing==='asked'&&!bag.basket){
    speak(['段篙|柳嬌杏在市集後巷。你就問她，上回哄娃娃的那個響物擱哪兒了。']);
    return true;
   }
   if(k.crossing==='asked'||k.crossing==='ready'){
    const options=[];
    if(bag.basket)options.push(['把青瓷鈴繫上船篷',()=>{
     delete bag.basket;k.sentBell=true;bag.knot='段家紅繩結';
     change('bell',['段篙扯了兩下鈴繩。岸上立時傳來一聲「聽見啦，莫再扯了！」','段篙|嘿，他一早就來等了。這紅結送你，掛在腰上，討個平安。']);
    }]);
    if(bag.whistle)options.push(['吹一聲長的，兩聲短的',()=>{
     delete bag.whistle;bag.knot='段家紅繩結';
     change('reed',['段篙依樣吹了一遍。對岸有人也吹了三聲，末了那一聲還打了個彎。','段篙|是我爹！我小時候貪玩，他就這麼喊我吃飯。拿著這紅結，討個平安。']);
    }]);
    options.push(['容我再想想',()=>tell('段篙點點頭，把船繫牢了。')]);
    speak(['段篙|往後霧一來，我就靠這個接他了。你說怎麼好？'],options);
    return true;
   }
   speak([k.crossing==='reed'?'段篙|今早還沒到埠，他倒先吹上了。催我吃飯呢！':'段篙|我爹在家門也掛了個鈴兒。說這一回，換他接我。']);
   return true;
  }
  if(id==='aunt'&&k.crossing==='asked'){
   k.aunt=true;bag.whistle='葦哨';
   change('ready',[k.returned?'柳嬌杏|還帕子的就是你呀！來，這回換我幫你。':'柳嬌杏|段家那老爺子呀？好面子得很，別說是給他的。','柳嬌杏折了一截葦管，削平了兩頭，擱在你手心。','柳嬌杏|吹長一聲，再短兩聲。他們父子倆都會。',bag.basket?'柳嬌杏|你手裡那青瓷鈴也成。兩樣你挑一樣帶給段篙。':'柳嬌杏|若怕吹不響，巷尾木箱裡還有枚青瓷鈴，你自去取。']);
   return true;
  }
  return false;
 },
 journal(s){
  const k=s.seen;
  if(!k.crossing)return [];
  const text={asked:'去市集後巷找柳嬌杏。',ready:'把葦哨帶回老碼頭。若想用鈴，可找巷尾木箱。',reed:'父子相認，隔河有哨聲。',bell:'青瓷鈴響，老人家聽見了。'};
  return ['渡口一聲喚　'+text[k.crossing]];
 }
};

// Two ways to hear about the garden. Visiting the forest out of order is safe.
const Camellia={
 interact(id,s,{speak,update,tell}){
  const k=s.seen;
  if(k.planted){
    if(id==='cedar'){tell('箱底壓著一片乾葉。茶籽已在田頭落了土。');return true}
    if(id==='garden'){tell('紫蘇邊的泥還是濕的。有人撿了幾塊小石頭，給新下的種子圍了個圈。');return true}
    if(id==='guard'){
      if(k.answered)speak(['杜護林|我娘說茶樹長得慢。正好，往後年年都有個由頭，陪她去田頭走走。']);
      else speak(['長風|種在田頭了。離紫蘇三步遠，往後可別拿鋤頭刨了。','杜護林|那圈石頭，是我娘擺的吧？她昨兒回家，一個勁兒嫌鞋裡有沙。','杜護林|腿疼了半個月，總算肯出門了。'],null,()=>{k.answered=true;update()});
      return true;
    }
  }
  if(id==='guard'&&s.bag.cedar){
    k.plantHint=true;s.guide='tea';update();
    speak(['杜護林|這包茶籽還在啊。我娘從前最愛坐在田頭那棵老茶樹底下看人插秧。','長風|去田頭時，我只瞧見一畦紫蘇。','杜護林|去年發了水，樹沒了。你若順路，替我在紫蘇旁邊種幾粒，可好？']);
    return true;
  }
  if(id==='garden'&&s.bag.cedar){
    if(!k.garden){k.garden=true;s.bag.garden='紫蘇葉';update()}
    speak([k.plantHint?'泥裡還留著一截老樹根。離紫蘇三步，正有塊向陽的空地。':'摘了兩片紫蘇，才見旁邊一截老茶樹根。行囊裡那包山茶籽倒有了去處。'],[
      ['掘個淺坑，種下山茶',()=>{delete s.bag.cedar;k.planted=true;s.guide='tea';update();tell('長風掬了兩捧水澆下去。田埂那頭，一位拄杖的阿婆停下腳步。')}],
      ['再找個好日子',()=>tell('長風包好茶籽，輕輕拂去手上的土。')]
    ]);
    return true;
  }
  return false;
 },
 note(s){
  return s.seen.answered?'田頭的老茶樹　杜家阿婆又肯出門了。':s.seen.planted?'田頭的老茶樹　回北林口捎句話給杜護林。':s.seen.plantHint?'田頭的老茶樹　把山茶籽種在田埂紫蘇旁。':s.bag.cedar?'田頭的老茶樹　包著山茶籽的油紙上，寫了個「杜」字。':'';
 }
};

// The southern river gate and mill share a single optional task. No item or
// knowledge is lost if the player examined the wheel before meeting Song.
const MillWatch={
 talk(s,{speak,update}){
   const k=s.seen;
   if(k.wheel==='done'){
     speak(['宋聽潮|你瞧，頭一船米到了。我爹還沒下船，就把兩隻鞋脫了，說要踩著新米回家。']);
   }else if(k.wheel==='heard'||k['mill-17']){
     speak(['長風|碾房的水車轉得好好的。頭七下輕，第八下，咯噔，格外響。','宋聽潮|沒錯！那片葉子是我爹補的。他說，只要還聽得見這一聲，米就能碾，船也能靠岸。','長風|你方才還說，是替鄉親們等米。','宋聽潮|……頭一船是我爹掌舵。'],null,()=>{
       k.wheel='done';s.bag.riceCake='一包米糕';update();
       tell('宋聽潮把還溫著的米糕塞進你手裡，轉身往渡口揮起了手。');
     });
   }else if(k.wheel==='asked'){
     speak(['宋聽潮|穿過這座牌樓，沿田埂往東。進碾房，聽水車轉完一圈就成。']);
   }else speak(['宋聽潮|昨夜漲水，把碾房的木樁沖歪了。今早聽不見水車響，我可不敢叫米船進來。','長風|你怎麼不過去瞧瞧？','宋聽潮|我一走，誰在這兒攔船？你往田裡去麼？替我聽聽那架水車可好？'],[
     ['我去碾房聽聽',()=>{k.wheel='asked';s.guide='wheel';update();speak(['宋聽潮|勞駕。過了牌樓往東走，別急著回來，聽它轉滿一圈。'])}],
     ['我還有旁的事',()=>{}]
   ]);
 }
};
