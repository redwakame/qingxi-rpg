/* 以當地出沒名冊編隊。每列順序對應區域名冊，字串為同行者索引，
 * 空字串保留單挑。首領永遠佔第一位，護衛不會替玩家推進另一條任務。 */
const QEncounter=(()=>{
 const ranks={
  '1e':['1','0'],         // 石室裡狼影成雙
  '2d':['1','0'],         // 紙鳶與紙魘
  '3d':['1','0'],
  '4d':['0','1'],         // 船肋下的水蠍、船工各帶一名同伴
  '4e':['1','0'],         // 地窖水蠍與食墨蠹
  '5d':['1','0'],
  '6d':['1','00'],
  '7d':['11','0'],
  '8d':['11','0'],
  '9d':['11','00'],
  '1c':['','0',''],       // 初遇霧狼單挑，棘背狼帶同族
  '1d':['1',''],          // 祠後的狼影
  '2c':['1','0',''],      // 紙鷂與剪紙魘、路匪分開
  '3b':['1',''],          // 船上攔截
  '3c':['1','1'],
  '4b':['0',''],          // 淺灘雙蠍、船工單獨出現
  '4c':['1','0'],
  '5b':['1','00'],
  '5c':['1','0'],
  '6b':['1','01'],
  '6c':['',''],           // 擂臺是約定的單挑
  '7b':['11','0'],
  '7c':['11','1'],
  '8b':['11','0'],
  '8c':['0','00'],
  '9b':['11','0'],
  '9c':['1','0'],
  '10b':['11','0'],
  '10c':['11','1'],
  '11b':['11','1'],       // 蛟守水閘，渦螺護住兩翼
  '11c':['10','0'],
  '12b':['1',''],         // 關底大敵各留一個身位
  '12c':['10','00']
 };
 function make(m,enemy,boss,point,level=1){
   const index=m.enemies.findIndex(e=>e.name===enemy.name);
   const base=(m.ch-1)*3+(m.kind==='祕'?2:1);
   const spec=e=>({...e,level:base,art:'foes/'+e.name+'.webp'});
   let group=ranks[m.id]?.[index]||'';
   if(m.ch===1&&level<2)group='';
   const adds=[...group].map(i=>spec(m.enemies[+i]));
   return {...spec(enemy),level:boss?m.ch*3:base,boss,adds,place:m.name,areaID:m.id,point,background:'art/'+m.id+'.webp'};
 }
 const paint=new Map();
 function preload(spec,party){
   const warm=url=>{if(!paint.has(url)){
     const img=new Image();img.src=url;paint.set(url,img);
   }};
   warm(spec.background);
   for(const member of party)for(const pose of ['傷','擊','術','守',''])warm((pose?'duel/':'cast/')+member.name+pose+'.webp');
   for(const enemy of [spec,...spec.adds])for(const pose of ['傷','擊',''])warm((pose?'duel/':'foes/')+enemy.name+pose+'.webp');
 }
 function pose(name,act,enemy,art){
   const frame=act?.pose;
   if(frame){
     const url='duel/'+name+frame+'.webp';
     if(paint.get(url)?.naturalWidth)return url;
   }
   return enemy?'foes/'+name+'.webp':art(name);
 }
 return Object.freeze({make,preload,pose});
})();
if(typeof module!=='undefined')module.exports=QEncounter;
