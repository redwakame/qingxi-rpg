'use strict';
const Cavern=(()=>{
 const stage={
  seal:['sealStone','走過石墩，查看黑符'],
  echo:['listen','聽石壁後的敲擊聲'],
  rope:['line','接住白狼銜來的纜繩'],
  pull:['rescue','握住阿豆的手，拉他上岸']
 };
 function install(){
   const gate=zones.forest.spots.find(a=>a[0]==='cave');
   gate[1]='祠後石洞';gate[6]='exit';gate[7]='grotto';
   zones.grotto={name:'祠後石洞',intro:'石縫裡滴著水。東邊的水聲裡，夾了幾聲輕輕的響動。',
     indoor:true,paths:[[23,106,105,162,214,250,268,394,282,585,216,631,181,571,141,531,129],[26,413,277,397,347,433,431]],
     rooms:[[119,263,240,226,386,252,550,232,682,266,540,367,490,413,284,390,158,323]],
     spots:[['caveOut','回北林口',109,91,134,153,'exit','forest'],
       ['hemp','摸摸麻索',275,182,247,232,'look'],['tread','察看拖痕',339,321,322,329,'look'],
       ['drops','看壁上水線',696,105,631,189,'look'],['pot','翻竹簍',58,264,137,278,'look'],
       ['shadow','南洞試劍',438,433,423,401,'look']]};
   for(const [phase,[id,hint]] of Object.entries(stage))Journey.stops[phase]=['grotto',id,Journey.stops[phase][2],hint];
 }
 async function load(){
   await Promise.all(['drops','ground'].map(async k=>{
     const a=new Image();a.src='chapter/cave-'+k+(k==='ground'?'.webp':'.png');await a.decode();
     assets[k==='drops'?'droplet':'grotto']=a;
   }));
 }
 function populate(){
   const c=s.story,step=stage[c.phase];
   if(!c.rescueDay)spots=spots.filter(a=>a.id!=='shadow');
   if(!step)return;
   const [x,y]=({seal:[539,126],echo:[609,105],rope:[511,208],pull:[541,201]})[c.phase];
   spots.push({id:step[0],label:step[1].split('，').at(-1),kind:'look',x,y,dest:nav.snap(point(x+25,y+32))});
 }
 function draw(c,t){
   c.drawImage(assets.droplet,646.5,119+(reduce?0:(t%840)/95),29.5,60);
   if(stage[s.story.phase]){
     c.save();c.filter='saturate(.28) brightness(1.45)';c.drawImage(assets.mist,457,142,87,55);c.restore();
   }
 }
 function examine(a){
   if(a.id==='shadow')return FieldCombat.start('grotto');
   if(a.id==='pot'&&!s.bag.hemp){s.bag.hemp='一把乾麻';update();sound.play('jade')}
   readDetail(a.label,({hemp:'手心一握便是水，朝潭心的那段卻是乾的。',tread:'泥上兩條細印子，並到石墩前便斷了。',drops:'一道一道都是舊水痕。只有最下頭那道，還往外滲著水。',pot:'簍裡壓著一把乾麻，留著搓繩正好。　〔一把乾麻〕'})[a.id]);
 }
 return {install,load,populate,draw,examine};
})();
