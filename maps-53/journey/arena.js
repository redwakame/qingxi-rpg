/* 青溪渡 · 交戰取景
 * 來自探索圖的落腳座標選鏡。攝影中心與觸發點分離，避免在水道、洞口等邊界直接放上人物。
 * 兩個鏡位各指定「地點、所在圖座標、地面中心、畫幅 %、窄螢幕中心、近景原畫、入光位置」。
 * 地面中心對準畫面高 60 %。前後排距、地面高差與投影角度共用這份資料。 */
(() => {
 'use strict';
 function shot(name, u,v, x,y, width, narrow, near, light) {
   return {name,u,v,x,y,width,narrow,near,light};
 }
 function scene(shade, tint, slope, depth, a, b) {
   return {shade,tint,slope,depth,a,b};
 }
 // 斜徑與窄橋取同一側可站立的地面。grade 是畫面橫走一格時足點的高差。
 function lane(name,u,v,x,y,width,grade,near,light,narrow=x,narrowY=y,narrowH=0) {
   return {...shot(name,u,v,x,y,width,narrow,near,light),grade,narrowY,narrowH};
 }
 const views = {
  // 晶池南緣有兩塊相連的石坪，水面只留在角色後方。
  '1e': scene('#122435','#93f7e6',0,.63,
    lane('回音石室・石門',30,60, 31.5,82.5,200,-.17,'ore',13),
    lane('回音石室・環池',86,60, 48,71.5,170,.045,'stone',65,48.5,72)),
  '2d': scene('#492324','#ffca7b',0,.61,
    lane('紙鳶谷山徑',44,64, 40.5,66.8,330,-.285,'pine',22),
    lane('紙鳶谷山徑・索橋',74,23, 68,55.5,378,.195,'flag',81,68,55)),
  '3d': scene('#261619','#ffcc72',0,.68,
    lane('棧房地下貨庫・艙梯',21,62, 37,62.5,190,.10,'nets',13,37.25,62.375),
    lane('棧房地下貨庫',55,65, 56,64,195,-.022,'light',85,56,64.25)),
  '4d': scene('#3b201b','#ffe2ba',0,.6,
    lane('沉船肋道・退潮口',48,62, 30,77.2,220,-.175,'nets',31,30,77.325),
    lane('沉船肋道・散米',76,39, 57,56.5,320,-.31,'nets',76)),
  '4e': scene('#1d1a20','#ffbd6a',0,.86,
    lane('灶下舊窖・破甕',32,74, 42,74,165,.04,'flame',15,42,74.125),
    lane('灶下舊窖・磨盤',50,51, 50,79,160,.01,'light',79)),
  // 雲夢的橋沿水池折轉，僅在中段及分岔前兩段緩坡交鋒。
  '5d': scene('#181937','#ffe2be',0,.59,
    lane('紙船夢徑・月門',33,46, 45.5,42.4,395,-.176,'pink',20,44.75,42.025),
    lane('紙船夢徑・蓮燈',76,82, 54.2,42.7,440,.24,'light',70,55.5,42.375)),
  '6d': scene('#50331d','#ffe58c',0,.67,
    lane('南嶺換馱棚・茶坡',39,55, 37.5,52.7,278,.19,'pine',22),
    lane('南嶺換馱棚・車旁',82,66, 64.5,61.8,245,.113,'flag',74)),
  '7d': scene('#132440','#a7dfff',0,.66,
    lane('雪嶺冰窟・南口',23,79, 25.45,81.5,389,-0.135,'snow',24,26.25,82.925),
    lane('雪嶺冰窟・北脊',89,56, 68,21.5,198,.17,'ore',86,68.75,22.375)),
  '8d': scene('#1c2f2a','#fbedb3',0,.77,
    lane('橋腹側洞・西階',46,63, 45.5,63.5,234,-.028,'stone',27,45.5,63.875),
    lane('橋腹側洞・碑前',82,44, 56.5,57.5,190,-.147,'pink',51,55.25,57.125,271)),
  '9d': scene('#321b16','#ffd38c',0,.65,
    lane('外城導水渠・下游',30,55, 26.5,91.5,205,-.30,'stone',32),
    lane('外城導水渠・東岸',79,49, 77.7,53,348,.093,'light',62,76.95,53.875,411)),
  '1c': scene('#233017','#fff0a6', 4,1,
    shot('霧林野道',32,36, 46,55,109,32,'pine',67),
    shot('山神祠',73,34, 56,51,116,69,'stone',83)),
  '1d': scene('#131426','#a4e9ef', 4,.95,
    shot('祠後石洞',37,49, 45,56,112,35,'ore',16),
    shot('祠後石洞・石龕',68,65, 56,56,118,68,'flame',76)),
  '2c': scene('#471b19','#ffdc84', 6,1,
    shot('紅燭後坡',37,58, 44,48,116,36,'vow',19),
    shot('紅燭後坡・楓下',78,32, 56,45,117,68,'flag',74)),
  // 船艙口在後排左方，船首與護欄沿右邊上升。
  '3b': scene('#391d20','#ffdb9e', 11,.8,
    shot('湖心追船・艙口',41,44, 46,51,118,43,'nets',26),
    shot('湖心追船',52,50, 51,47,127,56,'flag',75)),
  '3c': scene('#151b3b','#ebdfff', 8,.89,
    shot('鏡月湖碑廊',15,49, 43,52,118,31,'pink',18),
    shot('沉碑水榭',77,34, 54,47,129,65,'stone',81)),
  '4b': scene('#664237','#fff8e7', 2,1,
    shot('石灣淺灘',46,62, 45,46,113,36,'nets',22),
    shot('沉船殘桅',79,32, 56,43,116,70,'flag',63)),
  '4c': scene('#260f0b','#ffd885', 6,.96,
    shot('糧船底艙',44,68, 44,54,115,34,'nets',13),
    shot('糧船底艙・前舷',68,37, 55,49,114,62,'flame',38)),
  '5b': scene('#253011','#e3f3a9', 2,.8,
    shot('青蘿谷藥圃',47,44, 48,45,153,37,'pine',32),
    shot('藥材窖',84,27, 51,44,168,53,'stone',69)),
  // 只有月窗前的玉臺能同時容納兩隊。保留臺緣及下方的雲海。
  '5c': scene('#212135','#ffda90', 1,.78,
    shot('病夢迷宮',46,48, 70,37,185,68,'ore',68),
    shot('夢中藥窗',74,30, 74,36,203,76,'light',57)),
  '6b': scene('#241c1a','#ffdeaa', 6,.66,
    shot('南嶺換馱水車',25,39, 45,63,131,39,'light',23),
    shot('南嶺棧道',74,57, 53,63,140,55,'flag',67)),
  '6c': scene('#482527','#ffe0af', 1,1,
    shot('南嶺擂臺',52,51, 49,54,104,46,'rack',37),
    shot('背山旗門',57,31, 54,47,118,55,'flag',59)),
  '7b': scene('#392733','#ffdfb7', 4,1,
    shot('雁門軍倉',37,30, 51,53,121,45,'flag',18),
    shot('雁門西驛道',55,57, 57,56,126,63,'snow',72)),
  '7c': scene('#263759','#d6f6ff', 5,1,
    shot('雁門雪嶺',28,71, 51,54,121,40,'snow',31),
    shot('雁門雪嶺',79,33, 55,50,124,63,'flag',81)),
  '8b': scene('#1f1430','#eac4f1', 3,.92,
    shot('斷橋遺址',41,50, 50,56,116,39,'pink',19),
    shot('斷橋遺址・橋頭',72,31, 57,51,121,70,'stone',72)),
  '8c': scene('#251521','#ffb764', 4,1,
    shot('鑄劍山莊',25,40, 45,52,113,33,'flame',16),
    shot('問心劍塚',46,51, 55,50,115,61,'rack',39)),
  '9b': scene('#4c2519','#fff3be', 3,.95,
    shot('長安外城工地',25,62, 54,56,111,44,'nets',22),
    shot('長安外城工地',77,60, 59,51,125,65,'flag',74)),
  '9c': scene('#131428','#becffa', 2,1,
    shot('軍庫',34,48, 45,51,112,38,'rack',58),
    shot('軍庫',69,41, 55,53,112,60,'flame',44)),
  '10b': scene('#131f2c','#bbe9ff', -4,.83,
    shot('收燈絞盤房',22,42, 52,44,128,43,'stone',36),
    shot('宮城暗渠',74,54, 55,44,144,64,'flame',71)),
  '10c': scene('#161636','#ccdbff', 1,1,
    shot('觀星臺',36,62, 47,50,108,41,'light',28),
    shot('觀星臺',74,32, 54,44,113,58,'stone',74)),
  '11b': scene('#392118','#ffe5a4', 0,.87,
    shot('回燈閘',31,67, 51,64,131,51,'flag',29),
    shot('回燈閘',78,61, 52,65,135,53,'flag',72)),
  '11c': scene('#411f21','#ffc984', 2,.83,
    shot('故渡',20,42, 45,47,115,37,'vow',17),
    shot('故渡',61,33, 58,45,137,63,'nets',74)),
  '12b': scene('#0c2f3a','#fff3cd', 6,.96,
    shot('青溪渡分水口',23,47, 44,47,115,35,'stone',12),
    shot('兩界河床',69,26, 57,46,121,66,'ore',72)),
  '12c': scene('#221d31','#9ee3ff', 3,.95,
    shot('藏燈石室',31,61, 45,47,114,42,'light',63),
    shot('藏燈石室',65,60, 56,45,119,58,'ore',45))
 };
 function select(id, point) {
   const scene = Object.hasOwn(views,id) ? views[id] : views['1c'];
   const [x,y] = Array.isArray(point) ? point : [];
   const dist = s => ((x - s.u)*1.5)**2 + (y - s.v)**2;
   const east = Number.isFinite(x) && Number.isFinite(y) && dist(scene.b) < dist(scene.a);
   return {scene,east,p:east ? scene.b : scene.a};
 }
 function light(id, point) {
   const {scene,p} = select(id,point);
   return (p.grade===undefined?'':'--q-grade:'+p.grade+';')+'--q-ground-angle:'+scene.slope+';--q-ground-depth:'+scene.depth+
     ';--q-light:'+Math.round((p.light-50)*.7)+'deg;--q-ambient:'+scene.shade+';';
 }
 function zone(id,point) { return select(id,point).p.name; }
 // 跟隨當地的植被。葉片從探索共用的透明花枝圖集取樣，沒有野外植被的地點不飄花。
 const leaves = {'5d':-24,'6d':32,'1c':100,'2c':38,'3c':5,'5b':-26,'6b':67,'6c':25,'8b':-10,'11b':51,'11c':45};
 function petals(id) {
   if (!Object.hasOwn(leaves,id)) return '';
   return '<div class="qa-petals" style="--qa-hue:'+leaves[id]+'deg"><i></i><i></i><i></i><i></i><i></i></div>';
 }
 function backdrop(id,background,point) {
   const key = Object.hasOwn(views,id) ? id : '1c';
   const {scene,p,east} = select(key,point);
   // 在橫屏、窄屏各自滿足左右和上下覆蓋。窄屏另有取景中心，保留足下通路。
   const width = center => Math.ceil(5020/Math.min(center,100-center));
   const height = p.grade===undefined ? Math.ceil(Math.max(6020/p.y,4020/(100-p.y))) : Math.ceil(Math.max(5550/p.y,4550/(100-p.y),p.width*.95));
   const style = [
     '--qa-width:'+Math.max(width(p.x),p.width)+'cqw','--qa-height:'+height+'cqh',
     '--qa-x:'+p.x+'%','--qa-y:'+p.y+'%',
     '--qa-near-x:'+p.narrow+'%','--qa-near-y:'+(p.narrowY??p.y)+'%','--qa-near-height:'+Math.max(height,p.narrowH||0,Math.ceil(4560/(100-(p.narrowY??p.y))))+'cqh','--qa-near-width:'+(p.grade===undefined?width(p.narrow):Math.max(width(p.narrow),p.width))+'cqw',
     '--qa-sun:'+p.light+'%','--qa-glow:'+scene.tint,'--qa-shade:'+scene.shade,
   ].join(';');
   const src = String(background||'art/'+key+'.webp').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
   return '<div aria-hidden="true" class="qa-fresco'+(p.grade===undefined?'':' qa-lane')+'" data-area="'+key+'" data-shot="'+(east?'east':'west')+'" style="'+style+'">'+
      '<img class="qa-terrain" src="'+src+'" alt="" draggable="false">'+
      '<img class="qa-bough" data-prop="'+p.near+'" src="sets/'+p.near+'.webp" alt="" draggable="false">'+
      petals(key)+'</div>';
 }
 window.QArena = Object.freeze({backdrop,light,zone});
})();
