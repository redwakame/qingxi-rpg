/* 戰場的座標原點是腳點。各側站位依出場順序固定，戰鬥中倒下、復活、換姿勢都不移動其他人。 */
'use strict';
window.QActors=(()=>{
  // [x, 腳點高度, 身高上限, 寬度上限]。座標以視窗百分比記錄，CSS 以實際站位區換算。
  const home={
    1:[[31,63,20.5,23]],
    2:[[34,54,19,15],[16,68,20,14]],
    3:[[34,59,19,15],[16,47,17.8,14],[16,69,19,14]],
    4:[[35,51,18.5,15],[16,46,17,14],[15,68,18.5,14],[34,73,19,15]]
  };
  const away={
    1:[[68,61,19,24]],
    2:[[65,65,18.5,17],[85,51,16,14.5]],
    3:[[65,60,18,17],[85,47,15,14],[85,69,16,14]]
  };
  const bossSlot={1:[68,61,27,28],2:[63,65,26,21.4],3:[63,60,25,21]};
  // 待機、出手、受擊、格擋、施術。腳點橫向百分比以兩腳間的支撐中心為準，
  // 不以伸出的刀尖、長尾或光效的外接框中心定位。每張另記錄寬高比和著地像素的下緣。
  const figures={
    沈長風:[[61,0.71484,98.8],[40,1.22441,99.6],[50,0.75179,99.6],[47,1.00368,99.6],[50,0.84022,99.6]],
    唐紫鈴:[[45,0.53036,99.6],[41,1.08861,99.6],[51,0.85357,99.6],[51,0.78393,99.6],[47,0.89821,99.6]],
    蘇晚晴:[[50,0.51964,99.8],[46,1.14398,99.8],[61,0.79529,99.6],[50,0.88036,99.6],[51,0.7875,99.6]],
    葉秋霜:[[39,0.53393,99.8],[43,1.12851,99.6],[61,1.0146,99.6],[47,0.91406,99.6],[42,0.84286,99.6]],
    伏倉弩手:[[56,1.09439,99.2],[51,1.14031,99.8],[43,0.98125,100.0]],
    剪紙魘:[[40,1.09439,99.0],[54,1.33978,99.1],[31,1.0315,99.6]],
    劫車刀客:[[57,0.9675,99.5],[48,0.93972,99.3],[61,0.9981,99.6]],
    吞聲魈:[[44,1.17994,99.6],[55,1.24574,100.0],[49,1.21696,99.8]],
    回聲狼影:[[44,1.22699,98.9],[49,1.77971,99.4],[48,1.43681,99.5]],
    夜遊火:[[52,1.09439,99.2],[57,1.12775,100.0],[46,1.07338,99.8]],
    寨中武師:[[48,0.9425,99.2],[53,1.06934,99.6],[56,0.70803,99.6]],
    引雷獸:[[54,1.09439,98.6],[49,1.32987,99.7],[48,0.91042,100.0]],
    持槌船工:[[44,0.94,99.1],[56,1.26148,99.6],[51,0.74816,99.6]],
    掘渠傀:[[50,1.09439,98.6],[54,1.06889,99.8],[52,1.08475,100.0]],
    攔路人:[[54,0.91375,98.9],[58,1.41372,99.6],[42,0.86974,99.6]],
    棘背狼:[[55,1.50094,99.8],[44,1.73611,99.4],[49,1.44241,99.7]],
    毒蕈獸:[[48,1.17647,99.9],[48,1.43925,99.8],[50,1.06332,99.6]],
    渦螺:[[47,1.21951,98.5],[52,1.323,99.7],[52,1.20471,100.0]],
    無相:[[42,0.91375,99.4],[52,1.11063,100.0],[53,1.0125,100.0]],
    牽燈偶:[[41,0.94,99.5],[60,1.40274,100.0],[48,1.07253,99.8]],
    碑中影:[[55,0.98375,99.1],[64,1.27935,99.6],[56,0.881,99.6]],
    私販:[[48,0.95375,100.0],[58,1.34737,100.0],[42,0.80833,99.8]],
    赤背水蠍:[[50,1.50094,99.2],[50,1.44279,99.5],[51,1.14687,99.6]],
    逆流蛟:[[45,1.33333,98.8],[54,1.27363,100.0],[48,1.03125,99.8]],
    銜印紙鷂:[[48,1.50094,98.5],[45,1.1219,99.6],[50,1.03455,99.6]],
    鏽劍靈:[[49,0.97875,99.1],[49,1.05208,99.8],[50,1.04583,99.8]],
    雪魈:[[50,1.09439,99.2],[50,1.0125,100.0],[46,0.98125,100.0]],
    霧狼:[[42,2.0,98.0],[50,2.20285,99.3],[44,1.44058,98.8]],
    食墨蠹:[[53,1.50094,98.9],[51,1.44282,99.3],[44,0.96567,99.6]]
  };
  const floats=new Set(['夜遊火','銜印紙鷂','牽燈偶','逆流蛟']);
  const mirror=new Set(['唐紫鈴','蘇晚晴','葉秋霜']);
  const esc=value=>String(value??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
  function render(actor,opponent,url,i,n,hasBoss,opts={}){
    const down=actor.hp<=0,boss=opponent&&i===0&&hasBoss;
    if(opponent&&down&&!opts.hurt&&!opts.hit)return '';
    const name=actor.name;
    const art=url||actor.art||(opponent?'foes/':'cast/')+name+'.webp';
    const pose=['','擊','傷','守','術'].indexOf(art.includes('duel/')?decodeURI(art.split(/[?#]/)[0]).split('.webp')[0].slice(-1):'');
    const [foot,ratio,bottom]=figures[name]?.[pose]||[50,1,100];
    const flip=pose===0&&mirror.has(name),air=!down&&(floats.has(name)||opts.fly===true);
    const [x,y,h,w]=boss?bossSlot[n]:(opponent?away:home)[n][i];
    // 站位邊界依腳點向兩側分配。限制圖寬、保留縱橫比，不在劍尖或長尾處截圖。
    const front=opponent?i===0:(i===0||i===3),pivot=(flip?100-foot:foot)/100;
    const bound=(left,right,X=x)=>Math.min((X-left)/pivot,(right-X)/(1-pivot));
    const span=n===1?w:opponent?(front?bound(50,75):bound(76,98)):(front?bound(24.5,46):bound(2,23));
    const smallX=opponent?(n===1?74:front?62.5:86):(n===1?25:front?35:13.5);
    const narrow=n===1?(opponent?38:31):opponent?(front?bound(49,75,smallX):bound(76,98,smallX)):
        (front?bound(24.5,46,smallX):bound(2,23,smallX));
    const rowPair=opponent?n===3&&i>0:n===4||n===3&&i>0;
    const selecting=opts.selectable===true;
    const css=[
      'qr-fighter',front&&'qa-front',opponent?'qr-opponent':'qr-hero',boss&&'qa-chief',rowPair&&'qa-pair',n===1&&'qa-solo',
      air&&'qr-air',down&&'qr-fallen',!down&&actor.stage===2&&'qa-rage',opts.selected&&'qa-selected',
      !down&&(opts.active||opts.turn)&&'qa-turn',selecting&&'qa-pick',
      opts.dodge?'qa-dodge':opts.hurt?'qr-hit':opts.guard?'qa-guard':opts.casting?'qa-cast':opts.acting?'qr-strike':'',
      opts.positive&&'qa-heal'
    ].filter(Boolean).join(' ');
    const style='--ax:'+x+';--nx:'+smallX+';--ay:'+y+';--ah:'+h+';--aw:'+Math.min(w,span).toFixed(3)+';--ap:'+narrow.toFixed(3)+';--pivot:'+(flip?100-foot:foot)+
      '%;--floor:'+bottom+'%;--face:'+(flip?-1:1)+';--rank:'+Math.round(y)+';'+
      (ratio?'--ar:'+ratio+';':'');
    const img='<img alt="'+esc(name)+'" draggable="false" src="'+esc(art)+'">';
    const aimKey=opts.pickNumber||i+1;
    const button=selecting?'<button type="button" class="qa-aim" data-cmd="'+(opponent?'aim':'aid')+'" data-arg="'+i+
      '" aria-label="選擇'+esc(name)+(down?'，倒地':'')+'，第'+(i+1)+'位" aria-keyshortcuts="'+aimKey+'"><span aria-hidden="true" class="qa-number">'+aimKey+'</span></button>':'';
    const text=opts.hit!==null&&opts.hit!==undefined&&String(opts.hit)!==''?'<em class="qr-hittext'+
      (opts.positive||opts.dodge?' qr-plus':'')+'">'+esc(opts.hit)+'</em>':'';
    return '<div class="'+css+'" data-unit="'+i+'" style="'+style+'"><div class="qr-figure"><div class="qr-shadow" aria-hidden="true">'+
      img+'</div>'+img+'</div>'+button+text+'</div>';
  }
  return Object.freeze({render});
})();
