'use strict';
// Place compact caches beside the road. The approach point is kept clear.
const Goods=(()=>{
 const tables={
   town:[['bundle','橋邊木匣',178,329,'box','針線包'],['mint','摘薄荷',506,252,'herb','薄荷']],
   market:[['rag','拾裁餘的棉布',519,172,'cloth','棉布'],['tally','井邊小匣',387,342,'box','陶籌']],
   river:[['cord','舊篷下的木匣',688,246,'box','魚線'],['rush','採菖蒲',75,162,'herb','菖蒲']],
   forest:[['twig','撿斷竹',598,177,'cloth','斷竹'],['salve','松根下的小匣',209,301,'box','金瘡藥'],['roots','採止血草',757,168,'herb','止血草']],
   field:[['reed','割一束蘆葦',166,297,'herb','蘆葦'],['beans','籬下竹匣',691,90,'box','青豆'],['ginger','挖嫩薑',389,407,'herb','嫩薑']]
 };
 function add(list,st,nav){
   for(const [id,label,x,y,prop,item] of tables[st.place]||[]){
     if(st.seen[id]&&prop!=='box')continue;
     list.push({id,label,x,y,prop,item,kind:'loot',dest:nav.snap({x,y:y+14})});
   }
 }
 function take(a){
   const description=(a.prop==='box'?'匣裡放著'+a.item+'。':'收下'+a.item+'。')+(hints[a.id]||'');
   if(s.seen[a.id])return tell(description);
   s.seen[a.id]=true;
   if(s.story&&a.id==='salve')s.story.pack.potions++;
   else s.bag[a.id]=a.item;
   if(a.prop!=='box'){a.btn.remove();spots.splice(spots.indexOf(a),1)}
   else a.btn.firstChild.textContent='空匣';
   sound.play('jade');update();tell(description);
 }
 const hints={twig:'陳木栓在市集收這樣的竹料。',reed:'渡口的田船娘會編草蟲。',rag:'喬炭正缺塊厚布裹手。',beans:'六婆煮麵，正缺一味青。',ginger:'船屋的薑湯快見底了。',cord:'問問老江，這根線還使得麼？',rush:'客棧簷下還缺一束。',mint:'鐵舖的茶壺已煮開了。',bundle:'可拿給市集的羅桂枝。',roots:'護林人的袖口沾了血。',tally:'沈阿灶在找這枚籌。'};
 const visits={
  5:['beans','青豆好，給阿豆那小子正合適。給他盛一勺，他非得數數幾顆。','阿豆數到二十來顆。你說奇不奇，數到後來，竟一顆也沒剩。'],
  8:['ginger','再添兩片薑，待會兒夜渡的，喝了好暖手。','最後半碗，給我爹拎去了。'],
  11:['cord','借我一截，船上掉了把鑰匙，正好拿來繫鉤。','鑰匙沒釣著，倒撈上來半隻繡鞋。'],
  4:['rush','替我挑一束長的，好掛在簷下。','拿菖蒲當劍使的那小子，又把它摘走了。'],
  12:['mint','丟兩片進茶壺，多了蓋住茶味。','我只喝了一口，剩下的都進了喬炭的肚裡。'],
  34:['bundle','我正想替孩子縫個暗袋，省得她又把帕子弄丟。','暗袋縫好了。她說好得很，夠裝兩隻蟋蟀。'],
  47:['roots','是荊條颳的。來，幫我按緊些。','你瞧，結痂了。今兒我把那枝荊條也剪了。'],
  42:['tally','原來在井邊！我還以為把這枚籌封進甕裡了。','還好你撿著了，免得我把十七罈醬拆個遍。']
 };
 function visit(a){
   const row=visits[a.n];if(!row)return false;
   const [id,line,reply]=row,flag='given_'+id;
   if(!s.bag[id]&&!s.seen[flag])return false;
   const label=a.label+'|';
   if(s.seen[flag]){
     if(a.rounds&&!s.seen['heard_'+id]){
       speak([label+reply],null,()=>{s.seen['heard_'+id]=true;save()});return true;
     }
     return false;
   }
   speak([label+line],[['留下'+s.bag[id],()=>{
    if(!s.bag[id])return;
    delete s.bag[id];s.seen[flag]=true;update();speak([label+reply]);
   }],['先留在身邊',()=>tell('長風收好了包袱。')]]);
   return true;
 }
 function draw(c){
   const m=assets.things;
   for(const a of spots)if(a.prop){
     const x=a.x,y=a.y;
     c.save();c.translate(x,y);
     c.fillStyle='#3a25184d';c.beginPath();c.ellipse(0,5,9,2,.03,0,Math.PI*2);c.fill();
     if(a.prop==='herb')c.drawImage(assets.sprig,-9,-10,17,17);
     else if(a.prop==='cloth')c.drawImage(m,1024,0,512,512,-8,-8,16,16);
     else c.drawImage(m,s.seen[a.id]?1024:512,512,512,512,-12,-14,24,24);
     c.restore();
   }
 }
 return {tables,add,take,draw,visit,hints};
})();
const GuestRoom=(()=>{
 function inspect(a){
   const k=s.seen,bag=s.bag;
   const rows={
     drawer:['半截舊燭','抽屜有些澀。裡邊一截舊燭，下頭壓著一行字。「夜半起身，記得照照桌底。」','抽屜推到一半，一抬便合了。'],
     underDesk:['小銅匙','長風伏低身子，從桌腳旁撥出一把纏著白毛的小銅匙。','地板上只剩一小圈燭油印。'],
     deskBox:['桂花糖','匙柄一轉，盒蓋輕輕彈開。油紙裡裹著兩顆桂花糖。「長風，替我留一顆。」落款是小滿。','木盒已空，還有一點桂花香。'],
     cabinet:['布老鼠','小屜裡藏著一隻布老鼠，尾巴叫誰咬得起了毛。','櫃角幾道細痕，恰與貓爪一般寬。']
   };
   const [item,first]=rows[a.id];
   const description=first+'　〔'+item+'〕';
   if(k[a.id])return tell(description,6400);
   if(a.id==='deskBox'&&!bag.underDesk)return tell('鎖眼裡夾著白毛。桌下好像有什麼東西。');
   if(a.id==='deskBox')delete bag.underDesk;
   k[a.id]=true;bag[a.id]=item;
   sound.play('page');update();tell(description,6400);
 }
 return {inspect};
})();
