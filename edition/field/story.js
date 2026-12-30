const lines = {
  catFirst: [
    ['糯米', '喵嗚！'],
    ['', '白貓拿臉蹭了蹭長風，蹭下兩撇黑灰。'],
    ['長風', '這鬍子倒齊整。去問問小滿，哪兒蹭來的？']
  ],
  girlFirst: [
    ['小滿', '我家糯米出門白淨淨，回來就長了黑鬍子。'],
    ['長風', '有這等事？我去瞧瞧牠的嘴。']
  ],
  both: [
    ['小滿', '陸叔才歇錘，牠又叼著魚往柴垛裡鑽了！'],
    ['長風', '灰裡有爪印。走，往柴垛後頭的冷窯瞧瞧。']
  ],
  found: [
    ['', '窯頂漏下一滴水。三隻小貓齊齊打了個顫。'],
    ['小滿', '糯米，原來你每天省下半條魚，給牠們吃呀。'],
    ['長風', '拿魚筐接回去，還是替牠們補補窯頂？']
  ],
  basket: [
    ['', '長風把舊衫墊進魚筐。糯米先跳了進去。'],
    ['小滿', '你下來！你有腳，跟著我回家！']
  ],
  roof: [
    ['', '長風換了兩片破瓦，小滿端著水瓢往上潑。'],
    ['長風', '成了。窯裡乾得很，全漏我脖子裡了。']
  ],
  againBasket: [
    ['小滿', '爹說只許牠們住一宿。'],
    ['小滿', '今早他又給魚筐安了四條腿，說地上涼。']
  ],
  againRoof: [
    ['小滿', '昨夜下大雨，糯米把我往冷窯領。'],
    ['小滿', '我進去才知道，牠給我也留了塊乾地方。']
  ],
  inn: [
    ['周掌櫃', '灶上有熱湯。喝過再走，碗擱窗臺就成。'],
    ['長風', '掌櫃的，窗臺上那三隻碗可都在接雨呢。'],
    ['周掌櫃', '唉，那就勞你挑個漏得慢的地方。']
  ],
  smith: [
    ['陸鐵匠', '敲了一早上，耳朵裡還噹噹響。'],
    ['長風', '那我小聲問，您這兒可有九寸長的釘子？'],
    ['陸鐵匠', '什麼？你要打把九斤重的釘耙？']
  ]
};
Object.assign(lines,{
 wait:[['小滿','咱們明兒再去瞧。今兒牠可算能睡個安穩覺了。']],
 talk:[['小滿','糯米往那頭去了。輕些，別把牠嚇跑了。']],
 quiet:[['','木柴上沾著白毛，底下有一行淺淺的梅花印。']],
 carried:[['','筐底滾下一根稻草，三隻小的都跟著糯米回去了。']],
 dry:[['','簷下水滴成線。裡頭的乾草上，三隻小貓睡得正熟。']],
 guest:[['周掌櫃','檐下還空著一間。客官，要歇一歇麼？']],
 catAgain:[['糯米','呼嚕……呼嚕……']]
});
Object.assign(lines,{
 basketNote:[['','吊籃裡安安穩穩躺著兩顆蛋，底下墊了好厚一層稻草。'],['長風','那個大些的，掌櫃的準又要留給阿禾。']],
 screenNote:[['','竹屏背後用炭筆畫了一隻貓。鬍鬚畫了半邊，另半邊是兩道爪印。']],
 shrineNote:[['長風','阿豆都回去了，我還當是他在敲。'],['','風一過，祠簷下兩片木牌又輕輕碰了幾下。']]
});

function catStory(s,id) {
 const {say,opt}=QScript;
 const quote=(name,prefix='')=>prefix+lines[name].map(row=>row.join('|')).join('\n');
 if(id==='smith'){
  if(s.smithSaw&&!s.toldSmith&&s.lights[4])return say('小滿|陸叔，你早知道啊？\n陸鐵匠|我說我那兩條魚乾怎麼沒的。妳跟牠說，明天吃完，尾巴也帶走。\n|他把木箱往牆根挪了挪，給貓留出一條路。',{toldSmith:true});
  if(s.clock===1)return say('陸鐵匠|鉗子還燙。小滿，帶著貓往邊上走些。');
  if(s.clock===3)return say('|火盆覆了灰。門上掛著一塊木牌，寫著「明早開爐」。');
  return say(quote('smith'));
 }
 if(id==='girl'||id==='cat'){
  if(s.lights[4]){
   if(id==='cat')return say(quote('catAgain'));
   if(s.day<=s.finished)return say(quote('wait'));
   return s.visited?say(s.lights[4]==='basket'?'小滿|三隻小的，一隻睡一條筐腿旁。空著那條是糯米的。':'小滿|復窯前得挪個地方。你路上若遇著窯工，記得替我問一聲。'):
    say(quote(s.lights[4]==='basket'?'againBasket':'againRoof'),{visited:true});
  }
  if(s[id])return say(quote(id==='cat'?'catAgain':'girlFirst'));
  if(s[id==='cat'?'girl':'cat']){
   const pre=id==='cat'?'糯米|喵嗚！|meow\n|白貓一蹭，長風袖上就多了兩道黑灰。\n':'';
   return say(quote('both',pre)+'\n|陸鐵匠瞥見糯米叼著魚，趕忙把熱鉗子收進去。',{[id]:true,smithSaw:true});
  }
  return say(quote(id==='cat'?'catFirst':'girlFirst'),{[id]:true});
 }
 if(id==='nest'){
  if(s.lights[4])return say(quote(s.lights[4]==='basket'?'carried':'dry'));
  if(!s.nestSeen)return say('糯米|喵——|meow\n|窯裡細細地應了三聲。\n'+quote('found'),{nestSeen:true});
  return say('小滿|一隻、兩隻……第三隻還趴在你鞋上呢。',{},[
    opt('墊好魚筐，接牠們走',say(quote('basket'),{light:[4,'basket'],finished:s.day})),
    opt('替牠們補好窯頂',say(quote('roof'),{light:[4,'roof'],finished:s.day})),
    opt('容我再瞧瞧',say('|小滿蹲在門邊，將衣袖撐在漏水的地方。'))
  ]);
 }
}
